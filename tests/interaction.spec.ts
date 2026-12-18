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
import AppShell from "../src/components/app-shell/AppShell.vue";
import DetailPage from "../src/components/detail-page/DetailPage.vue";
import EmptyState from "../src/components/empty-state/EmptyState.vue";
import FilterBar from "../src/components/filter-bar/FilterBar.vue";
import FormPage from "../src/components/form-page/FormPage.vue";
import NotificationCenter from "../src/components/notification-center/NotificationCenter.vue";
import RecordTable from "../src/components/record-table/RecordTable.vue";
import Combobox from "../src/components/combobox/Combobox.vue";
import Pagination from "../src/components/pagination/Pagination.vue";
import Popconfirm from "../src/components/popconfirm/Popconfirm.vue";
import Steps from "../src/components/steps/Steps.vue";
import Result from "../src/components/result/Result.vue";
import Rate from "../src/components/rate/Rate.vue";
import Transfer from "../src/components/transfer/Transfer.vue";
import Calendar from "../src/components/calendar/Calendar.vue";
import ContributionsCard from "../src/components/contributions-card/ContributionsCard.vue";
import BarListCard from "../src/components/bar-list-card/BarListCard.vue";
import FunnelChartCard from "../src/components/funnel-chart-card/FunnelChartCard.vue";
import AiThinkingCard from "../src/components/ai-thinking-card/AiThinkingCard.vue";
import AiComposer from "../src/components/ai-composer/AiComposer.vue";
import AiToolCallCard from "../src/components/ai-tool-call-card/AiToolCallCard.vue";
import { confirm, resolveConfirm, useConfirmState } from "../src/components/popconfirm/confirm";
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

/* ------------------------------------------------------- 应用层（0.4.0） */

const APP_COLUMNS = [
  { key: "name", label: "名称", sortable: true },
  { key: "amount", label: "金额", align: "right" as const, width: "100px" },
];

const appRows = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ id: String(i + 1), name: `规则 ${i + 1}`, amount: i * 10 }));

describe("RecordTable", () => {
  it("全选只覆盖当前页，不把未加载的行也塞进选中集合", async () => {
    const w = mount(RecordTable, {
      props: { columns: APP_COLUMNS, rows: appRows(5), pageSize: 2, selectable: true, modelValue: [] },
    });
    await w.find('[aria-label="全选"] [role="checkbox"]').trigger("click");
    expect(w.emitted("update:modelValue")?.[0]).toEqual([["1", "2"]]);
  });

  it("页内行数按 pageSize 切，翻页只发 update:page", async () => {
    const w = mount(RecordTable, {
      props: { columns: APP_COLUMNS, rows: appRows(5), pageSize: 2, selectable: true, modelValue: [] },
    });
    expect(w.findAll("tbody tr")).toHaveLength(2);

    const page2 = w.findAll("nav[aria-label='Pagination'] button").find((b) => b.text() === "2");
    await page2!.trigger("click");
    expect(w.emitted("update:page")?.[0]).toEqual([2]);
  });

  it("传了 total 就把 rows 当当前页，不再切片", () => {
    const w = mount(RecordTable, {
      props: { columns: APP_COLUMNS, rows: appRows(2), total: 9, pageSize: 2 },
    });
    expect(w.findAll("tbody tr")).toHaveLength(2);
    expect(w.text()).toContain("显示 1–2 / 9 条");
  });

  it("可排序列的点击原样转发成 sort", async () => {
    const w = mount(RecordTable, { props: { columns: APP_COLUMNS, rows: appRows(3) } });
    await w.findAll("th")[0].trigger("click");
    expect(w.emitted("sort")?.[0]).toEqual(["name"]);
  });

  it("不开 selectable 就不插多选列", () => {
    const w = mount(RecordTable, { props: { columns: APP_COLUMNS, rows: appRows(2) } });
    expect(w.find('[aria-label="全选"]').exists()).toBe(false);
    expect(w.findAll("th")).toHaveLength(2);
  });

  it("开了分页就一直画分页器，一页也不例外", () => {
    const one = mount(RecordTable, { props: { columns: APP_COLUMNS, rows: appRows(2), pageSize: 10 } });
    const nav = one.find("nav[aria-label='Pagination']");
    expect(nav.exists()).toBe(true);
    // 只有一页时两个箭头都不可点，但位置要在
    expect(nav.findAll("button")[0].attributes("disabled")).toBeDefined();

    const off = mount(RecordTable, { props: { columns: APP_COLUMNS, rows: appRows(2) } });
    expect(off.find("nav[aria-label='Pagination']").exists()).toBe(false);
  });
});

describe("FilterBar", () => {
  it("selectedCount 为 0 时不出现「已选」与批量动作", () => {
    const w = mount(FilterBar, {
      props: { selectedCount: 0 },
      slots: { bulk: "<button>删除</button>" },
    });
    expect(w.text()).not.toContain("已选");
    expect(w.find("button").exists()).toBe(false);
  });

  it("有选中时计数与批量动作一起出现", () => {
    const w = mount(FilterBar, {
      props: { selectedCount: 3 },
      slots: { bulk: "<button>删除</button>" },
    });
    expect(w.text()).toContain("已选 3 条");
    expect(w.find("button").text()).toBe("删除");
  });
});

describe("NotificationCenter", () => {
  const items = [
    { id: "n1", title: "未读一条", body: "正文", time: "2 分钟前", unread: true, tag: "事件" },
    { id: "n2", title: "已读一条", body: "正文", time: "1 小时前", unread: false, tag: "规则" },
  ];

  it("点未读项同时发选中与已读两个事件", async () => {
    const w = mount(NotificationCenter, { props: { items, modelValue: "n2" } });
    await w.findAll("ul li button")[0].trigger("click");
    expect(w.emitted("update:modelValue")?.[0]).toEqual(["n1"]);
    expect(w.emitted("read")?.[0]).toEqual(["n1"]);
  });

  it("点已读项不重复发 read", async () => {
    const w = mount(NotificationCenter, { props: { items, modelValue: "n1" } });
    await w.findAll("ul li button")[1].trigger("click");
    expect(w.emitted("update:modelValue")?.[0]).toEqual(["n2"]);
    expect(w.emitted("read")).toBeUndefined();
  });

  it("未读筛选只留未读，且「全部已读」只在有未读时出现", async () => {
    const w = mount(NotificationCenter, { props: { items } });
    expect(w.findAll("ul li")).toHaveLength(2);

    const unreadTab = w.findAll("button").find((b) => b.text().startsWith("未读"));
    await unreadTab!.trigger("click");
    expect(w.findAll("ul li")).toHaveLength(1);

    const markAll = w.findAll("button").find((b) => b.text() === "全部已读");
    await markAll!.trigger("click");
    expect(w.emitted("mark-all")).toHaveLength(1);
  });
});

describe("DetailPage", () => {
  it("头卡渲染标题、描述、徽标与数字行", () => {
    const w = mount(DetailPage, {
      props: {
        title: "中电鸿信 · 风控中台",
        subtitle: "OP-2026-0417",
        badges: [{ label: "方案", color: "blue" as const }, { label: "进行中" }],
        stats: [{ label: "预计金额", value: "¥980,000" }],
      },
      slots: { actions: "<button>编辑</button>" },
    });
    expect(w.find("h1").text()).toContain("中电鸿信");
    expect(w.text()).toContain("OP-2026-0417");
    expect(w.text()).toContain("方案");
    expect(w.text()).toContain("¥980,000");
    expect(w.find("button").text()).toBe("编辑");
  });

  it("不传 back-href 就不画返回行", () => {
    const w = mount(DetailPage, { props: { title: "标题" } });
    expect(w.find("a").exists()).toBe(false);
  });
});

describe("FormPage", () => {
  it("吸底条的主次按钮分别发 submit / cancel", async () => {
    const w = mount(FormPage, { props: { title: "新建规则" } });
    const buttons = w.findAll("button");
    await buttons.find((b) => b.text() === "保存")!.trigger("click");
    await buttons.find((b) => b.text() === "取消")!.trigger("click");
    expect(w.emitted("submit")).toHaveLength(1);
    expect(w.emitted("cancel")).toHaveLength(1);
  });

  it("submitDisabled 时主按钮带原生 disabled", () => {
    const w = mount(FormPage, { props: { title: "新建规则", submitDisabled: true } });
    const primary = w.findAll("button").find((b) => b.text() === "保存")!;
    expect(primary.attributes("disabled")).toBeDefined();
  });

  it("有 #aside 才变成两栏", () => {
    const one = mount(FormPage, { props: { title: "A" }, slots: { default: "<div/>" } });
    expect(one.find("aside").exists()).toBe(false);

    const two = mount(FormPage, {
      props: { title: "A" },
      slots: { default: "<div/>", aside: "<div>右栏</div>" },
    });
    expect(two.find("aside").exists()).toBe(true);
  });
});

describe("AppShell", () => {
  const nav = [
    { label: "风控", items: [{ name: "rules", label: "规则台账", icon: "QiFilterFunnel" }] },
  ];

  it("当前项带 aria-current=page，其余没有", () => {
    const w = mount(AppShell, { props: { nav, active: "rules", title: "规则台账" } });
    const links = w.findAll("nav a");
    expect(links.filter((a) => a.attributes("aria-current") === "page")).toHaveLength(1);
  });

  it("contained 时不撑满视口（预览框、内嵌用）", () => {
    const full = mount(AppShell, { props: { nav, title: "A" } });
    expect(full.classes()).toContain("min-h-screen");

    const boxed = mount(AppShell, { props: { nav, title: "A", contained: true } });
    expect(boxed.classes()).not.toContain("min-h-screen");
    expect(boxed.classes()).toContain("h-full");
  });

  it("不开 collapsible 就没有收起按钮，也不响应 collapsed", () => {
    const w = mount(AppShell, { props: { nav, title: "A", collapsed: true } });
    expect(w.find('[aria-label="收起侧栏"]').exists()).toBe(false);
    // 没开开关时不该被 collapsed 带窄
    expect(w.find("aside").classes()).toContain("w-60");
  });

  it("收起按钮只发 update:collapsed，宽度由 v-model 决定", async () => {
    const w = mount(AppShell, { props: { nav, title: "A", collapsible: true, collapsed: false } });
    expect(w.find("aside").classes()).toContain("w-60");

    await w.find('[aria-label="收起侧栏"]').trigger("click");
    expect(w.emitted("update:collapsed")?.[0]).toEqual([true]);
  });

  it("收起后只剩图标：label 进 title，不再占位", async () => {
    const shut = mount(AppShell, { props: { nav, title: "A", collapsible: true, collapsed: true } });
    expect(shut.find("aside").classes()).toContain("w-16");
    expect(shut.find('nav a').attributes("title")).toBe("规则台账");
    expect(shut.find("nav").text()).not.toContain("规则台账");
    expect(shut.find('[aria-label="展开侧栏"]').exists()).toBe(true);
  });

  it("收起按钮位于侧栏顶部品牌行，无底部插槽时不渲染底栏", () => {
    const w = mount(AppShell, { props: { nav, title: "A", collapsible: true } });
    const aside = w.find("aside").element as HTMLElement;
    const brandRow = aside.firstElementChild as HTMLElement;
    const btn = w.find('[aria-label="收起侧栏"]').element as HTMLElement;

    expect(brandRow.contains(btn)).toBe(true);
    expect(aside.lastElementChild?.tagName).toBe("NAV");
  });

  it("sidebar-actions 插槽落在底部工具区，收起后仍在", () => {
    const slot = { "sidebar-actions": `<button data-test="theme">主题</button>` };

    const open = mount(AppShell, { props: { nav, title: "A", collapsible: true }, slots: slot });
    const openBar = open.find("aside").element.lastElementChild as HTMLElement;
    expect(openBar.querySelector('[data-test="theme"]')).not.toBeNull();

    const shut = mount(AppShell, {
      props: { nav, title: "A", collapsible: true, collapsed: true },
      slots: slot,
    });
    const shutBar = shut.find("aside").element.lastElementChild as HTMLElement;
    expect(shutBar.querySelector('[data-test="theme"]')).not.toBeNull();
  });

  it("收起后工具区竖排，外观开关不跟收起箭头挤成一行", () => {
    const slot = { "sidebar-actions": `<button data-test="theme">主题</button>` };

    const shut = mount(AppShell, {
      props: { nav, title: "A", collapsible: true, collapsed: true },
      slots: slot,
    });
    const tools = shut.find('[data-test="theme"]').element.parentElement as HTMLElement;
    expect(tools.className).toContain("flex-col");
    expect(tools.className).not.toContain("ms-auto");

    const open = mount(AppShell, {
      props: { nav, title: "A", collapsible: true },
      slots: slot,
    });
    const openTools = open.find('[data-test="theme"]').element.parentElement as HTMLElement;
    expect(openTools.className).toContain("items-center");
    expect(openTools.className).not.toContain("flex-col");
  });

  it("内容区不被 1200 锁死：收起后能用满腾出来的宽度", () => {
    const w = mount(AppShell, { props: { nav, title: "A", collapsible: true } });
    const inner = w.find("main").element.firstElementChild as HTMLElement;
    expect(inner.className).toContain("max-w-[1600px]");
    expect(inner.className).not.toContain("max-w-[1200px]");
  });
});

describe("EmptyState", () => {
  it("只给标题时不渲染说明行", () => {
    const w = mount(EmptyState, { props: { title: "没有数据" } });
    expect(w.findAll("p")).toHaveLength(1);
    expect(w.text()).toContain("没有数据");
  });
});

describe("P0 核心组件增强（Combobox / Pagination / Table / Popconfirm / QiIcon）", () => {
  it("Combobox 支持多选芯片展示与一键清空", async () => {
    const items = [
      { value: "a", label: "风控策略" },
      { value: "b", label: "财务台账" },
      { value: "c", label: "合同审批" },
    ];
    const w = mount(Combobox, {
      props: { modelValue: ["a", "b"], items, multiple: true, clearable: true, maxTagCount: 1 },
    });
    expect(w.text()).toContain("风控策略");
    expect(w.text()).toContain("+1");
    await w.find('button[aria-label="清空选择"]').trigger("click");
    expect(w.emitted("update:modelValue")?.[0]).toEqual([[]]);
    expect(w.emitted("clear")).toBeTruthy();
  });

  it("Pagination 支持总条数展示与每页条数切换并重置到第 1 页", async () => {
    const w = mount(Pagination, {
      props: { page: 3, totalPages: 10, total: 128, pageSize: 10, pageSizes: [10, 20, 50] },
    });
    expect(w.text()).toContain("共 128 条");
    const select = w.find('select[aria-label="每页显示条数"]');
    expect(select.exists()).toBe(true);
    await select.setValue("20");
    expect(w.emitted("update:pageSize")?.[0]).toEqual([20]);
    expect(w.emitted("update:page")?.[0]).toEqual([1]);
  });

  it("Table 支持 loading 骨架行、加载遮罩与行展开", async () => {
    const columns = [{ key: "name", label: "名称" }];
    const loadingEmpty = mount(Table, { props: { columns, rows: [], loading: true, loadingRows: 3 } });
    expect(loadingEmpty.findAll('[data-slot="table-skeleton-row"]')).toHaveLength(3);

    const rows = [{ id: "1", name: "杭州禾木网络", detail: "逾期 17 天" }];
    const loadingFilled = mount(Table, { props: { columns, rows, loading: true } });
    expect(loadingFilled.find('[data-slot="table-loading"]').exists()).toBe(true);

    const expandable = mount(Table, {
      props: { columns, rows, expandable: true, defaultExpandedKeys: ["1"] },
      slots: { expanded: ({ row }: { row: Record<string, unknown> }) => `详情：${row.detail}` },
    });
    expect(expandable.find('[data-slot="table-expanded-row"]').text()).toContain("详情：逾期 17 天");
    await expandable.find('button[aria-label="收起行详情"]').trigger("click");
    expect(expandable.find('[data-slot="table-expanded-row"]').exists()).toBe(false);
    await expandable.find('button[aria-label="展开行详情"]').trigger("click");
    expect(expandable.find('[data-slot="table-expanded-row"]').exists()).toBe(true);
  });

  it("Popconfirm 可挂载且命令式 confirm() 正确解析 true/false", async () => {
    const w = mount(Popconfirm, {
      props: { title: "确认删除？", confirmVariant: "danger" },
      slots: { default: "<button>删除</button>" },
    });
    expect(w.text()).toContain("删除");

    const p1 = confirm.danger("确认停用？", "不可撤销");
    expect(useConfirmState().open).toBe(true);
    resolveConfirm(true);
    expect(await p1).toBe(true);

    const p2 = confirm("继续？");
    resolveConfirm(false);
    expect(await p2).toBe(false);
  });

  it("新增企业常用 QiIcon 可正常渲染 SVG", () => {
    for (const name of ["QiGear", "QiSparkles", "QiShield", "QiRefresh", "QiDatabase"]) {
      const w = mount(QiIcon, { props: { name } });
      expect(w.find("svg").exists()).toBe(true);
    }
  });

  it("Steps / Result / Rate / Transfer / Calendar 核心交互正常", async () => {
    const steps = mount(Steps, {
      props: { current: 1, clickable: true, items: [{ title: "上传" }, { title: "映射" }, { title: "完成" }] },
    });
    await steps.findAll("button")[2].trigger("click");
    expect(steps.emitted("update:current")?.[0]).toEqual([2]);

    const res = mount(Result, { props: { status: "success", title: "导入完成", description: "写入 126 条" } });
    expect(res.text()).toContain("导入完成");

    const rate = mount(Rate, { props: { modelValue: 3, texts: ["差", "较差", "一般", "满意", "极好"] } });
    await rate.findAll("button")[4].trigger("click");
    expect(rate.emitted("update:modelValue")?.[0]).toEqual([5]);

    const transfer = mount(Transfer, {
      props: {
        modelValue: ["a"],
        items: [
          { key: "a", label: "已选项A" },
          { key: "b", label: "备选项B" },
        ],
      },
    });
    expect(transfer.text()).toContain("已选项A");
    expect(transfer.text()).toContain("备选项B");

    const cal = mount(Calendar, {
      props: { modelValue: "2026-12-17", events: [{ id: "e1", date: "2026-12-17", title: "评审会" }] },
    });
    const yearSel = cal.find('select[aria-label="选择年份"]');
    const monthSel = cal.find('select[aria-label="选择月份"]');
    expect((yearSel.element as HTMLSelectElement).value).toBe("2026");
    expect((monthSel.element as HTMLSelectElement).value).toBe("11");
    expect(cal.text()).toContain("评审会");
    await monthSel.setValue("0");
    expect((monthSel.element as HTMLSelectElement).value).toBe("0");
  });

  it("ContributionsCard / BarListCard / FunnelChartCard 正常渲染与计算", () => {
    const contrib = mount(ContributionsCard, {
      props: {
        title: "活跃度",
        total: 958,
        delta: "+14.8%",
        cells: [{ date: "2026-12-17", count: 12, level: 3 }],
      },
    });
    expect(contrib.text()).toContain("958");
    expect(contrib.text()).toContain("+14.8%");

    const bar = mount(BarListCard, {
      props: { title: "Top", items: [{ name: "R-1042", value: 60 }, { name: "R-1088", value: 40 }] },
    });
    expect(bar.text()).toContain("60%");
    expect(bar.text()).toContain("40%");

    const funnel = mount(FunnelChartCard, {
      props: { title: "漏斗", stages: [{ label: "告警", value: 200 }, { label: "闭环", value: 100 }] },
    });
    expect(funnel.text()).toContain("50%");
  });

  it("AiThinkingCard / AiComposer / AiToolCallCard 交互契约", async () => {
    const thinking = mount(AiThinkingCard, {
      props: {
        status: "done",
        duration: "1.9 秒",
        steps: [{ id: "1", label: "拉取规则样本", status: "done", duration: "0.4s" }],
      },
    });
    expect(thinking.text()).toContain("已思考 1.9 秒");
    expect(thinking.text()).not.toContain("拉取规则样本");
    await thinking.find("button").trigger("click");
    expect(thinking.text()).toContain("拉取规则样本");

    const composer = mount(AiComposer, {
      props: { modelValue: "查询高危事件", contextPercent: 35 },
    });
    expect(composer.text()).toContain("35%");
    await composer.find('button[aria-label="发送消息"]').trigger("click");
    expect(composer.emitted("submit")?.[0]).toEqual(["查询高危事件"]);

    const toolCall = mount(AiToolCallCard, {
      props: {
        name: "query_risk_event",
        summary: "EV-8839",
        status: "success",
        duration: "88ms",
        args: { id: "EV-8839" },
        result: { risk: "high" },
      },
    });
    expect(toolCall.text()).toContain("query_risk_event");
    expect(toolCall.text()).not.toContain("调用参数");
    await toolCall.find("button").trigger("click");
    expect(toolCall.text()).toContain("调用参数");
    expect(toolCall.text()).toContain("EV-8839");
  });
});
