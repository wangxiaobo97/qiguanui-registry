<script setup lang="ts">
import { computed } from "vue";
import { TooltipProvider } from "reka-ui";
import CustomersPage from "@/pages/CustomersPage.vue";
import KitPage from "@/pages/KitPage.vue";

/**
 * 两个入口：默认是客户台账（验证页），?view=kit 是组件自检页。
 * 没有引入路由库 —— 这一版的目的是验证视觉，不是搭脚手架。
 */
const view = computed(() => new URLSearchParams(window.location.search).get("view"));
</script>

<template>
  <!-- Tooltip 需要一个 Provider 做延迟与互斥管理，放在最外层只挂一次。 -->
  <TooltipProvider :delay-duration="0" :skip-delay-duration="300">
    <KitPage v-if="view === 'kit'" />
    <CustomersPage v-else />
  </TooltipProvider>
</template>
