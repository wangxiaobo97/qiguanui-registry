<script setup lang="ts">
import { computed, ref, watch } from "vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";

/**
 * AiThinkingCard —— AI 推理思考过程与步骤清单卡。
 *
 * 思考中默认展开并展示脉冲状态点与每步耗时；完成后支持一键收起为
 * 「已思考 x.x 秒 · 共 N 步」，点击可随时回看完整思考链路。
 */
export interface ThinkingStep {
  id: string;
  label: string;
  detail?: string;
  status: "pending" | "running" | "done" | "error";
  duration?: string;
}

const props = withDefaults(
  defineProps<{
    status?: "thinking" | "done" | "error";
    duration?: string;
    steps: ThinkingStep[];
    summary?: string;
    defaultOpen?: boolean;
  }>(),
  {
    status: "done",
    duration: "2.4 秒",
    defaultOpen: false,
  },
);

const open = ref(props.status === "thinking" ? true : props.defaultOpen);

watch(
  () => props.status,
  (next) => {
    if (next === "thinking") open.value = true;
  },
);

const headerText = computed(() => {
  if (props.status === "thinking") return "正在深度思考…";
  if (props.status === "error") return "推理过程已中断";
  return `已思考 ${props.duration}`;
});

const doneCount = computed(() => props.steps.filter((s) => s.status === "done").length);
</script>

<template>
  <section
    data-slot="ai-thinking-card"
    class="overflow-hidden rounded-2xl border border-separator-border bg-background-primary-default transition-colors duration-150 hover:border-border-button-hover"
  >
    <button
      type="button"
      :aria-expanded="open"
      class="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-background-secondary-default/60"
      @click="open = !open"
    >
      <div class="flex min-w-0 items-center gap-2.5">
        <span
          :class="
            cx(
              'flex size-6 shrink-0 items-center justify-center rounded-lg',
              status === 'thinking'
                ? 'bg-accent-50 text-accent-600 dark:bg-accent-950/70 dark:text-accent-400'
                : status === 'error'
                  ? 'bg-status-rose-background text-status-rose-text'
                  : 'bg-background-secondary-default text-foreground-icon-secondary',
            )
          "
        >
          <QiIcon
            :name="status === 'thinking' ? 'QiSparkles' : status === 'error' ? 'QiWarningAlert' : 'QiCircleCheck'"
            :cls="cx('size-4', status === 'thinking' && 'animate-pulse')"
          />
        </span>

        <span class="truncate text-body-2-medium text-text-primary">{{ headerText }}</span>
        <span class="shrink-0 rounded-md bg-background-secondary-default px-2 py-0.5 text-caption-1-regular tabular-nums text-text-secondary">
          {{ doneCount }} / {{ steps.length }} 步
        </span>
      </div>

      <QiIcon
        name="QiChevronDown"
        :cls="cx('size-4 shrink-0 text-text-tertiary transition-transform duration-200', open && 'rotate-180')"
      />
    </button>

    <div v-if="open" class="border-t border-separator-border bg-background-muted/40 px-4 py-3">
      <p v-if="summary" class="mb-3 text-body-2-regular leading-relaxed text-text-secondary">
        {{ summary }}
      </p>

      <ol class="flex flex-col gap-2.5">
        <li v-for="step in steps" :key="step.id" class="flex items-start gap-2.5">
          <span class="mt-0.5 flex size-5 shrink-0 items-center justify-center">
            <span
              v-if="step.status === 'running'"
              class="size-2.5 animate-ping rounded-full bg-accent-500"
            />
            <QiIcon
              v-else-if="step.status === 'done'"
              name="QiCircleCheck"
              cls="size-4 text-status-lime-text"
            />
            <QiIcon
              v-else-if="step.status === 'error'"
              name="QiWarningAlert"
              cls="size-4 text-status-rose-text"
            />
            <span v-else class="size-2 rounded-full bg-border-button-hover" />
          </span>

          <div class="flex min-w-0 flex-1 flex-col gap-0.5">
            <div class="flex items-center justify-between gap-2">
              <span
                :class="
                  cx(
                    'text-body-2-medium',
                    step.status === 'pending' ? 'text-text-tertiary' : 'text-text-primary',
                  )
                "
              >
                {{ step.label }}
              </span>
              <span v-if="step.duration" class="shrink-0 font-mono text-caption-1-regular tabular-nums text-text-tertiary">
                {{ step.duration }}
              </span>
            </div>
            <p v-if="step.detail" class="text-caption-1-regular text-text-secondary">
              {{ step.detail }}
            </p>
          </div>
        </li>
      </ol>
    </div>
  </section>
</template>
