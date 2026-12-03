<script setup lang="ts">
import Spinner from "@/components/spinner/Spinner.vue";
import Button from "@/components/button/Button.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("spinner")!;

const INSTALL_COMMAND = "把 src/components/spinner/Spinner.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<Spinner size="xs" />
<Spinner size="sm" />
<Spinner />
<Spinner size="lg" />
<Spinner size="xl" />`;

const CODE_SIZES = `<!-- 12 / 16 / 20（默认）/ 24 / 32 -->
<Spinner size="sm" />`;

const CODE_BUTTON = `<!-- 按钮里跟文字同色：给 text-white，并 aria-hidden 掉重复的朗读 -->
<Button disabled>
  <Spinner size="sm" class="text-white" aria-hidden />
  正在保存
</Button>

<!-- 不要那圈淡轨道时 -->
<Spinner :track="false" />`;
</script>

<template>
  <DocPage slug="spinner" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <Spinner size="xs" />
      <Spinner size="sm" />
      <Spinner />
      <Spinner size="lg" />
      <Spinner size="xl" />
    </HeroPreview>

    <InstallBlock slug="spinner" :deps="[]" />

    <DocSection
      title="五档尺寸"
      description="按钮内用 sm，独立区块用 lg / xl。xs 只留给行内文字旁的小标记 —— 再小，弧线就糊成一团。"
    >
      <Preview>
        <div class="flex items-center gap-6">
          <div class="flex flex-col items-center gap-2">
            <Spinner size="xs" />
            <span class="text-caption-1-medium text-text-tertiary">xs</span>
          </div>
          <div class="flex flex-col items-center gap-2">
            <Spinner size="sm" />
            <span class="text-caption-1-medium text-text-tertiary">sm</span>
          </div>
          <div class="flex flex-col items-center gap-2">
            <Spinner />
            <span class="text-caption-1-medium text-text-tertiary">md</span>
          </div>
          <div class="flex flex-col items-center gap-2">
            <Spinner size="lg" />
            <span class="text-caption-1-medium text-text-tertiary">lg</span>
          </div>
          <div class="flex flex-col items-center gap-2">
            <Spinner size="xl" />
            <span class="text-caption-1-medium text-text-tertiary">xl</span>
          </div>
        </div>
      </Preview>
      <CodeBlock :code="CODE_SIZES" />
    </DocSection>

    <DocSection
      title="按钮内与无轨道"
      description="颜色来自文字色，所以放在主按钮里给 text-white 就行。外层已经说了「正在忙」时，把自身 aria-hidden 掉，屏幕阅读器就不会重复播报两遍。"
    >
      <Preview>
        <Button disabled>
          <Spinner size="sm" class="text-white" aria-hidden />
          正在保存
        </Button>
        <div class="flex items-center gap-2">
          <Spinner :track="false" />
          <span class="text-body-regular text-text-secondary">不带轨道</span>
        </div>
      </Preview>
      <CodeBlock :code="CODE_BUTTON" />
    </DocSection>

    <DocSection title="Spinner" description="不确定进度，没有 value 可传。">
      <PropsTable
        slug="spinner"
        component="Spinner"
        :rows="[
          { name: 'size', type: '&quot;xs&quot; | &quot;sm&quot; | &quot;md&quot; | &quot;lg&quot; | &quot;xl&quot;', default: '&quot;md&quot;', description: '12 / 16 / 20 / 24 / 32px，线宽随之变。' },
          { name: 'track', type: 'boolean', default: 'true', description: '光带下面那圈 15% 透明度的淡轨道。' },
          { name: 'label', type: 'string', default: '&quot;Loading&quot;', description: 'role=progressbar 的可访问名。' },
          { name: 'aria-hidden', type: 'boolean', default: 'false', description: '上层已说明在等待时传 true，去掉重复朗读。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
