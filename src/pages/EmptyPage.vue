<script setup lang="ts">
import { ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import Panel from "@/components/panel/Panel.vue";
import Button from "@/components/button/Button.vue";
import Input from "@/components/input/Input.vue";
import Segmented from "@/components/segmented/Segmented.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { toast } from "@/components/toast/store";
import { navigate } from "@/lib/router";

/**
 * 空状态页：台账没有数据时长什么样。
 *
 * 三种情况共用一块画布，因为它们的结构一模一样 —— 一个图标、一句说清
 * 「为什么空」的标题、一句「现在能做什么」、一到两个按钮。区别只在文案
 * 与主按钮：首次空态引导创建，搜不到引导清筛选，没权限引导申请。
 *
 * 空态最常犯的错是只写「暂无数据」：用户分不清是没数据、没权限，还是
 * 筛错了，只能去问人。所以标题必须点名原因。
 */
const mode = ref("first");

const MODES = [
  { value: "first", label: "首次空态" },
  { value: "search", label: "搜不到" },
  { value: "denied", label: "无权限" },
];

const keyword = ref("");
</script>

<template>
  <AppShell active="rules" title="规则台账" crumb="风控">
    <header class="flex flex-wrap items-end justify-between gap-3">
      <div class="flex flex-col gap-1">
        <h1 class="text-title-1-semibold text-text-primary">规则台账</h1>
        <p class="text-body-2-regular text-text-secondary">共 0 条规则，还没有任何规则在跑。</p>
      </div>
      <div class="flex items-center gap-2">
        <Button variant="secondary" leading-icon="QiCircleDownload" @click="toast.info('请选择 CSV 规则文件开始导入')">导入 CSV</Button>
        <Button leading-icon="QiAdd" @click="navigate('?view=tpl&t=form')">新建规则</Button>
      </div>
    </header>

    <Panel flush>
      <div class="flex flex-wrap items-center gap-3 px-4 py-3">
        <Input v-model="keyword" placeholder="搜索规则名或编号" leading-icon="QiSearch" class="w-[260px]" />
        <div class="ms-auto">
          <Segmented v-model="mode" :items="MODES" />
        </div>
      </div>

      <div class="border-t border-separator-border">
        <!-- 首次空态：还没有任何规则 -->
        <div v-if="mode === 'first'" class="flex flex-col items-center px-6 py-16 text-center">
          <span class="flex size-14 items-center justify-center rounded-2xl bg-background-inner-default">
            <QiIcon name="QiFilterFunnel" cls="size-6 text-foreground-icon-secondary" />
          </span>
          <p class="mt-4 text-title-3-semibold text-text-primary">还没有规则</p>
          <p class="mt-1.5 max-w-[380px] text-body-2-regular text-text-secondary">
            新建第一条规则后，命中的事件会出现在风险事件页。也可以先用模板导入一套账号安全规则。
          </p>
          <div class="mt-5 flex items-center gap-2">
            <Button leading-icon="QiAdd" @click="navigate('?view=tpl&t=form')">新建规则</Button>
            <Button variant="secondary" @click="navigate('?view=tpl&t=market')">从模板导入</Button>
          </div>
          <div class="mt-8 flex w-full max-w-[560px] flex-col gap-2 border-t border-separator-border pt-5">
            <p class="text-caption-1-medium text-text-tertiary">推荐先做这三条</p>
            <button
              v-for="item in [
                { name: '同一设备多账号登录', desc: '账号安全 · 命中率高，误报低' },
                { name: '大额提现前二次验证', desc: '资金风险 · 需要接入实名信息' },
                { name: '新设备首次登录提醒', desc: '账号安全 · 只记录不拦截' },
              ]"
              :key="item.name"
              type="button"
              class="flex cursor-pointer items-center gap-3 rounded-xl border border-border-button-default px-3 py-2.5 text-left transition-colors hover:border-border-button-hover hover:bg-background-secondary-default"
              @click="toast.success(`已添加推荐规则「${item.name}」到草稿`)"
            >
              <div class="flex min-w-0 flex-1 flex-col gap-0.5">
                <span class="text-body-2-medium text-text-primary">{{ item.name }}</span>
                <span class="truncate text-caption-1-regular text-text-tertiary">{{ item.desc }}</span>
              </div>
              <QiIcon name="QiPlus" cls="size-4 shrink-0 text-text-tertiary" />
            </button>
          </div>
        </div>

        <!-- 搜不到：条件筛空了 -->
        <div v-else-if="mode === 'search'" class="flex flex-col items-center px-6 py-16 text-center">
          <span class="flex size-14 items-center justify-center rounded-2xl bg-background-inner-default">
            <QiIcon name="QiSearch" cls="size-6 text-foreground-icon-secondary" />
          </span>
          <p class="mt-4 text-title-3-semibold text-text-primary">
            没有匹配「{{ keyword || "设备异常" }}」的规则
          </p>
          <p class="mt-1.5 max-w-[380px] text-body-2-regular text-text-secondary">
            当前场景「账号安全」共 38 条规则，换个关键词或把场景切到全部再试。
          </p>
          <div class="mt-5 flex items-center gap-2">
            <Button variant="secondary" @click="keyword = ''">清除关键词</Button>
            <Button variant="secondary" @click="navigate('?view=tpl&t=rules')">查看全部场景</Button>
          </div>
        </div>

        <!-- 无权限：能看见入口但没有读权限 -->
        <div v-else class="flex flex-col items-center px-6 py-16 text-center">
          <span class="flex size-14 items-center justify-center rounded-2xl bg-status-yellow-background">
            <QiIcon name="QiLock" cls="size-6 text-status-yellow-text" />
          </span>
          <p class="mt-4 text-title-3-semibold text-text-primary">没有查看权限</p>
          <p class="mt-1.5 max-w-[380px] text-body-2-regular text-text-secondary">
            你当前是「只读」角色，只能查看分配给你的规则。需要全部权限请联系管理员王小雨。
          </p>
          <div class="mt-5 flex items-center gap-2">
            <Button @click="toast.success('权限申请已提交，审批人：王小雨')">申请权限</Button>
            <Button variant="secondary" @click="navigate('?view=tpl&t=rules')">查看我的规则</Button>
          </div>
        </div>
      </div>

      <template #footer>
        <span class="text-caption-1-regular text-text-tertiary">显示 0 / 0 条</span>
        <span class="text-caption-1-regular text-text-tertiary">第 1 页</span>
      </template>
    </Panel>
  </AppShell>
</template>
