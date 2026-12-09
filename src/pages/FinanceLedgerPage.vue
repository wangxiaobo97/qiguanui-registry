<script setup lang="ts">
import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import StatCard from "@/components/stat-card/StatCard.vue";
import Panel from "@/components/panel/Panel.vue";
import Table from "@/components/table/Table.vue";
import TableColumnSettings from "@/components/table/TableColumnSettings.vue";
import type { TableColumn, TableDensity } from "@/components/table/types";
import SearchField from "@/components/search-field/SearchField.vue";
import Select from "@/components/select/Select.vue";
import DateRangePicker from "@/components/date-range-picker/DateRangePicker.vue";
import Pagination from "@/components/pagination/Pagination.vue";
import Button from "@/components/button/Button.vue";
import Chip from "@/components/chip/Chip.vue";
import Drawer from "@/components/drawer/Drawer.vue";
import Input from "@/components/input/Input.vue";
import Descriptions from "@/components/descriptions/Descriptions.vue";
import { toast } from "@/components/toast/store";
import { fmtMoney } from "./_shared/data";

/**
 * 财务收付款 / 对账台账页：
 * 串联 StatCard、DateRangePicker、Select、Table（合计行 + 左右固定列）、Pagination 与核销 Drawer。
 */
type PayStatus = "已回款" | "部分回款" | "待回款" | "已逾期";

interface LedgerRow {
  id: string;
  contract: string;
  customer: string;
  phase: string;
  dueDate: string;
  receivable: number;
  received: number;
  invoiced: boolean;
  status: PayStatus;
  owner: string;
}

const ledger = ref<LedgerRow[]>([
  { id: "AR-2612-01", contract: "HT-2026-1208-019", customer: "中电鸿信信息科技", phase: "首付款 30%", dueDate: "2026-12-15", receivable: 384000, received: 384000, invoiced: true, status: "已回款", owner: "王小雨" },
  { id: "AR-2612-02", contract: "HT-2026-1120-014", customer: "苏州思沃软件", phase: "续约全款", dueDate: "2026-12-18", receivable: 1560000, received: 900000, invoiced: true, status: "部分回款", owner: "王小雨" },
  { id: "AR-2612-03", contract: "HT-2026-1011-008", customer: "杭州禾木网络", phase: "验收款 50%", dueDate: "2026-11-30", receivable: 216000, received: 0, invoiced: true, status: "已逾期", owner: "陈嘉" },
  { id: "AR-2612-04", contract: "HT-2026-1102-011", customer: "江苏云途数据", phase: "试点首付", dueDate: "2026-12-25", receivable: 460000, received: 0, invoiced: false, status: "待回款", owner: "李振东" },
  { id: "AR-2612-05", contract: "HT-2026-0918-004", customer: "无锡蓝湾科技", phase: "尾款 20%", dueDate: "2026-12-05", receivable: 128000, received: 0, invoiced: true, status: "已逾期", owner: "李振东" },
  { id: "AR-2612-06", contract: "HT-2026-1128-017", customer: "常州恒远装备", phase: "首付款 40%", dueDate: "2026-12-28", receivable: 312000, received: 312000, invoiced: true, status: "已回款", owner: "周亦" },
]);

const query = ref("");
const statusFilter = ref("all");
const dateRange = ref<[string, string]>(["", ""]);
const page = ref(1);
const PAGE_SIZE = 10;

const STATUS_OPTIONS = [
  { value: "all", label: "全部状态" },
  { value: "已回款", label: "已回款" },
  { value: "部分回款", label: "部分回款" },
  { value: "待回款", label: "待回款" },
  { value: "已逾期", label: "已逾期" },
];

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  const [start, end] = dateRange.value;
  return ledger.value.filter((row) => {
    if (statusFilter.value !== "all" && row.status !== statusFilter.value) return false;
    if (q && !`${row.id} ${row.contract} ${row.customer} ${row.owner}`.toLowerCase().includes(q)) return false;
    if (start && row.dueDate < start) return false;
    if (end && row.dueDate > end) return false;
    return true;
  });
});

const totalReceivable = computed(() => filtered.value.reduce((s, r) => s + r.receivable, 0));
const totalReceived = computed(() => filtered.value.reduce((s, r) => s + r.received, 0));
const totalOverdue = computed(() =>
  filtered.value.filter((r) => r.status === "已逾期").reduce((s, r) => s + (r.receivable - r.received), 0),
);
const totalUninvoiced = computed(() =>
  filtered.value.filter((r) => !r.invoiced).reduce((s, r) => s + r.receivable, 0),
);

const columns: TableColumn[] = [
  { key: "id", label: "应收单号", width: "108px", sticky: "left", locked: true },
  { key: "customer", label: "客户名称", width: "152px", sortable: true },
  { key: "contract", label: "关联合同", width: "140px" },
  { key: "phase", label: "期次", width: "96px" },
  { key: "dueDate", label: "应收日期", width: "108px", sortable: true },
  { key: "receivable", label: "应收金额", width: "108px", align: "right", sortable: true },
  { key: "received", label: "已收金额", width: "108px", align: "right", sortable: true },
  { key: "unpaid", label: "未收余额", width: "108px", align: "right", sortable: true },
  { key: "invoiced", label: "开票状态", width: "86px" },
  { key: "status", label: "回款状态", width: "86px", sortable: true },
  { key: "actions", label: "操作", width: "96px", align: "right", sticky: "right", locked: true },
];

const tableRef = ref<InstanceType<typeof Table> | null>(null);

const tableRows = computed(() =>
  filtered.value.map((r) => ({
    ...r,
    unpaid: r.receivable - r.received,
  })),
);

const summaryRow = computed(() => ({
  id: "合计",
  customer: `共 ${filtered.value.length} 笔`,
  receivable: fmtMoney(totalReceivable.value),
  received: fmtMoney(totalReceived.value),
  unpaid: fmtMoney(totalReceivable.value - totalReceived.value),
}));

const activeRow = ref<LedgerRow | null>(null);
const drawerOpen = ref(false);
const payAmount = ref("");

function openWriteOff(row: LedgerRow) {
  activeRow.value = row;
  payAmount.value = String(row.receivable - row.received);
  drawerOpen.value = true;
}

function submitWriteOff() {
  if (!activeRow.value) return;
  const delta = Number(payAmount.value.replace(/[^\d.]/g, "")) || 0;
  if (delta <= 0) {
    toast.error("金额无效", { description: "请输入大于 0 的回款核销金额。" });
    return;
  }
  const target = ledger.value.find((r) => r.id === activeRow.value!.id);
  if (target) {
    target.received = Math.min(target.receivable, target.received + delta);
    target.invoiced = true;
    target.status = target.received >= target.receivable ? "已回款" : "部分回款";
  }
  drawerOpen.value = false;
  toast.success("回款核销成功", { description: `${activeRow.value.id} 已登记回款 ${fmtMoney(delta)}。` });
}

function exportLedger() {
  toast.success("对账单已导出", { description: `已导出当前筛选的 ${filtered.value.length} 笔应收对账明细。` });
}

function chipColor(status: PayStatus) {
  if (status === "已回款") return "lime";
  if (status === "已逾期") return "rose";
  if (status === "部分回款") return "yellow";
  return "neutral";
}
</script>

<template>
  <AppShell active="finance" title="财务收付款台账">
    <header class="flex flex-wrap items-end justify-between gap-3">
      <div class="flex flex-col gap-1">
        <h1 class="text-title-1-semibold text-text-primary">财务收付款对账</h1>
        <p class="text-body-2-regular text-text-secondary">
          支持账期区间筛选、底部自动合计与单据核销入账。
        </p>
      </div>
      <div class="flex items-center gap-2">
        <Button variant="secondary" leading-icon="QiCircleDownload" @click="exportLedger">导出对账单</Button>
      </div>
    </header>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="应收总额" :value="fmtMoney(totalReceivable)" hint="当前筛选口径" icon="QiTagVert" />
      <StatCard label="已收金额" :value="fmtMoney(totalReceived)" delta="+18.2%" trend="up" hint="较上月" icon="QiCircleCheck" />
      <StatCard label="逾期未收" :value="fmtMoney(totalOverdue)" delta="2 笔待催收" trend="flat" hint="需重点跟进" icon="QiWarningAlert" />
      <StatCard label="待开票金额" :value="fmtMoney(totalUninvoiced)" hint="签约未开票" icon="QiFileText" />
    </div>

    <Panel title="应收明细台账" description="左右固定单号与操作列，底部实时汇总金额" flush>
      <div class="flex flex-wrap items-center gap-2.5 px-4 py-3">
        <div class="w-full sm:w-60">
          <SearchField v-model="query" placeholder="搜索单号、合同或客户" size="small" shape="rounded" />
        </div>
        <div class="w-full sm:w-36">
          <Select v-model="statusFilter" :items="STATUS_OPTIONS" size="small" />
        </div>
        <div class="w-full sm:w-60">
          <DateRangePicker v-model="dateRange" size="small" placeholder="按应收日期筛选" />
        </div>
        <TableColumnSettings
          v-if="tableRef"
          mode="toolbar"
          class="ms-auto shrink-0"
          :columns="tableRef.configurableColumns"
          :hidden-keys="tableRef.hiddenKeys"
          :density="(tableRef.density as TableDensity)"
          :customized="tableRef.isCustomized"
          @toggle="tableRef.toggleColumn"
          @reorder="tableRef.reorderColumn"
          @update:density="tableRef.setDensity"
          @reset="tableRef.resetCustomization"
        />
      </div>

      <Table
        ref="tableRef"
        :columns="columns"
        :rows="tableRows"
        :summary="summaryRow"
        :inline-trigger="false"
        storage-key="finance-ledger"
        row-key="id"
        hoverable
      >
        <template #cell-id="{ row }">
          <span class="font-medium tabular-nums text-text-primary">{{ row.id }}</span>
        </template>
        <template #cell-contract="{ row }">
          <a href="?view=tpl&t=contract" class="tabular-nums text-accent-600 hover:underline">{{ row.contract }}</a>
        </template>
        <template #cell-receivable="{ row }">
          <span class="tabular-nums">{{ fmtMoney(Number(row.receivable)) }}</span>
        </template>
        <template #cell-received="{ row }">
          <span class="tabular-nums text-status-lime-text">{{ fmtMoney(Number(row.received)) }}</span>
        </template>
        <template #cell-unpaid="{ row }">
          <span :class="Number(row.unpaid) > 0 ? 'tabular-nums font-medium text-text-primary' : 'tabular-nums text-text-tertiary'">
            {{ fmtMoney(Number(row.unpaid)) }}
          </span>
        </template>
        <template #cell-invoiced="{ row }">
          <Chip :color="row.invoiced ? 'blue' : 'neutral'" variant="caption">
            {{ row.invoiced ? "已开票" : "待开票" }}
          </Chip>
        </template>
        <template #cell-status="{ row }">
          <Chip :color="chipColor(row.status as PayStatus)" variant="caption">{{ row.status }}</Chip>
        </template>
        <template #cell-actions="{ row }">
          <Button
            v-if="Number(row.unpaid) > 0"
            size="xs"
            variant="secondary"
            @click="openWriteOff(row as unknown as LedgerRow)"
          >
            核销入账
          </Button>
          <span v-else class="text-caption-1-regular text-text-tertiary">已结清</span>
        </template>
      </Table>

      <template #footer>
        <span class="whitespace-nowrap text-caption-1-regular text-text-tertiary tabular-nums">
          共 {{ filtered.length }} 笔应收记录
        </span>
        <div class="shrink-0">
          <Pagination v-model:page="page" :total-pages="Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))" />
        </div>
      </template>
    </Panel>

    <Drawer v-model:open="drawerOpen" title="登记回款核销" size="sm">
      <div v-if="activeRow" class="flex flex-col gap-4">
        <Descriptions
          :columns="1"
          size="sm"
          bordered
          :items="[
            { label: '应收单号', value: activeRow.id, mono: true },
            { label: '客户名称', value: activeRow.customer },
            { label: '应收金额', value: fmtMoney(activeRow.receivable), mono: true },
            { label: '剩余未收', value: fmtMoney(activeRow.receivable - activeRow.received), mono: true },
          ]"
        />
        <Input v-model="payAmount" label="本次实收核销金额（元）" placeholder="输入到账金额" required />
      </div>
      <template #footer>
        <Button variant="secondary" @click="drawerOpen = false">取消</Button>
        <Button @click="submitWriteOff">确认核销</Button>
      </template>
    </Drawer>
  </AppShell>
</template>
