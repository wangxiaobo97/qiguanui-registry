<script setup lang="ts">
import { computed } from "vue";
import { cx } from "@/lib/cx";
import QiIcon from "@/components/icon/QiIcon.vue";

/**
 * BreadcrumbItem —— 面包屑的一级。
 *
 * 给 href 就是链接，不给 href 但有 click 就是按钮，都不给就是纯文字；
 * current 标记当前页（aria-current="page"，不可交互，颜色更深一档）。
 */
const props = withDefaults(
  defineProps<{
    href?: string;
    /** 当前页：不交互，颜色用 text/secondary。 */
    current?: boolean;
    /** 前置图标名，16px，跟随本级颜色。 */
    icon?: string;
  }>(),
  { current: false },
);

const emit = defineEmits<{ click: [MouseEvent] }>();

const interactiveClass = computed(() =>
  cx(
    "-mx-1 flex items-center gap-1.5 rounded-md px-1 py-0.5 text-caption-1-medium whitespace-nowrap text-text-tertiary",
    "transition-colors duration-150 ease outline-none",
    "hover:bg-background-primary-hover hover:text-text-secondary",
    "focus-visible:ring-2 focus-visible:ring-border-focus-ring",
  ),
);
</script>

<template>
  <li
    v-if="current"
    data-slot="breadcrumb-item"
    aria-current="page"
    class="flex items-center gap-1.5 whitespace-nowrap text-caption-1-medium text-text-secondary"
  >
    <QiIcon v-if="icon" :name="icon" cls="size-4 shrink-0" />
    <slot />
  </li>

  <li v-else data-slot="breadcrumb-item" class="flex items-center">
    <a v-if="href" :href="href" :class="interactiveClass">
      <QiIcon v-if="icon" :name="icon" cls="size-4 shrink-0" />
      <slot />
    </a>
    <button v-else type="button" :class="cx('cursor-pointer', interactiveClass)" @click="emit('click', $event)">
      <QiIcon v-if="icon" :name="icon" cls="size-4 shrink-0" />
      <slot />
    </button>
  </li>
</template>
