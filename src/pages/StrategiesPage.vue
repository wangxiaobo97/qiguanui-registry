<script setup lang="ts">
import { computed, ref, watch } from "vue";
import AppShell from "./_shared/AppShell.vue";
import Panel from "@/components/panel/Panel.vue";
import StatCard from "@/components/stat-card/StatCard.vue";
import ChartDonut from "./_shared/ChartDonut.vue";
import Table from "@/components/table/Table.vue";
import type { TableColumn } from "@/components/table/types";
import Pagination from "@/components/pagination/Pagination.vue";
import Button from "@/components/button/Button.vue";
import IconButton from "@/components/button/IconButton.vue";
import Chip from "@/components/chip/Chip.vue";
import Progress from "@/components/progress/Progress.vue";
import { cx } from "@/lib/cx";
import { STRATEGIES } from "./_shared/data";

/**
 * 策略台账：规则的上层编排。
 *
 * 表格左侧只留策略本身，覆盖率单独用进度条 —— 覆盖率是百分比，
 * 塞进文字列会变成一列「92%」看不出高低。
 */
const level = ref("all");
const LEVELS = [
  { value: "all", label: "全部等级" },
  { value: "高", label: "高风险" },
  { value: "中", label: "中风险" },
  { value: "低", label: "低风险" },
];

const rows = computed(() =>
  level.value === "all" ? STRATEGIES : STRATEGIES.filter((item) => item.level === level.value),
);

/** 台账底部统一带分页；换等级筛选后回到第一页。 */
const PAGE_SIZE = 5;
const page = ref(1);
const totalPages = computed(() => Math.max(1, Math.ceil(rows.value.length / PAGE_SIZE)));
const paged = computed(() => rows.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE));

watch(rows, () => {
  page.value = 1;
});

const columns: TableColumn[] = [
  { key: "name", label: "策略", sortable: true },
  { key: "level", label: "等级", width: "90px", sortable: true },
  { key: "rules", label: "规则数", align: "right", width: "90px", sortable: true },
  { key: "coverage", label: "覆盖率", width: "180px", sortable: true },
  { key: "status", label: "状态", width: "110px" },
  { key: "updatedAt", label: "更新", width: "130px", sortable: true },
  { key: "actions", label: "操作", width: "72px", sticky: true, locked: true },
];

const LEVEL_SEGMENTS = [
  { label: "高风险策略", value: 2, color: "var(--color-status-rose-text)" },
  { label: "中风险策略", value: 2, color: "var(--color-status-yellow-text)" },
  { label: "低风险策略", value: 2, color: "var(--color-status-lime-text)" },
];

const levelColor = (value: string) => (value === "高" ? "rose" : value === "中" ? "yellow" : "neutral") as
  | "rose"
  | "yellow"
  | "neutral";
</script>

<template>
  <AppShell active="strategies" title="策略台账" crumb="风控">
    <header class="flex flex-wrap items-end justify-between gap-3">
      <div class="flex flex-col gap-1">
        <h1 class="text-title-1-semibold text-text-primary">策略台账</h1>
        <p class="text-body-2-regular text-text-secondary">
          {{ STRATEGIES.length }} 条策略，覆盖 {{ STRATEGIES.reduce((sum, item) => sum + item.rules, 0) }} 条规则
        </p>
      </div>
      <div class="flex items-center gap-2">
        <Button variant="secondary" leading-icon="QiAlignLeft">对比版本</Button>
        <Button leading-icon="QiAdd">新建策略</Button>
      </div>
    </header>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <StatCard label="生效中" value="4 条" hint="其中 1 条灰度中" icon="QiCharCheck" />
      <StatCard label="平均覆盖率" value="70%" delta="+6pp" trend="up" hint="较上期" icon="QiTagVert" />
      <StatCard label="策略平均误报" value="0.38%" delta="-0.06pp" trend="down" hint="较上期" icon="QiCircleWarning" />
    </div>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <Panel class="lg:col-span-2" title="策略清单" :description="`${rows.length} 条，按等级筛选`" flush>
        <template #action>
          <div class="flex items-center gap-1">
            <button
              v-for="item in LEVELS"
              :key="item.value"
              type="button"
              :class="
                cx(
                  'h-7 rounded-lg px-2.5 text-caption-1-medium transition-colors',
                  level === item.value
                    ? 'bg-background-secondary-default text-text-primary'
                    : 'text-text-tertiary hover:text-text-primary',
                )
              "
              @click="level = item.value"
            >
              {{ item.label }}
            </button>
          </div>
        </template>

        <div>
          <Table :columns="columns" :rows="paged" row-key="id" hoverable>
            <template #cell-name="{ row }">
              <div class="flex flex-col gap-0.5">
                <span class="text-body-2-medium text-text-primary">{{ row.name }}</span>
                <span class="text-caption-1-regular text-text-tertiary">{{ row.id }}</span>
              </div>
            </template>

            <template #cell-level="{ row }">
              <Chip :color="levelColor(String(row.level))" variant="caption">{{ row.level }}</Chip>
            </template>

            <template #cell-rules="{ row }">
              <span class="text-body-2-regular text-text-secondary tabular-nums">{{ row.rules }}</span>
            </template>

            <template #cell-coverage="{ row }">
              <div class="flex items-center gap-2">
                <Progress :value="Number(row.coverage)" size="sm" class="w-16" />
                <span class="w-10 text-right text-caption-1-regular text-text-tertiary tabular-nums">{{ row.coverage }}%</span>
              </div>
            </template>

            <template #cell-status="{ row }">
              <span
                :class="
                  cx(
                    'inline-flex items-center gap-1.5 text-caption-1-medium',
                    row.status === '生效中'
                      ? 'text-status-lime-text'
                      : row.status === '灰度中'
                        ? 'text-status-yellow-text'
                        : 'text-text-tertiary',
                  )
                "
              >
                <span
                  :class="
                    cx(
                      'size-1.5 rounded-full',
                      row.status === '生效中'
                        ? 'bg-status-lime-text'
                        : row.status === '灰度中'
                          ? 'bg-status-yellow-text'
                          : 'bg-text-disabled',
                    )
                  "
                />
                {{ row.status }}
              </span>
            </template>

            <template #cell-updatedAt="{ row }">
              <span class="text-caption-1-regular text-text-tertiary tabular-nums">{{ row.updatedAt }}</span>
            </template>

            <template #cell-actions="{ row }">
              <div class="flex">
                <IconButton icon="QiMoreVert" size="small" :label="`${row.name} 更多操作`" />
              </div>
            </template>
          </Table>
        </div>

        <template #footer>
          <span class="whitespace-nowrap text-caption-1-regular text-text-tertiary">
            共 {{ rows.length }} 条 · 每页 {{ PAGE_SIZE }} 条
          </span>
          <div class="shrink-0">
            <Pagination v-model:page="page" :total-pages="totalPages" />
          </div>
        </template>
      </Panel>

      <div class="flex flex-col gap-5">
        <Panel title="风险等级分布" description="按策略等级">
          <ChartDonut :segments="LEVEL_SEGMENTS" :size="132" center-value="6" center-label="条策略" />
        </Panel>

        <Panel title="灰度进度" description="S-194 · 营销活动刷单识别">
          <div class="flex flex-col gap-3">
            <div class="flex items-end justify-between">
              <span class="text-title-3-semibold text-text-primary tabular-nums">76%</span>
              <span class="text-caption-1-regular text-text-tertiary">目标 100%</span>
            </div>
            <Progress :value="76" />
            <div class="flex items-center justify-between border-t border-separator-border pt-3">
              <span class="text-caption-1-regular text-text-tertiary">误报率</span>
              <span class="text-caption-1-medium text-status-lime-text tabular-nums">0.42%</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-caption-1-regular text-text-tertiary">拦截量</span>
              <span class="text-caption-1-medium text-text-primary tabular-nums">1,284 次</span>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  </AppShell>
</template>
