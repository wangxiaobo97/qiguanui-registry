<script setup lang="ts">
import { computed } from "vue";
import { cx } from "@/lib/cx";
import QiIcon from "@/components/icon/QiIcon.vue";

/**
 * Figma: Qiguan UI → Buttons (node 3656:13819)。
 *
 * 尺寸与 React 版逐项一致（注释里的数值来自 Figma）：
 *                       Medium            Small                  Xs
 *   container          h=36 p=8 r=10     h=32 px=8 py=6 r=8     h=24 px=8 r=4
 *   icon               20×20             18×18                  14×14
 *   text               body-medium       body-medium            caption-1-semibold
 *
 * primary / danger 用渐变 + 悬停叠层，走 @utility bg-button-primary /
 * bg-button-danger，和 React 版同一份 CSS。
 */
type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "medium" | "small" | "xs";

const props = withDefaults(
  defineProps<{
    variant?: Variant;
    size?: Size;
    iconOnly?: boolean;
    /** 图标名，见 components/icon/icons.json。 */
    leadingIcon?: string;
    trailingIcon?: string;
    disabled?: boolean;
    type?: "button" | "submit" | "reset";
  }>(),
  { variant: "primary", size: "medium", iconOnly: false, disabled: false, type: "button" },
);

/** 允许父组件补充类名（比如 w-full）。 */
defineOptions({ inheritAttrs: false });

const base =
  "inline-flex items-center justify-center gap-0.5 whitespace-nowrap overflow-hidden font-sans select-none cursor-pointer button-press-motion outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-border-focus-ring disabled:cursor-not-allowed";

const sizeClass: Record<Size, string> = {
  medium: "h-9 rounded-2lg p-2 text-body-medium",
  small: "h-8 rounded-lg px-2 py-1.5 text-body-medium",
  xs: "h-6 rounded-sm px-2 text-caption-1-semibold",
};

/** icon-only 时 Medium 靠内容撑出 36×36；Small / Xs 要硬定尺寸。 */
const iconOnlySize: Record<Size, string> = {
  medium: "",
  small: "size-8 p-0",
  xs: "size-6 p-0",
};

const iconSize: Record<Size, string> = {
  medium: "size-5 shrink-0",
  small: "size-[18px] shrink-0",
  xs: "size-3.5 shrink-0",
};

const labelPad: Record<Size, string> = {
  medium: "inline-flex items-center justify-center px-1 shrink-0",
  small: "inline-flex items-center justify-center px-0.5 shrink-0",
  xs: "inline-flex items-center justify-center px-0.5 shrink-0",
};

const variantClass: Record<Variant, string> = {
  primary: "bg-button-primary text-text-white shadow-xs",
  danger: "bg-button-danger text-text-white shadow-xs",
  secondary:
    "bg-background-primary-default text-text-primary border border-border-button-default shadow-xs hover:bg-background-primary-hover hover:border-border-button-hover active:bg-background-primary-active active:border-border-button-active disabled:bg-background-primary-disabled disabled:border-border-button-default disabled:text-text-tertiary disabled:shadow-none",
  ghost:
    "bg-button-ghost-background text-button-ghost-foreground hover:bg-button-ghost-hover active:bg-button-ghost-active disabled:bg-button-ghost-disabled disabled:text-button-ghost-disabled-foreground disabled:shadow-none",
};

const classes = computed(() =>
  cx(base, sizeClass[props.size], variantClass[props.variant], props.iconOnly && iconOnlySize[props.size]),
);
</script>

<template>
  <button
    v-bind="$attrs"
    :type="type"
    :disabled="disabled"
    :class="classes"
    data-slot="button"
  >
    <QiIcon v-if="leadingIcon" :name="leadingIcon" :cls="iconSize[size]" />
    <span v-if="!iconOnly" :class="labelPad[size]">
      <slot />
    </span>
    <QiIcon v-if="!iconOnly && trailingIcon" :name="trailingIcon" :cls="iconSize[size]" />
  </button>
</template>
