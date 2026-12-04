<script setup lang="ts">
import Panel from "@/components/panel/Panel.vue";
import Button from "@/components/button/Button.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("panel")!;

const INSTALL_COMMAND = "把 src/components/panel/Panel.vue 与公共文件按路径复制进项目。";

const CODE_BASIC = `<Panel title="命中分布" description="近 30 天，按场景">
  <div class="flex flex-col gap-3">…</div>
</Panel>`;

const CODE_ACTION = `<Panel title="规则命中" description="按场景拆开">
  <template #action>
    <Button size="small" variant="secondary" leading-icon="QiCircleDownload">导出</Button>
  </template>
  正文
  <template #footer>
    <span class="text-caption-1-regular text-text-tertiary">更新于 3 分钟前</span>
    <Button size="small">查看全部</Button>
  </template>
</Panel>`;

const CODE_FLUSH = `<!-- 表格自己贴边，内边距由表格决定 -->
<Panel flush>
  <div class="border-b border-separator-border px-4 py-3">工具栏</div>
  <table>…</table>
</Panel>`;

const BARS = [
  { label: "账号安全", value: 1796, tone: "bg-accent-500" },
  { label: "团伙识别", value: 599, tone: "bg-status-purple-text" },
  { label: "资金风险", value: 326, tone: "bg-status-yellow-text" },
  { label: "交易风险", value: 234, tone: "bg-status-lime-text" },
];
</script>

<template>
  <DocPage slug="panel" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASIC" :install-command="INSTALL_COMMAND">
      <Panel class="w-full" title="命中分布" description="近 30 天，按场景">
        <div class="flex flex-col gap-3">
          <div v-for="item in BARS" :key="item.label" class="flex items-center gap-3">
            <span class="w-20 shrink-0 text-caption-1-regular text-text-secondary">{{ item.label }}</span>
            <span class="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-background-tertiary-default">
              <span
                :class="['block h-full rounded-full', item.tone]"
                :style="{ width: `${(item.value / 1796) * 100}%` }"
              />
            </span>
            <span class="w-14 shrink-0 text-right text-caption-1-medium tabular-nums text-text-primary">{{
              item.value
            }}</span>
          </div>
        </div>
      </Panel>
    </HeroPreview>

    <InstallBlock slug="panel" :deps="[]" />

    <DocSection
      title="内边距只有一个来源"
      description="页面上九成的区块都是这个形状。抽出来的理由不是省几行 class，而是别让一处写 p-4、另一处写 p-5 —— 并排的卡片差 4px，看起来就是没对齐。"
    >
      <Preview>
        <Panel class="w-full max-w-[520px]" title="标题" description="一行补充说明">
          正文区。默认 16 的内边距，标题行与正文之间有一条分隔线。
        </Panel>
      </Preview>
      <CodeBlock :code="CODE_BASIC" />
    </DocSection>

    <DocSection
      title="标题行右侧与页脚"
      description="右侧放一个次要动作，页脚放「共多少条 / 查看全部」这类收尾信息。两处都是插槽，放什么由页面决定。"
    >
      <Preview>
        <Panel class="w-full max-w-[520px]" title="规则命中" description="按场景拆开">
          <template #action>
            <Button size="small" variant="secondary" leading-icon="QiCircleDownload">导出</Button>
          </template>
          <p class="text-body-2-regular text-text-secondary">
            近 30 天共命中 2,955 次，账号安全占 61%。
          </p>
          <template #footer>
            <span class="text-caption-1-regular text-text-tertiary">更新于 3 分钟前</span>
            <Button size="small">查看全部</Button>
          </template>
        </Panel>
      </Preview>
      <CodeBlock :code="CODE_ACTION" />
    </DocSection>

    <DocSection
      title="表格请用 flush"
      description="带表格的卡片要关掉内边距，让表格自己贴到卡片边缘；否则 16px 的留白会把表头的分隔线推进来，看着像多套了一层框。"
    >
      <Preview>
        <Panel class="w-full max-w-[520px]" flush>
          <div class="border-b border-separator-border px-4 py-3 text-caption-1-medium text-text-tertiary">
            工具栏（贴边）
          </div>
          <div class="flex items-center justify-between border-b border-separator-border px-4 py-2.5 text-body-2-regular">
            <span class="text-text-primary">大额转账二次核验</span>
            <span class="text-text-tertiary">1,204</span>
          </div>
          <div class="flex items-center justify-between border-b border-separator-border px-4 py-2.5 text-body-2-regular">
            <span class="text-text-primary">异地登录提醒</span>
            <span class="text-text-tertiary">886</span>
          </div>
          <div class="flex items-center justify-between px-4 py-2.5 text-body-2-regular">
            <span class="text-text-primary">高频交易拦截</span>
            <span class="text-text-tertiary">312</span>
          </div>
        </Panel>
      </Preview>
      <CodeBlock :code="CODE_FLUSH" />
    </DocSection>

    <DocSection title="Panel" description="纯容器，没有状态；带表格的页面通常外面再包一层 RecordTable，不必自己拼。">
      <PropsTable slug="panel" component="Panel" />
    </DocSection>
  </DocPage>
</template>
