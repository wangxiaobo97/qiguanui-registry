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
import Modal from "@/components/modal/Modal.vue";
import Drawer from "@/components/drawer/Drawer.vue";
import Input from "@/components/input/Input.vue";
import Select from "@/components/select/Select.vue";
import { cx } from "@/lib/cx";
import { toast } from "@/components/toast/store";
import { STRATEGIES } from "./_shared/data";

/**
 * 策略台账：规则的上层编排。
 */
const strategies = ref(STRATEGIES.map((s) => ({ ...s })));
const level = ref("all");
const LEVELS = [
  { value: "all", label: "全部等级" },
  { value: "高", label: "高风险" },
  { value: "中", label: "中风险" },
  { value: "低", label: "低风险" },
];

const rows = computed(() =>
  level.value === "all" ? strategies.value : strategies.value.filter((item) => item.level === level.value),
);

const createOpen = ref(false);
const compareOpen = ref(false);
const newName = ref("");
const newLevel = ref("高");

function createStrategy() {
  if (!newName.value.trim()) {
    toast.error("请输入策略名称");
    return;
  }
  strategies.value.unshift({
    id: `S-${205 + strategies.value.length}`,
    name: newName.value.trim(),
    level: newLevel.value as "高" | "中" | "低",
    rules: 4,
    coverage: 65,
    status: "灰度中",
    updatedAt: "刚刚",
  });
  newName.value = "";
  createOpen.value = false;
  toast.success("已新建策略并进入灰度");
}

function cycleStatus(id: string) {
  const item = strategies.value.find((s) => s.id === id);
  if (!item) return;
  item.status = item.status === "生效中" ? "灰度中" : item.status === "灰度中" ? "已停用" : "生效中";
  toast.info(`策略「${item.name}」状态已切换为${item.status}`);
}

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
        <Button variant="secondary" leading-icon="QiAlignLeft" @click="compareOpen = true">对比版本</Button>
        <Button leading-icon="QiAdd" @click="createOpen = true">新建策略</Button>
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
                <IconButton
                  icon="QiMoreVert"
                  size="small"
                  :label="`${row.name} 切换状态`"
                  @click="cycleStatus(String(row.id))"
                />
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

    <Modal v-model:open="createOpen" title="新建风控策略" size="md">
      <div class="flex flex-col gap-4">
        <Input v-model="newName" label="策略名称" placeholder="如：异常设备高频提现拦截" required />
        <Select
          v-model="newLevel"
          label="风险等级"
          :items="[
            { value: '高', label: '高风险' },
            { value: '中', label: '中风险' },
            { value: '低', label: '低风险' },
          ]"
        />
      </div>
      <template #footer>
        <Button variant="secondary" @click="createOpen = false">取消</Button>
        <Button @click="createStrategy">创建并灰度</Button>
      </template>
    </Modal>

    <Drawer v-model:open="compareOpen" title="策略版本对比 · S-194" size="md">
      <div class="flex flex-col gap-4">
        <p class="text-body-2-regular text-text-secondary">对比 v2.1（线上）与 v2.2（灰度 76%）的核心阈值差异：</p>
        <div class="rounded-xl border border-border-button-default p-4">
          <div class="flex items-center justify-between border-b border-separator-border pb-2.5 text-caption-1-medium text-text-tertiary">
            <span>参数项</span>
            <span>v2.1 → v2.2</span>
          </div>
          <div class="flex flex-col divide-y divide-separator-border pt-1 text-body-2-regular">
            <div class="flex items-center justify-between py-2.5">
              <span class="text-text-secondary">同设备 10 分钟领券上限</span>
              <span class="font-mono text-text-primary">5 次 → 3 次</span>
            </div>
            <div class="flex items-center justify-between py-2.5">
              <span class="text-text-secondary">新注册账号拦截权重</span>
              <span class="font-mono text-text-primary">0.6 → 0.85</span>
            </div>
            <div class="flex items-center justify-between py-2.5">
              <span class="text-text-secondary">回测误报率</span>
              <span class="font-mono text-status-lime-text">0.48% → 0.42%</span>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <Button variant="secondary" @click="compareOpen = false">关闭</Button>
        <Button @click="compareOpen = false; toast.success('已将 S-194 v2.2 推进至 100% 全量')">全量发布 v2.2</Button>
      </template>
    </Drawer>
  </AppShell>
</template>
