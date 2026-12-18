<script setup lang="ts">
import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import StatCard from "@/components/stat-card/StatCard.vue";
import RecordTable from "@/components/record-table/RecordTable.vue";
import FilterBar from "@/components/filter-bar/FilterBar.vue";
import type { TableColumn } from "@/components/table/types";
import SearchField from "@/components/search-field/SearchField.vue";
import Select from "@/components/select/Select.vue";
import DateRangePicker from "@/components/date-range-picker/DateRangePicker.vue";
import Button from "@/components/button/Button.vue";
import Chip from "@/components/chip/Chip.vue";
import Drawer from "@/components/drawer/Drawer.vue";
import Descriptions from "@/components/descriptions/Descriptions.vue";
import type { DescriptionItem } from "@/components/descriptions/types";
import Divider from "@/components/divider/Divider.vue";
import Segmented from "@/components/segmented/Segmented.vue";
import { toast } from "@/components/toast/store";

/**
 * 操作审计日志页：
 * 串联 StatCard、DateRangePicker、多维筛选、高密度日志表、真实 CSV 导出与变更前后 Diff 对比抽屉。
 */

type RiskLevel = "高危" | "中" | "低";
type AuditResult = "成功" | "失败" | "已拦截";

interface FieldDiff {
  field: string;
  label: string;
  before: string;
  after: string;
}

type AuditLogRow = {
  id: string;
  reqId: string;
  time: string;
  date: string;
  operator: string;
  dept: string;
  module: string;
  action: string;
  target: string;
  risk: RiskLevel;
  ip: string;
  durationMs: number;
  result: AuditResult;
  userAgent: string;
  diffs: FieldDiff[];
};

const LOGS: AuditLogRow[] = [
  {
    id: "AUD-9012",
    reqId: "req_8f91c2a04b",
    time: "2026-12-17 09:26:14",
    date: "2026-12-17",
    operator: "王小雨",
    dept: "风控与合规部",
    module: "组织与权限",
    action: "变更角色权限",
    target: "角色：财务核销员 (FINANCE_CLERK)",
    risk: "高危",
    ip: "10.24.18.92",
    durationMs: 142,
    result: "成功",
    userAgent: "Chrome 131 / macOS 15.2",
    diffs: [
      { field: "dataScope", label: "数据可见范围", before: "仅本部门 (dept)", after: "全部财务单据 (all)" },
      { field: "permissions.finance.export", label: "财务核销 · 导出", before: "false", after: "true" },
      { field: "permissions.contracts.approve", label: "合同管理 · 审批", before: "false", after: "true" },
    ],
  },
  {
    id: "AUD-9011",
    reqId: "req_7c40e1d93a",
    time: "2026-12-17 09:11:03",
    date: "2026-12-17",
    operator: "陈嘉",
    dept: "规则引擎组",
    module: "风控规则",
    action: "修改触发阈值",
    target: "规则：R-204 大额转账实时拦截",
    risk: "高危",
    ip: "10.24.19.105",
    durationMs: 96,
    result: "成功",
    userAgent: "Chrome 131 / macOS 15.1",
    diffs: [
      { field: "thresholdAmount", label: "单日触发阈值", before: "¥500,000", after: "¥300,000" },
      { field: "grayRatio", label: "灰度流量比例", before: "0%", after: "10%" },
      { field: "version", label: "规则版本", before: "v3.3", after: "v3.4-canary" },
    ],
  },
  {
    id: "AUD-9010",
    reqId: "req_6b18a5f210",
    time: "2026-12-17 08:54:48",
    date: "2026-12-17",
    operator: "高远",
    dept: "财务与内控部",
    module: "财务对账",
    action: "批量导出客户明细",
    target: "导出任务：2026-Q4 全部客户联系方式",
    risk: "高危",
    ip: "172.16.8.41",
    durationMs: 28,
    result: "已拦截",
    userAgent: "Edge 131 / Windows 11",
    diffs: [
      { field: "accountStatus", label: "账号状态", before: "已停用", after: "已停用（拒绝访问）" },
      { field: "policyHit", label: "命中风控策略", before: "—", after: "DLP-03 离职/停用账号批量导出拦截" },
    ],
  },
  {
    id: "AUD-9009",
    reqId: "req_5a83d4c109",
    time: "2026-12-16 18:19:22",
    date: "2026-12-16",
    operator: "孙悦",
    dept: "财务与内控部",
    module: "财务对账",
    action: "回款核销登记",
    target: "应收单：AR-2612-02（苏州思沃软件）",
    risk: "中",
    ip: "10.24.22.17",
    durationMs: 184,
    result: "成功",
    userAgent: "Chrome 131 / Windows 11",
    diffs: [
      { field: "received", label: "已收金额", before: "¥0", after: "¥900,000" },
      { field: "status", label: "回款状态", before: "待回款", after: "部分回款" },
    ],
  },
  {
    id: "AUD-9008",
    reqId: "req_4e77b9a802",
    time: "2026-12-16 17:42:10",
    date: "2026-12-16",
    operator: "李振东",
    dept: "企业客户部",
    module: "合同审批",
    action: "提交合同审批",
    target: "合同：HT-2026-1208-019（中电鸿信）",
    risk: "中",
    ip: "10.24.15.63",
    durationMs: 215,
    result: "成功",
    userAgent: "Safari 18.2 / macOS 15.2",
    diffs: [
      { field: "status", label: "合同状态", before: "草稿", after: "审批中" },
      { field: "discount", label: "审批折扣", before: "10.0 折", after: "8.8 折（特批）" },
    ],
  },
  {
    id: "AUD-9007",
    reqId: "req_3d21f0e741",
    time: "2026-12-16 15:08:37",
    date: "2026-12-16",
    operator: "吴凯",
    dept: "平台研发部",
    module: "系统设置",
    action: "轮换 Webhook 签名密钥",
    target: "回调端点：erp-sync.internal.qiguan.cn",
    risk: "高危",
    ip: "10.24.10.8",
    durationMs: 74,
    result: "成功",
    userAgent: "Chrome 131 / macOS 15.2",
    diffs: [
      { field: "secretKeyId", label: "密钥指纹", before: "whsec_****9a12", after: "whsec_****4f8e" },
      { field: "gracePeriodHours", label: "旧密钥宽限期", before: "0 小时", after: "24 小时" },
    ],
  },
  {
    id: "AUD-9006",
    reqId: "req_2c09a8b312",
    time: "2026-12-15 16:33:05",
    date: "2026-12-15",
    operator: "林静",
    dept: "合规审计组",
    module: "审计日志",
    action: "导出合规抽检包",
    target: "范围：2026-11-01 ~ 2026-11-30（1,482 条）",
    risk: "低",
    ip: "10.24.18.140",
    durationMs: 612,
    result: "成功",
    userAgent: "Chrome 131 / macOS 15.2",
    diffs: [
      { field: "exportFormat", label: "导出格式", before: "—", after: "CSV (SHA-256 签章)" },
      { field: "rowCount", label: "导出条数", before: "—", after: "1,482" },
    ],
  },
  {
    id: "AUD-9005",
    reqId: "req_1b55c7d098",
    time: "2026-12-15 11:17:51",
    date: "2026-12-15",
    operator: "周亦",
    dept: "华东大区",
    module: "客户台账",
    action: "同步 CRM 工商信息",
    target: "客户：杭州禾木网络科技有限公司",
    risk: "低",
    ip: "10.24.15.88",
    durationMs: 3120,
    result: "失败",
    userAgent: "Chrome 131 / Windows 11",
    diffs: [
      { field: "errorCode", label: "错误码", before: "—", after: "UPSTREAM_TIMEOUT (504)" },
      { field: "retryable", label: "可重试", before: "—", after: "true" },
    ],
  },
];

const query = ref("");
const moduleFilter = ref("all");
const riskFilter = ref("all");
const resultFilter = ref("all");
const dateRange = ref<[string, string]>(["", ""]);
const page = ref(1);

const MODULE_OPTIONS = [
  { value: "all", label: "全部模块" },
  { value: "组织与权限", label: "组织与权限" },
  { value: "风控规则", label: "风控规则" },
  { value: "财务对账", label: "财务对账" },
  { value: "合同审批", label: "合同审批" },
  { value: "客户台账", label: "客户台账" },
  { value: "系统设置", label: "系统设置" },
  { value: "审计日志", label: "审计日志" },
];

const RISK_OPTIONS = [
  { value: "all", label: "全部风险等级" },
  { value: "高危", label: "高危" },
  { value: "中", label: "中" },
  { value: "低", label: "低" },
];

const RESULT_OPTIONS = [
  { value: "all", label: "全部结果" },
  { value: "成功", label: "成功" },
  { value: "已拦截", label: "已拦截" },
  { value: "失败", label: "失败" },
];

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  const [start, end] = dateRange.value;
  return LOGS.filter((row) => {
    if (moduleFilter.value !== "all" && row.module !== moduleFilter.value) return false;
    if (riskFilter.value !== "all" && row.risk !== riskFilter.value) return false;
    if (resultFilter.value !== "all" && row.result !== resultFilter.value) return false;
    if (start && row.date < start) return false;
    if (end && row.date > end) return false;
    if (q && !`${row.id} ${row.reqId} ${row.operator} ${row.module} ${row.action} ${row.target} ${row.ip}`.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });
});

const highRiskCount = computed(() => filtered.value.filter((r) => r.risk === "高危").length);
const abnormalCount = computed(() => filtered.value.filter((r) => r.result !== "成功").length);
const operatorCount = computed(() => new Set(filtered.value.map((r) => r.operator)).size);

const columns: TableColumn[] = [
  { key: "time", label: "操作时间", width: "160px", sticky: "left", locked: true, sortable: true },
  { key: "operator", label: "操作人", width: "120px" },
  { key: "module", label: "模块", width: "108px" },
  { key: "action", label: "动作与目标对象", width: "260px" },
  { key: "risk", label: "风险", width: "76px" },
  { key: "ip", label: "来源 IP", width: "124px" },
  { key: "result", label: "结果", width: "86px" },
  { key: "actions", label: "详情", width: "88px", align: "right", sticky: "right", locked: true },
];

/* ───────────────────────── Diff 抽屉 ───────────────────────── */
const drawerOpen = ref(false);
const activeLog = ref<AuditLogRow | null>(null);
const diffMode = ref("table");

function openDiff(row: AuditLogRow) {
  activeLog.value = row;
  diffMode.value = "table";
  drawerOpen.value = true;
}

const logDescriptions = computed<DescriptionItem[]>(() => {
  const row = activeLog.value;
  if (!row) return [];
  return [
    { key: "reqId", label: "请求 ID", value: row.reqId, mono: true, copyable: true },
    { key: "time", label: "操作时间", value: row.time, mono: true },
    { key: "operator", label: "操作人", value: `${row.operator}（${row.dept}）` },
    { key: "ip", label: "来源 IP", value: row.ip, mono: true, copyable: true },
    { key: "duration", label: "接口耗时", value: `${row.durationMs} ms`, mono: true },
    { key: "result", label: "执行结果", value: row.result },
    { key: "ua", label: "终端环境", value: row.userAgent, span: 2 },
  ];
});

const rawJson = computed(() => {
  const row = activeLog.value;
  if (!row) return "";
  const beforeObj: Record<string, string> = {};
  const afterObj: Record<string, string> = {};
  row.diffs.forEach((d) => {
    beforeObj[d.field] = d.before;
    afterObj[d.field] = d.after;
  });
  return JSON.stringify(
    {
      auditId: row.id,
      requestId: row.reqId,
      operator: row.operator,
      module: row.module,
      action: row.action,
      target: row.target,
      before: beforeObj,
      after: afterObj,
    },
    null,
    2,
  );
});

async function copyJson() {
  try {
    await navigator.clipboard.writeText(rawJson.value);
    toast.success("已复制审计 JSON 到剪贴板");
  } catch {
    toast.error("复制失败，请检查浏览器剪贴板权限");
  }
}

/* ───────────────────────── 真实 CSV 导出 ───────────────────────── */
function exportCsv() {
  const headers = ["审计编号", "请求ID", "操作时间", "操作人", "部门", "模块", "动作", "目标对象", "风险等级", "来源IP", "结果"];
  const escapeCell = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = [
    headers.map(escapeCell).join(","),
    ...filtered.value.map((r) =>
      [r.id, r.reqId, r.time, r.operator, r.dept, r.module, r.action, r.target, r.risk, r.ip, r.result]
        .map(escapeCell)
        .join(","),
    ),
  ];
  const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  toast.success(`已导出 ${filtered.value.length} 条审计日志（CSV）`);
}
</script>

<template>
  <AppShell active="audit" title="操作审计日志" crumb="系统治理">
    <div class="mx-auto flex w-full max-w-[1440px] flex-col gap-5">
      <!-- 顶部指标 -->
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="命中日志条数" :value="`${filtered.length} 条`" hint="近 7 日留存完整" icon="QiFileText" />
        <StatCard label="高危敏感变更" :value="`${highRiskCount} 条`" :delta="highRiskCount > 0 ? '建议逐条复核' : '无高危操作'" :trend="highRiskCount > 0 ? 'up' : 'flat'" icon="QiWarningAlert" />
        <StatCard label="失败 / 风控拦截" :value="`${abnormalCount} 次`" hint="含 1 次 DLP 阻断" icon="QiShield" />
        <StatCard label="活跃操作人" :value="`${operatorCount} 人`" hint="覆盖 6 个业务模块" icon="QiCircleUser" />
      </div>

      <!-- 审计台账 -->
      <RecordTable
        v-model:page="page"
        :columns="columns"
        :rows="filtered"
        :page-size="10"
        storage-key="audit-logs"
        empty-text="没有匹配该筛选条件的审计记录"
      >
        <template #toolbar>
          <FilterBar>
            <SearchField v-model="query" placeholder="搜请求 ID、操作人、目标或 IP" size="small" class="w-56" />
            <DateRangePicker v-model="dateRange" size="small" placeholder="操作日期区间" class="w-52" />
            <Select v-model="moduleFilter" :items="MODULE_OPTIONS" size="small" class="w-32" />
            <Select v-model="riskFilter" :items="RISK_OPTIONS" size="small" class="w-32" />
            <Select v-model="resultFilter" :items="RESULT_OPTIONS" size="small" class="w-28" />
            <template #actions>
              <Button variant="secondary" size="small" leading-icon="QiCircleDownload" @click="exportCsv">
                导出 CSV
              </Button>
            </template>
          </FilterBar>
        </template>

        <template #cell-time="{ row }">
          <div class="flex flex-col">
            <span class="font-mono text-caption-1-medium text-text-primary">{{ row.time }}</span>
            <span class="font-mono text-caption-1-regular text-text-tertiary">{{ row.id }}</span>
          </div>
        </template>

        <template #cell-operator="{ row }">
          <div class="flex flex-col">
            <span class="text-body-2-medium text-text-primary">{{ row.operator }}</span>
            <span class="text-caption-1-regular text-text-tertiary">{{ row.dept }}</span>
          </div>
        </template>

        <template #cell-module="{ row }">
          <Chip size="small" color="gray">{{ row.module }}</Chip>
        </template>

        <template #cell-action="{ row }">
          <div class="flex flex-col">
            <span class="text-body-2-medium text-text-primary">{{ row.action }}</span>
            <span class="truncate text-caption-1-regular text-text-secondary">{{ row.target }}</span>
          </div>
        </template>

        <template #cell-risk="{ row }">
          <Chip size="small" :color="row.risk === '高危' ? 'rose' : row.risk === '中' ? 'yellow' : 'gray'">
            {{ row.risk }}
          </Chip>
        </template>

        <template #cell-ip="{ row }">
          <span class="font-mono text-caption-1-regular text-text-secondary">{{ row.ip }}</span>
        </template>

        <template #cell-result="{ row }">
          <Chip size="small" :color="row.result === '成功' ? 'lime' : 'rose'">
            {{ row.result }}
          </Chip>
        </template>

        <template #cell-actions="{ row }">
          <Button variant="secondary" size="small" @click="openDiff(row as unknown as AuditLogRow)">
            变更 Diff
          </Button>
        </template>
      </RecordTable>
    </div>

    <!-- 变更前后 Diff 抽屉 -->
    <Drawer
      v-model:open="drawerOpen"
      :title="activeLog ? `${activeLog.action} · ${activeLog.id}` : '变更详情'"
      size="lg"
    >
      <div v-if="activeLog" class="flex flex-col gap-5">
        <Descriptions :items="logDescriptions" :columns="2" bordered />

        <div class="rounded-xl border border-border-button-default bg-background-inner-default px-4 py-3">
          <p class="text-caption-1-medium text-text-tertiary">目标对象</p>
          <p class="mt-0.5 text-body-2-medium text-text-primary">{{ activeLog.target }}</p>
        </div>

        <Divider align="start">字段变更对比（Diff）</Divider>

        <div class="flex items-center justify-between gap-3">
          <Segmented
            v-model="diffMode"
            :items="[
              { value: 'table', label: '结构化对比' },
              { value: 'json', label: '原始 JSON' },
            ]"
          />
          <Button variant="secondary" size="small" leading-icon="QiCopy" @click="copyJson">
            复制 JSON
          </Button>
        </div>

        <!-- 结构化 Diff 表格 -->
        <div v-if="diffMode === 'table'" class="overflow-hidden rounded-xl border border-border-button-default">
          <table class="w-full border-collapse text-left">
            <thead>
              <tr class="border-b border-separator-border bg-background-secondary-default">
                <th class="px-3.5 py-2 text-caption-1-medium font-normal text-text-tertiary">字段</th>
                <th class="px-3.5 py-2 text-caption-1-medium font-normal text-text-tertiary">变更前</th>
                <th class="px-3.5 py-2 text-caption-1-medium font-normal text-text-tertiary">变更后</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="item in activeLog.diffs"
                :key="item.field"
                class="border-b border-separator-border last:border-b-0"
              >
                <td class="px-3.5 py-2.5 align-top">
                  <div class="flex flex-col">
                    <span class="text-body-2-medium text-text-primary">{{ item.label }}</span>
                    <span class="font-mono text-caption-1-regular text-text-tertiary">{{ item.field }}</span>
                  </div>
                </td>
                <td class="px-3.5 py-2.5 align-top">
                  <span class="inline-block rounded-md bg-status-rose-background px-2 py-0.5 font-mono text-caption-1-regular text-status-rose-text">
                    {{ item.before }}
                  </span>
                </td>
                <td class="px-3.5 py-2.5 align-top">
                  <span class="inline-block rounded-md bg-status-lime-background px-2 py-0.5 font-mono text-caption-1-regular text-status-lime-text">
                    {{ item.after }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- 原始 JSON 视图 -->
        <pre
          v-else
          class="overflow-x-auto rounded-xl border border-border-button-default bg-background-inner-default p-4 font-mono text-caption-1-regular leading-relaxed text-text-primary"
        >{{ rawJson }}</pre>
      </div>

      <template #footer>
        <Button variant="secondary" @click="drawerOpen = false">关闭</Button>
      </template>
    </Drawer>
  </AppShell>
</template>
