<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import Avatar from "@/components/avatar/Avatar.vue";
import Breadcrumb from "@/components/breadcrumb/Breadcrumb.vue";
import BreadcrumbItem from "@/components/breadcrumb/BreadcrumbItem.vue";
import Kbd from "@/components/kbd/Kbd.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import type { NavEntry, NavGroup, ShellBrand, ShellUser } from "./types";

/**
 * 应用外壳：左侧 240 的产品导航（可收到 64）+ 顶部 64 的工具条 + 1024 以下的底部标签栏。
 *
 * 三处导航读同一份 `nav`。这不是为了省代码，而是因为「侧栏有条目、底栏没有」
 * 这种不一致，在小屏上就是死路 —— 用户看得到入口，点不进去。
 *
 * 底栏只放 5 格：再多手指就点不准。没进底栏的条目要么从页面内的宫格入口进，
 * 要么干脆不进底栏，`bottom` 由使用方显式给。
 */
const props = withDefaults(
  defineProps<{
    /** 侧栏分组。整个产品的信息架构就是这一个数组。 */
    nav: NavGroup[];
    /** 底部标签栏，最多 5 条；不传则小屏没有底栏。 */
    bottom?: NavEntry[];
    /** 当前条目，对应 NavEntry.name；只影响高亮。 */
    active?: string;
    /** 顶栏标题，也用于移动端。 */
    title: string;
    /** 面包屑第一级；不传时取 active 所在分组的 label。 */
    crumb?: string;
    brand?: ShellBrand;
    user?: ShellUser;
    /** 顶栏是否显示全局搜索框（md 以下自动隐藏）。 */
    search?: boolean;
    searchPlaceholder?: string;
    /** 通知未读数，大于 0 时在铃铛上点一个红点。 */
    notifications?: number;
    /** 导航链接的生成规则；NavEntry.href 优先。 */
    href?: (name: string) => string;
    /**
     * 外层已经给定高度时用（文档示例、预览框、iframe 内嵌）。
     * 打开后不再撑满视口，侧栏跟着容器高度走。
     */
    contained?: boolean;
    /**
     * 侧栏是否可收起（240 → 64，只留图标）。
     * 默认关：收起状态归使用方所有，不给开关就不该出现一个没人维护的按钮。
     * 按钮落在侧栏底部、用户块右侧；`#sidebar-actions` 排在它左边，用来放外观开关之类。
     */
    collapsible?: boolean;
    /** 是否已收起，配合 `v-model:collapsed`。 */
    collapsed?: boolean;
  }>(),
  {
    bottom: () => [],
    active: "",
    brand: () => ({ mark: "Q", name: "Qiguan UI", sub: "控制台" }),
    search: true,
    searchPlaceholder: "搜索",
    notifications: 0,
    href: (name: string) => (name === "home" ? "./" : `?view=tpl&t=${name}`),
    contained: false,
    collapsible: false,
    collapsed: false,
  },
);

const emit = defineEmits<{
  "update:collapsed": [boolean];
  "open-search": [];
  navigate: [name: string, event: MouseEvent];
  prefetch: [name: string];
}>();

/** 只有可收起时 `collapsed` 才生效，避免误传一个值就把侧栏压窄。 */
const isCollapsed = computed(() => props.collapsible && props.collapsed);

function toggleCollapsed() {
  emit("update:collapsed", !props.collapsed);
}

const GROUP_OF = computed(() =>
  Object.fromEntries(props.nav.flatMap((group) => group.items.map((item) => [item.name, group.label]))),
);

const groupHref = computed(() => {
  const group = props.nav.find((g) => g.items.some((i) => i.name === props.active));
  const first = group?.items[0];
  return first ? linkOf(first) : undefined;
});

const crumbLabel = computed(() => props.crumb ?? GROUP_OF.value[props.active]);

function linkOf(item: NavEntry) {
  return item.href ?? props.href(item.name);
}

const NAV_SCROLL_KEY = "qiguanui.shell.navScrollTop";
const navRef = ref<HTMLElement | null>(null);

function saveNavScroll() {
  if (!navRef.value) return;
  try {
    window.sessionStorage.setItem(NAV_SCROLL_KEY, String(navRef.value.scrollTop));
  } catch {
    /* ignore */
  }
}

onMounted(() => {
  const el = navRef.value;
  if (!el) return;
  try {
    const saved = window.sessionStorage.getItem(NAV_SCROLL_KEY);
    if (saved !== null) {
      el.scrollTop = Number(saved) || 0;
    }
  } catch {
    /* ignore */
  }
  const activeEl = el.querySelector<HTMLElement>('[aria-current="page"]');
  if (activeEl) {
    const navRect = el.getBoundingClientRect();
    const itemRect = activeEl.getBoundingClientRect();
    if (itemRect.top < navRect.top || itemRect.bottom > navRect.bottom) {
      activeEl.scrollIntoView({ block: "nearest" });
    }
  }
});

onBeforeUnmount(saveNavScroll);
</script>

<template>
  <div :class="contained ? 'flex h-full min-h-0 bg-background-page' : 'flex min-h-screen bg-background-page'">
    <aside
      :class="
        cx(
          'sticky top-0 hidden shrink-0 flex-col border-r border-separator-border bg-background-primary-default transition-[width] duration-200 lg:flex',
          contained ? 'h-full min-h-0' : 'h-screen',
          isCollapsed ? 'w-16' : 'w-60',
        )
      "
    >
      <div
        :class="
          cx(
            'flex shrink-0 items-center',
            isCollapsed ? 'flex-col justify-center gap-2 py-3 px-2' : 'h-16 justify-between gap-2 px-4',
          )
        "
      >
        <a :href="brand.href ?? '/'" :class="cx('flex min-w-0 items-center gap-2.5', !isCollapsed && 'flex-1')">
          <slot name="brand" :brand="brand" :collapsed="isCollapsed">
            <span
              class="flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent-500 text-body-semibold text-text-white"
              >{{ brand.mark }}</span
            >
            <span v-if="!isCollapsed" class="flex min-w-0 flex-col">
              <span class="truncate text-body-medium text-text-primary">{{ brand.name }}</span>
              <span v-if="brand.sub" class="truncate text-caption-1-regular text-text-tertiary">{{ brand.sub }}</span>
            </span>
          </slot>
        </a>

        <button
          v-if="collapsible"
          type="button"
          :aria-label="isCollapsed ? '展开侧栏' : '收起侧栏'"
          :aria-expanded="!isCollapsed"
          :title="isCollapsed ? '展开侧栏' : '收起侧栏'"
          :class="
            cx(
              'flex shrink-0 cursor-pointer items-center justify-center rounded-lg text-foreground-icon-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
              isCollapsed ? 'size-6' : 'size-8',
            )
          "
          @click="toggleCollapsed"
        >
          <QiIcon :name="isCollapsed ? 'QiArrowRight' : 'QiArrowLeft'" :cls="isCollapsed ? 'size-3.5' : 'size-4'" />
        </button>
      </div>

      <nav
        ref="navRef"
        :class="cx('flex min-h-0 flex-1 flex-col overflow-y-auto pb-4', isCollapsed ? 'px-2' : 'px-3')"
        aria-label="主导航"
        @scroll.passive="saveNavScroll"
      >
        <div
          v-for="(group, index) in nav"
          :key="group.label"
          :class="
            cx(
              'flex flex-col gap-1',
              isCollapsed && index > 0 && 'mt-2 border-t border-separator-border pt-2',
            )
          "
        >
          <p v-if="!isCollapsed" class="px-3 pb-1 pt-4 text-caption-1-medium text-text-tertiary">{{ group.label }}</p>
          <a
            v-for="item in group.items"
            :key="item.name"
            :href="linkOf(item)"
            :aria-current="item.name === active ? 'page' : undefined"
            :title="isCollapsed ? item.label : undefined"
            :class="
              cx(
                'relative flex h-10 items-center rounded-xl text-body-regular transition-all duration-150',
                isCollapsed ? 'justify-center' : 'gap-2.5 px-3',
                item.name === active
                  ? 'bg-gradient-to-b from-[#2B82FF] to-[#1769FF] text-body-medium text-white ring-1 ring-[#1562EE] shadow-[inset_0_1px_0_rgba(255,255,255,0.32),inset_0_-1px_1px_rgba(0,0,0,0.14),0_2px_6px_-1px_rgba(23,105,255,0.35)]'
                  : 'text-text-secondary hover:bg-[#E8EBF0] hover:text-text-primary dark:hover:bg-white/10',
              )
            "
            @click="(e) => { saveNavScroll(); emit('navigate', item.name, e); }"
            @mouseenter="emit('prefetch', item.name)"
            @focus="emit('prefetch', item.name)"
          >
            <QiIcon
              :name="item.icon"
              :cls="
                cx('size-[18px] shrink-0', item.name === active ? 'text-white' : 'text-foreground-icon-secondary')
              "
            />
            <template v-if="!isCollapsed">
              <span class="truncate">{{ item.label }}</span>
              <span v-if="item.tag || item.badge" class="ms-auto flex shrink-0 items-center gap-1.5">
                <span
                  v-if="item.tag"
                  :class="
                    cx(
                      'rounded-md px-1.5 py-px text-[10px] leading-4 font-semibold tracking-wide uppercase',
                      item.name === active
                        ? 'bg-white/20 text-white'
                        : 'bg-accent-50 text-accent-600 dark:bg-accent-950 dark:text-accent-400',
                    )
                  "
                >
                  {{ item.tag }}
                </span>
                <span
                  v-if="item.badge"
                  :class="
                    cx(
                      'inline-flex min-w-5 items-center justify-center rounded-md px-1.5 py-0.5 text-[12px] font-medium leading-4 tabular-nums',
                      item.name === active
                        ? 'bg-white/20 text-white'
                        : 'bg-background-secondary-default text-text-secondary',
                    )
                  "
                >
                  {{ item.badge }}
                </span>
              </span>
            </template>
            <!-- 收起后文字没了，未读数退化成一个小红点，否则这个信息就消失了 -->
            <span
              v-else-if="item.badge"
              class="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-status-rose-text"
            />
          </a>
        </div>
      </nav>

      <!--
        底部条：左半边是使用方的用户块，右半边是工具（`#sidebar-actions` 由使用方
        塞，比如外观开关）+ 收起按钮。

        收起按钮放这儿而不是品牌行：240 宽时品牌行右侧是唯一「空着」的位置，但
        收起到 64 之后，品牌行只剩一个标，按钮挤在标旁边会把标挤歪；底部这行本来
        就是工具区，收起后正好变成一列图标。
      -->
      <div
        v-if="$slots['sidebar-footer'] || $slots['sidebar-actions']"
        :class="
          cx(
            'flex shrink-0 border-t border-separator-border py-3',
            isCollapsed ? 'flex-col items-center gap-2 px-1.5' : 'items-center gap-2 px-3',
          )
        "
      >
        <slot name="sidebar-footer" :user="user" :collapsed="isCollapsed" />

        <div
          v-if="$slots['sidebar-actions']"
          :class="cx(isCollapsed ? 'flex flex-col items-center gap-1.5' : 'ms-auto flex items-center gap-1.5')"
        >
          <slot name="sidebar-actions" :collapsed="isCollapsed" />
        </div>
      </div>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <header
        class="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-separator-border bg-background-primary-default px-4 lg:px-6"
      >
        <!-- 侧栏收起后，顶栏要自己带品牌标，否则小屏上没有「我在哪个产品里」 -->
        <a :href="brand.href ?? '/'" :aria-label="brand.name" class="flex shrink-0 items-center gap-2 lg:hidden">
          <span
            class="flex size-7 items-center justify-center rounded-lg bg-accent-500 text-body-semibold text-text-white"
            >{{ brand.mark }}</span
          >
        </a>

        <Breadcrumb class="min-w-0 flex-1" label="页面路径">
          <BreadcrumbItem v-if="crumbLabel" :href="groupHref" class="hidden sm:flex">{{ crumbLabel }}</BreadcrumbItem>
          <BreadcrumbItem current>{{ title }}</BreadcrumbItem>
        </Breadcrumb>

        <div class="ms-auto flex shrink-0 items-center gap-2">
          <slot name="search">
            <button
              v-if="search"
              type="button"
              aria-label="全局搜索"
              class="hidden h-9 w-64 cursor-pointer items-center gap-2 rounded-full border border-border-button-default bg-background-primary-default px-3 text-left shadow-xs transition-colors duration-200 hover:border-border-button-hover hover:bg-background-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring md:flex"
              @click="emit('open-search')"
            >
              <QiIcon name="QiSearch" cls="size-4 shrink-0 text-text-tertiary" />
              <span class="min-w-0 flex-1 truncate text-body-2-regular text-text-tertiary">{{ searchPlaceholder }}</span>
              <Kbd class="shrink-0 px-1.5">⌘K</Kbd>
            </button>
          </slot>

          <slot name="actions" />

          <button
            v-if="notifications > 0"
            type="button"
            aria-label="通知"
            class="relative flex size-8 cursor-pointer items-center justify-center rounded-lg text-foreground-icon-secondary transition-colors hover:bg-background-secondary-default"
          >
            <QiIcon name="QiBell" cls="size-4" />
            <span class="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-status-rose-text" />
          </button>

          <span v-if="user || $slots['header-user']" class="mx-1 hidden h-5 w-px bg-separator-border sm:block" />
          <slot name="header-user" :user="user">
            <div v-if="user" class="flex items-center gap-2">
              <Avatar size="md" color="blue" :initials="user.initials ?? user.name.slice(0, 1)" />
              <span class="hidden min-w-0 flex-col sm:flex">
                <span class="truncate text-body-2-medium leading-4 text-text-primary">{{ user.name }}</span>
                <span v-if="user.role" class="truncate text-caption-1-regular leading-4 text-text-tertiary">{{ user.role }}</span>
              </span>
            </div>
          </slot>
        </div>
      </header>

      <main class="min-w-0 flex-1 p-4 pb-20 lg:p-6">
        <!--
          上限给到 1600 而不是 1200：1440 的屏幕上收起侧栏后可用宽 1376，
          1200 的帽子会让腾出来的 176 全变成两侧空白 —— 收起就白收了。
          1600 在 1440 及以下完全不触发，只有超宽屏才用来挡一挡行长。
        -->
        <div class="mx-auto flex w-full max-w-[1600px] flex-col gap-5">
          <slot />
        </div>
      </main>
    </div>

    <nav
      v-if="bottom.length"
      class="fixed inset-x-0 bottom-0 z-40 flex h-16 items-stretch border-t border-separator-border bg-background-primary-default pb-[env(safe-area-inset-bottom)] lg:hidden"
      aria-label="主导航"
    >
      <a
        v-for="item in bottom"
        :key="item.name"
        :href="linkOf(item)"
        :aria-current="item.name === active ? 'page' : undefined"
        :class="
          cx(
            'flex flex-1 flex-col items-center justify-center gap-0.5 transition-colors',
            item.name === active ? 'text-accent-600' : 'text-text-tertiary',
          )
        "
        @click="(e) => emit('navigate', item.name, e)"
        @mouseenter="emit('prefetch', item.name)"
      >
        <QiIcon :name="item.icon" cls="size-5" />
        <span class="text-[10px] leading-3" :class="item.name === active ? 'font-medium' : ''">{{ item.label }}</span>
      </a>
    </nav>
  </div>
</template>
