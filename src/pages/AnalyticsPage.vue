<script setup lang="ts">
import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import Panel from "@/components/panel/Panel.vue";
import ChartArea from "./_shared/ChartArea.vue";
import ChartBars from "./_shared/ChartBars.vue";
import ChartDonut from "./_shared/ChartDonut.vue";
import Segmented from "@/components/segmented/Segmented.vue";
import Table from "@/components/table/Table.vue";
import type { TableColumn } from "@/components/table/types";
import Button from "@/components/button/Button.vue";
import Chip from "@/components/chip/Chip.vue";
import { toast } from "@/components/toast/store";
import { onSpaLinkClick } from "@/lib/router";
import { RULES, TREND_EVENTS, TREND_WEEKS } from "./_shared/data";

/**
 * 分析页：多图组合。
 *
 * 看板回答「现在怎么样」，分析页回答「为什么」。所以这里每一块都带比较口径
 * （本期 / 上期），单看一条曲线说不出结论。
 */
const range = ref("30d");
const RANGES = [
  { value: "30d", label: "近 30 天" },
  { value: "90d", label: "近 90 天" },
  { value: "ytd", label: "本年度" },
];

const series = computed(() => (range.value === "90d" ? [...TREND_EVENTS, ...TREND_EVENTS] : TREND_EVENTS));

const FUNNEL = [
  { label: "请求总量", value: 1284200, note: "100%" },
  { label: "命中规则", value: 47523, note: "3.7%" },
  { label: "触发拦截", value: 12607, note: "0.98%" },
  { label: "人工复核", value: 2418, note: "0.19%" },
  { label: "确认风险", value: 1284, note: "0.10%" },
];

const bars = [
  { label: "登录", value: 3.9 },
  { label: "注册", value: 2.6 },
  { label: "提现", value: 1.8 },
  { label: "交易", value: 1.1 },
  { label: "营销", value: 0.6 },
];

const RULE_SEGMENTS = [
  { label: "账号安全", value: 1796, color: "var(--color-accent-500)" },
  { label: "团伙识别", value: 599, color: "var(--color-status-purple-text)" },
  { label: "资金风险", value: 326, color: "var(--color-status-yellow-text)" },
  { label: "交易风险", value: 234, color: "var(--color-status-lime-text)" },
];

const topRules = RULES.slice(0, 4).map((rule, index) => ({
  id: rule.id,
  name: rule.name,
  scene: rule.scene,
  hit: rule.hit,
  share: [52.4, 13.3, 9.1, 7.8][index] ?? 5,
  trend: index < 2 ? "up" : "flat",
}));

const columns: TableColumn[] = [
  { key: "name", label: "规则" },
  { key: "scene", label: "场景", width: "120px" },
  { key: "hit", label: "命中", align: "right", width: "100px" },
  { key: "share", label: "占总量", align: "right", width: "110px" },
  { key: "trend", label: "趋势", width: "90px" },
];

const COMPARE = computed(() => {
  if (range.value === "90d") {
    return [
      { label: "请求总量", now: "3,842,600", prev: "3,410,120", delta: "+12.7%", good: true },
      { label: "规则命中率", now: "3.85%", prev: "3.42%", delta: "+0.43pp", good: true },
      { label: "拦截量", now: "38,240", prev: "41,190", delta: "-7.2%", good: true },
      { label: "误报率", now: "0.40%", prev: "0.55%", delta: "-0.15pp", good: true },
      { label: "平均处置时长", now: "2.2h", prev: "3.3h", delta: "-33.3%", good: true },
    ];
  }
  if (range.value === "ytd") {
    return [
      { label: "请求总量", now: "14,920,400", prev: "11,205,800", delta: "+33.1%", good: true },
      { label: "规则命中率", now: "3.62%", prev: "3.15%", delta: "+0.47pp", good: true },
      { label: "拦截量", now: "142,810", prev: "156,420", delta: "-8.7%", good: true },
      { label: "误报率", now: "0.44%", prev: "0.61%", delta: "-0.17pp", good: true },
      { label: "平均处置时长", now: "2.5h", prev: "3.6h", delta: "-30.6%", good: true },
    ];
  }
  return [
    { label: "请求总量", now: "1,284,200", prev: "1,192,840", delta: "+7.7%", good: true },
    { label: "规则命中率", now: "3.70%", prev: "3.30%", delta: "+0.40pp", good: true },
    { label: "拦截量", now: "12,607", prev: "13,924", delta: "-9.5%", good: true },
    { label: "误报率", now: "0.42%", prev: "0.53%", delta: "-0.11pp", good: true },
    { label: "平均处置时长", now: "2.4h", prev: "3.1h", delta: "-22.6%", good: true },
  ];
});

function exportAnalytics() {
  const lines = [
    "指标,本期,上期,变化",
    ...COMPARE.value.map((r) => `${r.label},"${r.now}","${r.prev}",${r.delta}`),
  ];
  const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `analytics-${range.value}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  toast.success(`已导出「${RANGES.find((r) => r.value === range.value)?.label}」分析数据（CSV）`);
}
</script>

<template>
  <AppShell active="analytics" title="分析">
    <header class="flex flex-wrap items-end justify-between gap-3">
      <div class="flex flex-col gap-1">
        <h1 class="text-title-1-semibold text-text-primary">分析</h1>
        <p class="text-body-2-regular text-text-secondary">口径：自然日 · 时区 UTC+8 · 去重后的请求与事件</p>
      </div>
      <div class="flex items-center gap-2">
        <Segmented v-model="range" :items="RANGES" />
        <Button variant="secondary" leading-icon="QiCircleDownload" @click="exportAnalytics">导出数据</Button>
      </div>
    </header>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <Panel title="请求与命中趋势" description="命中量已做 7 日平滑" class="lg:col-span-2">
        <ChartArea :values="series" :labels="TREND_WEEKS" :height="200" />
        <div class="mt-4 grid grid-cols-2 gap-4 border-t border-separator-border pt-4 sm:grid-cols-4">
          <div v-for="item in [
            { label: '请求总量', value: '128.4万' },
            { label: '命中量', value: '4.75万' },
            { label: '拦截量', value: '1.26万' },
            { label: '确认风险', value: '1,284' },
          ]" :key="item.label" class="flex flex-col gap-0.5">
            <span class="text-caption-1-regular text-text-tertiary">{{ item.label }}</span>
            <span class="text-body-medium text-text-primary tabular-nums">{{ item.value }}</span>
          </div>
        </div>
      </Panel>

      <Panel title="各场景命中率" description="命中 / 请求，百分比">
        <ChartBars :items="bars" :height="180" :highlight="1" />
        <p class="mt-3 text-caption-1-regular text-text-tertiary">登录环节命中率最高，为全站均值的 1.1 倍。</p>
      </Panel>
    </div>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <Panel title="风险漏斗" description="从请求到确认风险">
        <ol class="flex flex-col gap-2.5">
          <li v-for="(stage, index) in FUNNEL" :key="stage.label" class="flex flex-col gap-1">
            <div class="flex items-baseline justify-between gap-2">
              <span class="text-body-2-regular text-text-primary">{{ stage.label }}</span>
              <span class="flex items-baseline gap-2">
                <span class="text-body-2-medium text-text-primary tabular-nums">{{ stage.value.toLocaleString("en-US") }}</span>
                <span class="w-12 text-right text-caption-1-regular text-text-tertiary tabular-nums">{{ stage.note }}</span>
              </span>
            </div>
            <span class="h-6 overflow-hidden rounded-md bg-background-tertiary-default">
              <span
                class="block h-full rounded-md"
                :class="index === 0 ? 'bg-accent-200' : index === FUNNEL.length - 1 ? 'bg-accent-600' : 'bg-accent-400'"
                :style="{ width: `${Math.max((stage.value / FUNNEL[0].value) * 100, 1.2)}%` }"
              />
            </span>
          </li>
        </ol>
      </Panel>

      <Panel title="命中规则构成" description="近 30 天">
        <ChartDonut :segments="RULE_SEGMENTS" :size="140" center-value="2,955" center-label="次命中" />
        <p class="mt-4 border-t border-separator-border pt-3 text-caption-1-regular text-text-tertiary">
          账号安全类规则贡献了 61% 的命中量，主要来自 R-1042 一个规则。
        </p>
      </Panel>
    </div>

    <Panel title="命中 Top 规则" description="按命中次数排序" flush>
      <template #action>
        <a
          href="?view=tpl&t=rules"
          class="text-caption-1-medium text-accent-600 hover:underline"
          @click="(e) => onSpaLinkClick(e, '?view=tpl&t=rules')"
        >去规则台账</a>
      </template>

      <Table :columns="columns" :rows="topRules" row-key="id" hoverable>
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
          <span class="text-body-2-regular text-text-secondary tabular-nums">{{ Number(row.hit).toLocaleString("en-US") }}</span>
        </template>

        <template #cell-share="{ row }">
          <span class="text-body-2-regular text-text-primary tabular-nums">{{ row.share }}%</span>
        </template>

        <template #cell-trend="{ row }">
          <span :class="row.trend === 'up' ? 'text-caption-1-medium text-status-rose-text' : 'text-caption-1-regular text-text-tertiary'">
            {{ row.trend === "up" ? "上升" : "持平" }}
          </span>
        </template>
      </Table>
    </Panel>

    <Panel title="本期 vs 上期" description="同为 30 天窗口">
      <div class="flex flex-col divide-y divide-separator-border">
        <div
          v-for="row in COMPARE"
          :key="row.label"
          class="grid grid-cols-4 items-center gap-3 py-2.5 text-body-2-regular first:pt-0 last:pb-0"
        >
          <span class="text-text-secondary">{{ row.label }}</span>
          <span class="text-right text-text-primary tabular-nums">{{ row.now }}</span>
          <span class="text-right text-text-tertiary tabular-nums">{{ row.prev }}</span>
          <span class="flex items-center justify-end gap-1 text-caption-1-medium text-status-lime-text tabular-nums">
            {{ row.delta }}
          </span>
        </div>
      </div>
      <p class="mt-4 text-caption-1-regular text-text-tertiary">
        拦截量下降但确认风险量持平，说明规则精度提升，属于预期方向。
      </p>
    </Panel>
  </AppShell>
</template>
