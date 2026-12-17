<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import IconButton from "@/components/button/IconButton.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import { toast } from "@/components/toast/store";
import ChatSidebar from "./ai-chat/ChatSidebar.vue";
import ChatContextPanel from "./ai-chat/ChatContextPanel.vue";
import ChatComposer from "./ai-chat/ChatComposer.vue";
import ChatMessageItem from "./ai-chat/ChatMessageItem.vue";
import {
  STARTER_PROMPTS,
  buildReply,
  createInitialConversations,
  type ArtifactCard,
  type ChatMessage,
  type Citation,
  type Conversation,
  type ReasoningLevel,
} from "./ai-chat/data";

const conversations = ref<Conversation[]>(createInitialConversations());
const activeConvId = ref(conversations.value[0].id);
const convQuery = ref("");
const model = ref("qiguan-pro");
const reasoning = ref<ReasoningLevel>("medium");
const useKnowledgeBase = ref(true);
const draft = ref("");
const attachments = ref<string[]>([]);
const isStreaming = ref(false);
const messageListRef = ref<HTMLElement | null>(null);

const contextOpen = ref(true);
const contextTab = ref<"citations" | "artifacts">("citations");
const activeCitationId = ref<string | null>(null);
const activeArtifactId = ref<string | null>(null);

let thinkTimer: ReturnType<typeof setInterval> | null = null;
let streamTimer: ReturnType<typeof setInterval> | null = null;

const activeConv = computed(
  () => conversations.value.find((c) => c.id === activeConvId.value) ?? conversations.value[0],
);

const convCitations = computed<Citation[]>(() => {
  const seen = new Map<string, Citation>();
  for (const msg of activeConv.value.messages) {
    if (msg.streaming) continue;
    for (const c of msg.citations ?? []) seen.set(c.id, c);
  }
  return [...seen.values()];
});

const convArtifacts = computed<ArtifactCard[]>(() =>
  activeConv.value.messages
    .filter((m) => !m.streaming && m.artifact)
    .map((m) => m.artifact as ArtifactCard),
);

const contextTokensK = computed(() => {
  const chars = activeConv.value.messages.reduce((sum, m) => sum + m.content.length, 0);
  const base = useKnowledgeBase.value ? 12.4 : 2.1;
  return Number((base + chars * 0.015 + attachments.value.length * 4.2).toFixed(1));
});

const contextPercent = computed(() => Math.min(96, Math.max(4, Math.round((contextTokensK.value / 128) * 100))));
const contextLabel = computed(() => `${contextTokensK.value}k / 128k`);

function scrollToBottom() {
  nextTick(() => {
    if (messageListRef.value) messageListRef.value.scrollTop = messageListRef.value.scrollHeight;
  });
}

function stopStreaming() {
  if (thinkTimer) { clearInterval(thinkTimer); thinkTimer = null; }
  if (streamTimer) { clearInterval(streamTimer); streamTimer = null; }
  isStreaming.value = false;
  const last = activeConv.value.messages[activeConv.value.messages.length - 1];
  if (last && last.role === "assistant") {
    last.streaming = false;
    last.phase = "done";
    last.thinkingOpen = false;
    last.thinkingSteps?.forEach((s) => { s.status = "done"; });
  }
}

function createNewChat() {
  stopStreaming();
  const id = `conv-${Date.now()}`;
  conversations.value.unshift({ id, title: "新对话", group: "今天", updatedAt: "刚刚", messages: [] });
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
  if (activeConvId.value === id) activeConvId.value = conversations.value[Math.max(0, idx - 1)].id;
  toast.success("已删除会话");
}

function clearCurrent() {
  stopStreaming();
  activeConv.value.messages = [];
  toast.info("已清空当前对话记录");
}

function sendPrompt(rawText?: string) {
  const text = (rawText ?? draft.value).trim();
  if (!text || isStreaming.value) return;

  const conv = activeConv.value;
  if (conv.messages.length === 0) conv.title = text.length > 18 ? `${text.slice(0, 18)}…` : text;
  conv.updatedAt = "刚刚";

  const attachedNote = attachments.value.length ? `\n\n[已附文件：${attachments.value.join("、")}]` : "";
  conv.messages.push({ id: `u-${Date.now()}`, role: "user", content: text + attachedNote, time: "刚刚" });
  draft.value = "";
  attachments.value = [];
  scrollToBottom();

  const reply = buildReply(text, useKnowledgeBase.value);
  const aiMsg: ChatMessage = {
    id: `a-${Date.now() + 1}`,
    role: "assistant",
    content: "",
    time: "刚刚",
    thinkingSteps: reply.steps.map((label, i) => ({ id: `st-${i}`, label, status: i === 0 ? "running" : "pending" })),
    thinkingSeconds: 0.1,
    thinkingOpen: true,
    phase: "thinking",
    artifact: reply.artifact,
    citations: reply.citations,
    feedback: null,
    streaming: true,
  };
  conv.messages.push(aiMsg);
  isStreaming.value = true;

  const stepIntervalMs = model.value === "qiguan-fast" ? 280 : reasoning.value === "high" ? 520 : 380;
  const totalThinkMs = stepIntervalMs * reply.steps.length;
  const startedAt = Date.now();

  thinkTimer = setInterval(() => {
    const elapsed = Date.now() - startedAt;
    aiMsg.thinkingSeconds = Number((elapsed / 1000).toFixed(1));
    const activeIdx = Math.min(reply.steps.length, Math.floor(elapsed / stepIntervalMs));
    aiMsg.thinkingSteps?.forEach((s, i) => {
      s.status = i < activeIdx ? "done" : i === activeIdx ? "running" : "pending";
    });
    scrollToBottom();

    if (elapsed >= totalThinkMs) {
      if (thinkTimer) { clearInterval(thinkTimer); thinkTimer = null; }
      aiMsg.thinkingSteps?.forEach((s) => { s.status = "done"; });
      aiMsg.phase = "answering";
      aiMsg.thinkingOpen = false;

      let cursor = 0;
      const full = reply.content;
      streamTimer = setInterval(() => {
        cursor = Math.min(full.length, cursor + 6);
        aiMsg.content = full.slice(0, cursor);
        scrollToBottom();
        if (cursor >= full.length) {
          stopStreaming();
          scrollToBottom();
        }
      }, 24);
    }
  }, 100);
}

function regenerate(msg: ChatMessage) {
  if (isStreaming.value) return;
  const idx = activeConv.value.messages.findIndex((m) => m.id === msg.id);
  const prevUser = activeConv.value.messages.slice(0, idx).reverse().find((m) => m.role === "user");
  if (!prevUser) return;
  activeConv.value.messages.splice(idx, 1);
  sendPrompt(prevUser.content);
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("已复制到剪贴板");
  } catch {
    toast.error("复制失败，请检查剪贴板权限");
  }
}

function toggleFeedback(msg: ChatMessage, type: "up" | "down") {
  msg.feedback = msg.feedback === type ? null : type;
  if (msg.feedback === "up") toast.success("感谢反馈，已记录为优质回答");
  else if (msg.feedback === "down") toast.info("已记录反馈，将用于优化检索质量");
}

function openCitation(cite: Citation) {
  activeCitationId.value = cite.id;
  contextTab.value = "citations";
  contextOpen.value = true;
}

function openArtifact(art: ArtifactCard) {
  activeArtifactId.value = art.id;
  contextTab.value = "artifacts";
  contextOpen.value = true;
}

function addMockAttachment() {
  const name = `业务数据表_${attachments.value.length + 1}.xlsx`;
  attachments.value.push(name);
  toast.info(`已挂载「${name}」`);
}

onBeforeUnmount(stopStreaming);
</script>

<template>
  <AppShell active="ai-chat" title="AI 问答" crumb="协作">
    <div
      :class="
        cx(
          'grid min-h-[640px] w-full grid-cols-1 gap-4 lg:h-[calc(100vh-112px)]',
          contextOpen
            ? 'lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)_320px]'
            : 'lg:grid-cols-[260px_minmax(0,1fr)]',
        )
      "
    >
      <!-- 1. 左侧分组会话浮岛 -->
      <ChatSidebar
        :conversations="conversations"
        :active-id="activeConv.id"
        v-model:query="convQuery"
        @select="activeConvId = $event"
        @create="createNewChat"
        @delete="deleteConv"
      />

      <!-- 2. 中间柔和灰底对话浮岛 -->
      <section
        class="flex min-h-[560px] flex-col overflow-hidden rounded-3xl border border-separator-border bg-background-muted lg:min-h-0"
      >
        <header class="flex shrink-0 items-center justify-between gap-3 px-5 py-3.5">
          <div class="flex min-w-0 items-center gap-2">
            <h1 class="truncate text-body-medium text-text-primary">{{ activeConv.title }}</h1>
            <span class="shrink-0 rounded-full bg-background-primary-default px-2 py-0.5 text-[11px] text-text-tertiary">
              {{ activeConv.messages.length }} 条
            </span>
          </div>
          <div class="flex shrink-0 items-center gap-1.5">
            <IconButton icon="QiDeleteTrash" size="small" label="清空当前对话" @click="clearCurrent" />
            <button
              type="button"
              :class="
                cx(
                  'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-caption-1-medium transition-colors',
                  contextOpen
                    ? 'border-accent-400/50 bg-background-primary-default text-accent-600 shadow-xs'
                    : 'border-separator-border bg-background-primary-default text-text-secondary hover:text-text-primary',
                )
              "
              @click="contextOpen = !contextOpen"
            >
              <QiIcon name="QiFileText" cls="size-3.5" />
              <span>引用/产物</span>
              <span class="font-mono text-[11px] text-text-tertiary">
                {{ convCitations.length + convArtifacts.length }}
              </span>
            </button>
          </div>
        </header>

        <!-- 消息流 -->
        <div ref="messageListRef" class="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6">
          <div v-if="activeConv.messages.length === 0" class="mx-auto flex h-full max-w-2xl flex-col items-center justify-center gap-6 py-8">
            <div class="flex flex-col items-center gap-2 text-center">
              <span class="flex size-12 items-center justify-center rounded-2xl bg-background-primary-default text-accent-600 shadow-xs">
                <QiIcon name="QiSearch" cls="size-6" />
              </span>
              <h2 class="text-title-2-semibold text-text-primary">企管 AI 知识与业务助手</h2>
              <p class="max-w-md text-body-2-regular text-text-secondary">
                支持直接检索企业台账、风控规则与制度文档，回答均附可追溯的引用与结构化产物。
              </p>
            </div>

            <div class="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                v-for="item in STARTER_PROMPTS"
                :key="item.title"
                type="button"
                class="flex cursor-pointer items-start gap-3 rounded-2xl border border-separator-border bg-background-primary-default p-4 text-left shadow-xs transition-colors hover:border-border-button-hover"
                @click="sendPrompt(item.title)"
              >
                <span class="flex size-8 shrink-0 items-center justify-center rounded-xl bg-background-muted text-accent-600">
                  <QiIcon :name="item.icon" cls="size-4" />
                </span>
                <div class="flex min-w-0 flex-col gap-0.5">
                  <span class="text-body-2-medium text-text-primary">{{ item.title }}</span>
                  <span class="text-caption-1-regular text-text-secondary">{{ item.desc }}</span>
                </div>
              </button>
            </div>
          </div>

          <div v-else class="mx-auto flex w-full max-w-3xl flex-col gap-6 pb-4">
            <ChatMessageItem
              v-for="msg in activeConv.messages"
              :key="msg.id"
              :msg="msg"
              @toggle-thinking="msg.thinkingOpen = !msg.thinkingOpen"
              @open-citation="openCitation"
              @open-artifact="openArtifact"
              @copy="copyText"
              @feedback="toggleFeedback"
              @regenerate="regenerate"
            />
          </div>
        </div>

        <!-- 底部悬浮胶囊输入条 -->
        <ChatComposer
          v-model:draft="draft"
          v-model:model="model"
          v-model:reasoning="reasoning"
          v-model:use-knowledge-base="useKnowledgeBase"
          :attachments="attachments"
          :is-streaming="isStreaming"
          :context-percent="contextPercent"
          :context-label="contextLabel"
          @send="sendPrompt()"
          @stop="stopStreaming"
          @add-attachment="addMockAttachment"
          @remove-attachment="attachments.splice($event, 1)"
          @quick-prompt="sendPrompt"
        />
      </section>

      <!-- 3. 右侧可折叠「引用/产物」浮岛 -->
      <ChatContextPanel
        v-if="contextOpen"
        v-model:tab="contextTab"
        :citations="convCitations"
        :artifacts="convArtifacts"
        :active-citation-id="activeCitationId"
        :active-artifact-id="activeArtifactId"
        @select-citation="activeCitationId = $event"
        @select-artifact="activeArtifactId = $event"
        @copy="copyText"
        @close="contextOpen = false"
      />
    </div>
  </AppShell>
</template>
