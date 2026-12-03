<script setup lang="ts">
import { onMounted, ref } from "vue";
import Drawer from "@/components/drawer/Drawer.vue";
import Button from "@/components/button/Button.vue";
import Chip from "@/components/chip/Chip.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("drawer")!;

const endOpen = ref(false);
const startOpen = ref(false);
const bottomOpen = ref(false);
const wideOpen = ref(false);

/**
 * 截图开关：`?open=end|start|bottom|lg` 一进来就把对应抽屉打开。
 * 无头截图点不到按钮，留这个口子比每次手点稳（自检页的 toast 也是同一招）。
 */
onMounted(() => {
  const which = new URLSearchParams(location.search).get("open");
  if (which === "end") endOpen.value = true;
  if (which === "start") startOpen.value = true;
  if (which === "bottom") bottomOpen.value = true;
  if (which === "lg") wideOpen.value = true;
});

const INSTALL_COMMAND = "把 src/components/drawer/Drawer.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<Drawer v-model:open="open" title="筛选" placement="end" size="md">
  <p>抽屉内容</p>
  <template #footer>
    <Button variant="secondary" @click="open = false">取消</Button>
    <Button @click="apply">应用</Button>
  </template>
</Drawer>`;

const CODE_START = `<Drawer v-model:open="open" title="导航" placement="start" size="sm">…</Drawer>`;

const CODE_BOTTOM = `<Drawer v-model:open="open" title="批量操作" placement="bottom">
  <p>从底部推起的面板，宽度铺满。</p>
</Drawer>`;

const CODE_SIZE = `<!-- 侧边抽屉三档宽：320 / 400 / 600 -->
<Drawer v-model:open="open" size="sm">…</Drawer>
<Drawer v-model:open="open" size="md">…</Drawer>
<Drawer v-model:open="open" size="lg">…</Drawer>`;
</script>

<template>
  <DocPage slug="drawer" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <Button @click="endOpen = true">打开筛选抽屉</Button>
    </HeroPreview>

    <InstallBlock slug="drawer" :deps="['reka-ui']" />

    <DocSection
      title="从右侧滑入"
      description="最常用的位置。面板离视口 12px、圆角 3xl，与弹窗同一张表面；Esc 或点遮罩关闭。"
    >
      <Preview>
        <Button variant="secondary" @click="endOpen = true">右侧抽屉</Button>
        <Button variant="secondary" @click="startOpen = true">左侧抽屉</Button>
      </Preview>
      <CodeBlock :code="CODE_START" />
    </DocSection>

    <DocSection
      title="从底部推入"
      description="适合筛选、批量操作这类横向铺开的内容；最高 85vh，超出内部滚动。"
    >
      <Preview>
        <Button variant="secondary" @click="bottomOpen = true">底部抽屉</Button>
        <Button variant="secondary" @click="wideOpen = true">宽抽屉（600）</Button>
      </Preview>
      <CodeBlock :code="CODE_BOTTOM" />
    </DocSection>

    <DocSection
      title="三档宽度"
      description="320 放单列表单，400 放带说明的列表，600 放两列或表格。只在左右两侧生效。"
    >
      <Preview>
        <div class="flex flex-wrap items-center gap-2 text-caption-1-medium text-text-tertiary">
          <Chip variant="caption">sm 320</Chip>
          <Chip variant="caption">md 400</Chip>
          <Chip variant="caption">lg 600</Chip>
        </div>
      </Preview>
      <CodeBlock :code="CODE_SIZE" />
    </DocSection>

    <DocSection title="Drawer" description="与弹窗共用 Dialog 内核，所以焦点、Esc、遮罩行为完全一致。">
      <PropsTable
        slug="drawer"
        component="Drawer"
        :rows="[
          { name: 'open', type: 'boolean', default: 'false', description: '受控开关，配 v-model:open 使用。' },
          { name: 'title', type: 'string', description: '面板标题；不给时必须给 ariaLabel。' },
          { name: 'placement', type: '&quot;start&quot; | &quot;end&quot; | &quot;top&quot; | &quot;bottom&quot;', default: '&quot;end&quot;', description: '从哪条边滑入。' },
          { name: 'size', type: '&quot;sm&quot; | &quot;md&quot; | &quot;lg&quot;', default: '&quot;md&quot;', description: '侧边抽屉宽度 320 / 400 / 600，上下抽屉忽略此项。' },
          { name: 'ariaLabel', type: 'string', default: '&quot;抽屉&quot;', description: '没有标题时的可访问名。' },
          { name: '默认插槽', type: 'slot', description: '主体内容，超出高度后内部滚动。' },
          { name: 'footer 插槽', type: 'slot', description: '底部操作区，右对齐。' },
        ]"
      />
    </DocSection>

    <Drawer v-model:open="endOpen" title="筛选" placement="end" size="md">
      <div class="flex flex-col gap-3 text-body-regular text-text-secondary">
        <p>按阶段、金额、负责人筛一遍，结果会写回列表的查询条件。</p>
        <div class="flex flex-wrap gap-2">
          <Chip variant="caption" color="blue">售前</Chip>
          <Chip variant="caption" color="lime">交付</Chip>
          <Chip variant="caption" color="yellow">资金</Chip>
        </div>
      </div>
      <template #footer>
        <Button variant="secondary" @click="endOpen = false">取消</Button>
        <Button @click="endOpen = false">应用</Button>
      </template>
    </Drawer>

    <Drawer v-model:open="startOpen" title="导航" placement="start" size="sm">
      <p class="text-body-regular text-text-secondary">从左侧滑入的抽屉，常用于移动端的菜单。</p>
    </Drawer>

    <Drawer v-model:open="bottomOpen" title="批量操作" placement="bottom">
      <p class="text-body-regular text-text-secondary">已选 6 条记录。选择要执行的动作，完成后抽屉自动收起。</p>
      <template #footer>
        <Button variant="secondary" @click="bottomOpen = false">取消</Button>
        <Button @click="bottomOpen = false">批量归档</Button>
      </template>
    </Drawer>

    <Drawer v-model:open="wideOpen" title="商机详情" placement="end" size="lg">
      <div class="flex flex-col gap-3">
        <p class="text-body-medium text-text-primary">中电鸿信 · 一期扩容</p>
        <p class="text-body-regular text-text-secondary">
          600px 宽的抽屉能放下两列表单或一张小表，适合「不改页面就能看详情」的场景。
        </p>
      </div>
      <template #footer>
        <Button variant="secondary" @click="wideOpen = false">关闭</Button>
      </template>
    </Drawer>
  </DocPage>
</template>
