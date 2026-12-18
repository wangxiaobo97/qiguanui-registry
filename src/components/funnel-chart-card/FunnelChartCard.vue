<script setup lang="ts">
import { computed, ref } from "vue";
import { cx } from "@/lib/cx";

/**
 * FunnelChartCard —— 转化漏斗图卡（对照 BoardUI FunnelChartCard）。
 *
 * 适合商机阶段转化、风控告警到处置闭环、注册激活漏斗，自动计算总转化率与相邻阶段转化率。
 */
export interface FunnelStage {
  label: string;
  value: number;
  displayValue?: string;
}

const props = defineProps<{
  title: string;
  description?: string;
  stages: FunnelStage[];
}>();

const firstVal = computed(() => Math.max(1, props.stages[0]?.value ?? 1));
const overallRate = computed(() => {
  if (props.stages.length < 2) return 100;
  const last = props.stages[props.stages.length - 1]?.value ?? 0;
  return Number(((last / firstVal.value) * 100).toFixed(1));
});

const BAR_SHADES = [
  "bg-accent-600",
  "bg-accent-500",
  "bg-accent-400",
  "bg-accent-300",
  "bg-accent-200",
];

const hoveredIdx = ref<number | null>(null);

function stepRate(idx: number): string {
  if (idx === 0) return "100%";
  const prev = Math.max(1, props.stages[idx - 1]?.value ?? 1);
  return `${Math.round((props.stages[idx].value / prev) * 100)}%`;
}

function overallStageRate(idx: number): string {
  return `${Number(((props.stages[idx].value / firstVal.value) * 100).toFixed(1))}%`;
}
</script>

<template>
  <section
    data-slot="funnel-chart-card"
    class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5 shadow-xs"
  >
    <header class="flex items-start justify-between gap-2">
      <div class="flex flex-col gap-0.5">
        <h3 class="text-headline-semibold text-text-primary">{{ title }}</h3>
        <p v-if="description" class="text-caption-1-regular text-text-tertiary">{{ description }}</p>
      </div>
      <div class="flex flex-col items-end">
        <span class="text-title-2-semibold tabular-nums text-text-primary">{{ overallRate }}%</span>
        <span class="text-caption-1-regular text-text-tertiary">总转化率</span>
      </div>
    </header>

    <div class="flex flex-col gap-1.5">
      <div
        v-for="(stage, idx) in stages"
        :key="stage.label"
        :class="
          cx(
            '-mx-2 flex cursor-pointer flex-col gap-1.5 rounded-xl px-2 py-2 transition-all duration-150',
            hoveredIdx === idx && 'bg-background-secondary-default/80',
            hoveredIdx !== null && hoveredIdx !== idx && 'opacity-55',
          )
        "
        @mouseenter="hoveredIdx = idx"
        @mouseleave="hoveredIdx = null"
      >
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="text-body-medium text-text-primary">{{ stage.label }}</span>
            <span
              v-if="idx > 0"
              class="rounded-md bg-background-secondary-default px-1.5 py-0.5 text-caption-1-medium tabular-nums text-text-secondary"
            >
              较上步 {{ stepRate(idx) }}
            </span>
            <span
              v-if="hoveredIdx === idx"
              class="rounded-md bg-accent-50 px-1.5 py-0.5 text-caption-1-medium tabular-nums text-accent-600 dark:bg-accent-950/70 dark:text-accent-400"
            >
              总留存 {{ overallStageRate(idx) }}
            </span>
          </div>
          <span class="text-body-semibold tabular-nums text-text-primary">
            {{ stage.displayValue ?? stage.value.toLocaleString() }}
          </span>
        </div>

        <div class="h-3 w-full overflow-hidden rounded-full bg-background-secondary-default">
          <div
            :class="
              cx(
                'h-full rounded-full transition-all duration-200',
                BAR_SHADES[idx % BAR_SHADES.length],
                hoveredIdx === idx && 'brightness-105',
              )
            "
            :style="{ width: `${Math.max(6, Math.round((stage.value / firstVal) * 100))}%` }"
          />
        </div>
      </div>
    </div>
  </section>
</template>
