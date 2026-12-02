<script setup lang="ts">
import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import FormSection from "./_shared/FormSection.vue";
import Button from "@/components/button/Button.vue";
import Input from "@/components/input/Input.vue";
import Textarea from "@/components/textarea/Textarea.vue";
import Select from "@/components/select/Select.vue";
import NumberField from "@/components/number-field/NumberField.vue";
import RadioGroup from "@/components/radio/RadioGroup.vue";
import Radio from "@/components/radio/Radio.vue";
import Switch from "@/components/switch/Switch.vue";
import Chip from "@/components/chip/Chip.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import { toast } from "@/components/toast/store";

/**
 * 新建 / 编辑规则的整页表单。
 *
 * 为什么不是抽屉：条件组可以一直加，字段多了以后抽屉里只能滚动，右侧的
 * 「预计影响」也跟着看不见。整页表单把校验结果和影响面常驻在右栏，填一个
 * 数字就能立刻看到会命中多少账号。
 *
 * 保存条吸底 —— 表单有 5 段，滚到第 3 段时不该被迫滚回顶部才能提交。
 */
const name = ref("同一设备 10 分钟内多账号登录");
const code = ref("R-2087");
const scene = ref("账号安全");
const owner = ref("王小雨");
const note = ref("与 R-2011 互斥，命中本规则后不再重复计数。");

const metric = ref("login_accounts");
const aggregate = ref("distinct");
const window = ref("10m");
const threshold = ref(3);

const action = ref("verify");
const actionNote = ref("");

const scope = ref("tier");
const TIERS = [
  { key: "new", label: "新客（注册 < 30 天）", on: true },
  { key: "active", label: "活跃客户", on: true },
  { key: "vip", label: "高价值客户", on: false },
  { key: "silent", label: "沉默客户", on: false },
];
const tierState = ref<Record<string, boolean>>(Object.fromEntries(TIERS.map((t) => [t.key, t.on])));

/** 条件 2 单独一组状态：模板里内联写死会让下拉点了没反应。 */
const metric2 = ref("device_change");
const aggregate2 = ref("max");
const window2 = ref("1d");
const threshold2 = ref(60);

const switches = ref<Record<string, boolean>>({ review: true, pushFeishu: true, digest: false });

const sceneItems = [
  { value: "账号安全", label: "账号安全" },
  { value: "资金风险", label: "资金风险" },
  { value: "团伙识别", label: "团伙识别" },
  { value: "交易风险", label: "交易风险" },
];
const ownerItems = [
  { value: "王小雨", label: "王小雨" },
  { value: "李振东", label: "李振东" },
  { value: "周亦", label: "周亦" },
];
const metricItems = [
  { value: "login_accounts", label: "登录账号数" },
  { value: "login_fail", label: "登录失败次数" },
  { value: "withdraw_amount", label: "提现金额" },
  { value: "device_change", label: "设备变更次数" },
];
const aggregateItems = [
  { value: "distinct", label: "去重计数" },
  { value: "count", label: "计数" },
  { value: "sum", label: "求和" },
  { value: "max", label: "取最大值" },
];
const windowItems = [
  { value: "1m", label: "1 分钟" },
  { value: "10m", label: "10 分钟" },
  { value: "1h", label: "1 小时" },
  { value: "1d", label: "1 天" },
];

/** 提交前检查：三条必填项，都填了才能提交。 */
const checks = computed(() => [
  { label: "规则名称已填写", done: name.value.trim().length > 0 },
  { label: "至少一条判定条件", done: threshold.value > 0 },
  { label: "已选择处置动作", done: action.value !== "" },
]);
const ready = computed(() => checks.value.every((c) => c.done));

const selectedTiers = computed(() => TIERS.filter((t) => tierState.value[t.key]));

/** 右侧影响面：跟着阈值联动，让人有「改一个数会怎样」的直觉。 */
const impact = computed(() => {
  const base = 214;
  const factor = Math.max(0.12, 1 - (threshold.value - 3) * 0.22);
  const hits = Math.round(base * factor);
  return {
    hits,
    accounts: Math.round(hits * 0.45),
    falsePositive: (1.2 + Math.max(0, 3 - threshold.value) * 1.6).toFixed(1),
  };
});

function submit() {
  if (!ready.value) {
    toast.error("还有未填项", { description: "检查右栏的提交前检查。" });
    return;
  }
  toast.success("已提交审核", { description: "规则编号 R-2087，等待李振东复核。" });
}
</script>

<template>
  <AppShell active="rules" title="新建规则" crumb="规则台账">
    <header class="flex flex-wrap items-start justify-between gap-3">
      <div class="flex flex-col gap-1.5">
        <a
          href="/?view=tpl&t=rules"
          class="inline-flex w-fit items-center gap-1 text-caption-1-regular text-text-tertiary transition-colors hover:text-text-primary"
        >
          <QiIcon name="QiChevronLeft" cls="size-3.5" />
          规则台账
        </a>
        <div class="flex items-center gap-2">
          <h1 class="text-title-1-semibold text-text-primary">新建规则</h1>
          <Chip color="neutral" variant="caption">草稿</Chip>
        </div>
        <p class="text-body-2-regular text-text-secondary">
          保存后进入审核队列，复核通过才会在线上生效；生效起 24 小时内按影子模式运行。
        </p>
      </div>
      <p class="flex items-center gap-1.5 pt-1 text-caption-1-regular text-text-tertiary">
        <QiIcon name="QiClock" cls="size-3.5" />
        草稿已于 15:31 自动保存
      </p>
    </header>

    <div class="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_296px]">
      <div class="flex flex-col gap-5">
        <FormSection :index="1" title="基本信息" description="名称写清「谁在什么条件下做了什么」，后面排查靠它。">
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input v-model="name" label="规则名称" required class="sm:col-span-2" />
            <Input v-model="code" label="规则编号" disabled hint="系统生成，创建后不可修改" />
            <Select v-model="scene" label="所属场景" :items="sceneItems" />
            <Select v-model="owner" label="负责人" :items="ownerItems" />
            <Input :model-value="'李振东'" label="复核人" disabled hint="默认取场景负责人" />
            <Textarea
              v-model="note"
              label="说明"
              :rows="3"
              :max-length="200"
              show-count
              placeholder="补一句背景：为什么需要这条规则"
              class="sm:col-span-2"
            />
          </div>
        </FormSection>

        <FormSection :index="2" title="判定条件" description="多个条件时按「且」串联，任一不满足即跳出。">
          <template #action>
            <span class="text-caption-1-regular text-text-tertiary">2 个条件</span>
          </template>

          <div class="flex flex-col gap-3">
            <div class="rounded-xl border border-border-button-default bg-background-secondary-default p-3">
              <div class="mb-3 flex items-center justify-between">
                <span class="text-caption-1-medium text-text-secondary">条件 1</span>
                <button type="button" class="text-caption-1-regular text-text-tertiary hover:text-status-rose-text">
                  移除
                </button>
              </div>
              <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Select v-model="metric" :items="metricItems" label="指标" />
                <Select v-model="aggregate" :items="aggregateItems" label="聚合" />
                <Select v-model="window" :items="windowItems" label="窗口" />
                <NumberField v-model="threshold" label="阈值" :min="1" :max="99" />
              </div>
            </div>

            <div class="rounded-xl border border-border-button-default bg-background-secondary-default p-3">
              <div class="mb-3 flex items-center justify-between">
                <span class="text-caption-1-medium text-text-secondary">
                  条件 2
                  <span class="ms-1.5 rounded-sm bg-background-primary-default px-1.5 py-px text-caption-1-regular text-text-tertiary"
                    >且</span
                  >
                </span>
                <button type="button" class="text-caption-1-regular text-text-tertiary hover:text-status-rose-text">
                  移除
                </button>
              </div>
              <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Select v-model="metric2" :items="metricItems" label="指标" />
                <Select v-model="aggregate2" :items="aggregateItems" label="聚合" />
                <Select v-model="window2" :items="windowItems" label="窗口" />
                <NumberField v-model="threshold2" label="阈值" :min="1" :max="100" />
              </div>
            </div>

            <button
              type="button"
              class="flex h-9 items-center justify-center gap-1.5 rounded-xl border border-dashed border-border-button-default text-body-2-regular text-text-secondary transition-colors hover:border-border-button-hover hover:text-text-primary"
            >
              <QiIcon name="QiAdd" cls="size-4" />
              添加条件
            </button>
          </div>
        </FormSection>

        <FormSection :index="3" title="处置动作" description="命中后系统先做这一步，人工可以在事件页二次调整。">
          <div class="flex flex-col gap-5">
            <RadioGroup v-model="action">
              <div class="flex flex-col gap-2.5">
                <Radio value="observe">
                  <span class="flex flex-col gap-0.5">
                    <span class="text-body-2-medium">仅记录</span>
                    <span class="text-caption-1-regular text-text-tertiary">写入事件流，不打断用户操作</span>
                  </span>
                </Radio>
                <Radio value="verify">
                  <span class="flex flex-col gap-0.5">
                    <span class="text-body-2-medium">二次验证</span>
                    <span class="text-caption-1-regular text-text-tertiary">要求人脸或短信验证通过后继续</span>
                  </span>
                </Radio>
                <Radio value="limit">
                  <span class="flex flex-col gap-0.5">
                    <span class="text-body-2-medium">限流</span>
                    <span class="text-caption-1-regular text-text-tertiary">当前设备 30 分钟内只允许登录 1 个账号</span>
                  </span>
                </Radio>
                <Radio value="freeze">
                  <span class="flex flex-col gap-0.5">
                    <span class="text-body-2-medium">冻结账号</span>
                    <span class="text-caption-1-regular text-text-tertiary">需双人复核，解冻走人工工单</span>
                  </span>
                </Radio>
              </div>
            </RadioGroup>

            <Textarea
              v-model="actionNote"
              label="处置备注"
              :rows="2"
              placeholder="会写进处置记录，给后续接手的人看"
            />
          </div>
        </FormSection>

        <FormSection :index="4" title="生效范围" description="默认只对启用中的客户生效，白名单不受影响。">
          <div class="flex flex-col gap-5">
            <RadioGroup v-model="scope">
              <div class="flex flex-col gap-2.5">
                <Radio value="all">全部客户<span class="ms-1.5 text-caption-1-regular text-text-tertiary">约 12,480 个</span></Radio>
                <Radio value="tier">按客户分层</Radio>
                <Radio value="gray">仅灰度名单<span class="ms-1.5 text-caption-1-regular text-text-tertiary">1% 流量</span></Radio>
              </div>
            </RadioGroup>

            <div
              :class="
                cx(
                  'flex flex-wrap items-center gap-2 rounded-xl border border-border-button-default p-3 transition-opacity',
                  scope === 'tier' ? '' : 'pointer-events-none opacity-40',
                )
              "
            >
              <button
                v-for="tier in TIERS"
                :key="tier.key"
                type="button"
                :class="
                  cx(
                    'rounded-full border px-2.5 py-1 text-caption-1-medium transition-colors',
                    tierState[tier.key]
                      ? 'border-accent-500 bg-status-blue-background text-status-blue-text'
                      : 'border-border-button-default text-text-secondary hover:border-border-button-hover',
                  )
                "
                @click="tierState[tier.key] = !tierState[tier.key]"
              >
                {{ tier.label }}
              </button>
              <span class="ms-auto text-caption-1-regular text-text-tertiary">
                已选 {{ selectedTiers.length }} 个分层
              </span>
            </div>

            <div class="flex items-center justify-between gap-3 rounded-xl bg-background-tertiary-default px-3 py-2.5">
              <div class="flex flex-col gap-0.5">
                <span class="text-body-2-medium text-text-primary">14 个白名单客户</span>
                <span class="text-caption-1-regular text-text-tertiary">客户详情页标记为「免风控」，本条规则不会命中</span>
              </div>
              <Button size="small" variant="secondary">查看</Button>
            </div>
          </div>
        </FormSection>

        <FormSection :index="5" title="审核与通知" description="默认要求双人复核，紧急场景可临时关掉。">
          <ul class="flex flex-col divide-y divide-separator-border">
            <li
              v-for="item in [
                { key: 'review', label: '提交后需双人复核', desc: '由场景负责人以外的成员确认后才生效' },
                { key: 'pushFeishu', label: '命中时推送飞书群', desc: '风险-账号安全 群，单条规则每小时最多 20 条' },
                { key: 'digest', label: '每日汇总', desc: '每天 09:00 汇总命中与误报，发到负责人邮箱' },
              ]"
              :key="item.key"
              class="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div class="flex flex-col gap-0.5">
                <span class="text-body-2-medium text-text-primary">{{ item.label }}</span>
                <span class="text-caption-1-regular text-text-tertiary">{{ item.desc }}</span>
              </div>
              <Switch v-model="switches[item.key]" :aria-label="item.label" />
            </li>
          </ul>
        </FormSection>
      </div>

      <aside class="flex flex-col gap-4 lg:sticky lg:top-24">
        <section class="rounded-2xl border border-border-button-default bg-background-primary-default">
          <header class="border-b border-separator-border px-4 py-3">
            <p class="text-body-medium text-text-primary">提交前检查</p>
          </header>
          <ul class="flex flex-col gap-2.5 p-4">
            <li v-for="check in checks" :key="check.label" class="flex items-center gap-2">
              <span
                :class="
                  cx(
                    'flex size-4 shrink-0 items-center justify-center rounded-full',
                    check.done ? 'bg-status-lime-text text-text-white' : 'border border-border-checkbox-default',
                  )
                "
              >
                <QiIcon v-if="check.done" name="QiCharCheck" cls="size-2.5" />
              </span>
              <span
                :class="
                  cx('text-body-2-regular', check.done ? 'text-text-secondary' : 'text-text-tertiary')
                "
                >{{ check.label }}</span
              >
            </li>
          </ul>
        </section>

        <section class="rounded-2xl border border-border-button-default bg-background-primary-default">
          <header class="border-b border-separator-border px-4 py-3">
            <p class="text-body-medium text-text-primary">预计影响</p>
            <p class="mt-0.5 text-caption-1-regular text-text-tertiary">按近 7 天数据回放</p>
          </header>
          <dl class="grid grid-cols-2 divide-x divide-separator-border border-b border-separator-border">
            <div class="px-4 py-3">
              <dt class="text-caption-1-regular text-text-tertiary">命中次数</dt>
              <dd class="mt-1 text-title-3-semibold text-text-primary tabular-nums">{{ impact.hits }}</dd>
            </div>
            <div class="px-4 py-3">
              <dt class="text-caption-1-regular text-text-tertiary">涉及账号</dt>
              <dd class="mt-1 text-title-3-semibold text-text-primary tabular-nums">{{ impact.accounts }}</dd>
            </div>
          </dl>
          <div class="flex items-center justify-between gap-2 px-4 py-3">
            <span class="text-caption-1-regular text-text-secondary">误报预估</span>
            <Chip :color="Number(impact.falsePositive) > 4 ? 'yellow' : 'lime'" variant="caption">
              {{ impact.falsePositive }}%
            </Chip>
          </div>
          <p class="border-t border-separator-border px-4 py-3 text-caption-1-regular text-text-tertiary">
            阈值越低命中越多，误报也随之上升。建议先在灰度名单跑满 24 小时。
          </p>
        </section>
      </aside>
    </div>

    <div
      class="sticky bottom-0 z-20 -mx-6 -mb-6 flex items-center justify-between gap-3 border-t border-separator-border bg-background-primary-default px-6 py-3"
    >
      <p class="flex items-center gap-1.5 text-caption-1-regular text-text-tertiary">
        <QiIcon :name="ready ? 'QiCharCheck' : 'QiWarningAlert'" cls="size-3.5" />
        {{ ready ? "3 项检查已通过，可以提交" : "还有未填项，可先存草稿" }}
      </p>
      <div class="flex items-center gap-2">
        <Button variant="secondary" class="hidden sm:inline-flex">取消</Button>
        <Button variant="secondary">存为草稿</Button>
        <Button :disabled="!ready" @click="submit">提交审核</Button>
      </div>
    </div>
  </AppShell>
</template>
