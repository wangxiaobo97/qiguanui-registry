<script setup lang="ts">
import { computed } from "vue";
import ProgressTrack from "./ProgressTrack.vue";

/**
 * Progress —— 对应 React 版 components/base/progress。
 *
 * 轨道与填充在 ProgressTrack 里（Meter 也用同一份）。不确定态不画填充，
 * 改成一条光带在轨道里扫（关键帧在 styles/motion.css 的 bui-progress-sweep）。
 *
 *   <Progress :value="64" label="上传 Q3 报告" />
 *   <Progress is-indeterminate label="正在准备导出" />
 */
type Size = "sm" | "md" | "lg";

const props = withDefaults(
  defineProps<{
    /** 0–100。不传且没有 isIndeterminate 时按 0 处理。 */
    value?: number;
    max?: number;
    label?: string;
    description?: string;
    /** 是否在标签行右侧显示百分比。默认有 label 且不是不确定态时显示。 */
    showValueLabel?: boolean;
    isIndeterminate?: boolean;
    size?: Size;
  }>(),
  { value: 0, max: 100, size: "md", isIndeterminate: false, showValueLabel: undefined },
);

const percentage = computed(() => {
  const pct = props.max > 0 ? (props.value / props.max) * 100 : 0;
  return Math.min(100, Math.max(0, pct));
});

const showValue = computed(() => props.showValueLabel ?? (Boolean(props.label) && !props.isIndeterminate));

const valueText = computed(() => `${Math.round(percentage.value)}%`);
</script>

<template>
  <div data-slot="progress-bar" class="flex w-full flex-col gap-1.5">
    <div v-if="label || showValue" class="flex items-baseline justify-between gap-3">
      <span v-if="label" class="min-w-0 truncate text-body-medium text-text-primary">{{ label }}</span>
      <span v-else />
      <span v-if="showValue" class="shrink-0 text-body-medium text-text-secondary tabular-nums">
        {{ valueText }}
      </span>
    </div>

    <ProgressTrack :percentage="percentage" :size="size" :indeterminate="isIndeterminate" />

    <span v-if="description" class="text-caption-1-medium text-text-secondary">{{ description }}</span>
  </div>
</template>
