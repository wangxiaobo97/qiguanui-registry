<script setup lang="ts">
import { computed, ref } from "vue";
import EditableTable from "@/components/editable-table/EditableTable.vue";
import type { EditableColumn } from "@/components/editable-table/types";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("editable-table")!;

const INSTALL_COMMAND = "把 src/components/editable-table/EditableTable.vue 与公共文件按路径复制进项目。";

const rows = ref<Record<string, unknown>[]>([
  { id: "1", item: "风控引擎企业版年订阅", tax: "6%", qty: 1, price: 360000 },
  { id: "2", item: "私有化部署与定制实施", tax: "6%", qty: 2, price: 85000 },
]);

const fmt = (n: number) => "¥" + n.toLocaleString("zh-CN");

const columns: EditableColumn[] = [
  { key: "item", label: "合同标的 / 费用项", type: "text", placeholder: "输入项目名称" },
  {
    key: "tax",
    label: "税率",
    type: "select",
    width: "110px",
    options: [
      { value: "6%", label: "6% 服务" },
      { value: "13%", label: "13% 硬件" },
      { value: "0%", label: "免税" },
    ],
  },
  { key: "qty", label: "数量", type: "number", width: "96px", align: "right" },
  { key: "price", label: "单价（元）", type: "number", width: "130px", align: "right" },
  {
    key: "subtotal",
    label: "小计",
    type: "readonly",
    width: "130px",
    align: "right",
    format: (row) => fmt(Number(row.qty || 0) * Number(row.price || 0)),
  },
];

const total = computed(() =>
  rows.value.reduce((sum, row) => sum + Number(row.qty || 0) * Number(row.price || 0), 0),
);

const summary = computed(() => ({
  item: "合计",
  subtotal: fmt(total.value),
}));

const CODE_DEMO = `<EditableTable
  v-model="rows"
  :columns="columns"
  :summary="{ item: '合计', subtotal: fmt(total) }"
  add-label="新增明细行"
/>`;
</script>

<template>
  <DocPage slug="editable-table" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_DEMO" :install-command="INSTALL_COMMAND">
      <div class="w-full">
        <EditableTable v-model="rows" :columns="columns" :summary="summary" add-label="新增明细行" />
      </div>
    </HeroPreview>

    <InstallBlock slug="editable-table" :deps="['qingicon', 'button']" />

    <DocSection title="用法">
      <CodeBlock :code="CODE_DEMO" />
    </DocSection>

    <DocSection title="EditableTable">
      <PropsTable slug="editable-table" component="EditableTable" />
    </DocSection>
  </DocPage>
</template>
