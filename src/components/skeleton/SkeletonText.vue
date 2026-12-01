<script setup lang="ts">
import { computed } from "vue";
import { cx } from "@/lib/cx";
import Skeleton from "./Skeleton.vue";

/**
 * 多行文字的骨架。最后一行的宽度是 60%，读起来更像一段话而不是一排等长的条。
 */
const props = withDefaults(
  defineProps<{
    lines?: number;
    /** 行高，跟它所替代的文字对齐。默认 h-3.5（正文 14/20）。 */
    lineClassName?: string;
  }>(),
  { lines: 3, lineClassName: "h-3.5" },
);

const list = computed(() => Array.from({ length: props.lines }, (_, i) => i));
</script>

<template>
  <span data-slot="skeleton-text" aria-hidden class="flex w-full flex-col gap-2.5">
    <Skeleton
      v-for="index in list"
      :key="index"
      shape="text"
      :class="cx(lineClassName, index === lines - 1 && lines > 1 ? 'w-3/5' : 'w-full')"
    />
  </span>
</template>
