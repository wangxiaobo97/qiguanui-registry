<script setup lang="ts">
import { computed, ref } from "vue";
import Table from "@/components/table/Table.vue";
import IconButton from "@/components/button/IconButton.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";
import type { TableColumn } from "@/components/table/types";

const entry = getEntry("table")!;

/** 交叉索引签名：Table 的 rows 收 Record<string, unknown>[]，具名接口不能直接传。 */
type Rule = Record<string, unknown> & {
  id: string;
  name: string;
  hits: number;
  updated: string;
};

const ROWS: Rule[] = [
  { id: "r1", name: "大额转账二次核验", hits: 128, updated: "2026-11-28 14:02" },
  { id: "r2", name: "异地登录提醒", hits: 96, updated: "2026-11-27 09:31" },
  { id: "r3", name: "高频交易拦截", hits: 74, updated: "2026-11-26 18:20" },
  { id: "r4", name: "对公账户夜间限额", hits: 41, updated: "2026-11-25 11:07" },
];

const COLUMNS: TableColumn[] = [
  { key: "name", label: "规则名称", width: "240px" },
  { key: "hits", label: "命中次数", width: "120px", align: "right", sortable: true },
  { key: "updated", label: "更新时间", width: "180px" },
];

const COLUMNS_WITH_ACTIONS: TableColumn[] = [
  ...COLUMNS,
  { key: "actions", label: "操作", width: "110px", sticky: true },
];

const sortKey = ref("hits");
const sortDirection = ref<"asc" | "desc">("desc");

function onSort(key: string) {
  if (sortKey.value === key) {
    sortDirection.value = sortDirection.value === "asc" ? "desc" : "asc";
  } else {
    sortKey.value = key;
    sortDirection.value = "asc";
  }
}

const sorted = computed(() => {
  const list = [...ROWS];
  if (!sortKey.value) return list;
  list.sort((a, b) => {
    const av = a[sortKey.value];
    const bv = b[sortKey.value];
    const diff = String(av).localeCompare(String(bv), "zh");
    return sortDirection.value === "asc" ? diff : -diff;
  });
  return list;
});

const INSTALL_COMMAND = "把 src/components/table/ 下两个文件与公共文件按路径复制进项目。";

const CODE_BASE = `<Table :columns="columns" :rows="rows" row-key="id">
  <!-- 需要自定义单元格时用 #cell-<key> -->
  <template #cell-actions="{ row }">
    <IconButton icon="QiPencil" size="small" label="编辑" />
    <IconButton icon="QiDeleteTrash" size="small" label="删除" />
  </template>
</Table>

// 在 <script setup> 里：
const columns = [
  { key: 'name', label: '规则名称', width: '240px' },
  { key: 'hits', label: '命中次数', width: '120px', align: 'right', sortable: true },
  { key: 'actions', label: '操作', width: '110px', sticky: true },
]`;

const CODE_SORT = `<Table
  :columns="columns"
  :rows="rows"
  :sort-key="sortKey"
  :sort-direction="sortDirection"
  @sort="onSort"
/>

// 在 <script setup> 里：
const sortKey = ref('hits')
const sortDirection = ref('desc')
function onSort(key) {
  if (sortKey.value === key) sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  else { sortKey.value = key; sortDirection.value = 'asc' }
}`;

const CODE_EMPTY = `<Table :columns="columns" :rows="[]" empty-text="没有匹配的规则" />`;

const CODE_SIZE = `<Table :columns="columns" :rows="rows" />                <!-- 默认行高 -->
<Table :columns="columns" :rows="rows" size="sm" />        <!-- 紧凑，信息密度高的场景 -->`;

const CODE_HOVER = `<Table :columns="columns" :rows="rows" hoverable />
<!-- 只读表不要开：hover 会暗示这一行可以点 -->`;
</script>

<template>
  <DocPage slug="table" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="w-full">
        <Table :columns="COLUMNS_WITH_ACTIONS" :rows="ROWS" row-key="id" hoverable>
          <template #cell-actions>
            <div class="flex items-center gap-1.5">
              <IconButton icon="QiPencil" size="small" label="编辑" />
              <IconButton icon="QiDeleteTrash" size="small" label="删除" />
            </div>
          </template>
        </Table>
      </div>
    </HeroPreview>

    <InstallBlock slug="table" :deps="[]" />

    <DocSection
      title="基础表格"
      description="列由数组描述：key 对应行对象的字段，label 是表头，width 给固定宽度，align 控对齐。不写单元格模板时直接渲染该字段的值。"
    >
      <Preview>
        <div class="w-full">
          <Table :columns="COLUMNS" :rows="ROWS" row-key="id" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_BASE" />
    </DocSection>

    <DocSection
      title="排序"
      description="给列加 sortable，表头出现指示图标并整格可点。排序本身由你实现：组件只发 sort 事件，把新的 key 与方向传回去。"
    >
      <Preview>
        <div class="w-full">
          <Table
            :columns="COLUMNS"
            :rows="sorted"
            row-key="id"
            :sort-key="sortKey"
            :sort-direction="sortDirection"
            @sort="onSort"
          />
        </div>
      </Preview>
      <CodeBlock :code="CODE_SORT" />
    </DocSection>

    <DocSection
      title="操作列"
      description="给最后一列 sticky，横向滚动时它固定在右侧，背景与边框跟着走，不会透出下面的内容。"
    >
      <Preview>
        <div class="w-full">
          <Table :columns="COLUMNS_WITH_ACTIONS" :rows="ROWS" row-key="id" hoverable>
            <template #cell-actions>
              <div class="flex items-center gap-1.5">
                <IconButton icon="QiPencil" size="small" label="编辑" />
                <IconButton icon="QiDeleteTrash" size="small" label="删除" />
              </div>
            </template>
          </Table>
        </div>
      </Preview>
      <CodeBlock :code="CODE_BASE" />
    </DocSection>

    <DocSection
      title="空状态"
      description="没有数据时占一整行居中显示一句人话，而不是留一片白。文案要说清楚为什么空，例如「没有匹配的规则」。"
    >
      <Preview>
        <div class="w-full">
          <Table :columns="COLUMNS" :rows="[]" empty-text="没有匹配的规则" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_EMPTY" />
    </DocSection>

    <DocSection
      title="行高与悬停"
      description="size 两档：默认行高与 sm 紧凑。hoverable 只给可点的表开，只读表开了会误导读。"
    >
      <Preview>
        <div class="flex w-full flex-col gap-6">
          <Table :columns="COLUMNS" :rows="ROWS.slice(0, 2)" row-key="id" hoverable />
          <Table :columns="COLUMNS" :rows="ROWS.slice(0, 2)" row-key="id" size="sm" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_SIZE + '\n\n' + CODE_HOVER" />
    </DocSection>

    <DocSection title="Table" description="纯展示表；筛选、分页与行选择由使用方组合。">
      <PropsTable
        slug="table"
        component="Table"
        :rows="[
          { name: 'columns', type: 'TableColumn[]', required: true, description: '{ key, label, width?, align?, sortable?, sticky? }。' },
          { name: 'rows', type: 'Record<string, unknown>[]', required: true, description: '行数据。' },
          { name: 'rowKey', type: 'string', default: '&quot;id&quot;', description: '行主键字段名。' },
          { name: 'size', type: '&quot;sm&quot; | &quot;md&quot;', default: '&quot;md&quot;', description: '行高档位。' },
          { name: 'hoverable', type: 'boolean', default: 'false', description: '行悬停变色。' },
          { name: 'emptyText', type: 'string', default: '&quot;暂无数据&quot;', description: '空表文案。' },
          { name: 'sortKey / sortDirection', type: 'string / &quot;asc&quot; | &quot;desc&quot;', description: '当前排序列与方向，只影响表头指示。' },
          { name: 'cell-<key> 插槽', type: 'slot(row)', description: '自定义某一列；row 是当前行数据。' },
          { name: 'sort', type: 'emit(key: string)', description: '点可排序的表头时触发，排序由调用方完成。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
