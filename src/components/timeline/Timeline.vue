<script setup lang="ts">
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import type { TimelineItem, TimelineStatus } from "./types";

/**
 * Timeline —— 审批流 / 阶段进度 / 跟进记录。
 *
 * - vertical（默认）：审批历史、合同流转、商机跟进记录；
 * - horizontal：顶部阶段步骤条（草拟 → 部门审批 → 法务 → 财务 → 生效）。
 */
withDefaults(
  defineProps<{
    items: TimelineItem[];
    mode?: "vertical" | "horizontal";
  }>(),
  { mode: "vertical" },
);

const NODE_CLASS: Record<TimelineStatus, string> = {
  done: "border-status-lime-text bg-status-lime-background text-status-lime-text",
  active: "border-accent-500 bg-accent-500 text-text-white ring-4 ring-accent-500/15",
  pending: "border-border-button-default bg-background-primary-default text-text-tertiary",
  error: "border-status-rose-text bg-status-rose-background text-status-rose-text",
};

const LINE_CLASS: Record<TimelineStatus, string> = {
  done: "bg-status-lime-text/45",
  active: "bg-accent-500/40",
  pending: "bg-separator-border",
  error: "bg-status-rose-text/40",
};

function statusOf(item: TimelineItem): TimelineStatus {
  return item.status ?? "pending";
}

function defaultIcon(status: TimelineStatus): string | null {
  if (status === "done") return "QiCharCheck";
  if (status === "error") return "QiCharMultiply";
  return null;
}
</script>

<template>
  <!-- 纵向：审批历史 / 商机跟进 -->
  <ol v-if="mode === 'vertical'" data-slot="timeline" class="flex w-full flex-col">
    <li
      v-for="(item, index) in items"
      :key="item.id ?? `${item.title}-${index}`"
      class="relative flex gap-3 pb-5 last:pb-0"
    >
      <div class="relative flex flex-col items-center">
        <span
          :class="
            cx(
              'relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full border text-caption-1-semibold transition-colors',
              NODE_CLASS[statusOf(item)],
            )
          "
        >
          <QiIcon
            v-if="item.icon ?? defaultIcon(statusOf(item))"
            :name="(item.icon ?? defaultIcon(statusOf(item)))!"
            cls="size-3.5"
          />
          <span v-else class="size-1.5 rounded-full bg-current" />
        </span>

        <span
          v-if="index !== items.length - 1"
          :class="cx('mt-1 w-px flex-1', LINE_CLASS[statusOf(item)])"
          aria-hidden="true"
        />
      </div>

      <div class="flex min-w-0 flex-1 flex-col gap-1 pt-0.5">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <div class="flex min-w-0 items-center gap-2">
            <span class="text-body-2-medium text-text-primary">{{ item.title }}</span>
            <span v-if="item.actor" class="text-caption-1-regular text-text-secondary">{{ item.actor }}</span>
          </div>
          <span v-if="item.time" class="shrink-0 text-caption-1-regular text-text-tertiary tabular-nums">
            {{ item.time }}
          </span>
        </div>
        <p v-if="item.description" class="text-body-2-regular text-pretty text-text-secondary">
          {{ item.description }}
        </p>
        <slot name="extra" :item="item" :index="index" />
      </div>
    </li>
  </ol>

  <!-- 横向：阶段进度条 -->
  <ol
    v-else
    data-slot="timeline"
    class="flex w-full items-start overflow-x-auto pb-1 [scrollbar-width:thin]"
  >
    <li
      v-for="(item, index) in items"
      :key="item.id ?? `${item.title}-${index}`"
      class="flex min-w-[116px] flex-1 flex-col gap-2"
    >
      <div class="flex items-center">
        <span
          :class="
            cx(
              'flex size-6 shrink-0 items-center justify-center rounded-full border text-caption-1-semibold transition-colors',
              NODE_CLASS[statusOf(item)],
            )
          "
        >
          <QiIcon
            v-if="item.icon ?? defaultIcon(statusOf(item))"
            :name="(item.icon ?? defaultIcon(statusOf(item)))!"
            cls="size-3.5"
          />
          <span v-else>{{ index + 1 }}</span>
        </span>
        <span
          v-if="index !== items.length - 1"
          :class="cx('mx-2 h-0.5 flex-1 rounded-full', LINE_CLASS[statusOf(item)])"
          aria-hidden="true"
        />
      </div>

      <div class="flex flex-col gap-0.5 pr-3">
        <span
          :class="
            cx(
              'truncate text-body-2-medium',
              statusOf(item) === 'pending' ? 'text-text-tertiary' : 'text-text-primary',
            )
          "
        >
          {{ item.title }}
        </span>
        <span v-if="item.actor || item.time" class="truncate text-caption-1-regular text-text-tertiary tabular-nums">
          {{ [item.actor, item.time].filter(Boolean).join(" · ") }}
        </span>
      </div>
    </li>
  </ol>
</template>
