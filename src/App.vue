<script setup lang="ts">
import type { Component } from "vue";
import { TooltipProvider } from "reka-ui";
import CustomersPage from "@/pages/CustomersPage.vue";
import KitPage from "@/pages/KitPage.vue";
import WorkbenchPage from "@/pages/WorkbenchPage.vue";
import DashboardPage from "@/pages/DashboardPage.vue";
import OpportunityPage from "@/pages/OpportunityPage.vue";
import RulesPage from "@/pages/RulesPage.vue";
import StrategiesPage from "@/pages/StrategiesPage.vue";
import EventsPage from "@/pages/EventsPage.vue";
import AnalyticsPage from "@/pages/AnalyticsPage.vue";
import InboxPage from "@/pages/InboxPage.vue";
import SettingsPage from "@/pages/SettingsPage.vue";
import AgentsPage from "@/pages/AgentsPage.vue";
import MarketPage from "@/pages/MarketPage.vue";
import IconsPage from "@/pages/IconsPage.vue";
import RuleFormPage from "@/pages/RuleFormPage.vue";
import EmptyPage from "@/pages/EmptyPage.vue";
import ErrorPage from "@/pages/ErrorPage.vue";
import MobilePage from "@/pages/MobilePage.vue";
import DocsView from "@/docs/DocsView.vue";
import Toaster from "@/components/toast/Toaster.vue";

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
  workbench: WorkbenchPage,
  dashboard: DashboardPage,
  analytics: AnalyticsPage,
  customers: CustomersPage,
  opportunity: OpportunityPage,
  rules: RulesPage,
  strategies: StrategiesPage,
  events: EventsPage,
  inbox: InboxPage,
  agents: AgentsPage,
  market: MarketPage,
  icons: IconsPage,
  settings: SettingsPage,
  form: RuleFormPage,
  empty: EmptyPage,
  error: ErrorPage,
  mobile: MobilePage,
};

const template = TEMPLATES[params.get("t") ?? "workbench"] ?? WorkbenchPage;
</script>

<template>
  <!-- Tooltip 需要一个 Provider 做延迟与互斥管理，放在最外层只挂一次。 -->
  <TooltipProvider :delay-duration="0" :skip-delay-duration="300">
    <DocsView v-if="view === 'docs'" :slug="slug" />
    <KitPage v-else-if="view === 'kit'" />
    <component :is="template" v-else-if="view === 'tpl'" />
    <CustomersPage v-else />

    <!-- 应用根部挂一次即可：多个 Toaster 同时存在时只有第一个画东西。 -->
    <Toaster position="bottom-end" />
  </TooltipProvider>
</template>
