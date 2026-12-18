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
import { CUSTOMERS, EVENTS, NOTIFICATIONS, OPPORTUNITIES, type NotificationAction, type NotificationRow } from "./data";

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
      { name: "integrations", label: "集成市场", icon: "QiLink", tag: "NEW" },
      { name: "billing", label: "计费与订阅", icon: "QiTagVert", tag: "NEW" },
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

type PopoverNotif = NotificationRow & { handledText?: string; archived?: boolean };
type NotifTab = "all" | "mention" | "system";

const notifItems = ref<PopoverNotif[]>(NOTIFICATIONS.map((n) => ({ ...n })));
const notifOpen = ref(false);
const notifRef = ref<HTMLElement | null>(null);
const notifTab = ref<NotifTab>("all");
const notifUnreadOnly = ref(false);

const activeNotifItems = computed(() => notifItems.value.filter((n) => !n.archived));
const unreadNotifCount = computed(() => activeNotifItems.value.filter((n) => n.unread).length);

const NOTIF_TABS = computed(() => {
  const active = activeNotifItems.value;
  return [
    { id: "all" as const, label: "全部", unread: active.filter((n) => n.unread).length },
    { id: "mention" as const, label: "提及", unread: active.filter((n) => n.category === "mention" && n.unread).length },
    { id: "system" as const, label: "系统", unread: active.filter((n) => n.category === "system" && n.unread).length },
  ];
});

const filteredNotifItems = computed(() => {
  return activeNotifItems.value.filter((item) => {
    if (notifTab.value !== "all" && item.category !== notifTab.value) return false;
    if (notifUnreadOnly.value && !item.unread) return false;
    return true;
  });
});

function markAllNotifsRead() {
  notifItems.value.forEach((n) => {
    if (notifTab.value === "all" || n.category === notifTab.value) {
      n.unread = false;
    }
  });
  toast.success(notifTab.value === "all" ? "已全部标记为已读" : "当前分类已全部标记为已读");
}

function markSingleNotifRead(id: string) {
  const item = notifItems.value.find((n) => n.id === id);
  if (!item || !item.unread) return;
  item.unread = false;
  toast.info("已标记为已读");
}

function archiveNotifItem(id: string) {
  const item = notifItems.value.find((n) => n.id === id);
  if (!item) return;
  item.archived = true;
  item.unread = false;
  toast.info(`已归档「${item.title}」`);
}

function runNotifAction(item: PopoverNotif, action: NotificationAction) {
  item.unread = false;
  item.handledText = action.label;
  toast.success(action.resultText);
}

function clickNotifItem(id: string) {
  const item = notifItems.value.find((n) => n.id === id);
  if (item) item.unread = false;
  notifOpen.value = false;
  navigate(href(item?.targetPage || "inbox"));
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
        class="flex size-9 cursor-pointer items-center justify-center rounded-lg text-foreground-icon-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary"
        @click="toggleTheme"
      >
        <QiIcon :name="isDark ? 'QiSun' : 'QiMoonWaningCrescent'" cls="size-[18px]" />
      </button>

      <!-- 通知下拉面板：全部/提及/系统 Tab + 行内快捷操作钮，点「查看全部」跳转通知中心 -->
      <div ref="notifRef" class="relative">
        <button
          type="button"
          aria-label="通知"
          :aria-expanded="notifOpen"
          class="relative flex size-9 cursor-pointer items-center justify-center rounded-lg text-foreground-icon-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary"
          @click.stop="notifOpen = !notifOpen; userMenuOpen = false"
        >
          <QiIcon name="QiBell" cls="size-[18px]" />
          <span
            v-if="unreadNotifCount > 0"
            class="pointer-events-none absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-status-rose-text px-1 text-[10px] font-semibold leading-none tabular-nums text-white ring-2 ring-background-primary-default"
          >
            {{ unreadNotifCount }}
          </span>
        </button>

        <div
          v-if="notifOpen"
          role="dialog"
          aria-label="通知面板"
          class="absolute right-0 top-10 z-40 w-[340px] overflow-hidden rounded-2xl border border-separator-border bg-background-primary-default shadow-lg sm:w-[420px]"
          @click.stop
        >
          <!-- 头部：标题 + 未读数 + 仅看未读 / 全部已读 -->
          <div class="flex items-center justify-between gap-2 px-4 pb-2.5 pt-3.5">
            <div class="flex items-center gap-2">
              <span class="text-headline-semibold text-text-primary">通知</span>
              <span
                v-if="unreadNotifCount > 0"
                class="rounded-full bg-accent-50 px-2 py-0.5 text-caption-1-medium tabular-nums text-accent-600 dark:bg-accent-950/60 dark:text-accent-400"
              >
                {{ unreadNotifCount }} 未读
              </span>
            </div>
            <div class="flex items-center gap-2.5">
              <button
                type="button"
                :aria-pressed="notifUnreadOnly"
                :class="
                  cx(
                    'cursor-pointer rounded-lg px-2 py-0.5 text-caption-1-medium transition-colors',
                    notifUnreadOnly
                      ? 'bg-accent-50 text-accent-600 dark:bg-accent-950/60 dark:text-accent-400'
                      : 'text-text-tertiary hover:bg-background-secondary-default hover:text-text-secondary',
                  )
                "
                @click="notifUnreadOnly = !notifUnreadOnly"
              >
                仅未读
              </button>
              <button
                v-if="unreadNotifCount > 0"
                type="button"
                class="cursor-pointer text-caption-1-medium text-accent-600 transition-colors hover:text-accent-700"
                @click="markAllNotifsRead"
              >
                全部已读
              </button>
            </div>
          </div>

          <!-- 分类 Tab：全部 / 提及 / 系统 -->
          <div
            role="tablist"
            aria-label="通知分类"
            class="flex items-center gap-1 border-b border-separator-border px-4"
          >
            <button
              v-for="tab in NOTIF_TABS"
              :key="tab.id"
              type="button"
              role="tab"
              :aria-selected="notifTab === tab.id"
              :class="
                cx(
                  'relative -mb-px flex cursor-pointer items-center gap-1.5 border-b-2 px-2.5 pb-2.5 pt-1 text-body-2-medium transition-colors',
                  notifTab === tab.id
                    ? 'border-accent-600 text-text-primary'
                    : 'border-transparent text-text-tertiary hover:text-text-secondary',
                )
              "
              @click="notifTab = tab.id"
            >
              <span>{{ tab.label }}</span>
              <span
                v-if="tab.unread > 0"
                :class="
                  cx(
                    'rounded-full px-1.5 text-caption-1-medium tabular-nums',
                    notifTab === tab.id
                      ? 'bg-accent-50 text-accent-600 dark:bg-accent-950/60 dark:text-accent-400'
                      : 'bg-background-secondary-default text-text-tertiary',
                  )
                "
              >
                {{ tab.unread }}
              </span>
            </button>
          </div>

          <!-- 通知列表 -->
          <ul
            v-if="filteredNotifItems.length > 0"
            class="max-h-[380px] divide-y divide-separator-border overflow-y-auto"
          >
            <li
              v-for="item in filteredNotifItems"
              :key="item.id"
              :class="
                cx(
                  'group relative px-4 py-3 transition-colors hover:bg-background-muted/80',
                  item.unread ? 'bg-accent-50/25 dark:bg-accent-950/15' : '',
                )
              "
            >
              <div class="flex items-start gap-3">
                <!-- 左侧头像（提及）或图标（系统） -->
                <div class="relative mt-0.5 shrink-0">
                  <Avatar
                    v-if="item.category === 'mention' && item.actor"
                    size="sm"
                    color="blue"
                    :initials="item.actor.slice(0, 1)"
                  />
                  <span
                    v-else
                    :class="
                      cx(
                        'flex size-8 items-center justify-center rounded-full',
                        item.level === '高'
                          ? 'bg-status-rose-bg text-status-rose-text'
                          : 'bg-background-inner-default text-foreground-icon-secondary',
                      )
                    "
                  >
                    <QiIcon
                      :name="item.level === '高' ? 'QiWarningAlert' : 'QiBell'"
                      cls="size-4"
                    />
                  </span>
                  <span
                    v-if="item.unread"
                    class="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-accent-500 ring-2 ring-background-primary-default"
                  />
                </div>

                <!-- 主体内容 + 行内操作钮 -->
                <div class="min-w-0 flex-1">
                  <button
                    type="button"
                    class="block w-full cursor-pointer text-left"
                    @click="clickNotifItem(item.id)"
                  >
                    <div class="flex items-start justify-between gap-2">
                      <p class="line-clamp-1 text-body-2-medium text-text-primary">{{ item.title }}</p>
                      <span class="shrink-0 text-caption-1-regular tabular-nums text-text-tertiary">{{ item.time }}</span>
                    </div>
                    <p v-if="item.body" class="mt-0.5 line-clamp-2 text-caption-1-regular text-text-secondary">
                      {{ item.body }}
                    </p>
                  </button>

                  <!-- 底部元信息 + 行内操作钮 -->
                  <div class="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <template v-if="item.handledText">
                        <span class="inline-flex items-center gap-1 rounded-lg bg-status-lime-bg px-2 py-0.5 text-caption-1-medium text-status-lime-text">
                          <QiIcon name="QiCharCheck" cls="size-3.5" />
                          已处理：{{ item.handledText }}
                        </span>
                      </template>
                      <template v-else-if="item.actions?.length">
                        <button
                          v-for="act in item.actions"
                          :key="act.id"
                          type="button"
                          :class="
                            cx(
                              'cursor-pointer rounded-lg px-2.5 py-1 text-caption-1-medium transition-colors',
                              act.variant === 'primary'
                                ? 'bg-accent-600 text-white hover:bg-accent-700'
                                : 'border border-border-button-default bg-background-primary-default text-text-secondary hover:bg-background-secondary-default hover:text-text-primary',
                            )
                          "
                          @click.stop="runNotifAction(item, act)"
                        >
                          {{ act.label }}
                        </button>
                      </template>
                      <span
                        v-else
                        class="rounded-md bg-background-inner-default px-2 py-0.5 text-caption-1-regular text-text-tertiary"
                      >
                        {{ item.source }}
                      </span>
                    </div>

                    <!-- 悬停微操作：标为已读 / 归档 -->
                    <div class="flex items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                      <button
                        v-if="item.unread"
                        type="button"
                        title="标为已读"
                        aria-label="标为已读"
                        class="flex size-7 cursor-pointer items-center justify-center rounded-lg text-text-tertiary transition-colors hover:bg-background-secondary-default hover:text-text-primary"
                        @click.stop="markSingleNotifRead(item.id)"
                      >
                        <QiIcon name="QiCharCheck" cls="size-3.5" />
                      </button>
                      <button
                        type="button"
                        title="归档通知"
                        aria-label="归档通知"
                        class="flex size-7 cursor-pointer items-center justify-center rounded-lg text-text-tertiary transition-colors hover:bg-background-secondary-default hover:text-text-primary"
                        @click.stop="archiveNotifItem(item.id)"
                      >
                        <QiIcon name="QiArchive" cls="size-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          </ul>

          <!-- 空状态 -->
          <div v-else class="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
            <span class="flex size-10 items-center justify-center rounded-full bg-background-inner-default text-foreground-icon-tertiary">
              <QiIcon name="QiCircleCheck" cls="size-5" />
            </span>
            <p class="text-body-2-medium text-text-primary">当前分类暂无通知</p>
            <p class="text-caption-1-regular text-text-tertiary">
              {{ notifUnreadOnly ? "所有消息都已处理完成" : "新的提醒与提及会实时出现在这里" }}
            </p>
          </div>

          <div class="flex items-center justify-between border-t border-separator-border bg-background-muted/50 px-3 py-2">
            <a
              :href="href('settings')"
              class="inline-flex items-center gap-1 rounded-xl px-2 py-1 text-caption-1-regular text-text-tertiary transition-colors hover:bg-background-secondary-default hover:text-text-primary"
              @click="(e) => { notifOpen = false; onSpaLinkClick(e, href('settings')); }"
            >
              <QiIcon name="QiGear" cls="size-3.5" />
              <span>偏好设置</span>
            </a>
            <a
              :href="href('inbox')"
              class="inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-caption-1-medium text-accent-600 transition-colors hover:bg-background-secondary-default"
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
        class="hidden size-9 items-center justify-center rounded-lg text-foreground-icon-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary sm:flex"
        @click="(e) => onSpaLinkClick(e, href('settings'))"
        @mouseenter="prefetchTemplate('settings')"
      >
        <QiIcon name="QiGear" cls="size-[18px]" />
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
