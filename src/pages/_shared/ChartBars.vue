<script setup lang="ts">
import { computed } from "vue";
import { cx } from "@/lib/cx";

/**
 * 竖向柱图。用 div 画而不是 SVG：柱子要圆角、要有 hover 变色，
 * 交给盒子排版比 path 好写，也不会因为拉伸把圆角弄歪。
 */
const props = withDefaults(
  defineProps<{
    items: { label: string; value: number }[];
    height?: number;
    /** 高亮前几名；0 表示全部同色。 */
    highlight?: number;
    /** 柱顶是否显示数值。 */
    showValue?: boolean;
    format?: (value: number) => string;
  }>(),
  { height: 160, highlight: 1, showValue: false },
);

const max = computed(() => Math.max(...props.items.map((item) => item.value), 1));

/** 从大到小的名次，决定哪几根用强调色。 */
const ranks = computed(() => {
  const sorted = [...props.items].map((item) => item.value).sort((a, b) => b - a);
  return props.items.map((item) => sorted.indexOf(item.value));
});

const text = (value: number) => (props.format ? props.format(value) : String(value));
</script>

<template>
  <div class="flex w-full flex-col gap-2">
    <div class="flex w-full items-end gap-2" :style="{ height: `${height}px` }">
      <div v-for="(item, index) in items" :key="item.label" class="group flex h-full min-w-0 flex-1 flex-col justify-end gap-1">
        <span
          v-if="showValue"
          class="text-center text-caption-1-medium text-text-secondary tabular-nums opacity-0 transition-opacity group-hover:opacity-100"
        >
          {{ text(item.value) }}
        </span>
        <div
          :class="
            cx(
              'w-full rounded-t-md transition-colors duration-150',
              ranks[index] < highlight ? 'bg-accent-500 group-hover:bg-accent-600' : 'bg-accent-200 group-hover:bg-accent-300',
            )
          "
          :style="{ height: `${Math.max((item.value / max) * 100, 2)}%` }"
        />
      </div>
    </div>

    <div class="flex w-full items-center gap-2">
      <span
        v-for="item in items"
        :key="`l-${item.label}`"
        class="min-w-0 flex-1 truncate text-center text-caption-1-regular text-text-tertiary"
      >
        {{ item.label }}
      </span>
    </div>
  </div>
</template>
