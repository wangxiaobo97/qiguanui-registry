<script setup lang="ts">
import { computed } from "vue";
import { COMPONENTS } from "./data";

/**
 * 组件页骨架：面包屑 → 标题 → 描述 → 内容 → 上下页。
 *
 * 字号档位与参考站一致：h1 用 title-1-medium，描述用 headline-medium（比正文
 * 大一档）。描述用 body 会让标题区显得空，这是它观感更「整」的关键。
 */
const props = defineProps<{ slug: string; title: string; description: string }>();

const index = computed(() => COMPONENTS.findIndex((item) => item.name === props.slug));
const prev = computed(() => (index.value > 0 ? COMPONENTS[index.value - 1] : undefined));
const next = computed(() =>
  index.value >= 0 && index.value < COMPONENTS.length - 1 ? COMPONENTS[index.value + 1] : undefined,
);
</script>

<template>
  <article class="flex flex-col gap-3">
    <nav class="flex w-full min-w-0 flex-1 items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <ol class="flex items-center gap-1.5 whitespace-nowrap">
        <li class="flex items-center">
          <a
            href="?view=docs&p=index"
            class="-mx-1 flex items-center gap-1.5 rounded-md px-1 py-0.5 text-caption-1-medium text-text-tertiary transition-colors duration-150 ease hover:bg-background-primary-hover hover:text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          >
            组件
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
