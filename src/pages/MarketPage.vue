<script setup lang="ts">
/** public 资源在子路径部署时也要能取到。 */
const BASE = import.meta.env.BASE_URL;

import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import Chip from "@/components/chip/Chip.vue";
import Input from "@/components/input/Input.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";

/**
 * 模板市场：把仓库里已有的页面当商品陈列。
 *
 * 卡片里的缩略图都是真实页面截的（scripts/make-templates.py），不是占位图 ——
 * 市场页最容易犯的错就是摆一排灰色矩形，点进去发现没有那个页面。
 */
type Item = {
  slug: string;
  title: string;
  desc: string;
  category: "台账" | "看板" | "详情" | "协作" | "工具";
  tags: string[];
};

const ITEMS: Item[] = [
  { slug: "integrations", title: "集成市场", desc: "消息/SSO/业财/数仓连接器网格，支持启停开关与 Webhook 测试抽屉。", category: "工具", tags: ["Switch", "Drawer", "Webhook"] },
  { slug: "billing", title: "计费与订阅", desc: "月/年付方案对比、配额进度条、对公支付设置与电子发票台账。", category: "工具", tags: ["Segmented", "Progress", "Table"] },
  { slug: "customers", title: "客户台账", desc: "KPI 卡 + 筛选条 + 可分页表格，最常用的列表形态。", category: "台账", tags: ["Table", "筛选", "分页"] },
  { slug: "rules", title: "规则台账", desc: "带启用开关与批量操作的规则列表。", category: "台账", tags: ["Switch", "批量", "Drawer"] },
  { slug: "strategies", title: "策略台账", desc: "策略清单配风险等级分布与灰度进度。", category: "台账", tags: ["Table", "Donut", "Progress"] },
  { slug: "events", title: "风险事件", desc: "事件台账加右侧处置抽屉，状态可直接流转。", category: "台账", tags: ["Tabs", "Drawer", "Radio"] },
  { slug: "workbench", title: "工作台", desc: "待办、我的商机与风险事件拼成的首页。", category: "看板", tags: ["KPI", "待办", "趋势"] },
  { slug: "dashboard", title: "概览看板", desc: "四个指标、趋势图、分布图与待办表。", category: "看板", tags: ["KPI", "图表", "Table"] },
  { slug: "analytics", title: "分析页", desc: "趋势、漏斗、构成与本期上期对比。", category: "看板", tags: ["图表", "漏斗", "对比"] },
  { slug: "opportunity", title: "商机详情", desc: "状态头卡 + 阶段进度 + 描述卡与跟进记录。", category: "详情", tags: ["阶段条", "Tabs", "时间线"] },
  { slug: "inbox", title: "通知中心", desc: "左列表右详情，未读圆点与系统建议。", category: "协作", tags: ["列表", "详情", "Chip"] },
  { slug: "agents", title: "多智能体", desc: "多角色会话、工具调用记录与上下文。", category: "协作", tags: ["会话", "工具调用", "上下文"] },
  { slug: "settings", title: "设置页", desc: "分组设置项、开关与吸底保存条。", category: "工具", tags: ["Switch", "Radio", "表单"] },
  { slug: "icons", title: "图标库", desc: "图标检索与一键复制调用代码。", category: "工具", tags: ["搜索", "复制", "网格"] },
  { slug: "kit", title: "模块演示", desc: "全部组件按分组排开的自检页。", category: "工具", tags: ["自检", "全组件"] },
];

const CATEGORIES = ["全部", "台账", "看板", "详情", "协作", "工具"] as const;
const category = ref<string>("全部");
const keyword = ref("");

const shown = computed(() => {
  const kw = keyword.value.trim();
  return ITEMS.filter((item) => {
    const hitCategory = category.value === "全部" || item.category === category.value;
    const hitKw = !kw || item.title.includes(kw) || item.desc.includes(kw) || item.tags.some((tag) => tag.includes(kw));
    return hitCategory && hitKw;
  });
});

function href(slug: string) {
  return slug === "kit" ? "?view=kit" : `?view=tpl&t=${slug}`;
}
</script>

<template>
  <AppShell active="market" title="模板市场" crumb="其他">
    <header class="flex flex-wrap items-end justify-between gap-3">
      <div class="flex flex-col gap-1">
        <h1 class="text-title-1-semibold text-text-primary">模板市场</h1>
        <p class="text-body-2-regular text-text-secondary">{{ ITEMS.length }} 个可直接使用的页面，点开就是真实页面。</p>
      </div>
      <Input v-model="keyword" placeholder="搜索模板或组件" leading-icon="QiSearch" class="w-[260px]" />
    </header>

    <div class="flex flex-wrap items-center gap-1">
      <button
        v-for="item in CATEGORIES"
        :key="item"
        type="button"
        :class="
          cx(
            'h-8 rounded-lg px-3 text-caption-1-medium transition-colors',
            category === item
              ? 'bg-background-primary-default text-text-primary shadow-xs'
              : 'text-text-tertiary hover:text-text-primary',
          )
        "
        @click="category = item"
      >
        {{ item }}
        <span class="ms-1 text-text-tertiary">{{
          item === "全部" ? ITEMS.length : ITEMS.filter((one) => one.category === item).length
        }}</span>
      </button>
    </div>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <a
        v-for="item in shown"
        :key="item.slug"
        :href="href(item.slug)"
        class="group flex flex-col overflow-hidden rounded-2xl border border-border-card bg-background-primary-default transition-colors hover:border-border-button-hover"
      >
        <div class="aspect-[16/10] overflow-hidden border-b border-border-button-default bg-background-secondary-default">
          <img
            :src="`${BASE}previews/tpl-${item.slug}.webp`"
            :alt="item.title"
            loading="lazy"
            class="size-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </div>

        <div class="flex flex-1 flex-col gap-2 p-4">
          <div class="flex items-center gap-1.5">
            <p class="text-body-medium text-text-primary">{{ item.title }}</p>
            <QiIcon
              name="QiArrowRight"
              cls="size-3.5 text-text-tertiary opacity-0 transition-opacity group-hover:opacity-100"
            />
            <Chip color="neutral" variant="caption" class="ms-auto">{{ item.category }}</Chip>
          </div>
          <p class="line-clamp-2 text-body-2-regular text-text-secondary">{{ item.desc }}</p>
          <div class="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
            <span
              v-for="tag in item.tags"
              :key="tag"
              class="rounded-md bg-background-tertiary-default px-1.5 py-0.5 text-caption-1-regular text-text-tertiary"
            >
              {{ tag }}
            </span>
          </div>
        </div>
      </a>
    </div>

    <p v-if="shown.length === 0" class="py-16 text-center text-body-2-regular text-text-tertiary">
      没有匹配的模板，换个关键词试试。
    </p>

    <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-card bg-background-primary-default p-4">
      <div class="flex flex-col gap-0.5">
        <span class="text-body-medium text-text-primary">需要列表之外的形态？</span>
        <span class="text-caption-1-regular text-text-tertiary">新建、编辑与空状态页还没做，按组件页组合即可。</span>
      </div>
      <a
        href="?view=docs&p=templates"
        class="inline-flex h-9 cursor-pointer items-center justify-center gap-1 rounded-2lg border border-border-button-default bg-background-primary-default px-2 text-body-medium text-text-primary shadow-xs transition-colors hover:border-border-button-hover hover:bg-background-primary-hover"
      >
        <span class="px-1">看选型表</span>
        <QiIcon name="QiArrowRight" cls="size-4" />
      </a>
    </div>
  </AppShell>
</template>
