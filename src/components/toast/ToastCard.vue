<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { cx } from "@/lib/cx";
import Button from "@/components/button/Button.vue";
import CloseButton from "@/components/button/CloseButton.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { removeToast, type ToastAction, type ToastRecord, type ToastStatus } from "./store";

/**
 * ToastCard —— 单条轻提示。
 *
 * 视觉规格取自 Notification 的卡片（React 版 Toast 就是把 Notification 塞进
 * 视口）：rounded-2xl、p-4 pr-11、描边、白底、shadow/dropdown，左侧 40px 的
 * 状态圆底，底部 3px accent-600 倒计时条。
 *
 * 倒计时用 Web Animations 跑（与 React 版同一招）：`paused` 时条和计时器
 * 一起停，移开接着走，而不是重新计时。
 */
const props = withDefaults(
  defineProps<{
    record: ToastRecord;
    /** 鼠标或键盘焦点在这一摞里时暂停倒计时。 */
    paused?: boolean;
    closeLabel?: string;
    /** Toaster 给的总时长，record 没写时用它。 */
    duration?: number;
  }>(),
  { paused: false, closeLabel: "关闭提示", duration: 5000 },
);

const emit = defineEmits<{ dismiss: [] }>();

const STATUS_ICON: Record<ToastStatus, string> = {
  neutral: "QiBell",
  information: "QiInformation",
  success: "QiCircleCheck",
  error: "QiCircleWarning",
};

const STATUS_CLASS: Record<ToastStatus, string> = {
  neutral: "bg-background-tertiary-default text-text-secondary",
  information: "bg-notification-information-background text-notification-information-foreground",
  success: "bg-notification-success-background text-notification-success-foreground",
  error: "bg-notification-error-background text-notification-error-foreground",
};

const status = computed(() => props.record.status ?? "neutral");
const total = computed(() => props.record.duration ?? props.duration);
const timed = computed(() => Number.isFinite(total.value) && total.value > 0);

const bar = ref<HTMLSpanElement | null>(null);
let animation: Animation | null = null;
let timer: number | undefined;
let remaining = 0;
let startedAt = 0;

function run() {
  if (!timed.value) return;
  startedAt = performance.now();
  timer = window.setTimeout(() => emit("dismiss"), remaining);
  animation?.play();
}

function hold() {
  if (!timed.value) return;
  window.clearTimeout(timer);
  remaining = Math.max(0, remaining - (performance.now() - startedAt));
  animation?.pause();
}

onMounted(() => {
  remaining = total.value;

  if (bar.value && timed.value) {
    animation = bar.value.animate([{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], {
      duration: total.value,
      easing: "linear",
      fill: "forwards",
    });
  }

  if (props.paused) animation?.pause();
  else run();
});

watch(
  () => props.paused,
  (paused) => (paused ? hold() : run()),
);

onBeforeUnmount(() => {
  window.clearTimeout(timer);
  animation?.cancel();
  // 卸载即意味着离场动画已经放完，可以从队列里真正删掉了。
  // 放进微任务，避免在父组件的渲染周期里改它正在遍历的数组。
  const id = props.record.id;
  queueMicrotask(() => removeToast(id));
});

function runAction(action: ToastAction) {
  action.onClick?.();
  emit("dismiss");
}
</script>

<template>
  <div
    data-slot="toast"
    :role="status === 'error' ? 'alert' : 'status'"
    class="relative flex w-full items-start gap-3 overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default p-4 pr-11 shadow-dropdown"
  >
    <span :class="cx('relative flex size-10 shrink-0 items-center justify-center rounded-full', STATUS_CLASS[status])">
      <QiIcon :name="record.icon ?? STATUS_ICON[status]" cls="size-5" />
    </span>

    <div class="flex min-w-0 flex-1 flex-col gap-1">
      <p class="text-body-medium text-text-primary">{{ record.title }}</p>
      <p v-if="record.description" class="text-body-regular text-text-secondary">{{ record.description }}</p>

      <div v-if="record.actions?.length" class="mt-1.5 flex flex-wrap items-center gap-2">
        <Button
          v-for="(action, index) in record.actions"
          :key="index"
          size="small"
          :variant="action.variant ?? (index === 0 ? 'secondary' : 'primary')"
          @click="runAction(action)"
        >
          {{ action.label }}
        </Button>
      </div>
    </div>

    <CloseButton
      v-if="record.dismissible !== false"
      size="xs"
      :label="closeLabel"
      class="absolute right-3 top-3"
      @click="emit('dismiss')"
    />

    <span
      v-if="timed"
      ref="bar"
      aria-hidden
      class="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-accent-600"
    />
  </div>
</template>
