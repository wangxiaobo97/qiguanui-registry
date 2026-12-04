<script setup lang="ts">
/**
 * 筛选栏：一行放搜索、筛选控件、选中后的批量动作，以及右侧的页面级动作。
 *
 * 它只是一行布局，不带边框和底色 —— 放进 RecordTable 的 `#toolbar`、或者
 * 放进 flush 的 Panel 顶部，都由容器决定分隔线在哪里。自己画一条边，
 * 嵌进卡片时就会和卡片的边线差 1px，看起来像没对齐。
 *
 * 「已选 N 条」写在这里而不是页面里：它和批量按钮是同一件事的两半，
 * 分开写必然有一边忘了更新。传 `selected-count` 就出现，为 0 时整段消失。
 */
withDefaults(
  defineProps<{
    /** 已选行数；大于 0 时才显示「已选 N 条」和 `#bulk` 插槽。 */
    selectedCount?: number;
    /** 选中计数的单位，如「条」「行」「项」。 */
    unit?: string;
  }>(),
  { selectedCount: 0, unit: "条" },
);
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <div class="flex min-w-0 flex-1 flex-wrap items-center gap-3">
      <slot />
    </div>

    <template v-if="selectedCount > 0">
      <span class="whitespace-nowrap text-caption-1-regular text-text-secondary">
        已选 {{ selectedCount }} {{ unit }}
      </span>
      <div class="flex flex-wrap items-center gap-2">
        <slot name="bulk" :count="selectedCount" />
      </div>
    </template>

    <div v-if="$slots.actions" class="flex items-center gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>
