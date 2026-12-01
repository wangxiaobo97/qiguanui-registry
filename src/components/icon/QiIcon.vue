<script setup lang="ts">
import { computed } from "vue";
import icons from "./icons.json";

/**
 * 图标出口。
 *
 * 图形来自 QingIcon 上游（qingicon-react）的 SVG 字符串，已剥掉外层 <svg>
 * 并把线宽统一成 2 —— 与本库 24 网格的其余图标同重量。React 版是通过
 * 组件包装实现的，Vue 侧没有 JSX，直接渲染字符串更省事。
 *
 * 新增图标：在 React 仓库跑一次导出脚本，把新名字补进 icons.json。
 */
const props = withDefaults(
  defineProps<{
    name: string;
    /** Tailwind 尺寸类，默认 size-5（20px，与 Button medium 一致）。 */
    cls?: string;
  }>(),
  { cls: "size-5" },
);

const inner = computed(() => (icons as Record<string, string>)[props.name] ?? "");
</script>

<template>
  <svg
    v-if="inner"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :class="cls"
    aria-hidden="true"
    v-html="inner"
  />
</template>
