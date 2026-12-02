<script setup lang="ts">
import { computed, provide, reactive } from "vue";
import { cx } from "@/lib/cx";
import type { TagGroupContext, TagSelectionMode, TagSize } from "./types";

/**
 * TagGroup —— 对应 React 版 components/base/tag-group。
 *
 * 一组可筛选、可选择、可删除的标签：话题、技能、收件人、工单标签。
 * 视觉沿用 Chip 的配色对（默认 neutral），高度 28（small 是 24）。
 *
 * 与 React 版的差别只有一处：那边把 React Aria 的 grid 键盘模型整套带过来
 * （Tab 进组、方向键走位），Vue 这里没有等价的底层，于是退到最常见的做法：
 * 每个标签自己可 Tab，Enter / Space 切换选中，聚焦时 Backspace / Delete 删除。
 * 语义仍是 aria-selected，屏幕阅读器听到的结果一致。
 *
 *   <TagGroup v-model="picked" label="话题" selection-mode="multiple">
 *     <Tag id="design">设计</Tag>
 *     <Tag id="eng">工程</Tag>
 *   </TagGroup>
 *
 *   <TagGroup label="技能" removable v-model="skills" @remove="drop">
 *     <Tag v-for="s in skills" :key="s" :id="s">{{ s }}</Tag>
 *   </TagGroup>
 */
const props = withDefaults(
  defineProps<{
    /** 已选中的标签 id。 */
    modelValue?: string[];
    label?: string;
    hint?: string;
    /** 没有标签时显示的文案。 */
    emptyState?: string;
    size?: TagSize;
    selectionMode?: TagSelectionMode;
    /** 每个标签带一个删除按钮。 */
    removable?: boolean;
  }>(),
  {
    modelValue: () => [],
    size: "medium",
    selectionMode: "none",
    removable: false,
  },
);

const emit = defineEmits<{
  "update:modelValue": [string[]];
  remove: [string];
}>();

const order = reactive<string[]>([]);

const selected = (id: string) => props.modelValue.includes(id);

function toggle(id: string) {
  if (props.selectionMode === "none") return;
  if (props.selectionMode === "single") {
    emit("update:modelValue", selected(id) ? [] : [id]);
    return;
  }
  emit("update:modelValue", selected(id) ? props.modelValue.filter((item) => item !== id) : [...props.modelValue, id]);
}

function remove(id: string) {
  emit("remove", id);
  // 删除顺手清掉选中，避免选中列表里留下已经看不见的 id。
  if (selected(id)) emit("update:modelValue", props.modelValue.filter((item) => item !== id));
}

function register(id: string) {
  if (!order.includes(id)) order.push(id);
}

function unregister(id: string) {
  const index = order.indexOf(id);
  if (index >= 0) order.splice(index, 1);
}

/** 方向键在标签之间移动焦点；RTL 由浏览器处理，这里只按视觉左右算。 */
function focusAt(id: string, delta: number) {
  const index = order.indexOf(id);
  if (index < 0 || !order.length) return;
  const next = order[(index + delta + order.length) % order.length];
  document.querySelector<HTMLElement>(`[data-tag-id="${CSS.escape(next)}"]`)?.focus();
}

provide<TagGroupContext>("qg-tag-group", {
  get size() {
    return props.size;
  },
  get selectionMode() {
    return props.selectionMode;
  },
  get removable() {
    return props.removable;
  },
  selected,
  toggle,
  remove,
  order,
  register,
  unregister,
  focusAt,
});

const hasTags = computed(() => order.length > 0);
</script>

<template>
  <div data-slot="tag-group" class="flex flex-col items-start gap-1.5">
    <span v-if="label" class="text-body-medium text-text-primary">{{ label }}</span>

    <!-- 标签为 0 时也要撑住高度，否则提示文案会让整块跳一下。 -->
    <div :class="cx('flex flex-wrap gap-1.5', !hasTags && 'min-h-7')">
      <slot />
      <span v-if="!hasTags && emptyState" class="py-1 text-body-regular text-text-tertiary">{{ emptyState }}</span>
    </div>

    <span v-if="hint" class="pt-px text-caption-1-medium text-text-secondary">{{ hint }}</span>
  </div>
</template>
