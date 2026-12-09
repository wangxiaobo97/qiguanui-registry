<script setup lang="ts">
import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import Panel from "@/components/panel/Panel.vue";
import EditableTable from "@/components/editable-table/EditableTable.vue";
import type { EditableColumn } from "@/components/editable-table/types";
import Input from "@/components/input/Input.vue";
import Select from "@/components/select/Select.vue";
import DatePicker from "@/components/date-picker/DatePicker.vue";
import RadioGroup from "@/components/radio/RadioGroup.vue";
import Radio from "@/components/radio/Radio.vue";
import Textarea from "@/components/textarea/Textarea.vue";
import Switch from "@/components/switch/Switch.vue";
import Button from "@/components/button/Button.vue";
import Chip from "@/components/chip/Chip.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import { toast } from "@/components/toast/store";
import { CUSTOMERS, fmtMoney } from "./_shared/data";

/**
 * 新建单据（主子表表单页）：
 * 典型 B 端销售订单 / 采购报价单创建流：
 *   左侧 = 主表基本信息 + 可编辑子表明细（flush 贴边，无嵌套双框）+ 开票与回款约定；
 *   右侧 = 常驻金额实时汇总 + 提交前校验清单；
 *   底部 = 吸底操作条（草稿 / 重置 / 提交审批）。
 */
const orderCode = ref("SO-2026-1209-008");
const orderType = ref("sales");
const customer = ref(CUSTOMERS[0].name);
const owner = ref("王小雨");
const deliveryDate = ref("2027-01-15");
const oppCode = ref("OPP-2412-018");
const taxMode = ref("inclusive");

const invoiceType = ref("vat6");
const payTerm = ref("30-50-20");
const remark = ref("含私有化部署验收文档与 1 年期 7×24 技术支持服务。");
const autoLedger = ref(true);
const notifyFinance = ref(true);

const ORDER_TYPES = [
  { value: "sales", label: "标准销售订单" },
  { value: "framework", label: "年度框架协议订单" },
  { value: "addon", label: "增购 / 扩容补充单" },
];

const CUSTOMER_OPTIONS = CUSTOMERS.map((c) => ({ value: c.name, label: c.name }));

const OWNER_OPTIONS = [
  { value: "王小雨", label: "王小雨（华东大区）" },
  { value: "李振东", label: "李振东（华东大区）" },
  { value: "陈嘉", label: "陈嘉（华南大区）" },
  { value: "周亦", label: "周亦（华北大区）" },
];

const INVOICE_OPTIONS = [
  { value: "vat6", label: "增值税专用发票（6% 现代服务）" },
  { value: "vat13", label: "增值税专用发票（13% 软硬件）" },
  { value: "plain", label: "增值税普通发票（免税 / 0%）" },
];

const PAY_TERM_OPTIONS = [
  { value: "30-50-20", label: "分三期验收回款（30% / 50% / 20%）" },
  { value: "100", label: "签约后 15 个工作日全款" },
  { value: "net30", label: "验收后月结 30 天" },
];

function initialLines(): Record<string, unknown>[] {
  return [
    { id: "R-1", name: "风控决策引擎企业版（年订阅）", unit: "套/年", qty: 1, price: 680000, discount: 90 },
    { id: "R-2", name: "私有化集群部署与迁移实施", unit: "项", qty: 1, price: 240000, discount: 100 },
    { id: "R-3", name: "合规规则定制开发", unit: "人天", qty: 30, price: 4500, discount: 95 },
  ];
}

const lineItems = ref<Record<string, unknown>[]>(initialLines());

const lineColumns: EditableColumn[] = [
  { key: "name", label: "产品 / 服务名称", type: "text", placeholder: "输入物料或服务项名称" },
  {
    key: "unit",
    label: "单位",
    type: "select",
    width: "96px",
    options: [
      { value: "套/年", label: "套/年" },
      { value: "项", label: "项" },
      { value: "人天", label: "人天" },
      { value: "节点", label: "节点" },
    ],
  },
  { key: "qty", label: "数量", type: "number", width: "86px", align: "right" },
  { key: "price", label: "单价（元）", type: "number", width: "124px", align: "right" },
  { key: "discount", label: "折扣(%)", type: "number", width: "90px", align: "right" },
  {
    key: "subtotal",
    label: "小计",
    type: "readonly",
    width: "136px",
    align: "right",
    format: (row) => fmtMoney(rowAmount(row)),
  },
];

function rowAmount(row: Record<string, unknown>) {
  const qty = Math.max(0, Number(row.qty) || 0);
  const price = Math.max(0, Number(row.price) || 0);
  const disc = Math.min(100, Math.max(0, Number(row.discount ?? 100)));
  return Math.round(qty * price * (disc / 100));
}

const grossTotal = computed(() =>
  lineItems.value.reduce((s, r) => s + Math.max(0, Number(r.qty) || 0) * Math.max(0, Number(r.price) || 0), 0),
);

const netTotal = computed(() => lineItems.value.reduce((s, r) => s + rowAmount(r), 0));
const discountSaving = computed(() => Math.max(0, grossTotal.value - netTotal.value));

const taxRate = computed(() => {
  if (invoiceType.value === "vat6") return 0.06;
  if (invoiceType.value === "vat13") return 0.13;
  return 0;
});

const taxAmount = computed(() => {
  if (taxRate.value === 0) return 0;
  if (taxMode.value === "inclusive") {
    return Math.round((netTotal.value / (1 + taxRate.value)) * taxRate.value);
  }
  return Math.round(netTotal.value * taxRate.value);
});

const payableTotal = computed(() =>
  taxMode.value === "inclusive" ? netTotal.value : netTotal.value + taxAmount.value,
);

const totalQty = computed(() =>
  lineItems.value.reduce((s, r) => s + Math.max(0, Number(r.qty) || 0), 0),
);

const lineSummary = computed(() => ({
  name: `共 ${lineItems.value.length} 项明细`,
  qty: String(totalQty.value),
  subtotal: fmtMoney(netTotal.value),
}));

const checks = computed(() => [
  { label: "已选择签约客户", done: customer.value.trim().length > 0 },
  { label: "已填写预计交付日期", done: deliveryDate.value.trim().length > 0 },
  {
    label: "至少一条有效产品明细",
    done: lineItems.value.some((r) => String(r.name ?? "").trim().length > 0 && rowAmount(r) > 0),
  },
  { label: "单据应付总额大于 0", done: payableTotal.value > 0 },
]);

const ready = computed(() => checks.value.every((c) => c.done));

function saveDraft() {
  toast.info("已保存草稿", { description: `${orderCode.value} · 应付总额 ${fmtMoney(payableTotal.value)}` });
}

function resetForm() {
  lineItems.value = initialLines();
  remark.value = "含私有化部署验收文档与 1 年期 7×24 技术支持服务。";
  toast.info("已恢复初始明细");
}

function go(href: string) {
  window.location.href = href;
}

function submitOrder() {
  if (!ready.value) {
    toast.error("表单校验未通过", { description: "请先完成右侧校验清单中的必填项。" });
    return;
  }
  toast.success("单据已提交审批", {
    description: `${orderCode.value}（${fmtMoney(payableTotal.value)}）已流转至销售总监与财务复核。`,
  });
}
</script>

<template>
  <AppShell active="order-form" title="新建销售单据" crumb="客户与业财">
    <div class="flex flex-col gap-5 pb-20">
      <!-- 顶部单号与状态提示 -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2.5">
          <h1 class="text-title-2-semibold text-text-primary">新建销售单据</h1>
          <Chip size="sm" color="blue" class="font-mono">{{ orderCode }}</Chip>
          <Chip size="sm" color="neutral">草稿</Chip>
        </div>
        <div class="flex items-center gap-2">
          <Button variant="secondary" size="small" leading-icon="QiArrowLeft" @click="go('?view=tpl&t=pipeline')">
            返回商机看板
          </Button>
          <Button variant="secondary" size="small" leading-icon="QiFileText" @click="go('?view=tpl&t=contract')">
            查看合同模板
          </Button>
        </div>
      </div>

      <!-- 主内容两栏：左表单、右常驻汇总 -->
      <div class="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <!-- 左栏：三段主子表 -->
        <div class="flex min-w-0 flex-col gap-5">
          <!-- 1. 单据主表信息 -->
          <Panel title="单据基本信息" description="明确签约主体、关联商机与计税口径">
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select v-model="orderType" label="单据类型" :items="ORDER_TYPES" />
              <Select v-model="customer" label="签约客户" :items="CUSTOMER_OPTIONS" />
              <Select v-model="owner" label="业务负责人" :items="OWNER_OPTIONS" />
              <DatePicker v-model="deliveryDate" label="预计交付日期" placeholder="选择交付日期" />
              <Input v-model="oppCode" label="关联商机编号" placeholder="例如 OPP-2412-018" />
              <div class="flex flex-col gap-1.5">
                <span class="text-body-2-medium text-text-primary">计税方式</span>
                <RadioGroup v-model="taxMode" orientation="horizontal" class="pt-1.5">
                  <Radio value="inclusive" label="含税价" />
                  <Radio value="exclusive" label="不含税价（外加税）" />
                </RadioGroup>
              </div>
            </div>
          </Panel>

          <!-- 2. 可编辑子表明细（flush 贴边，无嵌套双框） -->
          <Panel
            flush
            title="产品与服务明细"
            description="支持行内调整数量、单价与折扣，小计与右侧金额实时联动"
          >
            <EditableTable
              v-model="lineItems"
              flush
              :columns="lineColumns"
              :summary="lineSummary"
              :default-row="() => ({ name: '', unit: '项', qty: 1, price: 0, discount: 100 })"
              add-label="新增明细行"
            />
          </Panel>

          <!-- 3. 开票与回款约定 -->
          <Panel title="开票与回款约定" description="审核通过后将按此规则自动同步至财务收付款台账">
            <div class="flex flex-col gap-4">
              <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select v-model="invoiceType" label="发票类型" :items="INVOICE_OPTIONS" />
                <Select v-model="payTerm" label="结算账期" :items="PAY_TERM_OPTIONS" />
              </div>
              <Textarea
                v-model="remark"
                label="补充条款与交付说明"
                placeholder="填写验收标准、违约说明或特殊开票要求…"
                :rows="3"
              />
              <div class="flex flex-col gap-3 border-t border-separator-border pt-4">
                <div class="flex items-center justify-between gap-4">
                  <div class="flex flex-col">
                    <span class="text-body-2-medium text-text-primary">自动生成应收台账计划</span>
                    <span class="text-caption-1-regular text-text-tertiary">
                      审批通过后按结算账期拆分期次写入财务对账表
                    </span>
                  </div>
                  <Switch v-model="autoLedger" aria-label="自动生成应收台账计划" />
                </div>
                <div class="flex items-center justify-between gap-4">
                  <div class="flex flex-col">
                    <span class="text-body-2-medium text-text-primary">提交后通知财务复核</span>
                    <span class="text-caption-1-regular text-text-tertiary">
                      通过站内通知与企微/飞书推送审批卡片给财务负责人
                    </span>
                  </div>
                  <Switch v-model="notifyFinance" aria-label="提交后通知财务复核" />
                </div>
              </div>
            </div>
          </Panel>
        </div>

        <!-- 右栏：常驻汇总与校验 -->
        <aside class="flex flex-col gap-4 xl:sticky xl:top-20">
          <Panel title="金额汇总" description="随明细与税率实时重算">
            <dl class="flex flex-col gap-2.5 text-body-2-regular">
              <div class="flex items-center justify-between gap-2">
                <dt class="text-text-secondary">折前原价合计</dt>
                <dd class="tabular-nums text-text-primary">{{ fmtMoney(grossTotal) }}</dd>
              </div>
              <div class="flex items-center justify-between gap-2">
                <dt class="text-text-secondary">商业折扣减免</dt>
                <dd class="tabular-nums text-status-lime-text">-{{ fmtMoney(discountSaving) }}</dd>
              </div>
              <div class="flex items-center justify-between gap-2">
                <dt class="text-text-secondary">
                  {{ taxMode === "inclusive" ? `内含税额（${Math.round(taxRate * 100)}%）` : `应加税额（${Math.round(taxRate * 100)}%）` }}
                </dt>
                <dd class="tabular-nums text-text-primary">{{ fmtMoney(taxAmount) }}</dd>
              </div>
              <div class="flex items-baseline justify-between gap-2 border-t border-separator-border pt-3">
                <dt class="text-body-2-medium text-text-primary">含税应付总额</dt>
                <dd class="text-title-2-semibold tabular-nums text-accent-600">{{ fmtMoney(payableTotal) }}</dd>
              </div>
            </dl>
          </Panel>

          <Panel title="提交前校验">
            <ul class="flex flex-col gap-2.5">
              <li v-for="c in checks" :key="c.label" class="flex items-center gap-2 text-body-2-regular">
                <QiIcon
                  :name="c.done ? 'QiCircleCheck' : 'QiInformation'"
                  :cls="cx('size-4 shrink-0', c.done ? 'text-status-lime-text' : 'text-text-tertiary')"
                />
                <span :class="c.done ? 'text-text-primary' : 'text-text-tertiary'">{{ c.label }}</span>
              </li>
            </ul>
          </Panel>
        </aside>
      </div>
    </div>

    <!-- 吸底操作条 -->
    <div
      class="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-button-default bg-background-primary-default/95 px-4 py-3 shadow-sm backdrop-blur"
    >
      <div class="flex items-center gap-3">
        <Chip size="sm" :color="ready ? 'lime' : 'yellow'">
          {{ ready ? "校验已通过" : "尚有必填项" }}
        </Chip>
        <span class="text-body-2-regular text-text-secondary">
          含税总额
          <strong class="ms-1 text-body-semibold tabular-nums text-text-primary">{{ fmtMoney(payableTotal) }}</strong>
        </span>
      </div>
      <div class="flex items-center gap-2">
        <Button variant="ghost" size="small" @click="resetForm">重置明细</Button>
        <Button variant="secondary" size="small" @click="saveDraft">存为草稿</Button>
        <Button variant="primary" size="small" leading-icon="QiCircleCheck" @click="submitOrder">提交审批</Button>
      </div>
    </div>
  </AppShell>
</template>
