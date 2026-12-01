<script setup lang="ts">
import { COMPONENTS } from "./data";

/**
 * 组件总览 —— 只做一件事：把已迁移的 20 个组件按名字列全，让读者知道
 * 这一版有什么、没有什么。已经有文档页的用蓝点标出来。
 */
const total = COMPONENTS.length;
</script>

<template>
  <article class="flex flex-col gap-3">
    <nav class="flex items-center gap-1.5 whitespace-nowrap text-caption-1-medium text-text-tertiary">
      组件
    </nav>

    <header class="flex flex-col gap-3">
      <h1 class="text-title-1-medium text-text-primary">组件</h1>
      <p class="text-headline-medium text-balance text-text-secondary">
        Vue 版目前迁移 {{ total }} 个组件，每一个都有手写文档页与可跑的示例。
      </p>
    </header>

    <div class="grid grid-cols-1 gap-3 pt-6 sm:grid-cols-2">
      <a
        v-for="item in COMPONENTS"
        :key="item.name"
        :href="`?view=docs&p=${item.name}`"
        class="group flex flex-col gap-1.5 rounded-2xl border border-border-button-default bg-background-primary-default p-4 transition-colors duration-150 hover:border-border-button-hover hover:bg-background-primary-hover"
      >
        <div class="flex items-center gap-2">
          <span class="text-body-medium text-text-primary">{{ item.title }}</span>
          <code class="ms-auto font-mono text-[11px] text-text-tertiary">{{ item.name }}</code>
        </div>
        <p class="line-clamp-2 text-[13px] leading-5 text-text-secondary">{{ item.description }}</p>
      </a>
    </div>
  </article>
</template>
