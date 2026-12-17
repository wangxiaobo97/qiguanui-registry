<script setup lang="ts">
import { defineAsyncComponent } from "vue";
import type { Component } from "vue";
import { TooltipProvider } from "reka-ui";
import DocsView from "@/docs/DocsView.vue";
import Toaster from "@/components/toast/Toaster.vue";

/** 组件自检页同样是「点开才需要」，跟模板页一起按需加载。 */
const KitPage = defineAsyncComponent(() => import("@/pages/KitPage.vue"));

/**
 * 四个入口，都用查询参数区分（不引路由库）：
 *   ?view=docs&p=button        组件文档站（不带 p 时落在「开始使用」）
 *   ?view=tpl&t=workbench      模板页（不带 t 时落在工作台）
 *   ?view=kit                  组件自检页
 *   不带参数                   同样落在组件文档站 —— 这个站点的对外入口就是文档，
 *                              分享链接打开不该先看到一张 CRM 台账截图。
 *                              台账那页仍在 ?view=tpl&t=customers。
 */
const params = new URLSearchParams(window.location.search);
const view = params.get("view") ?? "docs";
const slug = params.get("p") ?? "getting-started";

/** 模板名 → 组件。键与文档站「模板」页、侧栏导航里的 name 一致。 */
const TEMPLATES: Record<string, Component> = {
  workbench: defineAsyncComponent(() => import("@/pages/WorkbenchPage.vue")),
  dashboard: defineAsyncComponent(() => import("@/pages/DashboardPage.vue")),
  analytics: defineAsyncComponent(() => import("@/pages/AnalyticsPage.vue")),
  customers: defineAsyncComponent(() => import("@/pages/CustomersPage.vue")),
  pipeline: defineAsyncComponent(() => import("@/pages/OpportunityKanbanPage.vue")),
  opportunity: defineAsyncComponent(() => import("@/pages/OpportunityPage.vue")),
  contract: defineAsyncComponent(() => import("@/pages/ContractDetailPage.vue")),
  finance: defineAsyncComponent(() => import("@/pages/FinanceLedgerPage.vue")),
  "order-form": defineAsyncComponent(() => import("@/pages/OrderFormPage.vue")),
  rules: defineAsyncComponent(() => import("@/pages/RulesPage.vue")),
  strategies: defineAsyncComponent(() => import("@/pages/StrategiesPage.vue")),
  events: defineAsyncComponent(() => import("@/pages/EventsPage.vue")),
  inbox: defineAsyncComponent(() => import("@/pages/InboxPage.vue")),
  approvals: defineAsyncComponent(() => import("@/pages/ApprovalCenterPage.vue")),
  agents: defineAsyncComponent(() => import("@/pages/AgentsPage.vue")),
  org: defineAsyncComponent(() => import("@/pages/OrgPermissionsPage.vue")),
  audit: defineAsyncComponent(() => import("@/pages/AuditLogsPage.vue")),
  market: defineAsyncComponent(() => import("@/pages/MarketPage.vue")),
  icons: defineAsyncComponent(() => import("@/pages/IconsPage.vue")),
  settings: defineAsyncComponent(() => import("@/pages/SettingsPage.vue")),
  kit: KitPage,
  form: defineAsyncComponent(() => import("@/pages/RuleFormPage.vue")),
  empty: defineAsyncComponent(() => import("@/pages/EmptyPage.vue")),
  error: defineAsyncComponent(() => import("@/pages/ErrorPage.vue")),
  mobile: defineAsyncComponent(() => import("@/pages/MobilePage.vue")),
  login: defineAsyncComponent(() => import("@/pages/LoginPage.vue")),
};

const template = TEMPLATES[params.get("t") ?? "workbench"] ?? TEMPLATES.workbench;
</script>

<template>
  <!-- Tooltip 需要一个 Provider 做延迟与互斥管理，放在最外层只挂一次。 -->
  <TooltipProvider :delay-duration="0" :skip-delay-duration="300">
    <DocsView v-if="view === 'docs'" :slug="slug" />
    <KitPage v-else-if="view === 'kit'" />
    <component :is="template" v-else-if="view === 'tpl'" />
    <component :is="TEMPLATES.customers" v-else />

    <!-- 应用根部挂一次即可：多个 Toaster 同时存在时只有第一个画东西。 -->
    <Toaster position="bottom-end" />
  </TooltipProvider>
</template>
