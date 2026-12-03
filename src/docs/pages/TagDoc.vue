<script setup lang="ts">
import { ref } from "vue";
import TagGroup from "@/components/tag/TagGroup.vue";
import Tag from "@/components/tag/Tag.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("tag")!;

const INSTALL_COMMAND = "把 src/components/tag/ 整个目录与公共文件按路径复制进项目。";

const picked = ref<string[]>(["design"]);
const single = ref<string[]>(["week"]);
const skills = ref(["设计系统", "组件迁移", "数据看板"]);

function drop(id: string) {
  skills.value = skills.value.filter((item) => item !== id);
}

const CODE_BASE = `<TagGroup label="筛选题" selection-mode="multiple" v-model="picked">
  <Tag id="design" color="blue">设计系统</Tag>
  <Tag id="eng" color="purple">组件迁移</Tag>
  <Tag id="data" color="cyan">数据看板</Tag>
  <Tag id="ops">运维</Tag>
</TagGroup>`;

const CODE_SINGLE = `<!-- 单选：再点一次取消；选中时整块填 accent -->
<TagGroup label="周期" selection-mode="single" v-model="single">
  <Tag id="week">本周</Tag>
  <Tag id="month">本月</Tag>
  <Tag id="quarter">本季度</Tag>
</TagGroup>`;

const CODE_REMOVE = `<TagGroup label="已添加" removable :model-value="skills" @remove="drop">
  <Tag v-for="item in skills" :key="item" :id="item">{{ item }}</Tag>
</TagGroup>`;

const CODE_COLORS = `<Tag id="a" color="lime">已续约</Tag>
<Tag id="b" color="rose">已流失</Tag>
<Tag id="c" color="yellow">待审批</Tag>
<Tag id="d" color="blue">进行中</Tag>
<Tag id="e" icon="QiCircleWarning">需关注</Tag>`;
</script>

<template>
  <DocPage slug="tag" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="w-[420px]">
        <TagGroup label="筛选题" selection-mode="multiple" v-model="picked">
          <Tag id="design" color="blue">设计系统</Tag>
          <Tag id="eng" color="purple">组件迁移</Tag>
          <Tag id="data" color="cyan">数据看板</Tag>
          <Tag id="ops">运维</Tag>
        </TagGroup>
      </div>
    </HeroPreview>

    <InstallBlock slug="tag" :deps="[]" />

    <DocSection
      title="单选与多选"
      description="selection-mode 为 multiple 时点一个加一个，single 时一次只留一个。选中态统一填 accent，因为「选中」比「属于哪个类别」更需要被一眼看到。"
    >
      <Preview>
        <div class="flex w-full flex-col gap-5">
          <TagGroup label="周期" selection-mode="single" v-model="single">
            <Tag id="week">本周</Tag>
            <Tag id="month">本月</Tag>
            <Tag id="quarter">本季度</Tag>
          </TagGroup>
          <TagGroup label="筛选题" selection-mode="multiple" v-model="picked">
            <Tag id="design" color="blue">设计系统</Tag>
            <Tag id="eng" color="purple">组件迁移</Tag>
            <Tag id="data" color="cyan">数据看板</Tag>
            <Tag id="ops">运维</Tag>
          </TagGroup>
        </div>
      </Preview>
      <CodeBlock :code="CODE_SINGLE" />
    </DocSection>

    <DocSection
      title="可删除"
      description="removable 给每个标签加一个删除按钮；聚焦时按 Backspace 或 Delete 同样能删。删掉的同时会从选中列表里摘掉，不会留下看不见的 id。"
    >
      <Preview>
        <div class="w-full">
          <TagGroup label="已添加" removable :model-value="skills" @remove="drop">
            <Tag v-for="item in skills" :key="item" :id="item">{{ item }}</Tag>
          </TagGroup>
        </div>
      </Preview>
      <CodeBlock :code="CODE_REMOVE" />
    </DocSection>

    <DocSection
      title="颜色与图标"
      description="九组颜色取自 Chip，两个组件共用同一份语义对，所以同一个「蓝」在标签和 Chip 上是同一个蓝。图标放在文字前，尺寸跟着标签走。"
    >
      <Preview>
        <div class="flex flex-wrap gap-1.5">
          <Tag id="a" color="lime">已续约</Tag>
          <Tag id="b" color="rose">已流失</Tag>
          <Tag id="c" color="yellow">待审批</Tag>
          <Tag id="d" color="blue">进行中</Tag>
          <Tag id="e" icon="QiCircleWarning">需关注</Tag>
        </div>
      </Preview>
      <CodeBlock :code="CODE_COLORS" />
    </DocSection>

    <DocSection title="TagGroup" description="负责标签容器、尺寸与选中/删除的分发。">
      <PropsTable
        slug="tag"
        component="TagGroup"
        :rows="[
          { name: 'v-model', type: 'string[]', description: '选中的标签 id 列表。' },
          { name: 'label / hint', type: 'string', description: '上方标签与下方提示。' },
          { name: 'size', type: '&quot;medium&quot; | &quot;small&quot;', default: '&quot;medium&quot;', description: '28px 或 24px。' },
          { name: 'selectionMode', type: '&quot;none&quot; | &quot;single&quot; | &quot;multiple&quot;', default: '&quot;none&quot;', description: 'none 时只是展示，点不动。' },
          { name: 'removable', type: 'boolean', default: 'false', description: '每个标签带删除按钮。' },
          { name: 'emptyState', type: 'string', description: '一个标签都没有时的占位文案。' },
          { name: 'remove 事件', type: 'event', description: '删除某个标签时抛出它的 id（不自动改 model-value）。' },
        ]"
      />
    </DocSection>

    <DocSection title="Tag" description="id 是必填项，选择与删除都靠它识别。">
      <PropsTable
        slug="tag"
        component="Tag"
        :rows="[
          { name: 'id', type: 'string', description: '唯一标识，必填。' },
          { name: 'color', type: 'ChipColor', default: '&quot;neutral&quot;', description: '九组颜色，与 Chip 共用。' },
          { name: 'icon', type: 'string', description: '前置图标名，见 icon/icons.json。' },
          { name: 'disabled', type: 'boolean', default: 'false', description: '半透明且不可操作。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
