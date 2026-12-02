<script setup lang="ts">
/**
 * 内容卡：白底 + 1px 描边 + 18 圆角，标题行与正文之间一条分隔线。
 *
 * 模板里几乎每个区块都是这个形状，抽出来是为了所有页面的内边距一致 ——
 * 一处写 p-4、另一处写 p-5，缩略图排在一起能看出来。
 */
withDefaults(
  defineProps<{
    title?: string;
    description?: string;
    /** 标题行下方是否画分隔线；带表格的卡片需要，纯图表卡不需要。 */
    divided?: boolean;
    /** 关掉内边距，让表格自己贴着卡片边缘。 */
    flush?: boolean;
  }>(),
  { divided: true, flush: false },
);
</script>

<template>
  <section class="overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default">
    <header
      v-if="title || $slots.action"
      :class="
        divided
          ? 'flex items-center justify-between gap-3 border-b border-separator-border px-4 py-3'
          : 'flex items-center justify-between gap-3 px-4 pb-0 pt-4'
      "
    >
      <div class="flex min-w-0 flex-col gap-0.5">
        <p class="truncate text-body-medium text-text-primary">{{ title }}</p>
        <p v-if="description" class="truncate text-caption-1-regular text-text-tertiary">{{ description }}</p>
      </div>
      <slot name="action" />
    </header>

    <div :class="flush ? '' : 'p-4'">
      <slot />
    </div>

    <footer v-if="$slots.footer" class="flex items-center justify-between gap-3 border-t border-separator-border px-4 py-3">
      <slot name="footer" />
    </footer>
  </section>
</template>
