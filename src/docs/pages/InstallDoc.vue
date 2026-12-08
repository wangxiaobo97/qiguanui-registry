<script setup lang="ts">
import GuidePage from "../GuidePage.vue";
import DocSection from "../DocSection.vue";
import CodeBlock from "../CodeBlock.vue";
import { APPLICATION, COMPONENTS } from "../data";

/**
 * 安装页。
 *
 * 主路径是 CLI：registry 已有依赖闭包，工具能自己把 styles / cx / icon 带齐，
 * 并在装完检查别名、样式入口与 npm 依赖。手动拷文件降为「不想让脚本碰磁盘」时的备用。
 *
 * 命令都在本仓库目录下执行，--src 指向目标项目的 src。
 */
const TOTAL = COMPONENTS.length + APPLICATION.length;
const CODE_SCAFFOLD = `npm create vite@latest my-app -- --template vue-ts
cd my-app
npm i tailwindcss @tailwindcss/vite reka-ui tailwind-merge`;
const CODE_CLI = `# 在你的项目根目录直接执行，无需克隆组件库仓库
npx github:wangxiaobo97/qiguanui-registry add button table toast --src ./src`;
const CODE_CLI_MORE = `npx github:wangxiaobo97/qiguanui-registry list                  # 54 个组件的名字与一句话
npx github:wangxiaobo97/qiguanui-registry info table            # 文件、依赖、props 签名
npx github:wangxiaobo97/qiguanui-registry list-icons 搜索       # 图标名（55 个）
npx github:wangxiaobo97/qiguanui-registry outdated --src ./src  # 本地与 registry 的差异
npx github:wangxiaobo97/qiguanui-registry add button --dry-run  # 只看会写哪些文件`;
const CODE_UPGRADE = `# 先看差异，再决定覆盖哪些
npx github:wangxiaobo97/qiguanui-registry outdated --src ./src

# 更新（只会重写已存在且内容变了的文件）
npx github:wangxiaobo97/qiguanui-registry add button --overwrite --src ./src`;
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
const CODE_BATCH = `npx github:wangxiaobo97/qiguanui-registry add --all --src ./src`;

const CODE_REGISTRY = `# 组件索引：名字、标题、一句话、类型
curl -s https://wangxiaobo97.github.io/qiguanui-registry/r/registry.json

# 单个组件族的全部文件（path / content / dependencies）
curl -s https://wangxiaobo97.github.io/qiguanui-registry/r/button.json`;

const NOTES = [
  "漏掉 tokens.css 那行 @import 不会报错，但所有颜色与字号失效 —— 页面会变成浏览器默认样式。",
  "reka-ui 对版本敏感，装的是精确版本；升到下一个 minor 前先跑一遍组件自检页。",
  "cx.ts 只有十几行，但每个组件的类名合并都靠它，漏拷会在运行时抛错而不是编译期。",
  "组件内部用 @/ 互相引用。项目没配这个别名时 CLI 会报出来，别忽略那条提示。",
  ".qiguanui.json 要提交进仓库：团队里谁跑升级都靠它对差异，删了就只剩「全都算本地已改」。",
];
</script>

<template>
  <GuidePage
    crumb="快速入门"
    title="安装"
    description="组件以源码形式写进项目，不是 npm 包。装完可直接改。"
  >
    <DocSection
      title="前置"
      description="Vue 3.5 + Tailwind v4 + Vite，且项目已经能跑 Tailwind —— 样式变量是挂在 Tailwind v4 的 @theme 上的。"
    >
      <CodeBlock :code="CODE_SCAFFOLD" label="从零开始" :prompt="false" />
    </DocSection>

    <DocSection
      title="装组件"
      description="一条命令。依赖闭包自己带上：styles、cx、icon，外加你点名的组件。"
    >
      <CodeBlock :code="CODE_CLI" label="terminal" :prompt="false" />

      <p class="text-body-2-regular text-pretty text-text-tertiary">
        它会做四件事：拉齐依赖闭包 → 跳过已存在的文件（加 --overwrite 才覆盖，保护你改过的代码）→
        生成 src/styles/main.css → 检查 @ 别名与缺的 npm 依赖。
      </p>

      <CodeBlock :code="CODE_CLI_MORE" label="其他命令" :prompt="false" />
    </DocSection>

    <DocSection title="样式入口" description="CLI 会在首次安装时生成 main.css；项目已有自己的入口就手动补这几行。">
      <p class="text-body-2-regular text-pretty text-text-tertiary">
        顺序不能换 —— tokens 必须早于 utilities，否则 utilities 里的 var() 解析不到值。
      </p>

      <CodeBlock :code="CODE_ENTRY" label="main.css" />
    </DocSection>

    <DocSection title="使用">
      <CodeBlock :code="CODE_USE" label="CustomersPage.vue" />
    </DocSection>

    <DocSection
      title="升级"
      description="组件是复制进项目的源码，所以没有「锁版本」这回事 —— 靠 .qiguanui.json 记录装过什么、当时长什么样。"
    >
      <CodeBlock :code="CODE_UPGRADE" label="terminal" :prompt="false" />
      <p class="text-body-2-regular text-pretty text-text-tertiary">
        比对分四类：有新版本（你没动过，可安全覆盖）、本地已改（覆盖会丢你的改动）、文件缺失、registry 里已没有。
        记录里只存指纹不存全文，改过哪一行它不猜。
      </p>
    </DocSection>

    <DocSection
      title="手动拷贝"
      description="不想让脚本碰磁盘时走这条。一个组件族是一个目录，兄弟组件与图标库要一并带上。"
    >
      <CodeBlock :code="CODE_COMPONENT" label="terminal" :prompt="false" />
    </DocSection>

    <DocSection
      title="取 registry"
      description="每个组件族一条 JSON：文件路径、正文、外部依赖、兄弟依赖。给脚本和 AI 用。"
    >
      <CodeBlock :code="CODE_REGISTRY" label="terminal" :prompt="false" />
      <p class="text-body-2-regular text-pretty text-text-tertiary">
        索引在 /r/registry.json，单条是 /r/&lt;组件名&gt;.json。CLI 读的就是这两个地址，缺文件时用它反查最准。
      </p>
    </DocSection>

    <DocSection title="整套搬走" :description="`全量 ${TOTAL} 个组件一次写入，适合做对照或 fork 一套自己维护。`">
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
