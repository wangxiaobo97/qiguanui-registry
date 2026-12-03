<script setup lang="ts">
import { ref } from "vue";
import SearchField from "@/components/search-field/SearchField.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("search-field")!;

const global = ref("");
const toolbar = ref("中电鸿信");
const typed = ref("");
const disabled = ref("已归档的客户");

const INSTALL_COMMAND = "把 src/components/search-field/SearchField.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<SearchField v-model="query" placeholder="搜索客户…" shape="pill" @submit="search" />`;

const CODE_SHAPE = `<!-- 全圆角：顶部全局搜索 -->
<SearchField v-model="global" shape="pill" placeholder="搜索客户…" />

<!-- 常规圆角：列表工具栏，与旁边的 Select 对齐 -->
<SearchField v-model="toolbar" shape="rounded" placeholder="搜索客户…" />`;

const CODE_CLEAR = `<SearchField v-model="typed" placeholder="搜索客户…" />
<!-- 有内容时右侧出现清除按钮，按 Esc 同样清空 -->`;

const CODE_SIZE = `<SearchField placeholder="搜索" />
<SearchField size="small" placeholder="搜索" />`;

const CODE_DISABLED = `<SearchField v-model="value" disabled placeholder="搜索客户…" />`;
</script>

<template>
  <DocPage slug="search-field" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="w-[360px]">
        <SearchField v-model="global" placeholder="搜索客户…" shape="pill" />
      </div>
    </HeroPreview>

    <InstallBlock slug="search-field" :deps="[]" />

    <DocSection
      title="两种形状"
      description="pill 是全圆角，用于顶部全局搜索；rounded 是常规圆角，用于列表工具栏，与旁边的 Select 对齐。"
    >
      <Preview>
        <div class="flex w-[420px] flex-col gap-3">
          <SearchField v-model="global" shape="pill" placeholder="搜索客户…" />
          <SearchField v-model="toolbar" shape="rounded" placeholder="搜索客户…" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_SHAPE" />
    </DocSection>

    <DocSection
      title="清除"
      description="比输入框多两个行为：左侧固定搜索图标，有内容时右侧出现清除按钮。按 Esc 也会清空，且会对外发一次 clear。"
    >
      <Preview>
        <div class="w-[360px]">
          <SearchField v-model="typed" placeholder="搜索客户…" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_CLEAR" />
    </DocSection>

    <DocSection
      title="尺寸"
      description="两档与 Input 完全一致：medium 36px、small 32px。工具栏里的搜索框要和旁边按钮同高。"
    >
      <Preview>
        <div class="flex w-[420px] flex-col gap-3">
          <SearchField placeholder="搜索" />
          <SearchField size="small" placeholder="搜索" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_SIZE" />
    </DocSection>

    <DocSection title="禁用" description="禁用时保留已输入的内容，只把整块压暗。">
      <Preview>
        <div class="w-[360px]">
          <SearchField v-model="disabled" disabled placeholder="搜索客户…" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_DISABLED" />
    </DocSection>

    <DocSection title="SearchField" description="继承原生 input 的事件；另外补了 submit 与 clear 两个语义事件。">
      <PropsTable
        slug="search-field"
        component="SearchField"
        :rows="[
          { name: 'modelValue', type: 'string', description: '输入值，配 v-model。' },
          { name: 'shape', type: '&quot;pill&quot; | &quot;rounded&quot;', default: '&quot;pill&quot;', description: '全圆角 / 常规圆角。' },
          { name: 'size', type: '&quot;medium&quot; | &quot;small&quot;', default: '&quot;medium&quot;', description: '36 / 32 px 高。' },
          { name: 'label', type: 'string', description: '需要可见标签时用，行为同 Input。' },
          { name: 'hint', type: 'string', description: '标签下方的说明。' },
          { name: 'clearLabel', type: 'string', default: '&quot;清除&quot;', description: '清除按钮的无障碍名称。' },
          { name: 'invalid', type: 'boolean', default: 'false', description: '校验失败态。' },
          { name: 'disabled', type: 'boolean', default: 'false', description: '禁用态。' },
          { name: 'submit', type: 'emit(value: string)', description: '回车提交时触发。' },
          { name: 'clear', type: 'emit()', description: '点清除或按 Esc 时触发。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
