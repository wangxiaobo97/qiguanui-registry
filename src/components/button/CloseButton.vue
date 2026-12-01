<script setup lang="ts">
import { computed } from "vue";
import { cx } from "@/lib/cx";

/**
 * CloseButton —— 对应 React 版 components/base/buttons/close-button。
 *
 * 圆形的关闭按钮（公告、Toast、弹窗、抽屉右上角）。每个尺寸各画一条自己的
 * X，而不是共用一条缩放的路径 —— 缩放会把线宽一起放，2px 在 32px 上会变成
 * 约 3.2px。
 *
 *   2xs 16 容器 / 6.8 图形 / 1.6 线宽（紧凑浮层）
 *   xs  20 容器 / 10.8 图形 / 2
 *   sm  24 容器 / 12.6 图形 / 2
 *   md  32 容器 / 16.2 图形 / 2.5（弹窗标题栏，稍粗才压得住）
 */
type Size = "2xs" | "xs" | "sm" | "md";

const props = withDefaults(defineProps<{ size?: Size; label?: string; disabled?: boolean }>(), {
  size: "xs",
  label: "关闭",
  disabled: false,
});

const glyph: Record<Size, number> = { "2xs": 6.8, xs: 10.8, sm: 12.6, md: 16.2 };
const stroke: Record<Size, number> = { "2xs": 1.6, xs: 2, sm: 2, md: 2.5 };
const inset: Record<Size, number> = { "2xs": 0.57, xs: 2, sm: 2, md: 2 };
const container: Record<Size, string> = {
  "2xs": "size-4",
  xs: "size-5",
  sm: "size-6",
  md: "size-8",
};

const classList = computed(() =>
  cx(
    "qg-close inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full",
    "bg-background-tertiary-default text-foreground-icon-secondary",
    "select-none transition-colors duration-150 ease hover:text-text-primary",
    "outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-border-focus-ring",
    "disabled:cursor-not-allowed disabled:opacity-50",
    container[props.size],
  ),
);
</script>

<template>
  <button
    data-slot="close-button"
    type="button"
    :aria-label="label"
    :disabled="disabled"
    :class="classList"
  >
    <svg :width="glyph[size]" :height="glyph[size]" :viewBox="`0 0 ${glyph[size]} ${glyph[size]}`" fill="none" aria-hidden>
      <path
        :d="`M${inset[size]} ${inset[size]}L${glyph[size] - inset[size]} ${glyph[size] - inset[size]}`"
        stroke="currentColor"
        :stroke-width="stroke[size]"
        stroke-linecap="round"
      />
      <path
        :d="`M${glyph[size] - inset[size]} ${inset[size]}L${inset[size]} ${glyph[size] - inset[size]}`"
        stroke="currentColor"
        :stroke-width="stroke[size]"
        stroke-linecap="round"
      />
    </svg>
  </button>
</template>
