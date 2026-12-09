<script setup lang="ts">
import { computed } from "vue";
import { cx } from "@/lib/cx";
import QiIcon from "@/components/icon/QiIcon.vue";

/**
 * Table —— 对应 React 版 components/base/table。
 *
 * React 版是 react-aria 的集合组件（Column/Row/Cell 靠构建期内省），
 * Vue 侧没有这层运行时，所以改成「列配置 + 行数据 + 单元格插槽」：
 * 语义（table/th/td）与样式（.bui-table）完全一致。
 *
 * 用法：
 *   <Table :columns="cols" :rows="rows" row-key="id">
 *     <template #cell-status="{ row }"><Chip>{{ row.status }}</Chip></template>
 *   </Table>
 *
 * 表头默认渲染 col.label，需要放控件（全选复选框）时用 #head-<key> 覆盖。
 */
import type { TableColumn } from "./types";

const props = withDefaults(
  defineProps<{
    columns: TableColumn[];
    rows: Record<string, unknown>[];
    rowKey?: string;
    size?: "sm" | "md";
    /** 行悬停变色（只读表不要开，避免暗示可点）。 */
    hoverable?: boolean;
    emptyText?: string;
    sortKey?: string;
    sortDirection?: "asc" | "desc";
    /** 底部合计行，按列 key 映射显示值（如 `{ name: "合计", amount: "¥518,200" }`）。 */
    summary?: Record<string, string | number>;
  }>(),
  { rowKey: "id", size: "md", hoverable: false, emptyText: "暂无数据", sortKey: "", sortDirection: "asc" },
);

const emit = defineEmits<{ sort: [key: string] }>();

const alignClass = (align?: string) =>
  align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left";

function stickyClass(sticky?: boolean | "left" | "right", isHead = false) {
  if (!sticky) return "";
  const side = sticky === "left" ? "bui-sticky-col-left" : "bui-sticky-col";
  return cx(side, isHead && "bui-sticky-col-head");
}
</script>

<template>
  <div class="w-full overflow-x-auto">
    <table :class="cx('bui-table', size === 'sm' && 'bui-table-sm')">
      <thead>
        <tr>
          <th
            v-for="col in columns"
            :key="col.key"
            :class="cx(alignClass(col.align), col.sortable && 'is-sortable', stickyClass(col.sticky, true))"
            :style="col.width ? { width: col.width } : undefined"
            @click="col.sortable && emit('sort', col.key)"
          >
            <slot :name="`head-${col.key}`" :column="col">
              <span class="inline-flex items-center gap-1">
                {{ col.label }}
                <QiIcon
                  v-if="col.sortable"
                  :name="sortKey === col.key ? (sortDirection === 'asc' ? 'QiArrowUp' : 'QiArrowDown') : 'QiArrowUpDown'"
                  cls="size-3.5 shrink-0 opacity-60"
                />
              </span>
            </slot>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in rows"
          :key="String(row[rowKey])"
          :class="cx(hoverable && 'is-hoverable')"
        >
          <td
            v-for="col in columns"
            :key="col.key"
            :class="cx(alignClass(col.align), stickyClass(col.sticky))"
          >
            <slot :name="`cell-${col.key}`" :row="row">
              {{ row[col.key] }}
            </slot>
          </td>
        </tr>
        <tr v-if="rows.length === 0">
          <td :colspan="columns.length" class="py-10 text-center text-body-medium text-text-tertiary">
            {{ emptyText }}
          </td>
        </tr>
      </tbody>
      <tfoot v-if="summary">
        <tr class="bui-table-summary">
          <td
            v-for="col in columns"
            :key="col.key"
            :class="cx(alignClass(col.align), stickyClass(col.sticky), 'tabular-nums')"
          >
            <slot :name="`summary-${col.key}`" :value="summary[col.key]">
              {{ summary[col.key] ?? "" }}
            </slot>
          </td>
        </tr>
      </tfoot>
    </table>
  </div>
</template>
