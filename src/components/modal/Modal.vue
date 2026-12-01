<script setup lang="ts">
import { computed } from "vue";
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from "reka-ui";

/**
 * Modal —— 对应 React 版 components/base/modal（react-aria Dialog）。
 *
 * 表面：rounded-3xl、1px separator 边框、bg-background-full、shadow-xs。
 * overflow-clip 不是 hidden —— hidden 的盒子仍可被程序化滚动，聚焦一个被
 * 裁掉的字段会把整个面板滚走（React 版踩过）。
 *
 * 尺寸与 React 一致：sm 400 / md 480 / lg 640 / xl 800。
 */
const props = withDefaults(
  defineProps<{
    open?: boolean;
    title?: string;
    size?: "sm" | "md" | "lg" | "xl";
  }>(),
  { open: false, size: "md" },
);

const emit = defineEmits<{ "update:open": [boolean] }>();

const isOpen = computed({
  get: () => props.open,
  set: (v: boolean) => emit("update:open", v),
});

const sizeClass = {
  sm: "max-w-[400px]",
  md: "max-w-[480px]",
  lg: "max-w-[640px]",
  xl: "max-w-[800px]",
};
</script>

<template>
  <DialogRoot v-model:open="isOpen">
    <DialogPortal>
      <DialogOverlay
        class="fixed inset-0 z-[100] bg-black/70 transition-opacity duration-300 ease-out data-[state=closed]:opacity-0"
      />
      <DialogContent
        :class="[
          'fixed left-1/2 top-1/2 z-[101] flex max-h-[85vh] w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-clip rounded-3xl border border-separator-border bg-background-full py-6 shadow-xs outline-none',
          'transition-[opacity,transform] duration-300 ease-out data-[state=closed]:opacity-0',
          sizeClass[size],
        ]"
      >
        <div class="flex items-start justify-between gap-4 px-6">
          <DialogTitle class="text-title-3-semibold text-text-primary">
            <slot name="title">{{ title }}</slot>
          </DialogTitle>
          <DialogClose
            class="cursor-pointer rounded-sm p-1 text-foreground-icon-secondary outline-none transition-colors hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            aria-label="关闭"
          >
            <svg viewBox="0 0 16 16" fill="none" class="size-4" aria-hidden="true">
              <path d="M4 4L12 12M12 4L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
          </DialogClose>
        </div>

        <div class="min-h-0 flex-1 overflow-y-auto px-6 pt-4">
          <slot />
        </div>

        <div class="flex items-center justify-end gap-2 px-6 pt-6">
          <slot name="footer" />
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
