<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import QiIcon from "@/components/icon/QiIcon.vue";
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
const sidebarOpen = ref(true);
const model = ref("qiguan-pro");
const reasoning = ref<ReasoningLevel>("medium");
const useKnowledgeBase = ref(true);
const draft = ref("");
const attachments = ref<string[]>([]);
const isStreaming = ref(false);
const messageListRef = ref<HTMLElement | null>(null);

const contextOpen = ref(true);
const contextExpanded = ref(false);
const contextWidth = ref(410);
const isResizingContext = ref(false);
const contextTab = ref<"citations" | "artifacts">("artifacts");

function startResizeContext(e: MouseEvent) {
  e.preventDefault();
  isResizingContext.value = true;
  const startX = e.clientX;
  const startW = contextWidth.value;
  document.body.style.cursor = "col-resize";
  document.body.style.userSelect = "none";

  const onMove = (ev: MouseEvent) => {
    const next = Math.min(620, Math.max(300, Math.round(startW - (ev.clientX - startX))));
    contextWidth.value = next;
    contextExpanded.value = next >= 500;
  };
  const onUp = () => {
    isResizingContext.value = false;
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
    window.removeEventListener("mousemove", onMove);
    window.removeEventListener("mouseup", onUp);
  };
  window.addEventListener("mousemove", onMove);
  window.addEventListener("mouseup", onUp);
}

function toggleContextExpand() {
  contextExpanded.value = !contextExpanded.value;
  contextWidth.value = contextExpanded.value ? 540 : 410;
}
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

const contextPercent = computed(() => {
  const chars = activeConv.value.messages.reduce((sum, m) => sum + m.content.length, 0);
  const base = useKnowledgeBase.value ? 18 : 6;
  return Math.min(96, Math.round(base + chars * 0.04 + attachments.value.length * 7));
});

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
  conversations.value.unshift({ id, title: "新对话", folder: "业财与风控项目", timeTag: "刚刚", messages: [] });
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

function sendPrompt(rawText?: string) {
  const text = (rawText ?? draft.value).trim();
  if (!text || isStreaming.value) return;

  const conv = activeConv.value;
  if (conv.messages.length === 0) conv.title = text.length > 18 ? `${text.slice(0, 18)}…` : text;
  conv.timeTag = "刚刚";

  const attachedNote = attachments.value.length ? `\n\n[已附文件：${attachments.value.join("、")}]` : "";
  conv.messages.push({ id: `u-${Date.now()}`, role: "user", content: text + attachedNote });
  draft.value = "";
  attachments.value = [];
  scrollToBottom();

  const reply = buildReply(text, useKnowledgeBase.value);
  const aiMsg: ChatMessage = {
    id: `a-${Date.now() + 1}`,
    role: "assistant",
    content: "",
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

  const stepIntervalMs = model.value === "qiguan-fast" ? 300 : reasoning.value === "high" ? 550 : 420;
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
          if (reply.artifact) activeArtifactId.value = reply.artifact.id;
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
  if (msg.feedback === "up") toast.success("感谢反馈");
  else if (msg.feedback === "down") toast.info("已记录反馈");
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

function selectConv(id: string) {
  stopStreaming();
  activeConvId.value = id;
}

function replayInitialDemo() {
  const conv = conversations.value[0];
  const aiMsg = conv?.messages.find((m) => m.role === "assistant");
  if (!aiMsg || !aiMsg.thinkingSteps?.length) return;

  const fullContent = aiMsg.content;
  aiMsg.content = "";
  aiMsg.phase = "thinking";
  aiMsg.streaming = true;
  aiMsg.thinkingOpen = true;
  aiMsg.thinkingSeconds = 0.1;
  aiMsg.thinkingSteps.forEach((s, i) => {
    s.status = i === 0 ? "running" : "pending";
  });
  isStreaming.value = true;

  const stepIntervalMs = 850;
  const totalThinkMs = stepIntervalMs * aiMsg.thinkingSteps.length;
  const startedAt = Date.now();

  thinkTimer = setInterval(() => {
    const elapsed = Date.now() - startedAt;
    aiMsg.thinkingSeconds = Number((elapsed / 1000).toFixed(1));
    const activeIdx = Math.min(aiMsg.thinkingSteps!.length, Math.floor(elapsed / stepIntervalMs));
    aiMsg.thinkingSteps!.forEach((s, i) => {
      s.status = i < activeIdx ? "done" : i === activeIdx ? "running" : "pending";
    });

    if (elapsed >= totalThinkMs) {
      if (thinkTimer) { clearInterval(thinkTimer); thinkTimer = null; }
      aiMsg.thinkingSteps!.forEach((s) => { s.status = "done"; });
      aiMsg.phase = "answering";
      aiMsg.thinkingOpen = false;

      let cursor = 0;
      streamTimer = setInterval(() => {
        cursor = Math.min(fullContent.length, cursor + 6);
        aiMsg.content = fullContent.slice(0, cursor);
        scrollToBottom();
        if (cursor >= fullContent.length) {
          stopStreaming();
          scrollToBottom();
        }
      }, 24);
    }
  }, 100);
}

onMounted(replayInitialDemo);
onBeforeUnmount(stopStreaming);
</script>

<template>
  <!-- 独立全屏三栏 Bento 工作台（1:1 对照 BoardUI AiChatShell：纯白外画布 + 12px 边距） -->
  <div class="flex h-screen w-screen overflow-hidden bg-background-full p-3">
    <!-- 1. 左侧柔和浅灰浮岛会话栏（260px，可收起） -->
    <ChatSidebar
      v-if="sidebarOpen"
      :conversations="conversations"
      :active-id="activeConv.id"
      class="mr-3 hidden md:flex"
      @select="selectConv($event)"
      @create="createNewChat"
      @delete="deleteConv"
      @collapse="sidebarOpen = false"
      @open-prompts="createNewChat"
    />

    <!-- 2. 中间柔和浅灰大浮岛对话区 -->
    <main class="flex min-w-0 flex-1 flex-col overflow-hidden rounded-3xl bg-background-muted">
      <!-- 顶部极简面包屑条（无底部分割线） -->
      <header class="flex h-11 shrink-0 items-center justify-between gap-3 px-4 sm:px-6">
        <div class="flex min-w-0 items-center gap-2 text-caption-1-regular text-text-tertiary">
          <button
            v-if="!sidebarOpen"
            type="button"
            aria-label="展开侧栏"
            class="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-text-secondary hover:bg-background-secondary-default hover:text-text-primary"
            @click="sidebarOpen = true"
          >
            <QiIcon name="QiArrowRight" cls="size-4" />
          </button>
          <QiIcon name="QiFolder" cls="size-3.5 shrink-0" />
          <span class="hidden shrink-0 sm:inline">{{ activeConv.folder ?? "全部会话" }}</span>
          <QiIcon name="QiChevronRight" cls="hidden size-3 shrink-0 sm:inline" />
          <span class="truncate font-medium text-text-primary">{{ activeConv.title }}</span>
        </div>

        <div class="flex shrink-0 items-center gap-1 text-text-tertiary">
          <button
            type="button"
            aria-label="分享对话"
            title="复制对话标题"
            class="flex size-7 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-background-secondary-default hover:text-text-primary"
            @click="copyText(activeConv.title)"
          >
            <QiIcon name="QiCloudArrowUp" cls="size-3.5" />
          </button>
          <button
            v-if="!contextOpen"
            type="button"
            aria-label="展开右侧面板"
            title="展开引用/产物面板"
            class="flex h-7 cursor-pointer items-center gap-1 rounded-lg px-2 text-caption-1-medium text-text-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary"
            @click="contextOpen = true"
          >
            <QiIcon name="QiArchive" cls="size-3.5" />
            <span>引用/产物</span>
          </button>
        </div>
      </header>

      <!-- 消息流（内容较少时贴底排布，重心沉稳） -->
      <div ref="messageListRef" class="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-4 sm:px-8">
        <div v-if="activeConv.messages.length === 0" class="my-auto mx-auto flex w-full max-w-2xl flex-col items-center gap-6 py-8">
          <div class="flex flex-col items-center gap-2 text-center">
            <h1 class="text-title-2-semibold text-text-primary">企管 AI 知识与业务助手</h1>
            <p class="max-w-md text-body-2-regular text-text-secondary">
              直接检索企业台账、风控规则与制度文档，回答均附可追溯引用与结构化产物。
            </p>
          </div>

          <div class="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              v-for="item in STARTER_PROMPTS"
              :key="item.title"
              type="button"
              class="flex cursor-pointer items-start gap-3 rounded-2xl border border-separator-border/60 bg-background-primary-default p-4 text-left shadow-xs transition-colors hover:border-border-button-hover"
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

        <div v-else class="mt-auto flex w-full flex-col gap-5 pb-2">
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

      <!-- 底部悬浮胶囊输入条 + 极简状态栏 -->
      <ChatComposer
        v-model:draft="draft"
        v-model:model="model"
        v-model:reasoning="reasoning"
        v-model:use-knowledge-base="useKnowledgeBase"
        :attachments="attachments"
        :is-streaming="isStreaming"
        :context-percent="contextPercent"
        @send="sendPrompt()"
        @stop="stopStreaming"
        @add-attachment="addMockAttachment"
        @remove-attachment="attachments.splice($event, 1)"
        @quick-prompt="sendPrompt"
      />
    </main>

    <!-- 3. 右侧纯白无框「产物/引用」面板（中间间隙支持鼠标移入左右拖拽调宽） -->
    <template v-if="contextOpen">
      <div
        role="separator"
        aria-orientation="vertical"
        title="左右拖动调整面板宽度，双击还原"
        class="group/gutter hidden w-4 shrink-0 cursor-col-resize items-center justify-center lg:flex"
        @mousedown="startResizeContext"
        @dblclick="contextWidth = 410; contextExpanded = false"
      >
        <span
          :class="
            isResizingContext
              ? 'h-16 w-1 rounded-full bg-accent-600 opacity-100 transition-all'
              : 'h-11 w-1 rounded-full bg-accent-500 opacity-0 transition-all group-hover/gutter:opacity-100'
          "
        />
      </div>
      <ChatContextPanel
        v-model:tab="contextTab"
        :citations="convCitations"
        :artifacts="convArtifacts"
        :active-citation-id="activeCitationId"
        :active-artifact-id="activeArtifactId"
        :expanded="contextExpanded"
        class="hidden shrink-0 lg:flex"
        :style="{ width: `${contextWidth}px` }"
        @select-citation="activeCitationId = $event"
        @select-artifact="activeArtifactId = $event"
        @toggle-expand="toggleContextExpand"
        @copy="copyText"
        @close="contextOpen = false"
      />
    </template>
  </div>
</template>
