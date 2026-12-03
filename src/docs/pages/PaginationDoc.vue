<script setup lang="ts">
import { ref } from "vue";
import Pagination from "@/components/pagination/Pagination.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("pagination")!;

const INSTALL_COMMAND = "把 src/components/pagination/Pagination.vue 与公共文件按路径复制进项目。";

const page = ref(3);
const manyPage = ref(12);

const CODE_BASE = `<Pagination v-model:page="page" :total-pages="12" />`;

const CODE_MANY = `<!-- 页数很多时中间的窗口自动跟着当前页走，首尾永远保留 -->
<Pagination v-model:page="page" :total-pages="48" />`;

const CODE_SIBLING = `<!-- 两侧各显示 2 个页码，窗口更宽 -->
<Pagination v-model:page="page" :total-pages="24" :sibling-count="2" />`;

const CODE_NARROW = `<!-- 容器窄于 420px 时自动切紧凑版：按钮只剩图标、兄弟数归零 -->
<div class="w-[300px]">
  <Pagination v-model:page="page" :total-pages="24" />
</div>`;
</script>

<template>
  <DocPage slug="pagination" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="w-full">
        <Pagination v-model:page="page" :total-pages="12" />
      </div>
    </HeroPreview>

    <InstallBlock slug="pagination" :deps="[]" />

    <DocSection
      title="页数很多时"
      description="溢出折叠成首尾两个省略号，围绕当前页开一个兄弟窗口。这样无论总共多少页，控件宽度都是稳定的 —— 翻页时不会左右跳。"
    >
      <Preview>
        <div class="w-full">
          <Pagination v-model:page="manyPage" :total-pages="48" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_MANY" />
    </DocSection>

    <DocSection
      title="窗口宽度"
      description="sibling-count 控制当前页两侧各显示几个页码，默认 1。窗口越宽，能一眼看到的位置越多，但单次扫视的成本也越高。"
    >
      <Preview>
        <div class="w-full">
          <Pagination v-model:page="page" :total-pages="24" :sibling-count="2" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_SIBLING" />
    </DocSection>

    <DocSection
      title="窄容器"
      description="容器窄于 420px 时自动切成紧凑版：上一页/下一页只剩图标、兄弟数归零。这个阈值是按「带文字时不裁字」试出来的，不需要调用方传参。"
    >
      <Preview>
        <div class="w-[300px]">
          <Pagination v-model:page="page" :total-pages="24" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_NARROW" />
    </DocSection>

    <DocSection title="Pagination" description="完全受控：页码由你持有，组件只抛事件。">
      <PropsTable
        slug="pagination"
        component="Pagination"
        :rows="[
          { name: 'page', type: 'number', description: '当前页，从 1 开始。' },
          { name: 'totalPages', type: 'number', description: '总页数；小于等于 1 时整个组件不渲染。' },
          { name: 'siblingCount', type: 'number', default: '1', description: '当前页两侧各显示几个页码。' },
          { name: 'update:page / change', type: 'event', description: '翻页时抛出目标页码（点击当前页或越界不触发）。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
