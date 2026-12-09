<script setup lang="ts">
import Button from "@/components/button/Button.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import type { EditableColumn } from "./types";

/**
 * EditableTable —— 可编辑明细子表。
 *
 * 用于合同标的明细、报销/付款明细行、采购清单等「主子表」场景：
 * 行内直接录入文本、数字、下拉选项，自动展示 readonly 小计列与底部合计行。
 */
const props = withDefaults(
  defineProps<{
    columns: EditableColumn[];
    modelValue: Record<string, unknown>[];
    rowKey?: string;
    addLabel?: string;
    maxRows?: number;
    /** 底部合计行，按列 key 映射显示文案（如 `{ name: "合计", subtotal: "¥128,000" }`）。 */
    summary?: Record<string, string | number>;
    /** 嵌在 Panel(flush) 内时去掉外框与圆角，直接贴合卡片边缘，避免双层套框。 */
    flush?: boolean;
    disabled?: boolean;
  }>(),
  { rowKey: "id", addLabel: "新增一行", maxRows: 50, flush: false, disabled: false },
);

const emit = defineEmits<{
  "update:modelValue": [Record<string, unknown>[]];
  add: [];
  remove: [index: number];
}>();

const alignClass = (align?: string) =>
  align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left";

function updateCell(rowIndex: number, key: string, value: string | number) {
  const next = props.modelValue.map((row, idx) => (idx === rowIndex ? { ...row, [key]: value } : row));
  emit("update:modelValue", next);
}

function addRow() {
  if (props.disabled || props.modelValue.length >= props.maxRows) return;
  const blank: Record<string, unknown> = { [props.rowKey]: `row-${Date.now()}-${props.modelValue.length}` };
  for (const col of props.columns) {
    if (col.type === "number") blank[col.key] = 0;
    else if (col.type === "select") blank[col.key] = col.options?.[0]?.value ?? "";
    else blank[col.key] = "";
  }
  emit("update:modelValue", [...props.modelValue, blank]);
  emit("add");
}

function removeRow(index: number) {
  if (props.disabled) return;
  const next = props.modelValue.filter((_, idx) => idx !== index);
  emit("update:modelValue", next);
  emit("remove", index);
}
</script>

<template>
  <div data-slot="editable-table" :class="cx('flex w-full flex-col', !flush && 'gap-2.5')">
    <div
      :class="
        cx(
          'w-full overflow-x-auto bg-background-primary-default [&_.bui-table_thead_th]:border-t-0',
          !flush && 'rounded-2xl border border-border-card',
        )
      "
    >
      <table class="bui-table bui-table-sm">
        <thead>
          <tr>
            <th
              v-for="col in columns"
              :key="col.key"
              :class="alignClass(col.align)"
              :style="col.width ? { width: col.width } : undefined"
            >
              {{ col.label }}
            </th>
            <th v-if="!disabled" class="w-12 text-center">操作</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(row, rowIndex) in modelValue" :key="String(row[rowKey] ?? rowIndex)">
            <td v-for="col in columns" :key="col.key" :class="alignClass(col.align)">
              <slot :name="`cell-${col.key}`" :row="row" :index="rowIndex" :update="(v: string | number) => updateCell(rowIndex, col.key, v)">
                <span v-if="col.type === 'readonly'" class="text-body-2-medium text-text-primary tabular-nums">
                  {{ col.format ? col.format(row) : (row[col.key] ?? "—") }}
                </span>

                <select
                  v-else-if="col.type === 'select'"
                  :value="String(row[col.key] ?? '')"
                  :disabled="disabled"
                  class="h-8 w-full min-w-[96px] rounded-2lg border border-border-button-default bg-background-primary-default px-2 text-body-2-medium text-text-primary shadow-xs outline-none transition-colors hover:border-border-button-hover focus:border-border-button-active focus:ring-2 focus:ring-border-focus-ring disabled:cursor-not-allowed disabled:opacity-60"
                  @change="updateCell(rowIndex, col.key, ($event.target as HTMLSelectElement).value)"
                >
                  <option v-for="opt in col.options ?? []" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </option>
                </select>

                <input
                  v-else-if="col.type === 'number'"
                  type="number"
                  :value="row[col.key] ?? 0"
                  :placeholder="col.placeholder"
                  :disabled="disabled"
                  :class="
                    cx(
                      'h-8 w-full min-w-[84px] rounded-2lg border border-border-button-default bg-background-primary-default px-2 text-body-2-medium text-text-primary tabular-nums shadow-xs outline-none transition-colors hover:border-border-button-hover focus:border-border-button-active focus:ring-2 focus:ring-border-focus-ring disabled:cursor-not-allowed disabled:opacity-60',
                      col.align === 'right' && 'text-right',
                    )
                  "
                  @input="updateCell(rowIndex, col.key, Number(($event.target as HTMLInputElement).value || 0))"
                />

                <input
                  v-else
                  type="text"
                  :value="String(row[col.key] ?? '')"
                  :placeholder="col.placeholder"
                  :disabled="disabled"
                  class="h-8 w-full min-w-[120px] rounded-2lg border border-border-button-default bg-background-primary-default px-2 text-body-2-medium text-text-primary shadow-xs outline-none transition-colors hover:border-border-button-hover focus:border-border-button-active focus:ring-2 focus:ring-border-focus-ring disabled:cursor-not-allowed disabled:opacity-60"
                  @input="updateCell(rowIndex, col.key, ($event.target as HTMLInputElement).value)"
                />
              </slot>
            </td>

            <td v-if="!disabled" class="text-center">
              <button
                type="button"
                aria-label="删除行"
                class="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-foreground-icon-tertiary transition-colors hover:bg-status-rose-background hover:text-status-rose-text"
                @click="removeRow(rowIndex)"
              >
                <QiIcon name="QiDeleteTrash" cls="size-3.5" />
              </button>
            </td>
          </tr>

          <tr v-if="modelValue.length === 0">
            <td :colspan="columns.length + (disabled ? 0 : 1)" class="py-6 text-center text-body-2-regular text-text-tertiary">
              暂无明细行，点击下方按钮新增
            </td>
          </tr>
        </tbody>

        <tfoot v-if="summary">
          <tr class="bui-table-summary">
            <td v-for="col in columns" :key="col.key" :class="cx(alignClass(col.align), 'tabular-nums')">
              {{ summary[col.key] ?? "" }}
            </td>
            <td v-if="!disabled" />
          </tr>
        </tfoot>
      </table>
    </div>

    <div
      v-if="!disabled"
      :class="
        cx(
          'flex items-center justify-between',
          flush && 'border-t border-separator-border px-4 py-3',
        )
      "
    >
      <Button size="small" variant="secondary" leading-icon="QiAdd" :disabled="modelValue.length >= maxRows" @click="addRow">
        {{ addLabel }}
      </Button>
      <span class="text-caption-1-regular text-text-tertiary tabular-nums">共 {{ modelValue.length }} 行</span>
    </div>
  </div>
</template>
