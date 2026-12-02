/**
 * 文档站的目录数据。
 *
 * 只列**已经迁移到 Vue 的**组件 —— React 版有 44 个，这一版到 35 个。
 * 目录里出现打不开的条目比少几条更糟，所以宁可短。
 */
export interface DocEntry {
  /** 路由 slug，也用作 URL 的 p 参数 */
  name: string;
  title: string;
  description: string;
  /** 侧栏图标，取自 components/icon/icons.json */
  icon: string;
  /** 是否已经有手写文档页（没有的落到「待补」占位页） */
  written?: boolean;
}

export const COMPONENTS: DocEntry[] = [
  {
    name: "accordion",
    title: "折叠面板",
    description:
      "可展开收起的若干区块，支持单开与多开模式。",
    icon: "QiChevronDown",
  },
  {
    name: "announcement",
    title: "公告",
    description:
      "带图标与关闭按钮的公告条，用于版本更新与重要提示。",
    icon: "QiMedal",
  },
  {
    name: "avatar",
    title: "头像",
    description:
      "有图显示图片、无图显示首字母，四档尺寸与四种底色。",
    icon: "QiUser",
  },
  {
    name: "badge",
    title: "徽标",
    description:
      "状态徽标与标签，用于表达状态、分类与数量。",
    icon: "QiCircleWarning",
  },
  {
    name: "breadcrumb",
    title: "面包屑",
    description:
      "层级路径导航，支持链接、按钮与当前页三种形态。",
    icon: "QiChevronRight",
  },
  {
    name: "button",
    title: "按钮",
    description:
      "三种尺寸的主要、次要、幽灵与危险变体，支持前后图标槽、仅图标方形模式，以及原生的悬停、按下与禁用状态。",
    icon: "QiPlus",
    written: true,
  },
  {
    name: "checkbox",
    title: "复选框",
    description:
      "支持单选、多选与半选状态，含独立的分组用法。",
    icon: "QiCharCheck",
  },
  {
    name: "chip",
    title: "标签",
    description:
      "短标签，用于分类、筛选项与选中态标记。",
    icon: "QiCharMultiply",
  },
  {
    name: "divider",
    title: "分隔线",
    description:
      "横向分隔线，三种表面并可带文字内容。",
    icon: "QiCharMinus",
  },
  {
    name: "drawer",
    title: "抽屉",
    description:
      "从屏幕边缘滑入的面板，与弹窗共用焦点与关闭行为。",
    icon: "QiArrowRight",
  },
  {
    name: "dropdown",
    title: "下拉菜单",
    description:
      "带分组、分隔线与图标槽的动作菜单，支持危险项。",
    icon: "QiMoreVert",
  },
  {
    name: "input",
    title: "输入框",
    description:
      "带标签与提示文本的单行输入，覆盖默认、聚焦、错误、禁用四态。",
    icon: "QiPencil",
  },
  {
    name: "input-otp",
    title: "验证码输入",
    description:
      "一位一格的验证码输入，支持粘贴与系统自动填充。",
    icon: "QiCharCheck",
  },
  {
    name: "kbd",
    title: "快捷键",
    description:
      "键帽样式的快捷键提示，用于命令面板与提示文案。",
    icon: "QiRectangleKeyboard",
  },
  {
    name: "meter",
    title: "量表",
    description:
      "带阈值的用量表，用于容量、额度这类有上限的指标。",
    icon: "QiChartColumn",
  },
  {
    name: "modal",
    title: "模态框",
    description:
      "居中弹窗，含标题、描述与操作区，支持尺寸档位与关闭方式控制。",
    icon: "QiChevronRight",
  },
  {
    name: "notification",
    title: "通知",
    description:
      "常驻的消息卡片，带状态、时间、动作与关闭。",
    icon: "QiBell",
  },
  {
    name: "number-field",
    title: "数字输入",
    description:
      "带加减步进的数字输入，到边界自动禁用。",
    icon: "QiArrowUpDown",
  },
  {
    name: "pagination",
    title: "分页",
    description:
      "页码、上一页与下一页，窄容器自动切紧凑版。",
    icon: "QiArrowLeftRight",
  },
  {
    name: "popover",
    title: "气泡层",
    description:
      "锚定在触发元素旁的浮层容器，是下拉、菜单与提示的底座。",
    icon: "QiInformation",
  },
  {
    name: "progress",
    title: "进度条",
    description:
      "线形进度与不确定态，可显示百分比。",
    icon: "QiArrowRight",
  },
  {
    name: "radio",
    title: "单选框",
    description:
      "一组互斥选项，支持横向与纵向排布以及禁用态。",
    icon: "QiCircleCheck",
  },
  {
    name: "search-field",
    title: "搜索框",
    description:
      "带搜索图标与清除按钮的查询输入，用于列表页顶部筛选。",
    icon: "QiSearch",
  },
  {
    name: "segmented",
    title: "分段控件",
    description:
      "多个互斥视图的切换开关，带滑动指示块。",
    icon: "QiFilterFunnel",
  },
  {
    name: "select",
    title: "下拉选择",
    description:
      "单选下拉，支持分组与键盘交互。",
    icon: "QiArrowUpDown",
  },
  {
    name: "skeleton",
    title: "骨架屏",
    description:
      "内容加载前的占位块，保持布局不跳动。",
    icon: "QiCopy",
  },
  {
    name: "slider",
    title: "滑块",
    description:
      "在连续或分段区间内取值，可单值也可双端区间。",
    icon: "QiArrowLeft",
  },
  {
    name: "spinner",
    title: "加载指示",
    description:
      "旋转的加载标识，用于按钮内或区块加载。",
    icon: "QiLoader",
  },
  {
    name: "switch",
    title: "开关",
    description:
      "二元状态的即时切换控件，用于设置项的开启与关闭。",
    icon: "QiWarningAlert",
  },
  {
    name: "table",
    title: "表格",
    description:
      "基础表格与排序、选择、空状态配合使用。",
    icon: "QiArchive",
  },
  {
    name: "tabs",
    title: "标签页",
    description:
      "页内视图切换，含下划线式两种形态。",
    icon: "QiMenu",
  },
  {
    name: "tag",
    title: "标签组",
    description:
      "可选、可删的标签集合，颜色与 Chip 共用一套。",
    icon: "QiTagVert",
  },
  {
    name: "textarea",
    title: "多行输入",
    description:
      "可自适应高度的多行文本域，沿用输入框的标签与错误态。",
    icon: "QiAlignLeft",
  },
  {
    name: "toast",
    title: "轻提示",
    description:
      "短期出现后自动消失的操作反馈，支持多种状态与操作按钮。",
    icon: "QiBell",
  },
  {
    name: "tooltip",
    title: "文字提示",
    description:
      "悬停或聚焦时出现的简短说明，不承载交互元素。",
    icon: "QiInformation",
  },
];

export interface NavItem {
  href: string;
  title: string;
  icon: string;
  /** 对应的组件 slug；总览这类非组件条目没有 */
  name?: string;
  /** 有手写文档页时在条目右侧点一个蓝点 */
  demo?: boolean;
}

export interface NavGroup {
  group: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    group: "快速入门",
    items: [{ href: "?view=docs&p=index", title: "组件总览", icon: "QiArchive" }],
  },
  {
    group: "基础组件",
    items: COMPONENTS.map((item) => ({
      href: `?view=docs&p=${item.name}`,
      title: item.title,
      icon: item.icon,
      // 全部组件都有文档页后，蓝点不再区分任何东西，整体关掉（与参考站同一判断）
      demo: false,
      name: item.name,
    })),
  },
];


export function getEntry(slug: string): DocEntry | undefined {
  return COMPONENTS.find((item) => item.name === slug);
}
