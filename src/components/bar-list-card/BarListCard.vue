<script setup lang="ts">
import { computed, ref } from "vue";
import { cx } from "@/lib/cx";

/**
 * BarListCard —— 占比条排名卡（对照 BoardUI BarListCard）。
 *
 * 适合展示规则命中 Top5、渠道来源占比、客户贡献排名等横向对比明细。
 */
export interface BarListItem {
  name: string;
  value: number;
  displayValue?: string;
  hint?: string;
}

const props = withDefaults(
  defineProps<{
    title: string;
    description?: string;
    items: BarListItem[];
    tone?: "blue" | "emerald" | "violet" | "amber";
  }>(),
  {
    tone: "blue",
  },
);

const maxVal = computed(() => Math.max(1, ...props.items.map((i) => i.value)));
const totalVal = computed(() => props.items.reduce((sum, i) => sum + i.value, 0) || 1);

const hoveredIdx = ref<number | null>(null);

const BAR_CLASS: Record<NonNullable<typeof props.tone>, string> = {
  blue: "bg-accent-100 dark:bg-accent-950/70",
  emerald: "bg-emerald-100 dark:bg-emerald-950/70",
  violet: "bg-violet-100 dark:bg-violet-950/70",
  amber: "bg-amber-100 dark:bg-amber-950/70",
};

const BAR_HOVER_CLASS: Record<NonNullable<typeof props.tone>, string> = {
  blue: "bg-accent-200/90 dark:bg-accent-900/80",
  emerald: "bg-emerald-200/90 dark:bg-emerald-900/80",
  violet: "bg-violet-200/90 dark:bg-violet-900/80",
  amber: "bg-amber-200/90 dark:bg-amber-900/80",
};
</script>

<template>
  <section
    data-slot="bar-list-card"
    class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5 shadow-xs"
  >
    <header class="flex items-start justify-between gap-2">
      <div class="flex flex-col gap-0.5">
        <h3 class="text-headline-semibold text-text-primary">{{ title }}</h3>
        <p v-if="description" class="text-caption-1-regular text-text-tertiary">{{ description }}</p>
      </div>
      <slot name="action" />
    </header>

    <ul class="flex flex-col gap-2">
      <li
        v-for="(item, idx) in items"
        :key="item.name"
        :class="
          cx(
            'relative cursor-pointer overflow-hidden rounded-xl border border-transparent bg-background-muted/60 transition-all duration-150',
            hoveredIdx === idx && 'border-border-button-hover bg-background-muted shadow-xs',
            hoveredIdx !== null && hoveredIdx !== idx && 'opacity-60',
          )
        "
        @mouseenter="hoveredIdx = idx"
        @mouseleave="hoveredIdx = null"
      >
        <div
          aria-hidden="true"
          :class="
            cx(
              'absolute inset-y-0 left-0 rounded-xl transition-all duration-200',
              hoveredIdx === idx ? BAR_HOVER_CLASS[tone] : BAR_CLASS[tone],
            )
          "
          :style="{ width: `${Math.max(8, Math.round((item.value / maxVal) * 100))}%` }"
        />
        <div class="relative flex items-center justify-between gap-3 px-3 py-2">
          <div class="flex min-w-0 items-center gap-2">
            <span class="w-5 shrink-0 font-mono text-caption-1-medium tabular-nums text-text-tertiary">
              {{ idx + 1 }}
            </span>
            <span class="truncate text-body-medium text-text-primary">{{ item.name }}</span>
            <span v-if="item.hint" class="hidden truncate text-caption-1-regular text-text-tertiary sm:inline">
              {{ item.hint }}
            </span>
          </div>

          <div class="flex shrink-0 items-center gap-2.5 tabular-nums">
            <span class="text-body-semibold text-text-primary">
              {{ item.displayValue ?? item.value.toLocaleString() }}
            </span>
            <span class="w-12 text-right text-caption-1-regular text-text-secondary">
              {{ Math.round((item.value / totalVal) * 100) }}%
            </span>
          </div>
        </div>
      </li>
    </ul>
  </section>
</template>
