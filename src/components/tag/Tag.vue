<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted } from "vue";
import { cx } from "@/lib/cx";
import QiIcon from "@/components/icon/QiIcon.vue";
import type { TagColor, TagGroupContext } from "./types";

/**
 * Tag —— 对应 React 版 components/base/tag-group 里的 Tag。
 *
 * 尺寸与配色跟着 TagGroup 走：medium 28 高、small 24 高；颜色取自 Chip 的
 * 九组语义对。选中时整块填 accent、文字转白，和 React 版一致。
 *
 *   <Tag id="design" color="blue">设计</Tag>
 *   <Tag id="urgent" icon="QiCircleWarning">紧急</Tag>
 */
const props = withDefaults(
  defineProps<{
    /** 选择与删除要靠它识别，必填。 */
    id: string;
    color?: TagColor;
    /** 图标名，见 components/icon/icons.json。 */
    icon?: string;
    disabled?: boolean;
  }>(),
  { color: "neutral", disabled: false },
);

/** 脱离 TagGroup 单独用时也有兜底，不至于渲染成空壳。 */
const group = inject<TagGroupContext | null>("qg-tag-group", null);

const COLOR_CLASS: Record<TagColor, string> = {
  lime: "bg-status-lime-background text-status-lime-text",
  rose: "bg-status-rose-background text-status-rose-text",
  yellow: "bg-status-yellow-background text-status-yellow-text",
  cyan: "bg-status-cyan-background text-status-cyan-text",
  blue: "bg-status-blue-background text-status-blue-text",
  purple: "bg-status-purple-background text-status-purple-text",
  neutral: "bg-background-tertiary-default text-text-secondary",
  gray: "bg-background-secondary-default text-text-primary",
  soft: "bg-background-secondary-default text-text-secondary",
};

const size = computed(() => group?.size ?? "medium");
const selectable = computed(() => (group?.selectionMode ?? "none") !== "none");
// 只在可选中时才算「选中」——否则纯展示的标签组只要 id 撞上 modelValue
// 就会被染成 accent 实心（自检页上真踩到过）。
const isSelected = computed(() => selectable.value && (group?.selected(props.id) ?? false));
const canRemove = computed(() => Boolean(group?.removable) && !props.disabled);

onMounted(() => group?.register(props.id));
onBeforeUnmount(() => group?.unregister(props.id));

const classes = computed(() =>
  cx(
    "inline-flex max-w-full items-center gap-1 rounded-lg outline-none",
    "transition-[background-color,color,box-shadow,filter] duration-150 ease-out",
    size.value === "small" ? "h-6 px-1.5 text-caption-1-medium" : "h-7 px-2 text-body-medium",
    canRemove.value && (size.value === "small" ? "pe-0.5" : "pe-1"),
    isSelected.value ? "bg-accent-500 text-white" : COLOR_CLASS[props.color],
    selectable.value ? "cursor-pointer" : "cursor-default",
    selectable.value &&
      !isSelected.value &&
      "hover:brightness-95 focus-visible:ring-2 focus-visible:ring-border-focus-ring",
    props.disabled && "cursor-not-allowed opacity-50",
  ),
);

function activate() {
  if (props.disabled) return;
  group?.toggle(props.id);
}

function onKeydown(event: KeyboardEvent) {
  if (props.disabled) return;

  if ((event.key === "Backspace" || event.key === "Delete") && canRemove.value) {
    event.preventDefault();
    group?.remove(props.id);
    return;
  }

  if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
    event.preventDefault();
    group?.focusAt(props.id, event.key === "ArrowRight" ? 1 : -1);
    return;
  }

  if (selectable.value && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    activate();
  }
}
</script>

<template>
  <span
    :data-tag-id="id"
    data-slot="tag"
    :role="selectable ? 'option' : undefined"
    :aria-selected="selectable ? isSelected : undefined"
    :aria-disabled="disabled || undefined"
    :tabindex="selectable || canRemove ? 0 : undefined"
    :class="classes"
    @click="activate"
    @keydown="onKeydown"
  >
    <QiIcon v-if="icon" :name="icon" :cls="cx('shrink-0', size === 'small' ? 'size-3.5' : 'size-4')" />
    <span class="truncate"><slot /></span>

    <button
      v-if="canRemove"
      type="button"
      :aria-label="`移除`"
      :class="
        cx(
          'flex shrink-0 cursor-pointer items-center justify-center rounded-md opacity-60 outline-none',
          'transition-[opacity,background-color] duration-150 ease-out hover:bg-current/15 hover:opacity-100',
          'focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-border-focus-ring',
          size === 'small' ? 'size-4' : 'size-5',
        )
      "
      @click.stop="group?.remove(id)"
    >
      <QiIcon name="QiCharMultiply" :cls="size === 'small' ? 'size-3' : 'size-3.5'" />
    </button>
  </span>
</template>
