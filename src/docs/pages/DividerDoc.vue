<script setup lang="ts">
import Divider from "@/components/divider/Divider.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("divider")!;

const INSTALL_COMMAND = "把 src/components/divider/Divider.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<Divider />
<Divider>今天</Divider>
<Divider variant="fill">本季度累计回款 386 万</Divider>`;

const CODE_VARIANTS = `<!-- 单线：一条发丝线，可带内容 -->
<Divider />

<!-- 双线：上下各一条，框住中间的内容 -->
<Divider variant="double">已同步 12 条</Divider>

<!-- 填充：次级底色铺一条 8px 的带 -->
<Divider variant="fill">本季度累计回款 386 万</Divider>`;

const CODE_ALIGN = `<Divider align="start">今天</Divider>
<Divider align="center">今天</Divider>
<Divider align="end">今天</Divider>`;
</script>

<template>
  <DocPage slug="divider" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="flex w-[420px] flex-col gap-5">
        <Divider />
        <Divider>今天</Divider>
        <Divider variant="fill">本季度累计回款 386 万</Divider>
      </div>
    </HeroPreview>

    <InstallBlock slug="divider" :deps="[]" />

    <DocSection
      title="三种表面"
      description="单线最轻，用于分节；双线自带上下留白，适合把一段内容框出来；填充是 8px 的灰带，用来断开两个信息密集的区块。"
    >
      <Preview>
        <div class="flex w-full flex-col gap-5">
          <Divider />
          <Divider variant="double">已同步 12 条</Divider>
          <Divider variant="fill">本季度累计回款 386 万</Divider>
        </div>
      </Preview>
      <CodeBlock :code="CODE_VARIANTS" />
    </DocSection>

    <DocSection
      title="内容对齐"
      description="只有单线需要对齐：start 只留右侧的线，end 只留左侧，center 两边都有。双线与填充的内容始终居中。"
    >
      <Preview>
        <div class="flex w-full flex-col gap-5">
          <Divider align="start">今天</Divider>
          <Divider align="center">今天</Divider>
          <Divider align="end">今天</Divider>
        </div>
      </Preview>
      <CodeBlock :code="CODE_ALIGN" />
    </DocSection>

    <DocSection title="Divider" description="没有内容时渲染成 role=&quot;separator&quot; 的一条线。">
      <PropsTable
        slug="divider"
        component="Divider"
        :rows="[
          { name: 'variant', type: '&quot;single&quot; | &quot;double&quot; | &quot;fill&quot;', default: '&quot;single&quot;', description: '单线 / 双线 / 填充带。' },
          { name: 'align', type: '&quot;start&quot; | &quot;center&quot; | &quot;end&quot;', default: '&quot;center&quot;', description: '只对 single 生效，决定哪一侧留线。' },
          { name: '默认插槽', type: 'slot', description: '中间的文字或紧凑控件。不传就是一条线。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
