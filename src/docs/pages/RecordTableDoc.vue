<script setup lang="ts">
import { computed, ref } from "vue";
import RecordTable from "@/components/record-table/RecordTable.vue";
import FilterBar from "@/components/filter-bar/FilterBar.vue";
import Button from "@/components/button/Button.vue";
import Input from "@/components/input/Input.vue";
import Chip from "@/components/chip/Chip.vue";
import type { TableColumn } from "@/components/table/types";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("record-table")!;

const INSTALL_COMMAND = "把 src/components/record-table/RecordTable.vue 与依赖一起装进项目。";

type Rule = { id: string; name: string; scene: string; hit: number; enabled: boolean };

const SEED: Rule[] = [
  { id: "R-2087", name: "同一设备 10 分钟内多账号登录", scene: "账号安全", hit: 1204, enabled: true },
  { id: "R-2051", name: "大额转账二次核验", scene: "资金风险", hit: 886, enabled: true },
  { id: "R-2044", name: "夜间批量注册", scene: "团伙识别", hit: 612, enabled: false },
  { id: "R-2038", name: "异地登录提醒", scene: "账号安全", hit: 431, enabled: true },
  { id: "R-2029", name: "高频提现拦截", scene: "资金风险", hit: 318, enabled: true },
  { id: "R-2011", name: "同 IP 多账号下单", scene: "团伙识别", hit: 205, enabled: true },
  { id: "R-1998", name: "退款金额异常", scene: "交易风险", hit: 149, enabled: false },
  { id: "R-1986", name: "设备指纹突变", scene: "账号安全", hit: 96, enabled: true },
  { id: "R-1974", name: "优惠券叠加套利", scene: "交易风险", hit: 74, enabled: true },
  { id: "R-1962", name: "收货地址高并发", scene: "交易风险", hit: 51, enabled: false },
  { id: "R-1950", name: "夜间大额提现", scene: "资金风险", hit: 38, enabled: true },
  { id: "R-1941", name: "同一身份多设备", scene: "账号安全", hit: 22, enabled: true },
];

const rows = ref<Rule[]>(SEED.map((rule) => ({ ...rule })));
const keyword = ref("");
const selected = ref<string[]>([]);
const page = ref(1);
const sortKey = ref("");
const sortDirection = ref<"asc" | "desc">("asc");

const filtered = computed(() => {
  const kw = keyword.value.trim();
  let list = rows.value.filter((rule) => !kw || rule.name.includes(kw) || rule.id.includes(kw));
  if (sortKey.value === "hit") {
    list = [...list].sort((a, b) =>
      sortDirection.value === "asc" ? a.hit - b.hit : b.hit - a.hit,
    );
  }
  return list;
});

function onSort(key: string) {
  if (key !== "hit") return;
  sortDirection.value = sortKey.value === key && sortDirection.value === "asc" ? "desc" : "asc";
  sortKey.value = key;
}

function removeSelected() {
  rows.value = rows.value.filter((rule) => !selected.value.includes(rule.id));
  selected.value = [];
  page.value = 1;
}

const columns: TableColumn[] = [
  { key: "name", label: "规则" },
  { key: "scene", label: "场景", width: "120px" },
  { key: "hit", label: "命中数", align: "right", width: "110px", sortable: true },
  { key: "enabled", label: "状态", width: "96px" },
];

const CODE_BASIC = `<script setup lang="ts">
const rows = ref(rules);
const selected = ref<string[]>([]);
const page = ref(1);
const columns: TableColumn[] = [
  { key: "name", label: "规则" },
  { key: "scene", label: "场景", width: "120px" },
  { key: "hit", label: "命中数", align: "right", width: "110px", sortable: true },
];
<\/script>

<template>
  <RecordTable
    v-model="selected"
    v-model:page="page"
    :columns="columns"
    :rows="filtered"
    selectable
    :page-size="5"
    @sort="onSort"
  >
    <template #toolbar>
      <FilterBar :selected-count="selected.length">
        <Input v-model="keyword" placeholder="搜索规则名或编号" leading-icon="QiSearch" class="w-[260px]" />
        <template #bulk>
          <Button size="small" variant="danger" @click="removeSelected">删除</Button>
        </template>
      </FilterBar>
    </template>

    <template #cell-name="{ row }">
      <div class="flex flex-col gap-0.5">
        <span class="text-body-2-medium text-text-primary">{{ row.name }}</span>
        <span class="text-caption-1-regular text-text-tertiary">{{ row.id }}</span>
      </div>
    </template>
  </RecordTable>
</template>`;

const CODE_CARD = `<!-- 窄屏换卡片：给 #card 就用卡片，不给就保留横滑表格 -->
<RecordTable …>
  <template #card="{ row, toggle, selected }">
    <div class="flex items-start gap-3 p-4">
      <Checkbox :model-value="selected" @update:model-value="toggle" />
      <div class="flex min-w-0 flex-1 flex-col gap-0.5">
        <span class="truncate text-body-2-medium text-text-primary">{{ row.name }}</span>
        <span class="text-caption-1-regular text-text-tertiary">{{ row.id }} · {{ row.scene }}</span>
      </div>
      <span class="text-body-2-medium tabular-nums">{{ row.hit }}</span>
    </div>
  </template>
</RecordTable>`;

const CODE_SERVER = `<!-- 服务端分页：rows 只放当前页，total 给总数 -->
<RecordTable
  :columns="columns"
  :rows="pageRows"
  :total="total"
  :page-size="20"
  v-model:page="page"
  @update:page="loadPage"
/>`;
</script>

<template>
  <DocPage slug="record-table" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASIC" :install-command="INSTALL_COMMAND">
      <RecordTable
        v-model="selected"
        v-model:page="page"
        class="w-full"
        :columns="columns"
        :rows="filtered"
        selectable
        :page-size="5"
        :sort-key="sortKey"
        :sort-direction="sortDirection"
        @sort="onSort"
      >
        <template #toolbar>
          <FilterBar :selected-count="selected.length">
            <Input v-model="keyword" placeholder="搜索规则名或编号" leading-icon="QiSearch" class="w-[240px]" />
            <template #bulk>
              <Button size="small" variant="danger" @click="removeSelected">删除</Button>
            </template>
            <template #actions>
              <Button size="small" variant="secondary" leading-icon="QiCircleDownload">导出</Button>
            </template>
          </FilterBar>
        </template>

        <template #cell-name="{ row }">
          <div class="flex flex-col gap-0.5">
            <span class="text-body-2-medium text-text-primary">{{ row.name }}</span>
            <span class="text-caption-1-regular text-text-tertiary">{{ row.id }}</span>
          </div>
        </template>

        <template #cell-scene="{ row }">
          <Chip color="neutral" variant="caption">{{ row.scene }}</Chip>
        </template>

        <template #cell-hit="{ row }">
          <span class="text-body-2-regular tabular-nums text-text-secondary">{{
            Number(row.hit).toLocaleString("en-US")
          }}</span>
        </template>

        <template #cell-enabled="{ row }">
          <Chip :color="row.enabled ? 'lime' : 'gray'" variant="caption">
            {{ row.enabled ? "启用" : "停用" }}
          </Chip>
        </template>
      </RecordTable>
    </HeroPreview>

    <InstallBlock slug="record-table" :deps="[]" />

    <DocSection
      title="它把五件重复的事收成一处"
      description="工具栏、全选、批量动作、分页、窄屏换卡。这五件事在 6 个台账页里各写过一遍，行高和内边距已经开始分叉 —— 这才是抽组件的原因，不是为了少写几行。"
    >
      <Preview>
        <div class="w-full max-w-[640px]">
          <RecordTable
            :columns="columns"
            :rows="filtered.slice(0, 4)"
            :page-size="2"
            selectable
          />
        </div>
      </Preview>
      <CodeBlock :code="CODE_BASIC" />
    </DocSection>

    <DocSection
      title="窄屏换成卡片"
      description="8 列表格在 390 宽下只能横滑，扫不了。但哪些字段值得留、怎么排，只有页面自己知道 —— 所以给插槽，不猜字段。不给 #card 就保留横滑表格，不会突然什么都没有。"
    >
      <p class="text-body-2-regular text-text-secondary">
        断点跟视口走（与模板页一致），所以要看实际效果请把窗口缩到 1024 以下 —— 上面那个示例会自己变成卡片列表。
        在宽屏里塞一个 380 宽的框是看不到的，这类「假移动端预览」比不给预览更容易误判。
      </p>
      <CodeBlock :code="CODE_CARD" />
    </DocSection>

    <DocSection
      title="服务端分页"
      description="传了 total 就认为 rows 只是当前页，组件不再切片；翻页只发 update:page，取数由页面做。本地分页和它共用同一个 page，切过去不用改模板。"
    >
      <CodeBlock :code="CODE_SERVER" />
    </DocSection>

    <DocSection
      title="它和 Table 不是一回事"
      description="Table 只认列与行，不做选择也不做分页 —— 这些在 Table 里没有对应 props，别编。需要自己拼时用 Table；要一整块台账，用 RecordTable。"
    >
      <p class="text-body-2-regular text-text-secondary">
        多选列是 RecordTable 插进去的第一列（key 为 <code class="font-mono text-[12px]">__select</code>），
        全选只作用于当前页可见的行；选中集合归页面所有，跨页选中不会丢。
      </p>
      <PropsTable slug="record-table" component="RecordTable" />
    </DocSection>
  </DocPage>
</template>
