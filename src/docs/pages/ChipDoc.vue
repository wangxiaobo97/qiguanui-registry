<script setup lang="ts">
import Chip from "@/components/chip/Chip.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("chip")!;

const INSTALL_COMMAND = "把 src/components/chip/Chip.vue 与公共文件按路径复制进项目。";

const COLORS = [
  { name: "lime", label: "已生效" },
  { name: "rose", label: "高风险" },
  { name: "yellow", label: "待处理" },
  { name: "cyan", label: "进行中" },
  { name: "blue", label: "已审核" },
  { name: "purple", label: "灰度中" },
  { name: "neutral", label: "未分配" },
  { name: "gray", label: "已归档" },
  { name: "soft", label: "草稿" },
] as const;

const CODE_BASE = `<Chip color="rose">高风险</Chip>
<Chip color="yellow">待处理</Chip>
<Chip color="lime">已生效</Chip>`;

const CODE_VARIANTS = `<!-- bold：字重最大的一档，用于标题旁的状态 -->
<Chip variant="bold" color="rose">高风险</Chip>

<!-- subtle：留白更多，用于列表里的分类 -->
<Chip variant="subtle" color="blue">已审核</Chip>

<!-- caption：最小档，用于表格单元格内 -->
<Chip variant="caption" color="neutral">未分配</Chip>`;

const CODE_TABLE = `<Chip variant="caption" color="rose">高风险</Chip>`;

const CODE_COLORS = `<Chip color="lime">已生效</Chip>
<Chip color="rose">高风险</Chip>
<Chip color="yellow">待处理</Chip>
<Chip color="cyan">进行中</Chip>
<Chip color="blue">已审核</Chip>
<Chip color="purple">灰度中</Chip>
<Chip color="neutral">未分配</Chip>
<Chip color="gray">已归档</Chip>
<Chip color="soft">草稿</Chip>`;
</script>

<template>
  <DocPage slug="chip" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <Chip color="rose">高风险</Chip>
      <Chip color="yellow">待处理</Chip>
      <Chip color="lime">已生效</Chip>
      <Chip color="cyan">进行中</Chip>
    </HeroPreview>

    <InstallBlock slug="chip" :deps="[]" />

    <DocSection
      title="三档字重"
      description="bold 用于标题旁的状态，subtle 留白更多用于列表分类，caption 最小、用于表格单元格内。"
    >
      <Preview>
        <Chip variant="bold" color="rose">高风险</Chip>
        <Chip variant="subtle" color="blue">已审核</Chip>
        <Chip variant="caption" color="neutral">未分配</Chip>
      </Preview>
      <CodeBlock :code="CODE_VARIANTS" />
    </DocSection>

    <DocSection
      title="九种颜色"
      description="颜色按业务含义固定（高风险用 rose、待处理用 yellow、已生效用 lime），不要按美观随意选。"
    >
      <Preview>
        <Chip v-for="color in COLORS" :key="color.name" :color="color.name">
          {{ color.label }}
        </Chip>
      </Preview>
      <CodeBlock :code="CODE_COLORS" />
    </DocSection>

    <DocSection
      title="在表格里"
      description="表格单元格用 caption 档，行高不会被撑开；同一列的颜色要一致，否则读者会以为颜色本身有别的含义。"
    >
      <Preview>
        <div class="flex w-full max-w-[420px] flex-col gap-2">
          <div class="flex items-center justify-between gap-3 rounded-lg border border-border-button-default px-3 py-2">
            <span class="text-body-medium text-text-primary">大额转账二次核验</span>
            <Chip variant="caption" color="rose">高风险</Chip>
          </div>
          <div class="flex items-center justify-between gap-3 rounded-lg border border-border-button-default px-3 py-2">
            <span class="text-body-medium text-text-primary">异地登录提醒</span>
            <Chip variant="caption" color="yellow">待处理</Chip>
          </div>
          <div class="flex items-center justify-between gap-3 border-none px-3">
            <span class="text-body-medium text-text-primary">高频交易拦截</span>
            <Chip variant="caption" color="lime">已生效</Chip>
          </div>
        </div>
      </Preview>
      <CodeBlock :code="CODE_TABLE" />
    </DocSection>

    <DocSection title="Chip" description="纯展示，没有行为属性；需要可选中请用标签组。">
      <PropsTable
        slug="chip"
        component="Chip"
        :rows="[
          { name: 'color', type: '&quot;lime&quot; | &quot;rose&quot; | &quot;yellow&quot; | &quot;cyan&quot; | &quot;blue&quot; | &quot;purple&quot; | &quot;neutral&quot; | &quot;gray&quot; | &quot;soft&quot;', default: '&quot;neutral&quot;', description: '语义色，按业务含义选。' },
          { name: 'variant', type: '&quot;bold&quot; | &quot;subtle&quot; | &quot;caption&quot;', default: '&quot;bold&quot;', description: '字重与内边距档位。' },
          { name: '默认插槽', type: 'slot', description: '标签文字，建议 2–6 个字。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
