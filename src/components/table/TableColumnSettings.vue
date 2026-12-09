<script setup lang="ts">
import { ref } from "vue";
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from "reka-ui";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import type { TableColumn, TableDensity } from "./types";

/**
 * TableColumnSettings —— 列表自定义设置弹层（零额外占位行）。
 *
 * 既可内嵌在表头最右列（inline 模式，24×24 隐形按钮），
 * 也可放在 RecordTable / Panel 工具栏最右侧（toolbar 模式，附带一键切密度按钮）。
 */
const props = withDefaults(
  defineProps<{
    /** 按当前顺序排列的可配置列（不含内部 __select 列）。 */
    columns: TableColumn[];
    /** 当前隐藏的列 key 集合。 */
    hiddenKeys: string[];
    /** 当前行高密度。 */
    density: TableDensity;
    /** 是否发生过列顺序、显隐、宽度或密度自定义（用于显示小红点提示）。 */
    customized?: boolean;
    /** inline = 贴在表头最右列；toolbar = 放在现有筛选栏最右侧。 */
    mode?: "inline" | "toolbar";
    /** toolbar 模式尺寸，与左侧筛选控件高度保持一致（medium = 36px，small = 32px）。 */
    size?: "small" | "medium";
  }>(),
  { customized: false, mode: "inline", size: "small" },
);

const emit = defineEmits<{
  toggle: [key: string];
  reorder: [fromIndex: number, toIndex: number];
  "update:density": [TableDensity];
  reset: [];
}>();

const open = ref(false);
const draggingIndex = ref<number | null>(null);
const dragOverIndex = ref<number | null>(null);

const DENSITY_OPTIONS: Array<{ value: TableDensity; label: string }> = [
  { value: "compact", label: "紧凑" },
  { value: "default", label: "默认" },
  { value: "comfortable", label: "宽松" },
];

const DENSITY_LABEL: Record<TableDensity, string> = {
  compact: "紧凑",
  default: "默认",
  comfortable: "宽松",
};

function cycleDensity() {
  const order: TableDensity[] = ["default", "compact", "comfortable"];
  const next = order[(order.indexOf(props.density) + 1) % order.length];
  emit("update:density", next);
}

function isHidden(key: string) {
  return props.hiddenKeys.includes(key);
}

function visibleCount() {
  return props.columns.filter((c) => !isHidden(c.key)).length;
}

function canHide(col: TableColumn) {
  if (col.locked) return false;
  if (!isHidden(col.key) && visibleCount() <= 1) return false;
  return true;
}

function onDragStart(idx: number) {
  draggingIndex.value = idx;
}

function onDragEnd() {
  draggingIndex.value = null;
  dragOverIndex.value = null;
}

function onDrop(targetIdx: number) {
  if (draggingIndex.value !== null && draggingIndex.value !== targetIdx) {
    emit("reorder", draggingIndex.value, targetIdx);
  }
  draggingIndex.value = null;
  dragOverIndex.value = null;
}
</script>

<template>
  <span class="inline-flex items-center gap-1" @click.stop>
    <!-- 工具栏模式下附带一键切换紧凑/默认/宽松按钮，不占独立行 -->
    <button
      v-if="mode === 'toolbar'"
      type="button"
      :title="`行高密度：${DENSITY_LABEL[density]}（点击切换）`"
      :aria-label="`切换表格密度，当前${DENSITY_LABEL[density]}`"
      :class="
        cx(
          'inline-flex cursor-pointer items-center gap-1 rounded-2lg border border-border-button-default bg-background-primary-default px-2.5 text-caption-1-medium text-text-secondary shadow-xs transition-colors',
          size === 'medium' ? 'h-9' : 'h-8',
          'hover:border-border-button-hover hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
          density !== 'default' && 'border-accent-500/40 text-accent-600',
        )
      "
      @click="cycleDensity"
    >
      <QiIcon name="QiMenu" cls="size-3.5 shrink-0" />
      <span class="hidden sm:inline">{{ DENSITY_LABEL[density] }}</span>
    </button>

    <PopoverRoot v-model:open="open">
      <PopoverTrigger as-child>
        <button
          type="button"
          title="自定义列顺序、显示与行高密度"
          aria-label="列表自定义设置"
          :class="
            cx(
              'relative inline-flex cursor-pointer items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
              mode === 'toolbar'
                ? cx(
                    'rounded-2lg border border-border-button-default bg-background-primary-default text-foreground-icon-secondary shadow-xs hover:border-border-button-hover hover:text-text-primary',
                    size === 'medium' ? 'size-9' : 'size-8',
                  )
                : 'size-6 rounded-md text-text-tertiary opacity-60 hover:bg-background-primary-default hover:text-text-primary hover:opacity-100',
              open && 'opacity-100 text-accent-600',
            )
          "
        >
          <QiIcon name="QiAlignLeft" :cls="mode === 'toolbar' ? 'size-4' : 'size-3.5'" />
          <span
            v-if="customized"
            class="absolute right-1 top-1 size-1.5 rounded-full bg-accent-500"
          />
        </button>
      </PopoverTrigger>

      <PopoverPortal>
        <PopoverContent
          align="end"
          :side-offset="6"
          class="z-[110] w-68 rounded-2xl border border-border-button-default bg-background-primary-default p-3 shadow-dropdown outline-none"
        >
          <!-- 标题 + 恢复默认 -->
          <div class="mb-2.5 flex items-center justify-between gap-2">
            <span class="text-body-2-medium text-text-primary">列表自定义</span>
            <button
              type="button"
              :disabled="!customized"
              class="cursor-pointer text-caption-1-medium text-accent-600 transition-opacity hover:underline disabled:cursor-default disabled:opacity-40"
              @click="emit('reset')"
            >
              恢复默认
            </button>
          </div>

          <!-- 密度三档一键切换 -->
          <div class="mb-3 flex flex-col gap-1.5">
            <span class="text-caption-1-regular text-text-tertiary">行高密度</span>
            <div class="grid grid-cols-3 gap-1 rounded-xl border border-separator-border bg-background-secondary-default p-0.5">
              <button
                v-for="opt in DENSITY_OPTIONS"
                :key="opt.value"
                type="button"
                :class="
                  cx(
                    'cursor-pointer rounded-lg py-1 text-caption-1-medium transition-colors',
                    density === opt.value
                      ? 'bg-background-primary-default text-text-primary shadow-xs'
                      : 'text-text-secondary hover:text-text-primary',
                  )
                "
                @click="emit('update:density', opt.value)"
              >
                {{ opt.label }}
              </button>
            </div>
          </div>

          <!-- 列显隐 + 拖拽/上下微调顺序 -->
          <div class="flex flex-col gap-1.5">
            <div class="flex items-center justify-between">
              <span class="text-caption-1-regular text-text-tertiary">字段显示与顺序</span>
              <span class="text-caption-2-regular text-text-tertiary">拖拽调整先后</span>
            </div>

            <ul class="flex max-h-72 flex-col gap-0.5 overflow-y-auto pr-0.5">
              <li
                v-for="(col, idx) in columns"
                :key="col.key"
                draggable="true"
                :class="
                  cx(
                    'group flex items-center gap-1.5 rounded-lg border border-transparent px-1.5 py-1 transition-colors',
                    draggingIndex === idx && 'opacity-45',
                    dragOverIndex === idx
                      ? 'border-accent-500 bg-accent-50/60 dark:bg-accent-950/40'
                      : 'hover:bg-background-secondary-default',
                  )
                "
                @dragstart="onDragStart(idx)"
                @dragend="onDragEnd"
                @dragover.prevent="dragOverIndex = idx"
                @dragleave="dragOverIndex === idx && (dragOverIndex = null)"
                @drop="onDrop(idx)"
              >
                <!-- 拖拽把手 -->
                <span
                  class="flex size-4 shrink-0 cursor-grab items-center justify-center text-text-tertiary active:cursor-grabbing"
                  title="拖动调整顺序"
                >
                  <QiIcon name="QiMoreVert" cls="size-3.5" />
                </span>

                <!-- 显隐开关 -->
                <button
                  type="button"
                  :disabled="!canHide(col)"
                  :aria-label="`${isHidden(col.key) ? '显示' : '隐藏'} ${col.label}`"
                  :class="
                    cx(
                      'flex size-4 shrink-0 cursor-pointer items-center justify-center rounded border transition-colors disabled:cursor-not-allowed disabled:opacity-45',
                      !isHidden(col.key)
                        ? 'border-accent-600 bg-accent-600 text-white'
                        : 'border-border-button-default bg-background-primary-default',
                    )
                  "
                  @click="emit('toggle', col.key)"
                >
                  <QiIcon v-if="!isHidden(col.key)" name="QiCharCheck" cls="size-3" />
                </button>

                <!-- 列名 -->
                <span
                  :class="
                    cx(
                      'min-w-0 flex-1 truncate text-body-2-regular',
                      isHidden(col.key) ? 'text-text-tertiary line-through' : 'text-text-primary',
                    )
                  "
                >
                  {{ col.label || col.key }}
                </span>

                <!-- 快捷上移 / 下移 -->
                <span class="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    type="button"
                    :disabled="idx === 0"
                    title="前移一列"
                    class="flex size-5 cursor-pointer items-center justify-center rounded text-text-tertiary hover:bg-background-primary-default hover:text-text-primary disabled:opacity-30"
                    @click="emit('reorder', idx, idx - 1)"
                  >
                    <QiIcon name="QiChevronUp" cls="size-3.5" />
                  </button>
                  <button
                    type="button"
                    :disabled="idx === columns.length - 1"
                    title="后移一列"
                    class="flex size-5 cursor-pointer items-center justify-center rounded text-text-tertiary hover:bg-background-primary-default hover:text-text-primary disabled:opacity-30"
                    @click="emit('reorder', idx, idx + 1)"
                  >
                    <QiIcon name="QiChevronDown" cls="size-3.5" />
                  </button>
                </span>
              </li>
            </ul>

            <p class="mt-1 border-t border-separator-border pt-2 text-caption-2-regular text-text-tertiary">
              提示：表头右边缘可直接左右拖动列宽
            </p>
          </div>
        </PopoverContent>
      </PopoverPortal>
    </PopoverRoot>
  </span>
</template>
