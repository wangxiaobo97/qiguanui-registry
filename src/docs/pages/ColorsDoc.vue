<script setup lang="ts">
import GuidePage from "../GuidePage.vue";
import DocSection from "../DocSection.vue";
import { COLOR_GROUPS, COLOR_TOTAL } from "../foundations";

/**
 * 颜色页。
 *
 * 色块直接用 `var(--color-*)` 渲染 —— 页面上看到的颜色就是组件正在用的颜色，
 * 不是另存的一份近似值。参考站的做法一样，所以这边不必再补十六进制。
 */
const total = COLOR_TOTAL;
const groups = COLOR_GROUPS;

/** 变量名里的连字符换成空格，色块下方一行读起来才像标签而不是代码。 */
const label = (name: string) => name.replace(/-/g, " ");
</script>

<template>
  <GuidePage
    crumb="基础规范"
    title="颜色"
    :description="`${total} 个颜色变量里，组件真正依赖的是语义层。改色请改语义变量的指向，不要直接改组件里的类名。`"
  >
    <DocSection title="怎么用">
      <p class="text-headline-medium text-pretty text-text-secondary">
        组件里只写语义类名（<code class="rounded bg-background-secondary-default px-1 py-0.5 font-mono text-[13px] text-text-primary">bg-background-primary-default</code>），不写色值、不用
        <code class="rounded bg-background-secondary-default px-1 py-0.5 font-mono text-[13px] text-text-primary">dark:</code>
        前缀。语义变量在
        <code class="rounded bg-background-secondary-default px-1 py-0.5 font-mono text-[13px] text-text-primary">src/styles/tokens.css</code>
        里各自指向一套基色，明暗切换时指向自动改，组件不用感知。
      </p>

      <div class="flex flex-col gap-1 rounded-2xl border border-border-button-default px-4 py-3">
        <p class="text-body-medium text-text-primary">
          三段式：基础色阶（gray-100 / blue-500）→ 语义变量（background-primary-default）→ 组件类名（bg-background-primary-default）。中间那层是唯一允许被组件引用的。
        </p>
        <p class="text-body-2-regular text-text-tertiary">
          本页色块用 var(--color-*) 实时渲染，所以你看到的颜色就是组件实际使用的颜色，跟着 tokens.css 一起变。
        </p>
      </div>
    </DocSection>

    <DocSection
      v-for="group in groups"
      :key="group.title"
      :title="group.title"
      :description="group.description"
    >
      <div class="grid grid-cols-2 gap-x-3 gap-y-4 pt-1 sm:grid-cols-4">
        <div v-for="item in group.items" :key="item.name" class="flex min-w-0 flex-col gap-1.5">
          <div
            class="h-10 rounded-lg border border-border-button-default"
            :style="{ backgroundColor: `var(${item.token})` }"
            :title="`${item.token}: ${item.value}`"
          />
          <span class="truncate text-[11px] leading-4 text-text-secondary">{{ label(item.name) }}</span>
        </div>
      </div>
    </DocSection>
  </GuidePage>
</template>
