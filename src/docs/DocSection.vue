<script setup lang="ts">
/**
 * 章节 —— 参考站的 `<section class="flex scroll-mt-14 flex-col gap-2 pt-10">`。
 *
 * 章节之间只靠 pt-10 拉开，不加分隔线：页面上唯一的线是代码卡与表格的框，
 * 再加线会让长页面碎成条带。
 *
 * id 直接把中文标题拿来用（浏览器与 URL 都支持），右侧目录靠它定位 ——
 * 所以取的是 h2 的文本，标题里不要放序号或图标。
 */
defineProps<{ title: string; description?: string }>();
</script>

<template>
  <section :id="title.replace(/\s+/g, '-')" class="flex scroll-mt-14 flex-col gap-2 pt-10">
    <h2 class="text-title-2-medium text-text-primary">{{ title }}</h2>
    <div class="flex flex-col gap-4">
      <p v-if="description" class="text-headline-medium text-pretty text-text-secondary">{{ description }}</p>
      <slot />
    </div>
  </section>
</template>
