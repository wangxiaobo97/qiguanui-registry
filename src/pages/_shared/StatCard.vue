<script setup lang="ts">
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";

/**
 * KPI 卡。四个数字并排时，只有数值本身需要大字号 —— 标签和变化量都压到
 * caption，眼睛才能一眼扫到 128 万而不是「较上期」。
 */
withDefaults(
  defineProps<{
    label: string;
    value: string;
    /** 变化量文案，如「+12.4%」；不传就不画这一行。 */
    delta?: string;
    trend?: "up" | "down" | "flat";
    hint?: string;
    icon?: string;
  }>(),
  { trend: "flat" },
);
</script>

<template>
  <div class="flex flex-col gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-4">
    <div class="flex items-center justify-between gap-2">
      <span class="truncate text-body-2-regular text-text-secondary">{{ label }}</span>
      <span v-if="icon" class="flex size-7 shrink-0 items-center justify-center rounded-lg bg-background-tertiary-default">
        <QiIcon :name="icon" cls="size-4 text-foreground-icon-secondary" />
      </span>
    </div>

    <p class="text-title-2-semibold text-text-primary tabular-nums">{{ value }}</p>

    <div class="flex items-center gap-1.5">
      <template v-if="delta">
        <span
          :class="
            cx(
              'inline-flex items-center gap-0.5 text-caption-1-medium tabular-nums',
              trend === 'up' ? 'text-status-rose-text' : trend === 'down' ? 'text-status-lime-text' : 'text-text-tertiary',
            )
          "
        >
          <QiIcon
            v-if="trend !== 'flat'"
            :name="trend === 'up' ? 'QiArrowUp' : 'QiArrowDown'"
            cls="size-3"
          />
          {{ delta }}
        </span>
        <span v-if="hint" class="truncate text-caption-1-regular text-text-tertiary">{{ hint }}</span>
      </template>
      <span v-else-if="hint" class="truncate text-caption-1-regular text-text-tertiary">{{ hint }}</span>
    </div>
  </div>
</template>
