<script setup lang="ts">
import {
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
} from "reka-ui";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import type { MenuNode } from "./types";

/**
 * 菜单内容：递归渲染一份节点树。
 *
 * 单独成文件是为了能引用自己 —— 子菜单里还能再放子菜单，用模板递归最省事。
 */

const props = defineProps<{ items: MenuNode[] }>();
const emit = defineEmits<{ select: [string] }>();

const rowClass = (node: MenuNode) =>
  cx(
    "flex w-full cursor-pointer items-center gap-2 rounded-2lg px-2 py-1.5 text-left text-body-medium outline-none transition-colors",
    node.variant === "danger" ? "text-text-error-primary" : "text-text-primary",
    "data-[highlighted]:bg-dropdown-item-hover-background data-[state=open]:bg-dropdown-item-hover-background",
    node.disabled && "cursor-not-allowed text-text-disabled",
  );

const iconClass = (node: MenuNode) =>
  cx(
    "size-5 shrink-0",
    node.variant === "danger" || node.disabled ? "text-current" : "text-foreground-icon-secondary",
  );
</script>

<template>
  <template v-for="(node, index) in props.items" :key="node.id ?? `${node.type ?? 'item'}-${index}`">
    <ContextMenuSeparator
      v-if="node.type === 'separator' || node.separator"
      class="-mx-1 my-0.5 h-px shrink-0 bg-border-button-default"
    />

    <ContextMenuLabel
      v-else-if="node.type === 'label'"
      class="px-2 pt-1 pb-0.5 text-body-2-medium text-text-tertiary"
    >
      {{ node.label }}
    </ContextMenuLabel>

    <ContextMenuSub v-else-if="node.children?.length">
      <ContextMenuSubTrigger :class="rowClass(node)">
        <QiIcon v-if="node.icon" :name="node.icon" :cls="iconClass(node)" />
        <span class="min-w-0 flex-1 truncate">{{ node.label }}</span>
        <QiIcon name="QiChevronRight" cls="-me-1 size-5 shrink-0 text-foreground-icon-secondary" />
      </ContextMenuSubTrigger>

      <ContextMenuPortal>
        <ContextMenuSubContent
          :class="
            cx(
              'z-[110] flex min-w-52 flex-col overflow-hidden p-1 outline-none',
              'rounded-[14px] border border-border-button-default bg-background-primary-default shadow-dropdown',
            )
          "
        >
          <ContextMenuList :items="node.children" @select="(id) => emit('select', id)" />
        </ContextMenuSubContent>
      </ContextMenuPortal>
    </ContextMenuSub>

    <ContextMenuItem
      v-else
      :class="rowClass(node)"
      :disabled="node.disabled"
      @select="node.id && emit('select', node.id)"
    >
      <QiIcon v-if="node.icon" :name="node.icon" :cls="iconClass(node)" />
      <span class="min-w-0 flex-1 truncate">{{ node.label }}</span>
      <kbd v-if="node.shortcut" class="shrink-0 ps-3 font-sans text-body-regular text-text-tertiary">
        {{ node.shortcut }}
      </kbd>
    </ContextMenuItem>
  </template>
</template>
