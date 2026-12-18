<script setup lang="ts">
import { computed, ref } from "vue";
import { cx } from "@/lib/cx";

/**
 * ContributionsCard —— 活动热力图卡（对照 BoardUI ContributionsCard）。
 *
 * 顶部大数字 + 增长胶囊 + 4 格汇总指标 + 周期切换 + 矩阵点阵热力图，
 * 适合展示规则命中热度、AI 调用活跃度、团队审批贡献。
 */
export interface ContributionMetric {
  label: string;
  value: string;
}

export interface ContributionCell {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

const props = withDefaults(
  defineProps<{
    title?: string;
    total: string | number;
    delta?: string;
    metrics?: ContributionMetric[];
    cells: ContributionCell[];
    tone?: "violet" | "emerald" | "blue";
    ranges?: string[];
  }>(),
  {
    title: "今年活跃度",
    tone: "violet",
    metrics: () => [],
    ranges: () => ["每周", "每月", "每年"],
  },
);

const activeRange = ref(props.ranges[1] ?? props.ranges[0] ?? "每月");
const hovered = ref<ContributionCell | null>(null);

const LEVEL_TONES: Record<NonNullable<typeof props.tone>, string[]> = {
  violet: [
    "bg-background-secondary-default",
    "bg-violet-200 dark:bg-violet-950/80",
    "bg-violet-300 dark:bg-violet-800",
    "bg-violet-500 dark:bg-violet-600",
    "bg-violet-700 dark:bg-violet-400",
  ],
  emerald: [
    "bg-background-secondary-default",
    "bg-emerald-200 dark:bg-emerald-950/80",
    "bg-emerald-300 dark:bg-emerald-800",
    "bg-emerald-500 dark:bg-emerald-600",
    "bg-emerald-700 dark:bg-emerald-400",
  ],
  blue: [
    "bg-background-secondary-default",
    "bg-accent-100 dark:bg-accent-950/80",
    "bg-accent-300 dark:bg-accent-800",
    "bg-accent-500 dark:bg-accent-600",
    "bg-accent-700 dark:bg-accent-400",
  ],
};

/** 将一维 cells 按 7 行切分为列（每列代表一周）。 */
const weeks = computed(() => {
  const cols: ContributionCell[][] = [];
  for (let i = 0; i < props.cells.length; i += 7) {
    cols.push(props.cells.slice(i, i + 7));
  }
  return cols;
});

const MONTHS = ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"];
</script>

<template>
  <section
    data-slot="contributions-card"
    class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5 shadow-xs"
  >
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div class="flex flex-col gap-1">
        <span class="text-headline-semibold text-text-primary">{{ title }}</span>
        <div class="flex items-center gap-2">
          <span class="text-title-1-semibold tabular-nums text-text-primary">{{ total }}</span>
          <span
            v-if="delta"
            class="rounded-lg bg-status-lime-background px-2 py-0.5 text-caption-1-medium tabular-nums text-status-lime-text"
          >
            {{ delta }}
          </span>
        </div>
      </div>

      <div v-if="ranges.length" class="flex items-center gap-1 rounded-xl bg-background-secondary-default p-1">
        <button
          v-for="r in ranges"
          :key="r"
          type="button"
          :class="
            cx(
              'cursor-pointer rounded-lg px-2.5 py-1 text-caption-1-medium transition-colors',
              activeRange === r
                ? 'bg-background-primary-default text-text-primary shadow-xs'
                : 'text-text-secondary hover:text-text-primary',
            )
          "
          @click="activeRange = r"
        >
          {{ r }}
        </button>
      </div>
    </div>

    <!-- 4 格汇总指标条 -->
    <dl v-if="metrics.length" class="grid grid-cols-2 gap-3 rounded-xl bg-background-muted p-3 sm:grid-cols-4">
      <div v-for="m in metrics" :key="m.label" class="flex flex-col gap-0.5">
        <dd class="text-body-semibold tabular-nums text-text-primary">{{ m.value }}</dd>
        <dt class="truncate text-caption-1-regular text-text-tertiary">{{ m.label }}</dt>
      </div>
    </dl>

    <!-- 矩阵点阵热力图 -->
    <div class="flex flex-col gap-2">
      <div class="flex items-center justify-between gap-2 text-caption-1-regular text-text-tertiary">
        <span>活动热力分布</span>
        <span class="tabular-nums text-text-secondary">
          {{ hovered ? `${hovered.date} · ${hovered.count} 次` : "悬停色块查看明细" }}
        </span>
      </div>

      <div class="overflow-x-auto pb-1">
        <div class="inline-flex gap-1.5">
          <div v-for="(week, wi) in weeks" :key="wi" class="flex flex-col gap-1.5">
            <span
              v-for="cell in week"
              :key="cell.date"
              :title="`${cell.date}：${cell.count} 次`"
              :class="
                cx(
                  'size-3.5 cursor-pointer rounded-[4px] transition-all duration-150 hover:scale-125 hover:ring-2 hover:ring-accent-500/60',
                  LEVEL_TONES[tone][cell.level],
                  hovered && hovered.date === cell.date && 'scale-125 ring-2 ring-accent-500/60',
                )
              "
              @mouseenter="hovered = cell"
              @mouseleave="hovered = null"
            />
          </div>
        </div>
      </div>

      <div class="flex items-center justify-between text-caption-1-regular text-text-tertiary">
        <div class="hidden gap-4 sm:flex">
          <span v-for="m in MONTHS.slice(0, Math.min(12, Math.max(4, Math.floor(weeks.length / 2))))" :key="m">
            {{ m }}
          </span>
        </div>
        <div class="ms-auto flex items-center gap-1">
          <span>低</span>
          <span
            v-for="lv in [0, 1, 2, 3, 4] as const"
            :key="lv"
            :class="cx('size-3 rounded-[3px]', LEVEL_TONES[tone][lv])"
          />
          <span>高</span>
        </div>
      </div>
    </div>
  </section>
</template>
