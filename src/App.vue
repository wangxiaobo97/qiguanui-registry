<script setup lang="ts">
import { computed } from "vue";
import { TooltipProvider } from "reka-ui";
import CustomersPage from "@/pages/CustomersPage.vue";
import KitPage from "@/pages/KitPage.vue";
import DocsView from "@/docs/DocsView.vue";
import Toaster from "@/components/toast/Toaster.vue";

/**
 * 三个入口，都用查询参数区分（不引路由库）：
 *   ?view=docs&p=button  组件文档站（不带 p 时落在「开始使用」）
 *   ?view=kit            组件自检页
 *   默认                 客户台账（验证页）
 */
const params = new URLSearchParams(window.location.search);
const view = params.get("view");
const slug = params.get("p") ?? "getting-started";
</script>

<template>
  <!-- Tooltip 需要一个 Provider 做延迟与互斥管理，放在最外层只挂一次。 -->
  <TooltipProvider :delay-duration="0" :skip-delay-duration="300">
    <DocsView v-if="view === 'docs'" :slug="slug" />
    <KitPage v-else-if="view === 'kit'" />
    <CustomersPage v-else />

    <!-- 应用根部挂一次即可：多个 Toaster 同时存在时只有第一个画东西。 -->
    <Toaster position="bottom-end" />
  </TooltipProvider>
</template>
