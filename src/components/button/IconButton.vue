<script setup lang="ts">
import { computed } from "vue";
import { cx } from "@/lib/cx";
import QiIcon from "@/components/icon/QiIcon.vue";

/**
 * Figma: Qiguan UI → dashboard 1 icon-only buttons
 * （通知按钮 3731:3035，表格行操作 3731:3284/3287/3290）。
 *
 * 方形纯图标按钮。与 Button 的 small 不同：两种尺寸都保持 radius/2lg（10px）。
 *
 *            容器      padding   图标
 *   medium   36×36     8         20×20
 *   small    32×32     8         16×16
 *
 * 设计里只有 secondary 一种（白底、border/button/default、shadow/xs）。
 */
type Size = "medium" | "small";

const props = withDefaults(
  defineProps<{
    /** 图标名，见 components/icon/icons.json。 */
    icon: string;
    size?: Size;
    /** 无障碍名称，纯图标按钮必填。 */
    label: string;
    disabled?: boolean;
    type?: "button" | "submit" | "reset";
  }>(),
  { size: "medium", disabled: false, type: "button" },
);

defineOptions({ inheritAttrs: false });

const sizeClass: Record<Size, string> = {
  medium: "size-9",
  small: "size-8",
};

const iconSize: Record<Size, string> = {
  medium: "size-5 shrink-0",
  small: "size-4 shrink-0",
};

const classes = computed(() =>
  cx(
    "relative inline-flex shrink-0 items-center justify-center overflow-visible rounded-2lg",
    "bg-background-primary-default text-foreground-icon-primary",
    "border border-border-button-default shadow-xs",
    "select-none cursor-pointer",
    "transition-[background-color,border-color,box-shadow,color] duration-150 ease",
    "outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-border-focus-ring",
    "hover:bg-background-primary-hover hover:border-border-button-hover",
    "active:bg-background-primary-active active:border-border-button-active",
    "disabled:cursor-not-allowed disabled:bg-background-primary-disabled disabled:border-border-button-default disabled:opacity-60 disabled:shadow-none",
    sizeClass[props.size],
  ),
);
</script>

<template>
  <button
    v-bind="$attrs"
    :type="type"
    :disabled="disabled"
    :aria-label="label"
    :class="classes"
    data-slot="icon-button"
  >
    <QiIcon :name="icon" :cls="iconSize[size]" />
  </button>
</template>
