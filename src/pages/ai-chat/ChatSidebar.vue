<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import Avatar from "@/components/avatar/Avatar.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import { isDark, toggleTheme } from "@/lib/theme";
import { onSpaLinkClick } from "@/lib/router";
import type { Conversation } from "./data";

const props = defineProps<{
  conversations: Conversation[];
  activeId: string;
}>();

const emit = defineEmits<{
  select: [id: string];
  create: [];
  delete: [id: string];
  collapse: [];
  openPrompts: [];
}>();

const MODULE_LINKS = [
  { name: "ai-chat", label: "AI 问答", desc: "当前工作台", icon: "QiSearch", href: "?view=tpl&t=ai-chat" },
  { name: "workbench", label: "工作台", desc: "日常待办与概览", icon: "QiMenu", href: "?view=tpl&t=workbench" },
  { name: "approvals", label: "审批中心", desc: "合同与特批流转", icon: "QiCircleCheck", href: "?view=tpl&t=approvals" },
  { name: "agents", label: "多智能体", desc: "自动化协作任务", icon: "QiCharCheck", href: "?view=tpl&t=agents" },
  { name: "customers", label: "客户台账", desc: "客户与业财视图", icon: "QiCircleUser", href: "?view=tpl&t=customers" },
  { name: "market", label: "模板市场", desc: "更多业务页面", icon: "QiArchive", href: "?view=tpl&t=market" },
] as const;

const folderOpen = ref(true);
const moduleMenuOpen = ref(false);
const switcherRef = ref<HTMLElement | null>(null);

const folderItems = computed(() => props.conversations.filter((c) => Boolean(c.folder)));
const looseItems = computed(() => props.conversations.filter((c) => !c.folder));

function onOutsideClick(e: MouseEvent) {
  if (switcherRef.value && !switcherRef.value.contains(e.target as Node)) {
    moduleMenuOpen.value = false;
  }
}

onMounted(() => document.addEventListener("click", onOutsideClick));
onBeforeUnmount(() => document.removeEventListener("click", onOutsideClick));
</script>

<template>
  <aside class="flex h-full w-[260px] shrink-0 flex-col rounded-3xl bg-background-muted p-3">
    <!-- 顶部品牌模块切换器 + 侧栏收起（Claude / Linear 风格） -->
    <div ref="switcherRef" class="relative flex items-center justify-between gap-1.5">
      <button
        type="button"
        :aria-expanded="moduleMenuOpen"
        class="flex min-w-0 cursor-pointer items-center gap-2 rounded-xl px-1.5 py-1 transition-colors hover:bg-background-secondary-default"
        @click.stop="moduleMenuOpen = !moduleMenuOpen"
      >
        <span
          class="flex size-6 shrink-0 items-center justify-center rounded-lg bg-accent-500 text-caption-1-semibold text-text-white"
        >
          Q
        </span>
        <span class="truncate text-body-2-medium font-semibold text-text-primary">Qiguan AI</span>
        <QiIcon name="QiChevronDown" cls="size-3.5 shrink-0 text-text-tertiary" />
      </button>

      <button
        type="button"
        aria-label="收起侧栏"
        title="收起侧栏"
        class="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-text-tertiary transition-colors hover:bg-background-secondary-default hover:text-text-primary"
        @click="emit('collapse')"
      >
        <QiIcon name="QiArrowLeft" cls="size-4" />
      </button>

      <!-- 模块切换下拉菜单 -->
      <div
        v-if="moduleMenuOpen"
        class="absolute left-0 top-10 z-30 w-56 rounded-2xl border border-separator-border bg-background-primary-default p-1.5 shadow-lg"
      >
        <p class="px-2.5 pb-1 pt-0.5 text-caption-1-medium text-text-tertiary">切换企管模块</p>
        <a
          v-for="mod in MODULE_LINKS"
          :key="mod.name"
          :href="mod.href"
          :class="
            cx(
              'flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 transition-colors',
              mod.name === 'ai-chat'
                ? 'bg-accent-50/80 text-accent-700 dark:bg-accent-950/60 dark:text-accent-300'
                : 'text-text-primary hover:bg-background-secondary-default',
            )
          "
          @click="(e) => { moduleMenuOpen = false; if (mod.name === 'ai-chat') { e.preventDefault(); } else { onSpaLinkClick(e, mod.href); } }"
        >
          <QiIcon
            :name="mod.icon"
            :cls="cx('size-4 shrink-0', mod.name === 'ai-chat' ? 'text-accent-600' : 'text-text-tertiary')"
          />
          <span class="flex min-w-0 flex-1 flex-col">
            <span class="truncate text-caption-1-medium">{{ mod.label }}</span>
            <span class="truncate text-caption-1-regular text-text-tertiary">{{ mod.desc }}</span>
          </span>
          <QiIcon v-if="mod.name === 'ai-chat'" name="QiCharCheck" cls="size-3.5 shrink-0 text-accent-600" />
        </a>
      </div>
    </div>

    <!-- 主操作区（通栏新对话 + 快捷入口） -->
    <div class="mt-3 flex flex-col gap-0.5">
      <button
        type="button"
        class="flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 text-body-2-medium text-text-primary transition-colors hover:bg-background-secondary-default"
        @click="emit('create')"
      >
        <QiIcon name="QiPlus" cls="size-4 text-text-secondary" />
        <span>新对话</span>
      </button>

      <button
        type="button"
        class="flex h-9 cursor-pointer items-center gap-2.5 rounded-xl px-2.5 text-body-2-regular text-text-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary"
        @click="emit('openPrompts')"
      >
        <QiIcon name="QiFilterFunnel" cls="size-4 text-text-tertiary" />
        <span>快捷指令</span>
      </button>

      <a
        href="?view=tpl&t=rules"
        class="flex h-9 items-center gap-2.5 rounded-xl px-2.5 text-body-2-regular text-text-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary"
        @click="(e) => onSpaLinkClick(e, '?view=tpl&t=rules')"
      >
        <QiIcon name="QiMedal" cls="size-4 text-text-tertiary" />
        <span>风控策略库</span>
      </a>
    </div>

    <!-- 最近会话树 -->
    <div class="mt-5 flex min-h-0 flex-1 flex-col overflow-y-auto">
      <span class="px-2.5 pb-2 text-caption-1-medium text-text-tertiary">最近会话</span>

      <!-- 项目文件夹 -->
      <button
        type="button"
        class="flex h-8 cursor-pointer items-center gap-2 rounded-xl px-2.5 text-body-2-medium text-text-primary transition-colors hover:bg-background-secondary-default"
        @click="folderOpen = !folderOpen"
      >
        <QiIcon :name="folderOpen ? 'QiFolderOpen' : 'QiFolder'" cls="size-4 text-text-secondary" />
        <span class="truncate">业财与风控项目</span>
      </button>

      <div v-if="folderOpen" class="mt-0.5 flex flex-col gap-0.5">
        <div
          v-for="conv in folderItems"
          :key="conv.id"
          :class="
            cx(
              'group flex h-8 items-center gap-1.5 rounded-xl pl-8 pr-2 transition-colors',
              conv.id === activeId
                ? 'bg-background-secondary-default text-text-primary'
                : 'text-text-secondary hover:bg-background-secondary-default/60 hover:text-text-primary',
            )
          "
        >
          <button
            type="button"
            class="min-w-0 flex-1 cursor-pointer truncate text-left text-body-2-regular"
            :class="conv.id === activeId && 'font-medium text-text-primary'"
            @click="emit('select', conv.id)"
          >
            {{ conv.title }}
          </button>
          <span
            class="shrink-0 rounded-md bg-background-primary-default/80 px-1.5 py-0.5 text-caption-1-regular tabular-nums leading-none text-text-tertiary group-hover:hidden"
          >
            {{ conv.timeTag }}
          </span>
          <button
            type="button"
            aria-label="删除会话"
            class="hidden size-5 shrink-0 cursor-pointer items-center justify-center rounded-md text-text-tertiary hover:bg-background-primary-default hover:text-text-primary group-hover:flex"
            @click="emit('delete', conv.id)"
          >
            <QiIcon name="QiDeleteTrash" cls="size-3.5" />
          </button>
        </div>
      </div>

      <!-- 独立会话 -->
      <div v-if="looseItems.length" class="mt-2 flex flex-col gap-0.5">
        <div
          v-for="conv in looseItems"
          :key="conv.id"
          :class="
            cx(
              'group flex h-8 items-center gap-2 rounded-xl px-2.5 transition-colors',
              conv.id === activeId
                ? 'bg-background-secondary-default text-text-primary'
                : 'text-text-secondary hover:bg-background-secondary-default/60 hover:text-text-primary',
            )
          "
        >
          <QiIcon name="QiFileText" cls="size-3.5 shrink-0 text-text-tertiary" />
          <button
            type="button"
            class="min-w-0 flex-1 cursor-pointer truncate text-left text-body-2-regular"
            :class="conv.id === activeId && 'font-medium text-text-primary'"
            @click="emit('select', conv.id)"
          >
            {{ conv.title }}
          </button>
          <span class="shrink-0 text-caption-1-regular tabular-nums text-text-tertiary group-hover:hidden">{{ conv.timeTag }}</span>
          <button
            type="button"
            aria-label="删除会话"
            class="hidden size-5 shrink-0 cursor-pointer items-center justify-center rounded-md text-text-tertiary hover:bg-background-primary-default hover:text-text-primary group-hover:flex"
            @click="emit('delete', conv.id)"
          >
            <QiIcon name="QiDeleteTrash" cls="size-3.5" />
          </button>
        </div>
      </div>
    </div>

    <!-- 底部工具与账号卡 -->
    <div class="mt-2 flex flex-col gap-1 pt-2">
      <button
        type="button"
        class="flex h-8 cursor-pointer items-center gap-2.5 rounded-xl px-2.5 text-body-2-regular text-text-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary"
        @click="toggleTheme"
      >
        <QiIcon :name="isDark ? 'QiSun' : 'QiMoonWaningCrescent'" cls="size-4 text-text-tertiary" />
        <span>{{ isDark ? "切换亮色" : "切换暗色" }}</span>
      </button>

      <a
        href="?view=tpl&t=settings"
        class="flex h-8 items-center gap-2.5 rounded-xl px-2.5 text-body-2-regular text-text-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary"
        @click="(e) => onSpaLinkClick(e, '?view=tpl&t=settings')"
      >
        <QiIcon name="QiPencil" cls="size-4 text-text-tertiary" />
        <span>设置</span>
      </a>

      <div class="mt-1.5 flex items-center gap-2.5 rounded-2xl bg-background-secondary-default/80 px-2.5 py-2">
        <Avatar size="md" color="blue" initials="Q" />
        <div class="min-w-0 flex-1">
          <p class="truncate text-body-2-medium text-text-primary">Qiguan 团队</p>
          <p class="truncate text-caption-1-regular text-text-tertiary">王小雨 · 风控运营</p>
        </div>
        <QiIcon name="QiChevronDown" cls="size-3.5 shrink-0 text-text-tertiary" />
      </div>
    </div>
  </aside>
</template>
