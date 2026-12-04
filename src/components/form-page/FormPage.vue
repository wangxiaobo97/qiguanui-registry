<script setup lang="ts">
import Button from "@/components/button/Button.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";

/**
 * 整页表单：标题区 + 左栏分组 + 可选的右栏 + 吸底保存条。
 *
 * 为什么有 `#aside`：长表单的校验结果和「预计影响」这类联动数字，滚到第 3 段
 * 就看不见了，用户改一个阈值不知道会发生什么。右栏跟着滚动区一起 sticky，
 * 填一个数就能看到结果 —— 这是整页表单相对抽屉的唯一优势，不利用就别用整页。
 *
 * 保存条吸在底部而不是浮在右上角：5 段以上的表单，提交按钮离最后一个输入框
 * 太远，每次都要回头找。
 */
const props = withDefaults(
  defineProps<{
    title: string;
    description?: string;
    backHref?: string;
    backLabel?: string;
    /** 主按钮文案。 */
    submitLabel?: string;
    /** 次按钮文案；传空字符串可以只留一个按钮。 */
    cancelLabel?: string;
    /** 主按钮是否禁用（校验未通过时用）。 */
    submitDisabled?: boolean;
  }>(),
  { backLabel: "返回", submitLabel: "保存", cancelLabel: "取消", submitDisabled: false },
);

void props;

const emit = defineEmits<{ submit: []; cancel: [] }>();
</script>

<template>
  <div class="flex flex-col gap-5">
    <header class="flex flex-wrap items-end justify-between gap-3">
      <div class="flex min-w-0 flex-col gap-1">
        <a
          v-if="backHref"
          :href="backHref"
          class="inline-flex w-fit items-center gap-1 rounded-md text-caption-1-medium text-text-tertiary transition-colors hover:text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
        >
          <QiIcon name="QiArrowLeft" cls="size-3.5 shrink-0" />
          {{ backLabel }}
        </a>
        <h1 class="text-title-1-semibold text-text-primary">{{ title }}</h1>
        <p v-if="description" class="text-body-2-regular text-text-secondary">{{ description }}</p>
      </div>

      <div v-if="$slots.actions" class="flex items-center gap-2">
        <slot name="actions" />
      </div>
    </header>

    <div :class="cx('grid grid-cols-1 gap-5', $slots.aside && 'lg:grid-cols-[minmax(0,1fr)_320px]')">
      <div class="flex min-w-0 flex-col gap-5">
        <slot />
      </div>

      <aside v-if="$slots.aside" class="flex min-w-0 flex-col gap-5">
        <slot name="aside" />
      </aside>
    </div>

    <div
      class="sticky bottom-0 z-20 -mx-4 flex flex-wrap items-center justify-between gap-3 border-t border-separator-border bg-background-page px-4 py-3 lg:-mx-6 lg:px-6"
    >
      <div class="min-w-0 flex-1">
        <slot name="note">
          <span class="text-caption-1-regular text-text-tertiary">带 * 的为必填项</span>
        </slot>
      </div>

      <div class="flex items-center gap-2">
        <Button v-if="cancelLabel" variant="secondary" @click="emit('cancel')">{{ cancelLabel }}</Button>
        <Button :disabled="submitDisabled" @click="emit('submit')">{{ submitLabel }}</Button>
      </div>
    </div>
  </div>
</template>
