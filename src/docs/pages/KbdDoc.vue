<script setup lang="ts">
import Kbd from "@/components/kbd/Kbd.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("kbd")!;

const INSTALL_COMMAND = "把 src/components/kbd/Kbd.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<Kbd>⌘</Kbd>
<Kbd>K</Kbd>`;

const CODE_COMBO = `<div class="flex items-center gap-1.5">
  <Kbd>⌘</Kbd>
  <Kbd>K</Kbd>
  <span class="ms-2 text-body-regular text-text-tertiary">打开命令面板</span>
</div>`;

const CODE_INLINE = `按 <Kbd>Esc</Kbd> 退出全屏，<Kbd>⌘</Kbd> + <Kbd>S</Kbd> 保存。`;
</script>

<template>
  <DocPage slug="kbd" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <Kbd>⌘</Kbd>
      <Kbd>K</Kbd>
    </HeroPreview>

    <InstallBlock slug="kbd" :deps="[]" />

    <DocSection
      title="组合键"
      description="每个键一个键帽，键之间留 6px。不要写成一个长键帽，拆开后和物理键盘的对应关系更直白。"
    >
      <Preview>
        <div class="flex items-center gap-1.5">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
          <span class="ms-2 text-body-regular text-text-tertiary">打开命令面板</span>
        </div>
        <div class="flex items-center gap-1.5">
          <Kbd>⌘</Kbd>
          <Kbd>⇧</Kbd>
          <Kbd>P</Kbd>
          <span class="ms-2 text-body-regular text-text-tertiary">切换项目</span>
        </div>
      </Preview>
      <CodeBlock :code="CODE_COMBO" />
    </DocSection>

    <DocSection
      title="嵌在句子里"
      description="行内使用时不必额外加间距 —— 键帽自带 4px 内边距，跟着正文行高走，不会把行撑开。"
    >
      <Preview>
        <p class="text-body-regular text-text-secondary">
          按 <Kbd>Esc</Kbd> 退出全屏，<Kbd>⌘</Kbd> + <Kbd>S</Kbd> 保存。
        </p>
      </Preview>
      <CodeBlock :code="CODE_INLINE" />
    </DocSection>

    <DocSection title="Kbd" description="只做展示，不接收键盘事件。">
      <PropsTable
        slug="kbd"
        component="Kbd"
        :rows="[
          { name: '默认插槽', type: 'slot', description: '键名。单字用字符（⌘、K、Esc），不要用图标代替。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
