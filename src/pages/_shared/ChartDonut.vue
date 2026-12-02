<script setup lang="ts">
import { computed } from "vue";

/**
 * 环形占比图。用 stroke-dasharray 分段，不做 path 布尔运算 ——
 * 中空的那个洞本来就要留白，两层描边比裁出扇形简单。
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

const total = computed(() => props.segments.reduce((sum, item) => sum + item.value, 0) || 1);

const radius = computed(() => (props.size - props.thickness) / 2);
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
</script>

<template>
  <div class="flex flex-wrap items-center gap-6">
    <div class="relative shrink-0" :style="{ width: `${size}px`, height: `${size}px` }">
      <svg :viewBox="`0 0 ${size} ${size}`" class="size-full -rotate-90" aria-hidden="true">
        <circle
          :cx="size / 2"
          :cy="size / 2"
          :r="radius"
          fill="none"
          stroke="var(--color-background-tertiary-default)"
          :stroke-width="thickness"
        />
        <circle
          v-for="arc in arcs"
          :key="arc.label"
          :cx="size / 2"
          :cy="size / 2"
          :r="radius"
          fill="none"
          :stroke="arc.color"
          :stroke-width="thickness"
          :stroke-dasharray="`${Math.max(arc.length - 3, 0)} ${circumference}`"
          :stroke-dashoffset="arc.offset"
        />
      </svg>

      <div class="absolute inset-0 flex flex-col items-center justify-center gap-0.5">
        <span class="text-title-3-semibold text-text-primary tabular-nums">{{ centerValue ?? total }}</span>
        <span v-if="centerLabel" class="text-caption-1-regular text-text-tertiary">{{ centerLabel }}</span>
      </div>
    </div>

    <ul class="flex min-w-0 flex-1 flex-col gap-2">
      <li v-for="arc in arcs" :key="`legend-${arc.label}`" class="flex items-center gap-2">
        <span class="size-2 shrink-0 rounded-full" :style="{ backgroundColor: arc.color }" />
        <span class="min-w-0 flex-1 truncate text-body-2-regular text-text-secondary">{{ arc.label }}</span>
        <span class="shrink-0 text-body-2-medium text-text-primary tabular-nums">{{ arc.percent }}%</span>
      </li>
    </ul>
  </div>
</template>
