<script setup lang="ts">
import Button from "@/components/button/Button.vue";
import Dropdown from "@/components/dropdown/Dropdown.vue";
import DropdownItem from "@/components/dropdown/DropdownItem.vue";
import IconButton from "@/components/button/IconButton.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("dropdown")!;

const INSTALL_COMMAND = "把 src/components/dropdown/ 下两个文件与公共文件按路径复制进项目。";

const CODE_BASE = `<Dropdown>
  <template #trigger>
    <Button variant="secondary">行操作</Button>
  </template>

  <DropdownItem icon="QiCharCheck">标记为已闭环</DropdownItem>
  <DropdownItem icon="QiPencil">编辑</DropdownItem>
  <DropdownItem icon="QiCopy">复制编号</DropdownItem>
</Dropdown>`;

const CODE_DANGER = `<!-- 危险项把文字与图标都染成红色，总放在最后 -->
<DropdownItem danger icon="QiDeleteTrash">删除规则</DropdownItem>`;

const CODE_WIDTH = `<Dropdown width="w-[240px]" align="end">
  <template #trigger>
    <IconButton icon="QiMoreVert" label="更多" />
  </template>
  <DropdownItem>重新计算</DropdownItem>
  <DropdownItem>导出</DropdownItem>
</Dropdown>`;

const CODE_ICON_TRIGGER = `<Dropdown>
  <template #trigger>
    <IconButton icon="QiMoreVert" size="small" label="更多" />
  </template>
  <DropdownItem>标记为已闭环</DropdownItem>
  <DropdownItem danger>删除</DropdownItem>
</Dropdown>`;
</script>

<template>
  <DocPage slug="dropdown" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <Dropdown>
        <template #trigger>
          <Button variant="secondary">行操作</Button>
        </template>
        <DropdownItem icon="QiCharCheck">标记为已闭环</DropdownItem>
        <DropdownItem icon="QiPencil">编辑</DropdownItem>
        <DropdownItem icon="QiCopy">复制编号</DropdownItem>
      </Dropdown>
    </HeroPreview>

    <InstallBlock slug="dropdown" :deps="['reka-ui']" />

    <DocSection
      title="动作菜单"
      description="触发器自己给，浮层由组件接管：定位、点击外部关闭、方向键移动、Esc 关闭都不用手写。"
    >
      <Preview>
        <Dropdown>
          <template #trigger>
            <Button variant="secondary">行操作</Button>
          </template>
          <DropdownItem icon="QiCharCheck">标记为已闭环</DropdownItem>
          <DropdownItem icon="QiPencil">编辑</DropdownItem>
          <DropdownItem icon="QiCopy">复制编号</DropdownItem>
        </Dropdown>
      </Preview>
      <CodeBlock :code="CODE_BASE" />
    </DocSection>

    <DocSection
      title="图标与危险项"
      description="带图标更容易扫读。危险项染红并固定放最后一项，不要和普通项穿插。"
    >
      <Preview>
        <Dropdown>
          <template #trigger>
            <IconButton icon="QiMoreVert" label="更多" />
          </template>
          <DropdownItem>标记为已闭环</DropdownItem>
          <DropdownItem icon="QiPencil">编辑</DropdownItem>
          <DropdownItem danger>删除</DropdownItem>
        </Dropdown>
      </Preview>
      <CodeBlock :code="CODE_ICON_TRIGGER" />
    </DocSection>

    <DocSection
      title="宽度与对齐"
      description="默认浮层 200px 宽、与触发器左对齐。窄的图标触发器配宽菜单时，改 width 与 align，让菜单往回收。"
    >
      <Preview>
        <Dropdown width="w-[240px]" align="end">
          <template #trigger>
            <Button variant="secondary">更多操作</Button>
          </template>
          <DropdownItem>重新计算</DropdownItem>
          <DropdownItem>导出</DropdownItem>
          <DropdownItem disabled>归档（无权限）</DropdownItem>
        </Dropdown>
      </Preview>
      <CodeBlock :code="CODE_WIDTH" />
    </DocSection>

    <DocSection title="Dropdown" description="浮层容器与触发器。">
      <PropsTable
        slug="dropdown"
        component="Dropdown"
        :rows="[
          { name: 'width', type: 'string', default: '&quot;w-[200px]&quot;', description: '浮层宽度类，直接写 Tailwind 类名。' },
          { name: 'align', type: '&quot;start&quot; | &quot;center&quot; | &quot;end&quot;', default: '&quot;start&quot;', description: '相对触发器的对齐方式。' },
          { name: 'trigger 插槽', type: 'slot', description: '触发器，放 Button 或 IconButton。' },
          { name: '默认插槽', type: 'slot', description: '放 DropdownItem。' },
        ]"
      />
    </DocSection>

    <DocSection title="DropdownItem" description="一项动作。">
      <PropsTable
        slug="dropdown"
        component="DropdownItem"
        :rows="[
          { name: 'icon', type: 'string', description: '左侧图标名，取自 icons.json。' },
          { name: 'danger', type: 'boolean', default: 'false', description: '破坏性动作，文字与图标转危险色。' },
          { name: 'disabled', type: 'boolean', default: 'false', description: '不可点，降到 50% 不透明度。' },
          { name: '默认插槽', type: 'slot', description: '动作文字。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
