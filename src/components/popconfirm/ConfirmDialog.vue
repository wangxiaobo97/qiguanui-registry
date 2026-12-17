<script setup lang="ts">
import Modal from "@/components/modal/Modal.vue";
import Button from "@/components/button/Button.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import { resolveConfirm, useConfirmState } from "./confirm";

/**
 * ConfirmDialog —— 命令式 `confirm()` 的渲染宿主，在应用根部挂一次即可。
 */
const state = useConfirmState();

function onOpenChange(next: boolean) {
  if (!next && state.open) resolveConfirm(false);
}
</script>

<template>
  <Modal :open="state.open" size="sm" @update:open="onOpenChange">
    <template #title>
      <span class="flex items-center gap-2">
        <QiIcon
          v-if="state.options.icon"
          :name="state.options.icon"
          :cls="
            cx(
              'size-5 shrink-0',
              state.options.variant === 'danger' ? 'text-status-rose-text' : 'text-status-amber-text',
            )
          "
        />
        <span>{{ state.options.title }}</span>
      </span>
    </template>

    <p v-if="state.options.description" class="text-body-2-regular leading-relaxed text-text-secondary">
      {{ state.options.description }}
    </p>

    <template #footer>
      <Button variant="secondary" @click="resolveConfirm(false)">
        {{ state.options.cancelText }}
      </Button>
      <Button :variant="state.options.variant" @click="resolveConfirm(true)">
        {{ state.options.confirmText }}
      </Button>
    </template>
  </Modal>
</template>
