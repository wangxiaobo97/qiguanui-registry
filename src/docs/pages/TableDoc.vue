<script setup lang="ts">
import { computed, ref } from "vue";
import Table from "@/components/table/Table.vue";
import IconButton from "@/components/button/IconButton.vue";
import Button from "@/components/button/Button.vue";
import Checkbox from "@/components/checkbox/Checkbox.vue";
import Pagination from "@/components/pagination/Pagination.vue";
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

/* ---------- 多选：没有 selection props，靠插槽 + 自己的 Set ---------- */

const COLUMNS_SELECT: TableColumn[] = [{ key: "select", label: "", width: "44px" }, ...COLUMNS];

const picked = ref<Set<string>>(new Set());
const pickedIds = computed(() => ROWS.map((r) => r.id));
const allPicked = computed(() => pickedIds.value.length > 0 && pickedIds.value.every((id) => picked.value.has(id)));
const somePicked = computed(() => pickedIds.value.some((id) => picked.value.has(id)));

function pickAll(v: boolean | "indeterminate") {
  const next = new Set(picked.value);
  if (v === true) pickedIds.value.forEach((id) => next.add(id));
  else pickedIds.value.forEach((id) => next.delete(id));
  picked.value = next;
}

function pickOne(id: string, v: boolean | "indeterminate") {
  const next = new Set(picked.value);
  if (v === true) next.add(id);
  else next.delete(id);
  picked.value = next;
}

/* ---------- 完整示例：排序 + 分页 + 多选 + 批量删除 ---------- */

const NAMES = [
  "大额转账二次核验",
  "异地登录提醒",
  "高频交易拦截",
  "对公账户夜间限额",
  "新设备首次登录",
  "夜间批量代付审核",
  "跨境汇款额度校验",
  "同一 IP 多账户登录",
  "理财赎回异常频次",
  "商户进件资质复核",
];

const rules = ref<Rule[]>(
  NAMES.map((name, i) => ({
    id: `f${i + 1}`,
    name,
    hits: [128, 96, 74, 41, 63, 22, 87, 55, 12, 39][i],
    updated: `2026-11-${String(28 - (i % 9)).padStart(2, "0")} 09:${String(10 + i * 3).padStart(2, "0")}`,
  })),
);

const PAGE_SIZE = 4;
const page = ref(1);
const totalPages = computed(() => Math.max(1, Math.ceil(rules.value.length / PAGE_SIZE)));
const pageRows = computed(() => {
  const list = [...rules.value].sort((a, b) =>
    exDirection.value === "asc" ? a.hits - b.hits : b.hits - a.hits,
  );
  const start = (page.value - 1) * PAGE_SIZE;
  return list.slice(start, start + PAGE_SIZE);
});

const exDirection = ref<"asc" | "desc">("desc");
function exSort(key: string) {
  if (key !== "hits") return;
  exDirection.value = exDirection.value === "asc" ? "desc" : "asc";
  page.value = 1;
}

const checked = ref<Set<string>>(new Set());
const pageIds = computed(() => pageRows.value.map((r) => r.id));
const allChecked = computed(() => pageIds.value.length > 0 && pageIds.value.every((id) => checked.value.has(id)));
const someChecked = computed(() => pageIds.value.some((id) => checked.value.has(id)));

function checkAll(v: boolean | "indeterminate") {
  const next = new Set(checked.value);
  if (v === true) pageIds.value.forEach((id) => next.add(id));
  else pageIds.value.forEach((id) => next.delete(id));
  checked.value = next;
}

function checkOne(id: string, v: boolean | "indeterminate") {
  const next = new Set(checked.value);
  if (v === true) next.add(id);
  else next.delete(id);
  checked.value = next;
}

function removeChecked() {
  rules.value = rules.value.filter((r) => !checked.value.has(r.id));
  checked.value = new Set();
  if (page.value > totalPages.value) page.value = totalPages.value;
}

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

const CODE_SELECT = `const columns = [{ key: 'select', label: '', width: '44px' }, ...rest]
const picked = ref(new Set())

<Table :columns="columns" :rows="rows" row-key="id">
  <template #head-select>
    <Checkbox
      :model-value="allPicked ? true : somePicked ? 'indeterminate' : false"
      @update:model-value="pickAll"
    />
  </template>
  <template #cell-select="{ row }">
    <Checkbox
      :model-value="picked.has(String(row.id))"
      @update:model-value="(v) => pickOne(String(row.id), v)"
    />
  </template>
</Table>

// 全选只作用于当前页；跨页选择靠 picked 这个 Set 自己记
function pickAll(v) {
  const next = new Set(picked.value)
  if (v === true) pageIds.value.forEach((id) => next.add(id))
  else pageIds.value.forEach((id) => next.delete(id))
  picked.value = next
}`;

const CODE_FULL = `const page = ref(1)
const pageRows = computed(() => {
  const start = (page.value - 1) * PAGE_SIZE
  return [...rows.value].sort(byHits).slice(start, start + PAGE_SIZE)
})

<Table :columns="columns" :rows="pageRows" row-key="id" :sort-key="sortKey" @sort="onSort">
  <template #head-select>…</template>
  <template #cell-select="{ row }">…</template>
</Table>

<Pagination v-model:page="page" :total-pages="totalPages" />

<!-- 批量操作条：没有选中时按钮就是 disabled，不要乐观地让它可点 -->
<Button variant="danger" :disabled="checked.size === 0" @click="removeChecked">
  删除所选（{{ checked.size }}）
</Button>`;

const COMPARE = [
  { need: "画一张表：表头、对齐、排序指示、空态", use: "Table" },
  { need: "翻页", use: "Pagination + 自己在 computed 里切片" },
  { need: "行选择、批量操作", use: "Checkbox 放进 #cell-select，选中态自己用 Set 管" },
  { need: "筛选条、KPI 卡、工具栏、右侧详情", use: "抄模板「客户台账」「规则台账」整页，不是装组件" },
  { need: "一个组件把上面全包了", use: "没有。Vue 版没有 RecordTable / DataTable 这类应用级组件，这是和 React 版最大的差别" },
];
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

    <DocSection
      title="多选"
      description="Table 没有 selection props，也不打算有：把复选框当成一列内容，用 #head-select 与 #cell-select 自己画，选中态用一个 Set 记。这样单选、多选、只能选一行、禁选某些行，都是你自己的规则，组件不用替你想。"
    >
      <Preview>
        <div class="w-full">
          <Table :columns="COLUMNS_SELECT" :rows="ROWS" row-key="id">
            <template #head-select>
              <Checkbox
                :model-value="allPicked ? true : somePicked ? 'indeterminate' : false"
                @update:model-value="pickAll"
              />
            </template>
            <template #cell-select="{ row }">
              <Checkbox
                :model-value="picked.has(String(row.id))"
                @update:model-value="(v) => pickOne(String(row.id), v)"
              />
            </template>
          </Table>
          <p class="pt-2 text-caption-1-medium text-text-tertiary">已选 {{ picked.size }} 项</p>
        </div>
      </Preview>
      <CodeBlock :code="CODE_SELECT" />
    </DocSection>

    <DocSection
      title="功能全开的完整示例"
      description="排序、分页、多选、批量删除同屏。四件事由四个零件各管一段：Table 只管画，Pagination 只管页码，选中状态与删除动作在页面里。这不是「一个全能组件」，是「一套能拼起来的零件」—— 下面这段可以直接抄进台账页。"
    >
      <Preview>
        <div class="flex w-full flex-col gap-3">
          <div class="flex items-center justify-between gap-3">
            <p class="text-body-2-medium text-text-secondary">
              共 {{ rules.length }} 条<template v-if="checked.size"> · 已选 {{ checked.size }} 项</template>
            </p>
            <Button variant="danger" size="small" :disabled="checked.size === 0" @click="removeChecked">
              删除所选
            </Button>
          </div>

          <Table
            :columns="COLUMNS_SELECT"
            :rows="pageRows"
            row-key="id"
            :sort-key="'hits'"
            :sort-direction="exDirection"
            @sort="exSort"
          >
            <template #head-select>
              <Checkbox
                :model-value="allChecked ? true : someChecked ? 'indeterminate' : false"
                @update:model-value="checkAll"
              />
            </template>
            <template #cell-select="{ row }">
              <Checkbox
                :model-value="checked.has(String(row.id))"
                @update:model-value="(v) => checkOne(String(row.id), v)"
              />
            </template>
          </Table>

          <Pagination v-model:page="page" :total-pages="totalPages" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_FULL" />
    </DocSection>

    <DocSection
      title="它和台账页不是一回事"
      description="Table 是表格本身，不含筛选条、分页、批量操作与列显示设置。想连这些一起要，抄模板里的整页，而不是等一个「大而全的 Table」。"
    >
      <div class="overflow-hidden rounded-2xl border border-border-button-default">
        <table class="w-full border-collapse text-left text-body-2-medium">
          <thead>
            <tr class="border-b border-separator-border bg-background-muted">
              <th class="px-4 py-2.5 font-normal text-text-tertiary">你要的东西</th>
              <th class="px-4 py-2.5 font-normal text-text-tertiary">用哪一层</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in COMPARE"
              :key="row.need"
              class="border-b border-separator-border last:border-b-0"
            >
              <td class="px-4 py-2.5 text-text-primary">{{ row.need }}</td>
              <td class="px-4 py-2.5 text-text-secondary">{{ row.use }}</td>
            </tr>
          </tbody>
        </table>
      </div>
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
