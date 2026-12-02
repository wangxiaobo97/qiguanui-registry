<script setup lang="ts">
import { computed, ref, watch } from "vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import type { TreeNode } from "./types";

/**
 * TreeView —— 嵌套目录与结构化内容。
 *
 *   <TreeView :items="files" @select="open" />
 *
 * 行高 36（sm 32），缩进每层 20px；展开折叠靠左侧箭头，点行是选中。
 * 方向键上下走可见行，右展开、左收起 —— 与文件管理器的手感一致。
 */

const props = withDefaults(
  defineProps<{
    items: TreeNode[];
    size?: "sm" | "md";
    /** 连接父子行的竖线与弯钩。 */
    showGuides?: boolean;
    /** 默认展开的节点 id。 */
    defaultExpanded?: string[];
    label?: string;
  }>(),
  { size: "md", showGuides: true, defaultExpanded: () => [], label: "目录" },
);

const emit = defineEmits<{ select: [string]; toggle: [string, boolean] }>();

const expanded = ref(new Set<string>(props.defaultExpanded));
const selected = ref<string | null>(null);
const activeId = ref<string | null>(null);

watch(
  () => props.defaultExpanded,
  (ids) => (expanded.value = new Set(ids)),
);

const hasChildren = (node: TreeNode) => Boolean(node.children?.length);

/** 拍平可见行，顺带记下「这一行是不是父级的最后一个」—— guides 靠它收尾。 */
type Row = {
  node: TreeNode;
  level: number;
  isLast: boolean;
  /** 每层祖先是否还有后续兄弟：决定那条竖线要不要继续往下画。 */
  ancestors: { open: boolean }[];
};

function flatten(nodes: TreeNode[], level = 1, ancestors: { open: boolean }[] = []): Row[] {
  return nodes.flatMap((node, index) => {
    const isLast = index === nodes.length - 1;
    const row: Row = { node, level, isLast, ancestors };
    const kids = expanded.value.has(node.id) && hasChildren(node)
      ? flatten(node.children!, level + 1, [...ancestors, { open: !isLast }])
      : [];
    return [row, ...kids];
  });
}

const rows = computed(() => flatten(props.items));

function toggle(node: TreeNode) {
  if (!hasChildren(node)) return;
  const next = new Set(expanded.value);
  if (next.has(node.id)) next.delete(node.id);
  else next.add(node.id);
  expanded.value = next;
  emit("toggle", node.id, next.has(node.id));
}

function pick(node: TreeNode) {
  if (node.disabled) return;
  selected.value = node.id;
  activeId.value = node.id;
  emit("select", node.id);
}

const rowIndex = (id: string) => rows.value.findIndex((row) => row.node.id === id);

function focusRow(id: string | null) {
  if (!id) return;
  const el = document.querySelector<HTMLElement>(`[data-tree-row="${id}"]`);
  el?.focus();
  activeId.value = id;
}

function onKeydown(event: KeyboardEvent, row: Row) {
  const index = rowIndex(row.node.id);
  if (event.key === "ArrowDown") {
    event.preventDefault();
    focusRow(rows.value[index + 1]?.node.id ?? null);
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    focusRow(rows.value[index - 1]?.node.id ?? null);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    if (hasChildren(row.node) && !expanded.value.has(row.node.id)) toggle(row.node);
    else focusRow(rows.value[index + 1]?.node.id ?? null);
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    if (hasChildren(row.node) && expanded.value.has(row.node.id)) toggle(row.node);
    else {
      // 回到上一层的父行：往上找第一条 level 更小的。
      const parent = [...rows.value.slice(0, index)].reverse().find((r) => r.level < row.level);
      focusRow(parent?.node.id ?? null);
    }
  } else if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    pick(row.node);
  }
}

const INDENT = 20;
const indentStyle = (level: number) => ({ paddingInlineStart: `${8 + (level - 1) * INDENT}px` });

const iconOf = (row: Row) => {
  if (row.node.icon === null) return null;
  if (row.node.icon) return expanded.value.has(row.node.id) && row.node.expandedIcon ? row.node.expandedIcon : row.node.icon;
  if (hasChildren(row.node)) return expanded.value.has(row.node.id) ? "QiFolderOpen" : "QiFolder";
  return "QiFile";
};
</script>

<template>
  <div
    role="tree"
    :aria-label="label"
    :data-size="size"
    :class="
      cx(
        'flex w-full min-w-0 flex-col rounded-3xl border border-border-button-default bg-background-primary-default p-2 outline-none',
        'data-[size=sm]:gap-0',
      )
    "
  >
    <div
      v-for="row in rows"
      :key="row.node.id"
      :data-tree-row="row.node.id"
      role="treeitem"
      tabindex="0"
      :aria-level="row.level"
      :aria-expanded="hasChildren(row.node) ? expanded.has(row.node.id) : undefined"
      :aria-selected="selected === row.node.id"
      :aria-disabled="row.node.disabled || undefined"
      :class="
        cx(
          'relative flex min-w-0 cursor-pointer items-center gap-2 rounded-xl pe-2 text-body-regular text-text-primary outline-none',
          'transition-[background-color,color,box-shadow] duration-150',
          size === 'sm' ? 'min-h-8 text-body-2-regular' : 'min-h-9',
          (selected === row.node.id || activeId === row.node.id) && 'bg-dropdown-item-hover-background',
          'hover:bg-dropdown-item-hover-background',
          'focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring',
          row.node.disabled && 'cursor-default text-text-placeholder',
        )
      "
      :style="indentStyle(row.level)"
      @click="pick(row.node)"
      @keydown="onKeydown($event, row)"
    >
      <!--
        连接线：更高层的祖先画贯穿竖线（父层那条交给肘，不再重复画），
        本行画一只「└」把线折到自己的内容起点。
      -->
      <template v-if="showGuides && row.level > 1">
        <span
          v-for="(ancestor, ai) in row.ancestors.slice(0, -1)"
          v-show="ancestor.open"
          :key="`g-${ai}`"
          class="pointer-events-none absolute top-0 h-full w-px bg-separator-border"
          :style="{ left: `${8 + ai * INDENT + 10}px` }"
        />
        <span
          class="pointer-events-none absolute top-0 h-1/2 w-2 rounded-bl-[4px] border-b border-l border-separator-border"
          :style="{ left: `${8 + (row.level - 2) * INDENT + 10}px` }"
        />
      </template>

      <span class="flex shrink-0 items-center gap-1">
        <button
          v-if="hasChildren(row.node)"
          type="button"
          tabindex="-1"
          :aria-label="expanded.has(row.node.id) ? '收起' : '展开'"
          class="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-md text-foreground-icon-tertiary outline-none transition-colors hover:text-foreground-icon-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          @click.stop="toggle(row.node)"
        >
          <QiIcon
            name="QiChevronRight"
            :cls="
              cx(
                'size-4 opacity-50 transition-transform duration-150',
                expanded.has(row.node.id) && 'rotate-90',
              )
            "
          />
        </button>
        <span v-else aria-hidden="true" :class="row.level > 1 ? 'h-5 w-2 shrink-0' : 'h-5 w-5 shrink-0'" />

        <QiIcon
          v-if="iconOf(row)"
          :name="iconOf(row)!"
          :cls="
            cx(
              'size-4 shrink-0 opacity-50',
              hasChildren(row.node) ? 'text-foreground-icon-primary' : 'text-foreground-icon-secondary',
            )
          "
        />
      </span>

      <span class="min-w-0 flex-1 truncate text-start">{{ row.node.label }}</span>

      <span v-if="row.node.trailing" class="ms-auto shrink-0 text-caption-1-regular text-text-tertiary">
        {{ row.node.trailing }}
      </span>
    </div>
  </div>
</template>
