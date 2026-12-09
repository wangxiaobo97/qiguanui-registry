<script setup lang="ts">
import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import DetailPage from "@/components/detail-page/DetailPage.vue";
import Panel from "@/components/panel/Panel.vue";
import Descriptions from "@/components/descriptions/Descriptions.vue";
import type { DescriptionItem } from "@/components/descriptions/types";
import Timeline from "@/components/timeline/Timeline.vue";
import type { TimelineItem } from "@/components/timeline/types";
import EditableTable from "@/components/editable-table/EditableTable.vue";
import type { EditableColumn } from "@/components/editable-table/types";
import Table from "@/components/table/Table.vue";
import type { TableColumn } from "@/components/table/types";
import Button from "@/components/button/Button.vue";
import Chip from "@/components/chip/Chip.vue";
import Modal from "@/components/modal/Modal.vue";
import Textarea from "@/components/textarea/Textarea.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { toast } from "@/components/toast/store";
import { fmtMoney } from "./_shared/data";

/**
 * 合同详情 + 审批页：
 * 串联 DetailPage、Descriptions、Timeline（横纵双态）、EditableTable、Table（合计行）与吸底审批条。
 */
const status = ref<"审批中" | "已通过" | "已驳回">("审批中");
const rejectOpen = ref(false);
const rejectReason = ref("");

const lineItems = ref<Record<string, unknown>[]>([
  { id: "L-1", item: "风控决策引擎企业版（年订阅）", tax: "6%", qty: 1, price: 680000 },
  { id: "L-2", item: "私有化集群部署与历史数据迁移", tax: "6%", qty: 1, price: 240000 },
  { id: "L-3", item: "合规规则定制开发（人天）", tax: "6%", qty: 40, price: 4500 },
  { id: "L-4", item: "7×24 驻场护航与年度巡检", tax: "6%", qty: 1, price: 180000 },
]);

const lineColumns: EditableColumn[] = [
  { key: "item", label: "合同标的 / 服务项", type: "text", placeholder: "输入项目名称" },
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
  { key: "qty", label: "数量", type: "number", width: "90px", align: "right" },
  { key: "price", label: "单价（元）", type: "number", width: "130px", align: "right" },
  {
    key: "subtotal",
    label: "小计",
    type: "readonly",
    width: "140px",
    align: "right",
    format: (row) => fmtMoney(Number(row.qty || 0) * Number(row.price || 0)),
  },
];

const contractTotal = computed(() =>
  lineItems.value.reduce((sum, row) => sum + Number(row.qty || 0) * Number(row.price || 0), 0),
);

const lineSummary = computed(() => ({
  item: "含税合计",
  subtotal: fmtMoney(contractTotal.value),
}));

const basicItems = computed<DescriptionItem[]>(() => [
  { key: "code", label: "合同编号", value: "HT-2026-1208-019", copyable: true, mono: true },
  { key: "customer", label: "签约客户", value: "中电鸿信信息科技有限公司" },
  { key: "status", label: "审批状态", value: status.value },
  { key: "taxNo", label: "纳税人识别号", value: "91320100MA1X88294K", copyable: true, mono: true },
  { key: "period", label: "合同有效期", value: "2027-01-01 至 2027-12-31", mono: true },
  { key: "owner", label: "签约负责人", value: "王小雨（华东大区）" },
  { key: "bank", label: "开户行及账号", value: "招商银行南京分行 · 1259 0884 1010 602", copyable: true, mono: true, span: 2 },
  { key: "payTerm", label: "账期条款", value: "验收分三期（30/50/20%）" },
]);

const approvalSteps = ref<TimelineItem[]>([
  { id: "s1", title: "发起合同审批", actor: "王小雨", time: "12-08 09:30", description: "提交年度框架协议与报价明细表。", status: "done" },
  { id: "s2", title: "销售总监审核", actor: "李振东", time: "12-08 11:15", description: "同意折扣方案（8.8 折），流转法务审核。", status: "done" },
  { id: "s3", title: "法务条款审核", actor: "陈嘉", time: "处理中", description: "正在复核数据合规与违约责任上限条款。", status: "active" },
  { id: "s4", title: "财务复核 & 用印", actor: "周亦", status: "pending" },
]);

const scheduleCols: TableColumn[] = [
  { key: "phase", label: "回款期次", width: "120px" },
  { key: "ratio", label: "比例", width: "80px", align: "right" },
  { key: "dueDate", label: "计划回款日", width: "130px" },
  { key: "amount", label: "计划金额", align: "right" },
  { key: "state", label: "状态", width: "110px" },
];

const scheduleRows = computed(() => [
  { id: "p1", phase: "首付款（签约后）", ratio: "30%", dueDate: "2027-01-10", amount: Math.round(contractTotal.value * 0.3), state: "待开票" },
  { id: "p2", phase: "中期款（初验通过）", ratio: "50%", dueDate: "2027-06-30", amount: Math.round(contractTotal.value * 0.5), state: "未到期" },
  { id: "p3", phase: "尾款（终验满一年）", ratio: "20%", dueDate: "2027-12-20", amount: contractTotal.value - Math.round(contractTotal.value * 0.3) - Math.round(contractTotal.value * 0.5), state: "未到期" },
]);

const scheduleSummary = computed(() => ({
  phase: "合计",
  ratio: "100%",
  amount: fmtMoney(contractTotal.value),
}));

const badges = computed(() => [
  {
    label: status.value,
    color: (status.value === "已通过" ? "lime" : status.value === "已驳回" ? "rose" : "yellow") as "lime" | "rose" | "yellow",
  },
  { label: "年度框架协议", color: "blue" as const },
]);

const stats = computed(() => [
  { label: "合同含税总额", value: fmtMoney(contractTotal.value), icon: "QiTagVert" },
  { label: "首期应收（30%）", value: fmtMoney(Math.round(contractTotal.value * 0.3)), icon: "QiChartColumn" },
  { label: "明细项数", value: `${lineItems.value.length} 项`, icon: "QiFileText" },
  { label: "当前审批节点", value: status.value === "已通过" ? "已完成用印" : status.value === "已驳回" ? "已退回修改" : "法务条款审核", icon: "QiClock" },
]);

function approve() {
  status.value = "已通过";
  approvalSteps.value = approvalSteps.value.map((step) => ({
    ...step,
    status: "done",
    time: step.time === "处理中" || !step.time ? "刚刚" : step.time,
  }));
  toast.success("审批已通过", { description: "合同 HT-2026-1208-019 已流转至电子用印并生成应收计划。" });
}

function submitReject() {
  const reason = rejectReason.value.trim() || "请补充违约责任上限条款后重新提交。";
  status.value = "已驳回";
  approvalSteps.value = approvalSteps.value.map((step) =>
    step.id === "s3" ? { ...step, status: "error", time: "刚刚", description: `已驳回：${reason}` } : step,
  );
  rejectReason.value = "";
  rejectOpen.value = false;
  toast.error("合同已驳回", { description: reason });
}

function downloadPdf() {
  toast.info("正在生成合同 PDF", { description: "HT-2026-1208-019_中电鸿信_年度框架协议.pdf 已开始下载。" });
}
</script>

<template>
  <AppShell active="contract" title="合同详情与审批">
    <DetailPage
      title="中电鸿信 · 风控中台二期年度框架协议"
      subtitle="HT-2026-1208-019 · 关联商机 OPP-2412-018 · 更新于 12-08 11:15"
      avatar-text="合"
      :badges="badges"
      :stats="stats"
      back-href="?view=tpl&t=opportunity"
      back-label="返回商机详情"
    >
      <template #actions>
        <Button variant="secondary" leading-icon="QiCircleDownload" @click="downloadPdf">下载合同 PDF</Button>
        <Button v-if="status === '审批中'" variant="danger" @click="rejectOpen = true">驳回</Button>
        <Button v-if="status === '审批中'" leading-icon="QiCharCheck" @click="approve">通过审批</Button>
      </template>

      <Panel title="审批进度" description="当前所处节点与流转状态">
        <Timeline :items="approvalSteps" mode="horizontal" />
      </Panel>

      <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div class="flex flex-col gap-5 lg:col-span-2">
          <Panel title="合同基本信息" description="签约主体、开票税号与账期条款" flush>
            <Descriptions :items="basicItems" :columns="3" bordered flush>
              <template #value-status>
                <Chip :color="status === '已通过' ? 'lime' : status === '已驳回' ? 'rose' : 'yellow'" variant="caption">
                  {{ status }}
                </Chip>
              </template>
            </Descriptions>
          </Panel>

          <Panel title="合同标的明细" description="支持审批前调整数量或单价，总金额与回款计划实时联动" flush>
            <EditableTable
              v-model="lineItems"
              :columns="lineColumns"
              :summary="lineSummary"
              :disabled="status !== '审批中'"
              flush
              add-label="新增标的项"
            />
          </Panel>

          <Panel title="分期回款计划" description="按合同总额自动拆分三期应收" flush>
            <div class="[&_.bui-table_thead_th]:border-t-0">
              <Table
                :columns="scheduleCols"
                :rows="scheduleRows"
                :summary="scheduleSummary"
                :customizable="false"
                :resizable="false"
                row-key="id"
              >
                <template #cell-amount="{ row }">
                  <span class="tabular-nums">{{ fmtMoney(Number(row.amount)) }}</span>
                </template>
                <template #cell-state="{ row }">
                  <Chip :color="row.state === '待开票' ? 'blue' : 'neutral'" variant="caption">{{ row.state }}</Chip>
                </template>
              </Table>
            </div>
          </Panel>
        </div>

        <div class="flex flex-col gap-5">
          <Panel title="审批流转记录" description="按时间顺序完整追溯">
            <Timeline :items="approvalSteps" />
          </Panel>

          <Panel title="合同附件" description="共 2 份文件" flush>
            <ul class="flex flex-col">
              <li class="flex items-center justify-between gap-2 border-b border-separator-border px-4 py-3">
                <div class="flex min-w-0 items-center gap-2.5">
                  <QiIcon name="QiFileText" cls="size-4 shrink-0 text-accent-600" />
                  <div class="flex min-w-0 flex-col">
                    <span class="truncate text-body-2-medium text-text-primary">年度框架协议_终稿.pdf</span>
                    <span class="text-caption-1-regular text-text-tertiary">2.4 MB · 12-08 上传</span>
                  </div>
                </div>
                <Button size="xs" variant="secondary" @click="downloadPdf">预览</Button>
              </li>
              <li class="flex items-center justify-between gap-2 px-4 py-3">
                <div class="flex min-w-0 items-center gap-2.5">
                  <QiIcon name="QiFileExcel" cls="size-4 shrink-0 text-status-lime-text" />
                  <div class="flex min-w-0 flex-col">
                    <span class="truncate text-body-2-medium text-text-primary">报价与人天明细表.xlsx</span>
                    <span class="text-caption-1-regular text-text-tertiary">186 KB · 12-08 上传</span>
                  </div>
                </div>
                <Button size="xs" variant="secondary" @click="downloadPdf">下载</Button>
              </li>
            </ul>
          </Panel>
        </div>
      </div>
    </DetailPage>

    <Modal v-model:open="rejectOpen" title="驳回合同审批" size="sm">
      <div class="flex flex-col gap-3">
        <Textarea
          v-model="rejectReason"
          label="驳回原因"
          placeholder="请写明需要修改的条款或金额依据，退回后将通知发起人王小雨。"
          :rows="4"
        />
      </div>
      <template #footer>
        <Button variant="secondary" @click="rejectOpen = false">取消</Button>
        <Button variant="danger" @click="submitReject">确认驳回</Button>
      </template>
    </Modal>
  </AppShell>
</template>
