<script setup lang="ts">
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, watch } from "vue";
import type { Component } from "vue";
import DocsShell from "./DocsShell.vue";
import DocsIndex from "./DocsIndex.vue";
import AppIndex from "./AppIndex.vue";
import PlaceholderDoc from "./PlaceholderDoc.vue";
import { PAGE_LOADERS } from "./page-loaders";

/**
 * 文档站入口。
 *
 * 路由用查询参数（?view=docs&p=button）而不是 vue-router：这一版是 Vite 单页
 * 验证工程，组件库本身不该把路由选型塞给使用方。等文档站真的要独立部署时，
 * 换路由只影响这一个文件。
 *
 * 站内切页走 pushState 而不是整页跳转：原来的 `?p=xxx` 链接每次都会重新下载
 * HTML、重新挂载整个应用，在跨境带宽下就是「点一下卡一下」。现在只换内容区，
 * 侧栏滚动位置、分组展开状态、搜索关键词都留在原地。
 */
const props = defineProps<{ slug: string }>();

/** slug → 页面组件。加一页只需在 page-loaders.ts 补一行。 */
const PAGES: Record<string, Component> = Object.fromEntries(
  Object.entries(PAGE_LOADERS).map(([slug, loader]) => [slug, defineAsyncComponent(loader)]),
);
PAGES["app-index"] = AppIndex;

const current = ref(props.slug);

watch(
  () => props.slug,
  (next) => {
    current.value = next;
  },
);

/** 站内切页：只更新 query 与内容区，不整页重载。 */
function go(slug: string) {
  if (slug === current.value) return;
  current.value = slug;
  const url = new URL(window.location.href);
  url.searchParams.set("view", "docs");
  url.searchParams.set("p", slug);
  window.history.pushState({ p: slug }, "", url);
  window.scrollTo({ top: 0 });
}

/** 前进/后退要把内容区同步回去，否则地址变了页面不动。 */
function onPop() {
  current.value = new URLSearchParams(window.location.search).get("p") ?? "getting-started";
}

onMounted(() => window.addEventListener("popstate", onPop));
onBeforeUnmount(() => window.removeEventListener("popstate", onPop));

const page = computed(() => PAGES[current.value]);
</script>

<template>
  <DocsShell :current="current" @navigate="go">
    <DocsIndex v-if="current === 'index'" />
    <KeepAlive v-else-if="page" :max="15">
      <component :is="page" :key="current" />
    </KeepAlive>
    <PlaceholderDoc v-else :slug="current" />
  </DocsShell>
</template>
