/**
 * 文档站的目录数据。
 *
 * 只列**已经迁移到 Vue 的**组件 —— React 版有 44 个，这一版 45 条（多一条
 * 是 Vue 侧拆出来的标签组）。目录里出现打不开的条目比少几条更糟，所以每加
 * 一条都要先有能跑的文档页。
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
  /** 侧栏与总览卡片上的角标，如 "NEW" */
  tag?: string;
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
    name: "calendar",
    title: "日程日历",
    description:
      "全月视图日程日历，支持日期选择、今日跳转与多色事件徽标。",
    icon: "QiCalendar",
    tag: "NEW",
  },
  {
    name: "carousel",
    title: "轮播",
    description:
      "横向滑动的卡片序列，原生滚动吸附，带箭头与位置圆点。",
    icon: "QiArrowLeftRight",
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
    name: "color-picker",
    title: "取色器",
    description:
      "色板点选加自定义取值，值统一为 6 位 hex。",
    icon: "QiTagVert",
  },
  {
    name: "combobox",
    title: "组合框",
    description:
      "边打字边筛的下拉选择，支持多选芯片、一键清空与远程异步搜索。",
    icon: "QiChevronDown",
    tag: "NEW",
  },
  {
    name: "command-palette",
    title: "命令面板",
    description:
      "⌘K 唤出的动作清单，分组、搜索与键盘导航齐备。",
    icon: "QiSearch",
  },
  {
    name: "context-menu",
    title: "右键菜单",
    description:
      "右键、长按与 Shift+F10 打开的上下文动作，支持子菜单。",
    icon: "QiMoreVert",
  },
  {
    name: "date-picker",
    title: "日期选择",
    description:
      "单月日历选一天，先选后应用，值按 YYYY-MM-DD 存。",
    icon: "QiCalendar",
  },
  {
    name: "date-range-picker",
    title: "日期区间",
    description:
      "账期与签约周期选择，内置快捷区间与起止高亮，值按 [YYYY-MM-DD, YYYY-MM-DD] 存。",
    icon: "QiCalendar",
  },
  {
    name: "descriptions",
    title: "描述列表",
    description:
      "详情页 2–4 列只读键值对展示，支持网格描边、一键复制与插槽覆写。",
    icon: "QiFileText",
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
    name: "file-upload",
    title: "文件上传",
    description:
      "拖拽或点选上传，校验格式与体积，四边描边走进度。",
    icon: "QiCloudArrowUp",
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
      "页码、总条数与每页条数切换，窄容器自动切紧凑版。",
    icon: "QiArrowLeftRight",
    tag: "NEW",
  },
  {
    name: "popover",
    title: "气泡层",
    description:
      "锚定在触发元素旁的浮层容器，是下拉、菜单与提示的底座。",
    icon: "QiInformation",
  },
  {
    name: "popconfirm",
    title: "气泡确认",
    description:
      "行内二次确认气泡与命令式 confirm() 弹窗，用于删除、停用等高危操作。",
    icon: "QiCircleWarning",
    tag: "NEW",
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
    name: "rate",
    title: "评分",
    description:
      "星级满意度评分，支持悬停预览、分级文案与只读展示。",
    icon: "QiMedal",
    tag: "NEW",
  },
  {
    name: "result",
    title: "结果反馈",
    description:
      "操作完成、警告或失败后的标准结果页块，支持附加动作与明细卡片。",
    icon: "QiCircleCheck",
    tag: "NEW",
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
    name: "social-button",
    title: "第三方登录",
    description:
      "24 家品牌的登录按钮，品牌色、正版标与无障碍名一次带齐。",
    icon: "QiUser",
  },
  {
    name: "spinner",
    title: "加载指示",
    description:
      "旋转的加载标识，用于按钮内或区块加载。",
    icon: "QiLoader",
  },
  {
    name: "steps",
    title: "步骤条",
    description:
      "横向或纵向流程进度条，支持完成/进行/错误态与点击跳转。",
    icon: "QiArrowRight",
    tag: "NEW",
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
      "基础表格，支持列自定义、拖拽调宽、loading 骨架/遮罩与展开行。",
    icon: "QiArchive",
    tag: "NEW",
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
    name: "time-field",
    title: "时间输入",
    description:
      "逐段输入时刻，支持 12 小时制与秒，值按 24 小时制存储。",
    icon: "QiClock",
  },
  {
    name: "timeline",
    title: "时间线",
    description:
      "审批流节点、商机阶段进度与跟进记录，支持纵向记录与横向步骤条。",
    icon: "QiClock",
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
  {
    name: "transfer",
    title: "穿梭框",
    description:
      "双栏批量分配穿梭框，支持左右搜索、全选与双向移入移出。",
    icon: "QiArrowLeftRight",
    tag: "NEW",
  },
  {
    name: "tree-view",
    title: "树形视图",
    description:
      "嵌套目录的展开、选中与键盘导航，可画连接线。",
    icon: "QiMenu",
  },
];

/**
 * 应用层：由基础组件拼成的页面级构件。
 *
 * 与基础组件的区别不是「复杂」，而是**有没有 props 契约**。这些组件各自
 * 收编了 6 个模板页里重复的同一段结构（工具栏、全选、吸底保存条），使用方
 * 装的是「一整块行为」，不是几个 class。装它们会自动带上依赖的基础组件。
 */
export const APPLICATION: DocEntry[] = [
  {
    name: "app-shell",
    title: "应用外壳",
    description:
      "侧栏、顶栏与底部标签栏三处导航读同一份数组，1024 以下自动换底栏；侧栏可收到 64 只留图标。",
    icon: "QiRectangleKeyboard",
  },
  {
    name: "panel",
    title: "内容卡",
    description:
      "白底 + 描边的内容容器，标题行可带分隔线与右侧动作，表格类内容可贴边。",
    icon: "QiArchive",
  },
  {
    name: "stat-card",
    title: "指标卡",
    description:
      "一个数字、一条变化量，涨跌色按中文语境（涨红跌绿），缺省不给假方向。",
    icon: "QiChartColumn",
  },
  {
    name: "contributions-card",
    title: "活动热力图卡",
    description:
      "顶部大数字、汇总指标条与矩阵点阵热力图，适合风控活跃度与 AI 用量分布。",
    icon: "QiCalendar",
    tag: "NEW",
  },
  {
    name: "bar-list-card",
    title: "占比条排名卡",
    description:
      "横向柔和占比条排名列表，自动计算比例，适合规则命中 Top5 与渠道贡献。",
    icon: "QiAlignLeft",
    tag: "NEW",
  },
  {
    name: "ai-thinking-card",
    title: "AI 思考过程卡",
    description:
      "展示 AI 推理状态、实时步骤清单与耗时，完成后支持一键折叠为单行摘要随时回看。",
    icon: "QiSparkles",
    tag: "NEW",
  },
  {
    name: "ai-composer",
    title: "AI 流光输入条",
    description:
      "悬浮胶囊对话输入条，支持生成态蓝紫流光边框、模型与深度推理切换、附件挂载与上下文用量环。",
    icon: "QiBot",
    tag: "NEW",
  },
  {
    name: "ai-tool-call-card",
    title: "AI 工具调用卡",
    description:
      "展示智能体 Tool Call 的执行状态、耗时、调用入参与结构化 JSON 回执，支持一键折叠与复制。",
    icon: "QiCode",
    tag: "NEW",
  },
  {
    name: "funnel-chart-card",
    title: "转化漏斗图卡",
    description:
      "多阶段转化漏斗卡，自动汇总首尾总转化率与相邻阶段留存比例。",
    icon: "QiFilterFunnel",
    tag: "NEW",
  },
  {
    name: "filter-bar",
    title: "筛选栏",
    description:
      "搜索、筛选、选中后的批量动作与页面级动作排成一行，选中计数与批量按钮同源。",
    icon: "QiFilterFunnel",
  },
  {
    name: "record-table",
    title: "台账表",
    description:
      "表格套上卡片与工具栏，含多选、全选三态、分页与窄屏卡片列表。",
    icon: "QiAlignLeft",
  },
  {
    name: "detail-page",
    title: "详情页",
    description:
      "头部身份卡：标题、状态徽标、关键数字与主操作，正文用插槽往下排。",
    icon: "QiTagVert",
  },
  {
    name: "form-page",
    title: "表单页",
    description:
      "整页表单的骨架：带序号的表单分组、可选的右栏与吸底保存条。",
    icon: "QiPencil",
  },
  {
    name: "notification-center",
    title: "通知中心",
    description:
      "搜索、全部/未读筛选与列表，已读状态受控，详情交给插槽。",
    icon: "QiBell",
  },
  {
    name: "empty-state",
    title: "空状态",
    description:
      "没有数据时说清是没建过还是筛选没命中，并留一个能点的下一步。",
    icon: "QiFile",
  },
  {
    name: "editable-table",
    title: "可编辑子表",
    description:
      "合同标的、报销/付款明细行内录入，支持增删行、自动小计与底部合计行。",
    icon: "QiFileExcel",
  },
  {
    name: "auth-page",
    title: "企业登录页",
    description:
      "双栏企业认证页：左栏内置 WebGL 流体着色器品牌区与指标卡，右栏集成密码、验证码 OTP 与企业 SSO。",
    icon: "QiLock",
  },
];

/** 基础组件 + 应用层。文档站的上下页、检索都按这个顺序走。 */
export const ALL_ENTRIES: DocEntry[] = [...COMPONENTS, ...APPLICATION];


export interface NavItem {
  href: string;
  title: string;
  icon: string;
  /** 对应的组件 slug；总览这类非组件条目没有 */
  name?: string;
  /** 有手写文档页时在条目右侧点一个蓝点 */
  demo?: boolean;
  /** 右侧短文字标签，如 "NEW" */
  tag?: string;
}

export interface NavGroup {
  group: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    group: "快速入门",
    items: [
      { href: "?view=docs&p=getting-started", title: "开始使用", icon: "QiInformation", name: "getting-started" },
      { href: "?view=docs&p=install", title: "安装", icon: "QiCircleDownload", name: "install" },
      { href: "?view=docs&p=ai", title: "智能体接入", icon: "QiRectangleKeyboard", name: "ai" },
    ],
  },
  {
    group: "基础规范",
    items: [
      { href: "?view=docs&p=colors", title: "颜色", icon: "QiImages", name: "colors" },
      { href: "?view=docs&p=typography", title: "字体排版", icon: "QiAlignLeft", name: "typography" },
      { href: "?view=docs&p=index", title: "组件", icon: "QiArchive", name: "index" },
      { href: "?view=docs&p=templates", title: "模板", icon: "QiFile", name: "templates", tag: "NEW" },
    ],
  },
  {
    group: "应用组件",
    items: APPLICATION.map((item) => ({
      href: `?view=docs&p=${item.name}`,
      title: item.title,
      icon: item.icon,
      demo: false,
      name: item.name,
      tag: item.tag,
    })),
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
      tag: item.tag,
    })),
  },
];


export function getEntry(slug: string): DocEntry | undefined {
  return ALL_ENTRIES.find((item) => item.name === slug);
}
