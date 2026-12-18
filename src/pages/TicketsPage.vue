<script setup lang="ts">
import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import Panel from "@/components/panel/Panel.vue";
import StatCard from "@/components/stat-card/StatCard.vue";
import Combobox from "@/components/combobox/Combobox.vue";
import Table from "@/components/table/Table.vue";
import Pagination from "@/components/pagination/Pagination.vue";
import Steps from "@/components/steps/Steps.vue";
import Rate from "@/components/rate/Rate.vue";
import Chip from "@/components/chip/Chip.vue";
import Button from "@/components/button/Button.vue";
import { confirm } from "@/components/popconfirm/confirm";
import { toast } from "@/components/toast/store";

const selectedTags = ref<string[]>(["sla-risk"]);
const tableLoading = ref(false);
const page = ref(1);
const pageSize = ref(10);

const TAG_ITEMS = [
  { value: "sla-risk", label: "SLA 即将超时" },
  { value: "vip", label: "大客户专线" },
  { value: "billing", label: "账单与对账" },
  { value: "rule", label: "风控误报申诉" },
];

const COLUMNS = [
  { key: "id", label: "工单号", width: "120px" },
  { key: "title", label: "工单主题" },
  { key: "customer", label: "客户", width: "160px" },
  { key: "priority", label: "优先级", width: "90px" },
  { key: "rating", label: "满意度", width: "150px" },
  { key: "actions", label: "操作", width: "100px", align: "right" as const },
];

const tickets = ref([
  {
    id: "TK-2612-01",
    title: "华东区大客户 SSO 回调间歇超时",
    customer: "中电鸿信",
    priority: "P0",
    tags: ["sla-risk", "vip"],
    step: 2,
    rating: 5,
    sla: "剩余 28 分钟",
    owner: "王小雨",
  },
  {
    id: "TK-2612-02",
    title: "规则 R-1042 批量登录申诉核验",
    customer: "杭州禾木网络",
    priority: "P1",
    tags: ["rule", "sla-risk"],
    step: 1,
    rating: 4,
    sla: "剩余 1.5 小时",
    owner: "陈嘉",
  },
  {
    id: "TK-2612-03",
    title: "12 月电子发票抬头更正与重开",
    customer: "无锡蓝湾科技",
    priority: "P2",
    tags: ["billing"],
    step: 3,
    rating: 5,
    sla: "已闭环",
    owner: "孙悦",
  },
]);

const filtered = computed(() => {
  if (!selectedTags.value.length) return tickets.value;
  return tickets.value.filter((t) => selectedTags.value.some((tag) => t.tags.includes(tag)));
});

function simulateRefresh() {
  tableLoading.value = true;
  setTimeout(() => {
    tableLoading.value = false;
    toast.success("已同步最新工单 SLA 状态");
  }, 600);
}

async function closeTicket(id: string) {
  const ok = await confirm.danger(`确认关闭工单 ${id}？`, "关闭后将自动向客户发送满意度评价邀请。", "确认关闭");
  if (!ok) return;
  tickets.value = tickets.value.filter((t) => t.id !== id);
  toast.success(`工单 ${id} 已关闭`);
}
</script>

<template>
  <AppShell active="tickets" title="工单支持" crumb="协作">
    <header class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-title-1-semibold text-text-primary">工单与客户支持中心</h1>
        <p class="text-body-2-regular text-text-secondary">多选标签筛选、SLA 步骤条展开追踪与客户满意度评分闭环。</p>
      </div>
      <Button variant="secondary" leading-icon="QiRefresh" @click="simulateRefresh">刷新 SLA</Button>
    </header>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="处理中工单" :value="String(tickets.length)" delta="-2" trend="down" hint="较昨日" icon="QiMessage" />
      <StatCard label="SLA 达标率" value="98.4%" delta="+0.6pp" trend="up" hint="近 30 天" icon="QiShield" />
      <StatCard label="平均首次响应" value="6.2m" delta="-1.4m" trend="down" hint="优于目标" icon="QiClock" />
      <StatCard label="客户满意度" value="4.8 / 5" delta="+0.2" trend="up" hint="本月评分" icon="QiMedal" />
    </div>

    <Panel title="工单台账" description="点击行首箭头展开查看 SLA 进度条，支持实时评分与命令式关闭确认">
      <template #action>
        <div class="w-72">
          <Combobox v-model="selectedTags" :items="TAG_ITEMS" multiple clearable placeholder="按标签多选筛选…" />
        </div>
      </template>

      <Table
        :columns="COLUMNS"
        :rows="filtered"
        :loading="tableLoading"
        expandable
        :default-expanded-keys="['TK-2612-01']"
      >
        <template #cell-priority="{ row }">
          <Chip size="small" :color="row.priority === 'P0' ? 'rose' : row.priority === 'P1' ? 'yellow' : 'blue'">
            {{ row.priority }}
          </Chip>
        </template>
        <template #cell-rating="{ row }">
          <Rate
            :model-value="Number(row.rating)"
            size="sm"
            @update:model-value="(v) => { row.rating = v; toast.success(`已更新 ${row.id} 满意度为 ${v} 星`); }"
          />
        </template>
        <template #cell-actions="{ row }">
          <Button variant="secondary" size="small" @click="closeTicket(String(row.id))">关闭</Button>
        </template>
        <template #expanded="{ row }">
          <div class="flex flex-col gap-3">
            <div class="flex flex-wrap items-center justify-between gap-2 text-caption-1-regular text-text-secondary">
              <span>当前处理人：<strong class="text-text-primary">{{ row.owner }}</strong></span>
              <span>SLA 状态：<strong class="text-accent-600">{{ row.sla }}</strong></span>
            </div>
            <Steps
              :current="Number(row.step)"
              :items="[
                { title: '工单受理', description: '已自动分派' },
                { title: '排查定位', description: '核对日志与规则' },
                { title: '方案验证', description: '客户侧复测' },
                { title: '评价闭环', description: '收集满意度' },
              ]"
            />
          </div>
        </template>
      </Table>

      <div class="mt-4 border-t border-separator-border pt-4">
        <Pagination
          v-model:page="page"
          v-model:page-size="pageSize"
          :total="filtered.length"
          :total-pages="3"
          :page-sizes="[10, 20, 50]"
        />
      </div>
    </Panel>
  </AppShell>
</template>
