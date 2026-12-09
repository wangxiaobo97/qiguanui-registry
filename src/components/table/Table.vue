<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useAttrs, watch } from "vue";
import { cx } from "@/lib/cx";
import QiIcon from "@/components/icon/QiIcon.vue";
import TableColumnSettings from "./TableColumnSettings.vue";
import type { TableColumn, TableDensity } from "./types";

/**
 * Table —— 对应 React 版 components/base/table，并内置 B 端列表增强能力：
 *   - 列自定义（显隐 + 拖拽调序，零额外占位行）
 *   - 表头右边缘拖拽调整列宽（自动切 fixed 布局并优雅截断）
 *   - 一键切换行高密度（紧凑 / 默认 / 宽松）
 *   - 内置智能排序（支持数字 / 日期 / 中文；传入 sortKey 时退回受控模式）
 *   - 可选 storageKey 持久化偏好到 localStorage
 */
const props = withDefaults(
  defineProps<{
    columns: TableColumn[];
    rows: Record<string, unknown>[];
    rowKey?: string;
    size?: "sm" | "md";
    /** 行高密度（传入时优先于 size；不传则由内置密度开关控制）。 */
    density?: TableDensity;
    /** 行悬停变色（只读表不要开，避免暗示可点）。 */
    hoverable?: boolean;
    emptyText?: string;
    /** 受控排序列 key（不传时由组件内部自动完成本地排序）。 */
    sortKey?: string;
    sortDirection?: "asc" | "desc";
    /** 底部合计行，按列 key 映射显示值（如 `{ name: "合计", amount: "¥518,200" }`）。 */
    summary?: Record<string, string | number>;
    /** 是否启用列显隐、列调序与密度切换，默认开启。 */
    customizable?: boolean;
    /** 是否允许拖拽表头右边缘调整列宽，默认开启。 */
    resizable?: boolean;
    /**
     * 是否在表头最右列内联渲染微缩设置入口（零额外行）。
     * RecordTable 等外层已有工具栏时可设为 false，把入口放在现有筛选行最右侧。
     */
    inlineTrigger?: boolean;
    /** 持久化键名（如 "customers"），设置后列序/显隐/宽度/密度自动存入 localStorage。 */
    storageKey?: string;
  }>(),
  {
    rowKey: "id",
    size: "md",
    hoverable: false,
    emptyText: "暂无数据",
    sortKey: "",
    sortDirection: "asc",
    customizable: true,
    resizable: true,
    inlineTrigger: true,
    storageKey: "",
  },
);

const emit = defineEmits<{
  sort: [key: string];
  "update:density": [TableDensity];
}>();

const attrs = useAttrs();
/** 父级监听了 @sort 或传入了 sortKey 时，按受控排序模式运行，避免重复排两次。 */
const isControlledSort = computed(() => Boolean(props.sortKey) || typeof attrs.onSort === "function");

/* ───────────────────────── 持久化 & 自定义状态 ───────────────────────── */
type SavedPrefs = {
  order?: string[];
  hidden?: string[];
  widths?: Record<string, number>;
  density?: TableDensity;
};

function readStorage(): SavedPrefs {
  if (!props.storageKey || typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(`qiguanui.table.${props.storageKey}`);
    return raw ? (JSON.parse(raw) as SavedPrefs) : {};
  } catch {
    return {};
  }
}

const saved = readStorage();

const internalDensity = ref<TableDensity>(
  saved.density ?? props.density ?? (props.size === "sm" ? "compact" : "default"),
);
const columnOrder = ref<string[]>(saved.order ?? []);
const hiddenKeys = ref<string[]>(
  saved.hidden ?? props.columns.filter((c) => c.hidden && !c.locked).map((c) => c.key),
);
const columnWidths = ref<Record<string, number>>(saved.widths ?? {});

watch(
  () => props.density,
  (val) => {
    if (val) internalDensity.value = val;
  },
);

function persist() {
  if (!props.storageKey || typeof window === "undefined") return;
  try {
    const payload: SavedPrefs = {
      order: columnOrder.value,
      hidden: hiddenKeys.value,
      widths: columnWidths.value,
      density: internalDensity.value,
    };
    window.localStorage.setItem(`qiguanui.table.${props.storageKey}`, JSON.stringify(payload));
  } catch {
    /* ignore quota errors */
  }
}

/** 可配置列（排除内部多选列 __select），按用户拖拽顺序排列。 */
const configurableColumns = computed<TableColumn[]>(() => {
  const base = props.columns.filter((c) => c.key !== "__select");
  if (columnOrder.value.length === 0) return base;
  const byKey = new Map(base.map((c) => [c.key, c]));
  const ordered: TableColumn[] = [];
  for (const k of columnOrder.value) {
    const col = byKey.get(k);
    if (col) {
      ordered.push(col);
      byKey.delete(k);
    }
  }
  for (const col of byKey.values()) ordered.push(col);
  return ordered;
});

/** 最终渲染列：保留 __select 在最前 + 过滤掉隐藏列。 */
const displayColumns = computed<TableColumn[]>(() => {
  const selectCol = props.columns.find((c) => c.key === "__select");
  const visible = configurableColumns.value.filter((c) => !hiddenKeys.value.includes(c.key));
  return selectCol ? [selectCol, ...visible] : visible;
});

const defaultHiddenKeys = computed(() =>
  props.columns.filter((c) => c.hidden && !c.locked).map((c) => c.key),
);

const isCustomized = computed(() => {
  const defaultDensity: TableDensity = props.density ?? (props.size === "sm" ? "compact" : "default");
  if (internalDensity.value !== defaultDensity) return true;
  if (Object.keys(columnWidths.value).length > 0) return true;
  if (columnOrder.value.length > 0) return true;
  if (hiddenKeys.value.length !== defaultHiddenKeys.value.length) return true;
  return hiddenKeys.value.some((k) => !defaultHiddenKeys.value.includes(k));
});

const hasResized = computed(() => Object.keys(columnWidths.value).length > 0);

function setDensity(next: TableDensity) {
  internalDensity.value = next;
  emit("update:density", next);
  persist();
}

function toggleColumn(key: string) {
  const col = props.columns.find((c) => c.key === key);
  if (!col || col.locked) return;
  if (hiddenKeys.value.includes(key)) {
    hiddenKeys.value = hiddenKeys.value.filter((k) => k !== key);
  } else {
    const visibleCount = configurableColumns.value.filter((c) => !hiddenKeys.value.includes(c.key)).length;
    if (visibleCount <= 1) return;
    hiddenKeys.value = [...hiddenKeys.value, key];
  }
  persist();
}

function reorderColumn(fromIndex: number, toIndex: number) {
  const keys = configurableColumns.value.map((c) => c.key);
  if (fromIndex < 0 || toIndex < 0 || fromIndex >= keys.length || toIndex >= keys.length) return;
  const [moved] = keys.splice(fromIndex, 1);
  keys.splice(toIndex, 0, moved);
  columnOrder.value = keys;
  persist();
}

function resetCustomization() {
  columnOrder.value = [];
  hiddenKeys.value = [...defaultHiddenKeys.value];
  columnWidths.value = {};
  internalDensity.value = props.density ?? (props.size === "sm" ? "compact" : "default");
  emit("update:density", internalDensity.value);
  if (props.storageKey && typeof window !== "undefined") {
    window.localStorage.removeItem(`qiguanui.table.${props.storageKey}`);
  }
}

/* ───────────────────────── 内置智能排序 ───────────────────────── */
const internalSortKey = ref("");
const internalSortDir = ref<"asc" | "desc">("asc");

const activeSortKey = computed(() => (isControlledSort.value ? props.sortKey : internalSortKey.value));
const activeSortDir = computed(() => (isControlledSort.value ? props.sortDirection : internalSortDir.value));

function handleHeaderClick(col: TableColumn) {
  if (!col.sortable) return;
  if (isControlledSort.value) {
    emit("sort", col.key);
    return;
  }
  if (internalSortKey.value !== col.key) {
    internalSortKey.value = col.key;
    internalSortDir.value = "asc";
  } else if (internalSortDir.value === "asc") {
    internalSortDir.value = "desc";
  } else {
    internalSortKey.value = "";
    internalSortDir.value = "asc";
  }
  emit("sort", col.key);
}

const sortedRows = computed(() => {
  if (isControlledSort.value || !internalSortKey.value) return props.rows;
  const col = props.columns.find((c) => c.key === internalSortKey.value);
  if (!col) return props.rows;
  const dir = internalSortDir.value === "asc" ? 1 : -1;
  return [...props.rows].sort((a, b) => {
    const av = col.sortBy ? col.sortBy(a) : a[col.key];
    const bv = col.sortBy ? col.sortBy(b) : b[col.key];
    if (av == null && bv == null) return 0;
    if (av == null) return 1;
    if (bv == null) return -1;
    if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
    const an = Number(av);
    const bn = Number(bv);
    if (!Number.isNaN(an) && !Number.isNaN(bn) && String(av).trim() !== "" && String(bv).trim() !== "") {
      return (an - bn) * dir;
    }
    return String(av).localeCompare(String(bv), "zh-CN", { numeric: true }) * dir;
  });
});

/* ───────────────────────── 列宽拖拽 ───────────────────────── */
const resizingKey = ref<string | null>(null);
let startX = 0;
let startWidth = 0;
let activeMinWidth = 64;

function onResizeStart(e: MouseEvent, col: TableColumn) {
  if (!props.resizable) return;
  e.preventDefault();
  e.stopPropagation();
  const th = (e.currentTarget as HTMLElement).parentElement;
  if (!th) return;
  resizingKey.value = col.key;
  startX = e.clientX;
  startWidth = th.getBoundingClientRect().width;
  activeMinWidth = col.minWidth ?? 64;
  document.body.style.cursor = "col-resize";
  document.body.style.userSelect = "none";
  window.addEventListener("mousemove", onResizeMove);
  window.addEventListener("mouseup", onResizeEnd);
}

function onResizeMove(e: MouseEvent) {
  if (!resizingKey.value) return;
  const next = Math.min(640, Math.max(activeMinWidth, Math.round(startWidth + (e.clientX - startX))));
  columnWidths.value = { ...columnWidths.value, [resizingKey.value]: next };
}

function onResizeEnd() {
  if (!resizingKey.value) return;
  resizingKey.value = null;
  document.body.style.cursor = "";
  document.body.style.userSelect = "";
  window.removeEventListener("mousemove", onResizeMove);
  window.removeEventListener("mouseup", onResizeEnd);
  persist();
}

onBeforeUnmount(() => {
  window.removeEventListener("mousemove", onResizeMove);
  window.removeEventListener("mouseup", onResizeEnd);
});

function colStyle(col: TableColumn) {
  const customW = columnWidths.value[col.key];
  if (customW) return { width: `${customW}px`, minWidth: `${customW}px` };
  return col.width ? { width: col.width } : undefined;
}

const alignClass = (align?: string) =>
  align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left";

function stickyClass(sticky?: boolean | "left" | "right", isHead = false) {
  if (!sticky) return "";
  const side = sticky === "left" ? "bui-sticky-col-left" : "bui-sticky-col";
  return cx(side, isHead && "bui-sticky-col-head");
}

const tableClass = computed(() =>
  cx(
    "bui-table",
    internalDensity.value === "compact" && "bui-table-compact",
    internalDensity.value === "comfortable" && "bui-table-comfortable",
    hasResized.value && "bui-table-resized",
  ),
);

defineExpose({
  configurableColumns,
  hiddenKeys,
  density: internalDensity,
  isCustomized,
  toggleColumn,
  reorderColumn,
  setDensity,
  resetCustomization,
});
</script>

<template>
  <div class="w-full overflow-x-auto">
    <table :class="tableClass">
      <thead>
        <tr>
          <th
            v-for="(col, colIdx) in displayColumns"
            :key="col.key"
            :class="cx(alignClass(col.align), col.sortable && 'is-sortable', stickyClass(col.sticky, true))"
            :style="colStyle(col)"
            @click="handleHeaderClick(col)"
          >
            <div
              :class="
                cx(
                  'flex items-center gap-1.5',
                  col.align === 'right' ? 'justify-end' : col.align === 'center' ? 'justify-center' : 'justify-between',
                )
              "
            >
              <slot :name="`head-${col.key}`" :column="col">
                <span class="inline-flex min-w-0 items-center gap-1">
                  <span class="truncate">{{ col.label }}</span>
                  <QiIcon
                    v-if="col.sortable"
                    :name="
                      activeSortKey === col.key
                        ? activeSortDir === 'asc'
                          ? 'QiArrowUp'
                          : 'QiArrowDown'
                        : 'QiArrowUpDown'
                    "
                    :cls="
                      cx(
                        'size-3.5 shrink-0 transition-opacity',
                        activeSortKey === col.key ? 'text-accent-600 opacity-100' : 'opacity-50',
                      )
                    "
                  />
                </span>
              </slot>

              <!-- 零额外行：内联在最右列表头，鼠标移入即显，点开可调列序/显隐/密度 -->
              <TableColumnSettings
                v-if="customizable && inlineTrigger && colIdx === displayColumns.length - 1"
                mode="inline"
                :columns="configurableColumns"
                :hidden-keys="hiddenKeys"
                :density="internalDensity"
                :customized="isCustomized"
                @toggle="toggleColumn"
                @reorder="reorderColumn"
                @update:density="setDensity"
                @reset="resetCustomization"
              />
            </div>

            <!-- 表头右边缘列宽拖拽手柄 -->
            <span
              v-if="resizable && col.key !== '__select'"
              :class="cx('bui-col-resizer', resizingKey === col.key && 'is-resizing')"
              title="拖动调整列宽"
              @mousedown="onResizeStart($event, col)"
              @click.stop
            />
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in sortedRows"
          :key="String(row[rowKey])"
          :class="cx(hoverable && 'is-hoverable')"
        >
          <td
            v-for="col in displayColumns"
            :key="col.key"
            :class="cx(alignClass(col.align), stickyClass(col.sticky))"
          >
            <slot :name="`cell-${col.key}`" :row="row">
              {{ row[col.key] }}
            </slot>
          </td>
        </tr>
        <tr v-if="sortedRows.length === 0">
          <td :colspan="displayColumns.length" class="py-10 text-center text-body-medium text-text-tertiary">
            {{ emptyText }}
          </td>
        </tr>
      </tbody>
      <tfoot v-if="summary">
        <tr class="bui-table-summary">
          <td
            v-for="col in displayColumns"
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
