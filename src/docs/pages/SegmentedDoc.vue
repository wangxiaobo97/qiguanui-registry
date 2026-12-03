<script setup lang="ts">
import { ref } from "vue";
import Segmented from "@/components/segmented/Segmented.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("segmented")!;

const solid = ref("standard");
const plain = ref("week");
const density = ref("standard");

const SOLID = [
  { value: "standard", label: "标准" },
  { value: "compact", label: "紧凑" },
];
const PLAIN = [
  { value: "day", label: "日" },
  { value: "week", label: "周" },
  { value: "month", label: "月" },
];

const INSTALL_COMMAND = "把 src/components/segmented/Segmented.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<Segmented
  v-model="density"
  :items="[
    { value: 'standard', label: '标准' },
    { value: 'compact', label: '紧凑' },
  ]"
/>`;

const CODE_PLAIN = `<Segmented v-model="range" variant="plain" :items="rangeItems" />

// 在 <script setup> 里：
const rangeItems = [
  { value: 'day', label: '日' },
  { value: 'week', label: '周' },
  { value: 'month', label: '月' },
]`;

const CODE_DISABLED = `<Segmented
  v-model="density"
  :items="[
    { value: 'standard', label: '标准' },
    { value: 'compact', label: '紧凑', disabled: true },
  ]"
/>`;
</script>

<template>
  <DocPage slug="segmented" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <Segmented v-model="solid" :items="SOLID" />
    </HeroPreview>

    <InstallBlock slug="segmented" :deps="['reka-ui']" />

    <DocSection
      title="有底块"
      description="默认形态：选中项由一块白色底块标出，底块会横向滑过去，而不是突然出现。用于页面级切换。"
    >
      <Preview>
        <Segmented v-model="density" :items="SOLID" />
      </Preview>
      <CodeBlock :code="CODE_BASE" />
    </DocSection>

    <DocSection
      title="只文字"
      description="variant 换成 plain 后只剩文字与分隔线，视觉更轻，适合放工具栏里挤在筛选器旁边。"
    >
      <Preview>
        <Segmented v-model="plain" variant="plain" :items="PLAIN" />
      </Preview>
      <CodeBlock :code="CODE_PLAIN" />
    </DocSection>

    <DocSection
      title="禁用单项"
      description="单项禁用后不参与切换，也不会被键盘走到；整块禁用请用外层容器控制。"
    >
      <Preview>
        <Segmented
          v-model="density"
          :items="[
            { value: 'standard', label: '标准' },
            { value: 'compact', label: '紧凑', disabled: true },
          ]"
        />
      </Preview>
      <CodeBlock :code="CODE_DISABLED" />
    </DocSection>

    <DocSection title="Segmented" description="纯切换，不带内容面板；需要配套内容时用标签页。">
      <PropsTable
        slug="segmented"
        component="Segmented"
        :rows="[
          { name: 'modelValue', type: 'string', description: '当前选中项的 value，配 v-model。' },
          { name: 'items', type: '{ value: string; label: string; disabled?: boolean }[]', required: true, description: '选项数组。' },
          { name: 'variant', type: '&quot;solid&quot; | &quot;plain&quot;', default: '&quot;solid&quot;', description: '有底块 / 仅文字与分隔线。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
