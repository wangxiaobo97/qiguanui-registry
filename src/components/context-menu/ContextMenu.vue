<script setup lang="ts">
import {
  ContextMenuContent,
  ContextMenuPortal,
  ContextMenuRoot,
  ContextMenuTrigger,
} from "reka-ui";
import ContextMenuList from "./ContextMenuList.vue";
import type { MenuNode } from "./types";
import { cx } from "@/lib/cx";

/**
 * ContextMenu —— 指针下面那个东西能做的动作：一份文件、一行记录、一条消息。
 *
 * 右键、触屏长按（500ms，允许 10px 抖动）、目标聚焦后按 Shift+F10 或菜单键，
 * 三种入口都走同一条路。
 *
 *   <ContextMenu :items="fileActions" @select="run">
 *     <FileCard />
 *   </ContextMenu>
 *
 * 面板 14px 圆角、4px 内边距，行高 32px、图标 20px；从指针处淡入并放大
 * （0.95 → 1，150ms，起点带 2px 模糊）。越界时自动翻转，不出屏。
 */
const props = withDefaults(defineProps<{ items: MenuNode[]; label?: string }>(), { label: "操作" });

const emit = defineEmits<{ select: [string] }>();
</script>

<template>
  <ContextMenuRoot>
    <ContextMenuTrigger as-child>
      <slot />
    </ContextMenuTrigger>

    <ContextMenuPortal>
      <ContextMenuContent
        :aria-label="label"
        :class="
          cx(
            'z-[110] flex min-w-52 max-w-[calc(100vw_-_32px)] flex-col overflow-hidden p-1 outline-none',
            'rounded-[14px] border border-border-button-default bg-background-primary-default shadow-dropdown',
            'origin-[var(--reka-context-menu-content-transform-origin)] transition-[opacity,scale,filter] duration-150 ease-out',
            'data-[state=closed]:opacity-0 motion-safe:data-[state=closed]:scale-95 motion-safe:data-[state=closed]:blur-[2px]',
          )
        "
      >
        <ContextMenuList :items="props.items" @select="(id) => emit('select', id)" />
      </ContextMenuContent>
    </ContextMenuPortal>
  </ContextMenuRoot>
</template>
