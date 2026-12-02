<script setup lang="ts">
import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import Panel from "./_shared/Panel.vue";
import Button from "@/components/button/Button.vue";
import Switch from "@/components/switch/Switch.vue";
import Input from "@/components/input/Input.vue";
import Select from "@/components/select/Select.vue";
import RadioGroup from "@/components/radio/RadioGroup.vue";
import Radio from "@/components/radio/Radio.vue";
import Avatar from "@/components/avatar/Avatar.vue";
import Chip from "@/components/chip/Chip.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import { toast } from "@/components/toast/store";

/**
 * 设置页：分组设置项。
 *
 * 左侧分组是页内锚点，不换路由 —— 设置项之间来回改是常事，跳页会把
 * 已经改了一半的草稿丢掉。底部保存条吸底，保证任何分组下都能提交。
 */
const section = ref("profile");

const SECTIONS = [
  { value: "profile", label: "个人资料", icon: "QiCircleUser" },
  { value: "notice", label: "通知", icon: "QiBell" },
  { value: "risk", label: "风控默认值", icon: "QiFilterFunnel" },
  { value: "team", label: "成员与权限", icon: "QiLock" },
  { value: "integrate", label: "集成", icon: "QiCloudArrowUp" },
];

const current = computed(() => SECTIONS.find((item) => item.value === section.value)!);

const name = ref("王小雨");
const email = ref("wangxiaoyu@qiguan.cn");
const phone = ref("138 0000 2043");
const role = ref("风控运营");
const digest = ref("daily");

const NOTICE_ITEMS = [
  { key: "high", label: "高风险事件", desc: "新事件升级为高危时立即推送", on: true },
  { key: "assign", label: "分配给我", desc: "事件、商机或待办指派给我时推送", on: true },
  { key: "reply", label: "评论与回复", desc: "有人在跟进记录里 @ 我", on: true },
  { key: "weekly", label: "周报", desc: "每周一 09:00 汇总上周数据", on: false },
  { key: "rule", label: "规则变更", desc: "规则被启用、停用或改阈值", on: false },
];

const noticeState = ref<Record<string, boolean>>(
  Object.fromEntries(NOTICE_ITEMS.map((item) => [item.key, item.on])),
);

const RISK_ITEMS = [
  { key: "auto", label: "自动处置高危", desc: "命中率高于 95% 的规则直接封禁", on: true },
  { key: "review", label: "处置需双人复核", desc: "冻结账号类动作需第二人确认", on: true },
  { key: "white", label: "自动维护白名单", desc: "连续 30 天无误报的设备进白名单", on: false },
];

const riskState = ref<Record<string, boolean>>(
  Object.fromEntries(RISK_ITEMS.map((item) => [item.key, item.on])),
);

const MEMBERS = [
  { name: "王小雨", role: "管理员", email: "wangxiaoyu@qiguan.cn", me: true },
  { name: "李振东", role: "风控运营", email: "lizhendong@qiguan.cn", me: false },
  { name: "陈嘉", role: "只读", email: "chenjia@qiguan.cn", me: false },
  { name: "周亦", role: "风控运营", email: "zhouyi@qiguan.cn", me: false },
];

const timeoutItems = [
  { value: "15", label: "15 分钟" },
  { value: "60", label: "1 小时" },
  { value: "480", label: "8 小时" },
];
const timeout = ref("60");

function save() {
  toast.success("设置已保存", { description: "改动立即生效，审计日志已记录。" });
}
</script>

<template>
  <AppShell active="settings" title="设置">
    <header class="flex flex-col gap-1">
      <h1 class="text-title-1-semibold text-text-primary">设置</h1>
      <p class="text-body-2-regular text-text-secondary">个人偏好与团队默认值，改动会写入审计日志。</p>
    </header>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-[220px_1fr]">
      <nav class="flex h-fit flex-col gap-0.5 rounded-2xl border border-border-button-default bg-background-primary-default p-2">
        <button
          v-for="item in SECTIONS"
          :key="item.value"
          type="button"
          :class="
            cx(
              'flex h-9 items-center gap-2 rounded-lg px-2.5 text-body-2-regular transition-colors',
              section === item.value
                ? 'bg-background-secondary-default font-medium text-text-primary'
                : 'text-text-secondary hover:bg-background-tertiary-default hover:text-text-primary',
            )
          "
          @click="section = item.value"
        >
          <QiIcon
            :name="item.icon"
            :cls="cx('size-4 shrink-0', section === item.value ? 'text-accent-600' : 'text-foreground-icon-secondary')"
          />
          {{ item.label }}
        </button>
      </nav>

      <div class="flex flex-col gap-5">
        <template v-if="section === 'profile'">
          <Panel :title="current.label" description="展示给团队其他成员的信息">
            <div class="flex flex-col gap-5">
              <div class="flex items-center gap-3">
                <Avatar size="lg" color="blue" initials="王" />
                <div class="flex flex-col gap-0.5">
                  <span class="text-body-2-medium text-text-primary">头像</span>
                  <span class="text-caption-1-regular text-text-tertiary">支持 PNG / JPG，建议 256×256</span>
                </div>
                <div class="ms-auto flex items-center gap-2">
                  <Button size="small" variant="secondary">更换</Button>
                  <Button size="small" variant="secondary">移除</Button>
                </div>
              </div>

              <div class="grid grid-cols-1 gap-4 border-t border-separator-border pt-4 sm:grid-cols-2">
                <Input v-model="name" label="姓名" />
                <Input v-model="role" label="职位" />
                <Input v-model="email" label="邮箱" hint="用于登录与接收通知" />
                <Input v-model="phone" label="手机号" hint="用于高危事件的短信提醒" />
              </div>
            </div>
          </Panel>

          <Panel title="登录与安全" description="最近登录：12-02 09:12 · 上海">
            <div class="flex flex-col divide-y divide-separator-border">
              <div class="flex items-center justify-between gap-3 py-3 first:pt-0">
                <div class="flex flex-col gap-0.5">
                  <span class="text-body-2-medium text-text-primary">两步验证</span>
                  <span class="text-caption-1-regular text-text-tertiary">登录时需输入动态验证码</span>
                </div>
                <div class="flex items-center gap-2">
                  <Chip color="lime" variant="caption">已开启</Chip>
                  <Button size="small" variant="secondary">管理</Button>
                </div>
              </div>
              <div class="flex items-center justify-between gap-3 py-3 last:pb-0">
                <div class="flex flex-col gap-0.5">
                  <span class="text-body-2-medium text-text-primary">登录超时</span>
                  <span class="text-caption-1-regular text-text-tertiary">无操作超过该时长自动退出</span>
                </div>
                <Select v-model="timeout" :items="timeoutItems" class="w-[140px]" />
              </div>
            </div>
          </Panel>
        </template>

        <template v-else-if="section === 'notice'">
          <Panel title="推送渠道" description="同一事件只走一条渠道，按优先级从高到低">
            <RadioGroup v-model="digest">
              <div class="flex flex-col gap-2.5">
                <Radio value="instant" label="站内 + 短信（高风险立即推）" />
                <Radio value="daily" label="站内 + 每日汇总邮件 09:00" />
                <Radio value="weekly" label="仅周报，不单独推送" />
              </div>
            </RadioGroup>
          </Panel>

          <Panel title="通知类型" flush>
            <ul class="flex flex-col divide-y divide-separator-border">
              <li v-for="item in NOTICE_ITEMS" :key="item.key" class="flex items-center justify-between gap-3 px-4 py-3">
                <div class="flex min-w-0 flex-col gap-0.5">
                  <span class="text-body-2-medium text-text-primary">{{ item.label }}</span>
                  <span class="truncate text-caption-1-regular text-text-tertiary">{{ item.desc }}</span>
                </div>
                <Switch v-model="noticeState[item.key]" :aria-label="item.label" />
              </li>
            </ul>
          </Panel>
        </template>

        <template v-else-if="section === 'risk'">
          <Panel title="处置默认值" flush>
            <ul class="flex flex-col divide-y divide-separator-border">
              <li v-for="item in RISK_ITEMS" :key="item.key" class="flex items-center justify-between gap-3 px-4 py-3">
                <div class="flex min-w-0 flex-col gap-0.5">
                  <span class="text-body-2-medium text-text-primary">{{ item.label }}</span>
                  <span class="truncate text-caption-1-regular text-text-tertiary">{{ item.desc }}</span>
                </div>
                <Switch v-model="riskState[item.key]" :aria-label="item.label" />
              </li>
            </ul>
          </Panel>

          <Panel title="阈值" description="新建规则时的默认值，单条规则可覆盖">
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="误报率上限" placeholder="0.8" hint="超过则该规则自动降级为观察" />
              <Input label="单规则命中上限" placeholder="5,000" hint="每小时，超出后停止计算并告警" />
            </div>
          </Panel>
        </template>

        <template v-else-if="section === 'team'">
          <Panel title="成员" description="4 人，1 位管理员" flush>
            <template #action>
              <Button size="small" leading-icon="QiAdd">邀请成员</Button>
            </template>

            <ul class="flex flex-col divide-y divide-separator-border">
              <li v-for="member in MEMBERS" :key="member.email" class="flex items-center gap-3 px-4 py-3">
                <Avatar size="md" :color="member.me ? 'blue' : 'neutral'" :initials="member.name.slice(0, 1)" />
                <div class="flex min-w-0 flex-1 flex-col">
                  <span class="flex items-center gap-1.5">
                    <span class="text-body-2-medium text-text-primary">{{ member.name }}</span>
                    <Chip v-if="member.me" color="blue" variant="caption">我</Chip>
                  </span>
                  <span class="truncate text-caption-1-regular text-text-tertiary">{{ member.email }}</span>
                </div>
                <Chip :color="member.role === '管理员' ? 'purple' : 'neutral'" variant="caption">{{ member.role }}</Chip>
                <Button size="small" variant="secondary" :disabled="member.me">移除</Button>
              </li>
            </ul>
          </Panel>
        </template>

        <template v-else>
          <Panel title="集成" description="当前 2 个已连接">
            <ul class="flex flex-col divide-y divide-separator-border">
              <li
                v-for="item in [
                  { name: '飞书', desc: '事件卡片推送到群，处置结论回写', on: true, icon: 'QiCharCheck' },
                  { name: '企业微信', desc: '仅用于高危事件短信与电话升级', on: true, icon: 'QiMail' },
                  { name: 'Webhook', desc: '事件创建与关闭时回调自定义地址', on: false, icon: 'QiCloudArrowUp' },
                ]"
                :key="item.name"
                class="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
              >
                <span class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-background-tertiary-default">
                  <QiIcon :name="item.icon" cls="size-4 text-foreground-icon-secondary" />
                </span>
                <div class="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span class="text-body-2-medium text-text-primary">{{ item.name }}</span>
                  <span class="truncate text-caption-1-regular text-text-tertiary">{{ item.desc }}</span>
                </div>
                <Chip :color="item.on ? 'lime' : 'neutral'" variant="caption">{{ item.on ? "已连接" : "未连接" }}</Chip>
                <Button size="small" variant="secondary">{{ item.on ? "配置" : "连接" }}</Button>
              </li>
            </ul>
          </Panel>
        </template>

        <div class="flex items-center justify-between gap-3 rounded-2xl border border-border-button-default bg-background-primary-default px-4 py-3">
          <p class="text-caption-1-regular text-text-tertiary">上次保存：今天 09:12，由王小雨修改「通知类型」</p>
          <div class="flex items-center gap-2">
            <Button variant="secondary">重置</Button>
            <Button @click="save">保存改动</Button>
          </div>
        </div>
      </div>
    </div>
  </AppShell>
</template>
