<script setup lang="ts">
import GuidePage from "../GuidePage.vue";
import DocSection from "../DocSection.vue";
import CodeBlock from "../CodeBlock.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { ALL_ENTRIES } from "../data";

/**
 * 开始使用。
 *
 * 三条入口按「你现在处在哪一步」分，而不是按功能分：项目里已经有了、要从零开始、
 * 想让 AI 代写。三条路径的终点都是同一份源码，所以卡片只是分流，不是三套东西。
 *
 * 横幅里的三张截图取自本仓库真实页面（台账 / 组件自检 / 组件文档），
 * 不是占位图 —— 换页面时重截一次即可，路径固定。
 */
const total = ALL_ENTRIES.length;

const ENTRIES = [
  {
    icon: "QiArchive",
    title: "项目里已有 Qiguan UI",
    copy: "组件已在源码里，直接具名导入。",
    action: "看组件",
    href: "?view=docs&p=index",
  },
  {
    icon: "QiCircleDownload",
    title: "新项目要用",
    copy: "把 tokens 与组件源码复制进去。",
    action: "安装",
    href: "?view=docs&p=install",
  },
  {
    icon: "QiInformation",
    title: "让 AI 写页面",
    copy: "把规则与组件清单交给智能体。",
    action: "接入",
    href: "?view=docs&p=ai",
  },
];

const REASONS = [
  {
    icon: "QiArchive",
    title: "源码归你所有",
    copy: "组件以源码复制进项目，没有运行时包、没有 lock-in，改哪一行都行。",
  },
  {
    icon: "QiRectangleKeyboard",
    title: "为智能体而设计",
    copy: "导入约定与硬禁止写在同一份清单里，组件页的 props 表就是签名，AI 读一遍就能产出可编译的代码。",
  },
  {
    icon: "QiCircleCheck",
    title: "无障碍默认就绪",
    copy: "表单与弹层基于 Reka UI，标签、焦点管理、键盘行为与 ARIA 都由组件带上。",
  },
  {
    icon: "QiTagVert",
    title: "一套语义令牌",
    copy: "颜色与字号只写语义名，不写 hex 与 px。换主题时改一处，全站跟着变。",
  },
  {
    icon: "QiEye",
    title: "内置深浅两套",
    copy: "语义色随 .dark 自动翻转，组件里不需要出现任何 dark: 覆盖。",
  },
  {
    icon: "QiChartColumn",
    title: "为数据密集界面而生",
    copy: "台账、筛选、分页、详情卡与状态标签，都是按「一屏多条」的场景做的。",
  },
];

/** 部署在子路径（GitHub Pages 的 /qiguanui-registry/）时也必须能找到 public 资源。 */
const BASE = import.meta.env.BASE_URL;

const SHOTS = [
  { src: `${BASE}previews/tpl-customers.webp`, alt: "客户台账页" },
  { src: `${BASE}previews/tpl-kit.webp`, alt: "组件自检页" },
  { src: `${BASE}previews/tpl-docs.webp`, alt: "组件文档页" },
];

const CODE_TOKENS = "cp src/styles/tokens.css src/styles/utilities.css 你的项目/src/styles/";
const CODE_COMPONENT = "cp -r src/components/button src/components/icon 你的项目/src/components/";
</script>

<template>
  <GuidePage
    crumb="快速入门"
    title="开始使用"
    description="Qiguan UI 是源码资产，不是 npm 包。按你的处境选一条。"
  >
    <!-- 横幅：流动极光底 + 点阵网格 + 三张真实页面截图，底部裁切出去 -->
    <section
      class="qg-hero relative isolate mt-1 flex flex-col items-center gap-2 overflow-hidden rounded-3xl border border-border-button-default bg-accent-50 px-6 pt-9 dark:bg-accent-950/60"
    >
      <!-- 背景动效层：柔和极光光斑 + 径向渐隐点阵 -->
      <div aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div class="qg-hero-grid absolute inset-0" />
        <div class="qg-hero-orb qg-hero-orb-1" />
        <div class="qg-hero-orb qg-hero-orb-2" />
        <div class="qg-hero-orb qg-hero-orb-3" />
      </div>

      <span class="relative z-10 text-[11px] leading-4 tracking-[0.22em] text-accent-600 dark:text-accent-400"
        >DESIGN SYSTEM</span
      >
      <h2 class="relative z-10 text-title-1-semibold text-text-primary">后台管理系统的设计系统</h2>
      <p class="relative z-10 text-center text-headline-medium text-text-secondary">
        {{ total }} 个组件 · 18 个页面模板 · 一套语义 token，源码直接复制进项目。
      </p>

      <!-- 截图固定高度、底部被卡片边缘裁掉 —— 参考站也是这个处理，露出一截比缩到完整更清楚 -->
      <div class="relative z-10 mt-6 h-[170px] w-full overflow-hidden">
        <div class="grid w-full grid-cols-3 items-start gap-1.5">
          <img
            v-for="shot in SHOTS"
            :key="shot.src"
            :src="shot.src"
            :alt="shot.alt"
            class="w-full rounded-t-xl border border-border-button-default bg-background-primary-default shadow-sm transition-transform duration-300 ease-out hover:-translate-y-1"
          />
        </div>
      </div>
    </section>

    <div class="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-3">
      <div
        v-for="entry in ENTRIES"
        :key="entry.title"
        class="flex flex-col gap-3 rounded-2xl border border-border-button-default p-4"
      >
        <span class="flex size-8 items-center justify-center rounded-lg bg-background-tertiary-default">
          <QiIcon :name="entry.icon" cls="size-4 text-text-secondary" />
        </span>
        <div class="flex flex-col gap-1">
          <p class="text-body-medium text-text-primary">{{ entry.title }}</p>
          <p class="text-body-2-regular text-text-secondary">{{ entry.copy }}</p>
        </div>
        <a
          :href="entry.href"
          class="mt-auto rounded-md text-body-2-medium text-accent-600 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring"
        >
          {{ entry.action }}
        </a>
      </div>
    </div>

    <DocSection title="为什么选 Qiguan UI">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div
          v-for="reason in REASONS"
          :key="reason.title"
          class="flex flex-col gap-2 rounded-2xl border border-border-button-default p-4"
        >
          <QiIcon :name="reason.icon" cls="size-4 text-text-secondary" />
          <p class="text-body-medium text-text-primary">{{ reason.title }}</p>
          <p class="text-body-2-regular text-pretty text-text-secondary">{{ reason.copy }}</p>
        </div>
      </div>
    </DocSection>

    <DocSection
      title="安装"
      description="两件事：一套样式变量，一批组件源码。内部依赖已经处理过，不用逐个装。"
    >
      <div class="flex flex-col gap-2">
        <div class="flex flex-col gap-2">
          <p class="text-body-medium text-text-primary">基础样式</p>
          <CodeBlock :code="CODE_TOKENS" variant="inline" :prompt="false" label="bash" />
        </div>
        <div class="flex flex-col gap-2">
          <p class="text-body-medium text-text-primary">组件</p>
          <CodeBlock :code="CODE_COMPONENT" variant="inline" :prompt="false" label="bash" />
        </div>
      </div>

      <p class="text-body-2-regular text-text-tertiary">
        前置：Vue 3.5 + Tailwind v4。
        <a href="?view=docs&p=install" class="text-accent-600 hover:underline">完整安装步骤 →</a>
      </p>
    </DocSection>
  </GuidePage>
</template>

<style scoped>
.qg-hero-grid {
  background-image: radial-gradient(color-mix(in srgb, var(--color-accent-500) 18%, transparent) 1px, transparent 1px);
  background-size: 22px 22px;
  -webkit-mask-image: radial-gradient(ellipse 78% 72% at 50% 24%, #000 35%, transparent 100%);
  mask-image: radial-gradient(ellipse 78% 72% at 50% 24%, #000 35%, transparent 100%);
}

.qg-hero-orb {
  position: absolute;
  border-radius: 9999px;
  filter: blur(56px);
  will-change: transform;
}

.qg-hero-orb-1 {
  top: -72px;
  left: -48px;
  width: 300px;
  height: 240px;
  background: color-mix(in srgb, var(--color-accent-400) 34%, transparent);
  animation: qg-hero-drift-1 14s ease-in-out infinite alternate;
}

.qg-hero-orb-2 {
  top: -56px;
  right: -40px;
  width: 280px;
  height: 220px;
  background: color-mix(in srgb, var(--color-status-cyan-text) 24%, transparent);
  animation: qg-hero-drift-2 17s ease-in-out infinite alternate;
}

.qg-hero-orb-3 {
  bottom: -64px;
  left: 34%;
  width: 320px;
  height: 200px;
  background: color-mix(in srgb, var(--color-status-purple-text) 20%, transparent);
  animation: qg-hero-drift-3 20s ease-in-out infinite alternate;
}

:global(.dark) .qg-hero-orb-1 {
  background: color-mix(in srgb, var(--color-accent-500) 28%, transparent);
}

:global(.dark) .qg-hero-orb-2 {
  background: color-mix(in srgb, var(--color-status-cyan-text) 20%, transparent);
}

:global(.dark) .qg-hero-orb-3 {
  background: color-mix(in srgb, var(--color-status-purple-text) 18%, transparent);
}

@keyframes qg-hero-drift-1 {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  100% {
    transform: translate3d(68px, 34px, 0) scale(1.12);
  }
}

@keyframes qg-hero-drift-2 {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  100% {
    transform: translate3d(-64px, 42px, 0) scale(1.08);
  }
}

@keyframes qg-hero-drift-3 {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  100% {
    transform: translate3d(44px, -28px, 0) scale(1.14);
  }
}

@media (prefers-reduced-motion: reduce) {
  .qg-hero-orb {
    animation: none;
  }
}
</style>
