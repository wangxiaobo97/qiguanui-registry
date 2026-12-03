<script setup lang="ts">
import { computed } from "vue";
import CodeBlock from "./CodeBlock.vue";

/**
 * 安装区。
 *
 * 参考站这里分 CLI / 手动两条路，CLI 靠一套 registry（/r/*.json）支撑。
 * Vue 版有 registry 产物、还没有 CLI，所以只留真实可走的一条：把源码文件
 * 按路径复制进项目，另一条『取 registry』在安装页里单独写。
 *
 * 文件清单不手写：`import.meta.glob` 只取键名（不是 eager，不会执行模块），
 * 所以列出来的是构建期真实存在的路径，不会出现文档里写了、仓库里没有的文件。
 */
const props = withDefaults(
  defineProps<{
    /** 组件目录名，用来筛出该组件自己的源文件 */
    slug?: string;
    /** 显式给清单时优先用它 */
    files?: string[];
    /** 需要 npm 安装的运行时依赖 */
    deps?: string[];
    tokensPath?: string;
  }>(),
  { files: () => [], deps: () => [], tokensPath: "../styles/tokens.css" },
);

const ALL = import.meta.glob("../components/**/*.{vue,json,ts}", { eager: true });

/** 每个组件页都要一起复制的公共文件，缺一个都跑不起来。 */
const SHARED = [
  "src/components/icon/QiIcon.vue",
  "src/components/icon/icons.json",
  "src/lib/cx.ts",
  "src/styles/tokens.css",
  "src/styles/utilities.css",
];

const fileList = computed(() => {
  if (props.files.length) return props.files;
  if (!props.slug) return SHARED;
  const own = Object.keys(ALL)
    .filter((key) => key.includes(`/components/${props.slug}/`))
    .map((key) => key.replace(/^\.\.\//, "src/"))
    .sort();
  return [...own, ...SHARED];
});

const tokensImport = computed(
  () => `@import "tailwindcss";\n@import "${props.tokensPath}";`,
);
</script>

<template>
  <section id="安装" class="flex scroll-mt-14 flex-col gap-6 pt-10">
    <div class="flex flex-col gap-2.5">
      <h2 class="text-title-2-medium text-text-primary">安装</h2>
      <p class="text-headline-medium text-text-secondary">按路径复制源码，三步即可跑起来。</p>
      <p class="text-body-regular text-text-secondary">
        CLI 安装还没做；每个组件族有 registry JSON（/r/&lt;组件名&gt;.json），源码与设计变量都在一个仓库里。
      </p>
    </div>

    <ol class="flex flex-col gap-5">
      <li class="flex gap-3">
        <span class="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-background-tertiary-default text-[11px] font-medium text-text-secondary">1</span>
        <div class="min-w-0 flex-1">
          <p class="text-body-medium text-text-primary">复制源码</p>
          <p class="mt-1 text-body-regular text-text-secondary">
            把下列文件按相同路径放进项目，共 {{ fileList.length }} 个：
          </p>
          <ul class="mt-2 flex flex-col gap-1">
            <li v-for="file in fileList" :key="file" class="font-mono text-[13px] text-text-secondary">{{ file }}</li>
          </ul>
        </div>
      </li>

      <li class="flex gap-3">
        <span class="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-background-tertiary-default text-[11px] font-medium text-text-secondary">2</span>
        <div class="min-w-0 flex-1">
          <p class="text-body-medium text-text-primary">安装依赖</p>
          <p v-if="deps.length" class="mt-1 text-body-regular text-text-secondary">
            行为层由 Reka UI 承载，另需装它（Vue 与 Tailwind v4 由项目自带）：
          </p>
          <code v-if="deps.length" class="mt-2 inline-block font-mono text-[13px] text-text-primary">npm i {{ deps.join(" ") }}</code>
          <p v-else class="mt-1 text-body-regular text-text-secondary">
            本组件不引入额外运行时依赖，只需项目已有 Vue 3.5 与 Tailwind v4。
          </p>
        </div>
      </li>

      <li class="flex gap-3">
        <span class="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-background-tertiary-default text-[11px] font-medium text-text-secondary">3</span>
        <div class="min-w-0 flex-1">
          <p class="text-body-medium text-text-primary">引入设计变量</p>
          <p class="mt-1 text-body-regular text-text-secondary">
            组件只引用语义类名（如 <code class="rounded-md bg-background-secondary-default px-1.5 py-0.5 font-mono text-[13px] text-text-primary">bg-background-primary-default</code>），所以全局样式里必须先引入一次变量文件：
          </p>
          <div class="mt-2">
            <CodeBlock label="css" :code="tokensImport" />
          </div>
          <p class="mt-2 text-[13px] leading-5 text-text-tertiary">
            这一行提供全部语义色、字号与自定义工具类。漏掉不会报错，但视觉失效。
          </p>
        </div>
      </li>
    </ol>
  </section>
</template>
