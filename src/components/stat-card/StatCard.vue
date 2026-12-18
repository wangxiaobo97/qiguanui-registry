<script setup lang="ts">
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";

/**
 * KPI 卡。四个数字并排时，只有数值本身需要大字号 —— 标签和变化量都压到
 * caption，眼睛才能一眼扫到 128 万，而不是先读到「较上期」。
 *
 * 涨跌色按中文语境：涨用 rose、跌用 lime。图标只是方向的辅助，颜色才是
 * 主要信号，所以 `trend` 不传时不画箭头也不上色 —— 有些指标（当前在线数）
 * 本来就没有方向，硬给一个绿色箭头是假的。
 */
withDefaults(
  defineProps<{
    label: string;
    /** 已经格式化好的值。卡不认识业务单位，别在这里传数字。 */
    value: string;
    /** 变化量文案，如「+12.4%」；不传就不画这一行。 */
    delta?: string;
    trend?: "up" | "down" | "flat";
    hint?: string;
    /** 图标名，见 components/icon/icons.json。 */
    icon?: string;
  }>(),
  { trend: "flat" },
);
</script>

<template>
  <div
    class="flex flex-col gap-3 rounded-2xl border border-border-card bg-background-primary-default p-4 transition-colors duration-150 hover:border-border-button-hover"
  >
    <div class="flex items-center justify-between gap-2">
      <span class="truncate text-body-2-regular text-text-secondary">{{ label }}</span>
      <span
        v-if="icon"
        class="flex size-8 shrink-0 items-center justify-center rounded-xl bg-background-inner-default"
      >
        <QiIcon :name="icon" cls="size-[18px] text-foreground-icon-secondary" />
      </span>
    </div>

    <p class="text-title-2-semibold tabular-nums text-text-primary">{{ value }}</p>

    <div class="flex items-center gap-1.5">
      <template v-if="delta">
        <span
          :class="
            cx(
              'inline-flex items-center gap-0.5 text-caption-1-medium tabular-nums',
              trend === 'up'
                ? 'text-status-rose-text'
                : trend === 'down'
                  ? 'text-status-lime-text'
                  : 'text-text-tertiary',
            )
          "
        >
          <QiIcon
            v-if="trend !== 'flat'"
            :name="trend === 'up' ? 'QiArrowUp' : 'QiArrowDown'"
            cls="size-3 shrink-0"
          />
          {{ delta }}
        </span>
        <span v-if="hint" class="truncate text-caption-1-regular text-text-tertiary">{{ hint }}</span>
      </template>
      <span v-else-if="hint" class="truncate text-caption-1-regular text-text-tertiary">{{ hint }}</span>
    </div>
  </div>
</template>
