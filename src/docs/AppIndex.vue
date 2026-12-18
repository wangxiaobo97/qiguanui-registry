<script setup lang="ts">
import QiIcon from "@/components/icon/QiIcon.vue";
import { APPLICATION } from "./data";

/**
 * 应用组件总览。
 *
 * 不给缩略图：应用层的一个组件就是一整块页面，塞进 16:10 的卡片里只剩一片
 * 灰糊，看不出任何东西。用图标 + 一句话 + 装什么，比截图有用。
 *
 * 与「组件」页分开的原因：基础组件是零件，应用层是「已经拼好的半成品」，
 * 两边的选用标准不同 —— 前者看视觉，后者看契约。混在一张九宫格里，
 * 读者会以为它们是一个层级的东西。
 */
const count = APPLICATION.length;
</script>

<template>
  <article class="flex flex-col gap-3">
    <nav class="flex items-center gap-1.5 whitespace-nowrap text-caption-1-medium text-text-tertiary">
      应用组件
    </nav>

    <header class="flex flex-col gap-3">
      <h1 class="text-title-1-medium text-text-primary">应用组件</h1>
      <p class="text-headline-medium text-balance text-text-secondary">
        {{ count }} 个页面级构件。装一个就带上一整块行为 —— 工具栏、多选、分页、吸底保存条，不用在每个页面里重写一遍。
      </p>
    </header>

    <div class="flex flex-col gap-3 rounded-2xl border border-border-button-default bg-background-secondary-default p-4">
      <p class="text-body-2-medium text-text-primary">它们和基础组件不是竞争关系</p>
      <p class="text-[13px] leading-5 text-text-secondary">
        应用组件内部用的就是基础组件，装的时候依赖会自动带上（<code class="font-mono text-[12px]">record-table</code>
        会拉 <code class="font-mono text-[12px]">table / checkbox / pagination / panel</code>）。所以改一个基础组件的样式，所有装过它的应用组件一起变。
        需要更自由的排布时，直接用基础组件拼，不必为了「统一」套一层。
      </p>
    </div>

    <div class="grid grid-cols-1 gap-3 pt-6 sm:grid-cols-2">
      <a
        v-for="item in APPLICATION"
        :key="item.name"
        :href="`?view=docs&p=${item.name}`"
        class="group flex flex-col gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-4 transition-colors duration-150 hover:border-border-button-hover"
      >
        <div class="flex items-center gap-3">
          <span
            class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-background-inner-default text-foreground-icon-secondary"
          >
            <QiIcon :name="item.icon" cls="size-5" />
          </span>
          <span class="flex min-w-0 flex-1 flex-col">
            <span class="flex items-center gap-2">
              <span class="truncate text-body-medium text-text-primary">{{ item.title }}</span>
              <span
                v-if="item.tag"
                class="rounded-md bg-accent-50 px-1.5 py-px text-[10px] leading-4 font-semibold tracking-wide text-accent-600 uppercase dark:bg-accent-950 dark:text-accent-400"
              >
                {{ item.tag }}
              </span>
            </span>
            <code class="font-mono text-caption-1-regular text-text-tertiary">{{ item.name }}</code>
          </span>
        </div>

        <p class="text-[13px] leading-5 text-text-secondary">{{ item.description }}</p>
      </a>
    </div>
  </article>
</template>
