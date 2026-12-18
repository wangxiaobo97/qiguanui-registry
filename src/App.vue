<script setup lang="ts">
import { computed, defineAsyncComponent } from "vue";
import type { Component } from "vue";
import { TooltipProvider } from "reka-ui";
import Toaster from "@/components/toast/Toaster.vue";
import ConfirmDialog from "@/components/popconfirm/ConfirmDialog.vue";
import { currentSearch, registerPrefetchers } from "@/lib/router";

/** 文档站与模板页均按需异步加载，打开模板页不再同步拉取文档站代码。 */
const DocsView = defineAsyncComponent(() => import("@/docs/DocsView.vue"));

const TEMPLATE_LOADERS: Record<string, () => Promise<Component>> = {
  workbench: () => import("@/pages/WorkbenchPage.vue"),
  dashboard: () => import("@/pages/DashboardPage.vue"),
  analytics: () => import("@/pages/AnalyticsPage.vue"),
  customers: () => import("@/pages/CustomersPage.vue"),
  pipeline: () => import("@/pages/OpportunityKanbanPage.vue"),
  opportunity: () => import("@/pages/OpportunityPage.vue"),
  contract: () => import("@/pages/ContractDetailPage.vue"),
  finance: () => import("@/pages/FinanceLedgerPage.vue"),
  "order-form": () => import("@/pages/OrderFormPage.vue"),
  rules: () => import("@/pages/RulesPage.vue"),
  strategies: () => import("@/pages/StrategiesPage.vue"),
  events: () => import("@/pages/EventsPage.vue"),
  inbox: () => import("@/pages/InboxPage.vue"),
  approvals: () => import("@/pages/ApprovalCenterPage.vue"),
  "ai-chat": () => import("@/pages/AiChatPage.vue"),
  tickets: () => import("@/pages/TicketsPage.vue"),
  schedule: () => import("@/pages/SchedulePage.vue"),
  agents: () => import("@/pages/AgentsPage.vue"),
  org: () => import("@/pages/OrgPermissionsPage.vue"),
  audit: () => import("@/pages/AuditLogsPage.vue"),
  "import-wizard": () => import("@/pages/ImportWizardPage.vue"),
  dictionary: () => import("@/pages/DictionaryPage.vue"),
  integrations: () => import("@/pages/IntegrationsPage.vue"),
  billing: () => import("@/pages/BillingPage.vue"),
  market: () => import("@/pages/MarketPage.vue"),
  icons: () => import("@/pages/IconsPage.vue"),
  settings: () => import("@/pages/SettingsPage.vue"),
  kit: () => import("@/pages/KitPage.vue"),
  form: () => import("@/pages/RuleFormPage.vue"),
  empty: () => import("@/pages/EmptyPage.vue"),
  error: () => import("@/pages/ErrorPage.vue"),
  mobile: () => import("@/pages/MobilePage.vue"),
  login: () => import("@/pages/LoginPage.vue"),
};

registerPrefetchers(TEMPLATE_LOADERS);

const TEMPLATES: Record<string, Component> = Object.fromEntries(
  Object.entries(TEMPLATE_LOADERS).map(([key, loader]) => [key, defineAsyncComponent(loader)]),
);

const KitPage = TEMPLATES.kit;

/**
 * 四个入口，都用查询参数区分（响应式同步 popstate / pushState）：
 *   ?view=docs&p=button        组件文档站（不带 p 时落在「开始使用」）
 *   ?view=tpl&t=workbench      模板页（不带 t 时落在工作台）
 *   ?view=kit                  组件自检页
 *   不带参数                   同样落在组件文档站
 */
const params = computed(() => new URLSearchParams(currentSearch.value));
const view = computed(() => params.value.get("view") ?? "docs");
const slug = computed(() => params.value.get("p") ?? "getting-started");
const template = computed(() => TEMPLATES[params.value.get("t") ?? "workbench"] ?? TEMPLATES.workbench);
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
    <ConfirmDialog />
  </TooltipProvider>
</template>
