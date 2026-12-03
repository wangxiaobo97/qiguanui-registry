<script setup lang="ts">
import { onMounted, onUnmounted } from "vue";
import Button from "@/components/button/Button.vue";
import DocNav from "./DocNav.vue";
import DocToc from "./DocToc.vue";
import { applyTheme, clearTheme, initTheme, isDark, toggleTheme } from "./theme";

/**
 * 文档站外壳 —— 尺寸逐项对齐参考站：
 *
 *   外层       flex min-h-screen bg-background-full
 *   侧栏       sticky top-3 m-3 w-[260px] rounded-3xl shadow-sidebar
 *   内容包裹层 max-w-[1240px] gap-10 px-6 pt-10 pb-14
 *   正文列     main max-w-[900px] gap-3
 *   页内目录   sticky top-10 w-[180px]，xl 以下隐藏
 *
 * 页背景用 background-full 而不是 primary-default：侧栏是浮在页面上的卡片，
 * 两者必须有一点明度差，否则侧栏的圆角与阴影看不出来。
 */
defineProps<{ current: string }>();

// 暗色只在文档站生效，离开就撤掉 —— 模板页要留亮色基准给截图对照
onMounted(() => {
  initTheme();
  applyTheme();
});
onUnmounted(clearTheme);
</script>

<template>
  <div class="flex min-h-screen w-full bg-background-full">
    <aside
      class="sticky top-3 m-3 hidden h-[calc(100vh-24px)] w-[260px] shrink-0 flex-col gap-3 overflow-hidden rounded-3xl border border-border-button-white bg-background-secondary-default p-3 shadow-sidebar lg:flex"
    >
      <a
        href="?view=docs&p=index"
        class="flex w-full items-center gap-2 rounded-md px-1 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
      >
        <span class="text-title-3-semibold text-text-primary">QiguanUI</span>
        <!-- 版本标用 accent-50 底：实底会被读成「可点的按钮」，它只是一条状态标注 -->
        <span class="rounded-md bg-accent-50 px-1.5 py-0.5 text-[11px] leading-4 font-medium text-accent-600">Vue</span>
      </a>

      <DocNav :current="current" />

      <!-- 外观开关放侧栏底部：贴着导航最后一项会让人以为又多了一个入口 -->
      <div class="mt-auto flex items-center justify-between gap-2 border-t border-border-button-default pt-2.5">
        <span class="text-caption-1-regular text-text-tertiary">外观</span>
        <Button variant="secondary" size="small" @click="toggleTheme">
          {{ isDark ? "亮色" : "暗色" }}
        </Button>
      </div>
    </aside>

    <div class="min-w-0 flex-1">
      <div class="mx-auto flex w-full max-w-[1240px] justify-center gap-10 px-6 pt-10 pb-14 sm:px-10">
        <main class="flex w-full min-w-0 max-w-[900px] flex-col gap-3">
          <slot />
        </main>
        <aside class="sticky top-10 hidden h-fit w-[180px] shrink-0 pt-4 xl:block">
          <DocToc :page="current" />
        </aside>
      </div>
    </div>
  </div>
</template>
