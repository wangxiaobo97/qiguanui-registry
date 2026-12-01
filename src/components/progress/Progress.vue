<script setup lang="ts">
import { computed } from "vue";
import { cx } from "@/lib/cx";

/**
 * Progress —— 对应 React 版 components/base/progress。
 *
 * 轨道是 File Upload 的轨道色（任何表面上都有边），填充是 accent。
 * 填充用 translate 而不是改 width，这样变化走合成层，500ms 缓动不触发重排。
 *
 * 不确定态不画填充，改成一条光带在轨道里扫（关键帧在 styles/motion.css 的
 * bui-progress-sweep）。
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

const trackHeight: Record<Size, string> = {
  sm: "h-1",
  md: "h-1.5",
  lg: "h-2",
};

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

    <div
      data-slot="progress-track"
      :class="cx('relative w-full rounded-full bg-border-button-default text-accent-500', trackHeight[size])"
    >
      <!-- 不确定态：光带扫过。clip-path 只裁长度、不裁厚度，好让柔光溢出轨道。 -->
      <span v-if="isIndeterminate" aria-hidden class="absolute inset-0 [clip-path:inset(-8px_0_round_9999px)]">
        <span
          class="absolute inset-y-0 left-0 w-2/5 animate-[bui-progress-sweep_1.6s_cubic-bezier(0.65,0,0.35,1)_infinite] motion-reduce:[animation-duration:4s]"
        >
          <span class="absolute inset-0">
            <span
              class="absolute -inset-y-[5px] left-0 right-[10px] rounded-full bg-linear-to-r from-transparent to-current opacity-30 blur-[5px]"
            />
            <span
              class="absolute -inset-y-[1.5px] left-[25%] right-[4px] rounded-full bg-linear-to-r from-transparent to-current opacity-60 blur-[2px]"
            />
            <span class="absolute inset-y-0 left-[35%] right-0 rounded-full bg-linear-to-r from-transparent to-current" />
          </span>
        </span>
      </span>

      <span v-else class="absolute inset-0 overflow-hidden rounded-full">
        <span
          class="absolute inset-0 rounded-full bg-current transition-[translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          :style="{ translate: `${percentage - 100}% 0` }"
        />
      </span>
    </div>

    <span v-if="description" class="text-caption-1-medium text-text-secondary">{{ description }}</span>
  </div>
</template>
