<script setup lang="ts">
import { computed, provide } from "vue";
import { ALL_ENTRIES, APPLICATION } from "./data";
import { DOC_PAGE_KEY } from "./doc-context";

/**
 * 组件页骨架：面包屑 → 标题 → 描述 → 内容 → 上下页。
 *
 * 字号档位与参考站一致：h1 用 title-1-medium，描述用 headline-medium（比正文
 * 大一档）。描述用 body 会让标题区显得空，这是它观感更「整」的关键。
 *
 * 上下页按 ALL_ENTRIES 走，应用层与基础组件连成一条 —— 翻到 record-table
 * 的下一页是 radio，而不是「没有下一页」。
 */
const props = defineProps<{ slug: string; title: string; description: string }>();

provide(
  DOC_PAGE_KEY,
  computed(() => ({
    slug: props.slug,
    title: props.title,
    description: props.description,
  })),
);

const index = computed(() => ALL_ENTRIES.findIndex((item) => item.name === props.slug));
const prev = computed(() => (index.value > 0 ? ALL_ENTRIES[index.value - 1] : undefined));
const next = computed(() =>
  index.value >= 0 && index.value < ALL_ENTRIES.length - 1 ? ALL_ENTRIES[index.value + 1] : undefined,
);

/** 面包屑第一级：应用层与基础组件分开，否则所有页面都写「组件」就分不出层级。 */
const root = computed(() =>
  APPLICATION.some((item) => item.name === props.slug)
    ? { label: "应用组件", href: "?view=docs&p=app-index" }
    : { label: "组件", href: "?view=docs&p=index" },
);
</script>

<template>
  <article class="flex flex-col gap-3">
    <nav class="flex w-full min-w-0 flex-1 items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <ol class="flex items-center gap-1.5 whitespace-nowrap">
        <li class="flex items-center">
          <a
            :href="root.href"
            class="-mx-1 flex items-center gap-1.5 rounded-md px-1 py-0.5 text-caption-1-medium text-text-tertiary transition-colors duration-150 ease hover:bg-background-primary-hover hover:text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          >
            {{ root.label }}
          </a>
        </li>
        <li aria-hidden="true" class="text-caption-1-medium text-text-tertiary">/</li>
        <li class="flex items-center gap-1.5 text-caption-1-medium whitespace-nowrap text-text-secondary">
          {{ title }}
        </li>
      </ol>
    </nav>

    <header class="flex flex-col gap-3">
      <h1 class="text-title-1-medium text-text-primary">{{ title }}</h1>
      <p class="text-headline-medium text-balance text-text-secondary">{{ description }}</p>
    </header>

    <slot />

    <nav class="mt-6 flex items-center justify-between gap-4 border-t border-separator-border pt-5">
      <a
        v-if="prev"
        :href="`?view=docs&p=${prev.name}`"
        class="group flex flex-col rounded-md outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
      >
        <span class="text-caption-1-medium text-text-tertiary">上一页</span>
        <span class="text-body-medium text-text-secondary transition-colors group-hover:text-text-primary">{{ prev.title }}</span>
      </a>
      <span v-else />
      <a
        v-if="next"
        :href="`?view=docs&p=${next.name}`"
        class="group flex flex-col items-end rounded-md outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
      >
        <span class="text-caption-1-medium text-text-tertiary">下一页</span>
        <span class="text-body-medium text-text-secondary transition-colors group-hover:text-text-primary">{{ next.title }}</span>
      </a>
      <span v-else />
    </nav>
  </article>
</template>
