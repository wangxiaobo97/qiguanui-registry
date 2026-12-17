<script setup lang="ts">
import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import Panel from "@/components/panel/Panel.vue";
import DetailPage from "@/components/detail-page/DetailPage.vue";
import Button from "@/components/button/Button.vue";
import IconButton from "@/components/button/IconButton.vue";
import Chip from "@/components/chip/Chip.vue";
import Avatar from "@/components/avatar/Avatar.vue";
import Tabs from "@/components/tabs/Tabs.vue";
import Progress from "@/components/progress/Progress.vue";
import Drawer from "@/components/drawer/Drawer.vue";
import Input from "@/components/input/Input.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import { toast } from "@/components/toast/store";
import { STAGES, OPPORTUNITIES, fmtMoney } from "./_shared/data";

/**
 * 商机详情：一张状态头卡 + 阶段进度 + 描述卡。
 */
const deal = ref({ ...OPPORTUNITIES[0] });
const currentStage = computed(() => Math.max(0, STAGES.indexOf(deal.value.stage)));
const tab = ref("overview");

const editOpen = ref(false);
const editAmount = ref(String(deal.value.amount));
const editWinRate = ref(String(deal.value.winRate));
const editNext = ref(deal.value.next);

function openEdit() {
  editAmount.value = String(deal.value.amount);
  editWinRate.value = String(deal.value.winRate);
  editNext.value = deal.value.next;
  editOpen.value = true;
}

function saveEdit() {
  const amt = Number(editAmount.value);
  const rate = Math.min(100, Math.max(0, Number(editWinRate.value)));
  if (!Number.isNaN(amt) && amt > 0) deal.value.amount = amt;
  if (!Number.isNaN(rate)) deal.value.winRate = rate;
  if (editNext.value.trim()) deal.value.next = editNext.value.trim();
  editOpen.value = false;
  toast.success("商机信息已更新");
}

function advanceStage() {
  const idx = currentStage.value;
  if (idx >= STAGES.length - 1) {
    toast.info("当前商机已处于最终阶段");
    return;
  }
  const nextStage = STAGES[idx + 1];
  deal.value.stage = nextStage;
  deal.value.winRate = Math.min(100, deal.value.winRate + 15);
  logs.value.unshift({
    time: "刚刚",
    title: `阶段推进到「${nextStage}」`,
    body: `由 ${deal.value.owner} 推进阶段，赢单概率同步更新至 ${deal.value.winRate}%。`,
    who: deal.value.owner,
    tone: "accent",
  });
  toast.success(`商机已推进至「${nextStage}」`);
}

function selectStage(stage: (typeof STAGES)[number]) {
  deal.value.stage = stage;
  toast.info(`已切换阶段至「${stage}」`);
}

function switchDeal(other: (typeof OPPORTUNITIES)[number]) {
  deal.value = { ...other };
  toast.info(`已切换到商机「${other.name}」`);
}

const nextActions = ref([
  { id: 1, text: "补齐私有化部署拓扑图", done: true },
  { id: 2, text: "规则数从 20 条调整为 30 条后重新核价", done: false },
  { id: 3, text: "12-04 前与采购确认付款节奏", done: false },
]);

function toggleNextAction(id: number) {
  const item = nextActions.value.find((a) => a.id === id);
  if (!item) return;
  item.done = !item.done;
  toast.success(item.done ? `已完成「${item.text}」` : `已重新打开「${item.text}」`);
}

const TABS = computed(() => [
  { value: "overview", label: "概览" },
  { value: "timeline", label: "跟进记录", count: logs.value.length },
  { value: "files", label: "附件", count: 3 },
  { value: "logs", label: "操作日志" },
]);

const FIELDS = computed(() => [
  { label: "客户名称", value: deal.value.customer },
  { label: "商机来源", value: "老客户增购" },
  { label: "预计签约", value: "2026-12-20" },
  { label: "负责人", value: deal.value.owner },
  { label: "产品线", value: "风控中台 / 规则引擎" },
  { label: "赢单概率", value: `${deal.value.winRate}%` },
  { label: "合同周期", value: "12 个月" },
  { label: "付款方式", value: "4 / 4 / 2 分期" },
]);

const CONTACTS = [
  { name: "张启明", role: "信息化部 · 主管", phone: "138****2043", main: true },
  { name: "刘珊", role: "采购部 · 经理", phone: "139****7712", main: false },
];

type Log = { time: string; title: string; body: string; who: string; tone: "accent" | "neutral" };
const logs = ref<Log[]>([
  { time: "12-02 09:40", title: "阶段推进到「方案」", body: "张启明确认下周二评审，方案需补一版私有化部署拓扑。", who: "王小雨", tone: "accent" },
  { time: "11-28 16:10", title: "提交初版报价", body: "98 万含 12 个月维保，对方要求把规则数从 20 条放到 30 条。", who: "王小雨", tone: "neutral" },
  { time: "11-24 10:05", title: "完成需求澄清", body: "确认三条硬指标：单机 500 TPS、规则热更新、审计留档 180 天。", who: "李振东", tone: "neutral" },
  { time: "11-19 14:30", title: "首次拜访", body: "由存量客户成功团队引荐，对接信息化部，现有系统为自研。", who: "王小雨", tone: "neutral" },
]);
</script>

<template>
  <AppShell active="opportunity" title="商机详情" crumb="客户">
    <!-- 头卡：是谁 → 什么状态 → 关键数字 → 主操作。骨架与间距来自 DetailPage。 -->
    <DetailPage
      :title="deal.name"
      :subtitle="`${deal.customer} · ${deal.id} · 最近更新 ${deal.updatedAt}`"
      avatar-text="中"
      :badges="[{ label: deal.stage, color: 'blue' }, { label: '进行中' }]"
    >
      <template #actions>
        <Button variant="secondary" leading-icon="QiPencil" @click="openEdit">编辑</Button>
        <Button leading-icon="QiArrowRight" @click="advanceStage">推进阶段</Button>
        <IconButton icon="QiMoreVert" label="更多操作" @click="toast.info('已复制商机分享链接')" />
      </template>

      <!-- 数字行整块走插槽：负责人这一格要带头像，四个字符串装不下 -->
      <template #stats>
        <div class="flex flex-col gap-0.5">
          <span class="text-caption-1-regular text-text-tertiary">预计金额</span>
          <span class="text-title-3-semibold tabular-nums text-text-primary">{{ fmtMoney(deal.amount) }}</span>
        </div>
        <div class="flex flex-col gap-0.5">
          <span class="text-caption-1-regular text-text-tertiary">赢单概率</span>
          <span class="flex items-baseline gap-1">
            <span class="text-title-3-semibold tabular-nums text-text-primary">{{ deal.winRate }}</span>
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
      </template>

      <!-- 阶段进度：七个环节，已完成打勾、当前加环、未到置灰 -->
      <Panel title="阶段进度" :description="`第 ${currentStage + 1} / ${STAGES.length} 步 · 售前流程`">
        <template #action>
          <span class="text-caption-1-regular text-text-tertiary">平均停留 3.2 天</span>
        </template>

        <ol class="flex items-start">
          <li v-for="(stage, index) in STAGES" :key="stage" class="flex min-w-0 flex-1 items-start">
            <button
              type="button"
              class="flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-2"
              @click="selectStage(stage)"
            >
              <span
                :class="
                  cx(
                    'flex size-7 items-center justify-center rounded-full border text-caption-1-semibold tabular-nums transition-colors',
                    index < currentStage
                      ? 'border-accent-500 bg-accent-500 text-text-white'
                      : index === currentStage
                        ? 'border-accent-500 bg-background-primary-default text-accent-600 ring-4 ring-accent-100'
                        : 'border-border-button-default bg-background-primary-default text-text-tertiary hover:border-border-button-hover',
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
            </button>

            <span
              v-if="index < STAGES.length - 1"
              :class="cx('mt-3.5 h-px min-w-4 flex-1', index < currentStage ? 'bg-accent-500' : 'bg-separator-border')"
            />
          </li>
        </ol>

        <div class="mt-5 flex flex-wrap items-center gap-3 rounded-xl bg-background-inner-default px-3 py-2.5">
          <Progress :value="((currentStage + 1) / STAGES.length) * 100" size="sm" class="w-40" />
          <p class="text-caption-1-regular text-text-secondary">
            当前停留在「{{ deal.stage }}」已 4 天，方案评审定在 12-05。
          </p>
        </div>
      </Panel>

      <!--
        标签栏整宽放在两栏之上。原来它塞在左栏里，右栏的卡片就没有对齐的起点，
        视觉上像左栏多长出来一行 —— 标签是页面级的，不属于某一栏。
      -->
      <Tabs v-model="tab" :tabs="TABS" />

      <div class="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div class="flex flex-col gap-5">
          <template v-if="tab === 'overview'">
            <Panel title="基本信息">
              <!--
                label 定宽、值左对齐。原来是 justify-between 把值顶到右边，
                值和下一列的 label 只隔十几像素，「中电鸿信信息科技 商机来源」
                连成一片，读不出哪半截属于谁。
              -->
              <dl class="grid grid-cols-1 gap-x-8 gap-y-3.5 sm:grid-cols-2">
                <div v-for="field in FIELDS" :key="field.label" class="flex items-baseline gap-3">
                  <dt class="w-14 shrink-0 text-caption-1-regular text-text-tertiary">{{ field.label }}</dt>
                  <dd class="min-w-0 flex-1 truncate text-body-2-regular text-text-primary">{{ field.value }}</dd>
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
              <li v-for="(log, index) in logs" :key="`${log.time}-${index}`" class="flex gap-3">
                <div class="flex flex-col items-center">
                  <span
                    :class="
                      cx(
                        'mt-1 size-2.5 shrink-0 rounded-full border-2',
                        log.tone === 'accent' ? 'border-accent-500 bg-accent-500' : 'border-border-button-default bg-background-primary-default',
                      )
                    "
                  />
                  <span v-if="index !== logs.length - 1" class="w-px flex-1 bg-separator-border" />
                </div>
                <div :class="cx('flex min-w-0 flex-1 flex-col gap-1', index !== logs.length - 1 && 'pb-5')">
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
                <span class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-background-inner-default">
                  <QiIcon name="QiFileText" cls="size-4 text-foreground-icon-secondary" />
                </span>
                <span class="min-w-0 flex-1 truncate text-body-2-regular text-text-primary">{{ file }}</span>
                <IconButton icon="QiCircleDownload" size="small" label="下载" @click="toast.success(`开始下载「${file}」`)" />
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
          <Panel title="下一步动作" description="点击可切换完成状态">
            <ol class="flex flex-col gap-3">
              <li v-for="act in nextActions" :key="act.id">
                <button
                  type="button"
                  class="flex w-full cursor-pointer items-start gap-2.5 text-left"
                  @click="toggleNextAction(act.id)"
                >
                  <QiIcon
                    :name="act.done ? 'QiCircleCheck' : 'QiClock'"
                    :cls="cx('mt-0.5 size-4 shrink-0', act.done ? 'text-status-lime-text' : 'text-text-tertiary')"
                  />
                  <span :class="cx('text-body-2-regular', act.done ? 'text-text-tertiary line-through' : 'text-text-secondary')">
                    {{ act.text }}
                  </span>
                </button>
              </li>
            </ol>
          </Panel>

          <Panel title="同客户其他商机" description="点击切换查看">
            <ul class="flex flex-col gap-2">
              <li v-for="other in OPPORTUNITIES.slice(1, 3)" :key="other.id">
                <button
                  type="button"
                  class="flex w-full cursor-pointer flex-col gap-0.5 rounded-lg p-1.5 text-left transition-colors hover:bg-background-secondary-default"
                  @click="switchDeal(other)"
                >
                  <span class="truncate text-body-2-medium text-text-primary">{{ other.name }}</span>
                  <span class="text-caption-1-regular text-text-tertiary">{{ other.stage }} · {{ fmtMoney(other.amount) }}</span>
                </button>
              </li>
            </ul>
          </Panel>
        </div>
      </div>
    </DetailPage>

    <Drawer v-model:open="editOpen" title="编辑商机信息" size="md">
      <div class="flex flex-col gap-4">
        <Input v-model="editAmount" label="预计金额（元）" />
        <Input v-model="editWinRate" label="赢单概率（%）" />
        <Input v-model="editNext" label="下一步计划" />
      </div>
      <template #footer>
        <Button variant="secondary" @click="editOpen = false">取消</Button>
        <Button @click="saveEdit">保存修改</Button>
      </template>
    </Drawer>
  </AppShell>
</template>
