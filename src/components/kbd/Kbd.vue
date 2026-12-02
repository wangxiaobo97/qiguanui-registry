<script setup lang="ts">
/**
 * Kbd —— 对应 React 版 components/base/kbd。
 *
 * Figma: dashboard 1 快捷搜索的快捷键（3731:2955）。
 * 12/16 semibold，中性底 + 全圆角，内边距 4/2。
 *
 *   <Kbd>⌘</Kbd><Kbd>K</Kbd>
 */
defineOptions({ inheritAttrs: false });
</script>

<template>
  <kbd
    v-bind="$attrs"
    data-slot="kbd"
    class="inline-flex items-center justify-center rounded-full bg-kbd-background px-1 py-0.5 font-sans text-caption-1-semibold tracking-normal whitespace-nowrap text-kbd-foreground"
  >
    <slot />
  </kbd>
</template>
