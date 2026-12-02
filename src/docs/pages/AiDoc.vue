<script setup lang="ts">
import GuidePage from "../GuidePage.vue";
import DocSection from "../DocSection.vue";
import CodeBlock from "../CodeBlock.vue";

/**
 * 智能体接入。
 *
 * 参考站这里给的是 llms.txt 与 registry.json 两个公网地址 —— 这一版两者都还没
 * 有，所以换成本仓库里真实存在、也真的够用的三样东西：组件清单（data.ts）、
 * 组件页的 props 表、组件源码本身。不写一个打不开的 URL。
 */
const TOTAL_HINT = "src/docs/data.ts —— 组件清单、标题与一句话描述";
const PROPS_HINT = "src/docs/pages/*.vue —— 每个组件页的 props 表与示例";

const CODE_PROMPT = `读下面这些文件，然后写一个「客户续约风险」列表页。

- src/docs/data.ts
  规则：有哪些组件、各自一句话说清干什么
- src/docs/pages/TableDoc.vue
  台账的用法与 props 签名
- src/components/table/
  实现本身，props 以这里为准

要求：
1. 只用清单里有的组件；动手前先看对应组件页的 props 表
2. 具名导入并指到具体文件：@/components/button/Button.vue
3. 颜色、字号只用语义 token，不写 hex 与 px
4. 台账页用 Table + Pagination，不要自己拼 <table>
5. 字段只取下面给的，不要带组件示例里的字段
6. 输出完整文件，不省略

页面字段：
- 客户名称 / 负责人 / 到期日 / 续约金额
- 顶部两个数：待续约、已流失`;

const TOOLS = [
  { tool: "Cursor", how: "把 src/docs 与目标组件目录加进上下文，规则写在 .cursor/rules 里" },
  { tool: "Claude Code", how: "CLAUDE.md 里 @ 上 src/docs/data.ts 与组件目录" },
  { tool: "任意对话", how: "粘贴 data.ts 的组件清单，再附上要做的页面与字段" },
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
          <p class="text-body-medium text-text-primary">规则</p>
          <CodeBlock :code="TOTAL_HINT" variant="inline" :prompt="false" label="src/docs" />
          <p class="text-body-2-regular text-text-tertiary">
            组件清单唯一的一份，页面标题与描述也从它来 —— 目录里没有的组件，AI 不该用。
          </p>
        </div>

        <div class="flex flex-col gap-2 pt-2">
          <p class="text-body-medium text-text-primary">清单</p>
          <CodeBlock :code="PROPS_HINT" variant="inline" :prompt="false" label="props" />
          <p class="text-body-2-regular text-text-tertiary">
            每个组件的 props 表就是它的签名，源码目录是唯一实现。两者冲突时以源码为准。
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
