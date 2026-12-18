<script setup lang="ts">
import { computed } from "vue";
import { cx } from "@/lib/cx";

/**
 * Figma: dashboard 1 的 Chip 图层（3731:3273 / 3094 / 3280 / 3055）。
 * 圆角 md(6px)、px 6，三种强度：
 *   bold    py 2  body-medium      状态、涨跌
 *   subtle  py 4  body-medium      价格
 *   caption py 4  caption-1-medium 角色
 *
 * 配色与 Tag Group 共用一份（React 版的 CHIP_COLORS），保证同一个「蓝」
 * 只有一处定义。
 */
export type ChipColor =
  | "lime"
  | "rose"
  | "yellow"
  | "cyan"
  | "blue"
  | "purple"
  | "neutral"
  | "gray"
  | "soft";

const props = withDefaults(
  defineProps<{ variant?: "bold" | "subtle" | "caption"; color?: ChipColor }>(),
  { variant: "bold", color: "neutral" },
);

const COLOR_CLASS: Record<ChipColor, string> = {
  lime: "bg-status-lime-background text-status-lime-text",
  rose: "bg-status-rose-background text-status-rose-text",
  yellow: "bg-status-yellow-background text-status-yellow-text",
  cyan: "bg-status-cyan-background text-status-cyan-text",
  blue: "bg-status-blue-background text-status-blue-text",
  purple: "bg-status-purple-background text-status-purple-text",
  neutral: "bg-background-tertiary-default text-text-secondary",
  gray: "bg-background-secondary-default text-text-primary",
  soft: "bg-background-secondary-default text-text-secondary",
};

const VARIANT_CLASS = {
  bold: "py-0.5 text-caption-1-medium",
  subtle: "py-0.5 text-caption-1-medium",
  caption: "py-0.5 text-caption-1-medium",
};

const classes = computed(() =>
  cx(
    "inline-flex items-center justify-center rounded-md px-1.5 whitespace-nowrap transition-[padding,font-size] duration-200 ease",
    VARIANT_CLASS[props.variant],
    COLOR_CLASS[props.color],
  ),
);
</script>

<template>
  <span :class="classes" data-slot="chip"><slot /></span>
</template>
