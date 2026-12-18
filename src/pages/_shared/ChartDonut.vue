<script setup lang="ts">
import { computed, ref } from "vue";
import { cx } from "@/lib/cx";

/**
 * 环形占比图。用 stroke-dasharray 分段，不做 path 布尔运算 ——
 * 中空的那个洞本来就要留白，两层描边比裁出扇形简单。
 * 支持悬停扇区或右侧图例联动高亮，并动态切换圆心主数值与标签。
 */
const props = withDefaults(
  defineProps<{
    segments: { label: string; value: number; color: string }[];
    size?: number;
    thickness?: number;
    /** 圆心的主数值与说明。 */
    centerValue?: string;
    centerLabel?: string;
  }>(),
  { size: 148, thickness: 14 },
);

const hoveredIndex = ref<number | null>(null);

const total = computed(() => props.segments.reduce((sum, item) => sum + item.value, 0) || 1);

const radius = computed(() => (props.size - props.thickness - 6) / 2);
const circumference = computed(() => 2 * Math.PI * radius.value);

/** 每段的长度与偏移：偏移是前面所有段的长度之和。 */
const arcs = computed(() => {
  let passed = 0;
  return props.segments.map((item) => {
    const length = (item.value / total.value) * circumference.value;
    const arc = {
      ...item,
      length,
      offset: -passed,
      percent: Math.round((item.value / total.value) * 100),
    };
    passed += length;
    return arc;
  });
});

const activeArc = computed(() => (hoveredIndex.value !== null ? arcs.value[hoveredIndex.value] ?? null : null));
</script>

<template>
  <div class="flex flex-wrap items-center gap-6">
    <div class="relative shrink-0" :style="{ width: `${size}px`, height: `${size}px` }">
      <svg :viewBox="`0 0 ${size} ${size}`" class="size-full -rotate-90 overflow-visible" aria-hidden="true">
        <circle
          :cx="size / 2"
          :cy="size / 2"
          :r="radius"
          fill="none"
          stroke="var(--color-background-tertiary-default)"
          :stroke-width="thickness"
        />
        <circle
          v-for="(arc, idx) in arcs"
          :key="arc.label"
          :cx="size / 2"
          :cy="size / 2"
          :r="radius"
          fill="none"
          :stroke="arc.color"
          :stroke-width="hoveredIndex === idx ? thickness + 4 : thickness"
          :stroke-dasharray="`${Math.max(arc.length - 3, 0)} ${circumference}`"
          :stroke-dashoffset="arc.offset"
          class="cursor-pointer transition-all duration-150"
          :style="{ opacity: hoveredIndex !== null && hoveredIndex !== idx ? 0.3 : 1 }"
          @mouseenter="hoveredIndex = idx"
          @mouseleave="hoveredIndex = null"
        />
      </svg>

      <div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-0.5 px-3 text-center">
        <span class="text-title-3-semibold tabular-nums text-text-primary transition-all duration-150">
          {{ activeArc ? activeArc.value.toLocaleString() : (centerValue ?? total) }}
        </span>
        <span v-if="activeArc || centerLabel" class="truncate text-caption-1-regular text-text-tertiary">
          {{ activeArc ? `${activeArc.label} · ${activeArc.percent}%` : centerLabel }}
        </span>
      </div>
    </div>

    <ul class="flex min-w-0 flex-1 flex-col gap-1">
      <li
        v-for="(arc, idx) in arcs"
        :key="`legend-${arc.label}`"
        :class="
          cx(
            'flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 transition-colors duration-150',
            hoveredIndex === idx ? 'bg-background-secondary-default' : 'hover:bg-background-secondary-default/60',
            hoveredIndex !== null && hoveredIndex !== idx && 'opacity-55',
          )
        "
        @mouseenter="hoveredIndex = idx"
        @mouseleave="hoveredIndex = null"
      >
        <span class="size-2.5 shrink-0 rounded-full" :style="{ backgroundColor: arc.color }" />
        <span class="min-w-0 flex-1 truncate text-body-2-regular text-text-secondary">{{ arc.label }}</span>
        <span class="shrink-0 text-caption-1-regular tabular-nums text-text-tertiary">{{ arc.value.toLocaleString() }}</span>
        <span class="w-10 shrink-0 text-right text-body-2-medium tabular-nums text-text-primary">{{ arc.percent }}%</span>
      </li>
    </ul>
  </div>
</template>
