<script setup lang="ts">
import Chip from "@/components/chip/Chip.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import type { DetailBadge, DetailStat } from "./types";

/**
 * 详情页头卡：是谁 → 什么状态 → 关键数字 → 能做什么。
 *
 * 详情页最难的不是信息不够，而是信息平铺。头卡只放「第一眼要判断的四件事」：
 * 标题、状态、两到四个数字、主操作。剩下的字段一律留在下面分组的卡片里，
 * 否则头卡会变成长表单，扫读就失效了。
 *
 * `#tabs` 故意放在头卡外面：标签栏属于页面，不属于「这张卡」，
 * 塞进卡里会让下一条分隔线和卡片的描边挤在一起。
 */
withDefaults(
  defineProps<{
    title: string;
    /** 标题下一行，通常拼「客户 · 编号 · 更新时间」。 */
    subtitle?: string;
    /** 左侧方形标识里的字，取名称首字。 */
    avatarText?: string;
    badges?: DetailBadge[];
    /** 头卡底部的数字行，2 个或 4 个最好看。 */
    stats?: DetailStat[];
    /** 返回上一级的链接；不传则不画返回行。 */
    backHref?: string;
    backLabel?: string;
  }>(),
  { badges: () => [], stats: () => [], backLabel: "返回" },
);
</script>

<template>
  <div class="flex flex-col gap-5">
    <a
      v-if="backHref"
      :href="backHref"
      class="inline-flex w-fit items-center gap-1 rounded-md text-caption-1-medium text-text-tertiary transition-colors hover:text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
    >
      <QiIcon name="QiArrowLeft" cls="size-3.5 shrink-0" />
      {{ backLabel }}
    </a>

    <section class="flex flex-col gap-4 rounded-2xl border border-border-card bg-background-primary-default p-5">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div class="flex min-w-0 items-start gap-3">
          <span
            v-if="avatarText"
            class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-background-secondary-default text-title-3-semibold text-text-secondary"
          >
            {{ avatarText }}
          </span>

          <div class="flex min-w-0 flex-col gap-1">
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="text-title-2-semibold text-text-primary">{{ title }}</h1>
              <slot name="badges">
                <Chip
                  v-for="badge in badges"
                  :key="badge.label"
                  :color="badge.color ?? 'neutral'"
                  variant="caption"
                >
                  {{ badge.label }}
                </Chip>
              </slot>
            </div>
            <p v-if="subtitle" class="text-body-2-regular text-text-secondary">{{ subtitle }}</p>
          </div>
        </div>

        <div v-if="$slots.actions" class="flex items-center gap-2">
          <slot name="actions" />
        </div>
      </div>

      <div
        v-if="stats.length || $slots.stats"
        class="grid grid-cols-2 gap-4 border-t border-separator-border pt-4 md:grid-cols-4"
      >
        <slot name="stats">
          <div v-for="stat in stats" :key="stat.label" class="flex min-w-0 flex-col gap-0.5">
            <span class="text-caption-1-regular text-text-tertiary">{{ stat.label }}</span>
            <span class="flex items-center gap-1.5">
              <QiIcon v-if="stat.icon" :name="stat.icon" cls="size-4 shrink-0 text-foreground-icon-secondary" />
              <span class="truncate text-title-3-semibold tabular-nums text-text-primary">{{ stat.value }}</span>
            </span>
          </div>
        </slot>
      </div>
    </section>

    <slot name="tabs" />

    <slot />
  </div>
</template>
