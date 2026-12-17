<script setup lang="ts">
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";

/**
 * Steps —— 流程步骤条，支持横向与纵向、自定义状态与可选点击跳转。
 *
 *   <Steps :current="1" :items="[{ title: '上传文件' }, { title: '字段映射' }, { title: '校验预览' }]" />
 */
export interface StepItem {
  title: string;
  description?: string;
  status?: "wait" | "process" | "finish" | "error";
}

const props = withDefaults(
  defineProps<{
    items: StepItem[];
    /** 当前激活步骤下标（从 0 开始）。 */
    current?: number;
    direction?: "horizontal" | "vertical";
    clickable?: boolean;
  }>(),
  {
    current: 0,
    direction: "horizontal",
    clickable: false,
  },
);

const emit = defineEmits<{
  "update:current": [number];
  change: [number];
}>();

function resolveStatus(item: StepItem, index: number): "wait" | "process" | "finish" | "error" {
  if (item.status) return item.status;
  if (index < props.current) return "finish";
  if (index === props.current) return "process";
  return "wait";
}

function onStepClick(index: number) {
  if (!props.clickable) return;
  emit("update:current", index);
  emit("change", index);
}
</script>

<template>
  <ol
    data-slot="steps"
    :class="
      cx(
        'flex w-full',
        direction === 'vertical' ? 'flex-col gap-4' : 'flex-col gap-3 sm:flex-row sm:items-start sm:gap-0',
      )
    "
  >
    <li
      v-for="(item, idx) in items"
      :key="item.title"
      :class="
        cx(
          'relative flex min-w-0',
          direction === 'vertical' ? 'items-start gap-3' : 'flex-1 items-start gap-2.5 sm:flex-col sm:gap-2',
        )
      "
    >
      <div
        :class="
          cx(
            'flex items-center',
            direction === 'horizontal' ? 'sm:w-full' : 'flex-col',
          )
        "
      >
        <button
          type="button"
          :disabled="!clickable"
          :class="
            cx(
              'flex size-7 shrink-0 items-center justify-center rounded-full text-caption-1-medium transition-colors',
              clickable ? 'cursor-pointer' : 'cursor-default',
              resolveStatus(item, idx) === 'finish' && 'bg-accent-50 text-accent-600 dark:bg-accent-950/70 dark:text-accent-400',
              resolveStatus(item, idx) === 'process' && 'bg-accent-600 text-text-white shadow-xs',
              resolveStatus(item, idx) === 'error' && 'bg-status-rose-background text-status-rose-text',
              resolveStatus(item, idx) === 'wait' && 'border border-border-button-default bg-background-primary-default text-text-tertiary',
            )
          "
          @click="onStepClick(idx)"
        >
          <QiIcon v-if="resolveStatus(item, idx) === 'finish'" name="QiCharCheck" cls="size-3.5" />
          <QiIcon v-else-if="resolveStatus(item, idx) === 'error'" name="QiCharMultiply" cls="size-3.5" />
          <span v-else class="tabular-nums">{{ idx + 1 }}</span>
        </button>

        <!-- 横向连接线 -->
        <span
          v-if="direction === 'horizontal' && idx < items.length - 1"
          aria-hidden="true"
          :class="
            cx(
              'mx-3 hidden h-px flex-1 sm:block',
              idx < current ? 'bg-accent-500' : 'bg-separator-border',
            )
          "
        />
      </div>

      <div class="flex min-w-0 flex-col gap-0.5 sm:pr-4">
        <span
          :class="
            cx(
              'text-body-2-medium',
              resolveStatus(item, idx) === 'error'
                ? 'text-text-error-primary'
                : resolveStatus(item, idx) === 'wait'
                  ? 'text-text-tertiary'
                  : 'text-text-primary',
            )
          "
        >
          {{ item.title }}
        </span>
        <span v-if="item.description" class="text-caption-1-regular text-text-secondary">
          {{ item.description }}
        </span>
      </div>
    </li>
  </ol>
</template>
