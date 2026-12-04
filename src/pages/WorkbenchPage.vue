<script setup lang="ts">
import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import Panel from "@/components/panel/Panel.vue";
import StatCard from "@/components/stat-card/StatCard.vue";
import ChartArea from "./_shared/ChartArea.vue";
import Button from "@/components/button/Button.vue";
import Chip from "@/components/chip/Chip.vue";
import Avatar from "@/components/avatar/Avatar.vue";
import Checkbox from "@/components/checkbox/Checkbox.vue";
import Progress from "@/components/progress/Progress.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import { EVENTS, OPPORTUNITIES, TODOS, TREND_EVENTS, TREND_WEEKS, fmtMoney } from "./_shared/data";

/**
 * 工作台：进入系统第一眼看到的东西。
 *
 * 顺序按「今天要做什么 → 手上有多少 → 出没出事」排：待办在最上，
 * 指标第二，风险事件第三。反过来先放四个大数字，看板会好看，但不能用。
 */
const todos = ref(TODOS.map((item) => ({ ...item })));
const doneCount = computed(() => todos.value.filter((item) => item.done).length);

const openEvents = EVENTS.filter((event) => event.status !== "已关闭").slice(0, 4);
const hotDeals = OPPORTUNITIES.slice(0, 4);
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
        <Button variant="secondary" leading-icon="QiCircleDownload">导出日报</Button>
        <Button leading-icon="QiAdd">新建商机</Button>
      </div>
    </header>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="待续约金额" value="¥5,182,000" delta="+12.4%" trend="up" hint="较上期" icon="QiTagVert" />
      <StatCard label="本月赢单率" value="62%" delta="+4.0pp" trend="up" hint="较上期" icon="QiMedal" />
      <StatCard label="待处置事件" value="4" delta="-3" trend="down" hint="较昨日" icon="QiWarningAlert" />
      <StatCard label="规则命中量" value="2,443" delta="-8.1%" trend="down" hint="近 7 天" icon="QiFilterFunnel" />
    </div>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <Panel title="今日待办" description="勾掉就消失，不写进历史" class="lg:col-span-2">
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
            <Checkbox v-model="item.done" :aria-label="item.title" />
            <span
              :class="
                cx(
                  'min-w-0 flex-1 truncate text-body-2-regular',
                  item.done ? 'text-text-tertiary line-through' : 'text-text-primary',
                )
              "
            >
              {{ item.title }}
            </span>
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
          <a href="/?view=tpl&t=opportunity" class="text-caption-1-medium text-accent-600 hover:underline">查看详情</a>
        </template>

        <ul>
          <li
            v-for="(deal, index) in hotDeals"
            :key="deal.id"
            :class="cx('flex items-center gap-3 px-4 py-3', index !== hotDeals.length - 1 && 'border-b border-separator-border')"
          >
            <Avatar size="md" color="neutral" :initials="deal.customer.slice(0, 1)" />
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
          <a href="/?view=tpl&t=events" class="text-caption-1-medium text-accent-600 hover:underline">全部</a>
        </template>

        <ul class="flex flex-col gap-3">
          <li v-for="event in openEvents" :key="event.id" class="flex gap-2.5">
            <span
              :class="
                cx(
                  'mt-1.5 size-2 shrink-0 rounded-full',
                  event.level === '高' ? 'bg-status-rose-text' : event.level === '中' ? 'bg-status-yellow-text' : 'bg-status-lime-text',
                )
              "
            />
            <div class="flex min-w-0 flex-1 flex-col gap-0.5">
              <span class="truncate text-body-2-regular text-text-primary">{{ event.title }}</span>
              <span class="truncate text-caption-1-regular text-text-tertiary">{{ event.customer }} · {{ event.occurredAt }}</span>
            </div>
          </li>
        </ul>

        <div class="mt-4 flex flex-col gap-2 border-t border-separator-border pt-3">
          <div class="flex items-center justify-between text-caption-1-regular text-text-tertiary">
            <span>本周处置完成率</span>
            <span class="tabular-nums">78%</span>
          </div>
          <Progress :value="78" size="sm" />
        </div>
      </Panel>
    </div>
  </AppShell>
</template>
