<script setup lang="ts">
/**
 * Breadcrumb —— 对应 React 版 components/base/breadcrumb。
 *
 * Figma: dashboard 1 面包屑（3731:3011）：每级 caption-1-medium，
 * 分隔符是 12px 的 chevron，颜色 text/tertiary，级间 10px。
 *
 * 分隔符交给 CSS，而不是让每个 BreadcrumbItem 自己判断「我是不是第一个」——
 * 组合式用法在 Vue 里拿不到兄弟数量，用 `li + li::before` 反而更稳，
 * 也不会因为条件渲染插错位置。窄容器下整条可横向滚动，滚动条藏起来。
 *
 *   <Breadcrumb>
 *     <BreadcrumbItem href="/" icon="QiArchive">工作台</BreadcrumbItem>
 *     <BreadcrumbItem href="/customers">客户</BreadcrumbItem>
 *     <BreadcrumbItem current>中电鸿信</BreadcrumbItem>
 *   </Breadcrumb>
 */
withDefaults(defineProps<{ label?: string }>(), { label: "Breadcrumb" });
</script>

<template>
  <nav
    data-slot="breadcrumb"
    :aria-label="label"
    class="flex w-full items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
  >
    <ol class="qg-crumb flex items-center gap-2.5 px-1">
      <slot />
    </ol>
  </nav>
</template>

<style scoped>
/* 相邻项之间的 chevron：用 mask 取形状、background 取颜色，跟 currentColor 解耦，
   这样分隔符颜色不会跟着某一级文字的 hover 变。
   选择器必须走 :deep —— <li> 是 BreadcrumbItem 的根节点，不携带本组件的
   scope 属性，普通的 `.qg-crumb > li` 一条都匹配不到（踩过一次）。 */
.qg-crumb :deep(li + li)::before {
  content: "";
  flex-shrink: 0;
  width: 12px;
  height: 12px;
  /* 列表的 gap 已经给了箭头左侧 10px，右侧自己补，两侧才等宽。 */
  margin-right: 10px;
  background-color: var(--color-text-tertiary);
  -webkit-mask: var(--qg-chevron) center / 12px 12px no-repeat;
  mask: var(--qg-chevron) center / 12px 12px no-repeat;
}

.qg-crumb {
  --qg-chevron: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M9 6l6 6-6 6'/%3E%3C/svg%3E");
}
</style>
