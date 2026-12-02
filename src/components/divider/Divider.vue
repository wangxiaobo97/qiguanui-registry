<script setup lang="ts">
import { computed } from "vue";
import { cx } from "@/lib/cx";

/**
 * Divider —— 对应 React 版 components/base/divider。
 *
 * 三种表面：single 一条发丝线、double 上下两条框住内容、fill 用次级底色铺一条。
 * 有内容时线是可伸缩的 flex-1，所以文字永远居中在剩余空间里；没内容时
 * 直接画一条占满宽度的线。
 *
 *   <Divider />
 *   <Divider align="start">今天</Divider>
 *   <Divider variant="fill">已完成 12 条</Divider>
 */
type Variant = "single" | "double" | "fill";
type Align = "start" | "center" | "end";

const props = withDefaults(defineProps<{ variant?: Variant; align?: Align }>(), {
  variant: "single",
  align: "center",
});

const slots = defineSlots<{ default?: () => unknown }>();
const hasContent = computed(() => Boolean(slots.default));

const ALIGN: Record<Align, string> = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
};

const WITH_CONTENT: Record<Variant, string> = {
  single: "flex items-center gap-3",
  double: "flex items-center border-y border-separator-border py-2.5",
  fill: "flex items-center rounded-2lg bg-background-secondary-default px-4 py-2.5",
};

const EMPTY: Record<Variant, string> = {
  single: "h-px bg-separator-border",
  double: "h-2 border-y border-separator-border",
  fill: "h-2 rounded-full bg-background-secondary-default",
};

/** single 靠对齐方式决定哪一侧留线；start 只留右边，end 只留左边。 */
const showLeading = computed(() => props.variant === "single" && props.align !== "start");
const showTrailing = computed(() => props.variant === "single" && props.align !== "end");
</script>

<template>
  <div
    v-if="!hasContent"
    data-slot="divider"
    role="separator"
    aria-orientation="horizontal"
    :data-variant="variant"
    :class="cx('w-full', EMPTY[variant])"
  />

  <div
    v-else
    data-slot="divider"
    :data-variant="variant"
    :data-align="align"
    :class="cx('w-full', WITH_CONTENT[variant], ALIGN[align])"
  >
    <span v-if="showLeading" aria-hidden class="h-px min-w-0 flex-1 bg-separator-border" />
    <div class="shrink-0 text-body-medium text-text-secondary"><slot /></div>
    <span v-if="showTrailing" aria-hidden class="h-px min-w-0 flex-1 bg-separator-border" />
  </div>
</template>
