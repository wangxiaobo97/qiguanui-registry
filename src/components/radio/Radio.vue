<script setup lang="ts">
import { computed } from "vue";
import { RadioGroupItem } from "reka-ui";
import { cx } from "@/lib/cx";

/**
 * Radio —— 对应 React 版 components/base/radio
 * （Figma radio_default_sm / radio_selected_sm，node 4035:6925）。
 *
 *   md  16×16 圆点，内点 6px，标签 Body 1/Medium
 *   sm  14×14 圆点，内点 5px，标签 Body 2/Medium
 *
 * 三层叠画再交叉淡入淡出：渐变背景没法直接做 transition，所以默认态和选中态
 * 各是一层，选中时换透明度，内点同时 scale 出来。
 *
 * 单独使用时必须包在 RadioGroup 里。
 */
type Size = "sm" | "md";

const props = withDefaults(
  defineProps<{ value: string; size?: Size; disabled?: boolean; label?: string }>(),
  { size: "md", disabled: false },
);

const dotStyles = {
  sm: {
    dot: "size-3.5",
    inner: "size-[5px]",
    selected:
      "bg-gradient-to-b from-accent-500 to-accent-600 shadow-[inset_0px_0px_0px_0.875px_var(--color-accent-500),inset_0px_1.75px_0px_0px_rgba(255,255,255,0.25)]",
    border: "border-[0.875px]",
    gap: "gap-2",
    label: "text-body-2-medium",
  },
  md: {
    dot: "size-4",
    inner: "size-1.5",
    selected:
      "bg-gradient-to-b from-accent-500 to-accent-600 shadow-[inset_0px_0px_0px_1px_var(--color-accent-500),inset_0px_2px_0px_0px_rgba(255,255,255,0.25)]",
    border: "border",
    gap: "gap-2",
    label: "text-body-medium",
  },
} as const;

const s = computed(() => dotStyles[props.size]);
</script>

<template>
  <RadioGroupItem
    :value="value"
    :disabled="disabled"
    data-slot="radio"
    :class="
      cx(
        'group inline-flex select-none items-center outline-none',
        s.gap,
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
      )
    "
  >
    <span
      data-slot="radio-dot"
      aria-hidden
      :class="
        cx(
          'relative flex shrink-0 items-center justify-center rounded-full',
          s.dot,
          'group-focus-visible:ring-2 group-focus-visible:ring-border-focus-ring group-focus-visible:ring-offset-2',
        )
      "
    >
      <!-- 默认底 -->
      <span
        :class="
          cx(
            'absolute inset-0 rounded-full border-border-checkbox-default bg-background-primary-default shadow-xs',
            'transition-opacity duration-200 ease',
            s.border,
            'group-data-[state=checked]:opacity-0',
          )
        "
      />
      <!-- 选中渐变 -->
      <span
        :class="
          cx(
            'absolute inset-0 rounded-full transition-opacity duration-200 ease',
            s.selected,
            'opacity-0 group-data-[state=checked]:opacity-100',
          )
        "
      />
      <!-- 内点：绝对居中，避免分数尺寸落在亚像素上 -->
      <span
        :class="
          cx(
            'absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-control-indicator-background',
            'transition-[scale,opacity] duration-200 ease',
            s.inner,
            'scale-0 opacity-0 group-data-[state=checked]:scale-100 group-data-[state=checked]:opacity-100',
          )
        "
      />
    </span>

    <span v-if="label || $slots.default" :class="cx(s.label, 'text-text-primary')">
      <slot>{{ label }}</slot>
    </span>
  </RadioGroupItem>
</template>
