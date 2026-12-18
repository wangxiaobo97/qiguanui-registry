<script setup lang="ts">
import { computed, ref } from "vue";
import { cx } from "@/lib/cx";

/**
 * 竖向柱图。用 div 画而不是 SVG：柱子要圆角、要有 hover 变色与悬浮提示，
 * 交给盒子排版比 path 好写，也不会因为拉伸把圆角弄歪。
 */
const props = withDefaults(
  defineProps<{
    items: { label: string; value: number }[];
    height?: number;
    /** 高亮前几名；0 表示全部同色。 */
    highlight?: number;
    /** 柱顶是否常驻显示数值。 */
    showValue?: boolean;
    format?: (value: number) => string;
  }>(),
  { height: 160, highlight: 1, showValue: false },
);

const hoveredIndex = ref<number | null>(null);

const max = computed(() => Math.max(...props.items.map((item) => item.value), 1));
const total = computed(() => props.items.reduce((sum, item) => sum + item.value, 0) || 1);

/** 从大到小的名次，决定哪几根用强调色。 */
const ranks = computed(() => {
  const sorted = [...props.items].map((item) => item.value).sort((a, b) => b - a);
  return props.items.map((item) => sorted.indexOf(item.value));
});

const text = (value: number) => (props.format ? props.format(value) : value.toLocaleString());
</script>

<template>
  <div class="flex w-full flex-col gap-2">
    <div class="flex w-full items-end gap-2" :style="{ height: `${height}px` }">
      <div
        v-for="(item, index) in items"
        :key="item.label"
        class="relative flex h-full min-w-0 flex-1 cursor-pointer flex-col justify-end gap-1"
        @mouseenter="hoveredIndex = index"
        @mouseleave="hoveredIndex = null"
      >
        <!-- 悬浮 Tooltip 气泡 -->
        <div
          v-if="hoveredIndex === index"
          class="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-xl border border-separator-border bg-background-primary-default/95 px-2.5 py-1.5 shadow-md backdrop-blur-xs"
        >
          <div class="flex items-center gap-1.5">
            <span class="text-caption-1-regular text-text-secondary">{{ item.label }}</span>
            <span class="text-body-2-semibold tabular-nums text-text-primary">{{ text(item.value) }}</span>
            <span class="text-caption-1-regular tabular-nums text-text-tertiary">
              ({{ Math.round((item.value / total) * 100) }}%)
            </span>
          </div>
        </div>

        <span
          v-if="showValue || hoveredIndex === index"
          class="text-center text-caption-1-medium tabular-nums transition-opacity duration-150"
          :class="hoveredIndex === index ? 'text-text-primary opacity-100' : 'text-text-secondary opacity-80'"
        >
          {{ text(item.value) }}
        </span>

        <div
          :class="
            cx(
              'w-full rounded-t-md transition-all duration-150',
              ranks[index] < highlight ? 'bg-accent-500' : 'bg-accent-200 dark:bg-accent-900/70',
              hoveredIndex === index && (ranks[index] < highlight ? 'bg-accent-600 shadow-sm' : 'bg-accent-400 dark:bg-accent-700'),
              hoveredIndex !== null && hoveredIndex !== index && 'opacity-50',
            )
          "
          :style="{ height: `${Math.max((item.value / max) * 100, 4)}%` }"
        />
      </div>
    </div>

    <div class="flex w-full items-center gap-2">
      <span
        v-for="(item, index) in items"
        :key="`l-${item.label}`"
        :class="
          cx(
            'min-w-0 flex-1 truncate text-center transition-colors duration-150',
            hoveredIndex === index ? 'text-caption-1-medium text-text-primary' : 'text-caption-1-regular text-text-tertiary',
          )
        "
      >
        {{ item.label }}
      </span>
    </div>
  </div>
</template>
