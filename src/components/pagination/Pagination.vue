<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { cx } from "@/lib/cx";
import Button from "@/components/button/Button.vue";

/**
 * Pagination —— 对应 React 版 components/base/pagination。
 *
 * 上一页 / 下一页用 secondary small 按钮，页码是 32×32 的方格：当前页借
 * secondary 按钮的表面（白底 + 描边 + shadow/xs），其余是幽灵格、悬停浮灰。
 * 溢出折叠成首尾的省略号，围绕当前页开一个兄弟窗口。
 *
 * 窄于 420px 时切成紧凑版：按钮只剩图标、兄弟数归零。这样整行不会撑破容器
 * 把文字裁掉一半 —— React 版也是这么判的。
 *
 *   <Pagination v-model:page="page" :total-pages="12" />
 */
const props = withDefaults(
  defineProps<{
    page: number;
    totalPages: number;
    /** 当前页两侧各显示几个页码。默认 1。 */
    siblingCount?: number;
  }>(),
  { siblingCount: 1 },
);

const emit = defineEmits<{ "update:page": [number]; change: [number] }>();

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
  // 首页 + 尾页 + 当前 + 两侧兄弟 + 两个省略号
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

function go(next: number) {
  if (next < 1 || next > props.totalPages || next === props.page) return;
  emit("update:page", next);
  emit("change", next);
}

/** 不加 transition：给底色/阴影做过渡会让上一个活动格淡出，翻页时看着像闪。 */
const cell = "flex size-8 shrink-0 items-center justify-center rounded-lg text-body-medium";
</script>

<template>
  <!--
    一页也画出来。分页器在页脚里回答的是「一共几页、现在第几页」，
    不是「能不能翻」；只有一页就消失，页脚高度会跟着数据量跳一下，
    翻页控件的落点也不稳定。没有页（totalPages 为 0）时才整块不渲染。
  -->
  <nav
    v-if="totalPages > 0"
    ref="nav"
    data-slot="pagination"
    aria-label="Pagination"
    class="flex w-full items-center justify-between gap-2"
  >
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
  </nav>
</template>
