import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import { describe, expect, it, vi } from "vitest";
import Button from "../src/components/button/Button.vue";
import Checkbox from "../src/components/checkbox/Checkbox.vue";
import QiIcon from "../src/components/icon/QiIcon.vue";
import Input from "../src/components/input/Input.vue";
import Table from "../src/components/table/Table.vue";
import Toaster from "../src/components/toast/Toaster.vue";
import StatusDot from "../src/components/badge/StatusDot.vue";
import TreeView from "../src/components/tree-view/TreeView.vue";
import { toast } from "../src/components/toast/store";

/**
 * 交互契约。每条都对应一个「组件库自己承诺过、但会被一次小改动打破」的行为：
 * 点击能冒泡到原生 button、v-model 真的回写、可排序列真的发事件、
 * toast 队列真的渲染出来、图标名写错不静默。
 *
 * 不测像素与配色 —— 那是 check-pages 与截图的事，在这里重复会写成一堆脆断言。
 */

describe("Button", () => {
  it("点击会冒泡成原生 click", async () => {
    const onClick = vi.fn();
    const w = mount(Button, { attrs: { onClick }, slots: { default: "保存" } });
    await w.trigger("click");
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("disabled 时按钮带原生 disabled 属性", () => {
    const w = mount(Button, { props: { disabled: true }, slots: { default: "保存" } });
    expect(w.find("button").attributes("disabled")).toBeDefined();
  });

  it("前图标渲染成 svg，不是空节点", () => {
    const w = mount(Button, { props: { leadingIcon: "QiPlus" }, slots: { default: "新建" } });
    expect(w.find("svg").exists()).toBe(true);
  });
});

describe("Input", () => {
  it("输入会 emit update:modelValue", async () => {
    const w = mount(Input, { props: { modelValue: "" } });
    await w.find("input").setValue("中电鸿信");
    expect(w.emitted("update:modelValue")?.[0]).toEqual(["中电鸿信"]);
  });

  it("invalid 时把 aria-invalid 落到原生 input 上", () => {
    const w = mount(Input, { props: { modelValue: "", invalid: true } });
    expect(w.find("input").attributes("aria-invalid")).toBe("true");
  });
});

describe("Checkbox", () => {
  it("点击会 emit update:modelValue", async () => {
    const w = mount(Checkbox, { props: { modelValue: false }, slots: { default: "同意" } });
    await w.find('[role="checkbox"], button').trigger("click");
    expect(w.emitted("update:modelValue")).toBeTruthy();
  });
});

describe("Table", () => {
  const columns = [
    { key: "name", label: "客户", sortable: true },
    { key: "amount", label: "金额", align: "right" as const },
  ];
  const rows = [
    { id: "1", name: "中电鸿信", amount: "¥ 248,000" },
    { id: "2", name: "华为云", amount: "¥ 96,000" },
  ];

  it("渲染表头与行数据", () => {
    const w = mount(Table, { props: { columns, rows } });
    const text = w.text();
    expect(text).toContain("客户");
    expect(text).toContain("中电鸿信");
    expect(text).toContain("¥ 248,000");
    expect(w.findAll("tbody tr")).toHaveLength(2);
  });

  it("点可排序的表头会 emit sort 带列 key", async () => {
    const w = mount(Table, { props: { columns, rows } });
    await w.findAll("th")[0].trigger("click");
    expect(w.emitted("sort")?.[0]).toEqual(["name"]);
  });

  it("不可排序的列点了不发事件", async () => {
    const w = mount(Table, { props: { columns, rows } });
    await w.findAll("th")[1].trigger("click");
    expect(w.emitted("sort")).toBeUndefined();
  });

  it("没有数据时给 emptyText", () => {
    const w = mount(Table, { props: { columns, rows: [], emptyText: "还没有客户" } });
    expect(w.text()).toContain("还没有客户");
  });
});

describe("Toast", () => {
  it("toast.success 之后 Toaster 里能读到文案", async () => {
    const w = mount(Toaster, { attachTo: document.body });
    toast.success("已保存");
    await nextTick();
    // Toaster 用 Teleport 挂到 body，wrapper.text() 拿到的是占位节点
    expect(document.body.textContent).toContain("已保存");
    w.unmount();
  });
});

describe("QiIcon", () => {
  it("已知图标渲染 svg 且含路径", () => {
    const w = mount(QiIcon, { props: { name: "QiSearch" } });
    const svg = w.find("svg");
    expect(svg.exists()).toBe(true);
    expect(svg.html()).toContain("<path");
  });

  it("名字写错时渲染虚线占位而不是空节点", () => {
    const w = mount(QiIcon, { props: { name: "QiSettings" } });
    expect(w.find("svg").exists()).toBe(false);
    const ph = w.find("span");
    expect(ph.exists()).toBe(true);
    expect(ph.attributes("title")).toContain("QiSettings");
    expect(ph.classes().join(" ")).toContain("border-dashed");
  });
});

describe("TreeView", () => {
  const ITEMS = [
    {
      id: "a",
      label: "售前",
      children: [
        { id: "a1", label: "华瑞制造" },
        { id: "a2", label: "恒信物流" },
      ],
    },
    { id: "b", label: "说明.md" },
  ];

  /** 按可见文本找行：展开状态一变，行的下标就会变，按序号断言会假绿。 */
  const row = (w: ReturnType<typeof mount>, label: string) =>
    w.findAll("[role=treeitem]").find((r) => r.text().trim() === label)!;

  it("单选：点第二行会替换掉第一行", async () => {
    const w = mount(TreeView, { props: { items: ITEMS, modelValue: "" } });
    await row(w, "售前").trigger("click");
    await row(w, "说明.md").trigger("click");
    expect(w.emitted("update:modelValue")!.at(-1)).toEqual(["b"]);
  });

  it("多选（非受控）：点两行是累加，再点一次是去掉", async () => {
    const w = mount(TreeView, { props: { items: ITEMS, multiple: true } });
    await row(w, "售前").trigger("click");
    await row(w, "说明.md").trigger("click");
    expect(w.emitted("update:modelValue")!.at(-1)).toEqual([["a", "b"]]);

    await row(w, "说明.md").trigger("click");
    expect(w.emitted("update:modelValue")!.at(-1)).toEqual([["a"]]);
  });

  it("多选（受控）：自己不改值，靠父组件回写", async () => {
    const w = mount(TreeView, { props: { items: ITEMS, multiple: true, modelValue: [] } });
    await row(w, "售前").trigger("click");
    expect(w.emitted("update:modelValue")!.at(-1)).toEqual([["a"]]);

    // 不回写的话第二次点击只报这一行 —— 受控组件的值只能由父组件决定
    await row(w, "说明.md").trigger("click");
    expect(w.emitted("update:modelValue")!.at(-1)).toEqual([["b"]]);
  });

  it("多选选中态多一个对勾图标，单选没有", () => {
    const svgs = (modelValue: string[] | string, multiple: boolean) =>
      mount(TreeView, { props: { items: ITEMS, multiple, modelValue } }).findAll("svg").length;

    expect(svgs(["b"], true)).toBe(svgs([], true) + 1);
    expect(svgs("b", false)).toBe(svgs("", false));
  });

  it("多选时 role=tree 带 aria-multiselectable", () => {
    const w = mount(TreeView, { props: { items: ITEMS, multiple: true } });
    expect(w.find("[role=tree]").attributes("aria-multiselectable")).toBe("true");
  });

  it("disabled 行点不动", async () => {
    const w = mount(TreeView, { props: { items: [{ id: "x", label: "只读", disabled: true }] } });
    await row(w, "只读").trigger("click");
    expect(w.emitted("update:modelValue")).toBeUndefined();
  });
});

describe("StatusDot", () => {
  it("三种颜色各自取对应的光晕与实心点", () => {
    const green = mount(StatusDot, { props: { color: "green" } });
    expect(green.classes().join(" ")).toContain("bg-status-dot-green-halo");
    expect(green.html()).toContain("bg-green-500");

    const indigo = mount(StatusDot, { props: { color: "indigo" } });
    expect(indigo.classes().join(" ")).toContain("bg-status-dot-indigo-halo");
    expect(indigo.html()).toContain("bg-indigo-500");
  });

  it("默认 green，且固定 aria-hidden（语义交给旁边文本）", () => {
    const w = mount(StatusDot);
    expect(w.classes().join(" ")).toContain("bg-status-dot-green-halo");
    expect(w.attributes("aria-hidden")).toBe("true");
  });
});
