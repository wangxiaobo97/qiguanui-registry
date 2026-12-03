<script setup lang="ts">
import Badge from "@/components/badge/Badge.vue";
import StatusDot from "@/components/badge/StatusDot.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("badge")!;

const INSTALL_COMMAND = "把 src/components/badge/ 下两个文件与公共文件按路径复制进项目。";

const CODE_BASE = `<Badge>12</Badge>          <!-- 中性，侧栏计数器默认档 -->
<Badge color="primary">3</Badge>  <!-- 强调，需要被看见时 -->`;

const CODE_COLORS = `<!-- 中性：background/tertiary + text/secondary -->
<Badge>99+</Badge>

<!-- 强调：accent-400 实底白字 -->
<Badge color="primary">3</Badge>`;

const CODE_USAGE = `<a class="flex items-center gap-2">
  <span>商机</span>
  <Badge color="primary">7</Badge>
</a>`;

const CODE_DOT = `<span class="inline-flex items-center gap-1.5 text-body-medium text-text-secondary">
  <StatusDot color="green" />   <!-- 正常 -->
  运行正常
</span>

<StatusDot color="yellow" />   <!-- 待处理 -->
<StatusDot color="indigo" />   <!-- 进行中 -->`;
</script>

<template>
  <DocPage slug="badge" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <Badge>12</Badge>
      <Badge color="primary">3</Badge>
      <Badge>99+</Badge>
    </HeroPreview>

    <InstallBlock slug="badge" :deps="[]" />

    <DocSection
      title="两种颜色"
      description="只有强调（蓝实底）与中性（灰底）两档。它表达的是「有没有」而不是「什么状态」，需要区分类别时用 Chip。"
    >
      <Preview>
        <Badge>8</Badge>
        <Badge color="primary">8</Badge>
      </Preview>
      <CodeBlock :code="CODE_COLORS" />
    </DocSection>

    <DocSection
      title="侧栏与列表"
      description="尺寸小、等宽、数字贴着标签走。用在导航条目右侧表示未读数，或列表标题后表示条数。"
    >
      <Preview>
        <div class="flex flex-col gap-2">
          <a class="flex w-[220px] items-center gap-2 rounded-md px-2 py-1.5 text-body-medium text-text-secondary">
            <span>商机</span>
            <Badge color="primary" class="ms-auto">7</Badge>
          </a>
          <a class="flex w-[220px] items-center gap-2 rounded-md px-2 py-1.5 text-body-medium text-text-secondary">
            <span>工单</span>
            <Badge class="ms-auto">128</Badge>
          </a>
        </div>
      </Preview>
      <CodeBlock :code="CODE_USAGE" />
    </DocSection>

    <DocSection
      title="状态点"
      description="当旁边那行字已经说明了状态、只差一个视觉锚点时用它：12×12 的光晕 + 6px 实心点。它本身不带文字，必须和相邻文本一起出现，否则读屏用户拿不到任何信息。"
    >
      <Preview>
        <div class="flex flex-col gap-3">
          <span class="inline-flex items-center gap-1.5 text-body-medium text-text-secondary">
            <StatusDot color="green" />
            运行正常
          </span>
          <span class="inline-flex items-center gap-1.5 text-body-medium text-text-secondary">
            <StatusDot color="yellow" />
            待处理
          </span>
          <span class="inline-flex items-center gap-1.5 text-body-medium text-text-secondary">
            <StatusDot color="indigo" />
            进行中
          </span>
        </div>
      </Preview>
      <CodeBlock :code="CODE_DOT" />
    </DocSection>

    <DocSection title="Badge" description="纯展示，没有行为属性。">
      <PropsTable
        slug="badge"
        component="Badge"
        :rows="[
          { name: 'color', type: '&quot;primary&quot; | &quot;neutral&quot;', default: '&quot;neutral&quot;', description: '强调用 primary，其余用 neutral。' },
          { name: '默认插槽', type: 'slot', description: '计数或极短的文字，建议不超过 3 个字符。' },
        ]"
      />
    </DocSection>

    <DocSection
      title="StatusDot"
      description="只有颜色一档可调。光晕与点用两套 token 组合，暗色时光晕降到 40% 透明度、中心点保持实心。"
    >
      <PropsTable
        slug="badge"
        component="StatusDot"
        :rows="[
          { name: 'color', type: '&quot;green&quot; | &quot;yellow&quot; | &quot;indigo&quot;', default: '&quot;green&quot;', description: '正常 / 待处理 / 进行中。语义色不要自创，需要第四种状态时先加 token。' },
          { name: 'aria-hidden', type: 'attribute', default: 'true', description: '固定隐藏。语义由相邻文本承担，不要给它加 aria-label 再单独用。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
