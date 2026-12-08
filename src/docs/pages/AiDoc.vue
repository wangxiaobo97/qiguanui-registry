<script setup lang="ts">
import GuidePage from "../GuidePage.vue";
import DocSection from "../DocSection.vue";
import CodeBlock from "../CodeBlock.vue";
import { APPLICATION, COMPONENTS } from "../data";

/**
 * 智能体接入。
 *
 * 两个产物给 AI 用：`public/llms.txt`（铁律 + 每个组件的 API 摘要）与
 * `public/r/*.json`（每个组件族的全部源码正文）。都由
 * `scripts/build-registry.mjs` 从源码生成，不手写，所以不会和组件对不上。
 *
 * 地址写成根相对路径，本地开发时就是 localhost:5175/llms.txt —— 不摆一个
 * 当前打不开的公网 URL。
 */
const TOTAL = COMPONENTS.length + APPLICATION.length;
const TOTAL_HINT = "https://wangxiaobo97.github.io/qiguanui-registry/llms.txt";
const PROPS_HINT = "https://wangxiaobo97.github.io/qiguanui-registry/r/registry.json";

const CODE_PROMPT = `读下面两个地址，然后写一个「客户续约风险」列表页。

- https://wangxiaobo97.github.io/qiguanui-registry/llms.txt
  铁律与全部组件的 props 签名，先读这一份，不要猜 API
- https://wangxiaobo97.github.io/qiguanui-registry/r/registry.json
  组件索引。找到要用的组件后，再读 https://wangxiaobo97.github.io/qiguanui-registry/r/<name>.json 拿它的完整源码
  （如需自动安装到项目，运行 npx github:wangxiaobo97/qiguanui-registry add <name> --src ./src）

要求：
1. 只用清单里有的组件
2. 默认导入并指到具体文件：import Button from "@/components/button/Button.vue"（不要加花括号，也没有桶文件）
3. 图标只传 icons.json 里有的名字，不确定就只写文字
4. 颜色、字号只用语义 token，不写 hex 与 px
5. 台账页用 Table + Pagination，不要自己拼 <table>
6. 字段只取下面给的，不要带组件示例里的字段
7. 输出完整文件，不省略

页面字段：
- 客户名称 / 负责人 / 到期日 / 续约金额
- 顶部两个数：待续约、已流失`;

const TOOLS = [
  { tool: "Cursor", how: "@ 上 public/llms.txt 与要改的组件目录；规则写进 .cursor/rules" },
  { tool: "Claude Code", how: "CLAUDE.md 里 @public/llms.txt，需要实现细节时再让它读 public/r/<name>.json" },
  { tool: "任意对话", how: "粘贴 llms.txt 全文，再附上要做的页面与字段" },
];

const AFTER = [
  "跑 vue-tsc --noEmit —— 类型过不了就是导入写错了，先看报错的路径。",
  "对照组件页的 props 表核参数名，AI 最常错的是受控值的写法与事件名。",
  "把生成的页面挂进 App.vue 的入口，再开 ?view=kit 看一眼有没有被样式带歪。",
];
</script>

<template>
  <GuidePage
    crumb="快速入门"
    title="智能体接入"
    description="把规则与组件清单交给 AI，产出的页面直接能编译。"
  >
    <DocSection title="地址">
      <div class="flex flex-col gap-2">
        <div class="flex flex-col gap-2">
          <p class="text-body-medium text-text-primary">规则与签名</p>
          <CodeBlock :code="TOTAL_HINT" variant="inline" :prompt="false" label="/llms.txt" />
          <p class="text-body-2-regular text-text-tertiary">
            一份文件装完：十条铁律、{{ TOTAL }} 个组件的一句话说明、每个组件的 props / emits / slots。props 由构建脚本从 defineProps 抽取，与源码同源。
          </p>
        </div>

        <div class="flex flex-col gap-2 pt-2">
          <p class="text-body-medium text-text-primary">源码</p>
          <CodeBlock :code="PROPS_HINT" variant="inline" :prompt="false" label="/r" />
          <p class="text-body-2-regular text-text-tertiary">
            每个组件族一条 JSON，含文件正文、外部依赖与兄弟依赖。AI 需要精确实现细节时读它，不用翻仓库。
          </p>
        </div>
      </div>
    </DocSection>

    <DocSection title="提示词">
      <CodeBlock :code="CODE_PROMPT" label="prompt" />
    </DocSection>

    <DocSection title="放到工具里">
      <div class="overflow-hidden rounded-2xl border border-border-button-default">
        <table class="w-full border-collapse text-left">
          <thead>
            <tr class="border-b border-separator-border">
              <th class="px-4 py-2.5 text-caption-1-medium font-normal text-text-tertiary">工具</th>
              <th class="px-4 py-2.5 text-caption-1-medium font-normal text-text-tertiary">做法</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in TOOLS" :key="row.tool" class="border-b border-separator-border last:border-b-0">
              <td class="w-[140px] px-4 py-2.5 align-top text-body-2-medium whitespace-nowrap text-text-primary">
                {{ row.tool }}
              </td>
              <td class="px-4 py-2.5 text-body-2-regular text-text-secondary">{{ row.how }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </DocSection>

    <DocSection title="产出后">
      <ul class="flex flex-col gap-2">
        <li v-for="item in AFTER" :key="item" class="flex gap-2 text-body-2-regular text-text-secondary">
          <span class="mt-2 size-1 shrink-0 rounded-full bg-text-tertiary" aria-hidden="true" />
          <span class="text-pretty">{{ item }}</span>
        </li>
      </ul>
    </DocSection>
  </GuidePage>
</template>
