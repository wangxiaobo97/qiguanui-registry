<script setup lang="ts">
import Avatar from "@/components/avatar/Avatar.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";

/**
 * 模板页的公共外壳：左侧 240 的导航 + 顶部 64 的工具条。
 *
 * 所有模板共用同一个壳，图才像是同一个产品里截出来的 —— 每页各画一个
 * 侧栏，缩略图排在一起会立刻露馅。
 */
defineProps<{
  /** 当前条目，对应 NAV 里的 name；只影响高亮。 */
  active: string;
  title: string;
  /** 面包屑第一级，默认取当前分组。 */
  crumb?: string;
}>();

type NavEntry = { name: string; label: string; icon: string; badge?: number };
type NavGroup = { label: string; items: NavEntry[] };

const NAV: NavGroup[] = [
  {
    label: "概览",
    items: [
      { name: "workbench", label: "工作台", icon: "QiMenu" },
      { name: "dashboard", label: "概览看板", icon: "QiChartColumn" },
      { name: "analytics", label: "分析", icon: "QiAlignLeft" },
    ],
  },
  {
    label: "客户",
    items: [
      { name: "customers", label: "客户台账", icon: "QiCircleUser" },
      { name: "opportunity", label: "商机详情", icon: "QiTagVert" },
    ],
  },
  {
    label: "风控",
    items: [
      { name: "rules", label: "规则台账", icon: "QiFilterFunnel" },
      { name: "strategies", label: "策略台账", icon: "QiMedal" },
      { name: "events", label: "风险事件", icon: "QiWarningAlert" },
    ],
  },
  {
    label: "协作",
    items: [
      { name: "inbox", label: "通知中心", icon: "QiBell", badge: 6 },
      { name: "agents", label: "多智能体", icon: "QiCharCheck" },
    ],
  },
  {
    label: "其他",
    items: [
      { name: "market", label: "模板市场", icon: "QiArchive" },
      { name: "icons", label: "图标库", icon: "QiImages" },
      { name: "settings", label: "设置", icon: "QiPencil" },
      { name: "kit", label: "模块演示", icon: "QiRectangleKeyboard" },
      { name: "mobile", label: "移动端", icon: "QiAlignLeft" },
    ],
  },
];

/** 台账页留在根路径（原有的入口），其余都带查询参数。 */
function href(name: string) {
  return name === "customers" ? "/" : `/?view=tpl&t=${name}`;
}

const GROUP_OF = Object.fromEntries(
  NAV.flatMap((group) => group.items.map((item) => [item.name, group.label])),
);

/**
 * lg 以下没有侧栏，改成底部 5 格导航。
 *
 * 只放 5 条：移动端底栏超过 5 格，手指就点不准了。没进底栏的页面（分析、
 * 策略、模板市场、图标库）从「工作台」的宫格入口进，不占底栏位置。
 */
const BOTTOM = [
  { name: "workbench", label: "工作台", icon: "QiMenu" },
  { name: "customers", label: "客户", icon: "QiCircleUser" },
  { name: "rules", label: "风控", icon: "QiFilterFunnel" },
  { name: "inbox", label: "通知", icon: "QiBell" },
  { name: "settings", label: "我的", icon: "QiLock" },
];
</script>

<template>
  <div class="flex min-h-screen bg-background-page">
    <aside
      class="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-separator-border bg-background-primary-default lg:flex"
    >
      <a href="/" class="flex h-16 shrink-0 items-center gap-2.5 px-4">
        <span class="flex size-7 items-center justify-center rounded-lg bg-accent-500 text-body-semibold text-text-white"
          >奇</span
        >
        <span class="flex min-w-0 flex-col">
          <span class="truncate text-body-medium text-text-primary">奇观风控</span>
          <span class="text-caption-1-regular text-text-tertiary">运营控制台</span>
        </span>
      </a>

      <nav class="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 pb-4">
        <div v-for="group in NAV" :key="group.label" class="flex flex-col gap-0.5">
          <p class="px-2 pb-1 pt-4 text-caption-1-medium text-text-tertiary">{{ group.label }}</p>
          <a
            v-for="item in group.items"
            :key="item.name"
            :href="href(item.name)"
            :aria-current="item.name === active ? 'page' : undefined"
            :class="
              cx(
                'relative flex h-8 items-center gap-2 rounded-lg px-2 text-body-2-regular transition-colors duration-150',
                item.name === active
                  ? 'bg-background-secondary-default font-medium text-text-primary'
                  : 'text-text-secondary hover:bg-background-secondary-default hover:text-text-primary',
              )
            "
          >
            <span
              v-if="item.name === active"
              class="absolute left-0 h-3.5 w-[3px] rounded-r-full bg-accent-500"
            />
            <QiIcon
              :name="item.icon"
              :cls="cx('size-4 shrink-0', item.name === active ? 'text-accent-600' : 'text-foreground-icon-secondary')"
            />
            <span class="truncate">{{ item.label }}</span>
            <span
              v-if="item.badge"
              class="ms-auto rounded-sm bg-status-rose-background px-1 py-px text-caption-1-semibold text-status-rose-text"
              >{{ item.badge }}</span
            >
          </a>
        </div>
      </nav>

      <div class="flex shrink-0 items-center gap-2 border-t border-separator-border px-3 py-3">
        <Avatar size="md" color="blue" initials="王" />
        <span class="flex min-w-0 flex-col">
          <span class="truncate text-body-2-medium text-text-primary">王小雨</span>
          <span class="truncate text-caption-1-regular text-text-tertiary">风控运营</span>
        </span>
        <a
          href="/?view=tpl&t=settings"
          aria-label="设置"
          class="ms-auto flex size-8 items-center justify-center rounded-lg text-foreground-icon-secondary transition-colors hover:bg-background-secondary-default"
        >
          <QiIcon name="QiPencil" cls="size-4" />
        </a>
      </div>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <header
        class="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-separator-border bg-background-primary-default px-4 lg:px-6"
      >
        <!-- 侧栏收起后，顶栏要自己带品牌标，否则小屏上没有「我在哪个产品里」 -->
        <a href="/" aria-label="奇观风控" class="flex shrink-0 items-center gap-2 lg:hidden">
          <span class="flex size-7 items-center justify-center rounded-lg bg-accent-500 text-body-semibold text-text-white"
            >奇</span
          >
        </a>

        <div class="flex min-w-0 items-center gap-1.5">
          <span class="hidden text-body-2-regular text-text-tertiary sm:inline">{{ crumb ?? GROUP_OF[active] }}</span>
          <QiIcon name="QiChevronRight" cls="hidden size-3.5 shrink-0 text-text-tertiary sm:block" />
          <span class="truncate text-body-2-medium text-text-primary">{{ title }}</span>
        </div>

        <div class="ms-auto flex items-center gap-2">
          <label
            class="hidden h-9 w-56 items-center gap-2 rounded-full border border-border-button-default bg-background-primary-default px-3 shadow-xs transition-colors duration-200 focus-within:border-border-button-active md:flex"
          >
            <QiIcon name="QiSearch" cls="size-4 shrink-0 text-text-tertiary" />
            <input
              placeholder="搜索客户、商机或事件"
              aria-label="全局搜索"
              class="min-w-0 flex-1 bg-transparent text-body-2-regular text-text-primary outline-none placeholder:text-text-tertiary"
            />
            <kbd class="shrink-0 font-mono text-[11px] leading-4 text-text-tertiary">⌘K</kbd>
          </label>

          <a
            href="/?view=tpl&t=inbox"
            aria-label="通知"
            class="relative flex size-8 items-center justify-center rounded-lg text-foreground-icon-secondary transition-colors hover:bg-background-secondary-default"
          >
            <QiIcon name="QiBell" cls="size-4" />
            <span class="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-status-rose-text" />
          </a>

          <a
            href="/?view=tpl&t=settings"
            aria-label="设置"
            class="hidden size-8 items-center justify-center rounded-lg text-foreground-icon-secondary transition-colors hover:bg-background-secondary-default sm:flex"
          >
            <QiIcon name="QiLock" cls="size-4" />
          </a>

          <span class="mx-1 hidden h-5 w-px bg-separator-border sm:block" />
          <Avatar size="md" color="blue" initials="王" />
        </div>
      </header>

      <main class="min-w-0 flex-1 p-4 pb-20 lg:p-6">
        <div class="mx-auto flex w-full max-w-[1200px] flex-col gap-5">
          <slot />
        </div>
      </main>
    </div>

    <nav
      class="fixed inset-x-0 bottom-0 z-40 flex h-16 items-stretch border-t border-separator-border bg-background-primary-default pb-[env(safe-area-inset-bottom)] lg:hidden"
      aria-label="主导航"
    >
      <a
        v-for="item in BOTTOM"
        :key="item.name"
        :href="href(item.name)"
        :aria-current="item.name === active ? 'page' : undefined"
        :class="
          cx(
            'flex flex-1 flex-col items-center justify-center gap-0.5 transition-colors',
            item.name === active ? 'text-accent-600' : 'text-text-tertiary',
          )
        "
      >
        <QiIcon :name="item.icon" cls="size-5" />
        <span class="text-[10px] leading-3" :class="item.name === active ? 'font-medium' : ''">{{ item.label }}</span>
      </a>
    </nav>
  </div>
</template>
