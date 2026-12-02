<script setup lang="ts">
import AppShell from "./_shared/AppShell.vue";
import Button from "@/components/button/Button.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";

/**
 * 移动端布局：三屏实物参照。
 *
 * 桌面版直接把侧栏藏掉是不够的 —— 340 宽下表格会横向溢出、抽屉会盖住
 * 整个屏幕还没法返回、工具栏的四个筛选器挤成一行。所以移动端要换三件
 * 东西：侧栏换成底栏、表格换成卡片、抽屉换成整页。
 *
 * 这里按 340×690 画了三台，内容是真组件渲染的，不是截图。
 */
const KPIS = [
  { label: "待办", value: "12", tone: "text-text-primary", note: "3 条超时" },
  { label: "高风险", value: "3", tone: "text-status-rose-text", note: "待处置" },
  { label: "今日命中", value: "214", tone: "text-text-primary", note: "较昨日 +8%" },
  { label: "误报率", value: "1.8%", tone: "text-text-primary", note: "目标 ≤2%" },
];

const TODOS = [
  { title: "大额提现待复核", meta: "12 分钟前 · 资金风险", level: "bg-status-rose-text" },
  { title: "设备异常登录 3 个账号", meta: "32 分钟前 · 账号安全", level: "bg-status-rose-text" },
  { title: "策略 P-07 命中率跌破 60%", meta: "1 小时前 · 策略", level: "bg-status-yellow-text" },
];

const RULES = [
  { name: "同一设备 10 分钟多账号登录", code: "R-2087", scene: "账号安全", hit: "1,204", on: true },
  { name: "大额提现前二次验证", code: "R-2011", scene: "资金风险", hit: "386", on: true },
  { name: "新设备首次登录提醒", code: "R-1962", scene: "账号安全", hit: "92", on: false },
];

const STAGES = ["初步接触", "需求调研", "方案确认", "商务谈判", "签约"];
const CURRENT_STAGE = 2;
</script>

<template>
  <AppShell active="mobile" title="移动端布局" crumb="基础规范">
    <header class="flex flex-col gap-1">
      <h1 class="text-title-1-semibold text-text-primary">移动端布局</h1>
      <p class="text-body-2-regular text-text-secondary">
        侧栏换成底部导航，表格换成卡片列表，抽屉换成整页。登录页、详情页、列表页三种形态。
      </p>
    </header>

    <div class="flex flex-wrap items-start justify-center gap-6 pt-2">
      <!-- 屏 1：工作台 -->
      <figure class="flex flex-col items-center gap-3">
        <div class="rounded-[38px] border-[9px] border-[#15161a] bg-[#15161a] shadow-lg">
          <div class="relative h-[690px] w-[340px] overflow-hidden rounded-[29px] bg-background-page">
            <!-- 状态栏 -->
            <div class="flex h-9 items-center justify-between px-5 text-[10px] font-medium text-text-primary">
              <span class="tabular-nums">9:41</span>
              <span class="flex items-center gap-1.5">
                <span class="flex items-end gap-px">
                  <span class="h-1 w-0.5 rounded-sm bg-text-primary" />
                  <span class="h-1.5 w-0.5 rounded-sm bg-text-primary" />
                  <span class="h-2 w-0.5 rounded-sm bg-text-primary" />
                  <span class="h-2.5 w-0.5 rounded-sm bg-text-primary" />
                </span>
                <span class="h-2.5 w-5 rounded-[3px] border border-text-primary/40 p-px">
                  <span class="block h-full w-3/4 rounded-[1px] bg-text-primary" />
                </span>
              </span>
            </div>

            <div class="flex items-center justify-between px-4 pb-3 pt-1">
              <div class="flex flex-col">
                <p class="text-[17px] font-semibold text-text-primary">工作台</p>
                <p class="text-[11px] text-text-tertiary">12 月 2 日 周三 · 王小雨</p>
              </div>
              <span class="relative flex size-8 items-center justify-center rounded-full bg-background-primary-default">
                <QiIcon name="QiBell" cls="size-4 text-foreground-icon-secondary" />
                <span class="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-status-rose-text" />
              </span>
            </div>

            <div class="grid grid-cols-2 gap-2 px-4">
              <div
                v-for="kpi in KPIS"
                :key="kpi.label"
                class="rounded-xl border border-border-button-default bg-background-primary-default p-2.5"
              >
                <p class="text-[11px] text-text-tertiary">{{ kpi.label }}</p>
                <p :class="cx('mt-0.5 text-[20px] font-semibold leading-none tabular-nums', kpi.tone)">
                  {{ kpi.value }}
                </p>
                <p class="mt-1 text-[10px] text-text-tertiary">{{ kpi.note }}</p>
              </div>
            </div>

            <div class="mt-3 px-4">
              <div class="flex items-center justify-between">
                <p class="text-[13px] font-medium text-text-primary">待处置</p>
                <span class="text-[11px] text-accent-600">全部 12 条</span>
              </div>
              <ul
                class="mt-2 divide-y divide-separator-border overflow-hidden rounded-xl border border-border-button-default bg-background-primary-default"
              >
                <li v-for="todo in TODOS" :key="todo.title" class="flex items-start gap-2 px-3 py-2.5">
                  <span :class="cx('mt-1.5 size-1.5 shrink-0 rounded-full', todo.level)" />
                  <div class="flex min-w-0 flex-col gap-0.5">
                    <span class="truncate text-[12px] font-medium text-text-primary">{{ todo.title }}</span>
                    <span class="text-[10px] text-text-tertiary">{{ todo.meta }}</span>
                  </div>
                </li>
              </ul>
            </div>

            <!-- 屏内底部导航 -->
            <nav
              class="absolute inset-x-0 bottom-0 flex h-14 items-stretch border-t border-separator-border bg-background-primary-default"
            >
              <span
                v-for="tab in [
                  { label: '工作台', icon: 'QiMenu', on: true },
                  { label: '客户', icon: 'QiCircleUser', on: false },
                  { label: '风控', icon: 'QiFilterFunnel', on: false },
                  { label: '通知', icon: 'QiBell', on: false },
                  { label: '我的', icon: 'QiLock', on: false },
                ]"
                :key="tab.label"
                :class="cx('flex flex-1 flex-col items-center justify-center gap-0.5', tab.on ? 'text-accent-600' : 'text-text-tertiary')"
              >
                <QiIcon :name="tab.icon" cls="size-5" />
                <span class="text-[10px] leading-3" :class="tab.on ? 'font-medium' : ''">{{ tab.label }}</span>
              </span>
            </nav>
          </div>
        </div>
        <figcaption class="flex flex-col items-center gap-0.5">
          <span class="text-body-2-medium text-text-primary">工作台</span>
          <span class="text-caption-1-regular text-text-tertiary">KPI 两列 + 待办列表 + 底栏</span>
        </figcaption>
      </figure>

      <!-- 屏 2：规则台账 -->
      <figure class="flex flex-col items-center gap-3">
        <div class="rounded-[38px] border-[9px] border-[#15161a] bg-[#15161a] shadow-lg">
          <div class="relative h-[690px] w-[340px] overflow-hidden rounded-[29px] bg-background-page">
            <div class="flex h-9 items-center justify-between px-5 text-[10px] font-medium text-text-primary">
              <span class="tabular-nums">9:41</span>
              <span class="flex items-center gap-1.5">
                <span class="flex items-end gap-px">
                  <span class="h-1 w-0.5 rounded-sm bg-text-primary" />
                  <span class="h-1.5 w-0.5 rounded-sm bg-text-primary" />
                  <span class="h-2 w-0.5 rounded-sm bg-text-primary" />
                  <span class="h-2.5 w-0.5 rounded-sm bg-text-primary" />
                </span>
                <span class="h-2.5 w-5 rounded-[3px] border border-text-primary/40 p-px">
                  <span class="block h-full w-3/4 rounded-[1px] bg-text-primary" />
                </span>
              </span>
            </div>

            <div class="flex items-center justify-between px-4 pb-2 pt-1">
              <p class="text-[17px] font-semibold text-text-primary">规则台账</p>
              <div class="flex items-center gap-1">
                <span class="flex size-8 items-center justify-center rounded-full bg-background-primary-default">
                  <QiIcon name="QiFilterFunnel" cls="size-4 text-foreground-icon-secondary" />
                </span>
                <span class="flex size-8 items-center justify-center rounded-full bg-background-primary-default">
                  <QiIcon name="QiAdd" cls="size-4 text-foreground-icon-secondary" />
                </span>
              </div>
            </div>

            <div class="px-4">
              <label
                class="flex h-9 items-center gap-2 rounded-full border border-border-button-default bg-background-primary-default px-3"
              >
                <QiIcon name="QiSearch" cls="size-4 shrink-0 text-text-tertiary" />
                <span class="text-[12px] text-text-tertiary">搜索规则名或编号</span>
              </label>
            </div>

            <div class="mt-2.5 flex gap-1.5 overflow-hidden px-4">
              <span
                v-for="chip in ['全部 38', '账号安全', '资金风险', '团伙识别']"
                :key="chip"
                :class="
                  cx(
                    'shrink-0 rounded-full px-2.5 py-1 text-[11px]',
                    chip.startsWith('全部')
                      ? 'bg-text-primary text-text-white'
                      : 'border border-border-button-default bg-background-primary-default text-text-secondary',
                  )
                "
                >{{ chip }}</span
              >
            </div>

            <div class="mt-3 flex flex-col gap-2 px-4">
              <div
                v-for="rule in RULES"
                :key="rule.code"
                class="rounded-xl border border-border-button-default bg-background-primary-default p-3"
              >
                <div class="flex items-start gap-2">
                  <div class="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span class="text-[12.5px] font-medium leading-4 text-text-primary">{{ rule.name }}</span>
                    <span class="text-[10px] text-text-tertiary">{{ rule.code }}</span>
                  </div>
                  <span
                    :class="
                      cx(
                        'mt-0.5 h-4 w-7 shrink-0 rounded-full p-0.5 transition-colors',
                        rule.on ? 'bg-accent-500' : 'bg-background-tertiary-default',
                      )
                    "
                  >
                    <span
                      :class="
                        cx('block size-3 rounded-full bg-white shadow-sm transition-transform', rule.on ? 'translate-x-3' : '')
                      "
                    />
                  </span>
                </div>
                <div class="mt-2 flex items-center gap-2">
                  <span class="rounded-sm bg-background-tertiary-default px-1.5 py-px text-[10px] text-text-secondary">{{
                    rule.scene
                  }}</span>
                  <span class="text-[10px] text-text-tertiary">近 30 天命中 {{ rule.hit }}</span>
                  <span class="ms-auto text-[10px] text-accent-600">编辑</span>
                </div>
              </div>
            </div>

            <nav
              class="absolute inset-x-0 bottom-0 flex h-14 items-stretch border-t border-separator-border bg-background-primary-default"
            >
              <span
                v-for="tab in [
                  { label: '工作台', icon: 'QiMenu', on: false },
                  { label: '客户', icon: 'QiCircleUser', on: false },
                  { label: '风控', icon: 'QiFilterFunnel', on: true },
                  { label: '通知', icon: 'QiBell', on: false },
                  { label: '我的', icon: 'QiLock', on: false },
                ]"
                :key="tab.label"
                :class="cx('flex flex-1 flex-col items-center justify-center gap-0.5', tab.on ? 'text-accent-600' : 'text-text-tertiary')"
              >
                <QiIcon :name="tab.icon" cls="size-5" />
                <span class="text-[10px] leading-3" :class="tab.on ? 'font-medium' : ''">{{ tab.label }}</span>
              </span>
            </nav>
          </div>
        </div>
        <figcaption class="flex flex-col items-center gap-0.5">
          <span class="text-body-2-medium text-text-primary">规则台账</span>
          <span class="text-caption-1-regular text-text-tertiary">搜索 + 横向筛选 + 卡片列表</span>
        </figcaption>
      </figure>

      <!-- 屏 3：商机详情 -->
      <figure class="flex flex-col items-center gap-3">
        <div class="rounded-[38px] border-[9px] border-[#15161a] bg-[#15161a] shadow-lg">
          <div class="relative h-[690px] w-[340px] overflow-hidden rounded-[29px] bg-background-page">
            <div class="flex h-9 items-center justify-between px-5 text-[10px] font-medium text-text-primary">
              <span class="tabular-nums">9:41</span>
              <span class="flex items-center gap-1.5">
                <span class="flex items-end gap-px">
                  <span class="h-1 w-0.5 rounded-sm bg-text-primary" />
                  <span class="h-1.5 w-0.5 rounded-sm bg-text-primary" />
                  <span class="h-2 w-0.5 rounded-sm bg-text-primary" />
                  <span class="h-2.5 w-0.5 rounded-sm bg-text-primary" />
                </span>
                <span class="h-2.5 w-5 rounded-[3px] border border-text-primary/40 p-px">
                  <span class="block h-full w-3/4 rounded-[1px] bg-text-primary" />
                </span>
              </span>
            </div>

            <div class="flex items-center gap-1 px-4 pb-2 pt-1">
              <QiIcon name="QiChevronLeft" cls="size-5 text-text-primary" />
              <p class="text-[15px] font-semibold text-text-primary">商机详情</p>
              <span class="ms-auto flex size-8 items-center justify-center rounded-full bg-background-primary-default">
                <QiIcon name="QiMoreVert" cls="size-4 text-foreground-icon-secondary" />
              </span>
            </div>

            <div class="mx-4 rounded-2xl border border-border-button-default bg-background-primary-default p-3.5">
              <div class="flex items-start gap-2">
                <div class="flex min-w-0 flex-1 flex-col gap-1">
                  <span class="text-[15px] font-semibold leading-5 text-text-primary">中电鸿信 · 智慧园区二期</span>
                  <span class="text-[11px] text-text-tertiary">中电鸿信 · 战略客户 · 跟进 18 天</span>
                </div>
                <span class="shrink-0 rounded-md bg-status-blue-background px-1.5 py-0.5 text-[10px] font-medium text-status-blue-text"
                  >方案确认</span
                >
              </div>

              <div class="mt-3 flex items-end gap-2 border-t border-separator-border pt-3">
                <span class="text-[22px] font-semibold leading-none text-text-primary tabular-nums">¥860,000</span>
                <span class="pb-0.5 text-[10px] text-text-tertiary">预估合同额 · 70% 把握</span>
              </div>
            </div>

            <div class="mx-4 mt-3 rounded-2xl border border-border-button-default bg-background-primary-default p-3.5">
              <div class="flex items-center justify-between">
                <p class="text-[12px] font-medium text-text-primary">阶段</p>
                <span class="text-[10px] text-text-tertiary">3 / 5</span>
              </div>
              <div class="mt-2.5 flex gap-1">
                <span
                  v-for="(stage, i) in STAGES"
                  :key="stage"
                  :class="
                    cx(
                      'h-1 flex-1 rounded-full',
                      i <= CURRENT_STAGE ? 'bg-accent-500' : 'bg-background-tertiary-default',
                    )
                  "
                />
              </div>
              <div class="mt-2 flex justify-between">
                <span
                  v-for="(stage, i) in STAGES"
                  :key="stage"
                  :class="cx('text-[9px]', i === CURRENT_STAGE ? 'font-medium text-accent-600' : 'text-text-tertiary')"
                  >{{ stage }}</span
                >
              </div>
            </div>

            <div class="mx-4 mt-3 overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default">
              <div
                v-for="row in [
                  { k: '预计签约', v: '12-18' },
                  { k: '竞争友商', v: '2 家' },
                  { k: '最近跟进', v: '昨天 16:40' },
                  { k: '负责人', v: '李振东' },
                ]"
                :key="row.k"
                class="flex items-center justify-between border-b border-separator-border px-3.5 py-2.5 last:border-b-0"
              >
                <span class="text-[11px] text-text-tertiary">{{ row.k }}</span>
                <span class="text-[11px] font-medium text-text-primary">{{ row.v }}</span>
              </div>
            </div>

            <!-- 吸底操作条：详情页没有底栏，操作固定在这里 -->
            <div
              class="absolute inset-x-0 bottom-0 flex items-center gap-2 border-t border-separator-border bg-background-primary-default px-4 py-2.5"
            >
              <Button variant="secondary" size="small" class="flex-1">转交</Button>
              <Button size="small" class="flex-[1.4]">推进到商务谈判</Button>
            </div>
          </div>
        </div>
        <figcaption class="flex flex-col items-center gap-0.5">
          <span class="text-body-2-medium text-text-primary">商机详情</span>
          <span class="text-caption-1-regular text-text-tertiary">顶部返回 + 分段进度 + 吸底操作</span>
        </figcaption>
      </figure>
    </div>

    <section class="rounded-2xl border border-border-button-default bg-background-primary-default">
      <header class="border-b border-separator-border px-4 py-3">
        <p class="text-body-medium text-text-primary">从桌面搬到移动端的三处改动</p>
      </header>
      <ul class="grid grid-cols-1 divide-y divide-separator-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <li
          v-for="item in [
            { title: '导航', desc: '侧栏 240 在 340 宽下没位置，换成 5 格底栏；超过 5 项就进工作台的宫格。' },
            { title: '列表', desc: '8 列表格横滚没人看，改成卡片：标题、编号、场景、命中数四行，操作点进详情。' },
            { title: '表单', desc: '抽屉在手机上等于整屏，还挡住了返回键。直接做成整页，底部固定保存条。' },
          ]"
          :key="item.title"
          class="flex flex-col gap-1 px-4 py-3.5"
        >
          <span class="text-body-2-medium text-text-primary">{{ item.title }}</span>
          <span class="text-caption-1-regular text-text-secondary">{{ item.desc }}</span>
        </li>
      </ul>
    </section>
  </AppShell>
</template>
