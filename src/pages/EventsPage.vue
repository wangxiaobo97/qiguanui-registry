<script setup lang="ts">
import { computed, ref, watch } from "vue";
import AppShell from "./_shared/AppShell.vue";
import Panel from "@/components/panel/Panel.vue";
import Tabs from "@/components/tabs/Tabs.vue";
import Table from "@/components/table/Table.vue";
import type { TableColumn } from "@/components/table/types";
import Pagination from "@/components/pagination/Pagination.vue";
import Button from "@/components/button/Button.vue";
import Chip from "@/components/chip/Chip.vue";
import Avatar from "@/components/avatar/Avatar.vue";
import Drawer from "@/components/drawer/Drawer.vue";
import RadioGroup from "@/components/radio/RadioGroup.vue";
import Radio from "@/components/radio/Radio.vue";
import Textarea from "@/components/textarea/Textarea.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import { EVENTS, type EventRow } from "./_shared/data";

/**
 * 风险事件：处置流程最重的一页。
 *
 * 列表只放能帮人做决定的信息（等级、客户、状态、谁在跟），详情与处置动作
 * 放在右侧抽屉 —— 处置要写结论、要选动作，塞进表格行里会把行高撑到没法扫。
 */
const rows = ref(EVENTS.map((event) => ({ ...event })));
const tab = ref("all");
const active = ref<EventRow | null>(null);

const TABS = [
  { value: "all", label: "全部" },
  { value: "open", label: "待处置", count: EVENTS.filter((event) => event.status === "待处置").length },
  { value: "doing", label: "处置中", count: EVENTS.filter((event) => event.status === "处置中").length },
  { value: "closed", label: "已关闭", count: EVENTS.filter((event) => event.status === "已关闭").length },
];

const filtered = computed(() => {
  if (tab.value === "all") return rows.value;
  if (tab.value === "open") return rows.value.filter((event) => event.status === "待处置");
  if (tab.value === "doing") return rows.value.filter((event) => event.status === "处置中");
  return rows.value.filter((event) => event.status === "已关闭");
});

/** 台账类表格底部统一有分页；切分组回到第一页，否则会停在空页上。 */
const PAGE_SIZE = 5;
const page = ref(1);
const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / PAGE_SIZE)));
const paged = computed(() => filtered.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE));

watch(filtered, () => {
  page.value = 1;
});

const columns: TableColumn[] = [
  { key: "title", label: "事件", sortable: true },
  { key: "customer", label: "客户", width: "170px", sortable: true },
  { key: "level", label: "等级", width: "80px", sortable: true },
  { key: "status", label: "状态", width: "110px", sortable: true },
  { key: "occurredAt", label: "发生时间", width: "140px", sortable: true },
  { key: "owner", label: "负责人", width: "120px" },
  { key: "actions", label: "操作", width: "96px", sticky: true, locked: true },
];

const action = ref("block");
const note = ref("");

const levelColor = (level: string) => (level === "高" ? "rose" : level === "中" ? "yellow" : "neutral") as
  | "rose"
  | "yellow"
  | "neutral";

function openEvent(event: EventRow) {
  active.value = event;
  action.value = "block";
  note.value = "";
}

/** 抽屉里点「提交处置」：把这一条改成处置中或已关闭，列表立刻跟着变。 */
function submit() {
  if (!active.value) return;
  const nextStatus = action.value === "close" ? "已关闭" : "处置中";
  rows.value = rows.value.map((event) =>
    event.id === active.value!.id ? { ...event, status: nextStatus } : event,
  );
  active.value = null;
}
</script>

<template>
  <AppShell active="events" title="风险事件" crumb="风控">
    <header class="flex flex-wrap items-end justify-between gap-3">
      <div class="flex flex-col gap-1">
        <h1 class="text-title-1-semibold text-text-primary">风险事件</h1>
        <p class="text-body-2-regular text-text-secondary">按发生时间倒序，处置结论会写回规则与策略的评估记录。</p>
      </div>
      <div class="flex items-center gap-2">
        <Button variant="secondary" leading-icon="QiFilterFunnel">高级筛选</Button>
        <Button leading-icon="QiCircleDownload">导出</Button>
      </div>
    </header>

    <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <div
        v-for="item in [
          { label: '待处置', value: 1, tone: 'text-status-rose-text', hint: '最久 12 分钟' },
          { label: '处置中', value: 3, tone: 'text-status-yellow-text', hint: '平均 2.4 小时' },
          { label: '今日已关闭', value: 5, tone: 'text-status-lime-text', hint: '含自动处置 3 起' },
          { label: '误报率', value: '0.42%', tone: 'text-text-primary', hint: '低于阈值 0.8%' },
        ]"
        :key="item.label"
        class="flex flex-col gap-2 rounded-2xl border border-border-card bg-background-primary-default p-4"
      >
        <span class="text-caption-1-regular text-text-tertiary">{{ item.label }}</span>
        <span :class="cx('text-title-2-semibold tabular-nums', item.tone)">{{ item.value }}</span>
        <span class="text-caption-1-regular text-text-tertiary">{{ item.hint }}</span>
      </div>
    </div>

    <Panel flush>
      <div class="px-4 pt-3">
        <Tabs v-model="tab" :tabs="TABS" />
      </div>

      <Table :columns="columns" :rows="paged" row-key="id" hoverable empty-text="这个分组下没有事件">
        <template #cell-title="{ row }">
          <div class="flex flex-col gap-0.5">
            <span class="text-body-2-medium text-text-primary">{{ row.title }}</span>
            <span class="text-caption-1-regular text-text-tertiary">{{ row.id }}</span>
          </div>
        </template>

        <template #cell-customer="{ row }">
          <span class="text-body-2-regular text-text-secondary">{{ row.customer }}</span>
        </template>

        <template #cell-level="{ row }">
          <Chip :color="levelColor(String(row.level))" variant="caption">{{ row.level }}</Chip>
        </template>

        <template #cell-status="{ row }">
          <span
            :class="
              cx(
                'inline-flex items-center gap-1.5 text-caption-1-medium',
                row.status === '待处置'
                  ? 'text-status-rose-text'
                  : row.status === '处置中'
                    ? 'text-status-yellow-text'
                    : 'text-text-tertiary',
              )
            "
          >
            <span
              :class="
                cx(
                  'size-1.5 rounded-full',
                  row.status === '待处置'
                    ? 'bg-status-rose-text'
                    : row.status === '处置中'
                      ? 'bg-status-yellow-text'
                      : 'bg-status-lime-text',
                )
              "
            />
            {{ row.status }}
          </span>
        </template>

        <template #cell-occurredAt="{ row }">
          <span class="text-caption-1-regular text-text-tertiary tabular-nums">{{ row.occurredAt }}</span>
        </template>

        <template #cell-owner="{ row }">
          <span class="flex items-center gap-1.5">
            <Avatar size="xs" color="neutral" :initials="String(row.owner).slice(0, 1)" />
            <span class="text-caption-1-regular text-text-secondary">{{ row.owner }}</span>
          </span>
        </template>

        <template #cell-actions="{ row }">
          <div class="flex items-center">
            <Button
              size="small"
              :variant="row.status === '已关闭' ? 'secondary' : 'primary'"
              @click="openEvent(row as EventRow)"
            >
              {{ row.status === "已关闭" ? "查看" : "处置" }}
            </Button>
          </div>
        </template>
      </Table>

      <template #footer>
        <div class="flex min-w-0 items-center gap-3">
          <span class="whitespace-nowrap text-caption-1-regular text-text-tertiary">共 {{ filtered.length }} 起</span>
          <span class="hidden whitespace-nowrap text-caption-1-regular text-text-tertiary sm:inline">
            数据每 30 秒刷新
          </span>
        </div>
        <div class="shrink-0">
          <Pagination v-model:page="page" :total-pages="totalPages" />
        </div>
      </template>
    </Panel>

    <Drawer
      :open="active !== null"
      :title="active?.title"
      placement="end"
      size="md"
      @update:open="(value) => !value && (active = null)"
    >
      <div v-if="active" class="flex flex-col gap-5">
        <div class="flex flex-col gap-3 rounded-lg bg-background-inner-default p-3">
          <div class="flex items-center justify-between gap-2">
            <span class="text-caption-1-regular text-text-tertiary">事件编号</span>
            <span class="text-caption-1-medium text-text-primary tabular-nums">{{ active.id }}</span>
          </div>
          <div class="flex items-center justify-between gap-2">
            <span class="text-caption-1-regular text-text-tertiary">客户</span>
            <span class="text-caption-1-medium text-text-primary">{{ active.customer }}</span>
          </div>
          <div class="flex items-center justify-between gap-2">
            <span class="text-caption-1-regular text-text-tertiary">发生时间</span>
            <span class="text-caption-1-medium text-text-primary tabular-nums">{{ active.occurredAt }}</span>
          </div>
          <div class="flex items-center justify-between gap-2">
            <span class="text-caption-1-regular text-text-tertiary">命中规则</span>
            <span class="text-caption-1-medium text-text-primary">R-1042 / R-1019</span>
          </div>
        </div>

        <div class="flex flex-col gap-2">
          <span class="text-body-2-medium text-text-primary">命中依据</span>
          <ul class="flex flex-col gap-2">
            <li class="flex gap-2 text-body-2-regular text-text-secondary">
              <QiIcon name="QiCharCheck" cls="size-4 shrink-0 text-status-rose-text" />
              同一设备 8 分钟内登录 37 个账号
            </li>
            <li class="flex gap-2 text-body-2-regular text-text-secondary">
              <QiIcon name="QiCharCheck" cls="size-4 shrink-0 text-status-rose-text" />
              其中 12 个账号的证件号互相不为空且不同
            </li>
            <li class="flex gap-2 text-body-2-regular text-text-secondary">
              <QiIcon name="QiClock" cls="size-4 shrink-0 text-text-tertiary" />
              首次出现于 12-02 10:08，10:12 超过阈值
            </li>
          </ul>
        </div>

        <div class="flex flex-col gap-2">
          <span class="text-body-2-medium text-text-primary">处置动作</span>
          <RadioGroup v-model="action">
            <div class="flex flex-col gap-2.5">
              <Radio value="block" label="封禁设备并冻结关联账号" />
              <Radio value="watch" label="加入观察名单，继续观察 24 小时" />
              <Radio value="ignore" label="判定为误报，加入白名单" />
              <Radio value="close" label="直接关闭（已有其他处置）" />
            </div>
          </RadioGroup>
        </div>

        <Textarea v-model="note" label="处置说明" placeholder="写清判断依据，后续复盘会用到" :rows="3" show-count :max-length="200" />
      </div>

      <template #footer>
        <Button variant="secondary" @click="active = null">取消</Button>
        <Button @click="submit">提交处置</Button>
      </template>
    </Drawer>
  </AppShell>
</template>
