<script setup lang="ts">
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";

/**
 * Result —— 操作结果反馈页块：提交成功、批量导入完成、权限受限或异常兜底。
 *
 *   <Result status="success" title="批量导入完成" description="成功写入 124 条客户记录。">
 *     <template #extra><Button>查看台账</Button></template>
 *   </Result>
 */
const props = withDefaults(
  defineProps<{
    status?: "success" | "info" | "warning" | "error";
    title: string;
    description?: string;
    icon?: string;
  }>(),
  {
    status: "success",
  },
);

const STATUS_META = {
  success: { icon: "QiCircleCheck", wrap: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400" },
  info: { icon: "QiInformation", wrap: "bg-accent-50 text-accent-600 dark:bg-accent-950/60 dark:text-accent-400" },
  warning: { icon: "QiWarningAlert", wrap: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400" },
  error: { icon: "QiCircleWarning", wrap: "bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400" },
} as const;
</script>

<template>
  <section
    data-slot="result"
    class="flex flex-col items-center justify-center gap-4 px-6 py-10 text-center"
  >
    <span :class="cx('flex size-14 items-center justify-center rounded-2xl', STATUS_META[props.status].wrap)">
      <QiIcon :name="icon ?? STATUS_META[props.status].icon" cls="size-7" />
    </span>

    <div class="flex max-w-md flex-col gap-1.5">
      <h2 class="text-title-2-semibold text-text-primary">{{ title }}</h2>
      <p v-if="description" class="text-body-2-regular leading-relaxed text-text-secondary">
        {{ description }}
      </p>
    </div>

    <div v-if="$slots.extra" class="flex flex-wrap items-center justify-center gap-2.5 pt-1">
      <slot name="extra" />
    </div>

    <div
      v-if="$slots.default"
      class="mt-2 w-full max-w-xl rounded-2xl border border-separator-border bg-background-muted p-4 text-left"
    >
      <slot />
    </div>
  </section>
</template>
