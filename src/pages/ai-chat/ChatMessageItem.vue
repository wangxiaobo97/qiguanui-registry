<script setup lang="ts">
import Avatar from "@/components/avatar/Avatar.vue";
import IconButton from "@/components/button/IconButton.vue";
import Spinner from "@/components/spinner/Spinner.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import type { ArtifactCard, ChatMessage, Citation } from "./data";

defineProps<{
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

function formatSeconds(sec?: number) {
  return (sec ?? 0).toFixed(1);
}
</script>

<template>
  <!-- 用户消息：右对齐白色浮卡 -->
  <div v-if="msg.role === 'user'" class="flex flex-col items-end gap-1">
    <div
      class="max-w-[82%] whitespace-pre-line rounded-2xl border border-separator-border/80 bg-background-primary-default px-4 py-3 text-body-2-regular leading-relaxed text-text-primary shadow-xs sm:max-w-[74%]"
    >
      {{ msg.content }}
    </div>
    <span class="px-1 text-[11px] text-text-tertiary">{{ msg.time }}</span>
  </div>

  <!-- AI 回复：直接铺灰底不套外框，仅数据/代码卡用白卡 -->
  <div v-else class="flex items-start gap-3">
    <Avatar size="sm" color="blue" initials="AI" class="mt-0.5 shrink-0" />

    <div class="flex min-w-0 flex-1 flex-col gap-2.5">
      <div class="flex items-center gap-2 text-caption-1-regular text-text-tertiary">
        <span class="font-medium text-text-primary">Qiguan AI</span>
        <span>{{ msg.time }}</span>
      </div>

      <!-- 思考过程：流式实时显示步骤清单与耗时，完成后收起为「已思考 x.x s」 -->
      <div v-if="msg.thinkingSteps?.length" class="flex flex-col gap-2">
        <button
          type="button"
          class="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-full bg-background-primary-default/80 px-3 py-1 text-caption-1-medium text-text-secondary transition-colors hover:bg-background-primary-default hover:text-text-primary"
          @click="emit('toggleThinking', msg)"
        >
          <Spinner v-if="msg.phase === 'thinking'" size="xs" />
          <QiIcon v-else name="QiCircleCheck" cls="size-3.5 text-status-lime-text" />
          <span>
            {{
              msg.phase === "thinking"
                ? `正在思考 ${formatSeconds(msg.thinkingSeconds)} s`
                : `已思考 ${formatSeconds(msg.thinkingSeconds)} s`
            }}
          </span>
          <QiIcon
            :name="msg.thinkingOpen || msg.phase === 'thinking' ? 'QiChevronUp' : 'QiChevronDown'"
            cls="size-3 text-text-tertiary"
          />
        </button>

        <ul
          v-if="msg.phase === 'thinking' || msg.thinkingOpen"
          class="flex flex-col gap-1.5 border-l-2 border-separator-border pl-3 text-caption-1-regular text-text-secondary"
        >
          <li v-for="step in msg.thinkingSteps" :key="step.id" class="flex items-center gap-2">
            <Spinner v-if="step.status === 'running'" size="xs" />
            <QiIcon v-else-if="step.status === 'done'" name="QiCircleCheck" cls="size-3.5 shrink-0 text-status-lime-text" />
            <span v-else class="mx-1 size-1.5 shrink-0 rounded-full bg-text-disabled" />
            <span :class="step.status === 'pending' ? 'text-text-tertiary' : 'text-text-secondary'">
              {{ step.label }}
            </span>
          </li>
        </ul>
      </div>

      <!-- 正文内容（无外框，直接铺灰底） -->
      <div
        v-if="msg.content || msg.phase === 'answering'"
        class="whitespace-pre-line text-body-2-regular leading-relaxed text-text-primary"
      >
        {{ msg.content }}<span
          v-if="msg.streaming && msg.phase === 'answering'"
          class="ms-0.5 inline-block h-4 w-1.5 animate-pulse bg-accent-500 align-middle"
        />
      </div>

      <!-- 仅数据 / 代码 / 草稿卡使用白卡 -->
      <div
        v-if="msg.artifact && !msg.streaming"
        class="overflow-hidden rounded-2xl border border-separator-border bg-background-primary-default shadow-xs"
      >
        <div class="flex items-center justify-between gap-2 border-b border-separator-border px-4 py-2.5">
          <div class="min-w-0">
            <p class="truncate text-body-2-medium text-text-primary">{{ msg.artifact.title }}</p>
            <p v-if="msg.artifact.subtitle" class="truncate text-caption-1-regular text-text-tertiary">
              {{ msg.artifact.subtitle }}
            </p>
          </div>
          <div class="flex shrink-0 items-center gap-1">
            <button
              type="button"
              class="cursor-pointer rounded-lg px-2 py-1 text-caption-1-medium text-accent-600 transition-colors hover:bg-accent-50 dark:hover:bg-accent-950/50"
              @click="emit('openArtifact', msg.artifact)"
            >
              在侧栏查看
            </button>
          </div>
        </div>

        <div v-if="msg.artifact.rows?.length" class="divide-y divide-separator-border px-4">
          <div
            v-for="row in msg.artifact.rows"
            :key="row.label"
            class="flex items-center justify-between gap-3 py-2.5"
          >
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

        <pre
          v-else-if="msg.artifact.code"
          class="overflow-x-auto whitespace-pre-wrap bg-background-muted/40 p-4 font-mono text-[12px] leading-relaxed text-text-secondary"
        >{{ msg.artifact.code }}</pre>
      </div>

      <!-- 引用来源胶囊 -->
      <div v-if="msg.citations?.length && !msg.streaming" class="flex flex-wrap items-center gap-1.5 pt-0.5">
        <button
          v-for="(cite, idx) in msg.citations"
          :key="cite.id"
          type="button"
          class="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-separator-border bg-background-primary-default px-2.5 py-0.5 text-caption-1-medium text-text-secondary transition-colors hover:border-accent-400 hover:text-accent-600"
          @click="emit('openCitation', cite)"
        >
          <QiIcon name="QiFileText" cls="size-3 text-accent-600" />
          <span>[{{ idx + 1 }}] {{ cite.title }}</span>
        </button>
      </div>

      <!-- 回答操作条 -->
      <div v-if="!msg.streaming" class="flex items-center gap-1 pt-0.5">
        <IconButton icon="QiCopy" size="small" label="复制回答" @click="emit('copy', msg.content)" />
        <IconButton
          icon="QiCircleCheck"
          size="small"
          label="有帮助"
          :class="msg.feedback === 'up' && 'text-status-lime-text'"
          @click="emit('feedback', msg, 'up')"
        />
        <IconButton
          icon="QiCircleWarning"
          size="small"
          label="需改进"
          :class="msg.feedback === 'down' && 'text-status-rose-text'"
          @click="emit('feedback', msg, 'down')"
        />
        <button
          type="button"
          class="ms-1 cursor-pointer rounded-lg px-2 py-1 text-caption-1-medium text-text-tertiary transition-colors hover:bg-background-primary-default hover:text-text-primary"
          @click="emit('regenerate', msg)"
        >
          重新生成
        </button>
      </div>
    </div>
  </div>
</template>
