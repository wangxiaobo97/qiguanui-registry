<script setup lang="ts">
import { DropdownMenuItem } from "reka-ui";
import QiIcon from "@/components/icon/QiIcon.vue";

/**
 * 菜单行 —— 对应 MENU_ITEM：rounded-2lg、p-2、gap-2、悬停垫底色。
 * React 版靠 data-[highlighted]，Vue 侧 Reka 给的也是 data-highlighted，
 * 键盘上下移动时同样有底色。
 */
withDefaults(defineProps<{ icon?: string; danger?: boolean; disabled?: boolean }>(), {
  disabled: false,
  danger: false,
});
</script>

<template>
  <DropdownMenuItem
    :disabled="disabled"
    :class="[
      'flex w-full cursor-pointer items-center gap-2 rounded-2lg p-2 text-left text-body-medium outline-none transition-colors',
      'data-[highlighted]:bg-dropdown-item-hover-background',
      'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
      danger ? 'text-text-error-primary' : 'text-text-primary',
    ]"
  >
    <QiIcon v-if="icon" :name="icon" cls="size-4 shrink-0 text-foreground-icon-secondary" />
    <slot />
  </DropdownMenuItem>
</template>
