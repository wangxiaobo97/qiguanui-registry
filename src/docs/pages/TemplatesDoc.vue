<script setup lang="ts">
import GuidePage from "../GuidePage.vue";
import DocSection from "../DocSection.vue";
import QiIcon from "@/components/icon/QiIcon.vue";

/**
 * 模板页。
 *
 * 每张卡点开就是那个页面本身，缩略图由 scripts/make-templates.py 截的真实页面。
 * 这里不摆「即将上线」的空卡 —— 列表里出现点不开的条目，比少几条更糟。
 */
const TEMPLATES = [
  { slug: "customers", title: "客户台账", desc: "KPI 卡 + 筛选条 + 可分页台账。", href: "/" },
  { slug: "opportunity", title: "商机详情", desc: "状态头卡 + 阶段进度 + 描述卡。", href: "/?view=tpl&t=opportunity" },
  { slug: "dashboard", title: "概览看板", desc: "KPI 卡 + 图表 + 待办表格。", href: "/?view=tpl&t=dashboard" },
  { slug: "workbench", title: "工作台", desc: "带 KPI 与待办的工作台首页。", href: "/?view=tpl&t=workbench" },
  { slug: "rules", title: "规则台账", desc: "规则列表、启用开关与批量操作。", href: "/?view=tpl&t=rules" },
  { slug: "strategies", title: "策略台账", desc: "策略清单与风险等级分布。", href: "/?view=tpl&t=strategies" },
  { slug: "events", title: "风险事件", desc: "事件台账与处置状态追踪。", href: "/?view=tpl&t=events" },
  { slug: "analytics", title: "分析页", desc: "多图表组合的分析视图。", href: "/?view=tpl&t=analytics" },
  { slug: "inbox", title: "通知中心", desc: "左侧通知列表 + 右侧详情。", href: "/?view=tpl&t=inbox" },
  { slug: "settings", title: "设置页", desc: "分组设置项与开关。", href: "/?view=tpl&t=settings" },
  { slug: "agents", title: "多智能体", desc: "多智能体协作对话。", href: "/?view=tpl&t=agents" },
  { slug: "market", title: "模板市场", desc: "卡片网格的模板市场。", href: "/?view=tpl&t=market" },
  { slug: "kit", title: "模块演示", desc: "区块与表单组件的组合演示。", href: "/?view=kit" },
  { slug: "icons", title: "图标库", desc: "QingIcon 图标检索与复制。", href: "/?view=tpl&t=icons" },
];

const CHOICES = [
  {
    need: "台账 / 列表（多字段、筛选）",
    stack: "AppShell + Panel + Table + Pagination",
    ready: "客户台账、规则台账",
  },
  {
    need: "概览 / 看板（指标 + 图表）",
    stack: "StatCard + ChartArea / ChartBars / ChartDonut",
    ready: "概览看板、分析页",
  },
  {
    need: "查看单条（状态 + 详情）",
    stack: "状态头卡 + 阶段条 + Tabs + 描述卡",
    ready: "商机详情",
  },
  {
    need: "处置 / 编辑单条",
    stack: "Drawer + Radio / Textarea + 底部按钮",
    ready: "风险事件、规则台账",
  },
  {
    need: "列表 + 详情双栏",
    stack: "两栏网格 + 列表 + 详情卡",
    ready: "通知中心",
  },
  {
    need: "分组设置 / 表单",
    stack: "左侧分组 + Switch / Input / Radio",
    ready: "设置页",
  },
  {
    need: "新建整页表单",
    stack: "FormSection + Input 系列 + 吸底保存条",
    ready: "还没有，按组件页拼",
  },
];

const MISSING = [
  { title: "新建 / 编辑整页", desc: "目前只有抽屉形态；整页表单需要 FormSection 与吸底保存条。" },
  { title: "空状态与错误页", desc: "空列表、403、404、网络失败四种，尚未做。" },
  { title: "移动端布局", desc: "侧栏在 lg 以下隐藏，但没有底部导航与单列适配。" },
];
</script>

<template>
  <GuidePage crumb="基础规范" title="模板" description="仓库里在用的页面，预览可直接操作。">
    <div class="grid grid-cols-1 gap-4 pt-6 sm:grid-cols-2 xl:grid-cols-3">
      <a
        v-for="item in TEMPLATES"
        :key="item.slug"
        :href="item.href"
        target="_blank"
        rel="noreferrer"
        class="group flex flex-col overflow-hidden rounded-2xl border border-border-button-default transition-colors duration-150 hover:border-border-button-hover"
      >
        <div class="aspect-[16/10] overflow-hidden border-b border-border-button-default bg-background-secondary-default">
          <img
            :src="`/previews/tpl-${item.slug}.webp`"
            :alt="item.title"
            loading="lazy"
            class="size-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </div>
        <div class="flex flex-col gap-1 p-4">
          <div class="flex items-center gap-1.5">
            <p class="text-body-medium text-text-primary">{{ item.title }}</p>
            <QiIcon
              name="QiArrowRight"
              cls="size-3.5 text-text-tertiary opacity-0 transition-opacity group-hover:opacity-100"
            />
            <span class="ms-auto text-caption-1-regular text-text-tertiary">{{ item.slug }}</span>
          </div>
          <p class="text-body-2-regular text-text-secondary">{{ item.desc }}</p>
        </div>
      </a>
    </div>

    <DocSection title="怎么选">
      <div class="overflow-hidden rounded-2xl border border-border-button-default">
        <table class="w-full border-collapse text-left">
          <thead>
            <tr class="border-b border-separator-border">
              <th class="px-4 py-2.5 text-caption-1-medium font-normal text-text-tertiary">需求形态</th>
              <th class="px-4 py-2.5 text-caption-1-medium font-normal text-text-tertiary">用哪一套</th>
              <th class="px-4 py-2.5 text-caption-1-medium font-normal text-text-tertiary">现成模板</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in CHOICES" :key="row.need" class="border-b border-separator-border last:border-b-0">
              <td class="px-4 py-2.5 align-top text-body-2-medium text-text-primary">{{ row.need }}</td>
              <td class="px-4 py-2.5 align-top text-body-2-regular text-text-secondary">{{ row.stack }}</td>
              <td class="px-4 py-2.5 align-top text-body-2-regular whitespace-nowrap text-text-tertiary">{{ row.ready }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </DocSection>

    <DocSection title="还没做的" description="列清楚比留着空白更有用">
      <ul class="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <li
          v-for="item in MISSING"
          :key="item.title"
          class="flex flex-col gap-1 rounded-2xl border border-dashed border-border-button-default p-4"
        >
          <span class="text-body-2-medium text-text-primary">{{ item.title }}</span>
          <span class="text-caption-1-regular text-text-secondary">{{ item.desc }}</span>
        </li>
      </ul>
    </DocSection>
  </GuidePage>
</template>
