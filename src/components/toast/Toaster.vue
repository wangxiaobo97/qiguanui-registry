<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { cx } from "@/lib/cx";
import ToastCard from "./ToastCard.vue";
import { dismissToast, useToastQueue } from "./store";

/**
 * Toaster —— Toast 的渲染器，放在应用根部一次就好。
 *
 * 多处同时挂载时只有第一个真正画东西，其余待命接手（和 React 版一致），
 * 所以嵌在子布局里的第二个 Toaster 不会把每条提示都画两遍。
 *
 * 指针或焦点进入这一摞时，全部倒计时暂停 —— 正在读、或正伸手点按钮的人
 * 不该被抢走提示。
 *
 *   <Toaster position="bottom-end" />
 */
type Position =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right"
  | "top-start"
  | "top-end"
  | "bottom-start"
  | "bottom-end";

const props = withDefaults(
  defineProps<{
    /** 停靠位置，默认右下（跟随书写方向用 bottom-end）。 */
    position?: Position;
    /** 同时最多显示几条，超出的最旧那条会让位。默认 3。 */
    limit?: number;
    /** 默认倒计时毫秒数，默认 5000。 */
    duration?: number;
    /** 区域的无障碍名。 */
    label?: string;
    /** 每条关闭按钮的无障碍名。 */
    closeLabel?: string;
  }>(),
  { position: "bottom-end", limit: 3, duration: 5000, label: "通知", closeLabel: "关闭提示" },
);

const POSITION: Record<Position, string> = {
  "top-left": "top-3 left-3 items-start sm:top-6 sm:left-6",
  "top-center": "top-3 left-1/2 -translate-x-1/2 items-center sm:top-6",
  "top-right": "top-3 right-3 items-end sm:top-6 sm:right-6",
  "bottom-left": "bottom-3 left-3 items-start sm:bottom-6 sm:left-6",
  "bottom-center": "bottom-3 left-1/2 -translate-x-1/2 items-center sm:bottom-6",
  "bottom-right": "right-3 bottom-3 items-end sm:right-6 sm:bottom-6",
  "top-start": "top-3 start-3 items-start sm:top-6 sm:start-6",
  "top-end": "top-3 end-3 items-end sm:top-6 sm:end-6",
  "bottom-start": "bottom-3 start-3 items-start sm:bottom-6 sm:start-6",
  "bottom-end": "end-3 bottom-3 items-end sm:end-6 sm:bottom-6",
};

/**
 * 只有第一个挂载的 Toaster 负责渲染。用模块级数组记录挂载顺序，
 * 顺序变化要触发重算，所以用 ref。
 */
const owners = ref<symbol[]>([]);
const myId = Symbol("toaster");

const queue = useToastQueue();
const visible = computed(() => queue.items.filter((item) => !item.dismissed));
const isOwner = computed(() => owners.value[0] === myId);

const hovered = ref(false);
const focused = ref(false);
const paused = computed(() => hovered.value || focused.value);

onMounted(() => {
  owners.value = [...owners.value, myId];
});

onBeforeUnmount(() => {
  owners.value = owners.value.filter((id) => id !== myId);
});

// 超过上限时，最旧的那几条先离场让位。
watch(
  visible,
  (list) => {
    if (!isOwner.value || list.length <= props.limit) return;
    for (const item of list.slice(0, list.length - props.limit)) dismissToast(item.id);
  },
  { immediate: true },
);

function onBlur(event: FocusEvent) {
  const next = event.relatedTarget as Node | null;
  if (!next || !(event.currentTarget as HTMLElement).contains(next)) focused.value = false;
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isOwner"
      data-slot="toast-viewport"
      role="region"
      :aria-label="label"
      aria-live="polite"
      aria-relevant="additions text"
      :class="
        cx(
          'pointer-events-none fixed z-[100] flex w-[min(400px,calc(100vw-24px))] flex-col gap-3',
          POSITION[position],
        )
      "
      @pointerenter="hovered = true"
      @pointerleave="hovered = false"
      @focusin="focused = true"
      @focusout="onBlur"
    >
      <!-- 显式给时长：headless / 关掉 GPU 时 transitionend 可能不来，靠它兜底移除。 -->
      <TransitionGroup
        name="qg-toast"
        :duration="{ enter: 250, leave: 180 }"
        tag="div"
        class="flex w-full flex-col gap-3"
      >
        <ToastCard
          v-for="item in visible"
          :key="item.id"
          :record="item"
          :paused="paused"
          :duration="duration"
          :close-label="closeLabel"
          class="pointer-events-auto"
          @dismiss="dismissToast(item.id)"
        />
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
/* 进：淡入 + 上浮 12px + 从 0.97 放大 + 4px 模糊归零，0.25s。
   出：反向但更快（0.18s），手感上「来慢去快」。 */
.qg-toast-enter-active {
  transition:
    opacity 0.25s ease-out,
    transform 0.25s ease-out,
    filter 0.25s ease-out;
}

.qg-toast-leave-active {
  transition:
    opacity 0.18s ease-out,
    transform 0.18s ease-out,
    filter 0.18s ease-out;
  position: absolute;
  right: 0;
  left: 0;
}

.qg-toast-enter-from {
  opacity: 0;
  transform: translateY(12px) scale(0.97);
  filter: blur(4px);
}

.qg-toast-leave-to {
  opacity: 0;
  transform: translateY(8px) scale(0.96);
  filter: blur(3px);
}

/* 一次来好几条时错开一点点，避免同一帧里叠成一坨。 */
.qg-toast-move {
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}

@media (prefers-reduced-motion: reduce) {
  .qg-toast-enter-active,
  .qg-toast-leave-active,
  .qg-toast-move {
    transition-duration: 0.01ms;
  }
}
</style>
