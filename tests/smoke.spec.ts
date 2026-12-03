import { mount } from "@vue/test-utils";
import { h, type Component } from "vue";
import { describe, expect, it } from "vitest";
import { TooltipProvider } from "reka-ui";
import Accordion from "../src/components/accordion/Accordion.vue";
import ContextMenu from "../src/components/context-menu/ContextMenu.vue";
import Dropdown from "../src/components/dropdown/Dropdown.vue";
import RadioGroup from "../src/components/radio/RadioGroup.vue";
import api from "../src/docs/api.json";

/**
 * 冒烟测试：57 个组件逐个挂载一次。
 *
 * 覆盖不了业务逻辑，但能抓住最贵的一类回归：某次改动让某个组件在 mount 阶段就抛错
 * （缺依赖、`defineProps` 改了必填、内部 computed 访问了 undefined）。
 * 这类问题在文档站上表现为「那一页白屏」，而 45 页不会每次都人工翻一遍。
 *
 * 必填 props 的占位值按类型推：图标名给真实存在的一个，否则组件内部查表拿到
 * undefined 再渲染空 svg —— 那也是我们想抓的路径。
 */

const MODULES = import.meta.glob("../src/components/**/*.vue");

interface ApiProp {
  name: string;
  type: string;
  required: boolean;
}

interface ApiComponent {
  component: string;
  file: string;
  props: ApiProp[];
}

const ICON_PROP = /icon|^name$/i;

function placeholder(prop: ApiProp): unknown {
  const t = prop.type.trim();
  if (t.includes("|")) {
    // 联合类型取第一个字面量，比传任意字符串更接近真实用法
    const first = t.match(/"([^"]+)"/)?.[1];
    if (first) return first;
  }
  if (t.startsWith("boolean")) return false;
  if (t.startsWith("number")) return 0;
  if (t.endsWith("[]") || t.startsWith("never[]")) return [];
  if (t.startsWith("{")) return {};
  if (t.includes("=>")) return () => {};
  // 单个大写开头的类型名是本仓库的 interface / type 别名（TableColumn、ToastRecord…），
  // 当对象传；传字符串会触发 props 类型校验警告，测试也就没测到真实形态
  if (/^[A-Z]/.test(t)) return {};
  if (ICON_PROP.test(prop.name)) return "QiSearch";
  return "测试";
}

function requiredProps(comp: ApiComponent): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const p of comp.props) {
    if (p.required) out[p.name] = placeholder(p);
  }
  return out;
}

/**
 * 这些组件单独挂载没有意义：要么是组件族里的子零件（AccordionItem 必须在
 * Accordion 里、Radio 必须在 RadioGroup 里），要么依赖根上的 Provider
 * （Tooltip 依赖 TooltipProvider —— 文档站是在 App.vue 里全局包的）。
 *
 * 不跳过而是用真实父容器包起来：跳过会漏掉「子组件在正确上下文里到底能不能渲染」，
 * 而那正是它们唯一的用法。
 */
const PARENTS: Record<string, { parent: Component; props?: Record<string, unknown> }> = {
  "src/components/tooltip/Tooltip.vue": { parent: TooltipProvider },
  "src/components/accordion/AccordionItem.vue": { parent: Accordion },
  "src/components/context-menu/ContextMenuList.vue": { parent: ContextMenu },
  "src/components/dropdown/DropdownItem.vue": { parent: Dropdown },
  "src/components/radio/Radio.vue": { parent: RadioGroup },
};

describe("组件冒烟：每个组件挂载一次", () => {
  const cases = (api.items as { name: string; components: ApiComponent[] }[]).flatMap((item) =>
    item.components.map((c) => ({ slug: item.name, ...c })),
  );

  it("清单非空且组件的文件都能在源码里找到", () => {
    expect(cases.length).toBeGreaterThan(50);
    const missing = cases.filter((c) => !MODULES[`../${c.file}`]).map((c) => c.file);
    expect(missing).toEqual([]);
  });

  for (const c of cases) {
    it(`${c.slug} / ${c.component}`, async () => {
      const loader = MODULES[`../${c.file}`];
      expect(loader, `${c.file} 不在 import.meta.glob 结果里`).toBeTypeOf("function");

      const mod = (await loader()) as { default: Component };
      const target = mod.default;
      const props = requiredProps(c);
      const host = PARENTS[c.file];

      const wrapper = host
        ? mount(host.parent, {
            props: host.props ?? {},
            slots: { default: () => h(target, props) },
            attachTo: document.body,
          })
        : mount(target, { props, attachTo: document.body });

      // 挂载成功的最低标准：渲染出了节点，没有抛错
      expect(wrapper.element).toBeTruthy();
      expect(wrapper.html().length).toBeGreaterThan(0);
      wrapper.unmount();
    });
  }
});
