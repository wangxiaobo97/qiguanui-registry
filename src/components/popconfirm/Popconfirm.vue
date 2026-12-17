<script setup lang="ts">
import { ref } from "vue";
import Popover from "@/components/popover/Popover.vue";
import Button from "@/components/button/Button.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";

/**
 * Popconfirm —— 气泡二次确认，挂在删除 / 停用 / 重置等行内高危操作旁。
 *
 *   <Popconfirm title="确认删除这条记录？" confirm-variant="danger" @confirm="onDelete">
 *     <Button variant="secondary" size="small">删除</Button>
 *   </Popconfirm>
 */
const props = withDefaults(
  defineProps<{
    title?: string;
    description?: string;
    confirmText?: string;
    cancelText?: string;
    confirmVariant?: "primary" | "danger";
    icon?: string;
    side?: "top" | "bottom" | "left" | "right";
    align?: "start" | "center" | "end";
    disabled?: boolean;
    /** 可选异步回调：返回 Promise 时确认按钮自动展示 loading 态直到完成。 */
    beforeConfirm?: () => unknown | Promise<unknown>;
  }>(),
  {
    title: "确认执行此操作？",
    confirmText: "确定",
    cancelText: "取消",
    confirmVariant: "primary",
    icon: "QiCircleWarning",
    side: "top",
    align: "center",
    disabled: false,
  },
);

const emit = defineEmits<{
  confirm: [];
  cancel: [];
}>();

const open = ref(false);
const loading = ref(false);

function handleCancel() {
  if (loading.value) return;
  open.value = false;
  emit("cancel");
}

async function handleConfirm() {
  if (loading.value) return;
  try {
    if (props.beforeConfirm) {
      loading.value = true;
      await props.beforeConfirm();
    }
    emit("confirm");
    open.value = false;
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <span v-if="disabled" class="inline-flex">
    <slot />
  </span>

  <Popover
    v-else
    v-model:open="open"
    :side="side"
    :align="align"
    show-arrow
    width="w-72"
    :close-on-outside="!loading"
  >
    <template #trigger>
      <slot />
    </template>

    <div data-slot="popconfirm" class="flex items-start gap-2.5">
      <QiIcon
        v-if="icon"
        :name="icon"
        :cls="cx('mt-0.5 size-4 shrink-0', confirmVariant === 'danger' ? 'text-status-rose-text' : 'text-status-amber-text')"
      />
      <div class="flex min-w-0 flex-1 flex-col gap-1">
        <span class="text-body-medium text-text-primary">{{ title }}</span>
        <p v-if="description" class="text-caption-1-regular leading-relaxed text-text-secondary">
          {{ description }}
        </p>
      </div>
    </div>

    <template #footer>
      <Button variant="secondary" size="small" :disabled="loading" @click="handleCancel">
        {{ cancelText }}
      </Button>
      <Button :variant="confirmVariant" size="small" :loading="loading" @click="handleConfirm">
        {{ confirmText }}
      </Button>
    </template>
  </Popover>
</template>
