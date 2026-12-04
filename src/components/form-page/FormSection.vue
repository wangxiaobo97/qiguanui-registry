<script setup lang="ts">
/**
 * 整页表单里的分组卡。
 *
 * 与 Panel 的差别只有标题行：标题左边带序号，内边距给 20（Panel 是 16）。
 * 长表单从上往下滚时，序号是唯一能让人知道自己填到第几段的东西；控件比表格
 * 矮，内边距窄了会挤成一团。
 */
withDefaults(
  defineProps<{
    title: string;
    description?: string;
    /** 序号，从 1 开始；不传则不画。 */
    index?: number;
  }>(),
  { index: 0 },
);
</script>

<template>
  <section class="rounded-2xl border border-border-card bg-background-primary-default">
    <header class="flex items-start gap-3 border-b border-separator-border px-5 py-3.5">
      <span
        v-if="index"
        class="mt-px flex size-5 shrink-0 items-center justify-center rounded-md bg-background-inner-default text-caption-1-semibold tabular-nums text-text-secondary"
        >{{ index }}</span
      >
      <div class="flex min-w-0 flex-col gap-0.5">
        <p class="text-body-medium text-text-primary">{{ title }}</p>
        <p v-if="description" class="text-caption-1-regular text-text-tertiary">{{ description }}</p>
      </div>
      <div class="ms-auto flex shrink-0 items-center gap-2">
        <slot name="action" />
      </div>
    </header>

    <div class="px-5 py-5">
      <slot />
    </div>
  </section>
</template>
