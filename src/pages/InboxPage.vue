<script setup lang="ts">
import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import Button from "@/components/button/Button.vue";
import IconButton from "@/components/button/IconButton.vue";
import Chip from "@/components/chip/Chip.vue";
import Input from "@/components/input/Input.vue";
import Avatar from "@/components/avatar/Avatar.vue";
import Notice from "@/components/notification/Notification.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import { NOTIFICATIONS } from "./_shared/data";

/**
 * 通知中心：左侧列表 + 右侧详情。
 *
 * 不拆成两页是故意的 —— 通知是「扫一眼就走」的东西，进详情页再返回会丢上下文。
 * 列表里已读未读用左侧的圆点区分，不整行变灰：灰底会让时间戳读不清。
 */
const items = ref(NOTIFICATIONS.map((item) => ({ ...item })));
const tab = ref("all");
const keyword = ref("");
const activeId = ref(items.value[0].id);

const unreadCount = computed(() => items.value.filter((item) => item.unread).length);

const list = computed(() => {
  const kw = keyword.value.trim();
  return items.value.filter((item) => {
    const hitTab = tab.value === "all" || item.unread;
    const hitKw = !kw || item.title.includes(kw) || item.body.includes(kw);
    return hitTab && hitKw;
  });
});

const active = computed(() => items.value.find((item) => item.id === activeId.value) ?? items.value[0]);

function open(id: string) {
  activeId.value = id;
  items.value = items.value.map((item) => (item.id === id ? { ...item, unread: false } : item));
}

function markAll() {
  items.value = items.value.map((item) => ({ ...item, unread: false }));
}
</script>

<template>
  <AppShell active="inbox" title="通知中心">
    <header class="flex flex-wrap items-end justify-between gap-3">
      <div class="flex flex-col gap-1">
        <h1 class="text-title-1-semibold text-text-primary">通知中心</h1>
        <p class="text-body-2-regular text-text-secondary">{{ unreadCount }} 条未读，按时间倒序</p>
      </div>
      <div class="flex items-center gap-2">
        <Button variant="secondary" leading-icon="QiCharCheck" @click="markAll">全部已读</Button>
        <Button variant="secondary" leading-icon="QiPencil">通知设置</Button>
      </div>
    </header>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-[360px_1fr]">
      <section class="flex flex-col overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default">
        <div class="flex flex-col gap-3 border-b border-separator-border p-3">
          <Input v-model="keyword" placeholder="搜索通知" leading-icon="QiSearch" size="small" />
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-1">
              <button
                v-for="option in [
                  { value: 'all', label: '全部' },
                  { value: 'unread', label: '未读' },
                ]"
                :key="option.value"
                type="button"
                :class="
                  cx(
                    'h-7 rounded-lg px-2.5 text-caption-1-medium transition-colors',
                    tab === option.value
                      ? 'bg-background-secondary-default text-text-primary'
                      : 'text-text-tertiary hover:text-text-primary',
                  )
                "
                @click="tab = option.value"
              >
                {{ option.label }}
              </button>
            </div>
            <span class="text-caption-1-regular text-text-tertiary">{{ list.length }} 条</span>
          </div>
        </div>

        <ul class="flex max-h-[560px] min-h-0 flex-1 flex-col overflow-y-auto">
          <li v-for="item in list" :key="item.id">
            <button
              type="button"
              :class="
                cx(
                  'flex w-full cursor-pointer gap-2.5 border-b border-separator-border px-3 py-3 text-left transition-colors last:border-b-0',
                  item.id === activeId ? 'bg-background-secondary-default' : 'hover:bg-background-tertiary-default',
                )
              "
              @click="open(item.id)"
            >
              <span class="mt-1.5 flex w-2 shrink-0 justify-center">
                <span v-if="item.unread" class="size-2 rounded-full bg-accent-500" />
              </span>
              <span class="flex min-w-0 flex-1 flex-col gap-1">
                <span class="flex items-start justify-between gap-2">
                  <span
                    :class="
                      cx(
                        'min-w-0 flex-1 truncate text-body-2-regular',
                        item.unread ? 'font-medium text-text-primary' : 'text-text-secondary',
                      )
                    "
                  >
                    {{ item.title }}
                  </span>
                  <span class="shrink-0 text-caption-1-regular text-text-tertiary">{{ item.time }}</span>
                </span>
                <span class="line-clamp-2 text-caption-1-regular text-text-tertiary">{{ item.body }}</span>
                <span class="flex items-center gap-1.5">
                  <Chip :color="item.level === '高' ? 'rose' : item.level === '中' ? 'yellow' : 'neutral'" variant="caption">
                    {{ item.source }}
                  </Chip>
                </span>
              </span>
            </button>
          </li>
        </ul>
      </section>

      <section class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="flex min-w-0 flex-col gap-1">
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="text-title-3-semibold text-text-primary">{{ active.title }}</h2>
              <Chip :color="active.level === '高' ? 'rose' : active.level === '中' ? 'yellow' : 'neutral'" variant="caption">
                {{ active.level }}优先级
              </Chip>
            </div>
            <p class="text-caption-1-regular text-text-tertiary">
              {{ active.source }} · {{ active.time }} · 自动生成
            </p>
          </div>
          <div class="flex items-center gap-1">
            <IconButton icon="QiArchive" size="small" label="归档" />
            <IconButton icon="QiMoreVert" size="small" label="更多" />
          </div>
        </div>

        <p class="text-body-2-regular text-text-secondary">{{ active.body }}</p>

        <div class="flex flex-col gap-3 rounded-xl border border-border-button-default bg-background-tertiary-default p-4">
          <div class="flex items-center gap-2">
            <Avatar size="sm" color="blue" initials="系" />
            <span class="text-caption-1-medium text-text-primary">系统建议</span>
          </div>
          <p class="text-body-2-regular text-text-secondary">
            同类事件在过去 30 天出现 4 次，其中 3 次确认风险。建议优先按「封禁设备并冻结关联账号」处置，
            处置后把结论写回 R-1042 的评估记录。
          </p>
          <div class="flex items-center gap-2">
            <Button size="small">去处置</Button>
            <Button size="small" variant="secondary">忽略建议</Button>
          </div>
        </div>

        <div class="flex flex-col gap-2 border-t border-separator-border pt-4">
          <span class="text-caption-1-medium text-text-secondary">相关</span>
          <a href="/?view=tpl&t=events" class="flex items-center justify-between rounded-lg px-2 py-2 transition-colors hover:bg-background-tertiary-default">
            <span class="flex items-center gap-2 text-body-2-regular text-text-primary">
              <QiIcon name="QiWarningAlert" cls="size-4 text-status-rose-text" />
              EV-8839 · 提现请求集中来自 3 个新设备
            </span>
            <QiIcon name="QiChevronRight" cls="size-4 text-text-tertiary" />
          </a>
          <a href="/?view=tpl&t=strategies" class="flex items-center justify-between rounded-lg px-2 py-2 transition-colors hover:bg-background-tertiary-default">
            <span class="flex items-center gap-2 text-body-2-regular text-text-primary">
              <QiIcon name="QiMedal" cls="size-4 text-text-tertiary" />
              S-198 · 提现前置二次校验
            </span>
            <QiIcon name="QiChevronRight" cls="size-4 text-text-tertiary" />
          </a>
        </div>

        <Notice
          class="mt-auto"
          status="information"
          title="通知会保留 30 天"
          description="超过 30 天的通知自动归档，归档后仍可在「设置 → 通知」里找回。"
          :dismissible="false"
        />
      </section>
    </div>
  </AppShell>
</template>
