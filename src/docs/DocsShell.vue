<script setup lang="ts">
import { onMounted, ref } from "vue";
import IconButton from "@/components/button/IconButton.vue";
import Drawer from "@/components/drawer/Drawer.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import { isDark, toggleTheme } from "@/lib/theme";
import DocNav from "./DocNav.vue";
import DocToc from "./DocToc.vue";

/**
 * 文档站外壳 —— 尺寸逐项对齐参考站：
 *
 *   外层       min-h-screen bg-background-full
 *   侧栏       sticky top-3 m-3 w-[260px] rounded-3xl shadow-sidebar，lg 以下不渲染
 *   窄屏顶栏   sticky top-0 h-[52px]，lg 以下才出现，右侧是目录入口
 *   内容包裹层 max-w-[1240px] gap-10 px-4 pt-6 pb-14 sm:px-10 lg:pt-10
 *   正文列     main max-w-[900px] gap-3
 *   页内目录   sticky top-10 w-[180px]，xl 以下隐藏
 *
 * 页背景用 background-full 而不是 primary-default：侧栏是浮在页面上的卡片，
 * 两者必须有一点明度差，否则侧栏的圆角与阴影看不出来。
 *
 * 窄屏为什么必须补一条顶栏：侧栏是 `hidden lg:flex`，1024px 以下整站就没有任何
 * 导航入口 —— 分享链接多半在手机上被点开，落到某一页之后只能看不能走。
 */
defineProps<{ current: string }>();

/** 窄屏目录抽屉。导航项是普通 <a>，点了整页重载，抽屉跟着卸载，不用手动关。 */
const navOpen = ref(false);

/**
 * 侧栏收起（260 → 72，只留图标）。
 *
 * 收起按钮放品牌行右侧 —— 底部那条已经给了外观开关，两个都在底部会挤成一对
 * 无关的图标；顶部这个位置和「这块是导航区」是同一个语义。
 *
 * 状态存 localStorage：文档站是整页跳转，不记的话每点一次条目侧栏就自己弹回来。
 */
const NAV_KEY = "qiguanui.docs.nav-collapsed";
const navShut = ref(false);

onMounted(() => {
  try {
    navShut.value = window.localStorage.getItem(NAV_KEY) === "1";
  } catch {
    /* 隐私模式下读不了，保持展开 */
  }
});

function toggleNav() {
  navShut.value = !navShut.value;
  try {
    window.localStorage.setItem(NAV_KEY, navShut.value ? "1" : "0");
  } catch {
    /* 存不了不影响本次交互 */
  }
}
</script>

<template>
  <div class="min-h-screen w-full bg-background-full">
    <!--
      窄屏顶栏。高 52px，和侧栏 logo 行等高，切到宽屏时不会跳一下。
      主题开关这里也放一份：窄屏没有侧栏底部，不放在这儿就没有切暗色的入口。
    -->
    <header
      class="sticky top-0 z-30 flex h-[52px] items-center justify-between gap-3 border-b border-border-button-white bg-background-full/85 px-4 backdrop-blur-md lg:hidden"
    >
      <a
        href="?view=docs&p=index"
        class="flex min-w-0 items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
      >
        <span class="text-title-3-semibold text-text-primary">Qiguan UI</span>
        <span class="shrink-0 rounded-md bg-accent-50 px-1.5 py-0.5 text-[11px] leading-4 font-medium text-accent-600 dark:bg-accent-950 dark:text-accent-400"
          >Vue</span
        >
      </a>
      <div class="flex shrink-0 items-center gap-1.5">
        <IconButton
          :icon="isDark ? 'QiSun' : 'QiMoonWaningCrescent'"
          :label="isDark ? '切换到亮色' : '切换到暗色'"
          size="small"
          @click="toggleTheme"
        />
        <IconButton icon="QiMenu" label="打开目录" size="small" @click="navOpen = true" />
      </div>
    </header>

    <div class="flex w-full">
      <aside
        :class="
          cx(
            'sticky top-3 m-3 hidden h-[calc(100vh-24px)] shrink-0 flex-col overflow-hidden rounded-3xl border border-border-button-white bg-background-secondary-default shadow-sidebar transition-[width] duration-200 lg:flex',
            navShut ? 'w-[72px] gap-2 p-2' : 'w-[260px] gap-3 p-3',
          )
        "
      >
        <!-- 品牌行：收起后缩成 Q 标，收起按钮一直贴在右侧 -->
        <div :class="cx('flex w-full shrink-0 items-center', navShut ? 'justify-center gap-1' : 'gap-2')">
          <a
            href="?view=docs&p=index"
            :class="
              cx(
                'flex min-w-0 items-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
                navShut ? '' : 'flex-1 gap-2 px-1',
              )
            "
            :aria-label="navShut ? 'Qiguan UI' : undefined"
          >
            <template v-if="navShut">
              <span
                class="flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent-500 text-body-semibold text-text-white"
                >Q</span
              >
            </template>
            <template v-else>
              <span class="text-title-3-semibold text-text-primary">Qiguan UI</span>
              <!-- 版本标用 accent-50 底：实底会被读成「可点的按钮」，它只是一条状态标注 -->
              <span
                class="rounded-md bg-accent-50 px-1.5 py-0.5 text-[11px] leading-4 font-medium text-accent-600 dark:bg-accent-950 dark:text-accent-400"
                >Vue</span
              >
            </template>
          </a>

          <button
            type="button"
            :aria-label="navShut ? '展开目录' : '收起目录'"
            :aria-expanded="!navShut"
            :class="
              cx(
                'flex shrink-0 cursor-pointer items-center justify-center rounded-lg text-foreground-icon-secondary transition-colors hover:bg-background-secondary-hover hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
                navShut ? 'size-6' : 'size-7',
              )
            "
            @click="toggleNav"
          >
            <QiIcon :name="navShut ? 'QiArrowRight' : 'QiArrowLeft'" cls="size-4" />
          </button>
        </div>

        <DocNav :current="current" :compact="navShut" @expand="navShut = false" />

        <!-- 外观开关：只留图标，文字版在 260 宽的侧栏里占了半行却只表达一件事 -->
        <div
          :class="
            cx(
              'flex shrink-0 items-center border-t border-border-button-default pt-2.5',
              navShut ? 'justify-center' : 'justify-end',
            )
          "
        >
          <button
            type="button"
            :aria-label="isDark ? '切换到亮色' : '切换到暗色'"
            :title="isDark ? '切换到亮色' : '切换到暗色'"
            class="flex size-8 cursor-pointer items-center justify-center rounded-lg text-foreground-icon-secondary transition-colors hover:bg-background-secondary-hover hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            @click="toggleTheme"
          >
            <QiIcon :name="isDark ? 'QiSun' : 'QiMoonWaningCrescent'" cls="size-4" />
          </button>
        </div>
      </aside>

      <div class="min-w-0 flex-1">
        <div class="mx-auto flex w-full max-w-[1240px] justify-center gap-10 px-4 pt-6 pb-14 sm:px-10 lg:pt-10">
          <main class="flex w-full min-w-0 max-w-[900px] flex-col gap-3">
            <slot />
          </main>
          <aside class="sticky top-10 hidden h-fit w-[180px] shrink-0 pt-4 xl:block">
            <DocToc :page="current" />
          </aside>
        </div>
      </div>
    </div>

    <!-- 抽屉里装同一份 DocNav：搜索、分组折叠、当前页高亮都不用再实现一遍 -->
    <Drawer v-model:open="navOpen" placement="start" size="sm" title="目录">
      <div class="flex h-full min-h-0 flex-col pb-2">
        <DocNav :current="current" />
      </div>
    </Drawer>
  </div>
</template>
