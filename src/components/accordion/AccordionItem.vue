<script setup lang="ts">
import { computed, inject } from "vue";
import {
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
} from "reka-ui";
import { cx } from "@/lib/cx";
import QiIcon from "@/components/icon/QiIcon.vue";
import type { AccordionIndicator, AccordionVariant } from "./types";

/**
 * 手风琴里的一项。触发器是真正的 button（带 aria-expanded），
 * 收起的面板仍可被页内搜索命中并由浏览器自动展开。
 */
const props = withDefaults(
  defineProps<{
    value: string;
    title: string;
    /** 标题下方的补充说明，比如「已开启 3 项」。 */
    description?: string;
    /** 标题前的图标名，见 components/icon/icons.json。 */
    icon?: string;
    /** 标题的标题层级，默认 h3。 */
    headingLevel?: 2 | 3 | 4 | 5 | 6;
    disabled?: boolean;
  }>(),
  { headingLevel: 3, disabled: false },
);

const variant = inject<AccordionVariant>("accordionVariant", "divided");
const indicator = inject<AccordionIndicator>("accordionIndicator", "chevron");

const itemClass = {
  divided: "",
  contained: "rounded-[23px] bg-background-primary-default",
  separated: "rounded-2xl border border-border-button-default bg-background-full shadow-xs",
} as const;

const triggerClass = {
  divided: "rounded-lg py-4",
  contained: "rounded-[23px] px-5 py-4",
  separated: "rounded-2xl px-4 py-3.5",
} as const;

const contentClass = {
  divided: "pb-4",
  contained: "px-5 pb-5",
  separated: "px-4 pb-4",
} as const;

const heading = computed(() => `h${props.headingLevel}`);
/**
 * 加号自己画两条线，不用 QiAdd —— qingicon 的 QiAdd 是「方框 + 右下角加号」，
 * 旋转 45° 之后读起来像一个歪掉的方框，不是「加号变叉」。
 */
const indicatorIcon = computed(() => (indicator === "plus" ? "" : "QiChevronDown"));
</script>

<template>
  <AccordionItem
    :value="value"
    :disabled="disabled"
    data-slot="accordion-item"
    :class="cx('qg-acc-item group/item', itemClass[variant])"
  >
    <AccordionHeader :class="['flex', heading]">
      <AccordionTrigger
        :class="
          cx(
            'group/trigger flex w-full cursor-pointer items-center gap-3 text-start outline-none',
            'focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring',
            'disabled:cursor-not-allowed',
            triggerClass[variant],
          )
        "
      >
        <QiIcon v-if="icon" :name="icon" cls="size-5 shrink-0 text-foreground-icon-secondary" />

        <span class="flex min-w-0 flex-1 flex-col gap-0.5">
          <span class="text-headline-medium text-text-primary">{{ title }}</span>
          <span v-if="description" class="text-body-regular text-text-secondary">{{ description }}</span>
        </span>

        <svg
          v-if="indicator === 'plus'"
          aria-hidden
          viewBox="0 0 20 20"
          fill="none"
          :class="
            cx(
              'qg-acc-indicator size-5 shrink-0 text-foreground-icon-tertiary transition-[rotate,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
              'group-hover/trigger:text-foreground-icon-secondary group-data-[state=open]/item:text-foreground-icon-primary',
            )
          "
        >
          <path d="M10 4V16M4 10H16" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
        <QiIcon
          v-else
          name="QiChevronDown"
          :cls="
            cx(
              'qg-acc-indicator size-5 shrink-0 text-foreground-icon-tertiary transition-[rotate,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
              'group-hover/trigger:text-foreground-icon-secondary group-data-[state=open]/item:text-foreground-icon-primary',
            )
          "
        />
      </AccordionTrigger>
    </AccordionHeader>

    <AccordionContent data-slot="accordion-panel" class="qg-acc-panel">
      <div
        :class="
          cx(
            'qg-acc-content-inner text-body-regular text-text-secondary',
            contentClass[variant],
          )
        "
      >
        <slot />
      </div>
    </AccordionContent>
  </AccordionItem>
</template>

<style scoped>
/* 面板高度由 Reka 量好写在变量上，这里只做高度过渡。 */
.qg-acc-panel {
  overflow: clip;
  transition: height 300ms cubic-bezier(0.22, 1, 0.36, 1);
}

.qg-acc-panel[data-state="open"] {
  height: var(--reka-accordion-content-height);
}

.qg-acc-panel[data-state="closed"] {
  height: 0;
}

.qg-acc-content-inner {
  opacity: 0;
  translate: 0 -4px;
  filter: blur(4px);
  transition:
    opacity 300ms cubic-bezier(0.22, 1, 0.36, 1),
    translate 300ms cubic-bezier(0.22, 1, 0.36, 1),
    filter 300ms cubic-bezier(0.22, 1, 0.36, 1);
}

.group\/item[data-state="open"] .qg-acc-content-inner {
  opacity: 1;
  translate: 0 0;
  filter: blur(0);
}

.group\/item[data-state="open"] .qg-acc-indicator {
  rotate: 180deg;
}

@media (prefers-reduced-motion: reduce) {
  .qg-acc-panel,
  .qg-acc-content-inner {
    transition: none;
  }
}
</style>
