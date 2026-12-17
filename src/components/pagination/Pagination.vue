<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { cx } from "@/lib/cx";
import Button from "@/components/button/Button.vue";
import QiIcon from "@/components/icon/QiIcon.vue";

/**
 * Pagination —— 对应 React 版 components/base/pagination，补充 B 端每页条数与总数显示。
 *
 *   <Pagination v-model:page="page" :total-pages="12" />
 *   <Pagination v-model:page="page" v-model:page-size="size" :page-sizes="[10, 20, 50]" :total="128" :total-pages="7" />
 */
const props = withDefaults(
  defineProps<{
    page: number;
    totalPages: number;
    /** 当前页两侧各显示几个页码。默认 1。 */
    siblingCount?: number;
    /** 可选：总条数，传入时在左侧展示「共 N 条」。 */
    total?: number;
    /** 可选：当前每页条数，配合 v-model:pageSize 与 pageSizes 使用。 */
    pageSize?: number;
    /** 可选：每页条数下拉选项（如 [10, 20, 50, 100]）。 */
    pageSizes?: number[];
  }>(),
  { siblingCount: 1 },
);

const emit = defineEmits<{
  "update:page": [number];
  change: [number];
  "update:pageSize": [number];
  "page-size-change": [number];
}>();

const nav = ref<HTMLElement | null>(null);
const compact = ref(false);
let observer: ResizeObserver | null = null;

/** 低于这个宽度，带文字的「上一页 / 下一页」就开始裁字了。 */
const COMPACT_WIDTH = 420;

onMounted(() => {
  if (!nav.value) return;
  observer = new ResizeObserver(([entry]) => {
    compact.value = entry.contentRect.width < COMPACT_WIDTH;
  });
  observer.observe(nav.value);
});

onBeforeUnmount(() => observer?.disconnect());

const DOTS = "dots" as const;

function range(start: number, end: number): number[] {
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

function paginationRange(current: number, total: number, sibling: number): (number | typeof DOTS)[] {
  const totalPageNumbers = sibling * 2 + 5;
  if (totalPageNumbers >= total) return range(1, total);

  const leftSibling = Math.max(current - sibling, 1);
  const rightSibling = Math.min(current + sibling, total);
  const showLeftDots = leftSibling > 2;
  const showRightDots = rightSibling < total - 2;

  if (!showLeftDots && showRightDots) return [...range(1, 3 + 2 * sibling), DOTS, total];
  if (showLeftDots && !showRightDots) return [1, DOTS, ...range(total - (2 + 2 * sibling), total)];
  return [1, DOTS, ...range(leftSibling, rightSibling), DOTS, total];
}

const pages = computed(() => paginationRange(props.page, props.totalPages, compact.value ? 0 : props.siblingCount));

const hasSizeSelector = computed(() => Boolean(props.pageSizes?.length && props.pageSize !== undefined));

function go(next: number) {
  if (next < 1 || next > props.totalPages || next === props.page) return;
  emit("update:page", next);
  emit("change", next);
}

function onSizeChange(e: Event) {
  const next = Number((e.target as HTMLSelectElement).value);
  if (!Number.isFinite(next) || next === props.pageSize) return;
  emit("update:pageSize", next);
  emit("page-size-change", next);
  if (props.page !== 1) {
    emit("update:page", 1);
    emit("change", 1);
  }
}

/** 不加 transition：给底色/阴影做过渡会让上一个活动格淡出，翻页时看着像闪。 */
const cell = "flex size-8 shrink-0 items-center justify-center rounded-lg text-body-medium";
</script>

<template>
  <nav
    v-if="totalPages > 0"
    ref="nav"
    data-slot="pagination"
    aria-label="Pagination"
    class="flex w-full flex-wrap items-center justify-between gap-2"
  >
    <div class="flex items-center gap-2">
      <Button
        variant="secondary"
        size="small"
        :icon-only="compact"
        leading-icon="QiArrowLeft"
        :aria-label="compact ? '上一页' : undefined"
        :disabled="page <= 1"
        @click="go(page - 1)"
      >
        <template v-if="!compact">上一页</template>
      </Button>

      <span v-if="total !== undefined && !compact" class="text-caption-1-regular tabular-nums text-text-tertiary">
        共 {{ total }} 条
      </span>
    </div>

    <ul class="flex min-w-0 items-center gap-0.5">
      <li v-for="(item, i) in pages" :key="item === DOTS ? `dots-${i}` : item">
        <span v-if="item === DOTS" aria-hidden :class="cx(cell, 'text-text-tertiary')">…</span>
        <button
          v-else
          type="button"
          :aria-label="`跳转到第 ${item} 页`"
          :aria-current="item === page ? 'page' : undefined"
          :class="
            cx(
              cell,
              'cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-border-focus-ring',
              item === page
                ? 'border border-border-button-default bg-background-primary-default text-text-primary shadow-xs'
                : 'text-text-secondary hover:bg-background-secondary-hover hover:text-text-primary',
            )
          "
          @click="go(item as number)"
        >
          {{ item }}
        </button>
      </li>
    </ul>

    <div class="flex items-center gap-2">
      <label v-if="hasSizeSelector && !compact" class="relative inline-flex items-center">
        <select
          :value="pageSize"
          aria-label="每页显示条数"
          class="h-8 cursor-pointer appearance-none rounded-lg border border-border-button-default bg-background-primary-default pl-2.5 pr-7 text-caption-1-medium text-text-secondary shadow-xs outline-none transition-colors hover:border-border-button-hover hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          @change="onSizeChange"
        >
          <option v-for="s in pageSizes" :key="s" :value="s">{{ s }} 条/页</option>
        </select>
        <QiIcon name="QiChevronDown" cls="pointer-events-none absolute right-2 size-3.5 text-text-tertiary" />
      </label>

      <Button
        variant="secondary"
        size="small"
        :icon-only="compact"
        :leading-icon="compact ? 'QiArrowRight' : undefined"
        :trailing-icon="compact ? undefined : 'QiArrowRight'"
        :aria-label="compact ? '下一页' : undefined"
        :disabled="page >= totalPages"
        @click="go(page + 1)"
      >
        <template v-if="!compact">下一页</template>
      </Button>
    </div>
  </nav>
</template>
