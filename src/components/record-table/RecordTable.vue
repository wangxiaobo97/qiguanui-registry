<script setup lang="ts">
import { computed, ref, useSlots, watch } from "vue";
import Checkbox from "@/components/checkbox/Checkbox.vue";
import Pagination from "@/components/pagination/Pagination.vue";
import Table from "@/components/table/Table.vue";
import TableColumnSettings from "@/components/table/TableColumnSettings.vue";
import type { TableColumn, TableDensity } from "@/components/table/types";
import Panel from "@/components/panel/Panel.vue";
import { cx } from "@/lib/cx";

/**
 * 台账表：卡片 + 工具栏 + 表格 + 多选 + 分页 + 窄屏卡片列表。
 *
 * 为什么不直接用 Table：Table 只负责「列配置 + 行数据」，一个真实的台账页
 * 还要工具栏、全选、批量动作、分页、窄屏换卡，这五件事在 6 个页面里各写了
 * 一遍，行高和内边距已经开始分叉。这里把它们收成一处。
 *
 * 三个刻意的取舍：
 *
 * 1. **分页要显式开，但开了就一直在。** `pageSize` 不传就不分页；传了之后
 *    哪怕只有一页也画出分页器 —— 台账的页脚是「一共多少条、现在第几页」，
 *    不是「能不能翻」。一页时箭头置灰，位置不跳，翻页器不会忽隐忽现。
 * 2. **选中态是受控的。** 选中集合归页面所有（批量删除、导出都要读它），
 *    组件只发 `update:modelValue`。内部存一份会让「跨页选中」立刻失真。
 * 3. **窄屏卡片用插槽，不猜字段。** 8 列表格在 390 宽下只能横滑，但哪些
 *    字段值得留、怎么排，只有页面自己知道；给 `#card` 就渲染卡片列表，
 *    不给就保留横滑表格。
 */
const props = withDefaults(
  defineProps<{
    columns: TableColumn[];
    rows: Record<string, unknown>[];
    /** 行主键字段名。 */
    rowKey?: string;
    /** 是否显示多选列。 */
    selectable?: boolean;
    /** 选中的主键集合，配合 `v-model`。 */
    modelValue?: string[];
    /** 当前页（从 1 开始），配合 `v-model:page`。 */
    page?: number;
    /** 每页行数。传 0 或省略表示不分页。 */
    pageSize?: number;
    /** 行总数。服务端分页时传它（此时 rows 只放当前页，不再切片）。 */
    total?: number;
    /** 行悬停变色。只读表不要开，避免暗示可点。 */
    hoverable?: boolean;
    emptyText?: string;
    sortKey?: string;
    sortDirection?: "asc" | "desc";
    /** 底部合计行（透传给 Table）。 */
    summary?: Record<string, string | number>;
    /** 是否启用列自定义（显隐、拖拽调序、一键密度切换），默认开启。 */
    customizable?: boolean;
    /** 是否启用表头列宽拖拽，默认开启。 */
    resizable?: boolean;
    /** 持久化键名（设置后列序/显隐/列宽/密度存入 localStorage）。 */
    storageKey?: string;
  }>(),
  {
    rowKey: "id",
    selectable: false,
    modelValue: () => [],
    page: 1,
    pageSize: 0,
    total: 0,
    hoverable: true,
    emptyText: "没有符合条件的数据",
    sortKey: "",
    sortDirection: "asc",
    customizable: true,
    resizable: true,
    storageKey: "",
  },
);

const emit = defineEmits<{
  "update:modelValue": [string[]];
  "update:page": [number];
  sort: [key: string];
}>();

const slots = useSlots();
const tableRef = ref<InstanceType<typeof Table> | null>(null);

const rowCount = computed(() => (props.total > 0 ? props.total : props.rows.length));
const totalPages = computed(() =>
  props.pageSize > 0 ? Math.max(1, Math.ceil(rowCount.value / props.pageSize)) : 1,
);
const currentPage = computed(() => Math.min(Math.max(props.page, 1), totalPages.value));

/** 本地分页时才切片；给了 total 说明 rows 已经是当前页。 */
const viewRows = computed(() => {
  if (props.pageSize <= 0 || props.total > 0) return props.rows;
  const start = (currentPage.value - 1) * props.pageSize;
  return props.rows.slice(start, start + props.pageSize);
});

const viewIds = computed(() => viewRows.value.map((row) => String(row[props.rowKey])));
const allChecked = computed(
  () => viewIds.value.length > 0 && viewIds.value.every((id) => props.modelValue.includes(id)),
);
const someChecked = computed(
  () => !allChecked.value && viewIds.value.some((id) => props.modelValue.includes(id)),
);

function toggleAll(value: boolean | "indeterminate") {
  if (value === true) {
    emit("update:modelValue", [...new Set([...props.modelValue, ...viewIds.value])]);
  } else {
    const drop = new Set(viewIds.value);
    emit(
      "update:modelValue",
      props.modelValue.filter((id) => !drop.has(id)),
    );
  }
}

function toggleOne(id: string, value: boolean | "indeterminate") {
  emit(
    "update:modelValue",
    value === true ? [...new Set([...props.modelValue, id])] : props.modelValue.filter((item) => item !== id),
  );
}

/** 数据变少后停在空页上，是分页最常见的一种「页面看起来坏了」。 */
watch(totalPages, (next) => {
  if (props.page > next) emit("update:page", next);
});

const pageProxy = computed({
  get: () => currentPage.value,
  set: (value: number) => emit("update:page", value),
});

/** 多选列插在最前；消费方传进来的列不动。 */
const tableColumns = computed<TableColumn[]>(() =>
  props.selectable
    ? [{ key: "__select", label: "", width: "44px" }, ...props.columns]
    : props.columns,
);

const rangeStart = computed(() =>
  rowCount.value === 0 ? 0 : (currentPage.value - 1) * (props.pageSize || rowCount.value) + 1,
);
const rangeEnd = computed(() =>
  props.pageSize > 0 ? Math.min(currentPage.value * props.pageSize, rowCount.value) : rowCount.value,
);

/** `#card` / `#toolbar` / `#footer` 由本组件消费，其余透传给 Table。 */
const passthrough = computed(() =>
  Object.keys(slots).filter((name) => !["card", "toolbar", "footer"].includes(name)),
);
</script>

<template>
  <Panel flush>
    <div v-if="$slots.toolbar" class="flex flex-wrap items-center gap-2.5 border-b border-separator-border px-4 py-3">
      <div class="min-w-0 flex-1">
        <slot name="toolbar" />
      </div>
      <!-- 零额外行：直接拼在现有工具栏最右侧，提供一键密度切换 + 列顺序/显隐设置 -->
      <TableColumnSettings
        v-if="customizable && tableRef"
        mode="toolbar"
        size="medium"
        class="shrink-0"
        :columns="tableRef.configurableColumns"
        :hidden-keys="tableRef.hiddenKeys"
        :density="(tableRef.density as TableDensity)"
        :customized="tableRef.isCustomized"
        @toggle="tableRef.toggleColumn"
        @reorder="tableRef.reorderColumn"
        @update:density="tableRef.setDensity"
        @reset="tableRef.resetCustomization"
      />
    </div>

    <div :class="cx($slots.card && 'hidden lg:block')">
      <Table
        ref="tableRef"
        :columns="tableColumns"
        :rows="viewRows"
        :row-key="rowKey"
        :hoverable="hoverable"
        :empty-text="emptyText"
        :sort-key="sortKey"
        :sort-direction="sortDirection"
        :summary="summary"
        :customizable="customizable"
        :resizable="resizable"
        :inline-trigger="!$slots.toolbar"
        :storage-key="storageKey"
        @sort="emit('sort', $event)"
      >
        <template v-if="selectable" #head-__select>
          <Checkbox
            :model-value="allChecked ? true : someChecked ? 'indeterminate' : false"
            aria-label="全选"
            @update:model-value="toggleAll"
          />
        </template>

        <template v-if="selectable" #cell-__select="{ row }">
          <Checkbox
            :model-value="modelValue.includes(String(row[rowKey]))"
            :aria-label="`选择第 ${viewRows.indexOf(row) + 1} 行`"
            @update:model-value="(value) => toggleOne(String(row[rowKey]), value)"
          />
        </template>

        <!-- 其余 #head-* / #cell-* 原样转给 Table -->
        <template v-for="name in passthrough" :key="name" #[name]="scope">
          <slot :name="name" v-bind="scope ?? {}" />
        </template>
      </Table>
    </div>

    <ul
      v-if="$slots.card"
      class="flex flex-col divide-y divide-separator-border border-t border-separator-border lg:hidden"
    >
      <li v-for="row in viewRows" :key="String(row[rowKey])">
        <slot
          name="card"
          :row="row"
          :selected="modelValue.includes(String(row[rowKey]))"
          :toggle="(value: boolean | 'indeterminate') => toggleOne(String(row[rowKey]), value)"
        />
      </li>
      <li v-if="viewRows.length === 0" class="px-4 py-10 text-center">
        <span class="text-body-2-regular text-text-tertiary">{{ emptyText }}</span>
      </li>
    </ul>

    <footer
      v-if="$slots.footer || pageSize > 0"
      class="flex flex-wrap items-center justify-between gap-3 border-t border-separator-border px-4 py-3"
    >
      <slot name="footer">
        <span class="whitespace-nowrap text-caption-1-regular text-text-tertiary">
          显示 {{ rangeStart }}–{{ rangeEnd }} / {{ rowCount }} 条
        </span>
      </slot>
      <!--
        外层包一个 shrink-0 的 w-auto：Pagination 自己是 w-full（内部要靠
        justify-between 把「上一页 / 页码 / 下一页」撑开）。直接把 w-full 的
        子元素塞进 justify-between 的页脚，它会占满剩余宽度，上一页就贴到
        「显示 1–4 / 6 条」右边了。

        副作用是分页容器只剩内容宽（约 110），会落到 Pagination 的紧凑档
        （只剩箭头）。这是想要的：页脚里已经有「显示 x–y / z 条」，
        再摆两个带文字的按钮，一行就放不下了。
      -->
      <div v-if="pageSize > 0" class="shrink-0">
        <Pagination v-model:page="pageProxy" :total-pages="totalPages" />
      </div>
    </footer>
  </Panel>
</template>
