<script setup lang="ts">
import { ref } from "vue";
import TreeView from "@/components/tree-view/TreeView.vue";
import type { TreeNode } from "@/components/tree-view/types";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("tree-view")!;

const last = ref("");

const FILES: TreeNode[] = [
  {
    id: "presale",
    label: "售前",
    trailing: "12 项",
    children: [
      { id: "presale-1", label: "华瑞制造 · 智能产线", trailing: "860K" },
      { id: "presale-2", label: "恒信物流 · 调度系统", trailing: "420K" },
      {
        id: "presale-3",
        label: "已归档",
        children: [
          { id: "presale-3-1", label: "2025 年度汇总.xlsx", trailing: "1.2M" },
          { id: "presale-3-2", label: "投标材料.pdf", trailing: "8.4M" },
        ],
      },
    ],
  },
  {
    id: "delivery",
    label: "交付",
    trailing: "7 项",
    children: [
      { id: "delivery-1", label: "中电鸿信 · 一期", trailing: "已验收" },
      { id: "delivery-2", label: "云图科技 · 二期", trailing: "进行中" },
    ],
  },
  {
    id: "locked",
    label: "财务（只读）",
    disabled: true,
    children: [{ id: "locked-1", label: "2026 预算.xlsx", trailing: "640K" }],
  },
  { id: "readme", label: "说明.md", trailing: "2K" },
];

const SIMPLE: TreeNode[] = [
  {
    id: "src",
    label: "src",
    children: [
      { id: "components", label: "components" },
      { id: "styles", label: "styles" },
      { id: "main", label: "main.ts" },
    ],
  },
  { id: "readme2", label: "README.md" },
];

const INSTALL_COMMAND = "把 src/components/tree-view/TreeView.vue、types.ts 与公共文件按路径复制进项目。";

const CODE_BASE = `<TreeView :items="files" :default-expanded="['presale']" @select="open" />`;

const CODE_DATA = `const files = [
  { id: "presale", label: "售前", trailing: "12 项", children: [
    { id: "p1", label: "华瑞制造 · 智能产线", trailing: "860K" },
    { id: "p2", label: "恒信物流 · 调度系统", trailing: "420K" },
  ]},
  { id: "readme", label: "说明.md", trailing: "2K" },
];`;

const CODE_GUIDES = `<!-- 关掉连接线，纯靠缩进表达层级 -->
<TreeView :items="files" :show-guides="false" />
<TreeView :items="files" size="sm" :default-expanded="['presale']" />`;

const CODE_MULTI = `<TreeView v-model="checked" :items="files" multiple />

// 在 <script setup> 里：
const checked = ref<string[]>([]);   // 受控：点一行是加上/去掉，不是替换`;

const checked = ref<string[]>(["presale-1", "delivery-1"]);
</script>

<template>
  <DocPage slug="tree-view" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="w-full max-w-[360px]">
        <TreeView :items="FILES" :default-expanded="['presale']" @select="(id) => (last = id)" />
      </div>
    </HeroPreview>

    <InstallBlock slug="tree-view" :deps="[]" />

    <DocSection
      title="展开与选中"
      description="点箭头只展开、点行只选中，两件事分开；方向键上下走可见行，右展开、左收起，回到上一级。最后一条分支的竖线用弯钩收尾。"
    >
      <Preview>
        <div class="flex w-full flex-col items-start gap-3">
          <div class="w-full max-w-[360px]">
            <TreeView :items="FILES" :default-expanded="['presale', 'presale-3']" @select="(id) => (last = id)" />
          </div>
          <p v-if="last" class="text-body-2-regular text-text-secondary">选中：{{ last }}</p>
        </div>
      </Preview>
      <CodeBlock :code="CODE_DATA" />
    </DocSection>

    <DocSection
      title="不带连接线与紧凑行"
      description="show-guides 关掉后只剩缩进，适合侧栏这种已经很窄的地方；size=sm 把行高压到 32px，一屏多放两行。"
    >
      <Preview>
        <!-- 窄屏必须竖排：两个 300px 列 + 24px 间距 = 624px，390 的屏直接撑出横向滚动 -->
        <div class="flex w-full flex-col items-stretch gap-4 sm:flex-row sm:items-start sm:gap-6">
          <div class="w-full min-w-0 sm:max-w-[300px]">
            <TreeView :items="SIMPLE" :show-guides="false" :default-expanded="['src']" />
          </div>
          <div class="w-full min-w-0 sm:max-w-[300px]">
            <TreeView :items="SIMPLE" size="sm" :default-expanded="['src']" />
          </div>
        </div>
      </Preview>
      <CodeBlock :code="CODE_GUIDES" />
    </DocSection>

    <DocSection
      title="多选"
      description="加 multiple 后点一行是加上或去掉，选中行右侧出现对勾 —— 只靠背景色分不清「当前键盘焦点」和「已勾选」。单选与多选共用 modelValue：单选传字符串，多选传数组。"
    >
      <Preview>
        <div class="flex w-full flex-col items-start gap-3">
          <div class="w-full max-w-[360px]">
            <TreeView
              v-model="checked"
              :items="FILES"
              multiple
              :default-expanded="['presale', 'delivery']"
            />
          </div>
          <p class="text-body-2-regular text-text-secondary">
            已选 {{ checked.length }} 项{{ checked.length ? "：" + checked.join("、") : "" }}
          </p>
        </div>
      </Preview>
      <CodeBlock :code="CODE_MULTI" />
    </DocSection>

    <DocSection title="TreeView" description="节点树是数据，展开状态组件自己管；需要受控时用 toggle 事件同步到外面。">
      <PropsTable
        slug="tree-view"
        component="TreeView"
        :rows="[
          { name: 'items', type: 'TreeNode[]', description: 'id / label / children，可选 icon、expandedIcon、trailing、disabled。' },
          { name: 'defaultExpanded', type: 'string[]', description: '初始展开的节点 id。' },
          { name: 'showGuides', type: 'boolean', default: 'true', description: '是否画连接线。' },
          { name: 'size', type: '&quot;sm&quot; | &quot;md&quot;', default: '&quot;md&quot;', description: '行高 32 或 36。' },
          { name: 'multiple', type: 'boolean', default: 'false', description: '多选。打开后点一行是加上/去掉，选中行出现对勾。' },
          { name: 'modelValue', type: 'string | string[]', description: '受控选中值：单选给字符串，多选给数组。不传时组件自己管，选中值只从事件里读。' },
          { name: 'select', type: '事件', description: '点了哪一个节点，参数是节点 id（多选时也是单点的那一行）。' },
          { name: 'toggle', type: '事件', description: '展开状态变化时抛 (id, expanded)。' },
          { name: 'update:modelValue', type: '事件', description: '选中值变化，单选抛 string、多选抛 string[]。配 v-model 用。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
