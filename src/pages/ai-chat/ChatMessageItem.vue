<script setup lang="ts">
import { computed } from "vue";
import Spinner from "@/components/spinner/Spinner.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import type { ArtifactCard, ChatMessage, Citation } from "./data";

const props = defineProps<{
  msg: ChatMessage;
}>();

const emit = defineEmits<{
  toggleThinking: [msg: ChatMessage];
  openCitation: [cite: Citation];
  openArtifact: [art: ArtifactCard];
  copy: [text: string];
  feedback: [msg: ChatMessage, type: "up" | "down"];
  regenerate: [msg: ChatMessage];
}>();

const remainingSteps = computed(() => {
  const steps = props.msg.thinkingSteps ?? [];
  return steps.filter((s) => s.status !== "done").length;
});

const visibleCodeLines = computed(() => {
  const code = props.msg.artifact?.code;
  return code ? code.split("\n") : [];
});

function formatSeconds(sec?: number) {
  return (sec ?? 0).toFixed(1);
}

function artifactToText(art: ArtifactCard): string {
  if (art.code) return art.code;
  if (art.rows?.length) {
    return [art.title, ...art.rows.map((r) => `${r.label}: ${r.value}${r.note ? ` (${r.note})` : ""}`)].join("\n");
  }
  return art.title;
}
</script>

<template>
  <!-- 用户消息：右对齐纯白浮卡（无时间戳噪音） -->
  <div v-if="msg.role === 'user'" class="flex justify-end">
    <div
      class="max-w-[72%] whitespace-pre-line rounded-2xl border border-separator-border/60 bg-background-primary-default px-4 py-3 text-body-2-regular leading-relaxed text-text-primary shadow-xs"
    >
      {{ msg.content }}
    </div>
  </div>

  <!-- AI 回复：直接铺灰底、无头像头、仅步骤卡与数据/代码卡用白卡 -->
  <div v-else class="flex flex-col gap-3">
    <!-- 流式思考态：BoardUI 风格白卡步骤清单 + 下方 Thinking 计时 -->
    <template v-if="msg.thinkingSteps?.length && msg.phase === 'thinking'">
      <div
        class="w-full max-w-[380px] rounded-2xl border border-separator-border/70 bg-background-primary-default p-3 shadow-xs"
      >
        <div class="mb-2 flex items-center justify-between gap-2 px-1">
          <div class="flex items-center gap-2 text-caption-1-medium text-text-primary">
            <Spinner size="xs" />
            <span>剩余 {{ Math.max(1, remainingSteps) }} 步</span>
          </div>
          <button
            type="button"
            aria-label="收起步骤"
            class="flex size-5 cursor-pointer items-center justify-center rounded-md border border-separator-border text-text-tertiary hover:text-text-primary"
            @click="emit('toggleThinking', msg)"
          >
            <QiIcon name="QiCharMinus" cls="size-3" />
          </button>
        </div>

        <ul class="flex flex-col gap-1">
          <li
            v-for="(step, idx) in msg.thinkingSteps"
            :key="step.id"
            :class="
              cx(
                'flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-caption-1-regular transition-opacity',
                step.status === 'running' && 'border border-separator-border bg-background-muted/60 font-medium text-text-primary',
                step.status === 'done' && 'text-text-secondary',
                step.status === 'pending' && (idx === msg.thinkingSteps.length - 1 ? 'text-text-tertiary opacity-45' : 'text-text-tertiary opacity-75'),
              )
            "
          >
            <Spinner v-if="step.status === 'running'" size="xs" />
            <QiIcon v-else-if="step.status === 'done'" name="QiCircleCheck" cls="size-3.5 shrink-0 text-status-lime-text" />
            <span v-else class="size-3 shrink-0 rounded-full border border-dashed border-text-tertiary/60" />
            <span class="truncate">{{ step.label }}</span>
          </li>
        </ul>
      </div>

      <div class="flex items-center gap-1.5 text-caption-1-regular text-text-tertiary">
        <QiIcon name="QiLoader" cls="size-3.5 animate-spin" />
        <span>正在思考</span>
        <span class="font-mono tabular-nums">{{ formatSeconds(msg.thinkingSeconds) }}s</span>
      </div>
    </template>

    <!-- 思考完成后：极简可折叠「已思考 x.x s」 -->
    <div v-else-if="msg.thinkingSteps?.length" class="flex flex-col gap-1.5">
      <button
        type="button"
        class="inline-flex w-fit cursor-pointer items-center gap-1.5 text-caption-1-regular text-text-tertiary transition-colors hover:text-text-primary"
        @click="emit('toggleThinking', msg)"
      >
        <QiIcon name="QiCircleCheck" cls="size-3.5 text-status-lime-text" />
        <span>已思考 {{ formatSeconds(msg.thinkingSeconds) }}s</span>
        <QiIcon :name="msg.thinkingOpen ? 'QiChevronUp' : 'QiChevronDown'" cls="size-3" />
      </button>

      <ul
        v-if="msg.thinkingOpen"
        class="flex flex-col gap-1 border-l border-separator-border pl-3 text-caption-1-regular text-text-secondary"
      >
        <li v-for="step in msg.thinkingSteps" :key="step.id" class="flex items-center gap-1.5">
          <QiIcon name="QiCircleCheck" cls="size-3 shrink-0 text-status-lime-text" />
          <span>{{ step.label }}</span>
        </li>
      </ul>
    </div>

    <!-- 正文（直接铺在浅灰底上，无外框） -->
    <div
      v-if="msg.content || msg.phase === 'answering'"
      class="whitespace-pre-line text-body-2-regular leading-relaxed text-text-primary"
    >
      {{ msg.content }}<span
        v-if="msg.streaming && msg.phase === 'answering'"
        class="ms-0.5 inline-block h-4 w-1.5 animate-pulse bg-accent-500 align-middle"
      />
    </div>

    <!-- 数据 / 代码 / 草稿白卡（BoardUI 风格顶栏 + 行号） -->
    <div
      v-if="msg.artifact && !msg.streaming"
      class="overflow-hidden rounded-2xl border border-separator-border/70 bg-background-primary-default shadow-xs"
    >
      <div class="flex items-center justify-between gap-2 border-b border-separator-border/60 px-3.5 py-2">
        <button
          type="button"
          class="flex min-w-0 cursor-pointer items-center gap-2 text-left hover:opacity-80"
          @click="emit('openArtifact', msg.artifact)"
        >
          <span
            class="shrink-0 rounded-md bg-violet-50 px-1.5 py-0.5 font-mono text-caption-1-semibold text-violet-600 dark:bg-violet-950/60 dark:text-violet-300"
          >
            {{ msg.artifact.tag }}
          </span>
          <span class="truncate font-mono text-caption-1-medium text-text-primary">{{ msg.artifact.title }}</span>
        </button>

        <div class="flex shrink-0 items-center gap-2">
          <span v-if="msg.artifact.meta" class="font-mono text-caption-1-medium tabular-nums text-emerald-600 dark:text-emerald-400">
            {{ msg.artifact.meta }}
          </span>
          <button
            type="button"
            aria-label="复制产物"
            class="flex size-6 cursor-pointer items-center justify-center rounded-md text-text-tertiary transition-colors hover:bg-background-secondary-default hover:text-text-primary"
            @click="emit('copy', artifactToText(msg.artifact))"
          >
            <QiIcon name="QiCopy" cls="size-3.5" />
          </button>
        </div>
      </div>

      <div v-if="msg.artifact.rows?.length" class="divide-y divide-separator-border/60 px-4">
        <div v-for="row in msg.artifact.rows" :key="row.label" class="flex items-center justify-between gap-3 py-2.5">
          <div class="min-w-0">
            <p class="truncate text-body-2-medium text-text-primary">{{ row.label }}</p>
            <p v-if="row.note" class="truncate text-caption-1-regular text-text-tertiary">{{ row.note }}</p>
          </div>
          <span
            :class="
              cx(
                'shrink-0 font-mono text-body-2-medium',
                row.tone === 'danger' && 'text-text-error-primary',
                row.tone === 'accent' && 'text-accent-600',
                (!row.tone || row.tone === 'default') && 'text-text-primary',
              )
            "
          >
            {{ row.value }}
          </span>
        </div>
      </div>

      <div v-else-if="visibleCodeLines.length" class="overflow-x-auto px-3.5 py-3 font-mono text-caption-1-regular leading-6">
        <div v-for="(line, i) in visibleCodeLines" :key="i" class="flex gap-3">
          <span class="w-4 shrink-0 select-none text-right text-text-tertiary/70">{{ i + 1 }}</span>
          <span class="whitespace-pre-wrap break-words text-text-primary">{{ line }}</span>
        </div>
      </div>
    </div>

    <!-- 引用胶囊 + 紧凑灰底小方钮操作条 -->
    <div v-if="!msg.streaming" class="flex flex-wrap items-center justify-between gap-2 pt-0.5">
      <div class="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="有帮助"
          :class="
            cx(
              'flex size-7 cursor-pointer items-center justify-center rounded-lg bg-background-secondary-default/80 transition-colors hover:bg-background-secondary-hover',
              msg.feedback === 'up' ? 'text-status-lime-text' : 'text-text-secondary',
            )
          "
          @click="emit('feedback', msg, 'up')"
        >
          <QiIcon name="QiCircleCheck" cls="size-3.5" />
        </button>
        <button
          type="button"
          aria-label="需改进"
          :class="
            cx(
              'flex size-7 cursor-pointer items-center justify-center rounded-lg bg-background-secondary-default/80 transition-colors hover:bg-background-secondary-hover',
              msg.feedback === 'down' ? 'text-status-rose-text' : 'text-text-secondary',
            )
          "
          @click="emit('feedback', msg, 'down')"
        >
          <QiIcon name="QiCircleWarning" cls="size-3.5" />
        </button>
        <button
          type="button"
          aria-label="复制回答"
          class="flex size-7 cursor-pointer items-center justify-center rounded-lg bg-background-secondary-default/80 text-text-secondary transition-colors hover:bg-background-secondary-hover hover:text-text-primary"
          @click="emit('copy', msg.content)"
        >
          <QiIcon name="QiCopy" cls="size-3.5" />
        </button>
        <button
          type="button"
          class="ms-1 cursor-pointer rounded-lg px-2 py-1 text-caption-1-regular text-text-tertiary transition-colors hover:bg-background-secondary-default/80 hover:text-text-primary"
          @click="emit('regenerate', msg)"
        >
          重新生成
        </button>
      </div>

      <div v-if="msg.citations?.length" class="flex flex-wrap items-center gap-1.5">
        <button
          v-for="(cite, idx) in msg.citations"
          :key="cite.id"
          type="button"
          class="inline-flex cursor-pointer items-center gap-1 rounded-full bg-background-primary-default px-2.5 py-0.5 text-caption-1-medium text-text-secondary shadow-xs transition-colors hover:text-accent-600"
          @click="emit('openCitation', cite)"
        >
          <QiIcon name="QiFileText" cls="size-3 text-accent-600" />
          <span>[{{ idx + 1 }}] {{ cite.title }}</span>
        </button>
      </div>
    </div>
  </div>
</template>
