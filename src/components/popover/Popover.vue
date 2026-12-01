<script setup lang="ts">
import { computed } from "vue";
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from "reka-ui";
import { cx } from "@/lib/cx";

/**
 * Popover —— 对应 React 版 components/base/popover。
 *
 * 挂在触发器旁的自由内容块：分享链接、一小段表单、说明文字。定位与翻转由
 * Reka 负责，Esc 关闭、关闭后焦点回到触发器。
 *
 * 表面：radius 20、p-1.5、1px border/button/default、bg/primary、
 * shadow/dropdown；内层内容区再留 p-2.5、gap-3。
 *
 *   <Popover title="分享看板" description="拿到链接的人可以只读查看">
 *     <template #trigger><Button variant="secondary">分享</Button></template>
 *     ……内容……
 *     <template #footer><Button size="small">复制链接</Button></template>
 *   </Popover>
 */
const props = withDefaults(
  defineProps<{
    open?: boolean;
    title?: string;
    description?: string;
    /** 表面宽度类，默认 w-80。 */
    width?: string;
    showArrow?: boolean;
    side?: "top" | "bottom" | "left" | "right";
    align?: "start" | "center" | "end";
    /**
     * 点外部是否关闭。默认关 —— 但「点确定才关」这类表单浮层要传 false，
     * 否则用户点一下输入框外面填的内容就丢了。
     */
    closeOnOutside?: boolean;
  }>(),
  { open: false, width: "w-80", showArrow: false, side: "bottom", align: "center", closeOnOutside: true },
);

const emit = defineEmits<{ "update:open": [boolean] }>();

const isOpen = computed({
  get: () => props.open,
  set: (v: boolean) => emit("update:open", v),
});
</script>

<template>
  <PopoverRoot v-model:open="isOpen">
    <PopoverTrigger as-child>
      <slot name="trigger" />
    </PopoverTrigger>

    <PopoverPortal>
      <PopoverContent
        data-slot="popover"
        :side="side"
        :align="align"
        :side-offset="showArrow ? 10 : 8"
        @interact-outside="(event: Event) => { if (!closeOnOutside) event.preventDefault(); }"
        :class="
          cx(
            'qg-popover z-[110] max-w-[calc(100vw-32px)]',
            'rounded-[20px] border border-border-button-default bg-background-primary-default p-1.5 shadow-dropdown outline-none',
            width,
          )
        "
      >
        <span v-if="showArrow" aria-hidden class="qg-popover-arrow">
          <svg
            v-for="dir in ['top', 'bottom', 'left', 'right']"
            :key="dir"
            :class="`qg-popover-arrow--${dir}`"
            :width="dir === 'left' || dir === 'right' ? 7 : 12"
            :height="dir === 'left' || dir === 'right' ? 12 : 7"
            :viewBox="dir === 'left' || dir === 'right' ? '0 0 7 12' : '0 0 12 7'"
            class="block overflow-visible fill-background-primary-default stroke-border-button-default"
          >
            <path
              :d="
                dir === 'top'
                  ? 'M0 0 L6 6 L12 0'
                  : dir === 'bottom'
                    ? 'M0 7 L6 1 L12 7'
                    : dir === 'left'
                      ? 'M0 0 L6 6 L0 12'
                      : 'M7 0 L1 6 L7 12'
              "
            />
          </svg>
        </span>

        <div class="flex flex-col gap-3 p-2.5">
          <div v-if="title || description" class="flex flex-col gap-0.5">
            <span class="text-body-medium text-text-primary">{{ title }}</span>
            <p v-if="description" class="text-body-2-regular text-text-secondary">{{ description }}</p>
          </div>

          <slot />

          <div v-if="$slots.footer" class="flex items-center justify-end gap-2">
            <slot name="footer" />
          </div>
        </div>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>

<style scoped>
.qg-popover[data-state="open"] {
  animation: qg-popover-in 150ms ease-out;
}

@keyframes qg-popover-in {
  from {
    opacity: 0;
    scale: 0.95;
    filter: blur(2px);
  }
}

.qg-popover-arrow {
  position: absolute;
  display: block;
}

.qg-popover-arrow > svg {
  display: none;
}

.qg-popover[data-side="top"] .qg-popover-arrow {
  bottom: -6px;
  left: 50%;
  translate: -50% 0;
}

.qg-popover[data-side="top"] .qg-popover-arrow--top {
  display: block;
}

.qg-popover[data-side="bottom"] .qg-popover-arrow {
  top: -6px;
  left: 50%;
  translate: -50% 0;
}

.qg-popover[data-side="bottom"] .qg-popover-arrow--bottom {
  display: block;
}

.qg-popover[data-side="left"] .qg-popover-arrow {
  right: -6px;
  top: 50%;
  translate: 0 -50%;
}

.qg-popover[data-side="left"] .qg-popover-arrow--left {
  display: block;
}

.qg-popover[data-side="right"] .qg-popover-arrow {
  left: -6px;
  top: 50%;
  translate: 0 -50%;
}

.qg-popover[data-side="right"] .qg-popover-arrow--right {
  display: block;
}
</style>
