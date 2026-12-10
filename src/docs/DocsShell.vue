<script setup lang="ts">
import { ref } from "vue";
import IconButton from "@/components/button/IconButton.vue";
import Drawer from "@/components/drawer/Drawer.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { isDark, toggleTheme } from "@/lib/theme";
import DocNav from "./DocNav.vue";
import DocToc from "./DocToc.vue";

const GITHUB_URL = "https://github.com/wangxiaobo97/qiguanui-registry";

/**
 * 文档站外壳 —— 尺寸逐项对齐参考站：
 *
 *   外层       min-h-screen bg-background-full
 *   侧栏       sticky top-3 m-3 w-[260px] rounded-3xl shadow-sidebar，lg 以下不渲染
 *   窄屏顶栏   sticky top-0 h-[52px]，lg 以下才出现，右侧是外观 + 目录入口
 *   内容包裹层 max-w-[1240px] gap-10 px-4 pt-6 pb-14 sm:px-10 lg:pt-10
 *   正文列     main max-w-[900px] gap-3
 *   页内目录   sticky top-10 w-[180px]，xl 以下隐藏
 *
 * 页背景用 background-full 而不是 primary-default：侧栏是浮在页面上的卡片，
 * 两者必须有一点明度差，否则侧栏的圆角与阴影看不出来。
 *
 * 窄屏为什么必须补一条顶栏：侧栏是 `hidden lg:flex`，1024px 以下整站就没有任何
 * 导航入口 —— 分享链接多半在手机上被点开，落到某一页之后只能看不能走。
 *
 * 侧栏**不做收起**。文档站是「按名字找组件」的地方，260 宽的条目名本身就是索引；
 * 收成 72 的图标栏后要逐个 hover 才认得出，反而更慢。真正需要腾宽度的是产品
 * 里的表格页，所以收起只在模板站的 AppShell 上提供（在它的底部条）。
 */
defineProps<{ current: string }>();

/** 站内切页由 DocsView 接管，这里只把点击透传上去。 */
const emit = defineEmits<{ navigate: [name: string] }>();

/**
 * 统一接管站内文档链接（侧栏、总览卡片、正文里的交叉引用）。
 * 只处理同路径下的 `?view=docs&p=…`；带修饰键或指向模板页的链接仍走浏览器。
 */
function onShellClick(event: MouseEvent) {
  if (event.defaultPrevented) return;
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const anchor = (event.target as HTMLElement | null)?.closest("a");
  const href = anchor?.getAttribute("href");
  if (!href) return;
  const url = new URL(href, window.location.href);
  if (url.pathname !== window.location.pathname) return;
  if (url.searchParams.get("view") !== "docs") return;
  const p = url.searchParams.get("p");
  if (!p) return;
  event.preventDefault();
  emit("navigate", p);
}

/** 窄屏目录抽屉。站内切页走 pushState 无刷新，导航后需手动收起抽屉。 */
const navOpen = ref(false);

function onDrawerNavigate(name: string) {
  navOpen.value = false;
  emit("navigate", name);
}
</script>

<template>
  <div class="min-h-screen w-full bg-background-full" @click="onShellClick">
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
        <a
          :href="GITHUB_URL"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub 仓库"
          title="GitHub 仓库"
          class="flex size-8 items-center justify-center rounded-lg text-foreground-icon-secondary transition-colors hover:bg-background-secondary-hover hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
        >
          <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" class="size-4">
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
          </svg>
        </a>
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
        class="sticky top-3 m-3 hidden h-[calc(100vh-24px)] w-[260px] shrink-0 flex-col gap-3 overflow-hidden rounded-3xl border border-border-button-white bg-background-secondary-default p-3 shadow-sidebar lg:flex"
      >
        <!-- 品牌行 -->
        <div class="flex w-full shrink-0 items-center gap-2">
          <a
            href="?view=docs&p=index"
            class="flex min-w-0 flex-1 items-center gap-2 rounded-md px-1 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          >
            <span class="text-title-3-semibold text-text-primary">Qiguan UI</span>
            <!-- 版本标用 accent-50 底：实底会被读成「可点的按钮」，它只是一条状态标注 -->
            <span
              class="rounded-md bg-accent-50 px-1.5 py-0.5 text-[11px] leading-4 font-medium text-accent-600 dark:bg-accent-950 dark:text-accent-400"
              >Vue</span
            >
          </a>
        </div>

        <DocNav :current="current" @navigate="emit('navigate', $event)" />

        <!--
          外观开关：只留图标，文字版在 260 宽的侧栏里占了半行却只表达一件事。
          靠左放，和上面搜索框的放大镜落在同一条竖线上（px-1 + size-8 内居中 = 24px），
          靠右会孤零零贴在边缘，像漏排了一格。
        -->
        <div class="flex w-full shrink-0 items-center justify-between border-t border-border-button-default px-1 pt-2.5">
          <button
            type="button"
            :aria-label="isDark ? '切换到亮色' : '切换到暗色'"
            :title="isDark ? '切换到亮色' : '切换到暗色'"
            :class="
              'flex size-8 cursor-pointer items-center justify-center rounded-lg text-foreground-icon-secondary transition-colors hover:bg-background-secondary-hover hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring'
            "
            @click="toggleTheme"
          >
            <QiIcon :name="isDark ? 'QiSun' : 'QiMoonWaningCrescent'" cls="size-4" />
          </button>
          <a
            :href="GITHUB_URL"
            target="_blank"
            rel="noopener noreferrer"
            title="访问 GitHub 仓库"
            class="flex h-8 items-center gap-1.5 rounded-lg px-2 text-body-2-medium text-text-secondary transition-colors hover:bg-background-secondary-hover hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          >
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" class="size-4 shrink-0">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
            </svg>
            <span>GitHub</span>
            <span aria-hidden="true" class="text-[11px] opacity-60">↗</span>
          </a>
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
        <DocNav :current="current" @navigate="onDrawerNavigate" />
      </div>
    </Drawer>
  </div>
</template>
