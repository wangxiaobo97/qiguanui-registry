<script setup lang="ts">
/**
 * 说明页骨架 —— 用于「开始使用 / 安装 / 智能体接入 / 颜色 / 字体排版 / 模板」。
 *
 * 与组件页（DocPage）的差别只有两处：面包屑的第二级不是「组件」而是分组名，
 * 底部不放上一页/下一页 —— 这些页不属于组件序列，硬接上去会指向错误的邻居。
 *
 * 标题区字号与组件页保持一致，两个模板在同一站里必须长得一样。
 */
defineProps<{ crumb: string; title: string; description: string }>();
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
            {{ crumb }}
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
  </article>
</template>
