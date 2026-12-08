<script setup lang="ts">
import Breadcrumb from "@/components/breadcrumb/Breadcrumb.vue";
import BreadcrumbItem from "@/components/breadcrumb/BreadcrumbItem.vue";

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
    <Breadcrumb label="页面路径">
      <BreadcrumbItem href="?view=docs&p=index">{{ crumb }}</BreadcrumbItem>
      <BreadcrumbItem current>{{ title }}</BreadcrumbItem>
    </Breadcrumb>

    <header class="flex flex-col gap-3">
      <h1 class="text-title-1-medium text-text-primary">{{ title }}</h1>
      <p class="text-headline-medium text-balance text-text-secondary">{{ description }}</p>
    </header>

    <slot />
  </article>
</template>
