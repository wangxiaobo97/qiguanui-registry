<script setup lang="ts">
import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import StatCard from "@/components/stat-card/StatCard.vue";
import SearchField from "@/components/search-field/SearchField.vue";
import Select from "@/components/select/Select.vue";
import Button from "@/components/button/Button.vue";
import Badge from "@/components/badge/Badge.vue";
import StatusDot from "@/components/badge/StatusDot.vue";
import Chip from "@/components/chip/Chip.vue";
import Avatar from "@/components/avatar/Avatar.vue";
import Progress from "@/components/progress/Progress.vue";
import Drawer from "@/components/drawer/Drawer.vue";
import Descriptions from "@/components/descriptions/Descriptions.vue";
import type { DescriptionItem } from "@/components/descriptions/types";
import Modal from "@/components/modal/Modal.vue";
import Input from "@/components/input/Input.vue";
import NumberField from "@/components/number-field/NumberField.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import { toast } from "@/components/toast/store";
import { CUSTOMERS, fmtMoney, OPPORTUNITIES } from "./_shared/data";

/**
 * 商机漏斗 / 看板页：
 * 按销售阶段分列展示商机，支持拖拽改阶段、按负责人与关键词筛选、
 * 实时汇总各阶段与加权预计金额，点击卡片滑出详情抽屉推进阶段。
 */
type StageKey = "需求" | "方案" | "报价" | "商务" | "签约";

type DealCard = {
  id: string;
  name: string;
  customer: string;
  amount: number;
  stage: StageKey;
  owner: string;
  updatedAt: string;
  winRate: number;
  next: string;
  tag: string;
};

const STAGE_META: Array<{
  key: StageKey;
  label: string;
  dot: "indigo" | "yellow" | "rose" | "green";
  defaultRate: number;
}> = [
  { key: "需求", label: "需求澄清", dot: "indigo", defaultRate: 30 },
  { key: "方案", label: "方案评审", dot: "indigo", defaultRate: 55 },
  { key: "报价", label: "商务报价", dot: "yellow", defaultRate: 70 },
  { key: "商务", label: "合同谈判", dot: "yellow", defaultRate: 85 },
  { key: "签约", label: "赢单签约", dot: "green", defaultRate: 100 },
];

const STAGE_INDEX = Object.fromEntries(STAGE_META.map((s, i) => [s.key, i])) as Record<StageKey, number>;

const deals = ref<DealCard[]>([
  ...OPPORTUNITIES.map((o) => ({
    ...o,
    stage: (STAGE_META.some((s) => s.key === o.stage) ? o.stage : "需求") as StageKey,
    tag: o.amount >= 900000 ? "战略大客" : "标准项目",
  })),
  {
    id: "OPP-2412-025",
    name: "反洗钱规则集年度续费",
    customer: "杭州禾木网络",
    amount: 520000,
    stage: "签约",
    owner: "陈嘉",
    updatedAt: "2026-12-08 15:10",
    winRate: 100,
    next: "已用印，待财务建账",
    tag: "年度续约",
  },
  {
    id: "OPP-2412-021",
    name: "多分支机构风控大屏",
    customer: "南京元启智能",
    amount: 380000,
    stage: "方案",
    owner: "周亦",
    updatedAt: "2026-12-06 14:20",
    winRate: 50,
    next: "12-11 POC 环境联调",
    tag: "新签试点",
  },
]);

const query = ref("");
const ownerFilter = ref("all");

const OWNER_OPTIONS = [
  { value: "all", label: "全部负责人" },
  { value: "王小雨", label: "王小雨" },
  { value: "李振东", label: "李振东" },
  { value: "周亦", label: "周亦" },
  { value: "陈嘉", label: "陈嘉" },
];

const CUSTOMER_OPTIONS = CUSTOMERS.map((c) => ({ value: c.name, label: c.name }));
const STAGE_OPTIONS = STAGE_META.map((s) => ({ value: s.key, label: s.label }));

const filteredDeals = computed(() => {
  const q = query.value.trim().toLowerCase();
  return deals.value.filter((d) => {
    if (ownerFilter.value !== "all" && d.owner !== ownerFilter.value) return false;
    if (!q) return true;
    return (
      d.name.toLowerCase().includes(q) ||
      d.customer.toLowerCase().includes(q) ||
      d.id.toLowerCase().includes(q)
    );
  });
});

const columns = computed(() =>
  STAGE_META.map((meta) => {
    const items = filteredDeals.value.filter((d) => d.stage === meta.key);
    const total = items.reduce((s, d) => s + d.amount, 0);
    return { ...meta, items, total };
  }),
);

const totalPipeline = computed(() => filteredDeals.value.reduce((s, d) => s + d.amount, 0));
const weightedPipeline = computed(() =>
  Math.round(filteredDeals.value.reduce((s, d) => s + (d.amount * d.winRate) / 100, 0)),
);
const activeCount = computed(() => filteredDeals.value.filter((d) => d.stage !== "签约").length);
const closingAmount = computed(() =>
  filteredDeals.value
    .filter((d) => d.stage === "报价" || d.stage === "商务")
    .reduce((s, d) => s + d.amount, 0),
);

/** 拖拽改阶段 */
const draggingId = ref<string | null>(null);
const dragOverStage = ref<StageKey | null>(null);

function onDragStart(id: string) {
  draggingId.value = id;
}

function onDragEnd() {
  draggingId.value = null;
  dragOverStage.value = null;
}

function onDrop(targetStage: StageKey) {
  if (!draggingId.value) return;
  moveDeal(draggingId.value, targetStage);
  draggingId.value = null;
  dragOverStage.value = null;
}

function moveDeal(id: string, targetStage: StageKey) {
  const deal = deals.value.find((d) => d.id === id);
  if (!deal || deal.stage === targetStage) return;
  const meta = STAGE_META.find((s) => s.key === targetStage)!;
  deal.stage = targetStage;
  deal.winRate = meta.defaultRate;
  deal.updatedAt = "刚刚";
  toast.success(`已移入「${meta.label}」`, { description: `${deal.name} · 赢率更新为 ${meta.defaultRate}%` });
}

/** 详情抽屉 */
const selectedId = ref<string | null>(null);
const drawerOpen = computed({
  get: () => selectedId.value !== null,
  set: (v: boolean) => {
    if (!v) selectedId.value = null;
  },
});

const selectedDeal = computed(() => deals.value.find((d) => d.id === selectedId.value) ?? null);

const detailItems = computed<DescriptionItem[]>(() => {
  const d = selectedDeal.value;
  if (!d) return [];
  return [
    { key: "id", label: "商机编号", value: d.id, copyable: true, mono: true },
    { key: "customer", label: "客户名称", value: d.customer },
    { key: "amount", label: "预计金额", value: fmtMoney(d.amount), mono: true },
    { key: "winRate", label: "当前赢率", value: `${d.winRate}%`, mono: true },
    { key: "owner", label: "负责人", value: d.owner },
    { key: "updatedAt", label: "最近更新", value: d.updatedAt, mono: true },
    { key: "next", label: "下一步计划", value: d.next, span: 2 },
  ];
});

function stepStage(delta: -1 | 1) {
  const d = selectedDeal.value;
  if (!d) return;
  const nextIdx = STAGE_INDEX[d.stage] + delta;
  if (nextIdx < 0 || nextIdx >= STAGE_META.length) return;
  moveDeal(d.id, STAGE_META[nextIdx].key);
}

/** 新建商机弹窗 */
const createOpen = ref(false);
const draftName = ref("");
const draftCustomer = ref(CUSTOMERS[0].name);
const draftOwner = ref("王小雨");
const draftStage = ref<StageKey>("需求");
const draftAmount = ref(450000);

function createDeal() {
  if (!draftName.value.trim()) {
    toast.error("请填写商机名称");
    return;
  }
  const meta = STAGE_META.find((s) => s.key === draftStage.value)!;
  const id = `OPP-2412-0${deals.value.length + 31}`;
  deals.value.unshift({
    id,
    name: draftName.value.trim(),
    customer: draftCustomer.value,
    amount: Math.max(0, Number(draftAmount.value) || 0),
    stage: draftStage.value,
    owner: draftOwner.value,
    updatedAt: "刚刚",
    winRate: meta.defaultRate,
    next: "待安排首次方案沟通",
    tag: Number(draftAmount.value) >= 900000 ? "战略大客" : "新签商机",
  });
  createOpen.value = false;
  draftName.value = "";
  toast.success("已新建商机", { description: `${id} 已加入「${meta.label}」列` });
}

function rateColor(rate: number): "lime" | "blue" | "yellow" | "neutral" {
  if (rate >= 80) return "lime";
  if (rate >= 55) return "blue";
  if (rate >= 35) return "yellow";
  return "neutral";
}

function ownerColor(name: string): "blue" | "lime" | "pink" | "neutral" {
  if (name === "王小雨") return "blue";
  if (name === "李振东") return "lime";
  if (name === "陈嘉") return "pink";
  return "neutral";
}

function go(href: string) {
  window.location.href = href;
}
</script>

<template>
  <AppShell active="pipeline" title="商机看板" crumb="客户与业财">
    <div class="flex flex-col gap-5">
      <!-- 页面标题头 -->
      <header class="flex flex-wrap items-end justify-between gap-3">
        <div class="flex flex-col gap-1">
          <h1 class="text-title-1-semibold text-text-primary">商机漏斗看板</h1>
          <p class="text-body-2-regular text-text-secondary">
            拖拽卡片跨阶段推进并实时重算加权营收，点击卡片查看详情或发起合同审批。
          </p>
        </div>
        <div class="flex items-center gap-2">
          <Button variant="secondary" leading-icon="QiFileText" @click="go('?view=tpl&t=order-form')">
            新建单据
          </Button>
          <Button variant="primary" leading-icon="QiAdd" @click="createOpen = true">
            新建商机
          </Button>
        </div>
      </header>

      <!-- 漏斗 KPI -->
      <section class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="漏斗总金额"
          :value="fmtMoney(totalPipeline)"
          delta="+14.2%"
          trend="up"
          hint="较上月同期"
          icon="QiChartColumn"
        />
        <StatCard
          label="加权预计营收"
          :value="fmtMoney(weightedPipeline)"
          hint="按各阶段赢率加权"
          icon="QiTagVert"
        />
        <StatCard
          label="报价与商务中"
          :value="fmtMoney(closingAmount)"
          delta="本月重点冲刺"
          trend="flat"
          icon="QiMedal"
        />
        <StatCard
          label="进行中商机"
          :value="`${activeCount} 个`"
          :hint="`含 ${filteredDeals.length - activeCount} 个已签约，共 ${filteredDeals.length} 条`"
          icon="QiCircleUser"
        />
      </section>

      <!-- 筛选栏 -->
      <section class="flex flex-wrap items-center gap-2.5">
        <SearchField
          v-model="query"
          size="small"
          shape="rounded"
          placeholder="搜索商机名、客户或编号"
          class="w-full sm:w-64"
        />
        <Select
          v-model="ownerFilter"
          size="small"
          :items="OWNER_OPTIONS"
          aria-label="筛选负责人"
          class="w-36"
        />
      </section>

      <!-- 五阶段看板 -->
      <section class="flex gap-3 overflow-x-auto pb-2">
        <div
          v-for="col in columns"
          :key="col.key"
          :class="
            cx(
              'flex min-w-[216px] flex-1 flex-col rounded-2xl border bg-background-secondary-default/55 transition-colors',
              dragOverStage === col.key
                ? 'border-accent-500 ring-2 ring-accent-500/20'
                : 'border-border-button-default',
            )
          "
          @dragover.prevent="dragOverStage = col.key"
          @dragleave="dragOverStage === col.key && (dragOverStage = null)"
          @drop="onDrop(col.key)"
        >
          <!-- 列头 -->
          <header class="flex items-center justify-between gap-2 border-b border-separator-border px-3.5 py-3">
            <div class="flex min-w-0 items-center gap-2">
              <StatusDot :color="col.dot" />
              <span class="truncate text-body-2-medium text-text-primary">{{ col.label }}</span>
              <Badge size="xs" color="neutral">{{ col.items.length }}</Badge>
            </div>
            <span class="shrink-0 text-caption-1-medium tabular-nums text-text-secondary">
              {{ fmtMoney(col.total) }}
            </span>
          </header>

          <!-- 卡片区 -->
          <div class="flex flex-1 flex-col gap-2.5 p-2.5">
            <article
              v-for="deal in col.items"
              :key="deal.id"
              draggable="true"
              :class="
                cx(
                  'group flex cursor-grab flex-col gap-2.5 rounded-xl border border-border-button-default bg-background-primary-default p-3.5 shadow-xs transition-colors hover:border-border-button-hover active:cursor-grabbing',
                  draggingId === deal.id && 'opacity-50',
                )
              "
              @dragstart="onDragStart(deal.id)"
              @dragend="onDragEnd"
              @click="selectedId = deal.id"
            >
              <div class="flex items-start justify-between gap-2">
                <p class="line-clamp-2 text-body-2-medium text-text-primary group-hover:text-accent-600">
                  {{ deal.name }}
                </p>
                <Chip size="xs" :color="rateColor(deal.winRate)" class="shrink-0 tabular-nums">
                  {{ deal.winRate }}%
                </Chip>
              </div>

              <p class="truncate text-caption-1-regular text-text-secondary">{{ deal.customer }}</p>

              <div class="flex items-baseline justify-between gap-2">
                <span class="text-body-semibold tabular-nums text-text-primary">{{ fmtMoney(deal.amount) }}</span>
                <span class="text-caption-2-regular text-text-tertiary">{{ deal.tag }}</span>
              </div>

              <Progress :value="deal.winRate" size="sm" />

              <div class="flex items-center justify-between gap-2 border-t border-separator-border pt-2.5">
                <div class="flex min-w-0 items-center gap-1.5">
                  <Avatar size="xs" :color="ownerColor(deal.owner)" :initials="deal.owner.slice(0, 1)" />
                  <span class="truncate text-caption-1-regular text-text-secondary">{{ deal.owner }}</span>
                </div>
                <span class="truncate text-caption-2-regular text-text-tertiary">{{ deal.next }}</span>
              </div>
            </article>

            <div
              v-if="col.items.length === 0"
              class="flex flex-1 items-center justify-center rounded-xl border border-dashed border-border-button-default px-4 py-8 text-caption-1-regular text-text-tertiary"
            >
              拖拽商机卡片到此处
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- 商机详情抽屉 -->
    <Drawer v-model:open="drawerOpen" :title="selectedDeal?.name ?? '商机详情'" placement="end" size="md">
      <div v-if="selectedDeal" class="flex flex-col gap-5">
        <div class="flex flex-wrap items-center gap-2">
          <Chip size="sm" :color="rateColor(selectedDeal.winRate)">
            {{ STAGE_META.find((s) => s.key === selectedDeal!.stage)?.label }}
          </Chip>
          <Chip size="sm" color="neutral">{{ selectedDeal.tag }}</Chip>
        </div>

        <Descriptions :items="detailItems" :columns="2" bordered />

        <div class="flex flex-col gap-2">
          <span class="text-caption-1-medium text-text-secondary">快速切换阶段</span>
          <div class="flex flex-wrap gap-1.5">
            <Button
              v-for="s in STAGE_META"
              :key="s.key"
              size="small"
              :variant="selectedDeal.stage === s.key ? 'primary' : 'secondary'"
              @click="moveDeal(selectedDeal.id, s.key)"
            >
              {{ s.label }}
            </Button>
          </div>
        </div>
      </div>

      <template #footer>
        <div v-if="selectedDeal" class="flex w-full items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <Button
              variant="secondary"
              size="small"
              :disabled="STAGE_INDEX[selectedDeal.stage] === 0"
              @click="stepStage(-1)"
            >
              退回
            </Button>
            <Button
              variant="primary"
              size="small"
              :disabled="STAGE_INDEX[selectedDeal.stage] === STAGE_META.length - 1"
              @click="stepStage(1)"
            >
              推进下一阶段
            </Button>
          </div>
          <Button
            variant="ghost"
            size="small"
            trailing-icon="QiArrowRight"
            @click="go(selectedDeal.stage === '签约' ? '?view=tpl&t=contract' : '?view=tpl&t=opportunity')"
          >
            {{ selectedDeal.stage === "签约" ? "发起合同审批" : "完整详情" }}
          </Button>
        </div>
      </template>
    </Drawer>

    <!-- 新建商机弹窗 -->
    <Modal v-model:open="createOpen" title="新建商机" description="提交后自动进入对应销售阶段列">
      <div class="flex flex-col gap-3.5">
        <Input v-model="draftName" label="商机名称" placeholder="例如：集团风控中台三期扩容" />
        <Select v-model="draftCustomer" label="关联客户" :items="CUSTOMER_OPTIONS" />
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Select v-model="draftStage" label="初始阶段" :items="STAGE_OPTIONS" />
          <Select v-model="draftOwner" label="负责人" :items="OWNER_OPTIONS.slice(1)" />
        </div>
        <NumberField v-model="draftAmount" label="预计金额（元）" :min="0" :step="10000" />
      </div>
      <template #footer>
        <Button variant="secondary" @click="createOpen = false">取消</Button>
        <Button variant="primary" @click="createDeal">创建商机</Button>
      </template>
    </Modal>
  </AppShell>
</template>
