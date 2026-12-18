<script setup lang="ts">
import { ref } from "vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";

/**
 * AiToolCallCard —— AI 工具调用与结构化回执卡。
 *
 * 用于对话流或多智能体协同中展示每一次函数/工具调用的执行状态、耗时、
 * 入参与结构化返回结果，支持一键展开与复制 JSON 回执。
 */
const props = withDefaults(
  defineProps<{
    name: string;
    summary?: string;
    status?: "running" | "success" | "error";
    duration?: string;
    args?: Record<string, unknown>;
    result?: string | Record<string, unknown>;
    defaultOpen?: boolean;
  }>(),
  {
    status: "success",
    defaultOpen: false,
  },
);

const open = ref(props.defaultOpen);
const copied = ref(false);

function formatBlock(val: unknown): string {
  if (typeof val === "string") return val;
  try {
    return JSON.stringify(val, null, 2);
  } catch {
    return String(val);
  }
}

async function copyResult() {
  const payload = props.result !== undefined ? formatBlock(props.result) : formatBlock(props.args ?? {});
  try {
    await navigator.clipboard?.writeText(payload);
  } catch {
    // 忽略无剪贴板权限的环境
  }
  copied.value = true;
  window.setTimeout(() => {
    copied.value = false;
  }, 1500);
}
</script>

<template>
  <article
    data-slot="ai-tool-call-card"
    class="overflow-hidden rounded-2xl border border-separator-border bg-background-primary-default transition-colors duration-150 hover:border-border-button-hover"
  >
    <button
      type="button"
      :aria-expanded="open"
      class="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-background-secondary-default/60"
      @click="open = !open"
    >
      <div class="flex min-w-0 items-center gap-2.5">
        <span
          :class="
            cx(
              'flex size-6 shrink-0 items-center justify-center rounded-lg',
              status === 'running'
                ? 'bg-accent-50 text-accent-600 dark:bg-accent-950/70 dark:text-accent-400'
                : status === 'error'
                  ? 'bg-status-rose-background text-status-rose-text'
                  : 'bg-status-lime-background text-status-lime-text',
            )
          "
        >
          <QiIcon
            :name="status === 'running' ? 'QiLoader' : status === 'error' ? 'QiWarningAlert' : 'QiCircleCheck'"
            :cls="cx('size-4', status === 'running' && 'animate-spin')"
          />
        </span>

        <span class="shrink-0 font-mono text-body-2-medium text-text-primary">{{ name }}</span>
        <span v-if="summary" class="truncate text-caption-1-regular text-text-secondary">{{ summary }}</span>
      </div>

      <div class="flex shrink-0 items-center gap-2">
        <span v-if="duration" class="font-mono text-caption-1-regular tabular-nums text-text-tertiary">
          {{ duration }}
        </span>
        <QiIcon
          name="QiChevronDown"
          :cls="cx('size-4 text-text-tertiary transition-transform duration-200', open && 'rotate-180')"
        />
      </div>
    </button>

    <div v-if="open" class="flex flex-col gap-3 border-t border-separator-border bg-background-muted/40 p-3.5">
      <div v-if="args" class="flex flex-col gap-1">
        <span class="text-caption-1-medium text-text-tertiary">调用参数</span>
        <pre class="overflow-x-auto rounded-xl border border-separator-border bg-background-primary-default p-3 font-mono text-caption-1-regular leading-relaxed text-text-secondary">{{ formatBlock(args) }}</pre>
      </div>

      <div v-if="result !== undefined" class="flex flex-col gap-1">
        <div class="flex items-center justify-between gap-2">
          <span class="text-caption-1-medium text-text-tertiary">返回结果</span>
          <button
            type="button"
            class="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-0.5 text-caption-1-medium text-text-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary"
            @click.stop="copyResult"
          >
            <QiIcon :name="copied ? 'QiCharCheck' : 'QiCopy'" cls="size-3.5" />
            <span>{{ copied ? "已复制" : "复制" }}</span>
          </button>
        </div>
        <pre class="overflow-x-auto rounded-xl border border-separator-border bg-background-primary-default p-3 font-mono text-caption-1-regular leading-relaxed text-text-primary">{{ formatBlock(result) }}</pre>
      </div>
    </div>
  </article>
</template>
