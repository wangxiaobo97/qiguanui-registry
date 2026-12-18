<script setup lang="ts">
import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import Panel from "@/components/panel/Panel.vue";
import StatCard from "@/components/stat-card/StatCard.vue";
import ContributionsCard, { type ContributionCell } from "@/components/contributions-card/ContributionsCard.vue";
import BarListCard from "@/components/bar-list-card/BarListCard.vue";
import FunnelChartCard from "@/components/funnel-chart-card/FunnelChartCard.vue";
import ChartArea from "./_shared/ChartArea.vue";
import ChartDonut from "./_shared/ChartDonut.vue";
import Segmented from "@/components/segmented/Segmented.vue";
import Chip from "@/components/chip/Chip.vue";
import Avatar from "@/components/avatar/Avatar.vue";
import Table from "@/components/table/Table.vue";
import type { TableColumn } from "@/components/table/types";
import Button from "@/components/button/Button.vue";
import { toast } from "@/components/toast/store";
import { onSpaLinkClick } from "@/lib/router";
import { EVENTS, TODOS, TREND_EVENTS, TREND_WEEKS, fmtWan } from "./_shared/data";

/**
 * 概览看板：经营与风险的同一屏。
 *
 * 上排四个数、中排一条趋势加两块分布、下排一张待办表。看板不做筛选器，
 * 筛选留给后面的台账页 —— 首屏的目标是「扫一眼就知道今天什么情况」。
 */
const range = ref("30d");
const RANGES = [
  { value: "7d", label: "近 7 天" },
  { value: "30d", label: "近 30 天" },
  { value: "90d", label: "近 90 天" },
];

/** 不同区间给不同的点数，切换时曲线形状真的会变，而不是只换个标签。 */
const series = computed(() => {
  if (range.value === "7d") return [8, 6, 9, 5, 7, 11, 9];
  if (range.value === "90d") return [42, 51, 46, 58, 49, 37, 44, 52, 47, 39, 35, 31];
  return TREND_EVENTS;
});

const labels = computed(() => {
  if (range.value === "7d") return ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
  if (range.value === "90d") return ["9月", "10月", "11月", "12月"];
  return TREND_WEEKS;
});

const byScene = [
  { label: "登录", value: 1284 },
  { label: "提现", value: 326 },
  { label: "注册", value: 512 },
  { label: "交易", value: 234 },
  { label: "营销", value: 87 },
];

const LEVELS = [
  { label: "高风险", value: 6, color: "var(--color-status-rose-text)" },
  { label: "中风险", value: 11, color: "var(--color-status-yellow-text)" },
  { label: "低风险", value: 20, color: "var(--color-status-lime-text)" },
];

const todoRows = ref(
  TODOS.map((item, index) => ({
    id: item.id,
    title: item.title,
    owner: ["王小雨", "李振东", "陈嘉", "周亦", "王小雨"][index] ?? "王小雨",
    due: item.due,
    level: item.level,
    status: item.done ? "已完成" : "进行中",
  })),
);

function toggleTodo(id: string) {
  const row = todoRows.value.find((r) => r.id === id);
  if (!row) return;
  row.status = row.status === "已完成" ? "进行中" : "已完成";
  toast.success(`「${row.title}」已标记为${row.status}`);
}

const kpi = computed(() => {
  if (range.value === "7d") {
    return { events: "12 起", amount: "¥48.6万", hitRate: "3.4%", fpRate: "0.39%" };
  }
  if (range.value === "90d") {
    return { events: "108 起", amount: "¥512.8万", hitRate: "3.9%", fpRate: "0.45%" };
  }
  return { events: `${openEvents.length} 起`, amount: "¥182.4万", hitRate: "3.7%", fpRate: "0.42%" };
});

const HEATMAP_CELLS: ContributionCell[] = Array.from({ length: 126 }, (_, i) => {
  const level = ((i * 5 + (i % 7) * 3) % 5) as 0 | 1 | 2 | 3 | 4;
  const month = Math.floor(i / 28) + 8;
  const day = (i % 28) + 1;
  return {
    date: `2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    count: level * 16 + (i % 9),
    level,
  };
});

const HEATMAP_METRICS = [
  { label: "累计拦截", value: "9.4万" },
  { label: "峰值 QPS", value: "562/s" },
  { label: "最长稳定", value: "62 天" },
  { label: "自动处置率", value: "68.4%" },
];

const TOP_RULES = [
  { name: "R-1042 同设备多账号登录", value: 1284, hint: "账号安全" },
  { name: "R-1088 异地大额提现核验", value: 842, hint: "资金风控" },
  { name: "R-1015 频繁改绑手机号", value: 536, hint: "账号安全" },
  { name: "R-1102 团伙注册聚集识别", value: 318, hint: "反欺诈" },
];

const FUNNEL_STAGES = [
  { label: "触发风险告警", value: 2443, displayValue: "2,443 起" },
  { label: "策略自动拦截", value: 1662, displayValue: "1,662 起" },
  { label: "人工复核确认", value: 1120, displayValue: "1,120 起" },
  { label: "处置闭环归档", value: 986, displayValue: "986 起" },
];

function exportReport() {
  const lines = [
    "指标,数值,统计区间",
    `风险事件,${kpi.value.events},${range.value}`,
    `拦截金额,${kpi.value.amount},${range.value}`,
    `规则命中率,${kpi.value.hitRate},${range.value}`,
    `误报率,${kpi.value.fpRate},${range.value}`,
  ];
  const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `dashboard-${range.value}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  toast.success(`已导出「${RANGES.find((r) => r.value === range.value)?.label}」看板报表（CSV）`);
}

const columns: TableColumn[] = [
  { key: "title", label: "待办事项" },
  { key: "owner", label: "负责人", width: "120px" },
  { key: "due", label: "截止", width: "120px" },
  { key: "level", label: "优先级", width: "100px" },
  { key: "status", label: "状态", width: "110px" },
];

const openEvents = EVENTS.filter((event) => event.status !== "已关闭");
</script>

<template>
  <AppShell active="dashboard" title="概览看板">
    <header class="flex flex-wrap items-end justify-between gap-3">
      <div class="flex flex-col gap-1">
        <h1 class="text-title-1-semibold text-text-primary">概览看板</h1>
        <p class="text-body-2-regular text-text-secondary">更新于 12-02 11:20 · 数据口径为自然日</p>
      </div>
      <div class="flex items-center gap-2">
        <Segmented v-model="range" :items="RANGES" />
        <Button variant="secondary" leading-icon="QiCircleDownload" @click="exportReport">导出</Button>
      </div>
    </header>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="风险事件" :value="kpi.events" delta="-3" trend="down" hint="较昨日" icon="QiWarningAlert" />
      <StatCard label="拦截金额" :value="kpi.amount" delta="+8.6%" trend="up" hint="较上期" icon="QiLock" />
      <StatCard label="规则命中率" :value="kpi.hitRate" delta="+0.4pp" trend="up" hint="较上期" icon="QiFilterFunnel" />
      <StatCard label="误报率" :value="kpi.fpRate" delta="-0.11pp" trend="down" hint="较上期" icon="QiCircleWarning" />
    </div>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <Panel title="事件趋势" description="按发生时间统计" class="lg:col-span-2">
        <template #action>
          <div class="flex items-center gap-3 text-caption-1-regular text-text-tertiary">
            <span class="flex items-center gap-1.5">
              <span class="h-0.5 w-3 rounded-full bg-accent-500" />事件数
            </span>
          </div>
        </template>

        <ChartArea :values="series" :labels="labels" :height="196" />

        <dl class="mt-4 grid grid-cols-3 gap-4 border-t border-separator-border pt-4">
          <div class="flex flex-col gap-0.5">
            <dt class="text-caption-1-regular text-text-tertiary">平均处置时长</dt>
            <dd class="text-body-medium text-text-primary tabular-nums">2.4 小时</dd>
          </div>
          <div class="flex flex-col gap-0.5">
            <dt class="text-caption-1-regular text-text-tertiary">自动处置占比</dt>
            <dd class="text-body-medium text-text-primary tabular-nums">68%</dd>
          </div>
          <div class="flex flex-col gap-0.5">
            <dt class="text-caption-1-regular text-text-tertiary">升级为高危</dt>
            <dd class="text-body-medium text-text-primary tabular-nums">6 起</dd>
          </div>
        </dl>
      </Panel>

      <Panel title="风险等级分布" description="未关闭事件">
        <ChartDonut :segments="LEVELS" :size="148" center-value="37" center-label="起" />

        <template #footer>
          <div class="flex items-center gap-2">
            <Chip color="rose" variant="caption">高危 6 起</Chip>
            <p class="text-caption-1-regular text-text-secondary">已全部分配负责人</p>
          </div>
        </template>
      </Panel>
    </div>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <BarListCard title="高频命中规则 Top4" description="近 30 天规则命中次数与占比" :items="TOP_RULES" />

      <Panel title="待办" description="跨模块汇总" class="lg:col-span-2" flush>
        <template #action>
          <a
            href="?view=tpl&t=workbench"
            class="text-caption-1-medium text-accent-600 hover:underline"
            @click="(e) => onSpaLinkClick(e, '?view=tpl&t=workbench')"
          >去工作台</a>
        </template>

        <Table :columns="columns" :rows="todoRows" row-key="id" hoverable>
          <template #cell-title="{ row }">
            <span class="text-body-2-regular text-text-primary">{{ row.title }}</span>
          </template>

          <template #cell-owner="{ row }">
            <span class="flex items-center gap-1.5">
              <Avatar size="xs" color="blue" :initials="String(row.owner).slice(0, 1)" />
              <span class="text-caption-1-regular text-text-secondary">{{ row.owner }}</span>
            </span>
          </template>

          <template #cell-due="{ row }">
            <span class="text-caption-1-regular text-text-tertiary tabular-nums">{{ row.due }}</span>
          </template>

          <template #cell-level="{ row }">
            <Chip
              :color="row.level === '高' ? 'rose' : row.level === '中' ? 'yellow' : 'neutral'"
              variant="caption"
            >
              {{ row.level }}
            </Chip>
          </template>

          <template #cell-status="{ row }">
            <button
              type="button"
              class="cursor-pointer hover:underline"
              :class="row.status === '已完成' ? 'text-caption-1-regular text-text-tertiary' : 'text-caption-1-medium text-accent-600'"
              @click="toggleTodo(String(row.id))"
            >
              {{ row.status }}
            </button>
          </template>
        </Table>
      </Panel>
    </div>

    <!-- BoardUI 风格分析组合行：活动热力图卡 + 风险处置闭环漏斗卡 -->
    <div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <ContributionsCard
        title="今年风控与 AI 活跃度"
        total="958"
        delta="+14.8%"
        tone="violet"
        :metrics="HEATMAP_METRICS"
        :cells="HEATMAP_CELLS"
      />
      <FunnelChartCard
        title="风险处置闭环漏斗"
        description="近 30 天告警到归档转化率"
        :stages="FUNNEL_STAGES"
      />
    </div>

    <Panel title="累计拦截金额" description="近 6 个月，万元">
      <ChartArea :values="[112, 128, 119, 141, 158, 182]" :labels="['7月', '8月', '9月', '10月', '11月', '12月']" :height="120" tone="lime" />
      <p class="mt-3 text-caption-1-regular text-text-tertiary">
        12 月为截至今日的累计值，按 {{ fmtWan(1824000) }} 计。
      </p>
    </Panel>
  </AppShell>
</template>
