<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import AppShell from "@/components/app-shell/AppShell.vue";
import Avatar from "@/components/avatar/Avatar.vue";
import CommandPalette from "@/components/command-palette/CommandPalette.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { isDark, toggleTheme } from "@/lib/theme";
import { navigate, onSpaLinkClick, prefetchTemplate } from "@/lib/router";
import { cx } from "@/lib/cx";
import { initDraggableCards, type CardDragController } from "@/lib/card-drag";
import { toast } from "@/components/toast/store";
import type { NavGroup } from "@/components/app-shell/types";
import { CUSTOMERS, EVENTS, NOTIFICATIONS, OPPORTUNITIES } from "./data";

/**
 * 模板页的外壳。
 *
 * 结构全在 `@/components/app-shell/AppShell.vue` 里，这里只提供这份演示产品
 * 自己的导航数据 —— 导航是业务资产，不属于组件库；把「Qiguan UI」的菜单写进
 * 组件默认值，别人装完就得先删一遍。
 *
 * 所有模板共用同一个壳，图才像是同一个产品里截出来的 —— 每页各画一个侧栏，
 * 缩略图排在一起会立刻露馅。
 */
const props = defineProps<{
  /** 当前条目，对应 NAV 里的 name；只影响高亮。 */
  active: string;
  title: string;
  /** 面包屑第一级，默认取当前分组。 */
  crumb?: string;
}>();

type NavEntry = { name: string; label: string; icon: string; badge?: number; tag?: string };
type NavGroupLike = { label: string; items: NavEntry[] };

const UNREAD_COUNT = NOTIFICATIONS.filter((item) => item.unread).length;

const NAV: NavGroupLike[] = [
  {
    label: "概览",
    items: [
      { name: "workbench", label: "工作台", icon: "QiMenu" },
      { name: "dashboard", label: "概览看板", icon: "QiChartColumn" },
      { name: "analytics", label: "分析", icon: "QiAlignLeft" },
    ],
  },
  {
    label: "客户与业财",
    items: [
      { name: "customers", label: "客户台账", icon: "QiCircleUser" },
      { name: "pipeline", label: "商机看板", icon: "QiChartColumn" },
      { name: "opportunity", label: "商机详情", icon: "QiTagVert" },
      { name: "contract", label: "合同审批", icon: "QiFileText" },
      { name: "finance", label: "财务对账", icon: "QiFileExcel" },
      { name: "order-form", label: "新建单据", icon: "QiPencil" },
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
      { name: "ai-chat", label: "AI 问答", icon: "QiSparkles", tag: "NEW" },
      { name: "tickets", label: "工单支持", icon: "QiMessage", tag: "NEW" },
      { name: "schedule", label: "排班与日程", icon: "QiCalendar", tag: "NEW" },
      { name: "approvals", label: "审批中心", icon: "QiCircleCheck", badge: 4, tag: "NEW" },
      { name: "inbox", label: "通知中心", icon: "QiBell", badge: UNREAD_COUNT },
      { name: "agents", label: "多智能体", icon: "QiCharCheck" },
    ],
  },
  {
    label: "系统治理",
    items: [
      { name: "org", label: "组织与权限", icon: "QiUser", tag: "NEW" },
      { name: "audit", label: "审计日志", icon: "QiLock", tag: "NEW" },
      { name: "import-wizard", label: "批量导入", icon: "QiUpload", tag: "NEW" },
      { name: "dictionary", label: "数据字典", icon: "QiDatabase", tag: "NEW" },
      { name: "settings", label: "设置", icon: "QiGear" },
    ],
  },
  {
    label: "其他",
    items: [
      { name: "market", label: "模板市场", icon: "QiArchive" },
      { name: "icons", label: "图标库", icon: "QiImages", tag: "NEW" },
      { name: "mobile", label: "移动端", icon: "QiPlay" },
    ],
  },
];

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
  { name: "settings", label: "我的", icon: "QiUser" },
];

const BRAND = { mark: "Q", name: "Qiguan UI", sub: "运营控制台" };
const USERS = [
  { name: "王小雨", role: "风控运营", initials: "王" },
  { name: "周亦", role: "大区总监", initials: "周" },
  { name: "孙悦", role: "财务主管", initials: "孙" },
];
const currentUser = ref(USERS[0]);
const userMenuOpen = ref(false);
const userMenuRef = ref<HTMLElement | null>(null);

const notifItems = ref(NOTIFICATIONS.map((n) => ({ ...n })));
const notifOpen = ref(false);
const notifRef = ref<HTMLElement | null>(null);
const unreadNotifCount = computed(() => notifItems.value.filter((n) => n.unread).length);

function markAllNotifsRead() {
  notifItems.value.forEach((n) => { n.unread = false; });
  toast.success("已全部标记为已读");
}

function clickNotifItem(id: string) {
  const item = notifItems.value.find((n) => n.id === id);
  if (item) item.unread = false;
  notifOpen.value = false;
  navigate(href("inbox"));
}

function switchUser(u: (typeof USERS)[number]) {
  currentUser.value = u;
  userMenuOpen.value = false;
  toast.success(`已切换为「${u.name} · ${u.role}」`);
}

function onDocClick(e: MouseEvent) {
  const target = e.target as Node;
  if (userMenuRef.value && !userMenuRef.value.contains(target)) {
    userMenuOpen.value = false;
  }
  if (notifRef.value && !notifRef.value.contains(target)) {
    notifOpen.value = false;
  }
}

/**
 * 收起状态记在 localStorage：模板页之间是整页跳转，不记的话每点一次菜单
 * 侧栏就自己弹回来。组件本身不碰存储 —— 收起与否是使用方的偏好，不是组件的。
 */
const COLLAPSED_KEY = "qiguanui.shell.collapsed";
const collapsed = ref(window.localStorage.getItem(COLLAPSED_KEY) === "1");
watch(collapsed, (value) => {
  window.localStorage.setItem(COLLAPSED_KEY, value ? "1" : "0");
});

/**
 * 全部走 `?view=tpl&t=<name>`。根路径给的是文档站（分享链接第一眼该看到文档），
 * 所以台账页也不能再指回 "/"，否则点「客户台账」会跳去「开始使用」。
 */
function href(name: string) {
  return name === "kit" ? "?view=kit" : `?view=tpl&t=${name}`;
}

const commandOpen = ref(false);

const COMMAND_GROUPS = [
  {
    title: "页面导航",
    items: NAV.flatMap((group) =>
      group.items.map((item) => ({
        id: `nav:${item.name}`,
        label: item.label,
        icon: item.icon,
        description: group.label,
      })),
    ),
  },
  {
    title: "商机",
    items: OPPORTUNITIES.map((deal) => ({
      id: "nav:opportunity",
      label: deal.name,
      icon: "QiTagVert",
      description: `${deal.customer} · ${deal.stage}`,
    })),
  },
  {
    title: "风险事件",
    items: EVENTS.filter((ev) => ev.status !== "已关闭").map((ev) => ({
      id: "nav:events",
      label: ev.title,
      icon: "QiWarningAlert",
      description: `${ev.customer} · ${ev.level}危`,
    })),
  },
  {
    title: "客户",
    items: CUSTOMERS.slice(0, 5).map((c) => ({
      id: "nav:customers",
      label: c.name,
      icon: "QiCircleUser",
      description: `负责人 ${c.owner}`,
    })),
  },
];

function onSelectCommand(id: string) {
  const target = id.replace(/^nav:/, "");
  navigate(href(target));
}

function onNavigate(name: string, e: MouseEvent) {
  onSpaLinkClick(e, href(name));
}

const slotRootRef = ref<HTMLElement | null>(null);
const layoutDirty = ref(false);
let dragCtrl: CardDragController | null = null;

function resetCardLayout() {
  dragCtrl?.reset();
  toast.info("已恢复默认卡片布局");
}

onMounted(() => {
  document.addEventListener("click", onDocClick);
  nextTick(() => {
    const main = slotRootRef.value?.closest("main");
    if (!main) return;
    dragCtrl = initDraggableCards(main, props.active, (dirty) => {
      layoutDirty.value = dirty;
    });
  });
});

onBeforeUnmount(() => {
  document.removeEventListener("click", onDocClick);
  dragCtrl?.destroy();
  dragCtrl = null;
});
</script>

<template>
  <AppShell
    :nav="(NAV as NavGroup[])"
    :bottom="BOTTOM"
    :brand="BRAND"
    :user="currentUser"
    :href="href"
    :active="active"
    :title="title"
    :crumb="crumb"
    collapsible
    v-model:collapsed="collapsed"
    search-placeholder="搜索客户、商机或事件"
    @open-search="commandOpen = true"
    @navigate="onNavigate"
    @prefetch="prefetchTemplate"
  >
    <template #actions>
      <button
        v-if="layoutDirty"
        type="button"
        title="恢复默认卡片布局"
        class="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border-button-default bg-background-primary-default px-2.5 text-caption-1-medium text-text-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary"
        @click="resetCardLayout"
      >
        <QiIcon name="QiRefresh" cls="size-3.5" />
        <span class="hidden sm:inline">重置布局</span>
      </button>

      <!-- 外观切换统一放在顶栏右上角 -->
      <button
        type="button"
        :aria-label="isDark ? '切换到亮色' : '切换到暗色'"
        :title="isDark ? '切换到亮色' : '切换到暗色'"
        class="flex size-8 cursor-pointer items-center justify-center rounded-lg text-foreground-icon-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary"
        @click="toggleTheme"
      >
        <QiIcon :name="isDark ? 'QiSun' : 'QiMoonWaningCrescent'" cls="size-4" />
      </button>

      <!-- 通知下拉面板：先展开预览最近通知，点「查看全部」再跳转通知中心 -->
      <div ref="notifRef" class="relative">
        <button
          type="button"
          aria-label="通知"
          :aria-expanded="notifOpen"
          class="relative flex size-8 cursor-pointer items-center justify-center rounded-lg text-foreground-icon-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary"
          @click.stop="notifOpen = !notifOpen; userMenuOpen = false"
        >
          <QiIcon name="QiBell" cls="size-4" />
          <span v-if="unreadNotifCount > 0" class="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-status-rose-text" />
        </button>

        <div
          v-if="notifOpen"
          class="absolute right-0 top-10 z-40 w-80 overflow-hidden rounded-2xl border border-separator-border bg-background-primary-default shadow-lg sm:w-96"
        >
          <div class="flex items-center justify-between gap-2 border-b border-separator-border px-4 py-3">
            <div class="flex items-center gap-2">
              <span class="text-body-medium font-semibold text-text-primary">通知</span>
              <span
                v-if="unreadNotifCount > 0"
                class="rounded-full bg-accent-50 px-2 py-0.5 text-caption-1-medium tabular-nums text-accent-600 dark:bg-accent-950/60 dark:text-accent-400"
              >
                {{ unreadNotifCount }} 条未读
              </span>
            </div>
            <button
              v-if="unreadNotifCount > 0"
              type="button"
              class="cursor-pointer text-caption-1-medium text-accent-600 transition-colors hover:text-accent-700"
              @click="markAllNotifsRead"
            >
              全部已读
            </button>
          </div>

          <ul class="max-h-80 divide-y divide-separator-border overflow-y-auto">
            <li v-for="item in notifItems.slice(0, 5)" :key="item.id">
              <button
                type="button"
                class="flex w-full cursor-pointer items-start gap-2.5 px-4 py-3 text-left transition-colors hover:bg-background-muted"
                @click="clickNotifItem(item.id)"
              >
                <span
                  :class="
                    cx(
                      'mt-1.5 size-2 shrink-0 rounded-full',
                      item.unread ? 'bg-accent-500' : 'bg-transparent',
                    )
                  "
                />
                <div class="min-w-0 flex-1">
                  <div class="flex items-center justify-between gap-2">
                    <p class="truncate text-body-2-medium text-text-primary">{{ item.title }}</p>
                    <span class="shrink-0 text-caption-1-regular tabular-nums text-text-tertiary">{{ item.time }}</span>
                  </div>
                  <p v-if="item.body" class="mt-0.5 line-clamp-2 text-caption-1-regular text-text-secondary">
                    {{ item.body }}
                  </p>
                </div>
              </button>
            </li>
          </ul>

          <div class="border-t border-separator-border bg-background-muted/50 p-2">
            <a
              :href="href('inbox')"
              class="flex w-full items-center justify-center gap-1 rounded-xl py-1.5 text-caption-1-medium text-accent-600 transition-colors hover:bg-background-secondary-default"
              @click="(e) => { notifOpen = false; onSpaLinkClick(e, href('inbox')); }"
              @mouseenter="prefetchTemplate('inbox')"
            >
              <span>查看全部通知</span>
              <QiIcon name="QiArrowRight" cls="size-3.5" />
            </a>
          </div>
        </div>
      </div>

      <a
        :href="href('settings')"
        aria-label="设置"
        title="系统设置"
        class="hidden size-8 items-center justify-center rounded-lg text-foreground-icon-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary sm:flex"
        @click="(e) => onSpaLinkClick(e, href('settings'))"
        @mouseenter="prefetchTemplate('settings')"
      >
        <QiIcon name="QiGear" cls="size-4" />
      </a>
    </template>

    <!-- 右上角用户切换菜单（替代左下角用户块，位置更醒目） -->
    <template #header-user>
      <div ref="userMenuRef" class="relative">
        <button
          type="button"
          :aria-expanded="userMenuOpen"
          class="flex cursor-pointer items-center gap-2 rounded-xl px-1.5 py-1 transition-colors hover:bg-background-secondary-default"
          @click.stop="userMenuOpen = !userMenuOpen; notifOpen = false"
        >
          <Avatar size="md" color="blue" :initials="currentUser.initials" />
          <span class="hidden min-w-0 flex-col text-left sm:flex">
            <span class="truncate text-body-2-medium leading-4 text-text-primary">{{ currentUser.name }}</span>
            <span class="truncate text-caption-1-regular leading-4 text-text-tertiary">{{ currentUser.role }}</span>
          </span>
          <QiIcon name="QiChevronDown" cls="hidden size-3.5 text-text-tertiary sm:block" />
        </button>

        <div
          v-if="userMenuOpen"
          class="absolute right-0 top-11 z-40 w-52 rounded-2xl border border-separator-border bg-background-primary-default p-1.5 shadow-lg"
        >
          <p class="px-2.5 pb-1 pt-0.5 text-caption-1-medium text-text-tertiary">切换演示账号</p>
          <button
            v-for="u in USERS"
            :key="u.name"
            type="button"
            :class="
              cx(
                'flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left transition-colors',
                u.name === currentUser.name
                  ? 'bg-accent-50/80 text-accent-700 dark:bg-accent-950/60 dark:text-accent-300'
                  : 'text-text-primary hover:bg-background-secondary-default',
              )
            "
            @click="switchUser(u)"
          >
            <Avatar size="sm" color="blue" :initials="u.initials" />
            <span class="flex min-w-0 flex-1 flex-col">
              <span class="truncate text-caption-1-medium">{{ u.name }}</span>
              <span class="truncate text-caption-1-regular text-text-tertiary">{{ u.role }}</span>
            </span>
            <QiIcon v-if="u.name === currentUser.name" name="QiCharCheck" cls="size-3.5 shrink-0 text-accent-600" />
          </button>

          <div class="my-1 border-t border-separator-border" />

          <a
            :href="href('settings')"
            class="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-caption-1-medium text-text-secondary hover:bg-background-secondary-default hover:text-text-primary"
            @click="(e) => { userMenuOpen = false; onSpaLinkClick(e, href('settings')); }"
          >
            <QiIcon name="QiGear" cls="size-3.5" />
            <span>个人设置</span>
          </a>
          <a
            :href="href('login')"
            class="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-caption-1-medium text-status-rose-text hover:bg-background-secondary-default"
            @click="(e) => { userMenuOpen = false; onSpaLinkClick(e, href('login')); }"
          >
            <QiIcon name="QiArrowRight" cls="size-3.5" />
            <span>退出登录</span>
          </a>
        </div>
      </div>
    </template>

    <div ref="slotRootRef" class="contents">
      <slot />
    </div>
  </AppShell>

  <CommandPalette
    v-model:open="commandOpen"
    :groups="COMMAND_GROUPS"
    placeholder="搜索页面、客户、商机或事件…"
    @select="onSelectCommand"
  />
</template>
