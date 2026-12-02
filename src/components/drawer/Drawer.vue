<script setup lang="ts">
import { computed } from "vue";
import { DialogClose, DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import { cx } from "@/lib/cx";

/**
 * Drawer —— 对应 React 版 components/base/drawer。
 *
 * 与 Modal 同一个 Dialog 内核（焦点陷阱、Esc 关闭、点遮罩关闭都会带回触发器），
 * 只是面板贴边、带位移动效：从哪条边进来就滑哪条边，面板本体离视口 12px、
 * 圆角 3xl、surface 与 Modal 一致。
 *
 *   <Drawer v-model:open="filterOpen" title="筛选" placement="end" size="md">
 *     <p>…</p>
 *     <template #footer><Button>应用</Button></template>
 *   </Drawer>
 */
const props = withDefaults(
  defineProps<{
    open?: boolean;
    title?: string;
    /** 从哪条边进来。 */
    placement?: "start" | "end" | "top" | "bottom";
    /** 侧边抽屉的宽度：320 / 400 / 600。 */
    size?: "sm" | "md" | "lg";
    /** 没有 title 时的可访问名。 */
    ariaLabel?: string;
  }>(),
  { open: false, placement: "end", size: "md", ariaLabel: "抽屉" },
);

const emit = defineEmits<{ "update:open": [boolean] }>();

const isOpen = computed({
  get: () => props.open,
  set: (v: boolean) => emit("update:open", v),
});

const SIDE_SIZE = {
  sm: "max-w-[320px]",
  md: "max-w-[400px]",
  lg: "max-w-[600px]",
};

/** calc 里的空格在 Tailwind 任意值里要写成下划线，否则整条声明无效。 */
const EDGE = {
  end: "inset-y-2 right-2 sm:inset-y-3 sm:right-3 h-auto data-[state=closed]:translate-x-[calc(100%_+_24px)]",
  start: "inset-y-2 left-2 sm:inset-y-3 sm:left-3 h-auto data-[state=closed]:-translate-x-[calc(100%_+_24px)]",
  top: "inset-x-2 top-2 sm:inset-x-3 sm:top-3 max-h-[85vh] data-[state=closed]:-translate-y-[calc(100%_+_24px)]",
  bottom: "inset-x-2 bottom-2 sm:inset-x-3 sm:bottom-3 max-h-[85vh] data-[state=closed]:translate-y-[calc(100%_+_24px)]",
};

const panelClass = computed(() =>
  cx(
    "fixed z-[101] flex w-[calc(100vw_-_16px)] flex-col overflow-clip rounded-3xl border border-separator-border bg-background-full shadow-xs outline-none sm:w-[calc(100vw_-_24px)]",
    "transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] data-[state=open]:translate-x-0 data-[state=open]:translate-y-0",
    EDGE[props.placement],
    props.placement === "start" || props.placement === "end" ? SIDE_SIZE[props.size] : "",
  ),
);
</script>

<template>
  <DialogRoot v-model:open="isOpen">
    <DialogPortal>
      <DialogOverlay
        class="fixed inset-0 z-[100] bg-black/40 transition-opacity duration-300 ease-out data-[state=closed]:opacity-0"
      />

      <DialogContent :class="panelClass">
        <div class="flex items-start justify-between gap-4 px-6 pt-6">
          <DialogTitle :class="title ? 'text-title-3-semibold text-text-primary' : 'sr-only'">
            {{ title ?? ariaLabel }}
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

        <div v-if="$slots.footer" class="flex items-center justify-end gap-2 px-6 pb-6 pt-6">
          <slot name="footer" />
        </div>
        <div v-else class="pb-6" />
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
