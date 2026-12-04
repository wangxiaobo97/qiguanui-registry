<script setup lang="ts">
import { computed, ref } from "vue";
import NotificationCenter from "@/components/notification-center/NotificationCenter.vue";
import type { NotificationItem } from "@/components/notification-center/types";
import Button from "@/components/button/Button.vue";
import Chip from "@/components/chip/Chip.vue";
import Avatar from "@/components/avatar/Avatar.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("notification-center")!;

const INSTALL_COMMAND = "把 src/components/notification-center/ 下的 NotificationCenter.vue 与 types.ts 装进项目。";

const items = ref<NotificationItem[]>([
  {
    id: "n1",
    title: "EV-8839 判定为高风险，等待处置",
    body: "提现请求 12 笔集中来自 3 个新设备，命中「同设备多账号」与「夜间大额提现」。",
    time: "2 分钟前",
    unread: true,
    tag: "风险事件",
    tagColor: "rose",
  },
  {
    id: "n2",
    title: "R-2044 夜间批量注册已停用",
    body: "李振东在 09:31 手动停用，原因：误报率 38%。",
    time: "1 小时前",
    unread: true,
    tag: "规则变更",
    tagColor: "yellow",
  },
  {
    id: "n3",
    title: "策略 S-198 灰度到 50%",
    body: "灰度 6 小时，拦截 214 次，人工复核通过率 96%。",
    time: "4 小时前",
    unread: false,
    tag: "策略",
    tagColor: "blue",
  },
  {
    id: "n4",
    title: "本周风险周报已生成",
    body: "共 2,955 次命中，账号安全占 61%，环比下降 8%。",
    time: "昨天",
    unread: false,
    tag: "报表",
    tagColor: "neutral",
  },
]);

const activeId = ref("n1");
const active = computed(() => items.value.find((item) => item.id === activeId.value) ?? items.value[0]);

function markRead(id: string) {
  items.value = items.value.map((item) => (item.id === id ? { ...item, unread: false } : item));
}

function markAll() {
  items.value = items.value.map((item) => ({ ...item, unread: false }));
}

const CODE_BASIC = `<NotificationCenter
  v-model="activeId"
  :items="items"
  @read="markRead"
  @mark-all="markAll"
/>`;

const CODE_DETAIL = `<!-- 详情不是组件的一部分：右侧放什么由页面决定 -->
<div class="grid grid-cols-1 gap-5 lg:grid-cols-[360px_1fr]">
  <NotificationCenter v-model="activeId" :items="items" @read="markRead" @mark-all="markAll" />

  <section class="rounded-2xl border border-border-card p-4">
    <h2>{{ active.title }}</h2>
    <p>{{ active.body }}</p>
  </section>
</div>`;
</script>

<template>
  <DocPage slug="notification-center" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASIC" :install-command="INSTALL_COMMAND">
      <div class="grid w-full gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <NotificationCenter v-model="activeId" :items="items" @read="markRead" @mark-all="markAll" />

        <section class="flex flex-col gap-3 rounded-2xl border border-border-card bg-background-primary-default p-5">
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-title-3-semibold text-text-primary">{{ active.title }}</h2>
            <Chip :color="active.tagColor ?? 'neutral'" variant="caption">{{ active.tag }}</Chip>
          </div>
          <p class="text-caption-1-regular text-text-tertiary">{{ active.time }} · 自动生成</p>
          <p class="text-body-2-regular text-text-secondary">{{ active.body }}</p>

          <div class="flex flex-col gap-2 rounded-lg bg-background-inner-default p-4">
            <div class="flex items-center gap-2">
              <Avatar size="sm" color="blue" initials="系" />
              <span class="text-caption-1-medium text-text-primary">系统建议</span>
            </div>
            <p class="text-body-2-regular text-text-secondary">
              同类事件过去 30 天出现 4 次，其中 3 次确认风险。建议优先按「封禁设备并冻结关联账号」处置。
            </p>
            <div class="flex items-center gap-2">
              <Button size="small">去处置</Button>
              <Button size="small" variant="secondary">忽略建议</Button>
            </div>
          </div>
        </section>
      </div>
    </HeroPreview>

    <InstallBlock slug="notification-center" :deps="[]" />

    <DocSection
      title="已读是受控的"
      description="组件只发 read，改不改由页面决定。内部改一份本地状态，和服务端那份就是两个真相 —— 刷新后未读数会跳回去，铃铛角标也跟着乱。"
    >
      <Preview>
        <div class="w-full max-w-[420px]">
          <NotificationCenter :items="items" :model-value="activeId" :mark-all="false" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_BASIC" />
    </DocSection>

    <DocSection
      title="列表不整行变灰"
      description="灰底会让时间戳读不清，而时间恰恰是通知里最需要扫的信息。已读只用左侧圆点和标题字重区分 —— 这两个信号在扫读时都够用，又不会牺牲可读性。"
    >
      <p class="text-body-2-regular text-text-secondary">
        上面示例里前两条是未读：左侧有蓝点、标题是 medium 字重；后两条没有。
      </p>
    </DocSection>

    <DocSection
      title="详情交给页面"
      description="通知的正文结构差异很大（风险事件、规则变更、报表），组件硬编码一套详情只会所有人都不满意。左栏给到列表与筛选，右边那块由页面按业务排。"
    >
      <CodeBlock :code="CODE_DETAIL" />
    </DocSection>

    <DocSection title="NotificationCenter" description="只做左栏；详情、归档、跳转都由页面接。">
      <PropsTable slug="notification-center" component="NotificationCenter" />
    </DocSection>
  </DocPage>
</template>
