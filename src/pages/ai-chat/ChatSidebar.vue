<script setup lang="ts">
import { computed, ref } from "vue";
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

const folderOpen = ref(true);

const folderItems = computed(() => props.conversations.filter((c) => Boolean(c.folder)));
const looseItems = computed(() => props.conversations.filter((c) => !c.folder));
</script>

<template>
  <aside class="flex h-full w-[260px] shrink-0 flex-col rounded-3xl bg-background-muted p-3">
    <!-- 顶部 3 格胶囊切换条（主页 / 对话 / 模板） -->
    <div class="grid grid-cols-3 items-center rounded-full bg-background-secondary-default p-1" role="tablist">
      <a
        href="?view=tpl&t=workbench"
        aria-label="返回工作台"
        title="返回工作台"
        class="flex h-7 items-center justify-center rounded-full text-text-secondary transition-colors hover:text-text-primary"
        @click="(e) => onSpaLinkClick(e, '?view=tpl&t=workbench')"
      >
        <QiIcon name="QiMenu" cls="size-4" />
      </a>
      <button
        type="button"
        role="tab"
        aria-selected="true"
        class="flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-background-primary-default px-2 text-caption-1-medium text-text-primary shadow-xs"
      >
        <QiIcon name="QiSearch" cls="size-3.5" />
        <span>对话</span>
      </button>
      <a
        href="?view=tpl&t=market"
        aria-label="模板市场"
        title="模板市场"
        class="flex h-7 items-center justify-center rounded-full text-text-secondary transition-colors hover:text-text-primary"
        @click="(e) => onSpaLinkClick(e, '?view=tpl&t=market')"
      >
        <QiIcon name="QiArchive" cls="size-4" />
      </a>
    </div>

    <!-- 主操作区 -->
    <div class="mt-3 flex flex-col gap-0.5">
      <div class="flex items-center gap-1">
        <button
          type="button"
          class="flex h-9 flex-1 cursor-pointer items-center gap-2.5 rounded-xl px-2.5 text-body-2-medium text-text-primary transition-colors hover:bg-background-secondary-default"
          @click="emit('create')"
        >
          <QiIcon name="QiPlus" cls="size-4 text-text-secondary" />
          <span>新对话</span>
        </button>
        <button
          type="button"
          aria-label="收起侧栏"
          title="收起侧栏"
          class="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-xl text-text-tertiary transition-colors hover:bg-background-secondary-default hover:text-text-primary"
          @click="emit('collapse')"
        >
          <QiIcon name="QiArrowLeft" cls="size-4" />
        </button>
      </div>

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
            class="shrink-0 rounded-md bg-background-primary-default/80 px-1.5 py-0.5 text-[11px] leading-none text-text-tertiary group-hover:hidden"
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
          <span class="shrink-0 text-[11px] text-text-tertiary group-hover:hidden">{{ conv.timeTag }}</span>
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
          <p class="truncate text-[11px] text-text-tertiary">王小雨 · 风控运营</p>
        </div>
        <QiIcon name="QiChevronDown" cls="size-3.5 shrink-0 text-text-tertiary" />
      </div>
    </div>
  </aside>
</template>
