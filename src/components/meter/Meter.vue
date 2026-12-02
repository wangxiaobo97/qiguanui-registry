<script setup lang="ts">
import { computed } from "vue";
import { cx } from "@/lib/cx";
import ProgressTrack from "@/components/progress/ProgressTrack.vue";

/**
 * Meter —— 对应 React 版 components/base/meter。
 *
 * 与 Progress 的区别不是画法而是语义：Meter 说的是「在已知范围里占了多少」
 * （容量、席位、密码强度），Progress 说的是「任务做到哪」。所以 Meter 会
 * 随值变色，Progress 不会。
 *
 *   <Meter label="存储空间" :value="72" value-label="7.2 / 10 GB" />
 *   <Meter label="席位" :value="19" :max="20" tone="warning" />
 */
type Tone = "accent" | "success" | "warning" | "error";
type Size = "sm" | "md" | "lg";

const props = withDefaults(
  defineProps<{
    label?: string;
    /** 0 到 max 之间的当前值。 */
    value?: number;
    max?: number;
    min?: number;
    /** 标签行右侧的值。不传则按百分比取整。 */
    valueLabel?: string;
    /** 是否显示值。默认有 label 时显示。 */
    showValueLabel?: boolean;
    description?: string;
    tone?: Tone;
    size?: Size;
  }>(),
  {
    value: 0,
    min: 0,
    max: 100,
    tone: "accent",
    size: "md",
    // 三态：不传就是「跟着 label 走」，所以默认值必须是 undefined 而不是 true。
    showValueLabel: undefined,
    valueLabel: undefined,
  },
);

const TONE: Record<Tone, string> = {
  accent: "text-accent-500",
  success: "text-notification-success-foreground",
  warning: "text-chart-8-active",
  error: "text-notification-error-foreground",
};

const percentage = computed(() => {
  const span = props.max - props.min;
  if (span <= 0) return 0;
  return Math.min(100, Math.max(0, ((props.value - props.min) / span) * 100));
});

const showValue = computed(() => props.showValueLabel ?? Boolean(props.label));
const valueText = computed(() => props.valueLabel ?? `${Math.round(percentage.value)}%`);
</script>

<template>
  <div data-slot="meter" class="flex w-full flex-col gap-1.5">
    <div v-if="label || showValue" class="flex items-baseline justify-between gap-3">
      <span v-if="label" class="min-w-0 truncate text-body-medium text-text-primary">{{ label }}</span>
      <span v-else />
      <span v-if="showValue" class="shrink-0 text-body-medium text-text-secondary tabular-nums">{{ valueText }}</span>
    </div>

    <ProgressTrack :percentage="percentage" :size="size" :class="cx(TONE[tone])" />

    <span v-if="description" class="text-caption-1-medium text-text-secondary">{{ description }}</span>
  </div>
</template>
