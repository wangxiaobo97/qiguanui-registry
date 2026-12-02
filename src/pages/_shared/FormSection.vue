<script setup lang="ts">
/**
 * 整页表单里的分组卡。
 *
 * 与 Panel 的区别只在标题行的排版：表单分组的标题左边带一个序号，
 * 长表单从上往下滚时，序号是唯一能让人知道自己填到第几段的东西。
 * 内边距给 20（Panel 是 16）—— 表单控件比表格矮，留窄了会挤成一团。
 */
withDefaults(
  defineProps<{
    title: string;
    description?: string;
    /** 序号，从 1 开始；不传则不画。 */
    index?: number;
    /** 标题行右上角，通常放「必填」这类提示或一个小开关。 */
  }>(),
  {},
);
</script>

<template>
  <section class="rounded-2xl border border-border-button-default bg-background-primary-default">
    <header class="flex items-start gap-3 border-b border-separator-border px-5 py-3.5">
      <span
        v-if="index"
        class="mt-px flex size-5 shrink-0 items-center justify-center rounded-md bg-background-tertiary-default text-caption-1-semibold text-text-secondary tabular-nums"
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
