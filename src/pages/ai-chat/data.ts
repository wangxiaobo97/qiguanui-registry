export interface Citation {
  id: string;
  title: string;
  source: string;
  excerpt: string;
  updatedAt: string;
}

export interface ThinkingStep {
  id: string;
  label: string;
  status: "pending" | "running" | "done";
}

export interface ArtifactCard {
  id: string;
  kind: "table" | "code" | "draft";
  tag: string;
  title: string;
  meta?: string;
  rows?: { label: string; value: string; note?: string; tone?: "default" | "danger" | "accent" }[];
  code?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  thinkingSteps?: ThinkingStep[];
  thinkingSeconds?: number;
  thinkingOpen?: boolean;
  phase?: "thinking" | "answering" | "done";
  artifact?: ArtifactCard;
  citations?: Citation[];
  feedback?: "up" | "down" | null;
  streaming?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  folder?: string;
  timeTag: string;
  messages: ChatMessage[];
}

export type ReasoningLevel = "low" | "medium" | "high";

export const MODEL_OPTIONS = [
  { value: "qiguan-pro", label: "Qiguan Pro", badge: "深度" },
  { value: "qiguan-fast", label: "Qiguan Fast", badge: "极速" },
  { value: "qiguan-rag", label: "Qiguan RAG", badge: "知识库" },
] as const;

export const REASONING_OPTIONS: { value: ReasoningLevel; label: string }[] = [
  { value: "low", label: "轻量" },
  { value: "medium", label: "标准" },
  { value: "high", label: "深度" },
];

export const STARTER_PROMPTS = [
  { title: "汇总本月逾期应收账款", desc: "按客户列出逾期金额、账龄与建议催收动作", icon: "QiFileExcel" },
  { title: "解释风控规则 R-1042 逻辑", desc: "查看触发阈值、近 30 天误报率与灰度建议", icon: "QiFilterFunnel" },
  { title: "起草大客户续约沟通邮件", desc: "结合中电鸿信年度框架协议生成正式跟进稿", icon: "QiMail" },
  { title: "生成 Q4 合规审计自查清单", desc: "覆盖权限最小化、高危操作留痕与导出审批", icon: "QiLock" },
] as const;

export const CITATION_MAP: Record<string, Citation> = {
  finance: {
    id: "C-1",
    title: "财务应收台账 · 2026-12",
    source: "业财数据库 / ar_ledger_202612",
    excerpt:
      "当前共 2 笔逾期应收款：杭州禾木网络（AR-2612-03，¥216,000，逾期 17 天）与无锡蓝湾科技（AR-2612-05，¥128,000，逾期 12 天），合计 ¥344,000。",
    updatedAt: "2026-12-17 09:00",
  },
  policy: {
    id: "C-2",
    title: "2026 企业销售折扣与用印制度.pdf",
    source: "制度知识库 · 第 4.2 节",
    excerpt:
      "年度框架协议单笔金额超过 100 万元且折扣低于 9.0 折时，需依次经大区总监、风控与法务复核、财务归档用印三级审批。",
    updatedAt: "2026-11-15",
  },
  rule: {
    id: "C-3",
    title: "风控规则文档 · R-1042",
    source: "风控策略库 · 账号安全",
    excerpt:
      "规则 R-1042：同一设备指纹在 10 分钟内登录超过 15 个不同账号且证件号离散度 > 0.6 时触发拦截。近 30 天命中 1,284 次，误报率 0.08%。",
    updatedAt: "2026-12-10",
  },
};

export function createInitialConversations(): Conversation[] {
  return [
    {
      id: "conv-1",
      title: "Q4 逾期应收款与催收建议",
      folder: "业财与风控项目",
      timeTag: "刚刚",
      messages: [
        {
          id: "m-1",
          role: "user",
          content: "帮我汇总一下本月已逾期的应收账款，并给出下一步催收优先级建议。",
        },
        {
          id: "m-2",
          role: "assistant",
          thinkingSeconds: 1.3,
          thinkingOpen: false,
          phase: "done",
          thinkingSteps: [
            { id: "s1", label: "检索业财库 ar_ledger_202612 已逾期单据", status: "done" },
            { id: "s2", label: "按未收余额与逾期天数降序归集统计", status: "done" },
            { id: "s3", label: "结合开票状态与负责人生成催收优先级", status: "done" },
          ],
          content:
            "已完成核对 — 截至今日（2026-12-17），本月共有 2 笔已逾期应收款，未收余额合计 ¥344,000。建议将杭州禾木网络列为 P0 今日跟进，无锡蓝湾科技同步发起对账提醒：",
          artifact: {
            id: "art-ar-2612",
            kind: "table",
            tag: "DATA",
            title: "ar_overdue_202612.csv",
            meta: "2 笔逾期 · ¥344,000",
            rows: [
              { label: "杭州禾木网络 · AR-2612-03", value: "¥216,000", note: "逾期 17 天 · 已开票 · 陈嘉", tone: "danger" },
              { label: "无锡蓝湾科技 · AR-2612-05", value: "¥128,000", note: "逾期 12 天 · 已开票 · 李振东", tone: "accent" },
              { label: "待催收小计（2 笔）", value: "¥344,000", note: "建议本周完成 100% 触达", tone: "default" },
            ],
          },
          citations: [CITATION_MAP.finance],
          feedback: null,
        },
      ],
    },
    {
      id: "conv-2",
      title: "8.8 折年度框架合同审批流",
      folder: "业财与风控项目",
      timeTag: "34m",
      messages: [
        {
          id: "m-3",
          role: "user",
          content: "中电鸿信 128 万的年度框架协议申请 8.8 折，需要走哪几级审批？",
        },
        {
          id: "m-4",
          role: "assistant",
          thinkingSeconds: 0.9,
          thinkingOpen: false,
          phase: "done",
          thinkingSteps: [
            { id: "s4", label: "检索《2026 企业销售折扣与用印制度》第 4.2 节", status: "done" },
            { id: "s5", label: "匹配金额 ≥ 100 万且折扣 < 9.0 折审批链路", status: "done" },
          ],
          content:
            "根据《2026 企业销售折扣与用印制度》，该合同需走三级特批流程：第 1 级大区总监（周亦）→ 第 2 级风控与法务（王小雨）→ 第 3 级财务用印（孙悦）。审批单 AP-20261217-01 当前已流转至第 2 级。",
          citations: [CITATION_MAP.policy],
          feedback: "up",
        },
      ],
    },
    {
      id: "conv-3",
      title: "风控规则 R-1042 误报率分析",
      folder: "业财与风控项目",
      timeTag: "2h",
      messages: [
        {
          id: "m-5",
          role: "user",
          content: "规则 R-1042 最近 30 天表现怎么样？适合继续收紧阈值吗？",
        },
        {
          id: "m-6",
          role: "assistant",
          thinkingSeconds: 1.1,
          thinkingOpen: false,
          phase: "done",
          thinkingSteps: [
            { id: "s6", label: "读取规则引擎 R-1042 近 30 天命中与误报指标", status: "done" },
            { id: "s7", label: "评估收紧阈值后的灰度流量影响范围", status: "done" },
          ],
          content:
            "规则 R-1042 近 30 天命中 1,284 次，确认误报率仅 0.08%（远低于 0.50% 红线）。建议先以 10% 灰度流量测试将阈值从 15 个账号收紧至 12 个：",
          artifact: {
            id: "art-rule-1042",
            kind: "code",
            tag: "RULE",
            title: "rule-r1042-gray.dsl",
            meta: "+12 -3",
            code: "rule \"R-1042-gray\" {\n  when device_distinct_accounts(10m) > 12\n   and id_card_entropy(10m) > 0.60\n  then action = CHALLENGE_MFA\n  rollout = 10% // observe 48h\n}",
          },
          citations: [CITATION_MAP.rule],
          feedback: null,
        },
      ],
    },
    {
      id: "conv-4",
      title: "Q4 合规审计自查清单",
      timeTag: "3天",
      messages: [],
    },
  ];
}

export function buildReply(
  prompt: string,
  useKnowledgeBase: boolean,
): { steps: string[]; content: string; artifact?: ArtifactCard; citations: Citation[] } {
  if (prompt.includes("逾期") || prompt.includes("应收") || prompt.includes("财务")) {
    return {
      steps: [
        "连接业财数据库 ar_ledger_202612",
        "筛选状态为「已逾期」与即将到期单据",
        "汇总未收余额并计算账龄权重",
        "生成可执行催收优先级明细",
      ],
      content: "已为你重新核对最新应收台账，当前共 2 笔逾期款项（均已开票），建议优先跟进杭州禾木网络与无锡蓝湾科技，预计本周可回笼 ¥344,000：",
      artifact: {
        id: `art-${Date.now()}`,
        kind: "table",
        tag: "DATA",
        title: "ar_collection_plan.csv",
        meta: "2 笔逾期 · ¥344,000",
        rows: [
          { label: "杭州禾木网络", value: "¥216,000", note: "逾期 17 天 · 已开票", tone: "danger" },
          { label: "无锡蓝湾科技", value: "¥128,000", note: "逾期 12 天 · 已开票", tone: "accent" },
          { label: "江苏云途数据", value: "¥460,000", note: "未到期 · 待开票", tone: "default" },
        ],
      },
      citations: [CITATION_MAP.finance],
    };
  }
  if (prompt.includes("规则") || prompt.includes("风控") || prompt.includes("R-1042")) {
    return {
      steps: ["定位风控策略库 R-1042 规则定义", "拉取近 30 天命中与误报抽检样本", "生成热更新灰度表达式"],
      content: "R-1042 核心用于识别同设备短时撞库或批量登录，近 30 天误报率 0.08%，可在策略台账直接灰度收紧阈值：",
      artifact: {
        id: `art-${Date.now()}`,
        kind: "code",
        tag: "RULE",
        title: "rule-r1042.dsl",
        meta: "误报 0.08%",
        code: "IF count_distinct(account_id, 10m, by=device_fp) > 15\n  AND entropy(id_hash, 10m) > 0.60\nTHEN intercept(level='HIGH')",
      },
      citations: [CITATION_MAP.rule],
    };
  }
  if (prompt.includes("邮件") || prompt.includes("续约") || prompt.includes("折扣")) {
    return {
      steps: ["检索中电鸿信年度框架协议字段", "核对 8.8 折特批审批进度", "生成商务续约跟进邮件草稿"],
      content: "已结合中电鸿信 8.8 折特批方案与 30/50/20% 分期条款起草续约跟进邮件，可直接复制发送或微调评审时间：",
      artifact: {
        id: `art-${Date.now()}`,
        kind: "draft",
        tag: "MAIL",
        title: "renewal-followup-zdhx.txt",
        meta: "8.8 折特批",
        code: "主题：关于 2027 年度风控中台框架协议续约及评审安排\n\n张主管，您好：\n关于 2027 年度框架协议（8.8 折特批方案），内部法务复核预计今日完成用印。\n附件为私有化部署拓扑图与 30/50/20% 分期计划，期待下周二评审会进一步确认。\n\n顺祝商祺！\n王小雨",
      },
      citations: [CITATION_MAP.policy],
    };
  }
  return {
    steps: [
      `解析问题意图（${useKnowledgeBase ? "已挂载 3 个企业知识库" : "通用推理模式"}）`,
      "交叉核对制度规范与近 7 日台账记录",
      "输出结构化核查要点",
    ],
    content: `针对「${prompt}」，建议按三步推进：1) 核对「组织与权限」「审批中心」与「审计日志」近 7 日记录；2) 高危变更确保留存 Diff 快照并走二级审批；3) 如需导出自查清单或定位具体单据，可直接继续追问。`,
    citations: useKnowledgeBase ? [CITATION_MAP.policy, CITATION_MAP.rule] : [],
  };
}
