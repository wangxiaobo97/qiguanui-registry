<script setup lang="ts">
import { ref } from "vue";
import ContextMenu from "@/components/context-menu/ContextMenu.vue";
import type { MenuNode } from "@/components/context-menu/types";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("context-menu")!;

const last = ref("");

const ACTIONS: MenuNode[] = [
  { id: "open", label: "打开", icon: "QiArrowRight", shortcut: "↵" },
  { id: "rename", label: "重命名", icon: "QiPencil", shortcut: "⌘R" },
  {
    id: "move",
    label: "移动到",
    icon: "QiFolder",
    children: [
      { id: "move-presale", label: "售前池" },
      { id: "move-delivery", label: "交付池" },
      { id: "move-hold", label: "暂缓池" },
    ],
  },
  { type: "separator" },
  { id: "copy", label: "复制链接", icon: "QiCopy", shortcut: "⌘C" },
  { id: "archive", label: "归档", icon: "QiArchive", disabled: true },
  { type: "separator" },
  { id: "delete", label: "删除", icon: "QiDeleteTrash", variant: "danger" },
];

const INSTALL_COMMAND =
  "把 src/components/context-menu/ContextMenu.vue、ContextMenuList.vue、types.ts 与公共文件按路径复制进项目。";

const CODE_BASE = `<ContextMenu :items="actions" @select="run">
  <article class="rounded-2xl border p-4">…</article>
</ContextMenu>`;

const CODE_TREE = `const actions = [
  { id: "open", label: "打开", icon: "QiArrowRight", shortcut: "↵" },
  { id: "rename", label: "重命名", icon: "QiPencil", shortcut: "⌘R" },
  { id: "move", label: "移动到", icon: "QiFolder", children: [
    { id: "move-presale", label: "售前池" },
    { id: "move-delivery", label: "交付池" },
  ]},
  { type: "separator" },
  { id: "delete", label: "删除", icon: "QiDeleteTrash", variant: "danger" },
];`;

const CODE_LAYOUT = `<!-- 行内给出快捷键与子菜单；分隔线用 type: "separator" 单独成行 -->
<ContextMenuItem icon="QiCopy" shortcut="⌘C">复制链接</ContextMenuItem>
<ContextMenuItem disabled>归档（已锁）</ContextMenuItem>`;
</script>

<template>
  <DocPage slug="context-menu" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="flex flex-col items-center gap-3">
        <ContextMenu :items="ACTIONS" label="商机操作" @select="(id) => (last = id)">
          <article
            class="flex h-[120px] w-[320px] cursor-context-menu flex-col justify-between rounded-2xl border border-border-component-detail-container bg-background-secondary-default p-4"
          >
            <div>
              <p class="text-body-medium text-text-primary">华瑞制造 · 智能产线改造</p>
              <p class="mt-1 text-body-2-regular text-text-tertiary">¥ 860,000 · 售前</p>
            </div>
            <p class="text-caption-1-medium text-text-tertiary">在这里点右键</p>
          </article>
        </ContextMenu>
        <p v-if="last" class="text-body-2-regular text-text-secondary">上次点了：{{ last }}</p>
      </div>
    </HeroPreview>

    <InstallBlock slug="context-menu" :deps="[]" />

    <DocSection
      title="三种唤出方式"
      description="鼠标右键、触屏长按 500ms（手指移动超过 10px 就取消）、目标聚焦后按 Shift+F10 或菜单键 —— 三者打开的是同一个菜单，位置都跟着触发点。"
    >
      <Preview>
        <div class="flex flex-col items-center gap-3">
          <ContextMenu :items="ACTIONS" label="商机操作" @select="(id) => (last = id)">
            <article
              class="flex h-[120px] w-[320px] cursor-context-menu flex-col justify-between rounded-2xl border border-border-component-detail-container bg-background-secondary-default p-4"
            >
              <div>
                <p class="text-body-medium text-text-primary">华瑞制造 · 智能产线改造</p>
                <p class="mt-1 text-body-2-regular text-text-tertiary">¥ 860,000 · 售前</p>
              </div>
              <p class="text-caption-1-medium text-text-tertiary">右键 / 长按 / Shift+F10</p>
            </article>
          </ContextMenu>
        </div>
      </Preview>
      <CodeBlock :code="CODE_TREE" />
    </DocSection>

    <DocSection
      title="子菜单与禁用项"
      description="带 children 的项长出子菜单，右方向键进入、左方向键退回，悬停时父行保持高亮。暂时不能点的动作就置灰，不要让用户点了才知道。"
    >
      <Preview>
        <div class="flex flex-col items-center gap-3">
          <ContextMenu :items="ACTIONS" label="演示菜单" @select="(id) => (last = id)">
            <div
              class="flex h-24 w-[320px] cursor-context-menu items-center justify-center rounded-2xl border border-dashed border-border-checkbox-default text-body-2-regular text-text-tertiary"
            >
              右键看子菜单
            </div>
          </ContextMenu>
        </div>
      </Preview>
      <CodeBlock :code="CODE_LAYOUT" />
    </DocSection>

    <DocSection title="ContextMenu" description="节点树即数据，递归渲染；子菜单可以继续嵌套。">
      <PropsTable
        slug="context-menu"
        component="ContextMenu"
        :rows="[
          { name: 'items', type: 'MenuNode[]', description: '菜单节点，支持 type: item / separator / label 与 children。' },
          { name: 'label', type: 'string', default: '&quot;操作&quot;', description: '菜单的无障碍名。' },
          { name: 'select', type: '事件', description: '点中某一项时抛出它的 id；子菜单项的 id 也回到这里。' },
          { name: 'item.variant', type: '&quot;default&quot; | &quot;danger&quot;', description: 'danger 用于删除这类不可逆动作。' },
          { name: 'item.shortcut', type: 'string', description: '行尾的快捷键提示，仅展示、不绑定按键。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
