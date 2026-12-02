<script setup lang="ts">
import { computed } from "vue";
import { cx } from "@/lib/cx";
import data from "./social.json";

/**
 * SocialButton —— 第三方登录按钮，24 家预置品牌 + custom。
 *
 * 品牌按名字给（brand="google"），logo、品牌色、无障碍名一次带齐，不会各写各的。
 *
 *   <SocialButton brand="google" />
 *   <SocialButton brand="github" appearance="white" />
 *   <SocialButton brand="apple" icon-only />
 *   <SocialButton brand="figma" href="/auth/figma" />
 *
 * 三档外观：colorful 用品牌色填充（默认），black 是纯黑高对比，white 是描边款，
 * 也只有描边款会露出品牌的多色正版标。
 */

type Appearance = "colorful" | "black" | "white";

const providers = data.providers as Record<string, { label: string; brand: string; viewBox: string; path: string }>;
const logos = data.logos as Record<string, { viewBox: string; body: string }>;

const props = withDefaults(
  defineProps<{
    brand: string;
    size?: "medium" | "small";
    appearance?: Appearance;
    /** 只显示 logo 的方形按钮，文案转为 aria-label。 */
    iconOnly?: boolean;
    /** 撑满容器，不再固定 300px。 */
    fullWidth?: boolean;
    /** 给则渲染 a 标签（OAuth 跳转）。 */
    href?: string;
    /** brand="custom" 时的名字。 */
    label?: string;
    /** brand="custom" 时的填充色。 */
    color?: string;
    disabled?: boolean;
  }>(),
  { size: "medium", appearance: "colorful", iconOnly: false, fullWidth: false, disabled: false },
);

defineOptions({ inheritAttrs: false });

const meta = computed(() => (props.brand === "custom" ? undefined : (providers[props.brand] ?? undefined)));

const label = computed(() => (props.brand === "custom" ? (props.label ?? "SSO") : (meta.value?.label ?? props.brand)));
const fill = computed(() => (props.brand === "custom" ? (props.color ?? "#000000") : (meta.value?.brand ?? "#000000")));

/** 只有描边款用正版多色标；品牌色或纯黑底上它会跟背景打架。 */
const colorLogo = computed(() =>
  props.appearance === "white" && props.brand !== "custom" ? logos[props.brand] : undefined,
);

/** 近黑正版标在暗色面上会糊掉，按官方给暗底的处理翻白。 */
const DARK_INVERTED = new Set(["apple", "github", "x"]);

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap overflow-hidden font-sans select-none cursor-pointer button-press-motion transition-[background-color,border-color,box-shadow,color,filter] duration-150 ease outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-border-focus-ring disabled:cursor-not-allowed disabled:opacity-60";

const sizeClass = computed(() => {
  if (props.iconOnly) {
    return props.size === "small" ? "size-8 w-8 rounded-lg px-0" : "size-9 w-9 rounded-2lg px-0";
  }
  return props.size === "small"
    ? "h-8 w-[250px] rounded-lg px-2.5 text-body-medium"
    : "h-9 w-[300px] rounded-2lg px-3 text-body-medium";
});

const glyphClass = computed(() => (props.size === "small" ? "size-4 shrink-0" : "size-[18px] shrink-0"));

const appearanceClass: Record<Appearance, string> = {
  colorful: "text-white shadow-xs",
  black: "bg-neutral-950 text-white shadow-xs hover:bg-neutral-800 active:bg-neutral-900",
  white:
    "bg-background-primary-default text-text-primary border border-border-button-default shadow-xs hover:bg-background-primary-hover hover:border-border-button-hover active:bg-background-primary-active active:border-border-button-active",
};

/** 品牌色是系统 token（Google）时直接用主按钮那套渐变与态。 */
const systemFill = computed(() => props.appearance === "colorful" && fill.value.startsWith("var("));

const classes = computed(() =>
  cx(
    base,
    sizeClass.value,
    appearanceClass[props.appearance],
    systemFill.value ? "bg-button-primary" : props.appearance === "colorful" && "hover:brightness-[1.06] active:brightness-95",
    props.fullWidth && !props.iconOnly && "w-full",
  ),
);

const inlineStyle = computed(() =>
  props.appearance === "colorful" && !systemFill.value
    ? {
        backgroundImage: `linear-gradient(180deg, ${fill.value} 0%, oklch(from ${fill.value} calc(l - 0.04) calc(c + 0.01) h) 100%)`,
      }
    : undefined,
);

const accessibleName = computed(() => (props.iconOnly ? `继续使用 ${label.value}` : undefined));
</script>

<template>
  <component
    :is="href ? 'a' : 'button'"
    data-slot="social-button"
    v-bind="$attrs"
    :href="href"
    :type="href ? undefined : 'button'"
    :disabled="href ? undefined : disabled"
    :aria-label="accessibleName"
    :class="classes"
    :style="inlineStyle"
  >
    <span v-if="brand === 'custom'" :class="cx(glyphClass, 'inline-flex items-center justify-center')">
      <slot name="icon" />
    </span>

    <!-- 正版多色标自带 fill，只能整段插入；内容来自本仓库的构建期常量。 -->
    <svg
      v-else-if="colorLogo"
      :viewBox="colorLogo.viewBox"
      aria-hidden="true"
      :class="cx(glyphClass, DARK_INVERTED.has(brand) && 'dark:[&_path]:fill-white')"
      v-html="colorLogo.body"
    />

    <svg
      v-else-if="meta"
      :viewBox="meta.viewBox"
      aria-hidden="true"
      :class="glyphClass"
      :style="appearance === 'white' ? { color: fill } : undefined"
    >
      <path :d="meta.path" fill="currentColor" />
    </svg>

    <span v-if="!iconOnly" class="truncate">
      <slot>{{ `继续使用 ${label}` }}</slot>
    </span>
  </component>
</template>
