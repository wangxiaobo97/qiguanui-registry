/**
 * 模板页的模拟数据。
 *
 * 所有页面共用一份 —— 工作台的商机出现在概览的待办里、风险事件挂在同一个客户名下，
 * 逐页各编一份数据的话，点来点去会发现对不上，比没有数据更像半成品。
 */

export type CustomerRow = {
  id: string;
  name: string;
  owner: string;
  expireAt: string;
  amount: number;
  status: "renewing" | "churned";
};

export const CUSTOMERS: CustomerRow[] = [
  { id: "1", name: "中电鸿信信息科技", owner: "王小雨", expireAt: "2026-12-31", amount: 1280000, status: "renewing" },
  { id: "2", name: "江苏云途数据", owner: "李振东", expireAt: "2027-01-15", amount: 860000, status: "renewing" },
  { id: "3", name: "杭州禾木网络", owner: "陈嘉", expireAt: "2026-11-30", amount: 432000, status: "renewing" },
  { id: "4", name: "南京元启智能", owner: "周亦", expireAt: "2026-10-08", amount: 275000, status: "churned" },
  { id: "5", name: "苏州思沃软件", owner: "王小雨", expireAt: "2027-03-20", amount: 1560000, status: "renewing" },
  { id: "6", name: "合肥知源信息", owner: "陈嘉", expireAt: "2026-09-12", amount: 198000, status: "churned" },
  { id: "7", name: "无锡蓝湾科技", owner: "李振东", expireAt: "2027-02-28", amount: 640000, status: "renewing" },
  { id: "8", name: "常州恒远装备", owner: "周亦", expireAt: "2027-04-09", amount: 312000, status: "renewing" },
];

export const STAGES = ["线索", "初访", "需求", "方案", "报价", "商务", "签约"];

export type Opportunity = {
  id: string;
  name: string;
  customer: string;
  amount: number;
  stage: string;
  owner: string;
  updatedAt: string;
  winRate: number;
  next: string;
};

export const OPPORTUNITIES: Opportunity[] = [
  {
    id: "OPP-2412-018",
    name: "风控中台二期扩容",
    customer: "中电鸿信信息科技",
    amount: 980000,
    stage: "方案",
    owner: "王小雨",
    updatedAt: "2026-12-02 09:40",
    winRate: 65,
    next: "12-05 提交方案评审",
  },
  {
    id: "OPP-2412-011",
    name: "续约 + 规则引擎替换",
    customer: "苏州思沃软件",
    amount: 1560000,
    stage: "商务",
    owner: "王小雨",
    updatedAt: "2026-12-01 17:20",
    winRate: 80,
    next: "12-04 谈年度折扣",
  },
  {
    id: "OPP-2411-032",
    name: "数据治理试点",
    customer: "江苏云途数据",
    amount: 460000,
    stage: "报价",
    owner: "李振东",
    updatedAt: "2026-11-30 11:05",
    winRate: 55,
    next: "等待对方预算确认",
  },
  {
    id: "OPP-2411-024",
    name: "合规审查自动化",
    customer: "无锡蓝湾科技",
    amount: 320000,
    stage: "需求",
    owner: "李振东",
    updatedAt: "2026-11-27 15:10",
    winRate: 40,
    next: "12-03 需求澄清会",
  },
  {
    id: "OPP-2411-009",
    name: "风控看板私有化",
    customer: "常州恒远装备",
    amount: 275000,
    stage: "初访",
    owner: "周亦",
    updatedAt: "2026-11-21 10:30",
    winRate: 25,
    next: "约现场演示",
  },
];

export type RuleRow = {
  id: string;
  name: string;
  scene: string;
  enabled: boolean;
  hit: number;
  updatedAt: string;
  owner: string;
};

export const RULES: RuleRow[] = [
  { id: "R-1042", name: "同一设备 10 分钟内多账号登录", scene: "账号安全", enabled: true, hit: 1284, updatedAt: "12-01 16:22", owner: "王小雨" },
  { id: "R-1038", name: "异地登录 + 大额提现同时命中", scene: "资金风险", enabled: true, hit: 326, updatedAt: "12-01 09:15", owner: "李振东" },
  { id: "R-1031", name: "30 天内新增设备占比超 60%", scene: "团伙识别", enabled: true, hit: 87, updatedAt: "11-29 14:40", owner: "周亦" },
  { id: "R-1027", name: "收货地址与常用地不一致", scene: "交易风险", enabled: false, hit: 41, updatedAt: "11-26 11:08", owner: "陈嘉" },
  { id: "R-1019", name: "同一证件号关联超过 5 个账号", scene: "团伙识别", enabled: true, hit: 512, updatedAt: "11-25 18:02", owner: "王小雨" },
  { id: "R-1012", name: "夜间 2-5 点高频小额下单", scene: "交易风险", enabled: false, hit: 193, updatedAt: "11-20 08:47", owner: "陈嘉" },
];

export type StrategyRow = {
  id: string;
  name: string;
  level: "低" | "中" | "高";
  rules: number;
  coverage: number;
  status: "生效中" | "灰度中" | "已停用";
  updatedAt: string;
};

export const STRATEGIES: StrategyRow[] = [
  { id: "S-201", name: "登录环节实时拦截", level: "高", rules: 14, coverage: 92, status: "生效中", updatedAt: "12-02 08:10" },
  { id: "S-198", name: "提现前置二次校验", level: "高", rules: 9, coverage: 88, status: "生效中", updatedAt: "12-01 19:35" },
  { id: "S-194", name: "营销活动刷单识别", level: "中", rules: 12, coverage: 76, status: "灰度中", updatedAt: "11-30 16:20" },
  { id: "S-187", name: "新客首单风险定价", level: "中", rules: 7, coverage: 64, status: "生效中", updatedAt: "11-28 10:05" },
  { id: "S-180", name: "存量客户额度调整", level: "低", rules: 5, coverage: 41, status: "已停用", updatedAt: "11-22 13:44" },
  { id: "S-176", name: "设备指纹漂移监控", level: "低", rules: 4, coverage: 58, status: "生效中", updatedAt: "11-19 09:12" },
];

export type EventRow = {
  id: string;
  title: string;
  customer: string;
  level: "高" | "中" | "低";
  status: "待处置" | "处置中" | "已关闭";
  occurredAt: string;
  owner: string;
};

export const EVENTS: EventRow[] = [
  { id: "EV-8842", title: "同一设备批量注册 37 个账号", customer: "杭州禾木网络", level: "高", status: "处置中", occurredAt: "12-02 10:12", owner: "王小雨" },
  { id: "EV-8839", title: "提现请求集中来自 3 个新设备", customer: "中电鸿信信息科技", level: "高", status: "待处置", occurredAt: "12-02 09:38", owner: "李振东" },
  { id: "EV-8831", title: "收货地址聚集在同一园区", customer: "无锡蓝湾科技", level: "中", status: "处置中", occurredAt: "12-01 21:04", owner: "周亦" },
  { id: "EV-8824", title: "凌晨高频小额下单异常", customer: "合肥知源信息", level: "中", status: "已关闭", occurredAt: "12-01 03:52", owner: "陈嘉" },
  { id: "EV-8817", title: "同一证件号关联 8 个账号", customer: "江苏云途数据", level: "高", status: "已关闭", occurredAt: "11-30 18:26", owner: "王小雨" },
  { id: "EV-8809", title: "设备指纹短时间内反复变更", customer: "常州恒远装备", level: "低", status: "已关闭", occurredAt: "11-29 14:11", owner: "周亦" },
  { id: "EV-8802", title: "优惠券领取速率超阈值", customer: "苏州思沃软件", level: "低", status: "处置中", occurredAt: "11-28 11:47", owner: "陈嘉" },
];

export type NotificationAction = {
  id: string;
  label: string;
  variant?: "primary" | "secondary";
  resultText: string;
};

export type NotificationRow = {
  id: string;
  title: string;
  body: string;
  source: string;
  category: "mention" | "system";
  actor?: string;
  targetPage?: string;
  time: string;
  unread: boolean;
  level: "高" | "中" | "低";
  actions?: NotificationAction[];
};

export const NOTIFICATIONS: NotificationRow[] = [
  {
    id: "N-1",
    title: "EV-8839 已升级为高优先级",
    body: "提现请求在 10 分钟内集中来自 3 个新设备，系统按「提现前置二次校验」策略自动升级，等待人工确认。",
    source: "风险事件",
    category: "system",
    targetPage: "events",
    time: "9 分钟前",
    unread: true,
    level: "高",
    actions: [
      { id: "handle", label: "立即处置", variant: "primary", resultText: "已接管 EV-8839 并转入处置中" },
      { id: "ignore", label: "暂缓", variant: "secondary", resultText: "已将 EV-8839 暂缓 30 分钟" },
    ],
  },
  {
    id: "N-7",
    title: "周亦 在合同审批中 @了你",
    body: "@王小雨 请确认「中电鸿信二期扩容」风控附加条款，法务已完成初审，今天 16:00 前需会签。",
    source: "审批提及",
    category: "mention",
    actor: "周亦",
    targetPage: "approvals",
    time: "18 分钟前",
    unread: true,
    level: "高",
    actions: [
      { id: "approve", label: "同意会签", variant: "primary", resultText: "已同意「中电鸿信二期扩容」风控会签" },
      { id: "reject", label: "退回补充", variant: "secondary", resultText: "已退回并通知周亦补充风控条款" },
    ],
  },
  {
    id: "N-2",
    title: "李振东 在商机 OPP-2412-018 提及了你",
    body: "@王小雨「风控中台二期扩容」已推进到方案阶段，需要你补充设备指纹规则压测报告。",
    source: "商机",
    category: "mention",
    actor: "李振东",
    targetPage: "opportunity",
    time: "32 分钟前",
    unread: true,
    level: "中",
    actions: [
      { id: "ack", label: "收到跟进", variant: "primary", resultText: "已回复李振东并加入今日待办" },
    ],
  },
  {
    id: "N-3",
    title: "策略 S-194 灰度覆盖率到 76%",
    body: "营销活动刷单识别已灰度到 76%，误报率 0.42%，低于设定的 0.8% 阈值。",
    source: "策略",
    category: "system",
    targetPage: "strategies",
    time: "1 小时前",
    unread: true,
    level: "低",
    actions: [
      { id: "promote", label: "全量发布", variant: "primary", resultText: "已提交策略 S-194 全量发布任务" },
    ],
  },
  {
    id: "N-4",
    title: "陈嘉 邀请你复核「杭州禾木网络」续约",
    body: "续约金额 43.2 万，30 天内到期。@王小雨 麻烦协助导出近半年风险拦截收益报告。",
    source: "客户",
    category: "mention",
    actor: "陈嘉",
    targetPage: "customers",
    time: "3 小时前",
    unread: false,
    level: "中",
  },
  {
    id: "N-5",
    title: "规则 R-1027 已停用 48 小时",
    body: "停用期间该规则未参与计算，命中数停留在 41。确认不再需要后可以归档。",
    source: "规则",
    category: "system",
    targetPage: "rules",
    time: "昨天 18:20",
    unread: false,
    level: "低",
    actions: [
      { id: "archive", label: "一键归档", variant: "secondary", resultText: "已归档规则 R-1027" },
    ],
  },
  {
    id: "N-6",
    title: "周报已生成：11-24 至 11-30",
    body: "本期新增高风险事件 6 起，已处置 5 起；商机赢单率 62%，较上期提升 4 个百分点。",
    source: "报表",
    category: "system",
    targetPage: "analytics",
    time: "昨天 09:00",
    unread: false,
    level: "低",
  },
];

export const TODOS = [
  { id: "T-1", title: "确认 EV-8839 处置结论", due: "今天 14:00", tag: "风险事件", level: "高" as const, done: false },
  { id: "T-2", title: "提交风控中台二期方案", due: "今天 18:00", tag: "商机", level: "中" as const, done: false },
  { id: "T-3", title: "与苏州思沃谈年度折扣", due: "明天 10:00", tag: "商务", level: "中" as const, done: false },
  { id: "T-4", title: "复盘上周误报率 Top3 规则", due: "12-04", tag: "规则", level: "低" as const, done: false },
  { id: "T-5", title: "归档规则 R-1027", due: "12-05", tag: "规则", level: "低" as const, done: true },
];

export const AGENTS = [
  { id: "risk", name: "风控分析", role: "事件研判", color: "pink" as const, initials: "风" },
  { id: "crm", name: "客户助手", role: "商机跟进", color: "blue" as const, initials: "客" },
  { id: "data", name: "数据核对", role: "指标校验", color: "lime" as const, initials: "数" },
  { id: "write", name: "纪要整理", role: "会议记录", color: "neutral" as const, initials: "纪" },
];

export const TREND_WEEKS = ["第 45 周", "第 46 周", "第 47 周", "第 48 周", "第 49 周", "本周"];
export const TREND_EVENTS = [42, 51, 46, 58, 49, 37];
export const TREND_RENEW = [62, 58, 71, 66, 74, 81];

export function fmtMoney(value: number) {
  return "¥" + value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** 万元口径，图表里的轴标签用这个更短。 */
export function fmtWan(value: number) {
  return `${Math.round(value / 10000)}万`;
}
