<script setup lang="ts">
import Meter from "@/components/meter/Meter.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("meter")!;

const INSTALL_COMMAND = "把 src/components/meter/Meter.vue、progress/ProgressTrack.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<Meter label="存储空间" :value="72" value-label="7.2 / 10 GB" />
<Meter label="席位" :value="19" :max="20" tone="warning" />`;

const CODE_TONE = `<!-- 默认 accent：还没到需要提醒的程度 -->
<Meter label="线索转化" :value="42" tone="success" />

<!-- 快到上限：warning -->
<Meter label="席位" :value="19" :max="20" tone="warning" />

<!-- 已经越线：error -->
<Meter label="接口额度" :value="96" tone="error" />`;

const CODE_CUSTOM = `<Meter
  label="存储空间"
  :value="72"
  value-label="7.2 / 10 GB"
  description="超出后需要清理归档"
/>`;
</script>

<template>
  <DocPage slug="meter" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="flex w-[420px] flex-col gap-5">
        <Meter label="存储空间" :value="72" value-label="7.2 / 10 GB" />
        <Meter label="席位" :value="19" :max="20" tone="warning" />
      </div>
    </HeroPreview>

    <InstallBlock slug="meter" :deps="[]" />

    <DocSection
      title="色调跟着用量走"
      description="accent 是常态，success 表示余量充足，warning 提醒快到上限，error 表示已经越线。颜色不是装饰 —— 它承担了「还够不够」这层信息。"
    >
      <Preview>
        <div class="flex w-full flex-col gap-5">
          <Meter label="线索转化" :value="42" tone="success" />
          <Meter label="席位" :value="19" :max="20" tone="warning" />
          <Meter label="接口额度" :value="96" tone="error" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_TONE" />
    </DocSection>

    <DocSection
      title="自定义数值与说明"
      description="默认显示百分比；有具体单位时用 value-label 直接写成人能读懂的那句话。说明文字在轨道下方，用来交代越线之后会发生什么。"
    >
      <Preview>
        <div class="w-full">
          <Meter
            label="存储空间"
            :value="72"
            value-label="7.2 / 10 GB"
            description="超出后需要清理归档"
          />
        </div>
      </Preview>
      <CodeBlock :code="CODE_CUSTOM" />
    </DocSection>

    <DocSection title="Meter" description="与 Progress 共用同一条轨道，区别在语义：Meter 说「占了多少」。">
      <PropsTable
        slug="meter"
        component="Meter"
        :rows="[
          { name: 'value', type: 'number', default: '0', description: '当前值。' },
          { name: 'min / max', type: 'number', default: '0 / 100', description: '区间。percentage 由它们算出，超出自动夹到 0–100。' },
          { name: 'label', type: 'string', description: '左上角的名称。' },
          { name: 'valueLabel', type: 'string', description: '右上角的值。不传则显示百分比。' },
          { name: 'showValueLabel', type: 'boolean', description: '是否显示值。默认有 label 就显示。' },
          { name: 'description', type: 'string', description: '轨道下方的说明。' },
          { name: 'tone', type: '&quot;accent&quot; | &quot;success&quot; | &quot;warning&quot; | &quot;error&quot;', default: '&quot;accent&quot;', description: '填充色。' },
          { name: 'size', type: '&quot;sm&quot; | &quot;md&quot; | &quot;lg&quot;', default: '&quot;md&quot;', description: '轨道厚度 4 / 6 / 8px。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
