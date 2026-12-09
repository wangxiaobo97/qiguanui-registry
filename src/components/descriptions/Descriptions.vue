<script setup lang="ts">
import { ref } from "vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import type { DescriptionItem } from "./types";

/**
 * Descriptions —— 详情页只读键值对列表。
 *
 * 用于合同基本信息、开票资料、商机主体等 2–3 列结构化字段展示。
 * 支持 bordered（网格描边，适合单据打印/审阅）与默认无框态；单条支持一键复制与插槽覆写。
 */
withDefaults(
  defineProps<{
    items: DescriptionItem[];
    /** 大屏列数，小屏自动降为 1–2 列。 */
    columns?: 1 | 2 | 3 | 4;
    /** 带网格描边与标签浅底色，适合财务/合同单据。 */
    bordered?: boolean;
    /** 嵌在 Panel(flush) 内时去掉外框与圆角，直接贴合卡片边缘，避免双层套框。 */
    flush?: boolean;
    size?: "md" | "sm";
  }>(),
  { columns: 3, bordered: false, flush: false, size: "md" },
);

const copiedKey = ref<string | null>(null);

const GRID_COLS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
};

const SPAN_CLASS: Record<number, string> = {
  1: "",
  2: "sm:col-span-2",
  3: "sm:col-span-2 lg:col-span-3",
  4: "sm:col-span-2 lg:col-span-4",
};

async function copyValue(id: string, val: string | number | undefined) {
  if (val == null || val === "") return;
  try {
    await navigator.clipboard.writeText(String(val));
    copiedKey.value = id;
    setTimeout(() => {
      if (copiedKey.value === id) copiedKey.value = null;
    }, 1600);
  } catch {
    /* 剪贴板不可用时静默忽略 */
  }
}
</script>

<template>
  <dl
    data-slot="descriptions"
    :class="
      cx(
        'grid w-full',
        GRID_COLS[columns],
        bordered
          ? cx(
              'gap-px overflow-hidden bg-separator-border',
              !flush && 'rounded-2xl border border-separator-border',
            )
          : size === 'sm'
            ? 'gap-x-5 gap-y-3'
            : 'gap-x-6 gap-y-4',
      )
    "
  >
    <div
      v-for="(item, index) in items"
      :key="item.key ?? `${item.label}-${index}`"
      :class="
        cx(
          'flex min-w-0 flex-col',
          SPAN_CLASS[item.span ?? 1],
          bordered
            ? cx(
                'bg-background-primary-default',
                size === 'sm' ? 'gap-0.5 px-3 py-2.5' : 'gap-1 px-4 py-3',
              )
            : 'gap-1',
        )
      "
    >
      <dt class="truncate text-caption-1-regular text-text-tertiary">
        {{ item.label }}
      </dt>
      <dd
        :class="
          cx(
            'flex min-w-0 items-center gap-1.5 text-text-primary',
            size === 'sm' ? 'text-body-2-medium' : 'text-body-medium',
            item.mono && 'tabular-nums',
          )
        "
      >
        <span class="min-w-0 flex-1 break-words">
          <slot :name="item.key ? `value-${item.key}` : undefined" :item="item">
            {{ item.value ?? "—" }}
          </slot>
        </span>
        <button
          v-if="item.copyable && item.value != null && item.value !== ''"
          type="button"
          :aria-label="`复制${item.label}`"
          :title="`复制${item.label}`"
          class="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-foreground-icon-tertiary transition-colors hover:bg-background-secondary-default hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          @click="copyValue(item.key ?? String(index), item.value)"
        >
          <QiIcon
            :name="copiedKey === (item.key ?? String(index)) ? 'QiCharCheck' : 'QiCopy'"
            :cls="cx('size-3.5', copiedKey === (item.key ?? String(index)) && 'text-status-lime-text')"
          />
        </button>
      </dd>
    </div>
  </dl>
</template>
