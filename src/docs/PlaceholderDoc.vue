<script setup lang="ts">
import DocPage from "./DocPage.vue";
import { getEntry } from "./data";

/**
 * 未写文档的组件落地页。
 *
 * 与其把没写的组件从目录里藏掉（读者会以为这个库没有它），不如老实标出
 * 「文档待补」，并把人送去自检页看真实渲染 —— 那页上的每个组件都是能跑的。
 */
const props = defineProps<{ slug: string }>();
const entry = getEntry(props.slug);
</script>

<template>
  <DocPage :slug="slug" :title="entry?.title ?? slug" :description="entry?.description ?? '此组件文档尚未编写。'">
    <div class="mt-4 flex flex-col gap-3 rounded-2xl border border-border-button-default p-6">
      <p class="text-body-medium text-text-primary">文档待补</p>
      <p class="text-body-regular text-text-secondary">
        组件本身已经落地，示例与 API 表还没写。先到自检页看它的真实渲染：
      </p>
      <a
        href="?view=kit"
        class="w-fit text-body-medium text-accent-600 underline underline-offset-2 hover:text-accent-700"
      >
        打开组件自检页
      </a>
    </div>
  </DocPage>
</template>
