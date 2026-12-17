<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import Panel from "@/components/panel/Panel.vue";
import SearchField from "@/components/search-field/SearchField.vue";
import Select from "@/components/select/Select.vue";
import Button from "@/components/button/Button.vue";
import IconButton from "@/components/button/IconButton.vue";
import Avatar from "@/components/avatar/Avatar.vue";
import Chip from "@/components/chip/Chip.vue";
import Textarea from "@/components/textarea/Textarea.vue";
import Drawer from "@/components/drawer/Drawer.vue";
import Spinner from "@/components/spinner/Spinner.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import { toast } from "@/components/toast/store";

/**
 * AI 问答助手页：
 * 左侧多会话历史 + 中央流式对话流（含可折叠思考过程、知识库引用来源抽屉、点赞/复制/重新生成）+ 底部多模式输入器。
 */

interface Citation {
  id: string;
  title: string;
  source: string;
  excerpt: string;
  updatedAt: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  time: string;
  thinking?: string;
  thinkingDuration?: string;
  thinkingOpen?: boolean;
  citations?: Citation[];
  feedback?: "up" | "down" | null;
  streaming?: boolean;
}

interface Conversation {
  id: string;
  title: string;
  group: "今天" | "近 7 天";
  updatedAt: string;
  messages: ChatMessage[];
}

const MODEL_OPTIONS = [
  { value: "qiguan-pro", label: "Qiguan-Pro · 深度推理" },
  { value: "qiguan-fast", label: "Qiguan-Fast · 极速响应" },
  { value: "qiguan-rag", label: "Qiguan-RAG · 知识库增强" },
];

const STARTER_PROMPTS = [
  {
    title: "汇总本月逾期应收账款",
    desc: "按客户列出逾期金额、账龄与建议催收动作",
    icon: "QiFileExcel",
  },
  {
    title: "解释风控规则 R-1042 逻辑",
    desc: "查看触发阈值、近 30 天误报率与灰度建议",
    icon: "QiFilterFunnel",
  },
  {
    title: "起草大客户续约沟通邮件",
    desc: "结合中电鸿信年度框架协议生成正式跟进稿",
    icon: "QiMail",
  },
  {
    title: "生成 Q4 合规审计自查清单",
    desc: "覆盖权限最小化、高危操作留痕与导出审批",
    icon: "QiLock",
  },
];

const CITATION_MAP: Record<string, Citation> = {
  finance: {
    id: "C-1",
    title: "财务应收台账 · 2026-12",
    source: "业财数据库 / ar_ledger_202612",
    excerpt: "当前共 2 笔逾期应收款：杭州禾木网络（AR-2612-03，¥216,000，逾期 17 天）与无锡蓝湾科技（AR-2612-05，¥128,000，逾期 12 天），合计 ¥344,000。",
    updatedAt: "2026-12-17 09:00",
  },
  policy: {
    id: "C-2",
    title: "2026 企业销售折扣与用印制度.pdf",
    source: "制度知识库 · 第 4.2 节",
    excerpt: "年度框架协议单笔金额超过 100 万元且折扣低于 9.0 折时，需依次经大区总监、风控与法务复核、财务归档用印三级审批。",
    updatedAt: "2026-11-15",
  },
  rule: {
    id: "C-3",
    title: "风控规则文档 · R-1042",
    source: "风控策略库 · 账号安全",
    excerpt: "规则 R-1042：同一设备指纹在 10 分钟内登录超过 15 个不同账号且证件号离散度 > 0.6 时触发拦截。近 30 天命中 1,284 次，误报率 0.08%。",
    updatedAt: "2026-12-10",
  },
};

const conversations = ref<Conversation[]>([
  {
    id: "conv-1",
    title: "Q4 逾期应收款与催收建议",
    group: "今天",
    updatedAt: "09:42",
    messages: [
      {
        id: "m-1",
        role: "user",
        content: "帮我汇总一下本月已逾期的应收账款，并给出下一步催收优先级建议。",
        time: "09:40",
      },
      {
        id: "m-2",
        role: "assistant",
        time: "09:40",
        thinkingDuration: "1.3 秒",
        thinkingOpen: false,
        thinking:
          "1. 检索财务收付款台账（ar_ledger_202612）中状态为「已逾期」的记录。\n2. 按未收余额与逾期天数降序排列，计算合计金额。\n3. 结合客户负责人与开票状态生成可执行的催收建议。",
        content: `截至今日（2026-12-17），本月共有 **2 笔已逾期应收款**，未收余额合计 **¥344,000**：

1. **杭州禾木网络（AR-2612-03）** — 未收 ¥216,000（验收款 50%，已开票，负责人：陈嘉）
   - 逾期 17 天，金额占比 62.8%，建议列为 **P0 优先跟进**，今日联系客户采购核对付款排期。
2. **无锡蓝湾科技（AR-2612-05）** — 未收 ¥128,000（尾款 20%，已开票，负责人：李振东）
   - 逾期 12 天，建议在「财务对账」页发起对账提醒，并同步客户成功确认验收单回传。

如需直接生成催收邮件草稿或导出明细表，告诉我客户名称即可。`,
        citations: [CITATION_MAP.finance],
        feedback: null,
      },
    ],
  },
  {
    id: "conv-2",
    title: "8.8 折年度框架合同审批流说明",
    group: "今天",
    updatedAt: "08:55",
    messages: [
      {
        id: "m-3",
        role: "user",
        content: "中电鸿信 128 万的年度框架协议申请 8.8 折，需要走哪几级审批？",
        time: "08:55",
      },
      {
        id: "m-4",
        role: "assistant",
        time: "08:55",
        thinkingDuration: "0.9 秒",
        thinkingOpen: false,
        thinking: "检索制度知识库《2026 企业销售折扣与用印制度》第 4.2 节，匹配金额 ≥ 100 万且折扣 < 9.0 折的审批流。",
        content: `根据《2026 企业销售折扣与用印制度》，该合同同时满足「金额 > 100 万」与「折扣 < 9.0 折」，需走 **三级特批流程**：

- **第 1 级**：大区总监审批（周亦）— 复核折扣合理性与续约战略价值
- **第 2 级**：风控与法务复核（王小雨）— 核验违约责任上限与数据合规条款
- **第 3 级**：财务复核与用印（孙悦）— 确认税率、账期条款并归档用印

当前审批单 **AP-20261217-01** 已流转至第 2 级，可直接前往「审批中心」处理。`,
        citations: [CITATION_MAP.policy],
        feedback: "up",
      },
    ],
  },
  {
    id: "conv-3",
    title: "风控规则 R-1042 误报率分析",
    group: "近 7 天",
    updatedAt: "12-14",
    messages: [
      {
        id: "m-5",
        role: "user",
        content: "规则 R-1042 最近 30 天表现怎么样？适合继续收紧阈值吗？",
        time: "12-14 15:20",
      },
      {
        id: "m-6",
        role: "assistant",
        time: "12-14 15:20",
        thinkingDuration: "1.1 秒",
        thinkingOpen: false,
        thinking: "读取规则引擎 R-1042 近 30 天命中统计与误报复核样本。",
        content: `规则 **R-1042（同一设备多账号登录）** 近 30 天运行稳定：

- 命中次数：**1,284 次**（占账号安全类命中 61%）
- 确认误报率：**0.08%**（远低于 0.50% 红线）
- 建议：可先以 **10% 灰度流量** 测试将阈值从 15 个账号收紧至 12 个，观察 48 小时无客户投诉后再全量发布。`,
        citations: [CITATION_MAP.rule],
        feedback: null,
      },
    ],
  },
]);

const activeConvId = ref(conversations.value[0].id);
const convQuery = ref("");
const model = ref("qiguan-pro");
const useKnowledgeBase = ref(true);
const draft = ref("");
const attachments = ref<string[]>([]);
const isStreaming = ref(false);
const messageListRef = ref<HTMLElement | null>(null);
let streamTimer: ReturnType<typeof setInterval> | null = null;

const activeConv = computed(
  () => conversations.value.find((c) => c.id === activeConvId.value) ?? conversations.value[0],
);

const filteredConvs = computed(() => {
  const q = convQuery.value.trim().toLowerCase();
  if (!q) return conversations.value;
  return conversations.value.filter((c) => c.title.toLowerCase().includes(q));
});

const groupedConvs = computed(() => {
  const groups: { label: "今天" | "近 7 天"; items: Conversation[] }[] = [
    { label: "今天", items: filteredConvs.value.filter((c) => c.group === "今天") },
    { label: "近 7 天", items: filteredConvs.value.filter((c) => c.group === "近 7 天") },
  ];
  return groups.filter((g) => g.items.length > 0);
});

function createNewChat() {
  stopStreaming();
  const id = `conv-${Date.now()}`;
  conversations.value.unshift({
    id,
    title: "新对话",
    group: "今天",
    updatedAt: "刚刚",
    messages: [],
  });
  activeConvId.value = id;
  draft.value = "";
}

function deleteConv(id: string) {
  if (conversations.value.length <= 1) {
    activeConv.value.messages = [];
    activeConv.value.title = "新对话";
    toast.info("已清空当前会话");
    return;
  }
  const idx = conversations.value.findIndex((c) => c.id === id);
  conversations.value = conversations.value.filter((c) => c.id !== id);
  if (activeConvId.value === id) {
    activeConvId.value = conversations.value[Math.max(0, idx - 1)].id;
  }
  toast.success("已删除会话");
}

function clearCurrent() {
  stopStreaming();
  activeConv.value.messages = [];
  toast.info("已清空当前对话记录");
}

function buildReply(prompt: string): { thinking: string; content: string; citations: Citation[] } {
  if (prompt.includes("逾期") || prompt.includes("应收") || prompt.includes("财务")) {
    return {
      thinking: "检索本月财务应收台账并按逾期天数排序，汇总未收余额与开票状态。",
      content: `已为你重新核对最新应收台账：

- **杭州禾木网络**：未收 ¥216,000（已开票，逾期 17 天）
- **无锡蓝湾科技**：未收 ¥128,000（已开票，逾期 12 天）
- **江苏云途数据**：待回款 ¥460,000（未到期，尚未开票）

建议优先跟进已开票的两笔逾期款项，预计本周可回笼 ¥344,000。`,
      citations: [CITATION_MAP.finance],
    };
  }
  if (prompt.includes("规则") || prompt.includes("风控") || prompt.includes("R-1042")) {
    return {
      thinking: "查询风控规则库 R-1042 的触发表达式、近 30 天拦截数据与灰度建议。",
      content: `**R-1042 规则核心逻辑**：
- 触发条件：10 分钟内同设备指纹登录 > 15 个账号，且证件号离散度 > 0.6。
- 当前表现：近 30 天命中 1,284 次，误报率 0.08%。
- 优化建议：可在「策略台账」开启 10% 灰度验证新阈值，无需停机热更新。`,
      citations: [CITATION_MAP.rule],
    };
  }
  if (prompt.includes("邮件") || prompt.includes("续约") || prompt.includes("折扣")) {
    return {
      thinking: "结合中电鸿信年度框架协议字段与标准商务邮件模板起草续约跟进函。",
      content: `主题：关于 2027 年度风控中台框架协议续约及评审安排

张主管，您好：

感谢贵司过去一年对企管风控中台的信任。关于 2027 年度框架协议（含规则引擎企业版及 7×24 驻场护航），我们已按 8.8 折特批方案提交内部法务复核，预计今日完成用印流程。

附件为更新后的私有化部署拓扑图与分期付款计划（30/50/20%），期待下周二评审会与您进一步确认细节。

顺祝商祺！
王小雨 · 企业客户与风控运营`,
      citations: [CITATION_MAP.policy],
    };
  }
  return {
    thinking: `解析问题意图并检索已挂载的 ${useKnowledgeBase.value ? "3 个企业知识库" : "通用推理模型"}，组织结构化答复。`,
    content: `针对「${prompt}」，已为你整理核心要点：

1. **现状核查**：建议优先核对「组织与权限」「审批中心」与「操作审计日志」中的最近 7 日记录。
2. **执行动作**：高危变更（权限调整、规则发布、批量导出）需确保留存 Diff 快照并经二级审批。
3. **后续跟踪**：如需我将上述检查项导出为任务清单或直接跳转到对应台账页，可以继续告诉我。`,
    citations: useKnowledgeBase.value ? [CITATION_MAP.policy, CITATION_MAP.rule] : [],
  };
}

function scrollToBottom() {
  nextTick(() => {
    if (messageListRef.value) {
      messageListRef.value.scrollTop = messageListRef.value.scrollHeight;
    }
  });
}

function stopStreaming() {
  if (streamTimer) {
    clearInterval(streamTimer);
    streamTimer = null;
  }
  isStreaming.value = false;
  const last = activeConv.value.messages[activeConv.value.messages.length - 1];
  if (last) last.streaming = false;
}

function sendPrompt(rawText?: string) {
  const text = (rawText ?? draft.value).trim();
  if (!text || isStreaming.value) return;

  const conv = activeConv.value;
  if (conv.messages.length === 0) {
    conv.title = text.length > 18 ? `${text.slice(0, 18)}…` : text;
  }
  conv.updatedAt = "刚刚";

  const attachedNote = attachments.value.length ? `\n\n[已附文件：${attachments.value.join("、")}]` : "";
  conv.messages.push({
    id: `u-${Date.now()}`,
    role: "user",
    content: text + attachedNote,
    time: "刚刚",
  });
  draft.value = "";
  attachments.value = [];
  scrollToBottom();

  const reply = buildReply(text);
  const aiMsg: ChatMessage = {
    id: `a-${Date.now() + 1}`,
    role: "assistant",
    content: "",
    time: "刚刚",
    thinking: reply.thinking,
    thinkingDuration: model.value === "qiguan-fast" ? "0.4 秒" : "1.2 秒",
    thinkingOpen: false,
    citations: reply.citations,
    feedback: null,
    streaming: true,
  };
  conv.messages.push(aiMsg);
  isStreaming.value = true;

  let cursor = 0;
  const full = reply.content;
  streamTimer = setInterval(() => {
    cursor = Math.min(full.length, cursor + 8);
    aiMsg.content = full.slice(0, cursor);
    scrollToBottom();
    if (cursor >= full.length) {
      stopStreaming();
    }
  }, 24);
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendPrompt();
  }
}

function regenerate(msg: ChatMessage) {
  if (isStreaming.value) return;
  const idx = activeConv.value.messages.findIndex((m) => m.id === msg.id);
  const prevUser = activeConv.value.messages
    .slice(0, idx)
    .reverse()
    .find((m) => m.role === "user");
  if (!prevUser) return;
  activeConv.value.messages.splice(idx, 1);
  sendPrompt(prevUser.content);
}

async function copyMessage(content: string) {
  try {
    await navigator.clipboard.writeText(content);
    toast.success("已复制回答内容");
  } catch {
    toast.error("复制失败，请检查剪贴板权限");
  }
}

function toggleFeedback(msg: ChatMessage, type: "up" | "down") {
  msg.feedback = msg.feedback === type ? null : type;
  if (msg.feedback === "up") toast.success("感谢反馈，已记录为优质回答");
  else if (msg.feedback === "down") toast.info("已记录反馈，将用于优化检索质量");
}

function addMockAttachment() {
  const name = `业务数据表_${attachments.value.length + 1}.xlsx`;
  attachments.value.push(name);
  toast.info(`已挂载「${name}」`);
}

/* ───────────────────────── 引用来源抽屉 ───────────────────────── */
const citationOpen = ref(false);
const activeCitation = ref<Citation | null>(null);

function openCitation(c: Citation) {
  activeCitation.value = c;
  citationOpen.value = true;
}

onBeforeUnmount(stopStreaming);
</script>

<template>
  <AppShell active="ai-chat" title="AI 问答" crumb="协作">
    <div class="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-5 lg:grid-cols-[272px_minmax(0,1fr)]">
      <!-- 左侧历史会话 -->
      <Panel title="会话历史" description="按最近活跃排序" class="h-fit lg:sticky lg:top-6">
        <template #action>
          <Button size="small" leading-icon="QiPlus" @click="createNewChat">新对话</Button>
        </template>

        <div class="flex flex-col gap-3">
          <SearchField v-model="convQuery" placeholder="搜索历史会话…" size="small" />

          <div v-if="groupedConvs.length > 0" class="flex flex-col gap-3">
            <div v-for="group in groupedConvs" :key="group.label" class="flex flex-col gap-1">
              <span class="px-2 text-caption-1-medium text-text-tertiary">{{ group.label }}</span>
              <div
                v-for="conv in group.items"
                :key="conv.id"
                :class="
                  cx(
                    'group flex items-center gap-2 rounded-xl border px-2.5 py-2 transition-colors',
                    conv.id === activeConv.id
                      ? 'border-accent-500/40 bg-accent-50/70 dark:bg-accent-950/40'
                      : 'border-transparent hover:bg-background-secondary-default',
                  )
                "
              >
                <button
                  type="button"
                  class="flex min-w-0 flex-1 cursor-pointer flex-col text-left"
                  @click="activeConvId = conv.id"
                >
                  <span class="truncate text-body-2-medium text-text-primary">{{ conv.title }}</span>
                  <span class="text-caption-1-regular text-text-tertiary">
                    {{ conv.messages.length }} 条消息 · {{ conv.updatedAt }}
                  </span>
                </button>
                <IconButton
                  icon="QiDeleteTrash"
                  size="small"
                  label="删除会话"
                  class="opacity-0 transition-opacity group-hover:opacity-100"
                  @click="deleteConv(conv.id)"
                />
              </div>
            </div>
          </div>

          <p v-else class="py-6 text-center text-caption-1-regular text-text-tertiary">没有匹配的历史会话</p>
        </div>
      </Panel>

      <!-- 右侧主对话区 -->
      <section class="flex min-h-[680px] flex-col overflow-hidden rounded-2xl border border-border-card bg-background-primary-default shadow-xs">
        <!-- 顶部模型与知识库条 -->
        <header class="flex flex-wrap items-center justify-between gap-3 border-b border-separator-border px-5 py-3">
          <div class="flex flex-wrap items-center gap-2.5">
            <Select v-model="model" :items="MODEL_OPTIONS" size="small" class="w-52" />
            <button
              type="button"
              :class="
                cx(
                  'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-2lg border px-2.5 text-caption-1-medium transition-colors',
                  useKnowledgeBase
                    ? 'border-accent-500/40 bg-accent-50 text-accent-700 dark:bg-accent-950/60 dark:text-accent-300'
                    : 'border-border-button-default bg-background-primary-default text-text-secondary hover:bg-background-secondary-default',
                )
              "
              @click="useKnowledgeBase = !useKnowledgeBase"
            >
              <QiIcon name="QiArchive" cls="size-3.5" />
              <span>{{ useKnowledgeBase ? "企业知识库：已挂载 (3)" : "企业知识库：未开启" }}</span>
            </button>
          </div>
          <Button variant="secondary" size="small" leading-icon="QiDeleteTrash" @click="clearCurrent">清空对话</Button>
        </header>

        <!-- 消息流 / 欢迎引导 -->
        <div ref="messageListRef" class="flex flex-1 flex-col gap-6 overflow-y-auto px-5 py-6">
          <!-- 空会话引导 -->
          <div v-if="activeConv.messages.length === 0" class="my-auto flex flex-col items-center gap-6 py-8">
            <div class="flex flex-col items-center gap-2 text-center">
              <span class="flex size-12 items-center justify-center rounded-2xl bg-accent-50 text-accent-600 dark:bg-accent-950 dark:text-accent-400">
                <QiIcon name="QiSearch" cls="size-6" />
              </span>
              <h2 class="text-title-2-semibold text-text-primary">企管 AI 知识与业务助手</h2>
              <p class="max-w-md text-body-2-regular text-text-secondary">
                支持直接检索企业台账、风控规则与制度文档，回答均附可追溯的数据引用来源。
              </p>
            </div>

            <div class="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                v-for="item in STARTER_PROMPTS"
                :key="item.title"
                type="button"
                class="flex cursor-pointer items-start gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-4 text-left transition-colors hover:border-border-button-hover hover:bg-background-secondary-default"
                @click="sendPrompt(item.title)"
              >
                <span class="flex size-8 shrink-0 items-center justify-center rounded-xl bg-background-inner-default text-accent-600">
                  <QiIcon :name="item.icon" cls="size-4" />
                </span>
                <div class="flex min-w-0 flex-col gap-0.5">
                  <span class="text-body-2-medium text-text-primary">{{ item.title }}</span>
                  <span class="text-caption-1-regular text-text-secondary">{{ item.desc }}</span>
                </div>
              </button>
            </div>
          </div>

          <!-- 消息列表 -->
          <template v-else>
            <div
              v-for="msg in activeConv.messages"
              :key="msg.id"
              :class="cx('flex gap-3', msg.role === 'user' && 'flex-row-reverse')"
            >
              <Avatar
                size="sm"
                :color="msg.role === 'user' ? 'blue' : 'lime'"
                :initials="msg.role === 'user' ? '王' : 'AI'"
                class="mt-0.5 shrink-0"
              />

              <div :class="cx('flex min-w-0 max-w-[82%] flex-col gap-2', msg.role === 'user' && 'items-end')">
                <div class="flex items-center gap-2 text-caption-1-regular text-text-tertiary">
                  <span class="font-medium text-text-secondary">{{ msg.role === "user" ? "王小雨" : "Qiguan AI" }}</span>
                  <span>{{ msg.time }}</span>
                </div>

                <!-- 可折叠思考过程 -->
                <div
                  v-if="msg.role === 'assistant' && msg.thinking"
                  class="w-full rounded-xl border border-border-button-default bg-background-inner-default px-3.5 py-2"
                >
                  <button
                    type="button"
                    class="flex w-full cursor-pointer items-center justify-between gap-2 text-caption-1-medium text-text-secondary"
                    @click="msg.thinkingOpen = !msg.thinkingOpen"
                  >
                    <span class="flex items-center gap-1.5">
                      <Spinner v-if="msg.streaming" size="xs" />
                      <QiIcon v-else name="QiCircleCheck" cls="size-3.5 text-status-lime-text" />
                      <span>{{ msg.streaming ? "正在检索并推理…" : `已完成深度思考（用时 ${msg.thinkingDuration}）` }}</span>
                    </span>
                    <QiIcon :name="msg.thinkingOpen ? 'QiChevronUp' : 'QiChevronDown'" cls="size-3.5 text-text-tertiary" />
                  </button>
                  <p v-if="msg.thinkingOpen" class="mt-2 whitespace-pre-line border-t border-separator-border pt-2 text-caption-1-regular leading-relaxed text-text-tertiary">
                    {{ msg.thinking }}
                  </p>
                </div>

                <!-- 消息正文 -->
                <div
                  :class="
                    cx(
                      'whitespace-pre-line rounded-2xl px-4 py-3 text-body-2-regular leading-relaxed',
                      msg.role === 'user'
                        ? 'bg-accent-600 text-text-white'
                        : 'border border-border-button-default bg-background-primary-default text-text-primary',
                    )
                  "
                >
                  {{ msg.content }}<span v-if="msg.streaming" class="ms-0.5 inline-block h-4 w-1.5 animate-pulse bg-accent-500 align-middle" />
                </div>

                <!-- 引用来源 -->
                <div v-if="msg.citations?.length && !msg.streaming" class="flex flex-wrap items-center gap-1.5">
                  <span class="text-caption-1-regular text-text-tertiary">参考来源：</span>
                  <button
                    v-for="(cite, idx) in msg.citations"
                    :key="cite.id"
                    type="button"
                    class="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border-button-default bg-background-secondary-default px-2 py-0.5 text-caption-1-medium text-text-secondary transition-colors hover:border-border-button-hover hover:text-accent-600"
                    @click="openCitation(cite)"
                  >
                    <QiIcon name="QiFileText" cls="size-3" />
                    <span>[{{ idx + 1 }}] {{ cite.title }}</span>
                  </button>
                </div>

                <!-- 回答操作条 -->
                <div v-if="msg.role === 'assistant' && !msg.streaming" class="flex items-center gap-1">
                  <IconButton icon="QiCopy" size="small" label="复制回答" @click="copyMessage(msg.content)" />
                  <IconButton
                    icon="QiCircleCheck"
                    size="small"
                    label="有帮助"
                    :class="msg.feedback === 'up' && 'text-status-lime-text'"
                    @click="toggleFeedback(msg, 'up')"
                  />
                  <IconButton
                    icon="QiCircleWarning"
                    size="small"
                    label="需改进"
                    :class="msg.feedback === 'down' && 'text-status-rose-text'"
                    @click="toggleFeedback(msg, 'down')"
                  />
                  <Button variant="secondary" size="small" @click="regenerate(msg)">重新生成</Button>
                </div>
              </div>
            </div>
          </template>
        </div>

        <!-- 底部输入区 -->
        <footer class="border-t border-separator-border bg-background-secondary-default/40 p-4">
          <div v-if="attachments.length" class="mb-2 flex flex-wrap gap-1.5">
            <Chip v-for="(file, i) in attachments" :key="file" size="small" color="blue">
              <span class="inline-flex items-center gap-1">
                {{ file }}
                <button type="button" class="cursor-pointer" @click="attachments.splice(i, 1)">×</button>
              </span>
            </Chip>
          </div>

          <div class="flex flex-col gap-2.5">
            <Textarea
              v-model="draft"
              placeholder="输入业务问题、粘贴单据编号，按 Enter 发送，Shift + Enter 换行…"
              :rows="2"
              :max-rows="5"
              auto-resize
              resize="none"
              @keydown="onKeydown"
            />
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5">
                <Button variant="secondary" size="small" leading-icon="QiCloudArrowUp" @click="addMockAttachment">
                  上传参考文件
                </Button>
                <span class="hidden text-caption-1-regular text-text-tertiary sm:inline">
                  内容由企业知识库与模型协同生成，请以实际台账为准
                </span>
              </div>
              <Button v-if="isStreaming" variant="danger" size="small" leading-icon="QiPause" @click="stopStreaming">
                停止生成
              </Button>
              <Button v-else size="small" trailing-icon="QiArrowUp" :disabled="!draft.trim()" @click="sendPrompt()">
                发送
              </Button>
            </div>
          </div>
        </footer>
      </section>
    </div>

    <!-- 引用来源详情抽屉 -->
    <Drawer v-model:open="citationOpen" :title="activeCitation ? activeCitation.title : '引用来源'" size="md">
      <div v-if="activeCitation" class="flex flex-col gap-4">
        <div class="flex flex-col gap-1 rounded-xl border border-border-button-default bg-background-inner-default p-3.5">
          <span class="text-caption-1-medium text-text-tertiary">来源路径</span>
          <span class="font-mono text-caption-1-regular text-text-primary">{{ activeCitation.source }}</span>
          <span class="text-caption-1-regular text-text-tertiary">更新时间：{{ activeCitation.updatedAt }}</span>
        </div>
        <div class="flex flex-col gap-1.5">
          <span class="text-caption-1-medium text-text-secondary">命中片段</span>
          <p class="rounded-xl border border-border-button-default bg-background-primary-default p-4 text-body-2-regular leading-relaxed text-text-primary">
            {{ activeCitation.excerpt }}
          </p>
        </div>
      </div>
      <template #footer>
        <Button variant="secondary" @click="citationOpen = false">关闭</Button>
      </template>
    </Drawer>
  </AppShell>
</template>
