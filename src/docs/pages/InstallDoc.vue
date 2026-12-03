<script setup lang="ts">
import GuidePage from "../GuidePage.vue";
import DocSection from "../DocSection.vue";
import CodeBlock from "../CodeBlock.vue";

/**
 * 安装页。
 *
 * 参考站那一版是 `npx shadcn add …`：它有 CLI。这一版有 registry 产物，但还
 * 没有 CLI，所以「命令」仍是真实的两步 —— 拷样式、拷组件 —— 外加一条取
 * registry JSON 的路子（给脚本与 AI 用）。等 CLI 做出来，这一页再加第一个 tab。
 *
 * 命令里的路径都以本仓库为源，读者在自己项目里执行时改右侧目标路径即可。
 */
const CODE_SCAFFOLD = `npm create vite@latest my-app -- --template vue-ts
cd my-app
npm i tailwindcss @tailwindcss/vite reka-ui`;
const CODE_STYLES = `cp src/styles/tokens.css src/styles/utilities.css \\
   src/styles/table.css  src/styles/motion.css 你的项目/src/styles/`;
const CODE_ENTRY = `@import "tailwindcss";
@import "./styles/tokens.css";
@import "./styles/utilities.css";
@import "./styles/table.css";
@import "./styles/motion.css";`;
const CODE_COMPONENT = `cp -r src/components/button src/components/icon 你的项目/src/components/
cp src/lib/cx.ts 你的项目/src/lib/`;
// 示例里不要出现脚本的结束标签 —— 它会把外层 SFC 提前闭合，编译时报「没有默认导出」。
const CODE_USE = `<!-- 组件页的「安装」区会把该组件族的文件清单列全，照着复制最稳 -->

// 页面脚本里：
import Button from "@/components/button/Button.vue";

<!-- 模板里： -->
<Button leading-icon="QiPlus">新建客户</Button>`;
const CODE_BATCH = `BASE=~/WorkBuddy/qiguanui-vue
cp -r "$BASE/src/components/." src/components/
cp "$BASE/src/lib/cx.ts" src/lib/
cp "$BASE/src/styles/"{tokens,utilities,table,motion}.css src/styles/`;

const CODE_REGISTRY = `# 组件索引：名字、标题、一句话、类型
curl -s localhost:5175/r/registry.json

# 单个组件族的全部文件（path / content / dependencies）
curl -s localhost:5175/r/button.json`;

const NOTES = [
  "漏掉 tokens.css 那行 @import 不会报错，但所有颜色与字号失效 —— 页面会变成浏览器默认样式。",
  "reka-ui 对版本敏感，装的是精确版本；升到下一个 minor 前先跑一遍组件自检页。",
  "cx.ts 只有十几行，但每个组件的类名合并都靠它，漏拷会在运行时抛错而不是编译期。",
];
</script>

<template>
  <GuidePage
    crumb="快速入门"
    title="安装"
    description="组件以源码形式复制进项目，不是 npm 包。装完可直接改。"
  >
    <DocSection
      title="前置"
      description="Vue 3.5 + Tailwind v4 + Vite，且项目已经能跑 Tailwind —— 样式变量是挂在 Tailwind v4 的 @theme 上的。"
    >
      <CodeBlock :code="CODE_SCAFFOLD" label="从零开始" :prompt="false" />
    </DocSection>

    <DocSection
      title="基础样式"
      description="语义色、字号档位与两个自定义工具类，全在几个 CSS 文件里。"
    >
      <CodeBlock :code="CODE_STYLES" label="terminal" :prompt="false" />

      <p class="text-body-2-regular text-pretty text-text-tertiary">
        拷完不会自动生效，要在入口样式里按顺序 @import。顺序不能换 —— tokens 必须早于 utilities，否则 utilities 里的
        var() 解析不到值。
      </p>

      <CodeBlock :code="CODE_ENTRY" label="main.css" />
    </DocSection>

    <DocSection
      title="组件"
      description="一个组件族是一个目录；兄弟组件、工具函数与图标库会一并需要，不用逐个装。"
    >
      <CodeBlock :code="CODE_COMPONENT" label="terminal" :prompt="false" />
    </DocSection>

    <DocSection title="使用">
      <CodeBlock :code="CODE_USE" label="CustomersPage.vue" />
    </DocSection>

    <DocSection
      title="取 registry"
      description="每个组件族都有一条 JSON：文件路径、正文、外部依赖、兄弟依赖。给脚本和 AI 用，也方便一次拉齐。"
    >
      <CodeBlock :code="CODE_REGISTRY" label="terminal" :prompt="false" />
      <p class="text-body-2-regular text-pretty text-text-tertiary">
        索引在 /r/registry.json，单条是 /r/&lt;组件名&gt;.json。CLI 还没做，所以落盘仍要自己来；JSON 里的 path
        与仓库路径一致，照着写就行。
      </p>
    </DocSection>

    <DocSection title="批量" description="要整套搬走时，按目录名循环复制，比一个个点快。">
      <CodeBlock :code="CODE_BATCH" label="terminal" :prompt="false" />
    </DocSection>

    <DocSection title="注意">
      <ul class="flex flex-col gap-2">
        <li v-for="note in NOTES" :key="note" class="flex gap-2 text-body-2-regular text-text-secondary">
          <span class="mt-2 size-1 shrink-0 rounded-full bg-text-tertiary" aria-hidden="true" />
          <span class="text-pretty">{{ note }}</span>
        </li>
      </ul>
    </DocSection>
  </GuidePage>
</template>
