<script setup lang="ts">
import { TooltipArrow, TooltipContent, TooltipPortal, TooltipRoot, TooltipTrigger } from "reka-ui";
import { cx } from "@/lib/cx";

/**
 * Tooltip —— 对应 React 版 components/base/tooltip。
 *
 * 浅色表面，和卡片 / 下拉同一族：
 *   surface  bg background/primary/default、1px border/button/default、
 *            radius/lg（8px）、shadow/dropdown、text/primary
 *   sizes    sm → px 10 py 6，Caption 1/Medium（12px）
 *            md → px 12 py 8，Body 1/Medium（14px）
 *   arrow    贴住触发器那一侧的实心小三角。四个方向各画一条路径而不是用 CSS
 *            旋转 —— 旋转 12×7 的图形后视觉占位变成 7×12，但布局盒不变，
 *            会和面板之间留出约 2.5px 的缝。
 *
 *   <Tooltip content="导出为 CSV"><Button>导出</Button></Tooltip>
 */
type Size = "sm" | "md";

withDefaults(
  defineProps<{
    content?: string;
    size?: Size;
    /** 显示指向触发器的小三角，默认显示。 */
    showArrow?: boolean;
    side?: "top" | "bottom" | "left" | "right";
    disabled?: boolean;
  }>(),
  { size: "sm", showArrow: true, side: "top", disabled: false },
);

const sizes: Record<Size, string> = {
  sm: "px-2.5 py-1.5 text-caption-1-medium",
  md: "rounded-2lg px-3 py-2 text-body-medium",
};
</script>

<template>
  <TooltipRoot :delay-duration="0" :disable-closing-trigger="false">
    <TooltipTrigger as-child :disabled="disabled">
      <!--
        默认插槽也当触发器：绝大多数用法是「包一个按钮」，要求写 <template #trigger>
        只会让人漏掉 —— 漏掉时页面上什么都不显示，而且不报错。具名槽留给需要
        精确控制挂载元素的场景。
      -->
      <slot name="trigger"><slot /></slot>
    </TooltipTrigger>

    <TooltipPortal>
      <TooltipContent
        data-slot="tooltip"
        :side="side"
        :side-offset="10"
        :class="
          cx(
            'qg-tooltip pointer-events-none z-50 max-w-[240px] select-none rounded-lg border border-border-button-default bg-background-primary-default text-text-primary shadow-dropdown',
            sizes[size],
          )
        "
      >
        <span v-if="showArrow" aria-hidden class="qg-tooltip-arrow">
          <svg
            v-for="dir in ['top', 'bottom', 'left', 'right']"
            :key="dir"
            :class="`qg-tooltip-arrow--${dir}`"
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

        <slot>{{ content }}</slot>
      </TooltipContent>
    </TooltipPortal>
  </TooltipRoot>
</template>

<style scoped>
/* 进场：淡入 + 从 95% 放大 + 2px 模糊。退出 Reka 立刻卸载，所以只做进场。 */
.qg-tooltip[data-state="delayed-open"],
.qg-tooltip[data-state="instant-open"] {
  animation: qg-tooltip-in 200ms ease-out;
}

@keyframes qg-tooltip-in {
  from {
    opacity: 0;
    scale: 0.9;
    filter: blur(4px);
  }
}

/* 小三角：外层跟着 data-side 摆位置，只显示对应方向的那一个。 */
.qg-tooltip-arrow {
  position: absolute;
  display: block;
}

.qg-tooltip-arrow > svg {
  display: none;
}

.qg-tooltip[data-side="top"] .qg-tooltip-arrow {
  bottom: -6px;
  left: 50%;
  translate: -50% 0;
}

.qg-tooltip[data-side="top"] .qg-tooltip-arrow--top {
  display: block;
}

.qg-tooltip[data-side="bottom"] .qg-tooltip-arrow {
  top: -6px;
  left: 50%;
  translate: -50% 0;
}

.qg-tooltip[data-side="bottom"] .qg-tooltip-arrow--bottom {
  display: block;
}

.qg-tooltip[data-side="left"] .qg-tooltip-arrow {
  right: -6px;
  top: 50%;
  translate: 0 -50%;
}

.qg-tooltip[data-side="left"] .qg-tooltip-arrow--left {
  display: block;
}

.qg-tooltip[data-side="right"] .qg-tooltip-arrow {
  left: -6px;
  top: 50%;
  translate: 0 -50%;
}

.qg-tooltip[data-side="right"] .qg-tooltip-arrow--right {
  display: block;
}
</style>
