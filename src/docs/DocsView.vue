<script setup lang="ts">
import DocsShell from "./DocsShell.vue";
import DocsIndex from "./DocsIndex.vue";
import ButtonDoc from "./pages/ButtonDoc.vue";
import PlaceholderDoc from "./PlaceholderDoc.vue";

/**
 * 文档站入口。
 *
 * 路由用查询参数（?view=docs&p=button）而不是 vue-router：这一版是 Vite 单页
 * 验证工程，组件库本身不该把路由选型塞给使用方。等文档站真的要独立部署时，
 * 换路由只影响这一个文件。
 */
defineProps<{ slug: string }>();
</script>

<template>
  <DocsShell :current="slug">
    <DocsIndex v-if="slug === 'index'" />
    <ButtonDoc v-else-if="slug === 'button'" />
    <PlaceholderDoc v-else :slug="slug" />
  </DocsShell>
</template>
