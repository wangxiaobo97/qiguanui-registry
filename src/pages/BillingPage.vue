<script setup lang="ts">
import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import StatCard from "@/components/stat-card/StatCard.vue";
import Panel from "@/components/panel/Panel.vue";
import Button from "@/components/button/Button.vue";
import Segmented from "@/components/segmented/Segmented.vue";
import Progress from "@/components/progress/Progress.vue";
import Chip from "@/components/chip/Chip.vue";
import Table from "@/components/table/Table.vue";
import type { TableColumn } from "@/components/table/types";
import Modal from "@/components/modal/Modal.vue";
import Input from "@/components/input/Input.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { confirm } from "@/components/popconfirm/confirm";
import { toast } from "@/components/toast/store";
import { cx } from "@/lib/cx";

/**
 * 计费与订阅管理（Billing & Subscription）。
 * 串联 StatCard、Segmented（月付/年付切换）、Progress 用量配额、3 档方案对比、
 * 支付与开票管理 Modal、历史账单与电子发票台账。
 */
interface PlanTier {
  id: "starter" | "pro" | "enterprise";
  name: string;
  tagline: string;
  monthlyPrice: number;
  seats: string;
  events: string;
  aiQuota: string;
  recommended?: boolean;
  features: string[];
}

type InvoiceRow = Record<string, unknown> & {
  id: string;
  period: string;
  plan: string;
  amount: string;
  status: "已支付" | "待开票" | "处理中";
  paidAt: string;
};

const PLANS: PlanTier[] = [
  {
    id: "starter",
    name: "团队标准版",
    tagline: "适合初创风控与运营团队快速上线",
    monthlyPrice: 4800,
    seats: "20 席位",
    events: "50 万次 / 月",
    aiQuota: "1,000 万 Token / 月",
    features: ["核心风控规则引擎", "标准审计日志（90 天）", "飞书 / 钉钉告警推送", "工作日工单支持"],
  },
  {
    id: "pro",
    name: "企业专业版",
    tagline: "适合多业务线协同与 AI 智能研判",
    monthlyPrice: 12800,
    seats: "50 席位",
    events: "300 万次 / 月",
    aiQuota: "5,000 万 Token / 月",
    recommended: true,
    features: ["全部规则 + 灰度策略发布", "AI 问答与多智能体研判", "SSO 单点登录与 RBAC 矩阵", "180 天合规审计归档"],
  },
  {
    id: "enterprise",
    name: "旗舰私有化版",
    tagline: "金融级高可用部署与专属客户成功经理",
    monthlyPrice: 29800,
    seats: "不限席位",
    events: "无限事件吞吐",
    aiQuota: "专属模型集群配额",
    features: ["私有云 / 混合云独立部署", "金蝶 / 用友 ERP 深度对接", "等保三级与自定义脱敏策略", "7×24 SLA 99.99% 保障"],
  },
];

const INVOICES: InvoiceRow[] = [
  { id: "INV-2026-1201", period: "2026-12-01 ~ 2026-12-31", plan: "企业专业版（年付）", amount: "¥10,240", status: "已支付", paidAt: "2026-12-01 09:12" },
  { id: "INV-2026-1101", period: "2026-11-01 ~ 2026-11-30", plan: "企业专业版（年付）", amount: "¥10,240", status: "已支付", paidAt: "2026-11-01 09:08" },
  { id: "INV-2026-1001", period: "2026-10-01 ~ 2026-10-31", plan: "企业专业版（年付）", amount: "¥10,240", status: "已支付", paidAt: "2026-10-01 09:05" },
  { id: "INV-2026-0901", period: "2026-09-01 ~ 2026-09-30", plan: "团队标准版（月付）", amount: "¥4,800", status: "已支付", paidAt: "2026-09-01 10:15" },
  { id: "INV-2026-0801", period: "2026-08-01 ~ 2026-08-31", plan: "团队标准版（月付）", amount: "¥4,800", status: "已支付", paidAt: "2026-08-01 08:42" },
];

const cycle = ref<"monthly" | "yearly">("yearly");
const currentPlanId = ref<PlanTier["id"]>("pro");
const payModalOpen = ref(false);
const invoiceTitle = ref("企管科技集团有限公司");
const taxNo = ref("91310115MA1K48920X");
const payAccount = ref("招商银行上海张江支行 · 尾号 8842");

const currentPlan = computed(() => PLANS.find((p) => p.id === currentPlanId.value) ?? PLANS[1]);

function displayPrice(monthly: number) {
  const unit = cycle.value === "yearly" ? Math.round(monthly * 0.8) : monthly;
  return `¥${unit.toLocaleString()}`;
}

const currentMonthlyBill = computed(() => displayPrice(currentPlan.value.monthlyPrice));

const QUOTAS = [
  { label: "活跃成员席位", used: "42 / 50 席", percent: 84, hint: "剩余 8 个可分配席位" },
  { label: "本月风控事件吞吐", used: "184 万 / 300 万", percent: 61, hint: "预计月底触达 74%" },
  { label: "AI 推理 Token 额度", used: "3,420 万 / 5,000 万", percent: 68, hint: "下月 1 日 00:00 自动重置" },
];

const invoiceColumns: TableColumn[] = [
  { key: "id", label: "账单编号", width: "160px" },
  { key: "period", label: "计费周期" },
  { key: "plan", label: "订阅方案" },
  { key: "amount", label: "实付金额", align: "right", width: "120px" },
  { key: "status", label: "状态", width: "110px" },
  { key: "paidAt", label: "支付时间", width: "160px" },
  { key: "actions", label: "操作", align: "right", width: "120px" },
];

async function switchPlan(plan: PlanTier) {
  if (plan.id === currentPlanId.value) return;
  const ok = await confirm({
    title: `确认切换至「${plan.name}」？`,
    description: `新方案按${cycle.value === "yearly" ? "年付 8 折" : "月付"}计费（${displayPrice(plan.monthlyPrice)}/月），差额将按剩余天数自动折算。`,
    confirmText: "确认切换",
  });
  if (!ok) return;
  currentPlanId.value = plan.id;
  toast.success(`已切换至「${plan.name}」，配额已即时生效`);
}

function saveBillingProfile() {
  payModalOpen.value = false;
  toast.success("已更新企业支付方式与增值税开票信息");
}

function downloadInvoice(row: Record<string, unknown>) {
  toast.success(`已开始下载 ${String(row.id)} 电子增值税专票（PDF）`);
}
</script>

<template>
  <AppShell active="billing" title="计费与订阅" crumb="系统治理">
    <header class="flex flex-wrap items-end justify-between gap-3">
      <div class="flex flex-col gap-1">
        <h1 class="text-title-1-semibold text-text-primary">计费与订阅管理</h1>
        <p class="text-body-2-regular text-text-secondary">
          查看当前套餐配额、按需升降级方案，统一管理企业对公账户与历史增值税发票。
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-2.5">
        <Segmented
          v-model="cycle"
          :options="[
            { value: 'monthly', label: '按月付费' },
            { value: 'yearly', label: '按年付费 · 省 20%' },
          ]"
        />
        <Button variant="secondary" leading-icon="QiDownload" @click="toast.success('已导出 2026 年度对账单汇总')">
          导出对账单
        </Button>
      </div>
    </header>

    <!-- 4 项统一 StatCard -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="当前订阅方案"
        :value="currentPlan.name"
        :hint="cycle === 'yearly' ? '年付合约 · 2027-01-01 续期' : '月付合约 · 下月 1 日续期'"
        icon="QiMedal"
      />
      <StatCard
        label="本月预计账单"
        :value="currentMonthlyBill"
        delta="-20%"
        trend="down"
        hint="年付合约优惠"
        icon="QiTagVert"
      />
      <StatCard
        label="活跃席位占用"
        value="42 / 50 席"
        hint="使用率 84%"
        icon="QiCircleUser"
      />
      <StatCard
        label="AI Token 消耗"
        value="68.4%"
        delta="+6.2%"
        trend="up"
        hint="较上月同期"
        icon="QiSparkles"
      />
    </div>

    <!-- 配额进度 + 支付开票信息 -->
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <Panel title="当月资源配额与用量" description="实时统计席位、事件吞吐与 AI 推理额度" class="lg:col-span-7">
        <div class="flex flex-col gap-4">
          <div v-for="q in QUOTAS" :key="q.label" class="flex flex-col gap-1.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-body-2-medium text-text-primary">{{ q.label }}</span>
              <span class="text-body-2-semibold tabular-nums text-text-primary">{{ q.used }}</span>
            </div>
            <Progress :value="q.percent" />
            <span class="text-caption-1-regular text-text-tertiary">{{ q.hint }}</span>
          </div>
        </div>
      </Panel>

      <Panel title="支付方式与开票抬头" description="支持企业对公银行自动代扣与电子专票" class="lg:col-span-5">
        <template #extra>
          <Button size="small" variant="secondary" @click="payModalOpen = true">编辑信息</Button>
        </template>

        <div class="flex flex-col gap-3">
          <div class="flex items-start gap-3 rounded-xl border border-separator-border bg-background-muted/60 p-3.5">
            <span class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent-50 text-accent-600 dark:bg-accent-950/70 dark:text-accent-400">
              <QiIcon name="QiShield" cls="size-5" />
            </span>
            <div class="flex min-w-0 flex-1 flex-col gap-0.5">
              <div class="flex items-center gap-2">
                <span class="text-body-2-medium text-text-primary">企业对公账户代扣</span>
                <Chip variant="caption" color="lime">默认</Chip>
              </div>
              <span class="truncate text-caption-1-regular text-text-secondary">{{ payAccount }}</span>
            </div>
          </div>

          <dl class="flex flex-col gap-2 rounded-xl border border-separator-border p-3.5 text-body-2-regular">
            <div class="flex items-center justify-between gap-2">
              <dt class="text-text-tertiary">开票抬头</dt>
              <dd class="font-medium text-text-primary">{{ invoiceTitle }}</dd>
            </div>
            <div class="flex items-center justify-between gap-2">
              <dt class="text-text-tertiary">纳税人识别号</dt>
              <dd class="font-mono text-text-secondary">{{ taxNo }}</dd>
            </div>
            <div class="flex items-center justify-between gap-2">
              <dt class="text-text-tertiary">发票类型</dt>
              <dd class="text-text-secondary">数电增值税专用发票（自动推送邮箱）</dd>
            </div>
          </dl>
        </div>
      </Panel>
    </div>

    <!-- 3 档方案对比 -->
    <section class="flex flex-col gap-3">
      <div class="flex items-center justify-between gap-2">
        <h2 class="text-headline-semibold text-text-primary">订阅方案对比</h2>
        <span class="text-caption-1-regular text-text-tertiary">随时升降级，按剩余天数自动折算差额</span>
      </div>

      <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <article
          v-for="plan in PLANS"
          :key="plan.id"
          :class="
            cx(
              'flex flex-col justify-between gap-5 rounded-2xl border bg-background-primary-default p-5 transition-colors duration-150',
              currentPlanId === plan.id
                ? 'border-accent-500 ring-1 ring-accent-500/20'
                : 'border-border-card hover:border-border-button-hover',
            )
          "
        >
          <div class="flex flex-col gap-4">
            <div class="flex items-start justify-between gap-2">
              <div class="flex flex-col gap-1">
                <h3 class="text-headline-semibold text-text-primary">{{ plan.name }}</h3>
                <p class="text-caption-1-regular text-text-tertiary">{{ plan.tagline }}</p>
              </div>
              <Chip v-if="currentPlanId === plan.id" variant="caption" color="blue">当前方案</Chip>
              <Chip v-else-if="plan.recommended" variant="caption" color="lime">推荐</Chip>
            </div>

            <div class="flex items-baseline gap-1.5">
              <span class="text-title-1-semibold tabular-nums text-text-primary">{{ displayPrice(plan.monthlyPrice) }}</span>
              <span class="text-caption-1-regular text-text-tertiary">/ 月</span>
            </div>

            <div class="grid grid-cols-3 gap-2 rounded-xl bg-background-muted p-2.5 text-center">
              <div class="flex flex-col gap-0.5">
                <span class="text-caption-1-medium text-text-primary">{{ plan.seats }}</span>
                <span class="text-caption-1-regular text-text-tertiary">席位</span>
              </div>
              <div class="flex flex-col gap-0.5 border-x border-separator-border px-1">
                <span class="truncate text-caption-1-medium text-text-primary">{{ plan.events }}</span>
                <span class="text-caption-1-regular text-text-tertiary">事件量</span>
              </div>
              <div class="flex flex-col gap-0.5">
                <span class="truncate text-caption-1-medium text-text-primary">{{ plan.aiQuota }}</span>
                <span class="text-caption-1-regular text-text-tertiary">AI 配额</span>
              </div>
            </div>

            <ul class="flex flex-col gap-2">
              <li
                v-for="feat in plan.features"
                :key="feat"
                class="flex items-center gap-2 text-body-2-regular text-text-secondary"
              >
                <QiIcon name="QiCircleCheck" cls="size-4 shrink-0 text-accent-500" />
                <span>{{ feat }}</span>
              </li>
            </ul>
          </div>

          <Button
            :variant="currentPlanId === plan.id ? 'secondary' : 'primary'"
            :disabled="currentPlanId === plan.id"
            class="w-full"
            @click="switchPlan(plan)"
          >
            {{ currentPlanId === plan.id ? "当前使用中" : "切换至此方案" }}
          </Button>
        </article>
      </div>
    </section>

    <!-- 历史账单与发票台账 -->
    <Panel title="历史账单与电子发票" description="近 5 个计费周期扣款记录与数电发票下载" flush>
      <Table :columns="invoiceColumns" :rows="INVOICES" row-key="id" hoverable>
        <template #cell-id="{ row }">
          <span class="font-mono text-body-2-medium text-text-primary">{{ row.id }}</span>
        </template>
        <template #cell-amount="{ row }">
          <span class="text-body-2-semibold tabular-nums text-text-primary">{{ row.amount }}</span>
        </template>
        <template #cell-status="{ row }">
          <Chip variant="caption" color="lime">{{ row.status }}</Chip>
        </template>
        <template #cell-actions="{ row }">
          <Button size="small" variant="ghost" leading-icon="QiDownload" @click="downloadInvoice(row)">
            电子发票
          </Button>
        </template>
      </Table>
    </Panel>

    <!-- 支付与开票编辑弹窗 -->
    <Modal v-model:open="payModalOpen" title="编辑支付与开票信息">
      <div class="flex flex-col gap-4">
        <div class="flex flex-col gap-1.5">
          <label class="text-body-2-medium text-text-primary">企业开票抬头</label>
          <Input v-model="invoiceTitle" />
        </div>
        <div class="flex flex-col gap-1.5">
          <label class="text-body-2-medium text-text-primary">纳税人识别号</label>
          <Input v-model="taxNo" />
        </div>
        <div class="flex flex-col gap-1.5">
          <label class="text-body-2-medium text-text-primary">对公代扣账户</label>
          <Input v-model="payAccount" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <Button variant="ghost" @click="payModalOpen = false">取消</Button>
          <Button @click="saveBillingProfile">保存修改</Button>
        </div>
      </div>
    </Modal>
  </AppShell>
</template>
