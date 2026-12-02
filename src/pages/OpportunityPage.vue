<script setup lang="ts">
import { ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import Panel from "./_shared/Panel.vue";
import Button from "@/components/button/Button.vue";
import IconButton from "@/components/button/IconButton.vue";
import Chip from "@/components/chip/Chip.vue";
import Avatar from "@/components/avatar/Avatar.vue";
import Tabs from "@/components/tabs/Tabs.vue";
import Progress from "@/components/progress/Progress.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import { STAGES, OPPORTUNITIES, fmtMoney } from "./_shared/data";

/**
 * 商机详情：一张状态头卡 + 阶段进度 + 描述卡。
 *
 * 详情页最难的是「信息很多但不能平铺」。这里按「是谁 → 到哪一步 → 细节」
 * 三层往下排，右列固定放跟进记录，因为那块是越用越长的。
 */
const deal = OPPORTUNITIES[0];
const currentStage = STAGES.indexOf(deal.stage);
const tab = ref("overview");

const TABS = [
  { value: "overview", label: "概览" },
  { value: "timeline", label: "跟进记录", count: 6 },
  { value: "files", label: "附件", count: 3 },
  { value: "logs", label: "操作日志" },
];

const FIELDS = [
  { label: "客户名称", value: "中电鸿信信息科技" },
  { label: "商机来源", value: "老客户增购" },
  { label: "预计签约", value: "2026-12-20" },
  { label: "负责人", value: "王小雨" },
  { label: "产品线", value: "风控中台 / 规则引擎" },
  { label: "赢单概率", value: `${deal.winRate}%` },
  { label: "合同周期", value: "12 个月" },
  { label: "付款方式", value: "4 / 4 / 2 分期" },
];

const CONTACTS = [
  { name: "张启明", role: "信息化部 · 主管", phone: "138****2043", main: true },
  { name: "刘珊", role: "采购部 · 经理", phone: "139****7712", main: false },
];

type Log = { time: string; title: string; body: string; who: string; tone: "accent" | "neutral" };
const LOGS: Log[] = [
  { time: "12-02 09:40", title: "阶段推进到「方案」", body: "张启明确认下周二评审，方案需补一版私有化部署拓扑。", who: "王小雨", tone: "accent" },
  { time: "11-28 16:10", title: "提交初版报价", body: "98 万含 12 个月维保，对方要求把规则数从 20 条放到 30 条。", who: "王小雨", tone: "neutral" },
  { time: "11-24 10:05", title: "完成需求澄清", body: "确认三条硬指标：单机 500 TPS、规则热更新、审计留档 180 天。", who: "李振东", tone: "neutral" },
  { time: "11-19 14:30", title: "首次拜访", body: "由存量客户成功团队引荐，对接信息化部，现有系统为自研。", who: "王小雨", tone: "neutral" },
];
</script>

<template>
  <AppShell active="opportunity" title="商机详情" crumb="客户">
    <!-- 状态头卡：一行放完身份、金额、负责人与主操作 -->
    <section class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div class="flex min-w-0 items-start gap-3">
          <span class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-background-secondary-default text-title-3-semibold text-text-secondary">
            中
          </span>
          <div class="flex min-w-0 flex-col gap-1">
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="text-title-2-semibold text-text-primary">{{ deal.name }}</h1>
              <Chip color="blue" variant="caption">{{ deal.stage }}</Chip>
              <Chip color="neutral" variant="caption">进行中</Chip>
            </div>
            <p class="text-body-2-regular text-text-secondary">
              {{ deal.customer }} · {{ deal.id }} · 最近更新 {{ deal.updatedAt }}
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <Button variant="secondary" leading-icon="QiPencil">编辑</Button>
          <Button leading-icon="QiArrowRight">推进阶段</Button>
          <IconButton icon="QiMoreVert" label="更多操作" />
        </div>
      </div>

      <div class="grid grid-cols-2 gap-4 border-t border-separator-border pt-4 md:grid-cols-4">
        <div class="flex flex-col gap-0.5">
          <span class="text-caption-1-regular text-text-tertiary">预计金额</span>
          <span class="text-title-3-semibold text-text-primary tabular-nums">{{ fmtMoney(deal.amount) }}</span>
        </div>
        <div class="flex flex-col gap-0.5">
          <span class="text-caption-1-regular text-text-tertiary">赢单概率</span>
          <span class="flex items-baseline gap-1">
            <span class="text-title-3-semibold text-text-primary tabular-nums">{{ deal.winRate }}</span>
            <span class="text-caption-1-regular text-text-tertiary">%</span>
          </span>
        </div>
        <div class="flex flex-col gap-0.5">
          <span class="text-caption-1-regular text-text-tertiary">负责人</span>
          <span class="flex items-center gap-1.5">
            <Avatar size="xs" color="blue" initials="王" />
            <span class="text-body-2-medium text-text-primary">{{ deal.owner }}</span>
          </span>
        </div>
        <div class="flex flex-col gap-0.5">
          <span class="text-caption-1-regular text-text-tertiary">下一步</span>
          <span class="truncate text-body-2-medium text-text-primary">{{ deal.next }}</span>
        </div>
      </div>
    </section>

    <!-- 阶段进度：七个环节，已完成打勾、当前加环、未到置灰 -->
    <Panel title="阶段进度" :description="`第 ${currentStage + 1} / ${STAGES.length} 步 · 售前流程`">
      <template #action>
        <span class="text-caption-1-regular text-text-tertiary">平均停留 3.2 天</span>
      </template>

      <ol class="flex items-start">
        <li v-for="(stage, index) in STAGES" :key="stage" class="flex min-w-0 flex-1 items-start">
          <div class="flex min-w-0 flex-1 flex-col items-center gap-2">
            <span
              :class="
                cx(
                  'flex size-7 items-center justify-center rounded-full border text-caption-1-semibold tabular-nums',
                  index < currentStage
                    ? 'border-accent-500 bg-accent-500 text-text-white'
                    : index === currentStage
                      ? 'border-accent-500 bg-background-primary-default text-accent-600 ring-4 ring-accent-100'
                      : 'border-border-button-default bg-background-primary-default text-text-tertiary',
                )
              "
            >
              <QiIcon v-if="index < currentStage" name="QiCharCheck" cls="size-3.5" />
              <template v-else>{{ index + 1 }}</template>
            </span>
            <span
              :class="
                cx(
                  'truncate text-caption-1-medium',
                  index <= currentStage ? 'text-text-primary' : 'text-text-tertiary',
                )
              "
            >
              {{ stage }}
            </span>
          </div>

          <span
            v-if="index < STAGES.length - 1"
            :class="cx('mt-3.5 h-px min-w-4 flex-1', index < currentStage ? 'bg-accent-500' : 'bg-separator-border')"
          />
        </li>
      </ol>

      <div class="mt-5 flex flex-wrap items-center gap-3 rounded-xl bg-background-tertiary-default px-3 py-2.5">
        <Progress :value="((currentStage + 1) / STAGES.length) * 100" size="sm" class="w-40" />
        <p class="text-caption-1-regular text-text-secondary">
          当前停留在「{{ deal.stage }}」已 4 天，方案评审定在 12-05。
        </p>
      </div>
    </Panel>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <div class="flex flex-col gap-5 lg:col-span-2">
        <Tabs v-model="tab" :tabs="TABS" />

        <template v-if="tab === 'overview'">
          <Panel title="基本信息">
            <dl class="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
              <div v-for="field in FIELDS" :key="field.label" class="flex items-baseline justify-between gap-3 border-b border-separator-border pb-2.5 last:border-b-0">
                <dt class="shrink-0 text-caption-1-regular text-text-tertiary">{{ field.label }}</dt>
                <dd class="min-w-0 truncate text-body-2-regular text-text-primary">{{ field.value }}</dd>
              </div>
            </dl>
          </Panel>

          <Panel title="联系人">
            <ul class="flex flex-col divide-y divide-separator-border">
              <li v-for="contact in CONTACTS" :key="contact.name" class="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                <Avatar size="md" :color="contact.main ? 'blue' : 'neutral'" :initials="contact.name.slice(0, 1)" />
                <div class="flex min-w-0 flex-1 flex-col">
                  <span class="flex items-center gap-1.5">
                    <span class="text-body-2-medium text-text-primary">{{ contact.name }}</span>
                    <Chip v-if="contact.main" color="blue" variant="caption">主联系人</Chip>
                  </span>
                  <span class="text-caption-1-regular text-text-tertiary">{{ contact.role }}</span>
                </div>
                <span class="text-caption-1-regular text-text-secondary tabular-nums">{{ contact.phone }}</span>
              </li>
            </ul>
          </Panel>
        </template>

        <Panel v-else-if="tab === 'timeline'" title="跟进记录" description="按时间倒序">
          <ol class="flex flex-col">
            <li v-for="(log, index) in LOGS" :key="log.time" class="flex gap-3">
              <div class="flex flex-col items-center">
                <span
                  :class="
                    cx(
                      'mt-1 size-2.5 shrink-0 rounded-full border-2',
                      log.tone === 'accent' ? 'border-accent-500 bg-accent-500' : 'border-border-button-default bg-background-primary-default',
                    )
                  "
                />
                <span v-if="index !== LOGS.length - 1" class="w-px flex-1 bg-separator-border" />
              </div>
              <div :class="cx('flex min-w-0 flex-1 flex-col gap-1', index !== LOGS.length - 1 && 'pb-5')">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-body-2-medium text-text-primary">{{ log.title }}</span>
                  <span class="text-caption-1-regular text-text-tertiary tabular-nums">{{ log.time }}</span>
                </div>
                <p class="text-body-2-regular text-text-secondary">{{ log.body }}</p>
                <span class="text-caption-1-regular text-text-tertiary">由 {{ log.who }} 记录</span>
              </div>
            </li>
          </ol>
        </Panel>

        <Panel v-else-if="tab === 'files'" title="附件" description="3 个文件">
          <ul class="flex flex-col divide-y divide-separator-border">
            <li v-for="file in ['方案评审稿 v2.pdf', '私有化部署拓扑.png', '报价单 2026-11.xlsx']" :key="file" class="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
              <span class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-background-tertiary-default">
                <QiIcon name="QiFileText" cls="size-4 text-foreground-icon-secondary" />
              </span>
              <span class="min-w-0 flex-1 truncate text-body-2-regular text-text-primary">{{ file }}</span>
              <IconButton icon="QiCircleDownload" size="small" label="下载" />
            </li>
          </ul>
        </Panel>

        <Panel v-else title="操作日志" description="仅保留 180 天">
          <ul class="flex flex-col gap-2.5">
            <li v-for="line in ['12-02 09:40 王小雨 把阶段改为「方案」', '11-28 16:10 王小雨 上传「报价单 2026-11.xlsx」', '11-24 10:05 李振东 新增 3 条需求', '11-19 14:30 王小雨 创建商机']" :key="line" class="text-body-2-regular text-text-secondary">
              {{ line }}
            </li>
          </ul>
        </Panel>
      </div>

      <div class="flex flex-col gap-5">
        <Panel title="下一步动作" description="来自系统建议">
          <ol class="flex flex-col gap-3">
            <li class="flex gap-2.5">
              <QiIcon name="QiCircleCheck" cls="size-4 shrink-0 text-status-lime-text" />
              <span class="text-body-2-regular text-text-secondary">补齐私有化部署拓扑图</span>
            </li>
            <li class="flex gap-2.5">
              <QiIcon name="QiCircleWarning" cls="size-4 shrink-0 text-status-yellow-text" />
              <span class="text-body-2-regular text-text-secondary">规则数从 20 条调整为 30 条后重新核价</span>
            </li>
            <li class="flex gap-2.5">
              <QiIcon name="QiClock" cls="size-4 shrink-0 text-text-tertiary" />
              <span class="text-body-2-regular text-text-secondary">12-04 前与采购确认付款节奏</span>
            </li>
          </ol>
        </Panel>

        <Panel title="同客户其他商机" description="2 条">
          <ul class="flex flex-col gap-3">
            <li v-for="other in OPPORTUNITIES.slice(1, 3)" :key="other.id" class="flex flex-col gap-0.5">
              <span class="truncate text-body-2-medium text-text-primary">{{ other.name }}</span>
              <span class="text-caption-1-regular text-text-tertiary">{{ other.stage }} · {{ fmtMoney(other.amount) }}</span>
            </li>
          </ul>
        </Panel>
      </div>
    </div>
  </AppShell>
</template>
