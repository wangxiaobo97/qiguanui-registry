<script setup lang="ts">
import { nextTick, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import Panel from "@/components/panel/Panel.vue";
import Avatar from "@/components/avatar/Avatar.vue";
import Button from "@/components/button/Button.vue";
import IconButton from "@/components/button/IconButton.vue";
import Chip from "@/components/chip/Chip.vue";
import Textarea from "@/components/textarea/Textarea.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import { toast } from "@/components/toast/store";
import { AGENTS } from "./_shared/data";

/**
 * 多智能体协作：几个专职智能体在同一段会话里接力。
 *
 * 与普通聊天的区别不在气泡，而在「谁在说话、调了什么、谁接手」。所以每条消息
 * 都带头像与职责，工具调用单独画成一行灰条 —— 混在正文里，人会以为是模型编的。
 */
type Message = {
  id: number;
  agent: string;
  role: string;
  color: "neutral" | "blue" | "lime" | "pink";
  initials: string;
  body: string;
  tool?: { name: string; meta: string };
  time: string;
};

const messages = ref<Message[]>([
  {
    id: 1,
    agent: "风控分析",
    role: "事件研判",
    color: "pink",
    initials: "风",
    body: "EV-8839 已核对：同一设备在 8 分钟内登录 37 个账号，其中 12 个账号的证件号互不相同。按规则 R-1042 判定为团伙注册，建议封禁设备并冻结关联账号。",
    tool: { name: "查询风险事件", meta: "EV-8839 · 命中 2 条规则" },
    time: "10:14",
  },
  {
    id: 2,
    agent: "数据核对",
    role: "指标校验",
    color: "lime",
    initials: "数",
    body: "补充一个数：这台设备过去 30 天还关联过 5 个已流失客户，历史上没有投诉记录。封禁影响面大约是 2 个真实用户，可以接受。",
    tool: { name: "查询设备画像", meta: "设备指纹 8f2c…a1 · 关联 42 个账号" },
    time: "10:15",
  },
  {
    id: 3,
    agent: "客户助手",
    role: "商机跟进",
    color: "blue",
    initials: "客",
    body: "这 37 个账号里有 3 个属于客户「杭州禾木网络」。处置前建议先同步客户成功，避免影响他们本周的营销活动。",
    tool: { name: "查询客户归属", meta: "杭州禾木网络 · 3 个账号" },
    time: "10:16",
  },
  {
    id: 4,
    agent: "纪要整理",
    role: "会议记录",
    color: "pink",
    initials: "纪",
    body: "已把三方结论整理成处置单草稿：封禁设备、冻结 37 个账号、保留 3 个客户账号并通知客户成功。需要我提交给王小雨确认吗？",
    time: "10:17",
  },
]);

const draft = ref("");
const activeAgent = ref("risk");

function send() {
  const text = draft.value.trim();
  if (!text) return;
  messages.value.push({
    id: Date.now(),
    agent: "我",
    role: "风控运营",
    color: "blue",
    initials: "王",
    body: text,
    time: "刚刚",
  });
  draft.value = "";

  nextTick(() => {
    const responder = AGENTS.find((a) => a.id === activeAgent.value) ?? AGENTS[0];
    messages.value.push({
      id: Date.now() + 1,
      agent: responder.name,
      role: responder.role,
      color: responder.color,
      initials: responder.initials,
      body: `收到，我（${responder.name}）已按这个口径继续核对，稍后把结构化结论回传到本会话。`,
      time: "刚刚",
    });
  });
}

function exportMinutes() {
  const md = messages.value
    .map((m) => `### ${m.agent}（${m.role}） ${m.time}\n${m.body}${m.tool ? `\n> 工具调用：${m.tool.name}（${m.tool.meta}）` : ""}`)
    .join("\n\n");
  const blob = new Blob([`# EV-8839 多智能体研判纪要\n\n${md}\n`], { type: "text/markdown;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "agent-minutes-EV-8839.md";
  a.click();
  URL.revokeObjectURL(url);
  toast.success("已导出多智能体研判纪要（Markdown）");
}

function resetSession() {
  messages.value = [
    {
      id: Date.now(),
      agent: "风控分析",
      role: "事件研判",
      color: "pink",
      initials: "风",
      body: "新会话已就绪，请描述需要研判的风险事件编号、客户名称或策略问题。",
      time: "刚刚",
    },
  ];
  draft.value = "";
  toast.success("已开启新协作会话");
}

function insertRef(snippet: string) {
  draft.value = draft.value ? `${draft.value} ${snippet}` : snippet;
}

const CONTEXT = [
  { label: "关联事件", value: "EV-8839" },
  { label: "关联客户", value: "杭州禾木网络" },
  { label: "当前策略", value: "S-201 登录环节实时拦截" },
  { label: "会话开始", value: "10:14" },
];
</script>

<template>
  <AppShell active="agents" title="多智能体" crumb="协作">
    <header class="flex flex-wrap items-end justify-between gap-3">
      <div class="flex flex-col gap-1">
        <h1 class="text-title-1-semibold text-text-primary">多智能体协作</h1>
        <p class="text-body-2-regular text-text-secondary">4 个智能体在同一段会话里接力，工具调用与结论都可追溯。</p>
      </div>
      <div class="flex items-center gap-2">
        <Button variant="secondary" leading-icon="QiCircleDownload" @click="exportMinutes">导出纪要</Button>
        <Button leading-icon="QiAdd" @click="resetSession">新建会话</Button>
      </div>
    </header>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-[240px_1fr]">
      <div class="flex flex-col gap-4">
        <Panel title="参与的智能体" description="按职责分工">
          <ul class="flex flex-col gap-1">
            <li v-for="agent in AGENTS" :key="agent.id">
              <button
                type="button"
                :class="
                  cx(
                    'flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-colors',
                    activeAgent === agent.id ? 'bg-background-secondary-default' : 'hover:bg-background-tertiary-default',
                  )
                "
                @click="activeAgent = agent.id"
              >
                <Avatar size="md" :color="agent.color" :initials="agent.initials" />
                <span class="flex min-w-0 flex-1 flex-col">
                  <span class="truncate text-body-2-medium text-text-primary">{{ agent.name }}</span>
                  <span class="truncate text-caption-1-regular text-text-tertiary">{{ agent.role }}</span>
                </span>
                <span class="size-1.5 shrink-0 rounded-full bg-status-lime-text" />
              </button>
            </li>
          </ul>
        </Panel>

        <Panel title="会话上下文" description="自动带入">
          <dl class="flex flex-col gap-2.5">
            <div v-for="item in CONTEXT" :key="item.label" class="flex flex-col gap-0.5">
              <dt class="text-caption-1-regular text-text-tertiary">{{ item.label }}</dt>
              <dd class="truncate text-body-2-regular text-text-primary">{{ item.value }}</dd>
            </div>
          </dl>
        </Panel>
      </div>

      <div class="flex min-w-0 flex-col gap-4">
        <Panel title="会话 · EV-8839 研判" description="4 个智能体 · 6 次工具调用" flush>
          <template #action>
            <Chip color="lime" variant="caption">进行中</Chip>
          </template>

          <ol class="flex max-h-[520px] flex-col gap-5 overflow-y-auto p-4">
            <li v-for="message in messages" :key="message.id" class="flex gap-3">
              <Avatar size="md" :color="message.color" :initials="message.initials" class="mt-0.5 shrink-0" />
              <div class="flex min-w-0 flex-1 flex-col gap-1.5">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-body-2-medium text-text-primary">{{ message.agent }}</span>
                  <span class="text-caption-1-regular text-text-tertiary">{{ message.role }}</span>
                  <span class="text-caption-1-regular text-text-tertiary tabular-nums">{{ message.time }}</span>
                </div>

                <p class="text-body-2-regular text-text-secondary">{{ message.body }}</p>

                <div
                  v-if="message.tool"
                  class="flex items-center gap-2 rounded-xl border border-border-button-default bg-background-tertiary-default px-3 py-2"
                >
                  <QiIcon name="QiFilterFunnel" cls="size-3.5 shrink-0 text-text-tertiary" />
                  <span class="text-caption-1-medium text-text-primary">{{ message.tool.name }}</span>
                  <span class="min-w-0 flex-1 truncate text-caption-1-regular text-text-tertiary">{{ message.tool.meta }}</span>
                  <QiIcon name="QiCharCheck" cls="size-3.5 shrink-0 text-status-lime-text" />
                </div>
              </div>
            </li>
          </ol>

          <div class="flex flex-col gap-2 border-t border-separator-border p-4">
            <Textarea
              v-model="draft"
              placeholder="补充判断依据，或让某个智能体继续核查…"
              :rows="2"
              :max-rows="5"
              auto-resize
              resize="none"
            />
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1">
                <IconButton icon="QiAdd" size="small" label="添加附件" @click="insertRef('[附件：设备画像日志.csv]')" />
                <IconButton icon="QiTagVert" size="small" label="引用对象" @click="insertRef('#EV-8839')" />
                <span class="ms-1 text-caption-1-regular text-text-tertiary">点击右侧按钮发送</span>
              </div>
              <Button size="small" trailing-icon="QiArrowUp" @click="send">发送</Button>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  </AppShell>
</template>
