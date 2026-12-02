<script setup lang="ts">
import { computed, ref } from "vue";
import Button from "@/components/button/Button.vue";
import CloseButton from "@/components/button/CloseButton.vue";
import QiIcon from "@/components/icon/QiIcon.vue";

/**
 * Announcement —— 对应 React 版 components/base/announcement。
 *
 * Figma: Qiguan UI「Event card」（3718:2317）。给侧栏用的小卡片，宽度跟着容器
 * （260 侧栏里是 236）。结构 1:1：
 *
 *   卡片    flex-col，gap 12，p 12，圆角 12，描边，白底，无阴影
 *   ├─ 内容 flex-col，gap 4
 *   │  ├─ 图标 20×20，默认奖章
 *   │  ├─ 关闭 绝对定位右上
 *   │  └─ 文字 flex-col，gap 2：标题 body-medium，描述 body-2-medium
 *   └─ 动作 secondary small，通栏
 *
 * 高度：12 + 20 + 4 + (20 + 2 + 36) + 12 + 32 + 12 = 150，与设计稿一致。
 *
 * 关闭是自管理的：先播完模糊 + 缩小的退场，再回调 onClose。introDelay 给的是
 * 入场延迟（秒），用于「周围界面稳定后再出现」的场景；不传就不播入场。
 *
 *   <Announcement title="设计系统 2.0 已发布" description="新增 12 个组件" action-label="查看" dismissible />
 */
const props = withDefaults(
  defineProps<{
    title: string;
    description?: string;
    /** 前置图标名，默认 QiMedal。 */
    icon?: string;
    /** 有值时渲染一条通栏 secondary 按钮。 */
    actionLabel?: string;
    /** 右上角显示关闭按钮。 */
    dismissible?: boolean;
    /** 关闭按钮的无障碍名。 */
    closeLabel?: string;
    /** 入场延迟（秒）。不传则不播入场，直接出现。 */
    introDelay?: number;
  }>(),
  { icon: "QiMedal", dismissible: false, closeLabel: "关闭公告" },
);

const emit = defineEmits<{ action: []; close: [] }>();

const dismissed = ref(false);

const hasIntro = computed(() => props.introDelay !== undefined);
const delayStyle = computed(() =>
  hasIntro.value && props.introDelay ? { transitionDelay: `${props.introDelay}s`, animationDelay: `${props.introDelay}s` } : undefined,
);

function dismiss() {
  dismissed.value = true;
}
</script>

<template>
  <!-- 同样显式给时长，别让移除依赖 transitionend。 -->
  <Transition name="qg-announce" :appear="hasIntro" :duration="250" @after-leave="emit('close')">
    <div
      v-if="!dismissed"
      data-slot="announcement"
      class="relative flex w-full flex-col items-start gap-3 rounded-xl border border-border-button-default bg-background-primary-default p-3"
      :style="delayStyle"
    >
      <div class="flex w-full flex-col items-start gap-1">
        <QiIcon :name="icon" cls="size-5 shrink-0 text-foreground-icon-secondary" />

        <CloseButton
          v-if="dismissible"
          size="xs"
          :label="closeLabel"
          class="absolute right-3 top-3"
          @click="dismiss"
        />

        <div class="flex w-full flex-col items-start gap-0.5">
          <p class="w-full text-body-medium text-text-primary">{{ title }}</p>
          <p v-if="description" class="w-full text-body-2-medium text-text-secondary">{{ description }}</p>
        </div>
      </div>

      <Button v-if="actionLabel" variant="secondary" size="small" class="w-full" @click="emit('action')">
        {{ actionLabel }}
      </Button>
    </div>
  </Transition>
</template>

<style scoped>
/* 退场：模糊 + 缩到 0.85，0.25s 缓入缓出。入场同理反向，只在给了 introDelay 时播。 */
.qg-announce-enter-active {
  transition:
    opacity 0.25s ease-out,
    transform 0.25s ease-out,
    filter 0.25s ease-out;
}

.qg-announce-leave-active {
  transition:
    opacity 0.25s ease-in-out,
    transform 0.25s ease-in-out,
    filter 0.25s ease-in-out;
}

.qg-announce-enter-from,
.qg-announce-leave-to {
  opacity: 0;
  transform: translateY(15px) scale(0.85);
  filter: blur(6px);
}

/* 退场往上收一点，避免和下方内容一起移动时看着发飘。 */
.qg-announce-leave-to {
  transform: translateY(0) scale(0.85);
}

@media (prefers-reduced-motion: reduce) {
  .qg-announce-enter-active,
  .qg-announce-leave-active {
    transition-duration: 0.01ms;
  }
}
</style>
