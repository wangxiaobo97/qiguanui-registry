<script setup lang="ts">
/** public 资源在子路径部署时也要能取到。 */
const BASE = import.meta.env.BASE_URL;

import { APPLICATION, COMPONENTS } from "./data";

/**
 * 组件总览 —— 每张卡带一张缩略图。
 *
 * 图是 `scripts/make-thumbs.py` 从各组件页首屏示例里截的（只截组件本身，不截卡片边框），
 * 45 张统一成 1280×800（2 倍图，卡片在 Retina 下不会糊）。用静态图而不是把组件真渲染一遍：45 个组件的示例同时挂在一个
 * 页面里，弹层类组件会互相抢焦点，首屏也会拖到几秒。
 *
 * 应用层不在这里列图：一个组件就是一整块页面，截进 16:10 的卡片什么也看不见，
 * 所以单独一页、只给图标与契约说明。
 */
const total = COMPONENTS.length;
const appTotal = APPLICATION.length;
</script>

<template>
  <article class="flex flex-col gap-3">
    <nav class="flex items-center gap-1.5 whitespace-nowrap text-caption-1-medium text-text-tertiary">
      组件
    </nav>

    <header class="flex flex-col gap-3">
      <h1 class="text-title-1-medium text-text-primary">组件</h1>
      <p class="text-headline-medium text-balance text-text-secondary">
        Vue 版目前迁移 {{ total }} 个基础组件，每一个都有手写文档页、可跑的示例与 props 表。另有
        {{ appTotal }} 个页面级构件，在
        <a href="?view=docs&p=app-index" class="text-accent-600 underline-offset-2 hover:underline">应用组件</a>
        里单独列。
      </p>
    </header>

    <div class="grid grid-cols-1 gap-3 pt-6 sm:grid-cols-2">
      <a
        v-for="item in COMPONENTS"
        :key="item.name"
        :href="`?view=docs&p=${item.name}`"
        class="group flex flex-col overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default transition-colors duration-150 hover:border-border-button-hover"
      >
        <div class="overflow-hidden border-b border-border-button-default bg-background-primary-default">
          <img
            :src="`${BASE}thumbs/${item.name}.webp`"
            :alt="`${item.title} 示例`"
            loading="lazy"
            class="aspect-[16/10] w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>

        <div class="flex flex-col gap-1 p-4">
          <div class="flex items-center gap-2">
            <span class="text-body-medium text-text-primary">{{ item.title }}</span>
            <span
              v-if="item.tag"
              class="rounded-md bg-accent-50 px-1.5 py-px text-[10px] leading-4 font-semibold tracking-wide text-accent-600 uppercase dark:bg-accent-950 dark:text-accent-400"
            >
              {{ item.tag }}
            </span>
            <code class="ms-auto font-mono text-[11px] text-text-tertiary">{{ item.name }}</code>
          </div>
          <p class="line-clamp-2 text-[13px] leading-5 text-text-secondary">{{ item.description }}</p>
        </div>
      </a>
    </div>
  </article>
</template>
