<script setup lang="ts">
import { ref } from "vue";
import Tabs from "@/components/tabs/Tabs.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("tabs")!;

const detail = ref("detail");
const counted = ref("detail");

const BASIC = [
  { value: "detail", label: "详情" },
  { value: "timeline", label: "时间线" },
  { value: "files", label: "附件" },
];

const WITH_COUNT = [
  { value: "detail", label: "详情" },
  { value: "timeline", label: "时间线", count: 8 },
  { value: "files", label: "附件", count: 3 },
];

const INSTALL_COMMAND = "把 src/components/tabs/Tabs.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<Tabs v-model="tab" :tabs="tabs">
  <template #detail>详情内容</template>
  <template #timeline>时间线内容</template>
  <template #files>附件列表</template>
</Tabs>

// 在 <script setup> 里：
const tabs = [
  { value: 'detail', label: '详情' },
  { value: 'timeline', label: '时间线' },
  { value: 'files', label: '附件' },
]`;

const CODE_COUNT = `<Tabs v-model="tab" :tabs="[
  { value: 'timeline', label: '时间线', count: 8 },
  { value: 'files', label: '附件', count: 3 },
]" />`;

const CODE_ONE = `<Tabs v-model="tab" :tabs="[{ value: 'detail', label: '详情' }]" />`;
</script>

<template>
  <DocPage slug="tabs" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="w-full max-w-[520px]">
        <Tabs v-model="detail" :tabs="BASIC">
          <template #detail>
            <p class="text-body-regular text-text-secondary">命中 128 次，最近一次在 2 分钟前。</p>
          </template>
          <template #timeline>
            <p class="text-body-regular text-text-secondary">共 8 条变更记录。</p>
          </template>
          <template #files>
            <p class="text-body-regular text-text-secondary">3 个附件，共 12.4 MB。</p>
          </template>
        </Tabs>
      </div>
    </HeroPreview>

    <InstallBlock slug="tabs" :deps="['reka-ui']" />

    <DocSection
      title="基础用法"
      description="tabs 数组给标签，内容按 value 写进同名插槽。左右方向键在标签间移动，Home / End 跳首尾。"
    >
      <Preview>
        <div class="w-full max-w-[520px]">
          <Tabs v-model="detail" :tabs="BASIC">
            <template #detail>
              <p class="text-body-regular text-text-secondary">命中 128 次，最近一次在 2 分钟前。</p>
            </template>
            <template #timeline>
              <p class="text-body-regular text-text-secondary">共 8 条变更记录。</p>
            </template>
            <template #files>
              <p class="text-body-regular text-text-secondary">3 个附件，共 12.4 MB。</p>
            </template>
          </Tabs>
        </div>
      </Preview>
      <CodeBlock :code="CODE_BASE" />
    </DocSection>

    <DocSection
      title="带数量"
      description="count 显示在标签右侧的胶囊里。数量为 0 时不要传，否则读者会以为那里一定还有内容。"
    >
      <Preview>
        <div class="w-full max-w-[520px]">
          <Tabs v-model="counted" :tabs="WITH_COUNT">
            <template #detail>
              <p class="text-body-regular text-text-secondary">规则详情正文。</p>
            </template>
            <template #timeline>
              <p class="text-body-regular text-text-secondary">8 条变更记录。</p>
            </template>
            <template #files>
              <p class="text-body-regular text-text-secondary">3 个附件。</p>
            </template>
          </Tabs>
        </div>
      </Preview>
      <CodeBlock :code="CODE_COUNT" />
    </DocSection>

    <DocSection
      title="只有一项时"
      description="只有一个标签页就退回普通标题，标签栏没有意义反而多一条线。"
    >
      <Preview>
        <div class="w-full max-w-[520px]">
          <Tabs v-model="detail" :tabs="[{ value: 'detail', label: '详情' }]">
            <template #detail>
              <p class="text-body-regular text-text-secondary">内容。</p>
            </template>
          </Tabs>
        </div>
      </Preview>
      <CodeBlock :code="CODE_ONE" />
    </DocSection>

    <DocSection title="Tabs" description="下划线式一种形态；胶囊式（PillTab）尚未迁移。">
      <PropsTable
        slug="tabs"
        component="Tabs"
        :rows="[
          { name: 'tabs', type: '{ value: string; label: string; count?: number }[]', required: true, description: '标签数组。' },
          { name: 'modelValue', type: 'string', description: '当前选中的 value，配 v-model。' },
          { name: '<value> 插槽', type: 'slot', description: '按标签的 value 命名，对应面板内容。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
