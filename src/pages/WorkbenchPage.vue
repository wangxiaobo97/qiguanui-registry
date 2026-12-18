<script setup lang="ts">
import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import Panel from "@/components/panel/Panel.vue";
import StatCard from "@/components/stat-card/StatCard.vue";
import ChartArea from "./_shared/ChartArea.vue";
import Button from "@/components/button/Button.vue";
import Chip from "@/components/chip/Chip.vue";
import StatusDot from "@/components/badge/StatusDot.vue";
import Avatar from "@/components/avatar/Avatar.vue";
import Checkbox from "@/components/checkbox/Checkbox.vue";
import Progress from "@/components/progress/Progress.vue";
import Modal from "@/components/modal/Modal.vue";
import Input from "@/components/input/Input.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { toast } from "@/components/toast/store";
import { cx } from "@/lib/cx";
import { EVENTS, OPPORTUNITIES, TODOS, TREND_EVENTS, fmtMoney } from "./_shared/data";

/**
 * 工作台：进入系统第一眼看到的东西。
 *
 * 顶部 4 项核心指标先定今日基调，中排左侧「今日待办」+ 右侧「风险趋势」，
 * 下排左侧「我的商机」+ 右侧「待处置事件」。
 */
const todos = ref(TODOS.map((item) => ({ ...item })));
const doneCount = computed(() => todos.value.filter((item) => item.done).length);

const LEVEL_RANK = { 高: 0, 中: 1, 低: 2 } as const;
const openEvents = EVENTS.filter((event) => event.status !== "已关闭")
  .sort((a, b) => LEVEL_RANK[a.level] - LEVEL_RANK[b.level])
  .slice(0, 4);

const closedCount = EVENTS.filter((event) => event.status === "已关闭").length;
const closeRate = Math.round((closedCount / EVENTS.length) * 100);

const hotDeals = ref(OPPORTUNITIES.slice(0, 4).map((deal) => ({ ...deal })));

const newDealOpen = ref(false);
const dealName = ref("");
const dealCustomer = ref("");
const dealAmount = ref("");

function exportDailyReport() {
  toast.success("日报已导出", {
    description: `已生成今日工作台日报（待办 ${todos.value.length - doneCount.value} 项、待处置事件 ${openEvents.length} 起）。`,
  });
}

function submitNewDeal() {
  const name = dealName.value.trim();
  const customer = dealCustomer.value.trim();
  if (!name || !customer) {
    toast.error("请填写完整信息", { description: "商机名称和客户名称不能为空。" });
    return;
  }
  const amount = Number(dealAmount.value.replace(/[^\d.]/g, "")) || 300000;
  hotDeals.value.unshift({
    id: `OPP-2412-${String(20 + hotDeals.value.length).padStart(3, "0")}`,
    name,
    customer,
    amount,
    stage: "初访",
    owner: "王小雨",
    updatedAt: "刚刚",
    winRate: 30,
    next: "安排首次需求沟通",
  });
  dealName.value = "";
  dealCustomer.value = "";
  dealAmount.value = "";
  newDealOpen.value = false;
  toast.success("商机已创建", { description: `「${name}」已添加到我的商机。` });
}
</script>

<template>
  <AppShell active="workbench" title="工作台">
    <header class="flex flex-wrap items-end justify-between gap-3">
      <div class="flex flex-col gap-1">
        <h1 class="text-title-1-semibold text-text-primary">下午好，王小雨</h1>
        <p class="text-body-2-regular text-text-secondary">
          今天有 {{ todos.length - doneCount }} 项待办，{{ openEvents.length }} 起风险事件待处置。
        </p>
      </div>
      <div class="flex items-center gap-2">
        <Button variant="secondary" leading-icon="QiCircleDownload" @click="exportDailyReport">导出日报</Button>
        <Button leading-icon="QiAdd" @click="newDealOpen = true">新建商机</Button>
      </div>
    </header>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="待续约金额" value="¥5,182,000" delta="+12.4%" trend="up" hint="较上期" icon="QiTagVert" />
      <StatCard label="本月赢单率" value="62%" delta="+4.0pp" trend="up" hint="较上期" icon="QiMedal" />
      <StatCard label="待处置事件" :value="String(openEvents.length)" delta="-3" trend="down" hint="较昨日" icon="QiWarningAlert" />
      <StatCard label="规则命中量" value="2,443" delta="-8.1%" trend="down" hint="近 7 天" icon="QiFilterFunnel" />
    </div>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <Panel title="今日待办" description="勾选标记完成，刷新后重置演示状态" class="lg:col-span-2">
        <template #action>
          <span class="text-caption-1-medium text-text-tertiary tabular-nums">{{ doneCount }} / {{ todos.length }}</span>
        </template>

        <ul class="flex flex-col">
          <li
            v-for="(item, index) in todos"
            :key="item.id"
            :class="
              cx(
                'flex items-center gap-3 py-2.5',
                index !== todos.length - 1 && 'border-b border-separator-border',
              )
            "
          >
            <Checkbox v-model="item.done" class="min-w-0 flex-1">
              <span
                :class="
                  cx(
                    'block truncate text-body-2-regular',
                    item.done ? 'text-text-tertiary line-through' : 'text-text-primary',
                  )
                "
              >
                {{ item.title }}
              </span>
            </Checkbox>
            <Chip v-if="item.level === '高'" color="rose" variant="caption">高</Chip>
            <span class="hidden w-24 shrink-0 text-right text-caption-1-regular text-text-tertiary sm:block">
              {{ item.due }}
            </span>
          </li>
        </ul>

        <div class="mt-4 flex items-center gap-2 rounded-xl bg-background-inner-default px-3 py-2">
          <QiIcon name="QiInformation" cls="size-4 shrink-0 text-text-tertiary" />
          <p class="text-caption-1-regular text-text-secondary">
            待办来自事件升级、商机阶段变更与规则复核，全部可在对应页面追溯来源。
          </p>
        </div>
      </Panel>

      <Panel title="风险趋势" description="近 6 周事件数">
        <ChartArea :values="TREND_EVENTS" :labels="['45', '46', '47', '48', '49', '本周']" :height="132" />
        <div class="mt-3 flex items-center justify-between border-t border-separator-border pt-3">
          <span class="text-caption-1-regular text-text-tertiary">本周</span>
          <span class="text-body-medium text-text-primary tabular-nums">37 起</span>
        </div>
      </Panel>
    </div>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <Panel title="我的商机" description="按最近更新排序" class="lg:col-span-2" flush>
        <template #action>
          <a href="?view=tpl&t=opportunity" class="text-caption-1-medium text-accent-600 hover:underline">查看详情</a>
        </template>

        <ul>
          <li
            v-for="(deal, index) in hotDeals"
            :key="deal.id"
            :class="cx('flex items-center gap-3 px-4 py-3', index !== hotDeals.length - 1 && 'border-b border-separator-border')"
          >
            <Avatar size="md" :color="(['blue', 'purple', 'cyan', 'lime'] as const)[index % 4]" :initials="deal.customer.slice(0, 1)" />
            <div class="flex min-w-0 flex-1 flex-col">
              <span class="truncate text-body-2-medium text-text-primary">{{ deal.name }}</span>
              <span class="truncate text-caption-1-regular text-text-tertiary">{{ deal.customer }} · {{ deal.id }}</span>
            </div>
            <span class="hidden w-16 shrink-0 text-right text-caption-1-medium text-text-secondary md:block">{{ deal.stage }}</span>
            <span class="w-20 shrink-0 text-right text-body-2-medium text-text-primary tabular-nums">
              {{ fmtMoney(deal.amount) }}
            </span>
          </li>
        </ul>
      </Panel>

      <Panel title="待处置事件" description="高优先级优先">
        <template #action>
          <a href="?view=tpl&t=events" class="text-caption-1-medium text-accent-600 hover:underline">全部</a>
        </template>

        <ul class="flex flex-col gap-3">
          <li v-for="event in openEvents" :key="event.id" class="flex items-start gap-2.5">
            <StatusDot
              :color="event.level === '高' ? 'rose' : event.level === '中' ? 'yellow' : 'green'"
              class="mt-1"
            />
            <div class="flex min-w-0 flex-1 flex-col gap-0.5">
              <span class="truncate text-body-2-regular text-text-primary">{{ event.title }}</span>
              <span class="truncate text-caption-1-regular text-text-tertiary">{{ event.customer }} · {{ event.occurredAt }}</span>
            </div>
          </li>
        </ul>

        <template #footer>
          <Progress :value="closeRate" size="sm" label="本周处置完成率" show-value-label />
        </template>
      </Panel>
    </div>

    <Modal v-model:open="newDealOpen" title="新建商机" size="sm">
      <div class="flex flex-col gap-3">
        <Input v-model="dealName" label="商机名称" placeholder="如：风控引擎年度续约" required />
        <Input v-model="dealCustomer" label="客户名称" placeholder="如：中电鸿信信息科技" required />
        <Input v-model="dealAmount" label="预计金额（元）" placeholder="如：450000" />
      </div>
      <template #footer>
        <Button variant="secondary" @click="newDealOpen = false">取消</Button>
        <Button @click="submitNewDeal">创建商机</Button>
      </template>
    </Modal>
  </AppShell>
</template>
