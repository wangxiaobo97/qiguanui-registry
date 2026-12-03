<script setup lang="ts">
import { ref } from "vue";
import CommandPalette from "@/components/command-palette/CommandPalette.vue";
import Button from "@/components/button/Button.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("command-palette")!;

const open = ref(false);
const last = ref("");

const GROUPS = [
  {
    title: "导航",
    items: [
      { id: "dashboard", label: "工作台", icon: "QiArchive", description: "首页" },
      { id: "opportunity", label: "我的商机", icon: "QiChartColumn", shortcut: "⌘1" },
      { id: "customer", label: "客户档案", icon: "QiUser", shortcut: "⌘2" },
    ],
  },
  {
    title: "操作",
    items: [
      { id: "new", label: "新建商机", icon: "QiPlus", shortcut: "⌘N" },
      { id: "import", label: "导入台账", icon: "QiCircleDownload" },
      { id: "export", label: "导出当前视图", icon: "QiCircleDownload", disabled: true },
    ],
  },
];

const INSTALL_COMMAND = "把 src/components/command-palette/CommandPalette.vue、kbd/Kbd.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<CommandPalette v-model:open="open" :groups="groups" @select="run" />`;

const CODE_GROUPS = `const groups = [
  { title: "导航", items: [
    { id: "dashboard", label: "工作台", icon: "QiArchive" },
    { id: "customer", label: "客户档案", icon: "QiUser", shortcut: "⌘2" },
  ]},
  { title: "操作", items: [
    { id: "new", label: "新建商机", icon: "QiPlus", shortcut: "⌘N" },
  ]},
];`;

const CODE_SHORTCUT = `<!-- 默认 ⌘K / Ctrl+K 开关；shortcut=false 关掉，改用按钮触发 -->
<CommandPalette v-model:open="open" :groups="groups" :shortcut="false" @select="run" />`;
</script>

<template>
  <DocPage slug="command-palette" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="flex flex-col items-center gap-3">
        <Button leading-icon="QiSearch" variant="secondary" @click="open = true">打开命令面板</Button>
        <p class="text-body-2-regular text-text-tertiary">也可以直接按 ⌘K / Ctrl+K</p>
        <p v-if="last" class="text-body-2-regular text-text-secondary">上次执行：{{ last }}</p>
      </div>
    </HeroPreview>

    <InstallBlock slug="command-palette" :deps="[]" />

    <DocSection
      title="分组与快捷键提示"
      description="动作按用途分组，行尾可以挂快捷键。被打断的动作（比如还没选数据就先禁用）就地置灰，不用等到点了才报错。"
    >
      <Preview>
        <div class="flex flex-col items-center gap-3">
          <Button variant="secondary" @click="open = true">打开命令面板</Button>
        </div>
      </Preview>
      <CodeBlock :code="CODE_GROUPS" />
    </DocSection>

    <DocSection
      title="只用按钮唤起"
      description="默认吃 ⌘K，页面里已有别的快捷键冲突时关掉它，改用按钮或其他入口打开，行为完全一致。"
    >
      <Preview>
        <div class="flex flex-col items-center gap-3">
          <Button variant="secondary" @click="open = true">打开（仅按钮）</Button>
        </div>
      </Preview>
      <CodeBlock :code="CODE_SHORTCUT" />
    </DocSection>

    <DocSection title="CommandPalette" description="焦点始终留在搜索框，方向键移动的是列表高亮。">
      <PropsTable
        slug="command-palette"
        component="CommandPalette"
        :rows="[
          { name: 'open', type: 'boolean', description: 'v-model:open 控制开关。' },
          { name: 'groups', type: '{ title?, items }[]', description: '分组与动作；item 支持 id / label / icon / description / shortcut / disabled。' },
          { name: 'shortcut', type: 'string | false', default: '&quot;k&quot;', description: '⌘/Ctrl + 该字母开关；false 关闭。' },
          { name: 'placeholder / emptyText', type: 'string', description: '搜索框占位与无结果提示。' },
          { name: 'select', type: '事件', description: '执行某一项时抛出它的 id。' },
        ]"
      />
    </DocSection>

    <CommandPalette v-model:open="open" :groups="GROUPS" @select="(id) => (last = id)" />
  </DocPage>
</template>
