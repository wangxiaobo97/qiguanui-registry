<script setup lang="ts">
import { computed, ref } from "vue";
import { cx } from "@/lib/cx";
import Avatar from "@/components/avatar/Avatar.vue";
import Button from "@/components/button/Button.vue";
import CloseButton from "@/components/button/CloseButton.vue";
import QiIcon from "@/components/icon/QiIcon.vue";

/**
 * Notification —— 对应 React 版 components/base/notification。
 *
 * 与 Toast 是同一张卡的两个用途：Toast 是「操作完立刻消失的一句反馈」，
 * Notification 是「一直挂在那里、等你看或不看的消息」。所以这里没有倒计时、
 * 没有队列，只有状态、时间、动作与关闭。
 */
const props = withDefaults(
  defineProps<{
    title: string;
    description?: string;
    /** 右侧/标题下方的时间戳，如「3 分钟前」。 */
    timestamp?: string;
    status?: "neutral" | "information" | "success" | "error";
    /** 传了头像就顶掉状态图标。 */
    avatar?: { src?: string; initials?: string; color?: "neutral" | "blue" | "lime" | "pink" };
    actions?: Array<{ label: string; variant?: "primary" | "secondary" | "ghost" | "danger" }>;
    dismissible?: boolean;
    closeLabel?: string;
    /** 自定义状态图标名，默认按 status 取。 */
    icon?: string;
    /**
     * 关掉后是否留一个「重新显示」入口。
     * 业务里通常由调用方 v-if 控制显隐，保持 false；文档示例靠它演示关闭效果。
     */
    reopenable?: boolean;
  }>(),
  { status: "neutral", dismissible: true, closeLabel: "关闭通知", reopenable: false },
);

const emit = defineEmits<{ close: []; action: [number] }>();

const STATUS_ICON = {
  neutral: "QiBell",
  information: "QiInformation",
  success: "QiCircleCheck",
  error: "QiCircleWarning",
};

const STATUS_CLASS = {
  neutral: "bg-background-tertiary-default text-text-secondary",
  information: "bg-notification-information-background text-notification-information-foreground",
  success: "bg-notification-success-background text-notification-success-foreground",
  error: "bg-notification-error-background text-notification-error-foreground",
};

/** 关掉之后留个恢复入口，避免示例里「点一下就永远没了」。 */
const closed = ref(false);

const role = computed(() => (props.status === "error" ? "alert" : "status"));

function close() {
  closed.value = true;
  emit("close");
}

function reopen() {
  closed.value = false;
}
</script>

<template>
  <div v-if="!closed" data-slot="notification" :role="role" class="relative">
    <div
      class="flex w-full items-start gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-4 pr-11 shadow-xs"
    >
      <Avatar
        v-if="avatar"
        size="md"
        :src="avatar.src"
        :initials="avatar.initials"
        :color="avatar.color ?? 'neutral'"
      />
      <span
        v-else
        :class="cx('flex size-10 shrink-0 items-center justify-center rounded-full', STATUS_CLASS[status])"
      >
        <QiIcon :name="icon ?? STATUS_ICON[status]" cls="size-5" />
      </span>

      <div class="flex min-w-0 flex-1 flex-col gap-1">
        <div class="flex items-baseline justify-between gap-3">
          <p class="text-body-medium text-text-primary">{{ title }}</p>
          <span v-if="timestamp" class="shrink-0 text-caption-1-medium text-text-tertiary">{{ timestamp }}</span>
        </div>
        <p v-if="description" class="text-body-regular text-text-secondary">{{ description }}</p>

        <div v-if="actions?.length" class="mt-1.5 flex flex-wrap items-center gap-2">
          <Button
            v-for="(action, index) in actions"
            :key="index"
            size="small"
            :variant="action.variant ?? (index === 0 ? 'secondary' : 'primary')"
            @click="emit('action', index)"
          >
            {{ action.label }}
          </Button>
        </div>
      </div>

      <CloseButton
        v-if="dismissible"
        size="xs"
        :label="closeLabel"
        class="absolute right-3 top-3"
        @click="close"
      />
    </div>
  </div>

  <button
    v-else-if="reopenable"
    type="button"
    class="text-caption-1-medium text-text-tertiary underline underline-offset-2"
    @click="reopen"
  >
    <slot name="reopen">已关闭，点此重新显示</slot>
  </button>
</template>
