<script setup lang="ts">
import { ref } from "vue";
import FilterBar from "@/components/filter-bar/FilterBar.vue";
import Button from "@/components/button/Button.vue";
import Input from "@/components/input/Input.vue";
import Select from "@/components/select/Select.vue";
import Checkbox from "@/components/checkbox/Checkbox.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("filter-bar")!;

const INSTALL_COMMAND = "把 src/components/filter-bar/FilterBar.vue 与公共文件按路径复制进项目。";

const CODE_BASIC = `<FilterBar :selected-count="selected.length">
  <Input v-model="keyword" placeholder="搜索规则名或编号" leading-icon="QiSearch" class="w-[260px]" />
  <Select v-model="scene" :items="sceneItems" class="w-[150px]" />

  <template #bulk>
    <Button size="small" variant="secondary">批量启用</Button>
    <Button size="small" variant="danger">删除</Button>
  </template>

  <template #actions>
    <Button variant="secondary" leading-icon="QiCircleDownload">导出</Button>
    <Button leading-icon="QiAdd">新建规则</Button>
  </template>
</FilterBar>`;

const keyword = ref("");
const scene = ref("all");
const selected = ref<string[]>([]);

const sceneItems = [
  { value: "all", label: "全部场景" },
  { value: "account", label: "账号安全" },
  { value: "fund", label: "资金风险" },
  { value: "gang", label: "团伙识别" },
];

function toggleMock(value: boolean | "indeterminate") {
  selected.value = value === true ? ["R-2087", "R-2011"] : [];
}
</script>

<template>
  <DocPage slug="filter-bar" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASIC" :install-command="INSTALL_COMMAND">
      <div class="flex w-full flex-col gap-3 rounded-2xl border border-border-card p-4">
        <FilterBar :selected-count="selected.length">
          <Input v-model="keyword" placeholder="搜索规则名或编号" leading-icon="QiSearch" class="w-[240px]" />
          <Select v-model="scene" :items="sceneItems" class="w-[150px]" />

          <template #bulk>
            <Button size="small" variant="secondary">批量启用</Button>
            <Button size="small" variant="danger">删除</Button>
          </template>

          <template #actions>
            <Button size="small" variant="secondary" leading-icon="QiCircleDownload">导出</Button>
            <Button size="small" leading-icon="QiAdd">新建规则</Button>
          </template>
        </FilterBar>

        <div class="flex items-center gap-2 border-t border-separator-border pt-3">
          <Checkbox
            :model-value="selected.length > 0"
            @update:model-value="toggleMock"
          />
          <span class="text-caption-1-regular text-text-tertiary">勾上模拟「已选中 2 行」，看批量动作出现</span>
        </div>
      </div>
    </HeroPreview>

    <InstallBlock slug="filter-bar" :deps="[]" />

    <DocSection
      title="选中计数与批量按钮同源"
      description="它们是同一件事的两半。分开写，必然有一边忘了更新 —— 典型症状是「已选 3 条」旁边挂着一个点了没反应的批量按钮。传 selected-count 就一起出现，为 0 时一起消失。"
    >
      <Preview>
        <div class="w-full rounded-2xl border border-border-card p-4">
          <FilterBar :selected-count="2">
            <Input placeholder="搜索" leading-icon="QiSearch" class="w-[200px]" disabled />
            <template #bulk>
              <Button size="small" variant="secondary">批量启用</Button>
              <Button size="small" variant="secondary">批量停用</Button>
              <Button size="small" variant="danger">删除</Button>
            </template>
          </FilterBar>
        </div>
      </Preview>
      <CodeBlock :code="CODE_BASIC" />
    </DocSection>

    <DocSection
      title="它不画边"
      description="FilterBar 只是一行布局，没有底色和描边。放进 RecordTable 的 toolbar 插槽、或放进 flush 的 Panel 顶部，分隔线由容器画 —— 自己画一条，嵌进卡片时会和卡片的边线差 1px。"
    >
      <Preview>
        <div class="w-full max-w-[640px] overflow-hidden rounded-2xl border border-border-card">
          <div class="border-b border-separator-border px-4 py-3">
            <FilterBar>
              <Input placeholder="搜索客户" leading-icon="QiSearch" class="w-[200px]" disabled />
            </FilterBar>
          </div>
          <div class="px-4 py-3 text-body-2-regular text-text-tertiary">表格区域</div>
        </div>
      </Preview>
      <CodeBlock
        code="<Panel flush>
  <div class=&quot;border-b border-separator-border px-4 py-3&quot;>
    <FilterBar>…筛选控件…</FilterBar>
  </div>
  <Table … />
</Panel>"
      />
    </DocSection>

    <DocSection title="FilterBar" description="布局组件，没有筛选逻辑；控件状态全部由页面持有。">
      <PropsTable slug="filter-bar" component="FilterBar" />
    </DocSection>
  </DocPage>
</template>
