<script setup lang="ts">
import { provide } from "vue";
import { AccordionRoot } from "reka-ui";
import { cx } from "@/lib/cx";
import type { AccordionIndicator, AccordionVariant } from "./types";

/**
 * Accordion —— 对应 React 版 components/base/accordion。
 *
 * 三种样式：
 *   divided    行间一条细线（默认）
 *   contained  一整块托盘里放卡片（落地页 FAQ 的用法）
 *   separated  每一项各自一张带边框的卡
 *
 * 折叠高度由 Reka 量出并写到 `--reka-accordion-content-height`，动画全在
 * CSS 里：面板 300ms 缓动展开，内容同时淡入、上浮 4px、从 4px 模糊变清晰。
 */
const props = withDefaults(
  defineProps<{
    modelValue?: string;
    variant?: AccordionVariant;
    indicator?: AccordionIndicator;
    /** 是否允许把展开的那一项再收起，默认允许。 */
    collapsible?: boolean;
  }>(),
  { modelValue: "", variant: "divided", indicator: "chevron", collapsible: true },
);

const emit = defineEmits<{ "update:modelValue": [string] }>();

provide("accordionVariant", props.variant);
provide("accordionIndicator", props.indicator);

const groupClass = {
  divided: "flex flex-col divide-y divide-separator-border",
  contained: "flex flex-col gap-[3px] rounded-[26px] bg-background-secondary-default p-[3px]",
  separated: "flex flex-col gap-2",
} as const;
</script>

<template>
  <AccordionRoot
    data-slot="accordion"
    type="single"
    :collapsible="collapsible"
    :model-value="modelValue || undefined"
    :class="cx(groupClass[variant])"
    @update:model-value="(v) => emit('update:modelValue', (v as string) ?? '')"
  >
    <slot />
  </AccordionRoot>
</template>
