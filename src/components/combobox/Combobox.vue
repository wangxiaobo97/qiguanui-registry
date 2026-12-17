<script setup lang="ts">
import { computed, useAttrs } from "vue";
defineOptions({ inheritAttrs: false });
const attrs = useAttrs();
import {
  ComboboxAnchor,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxPortal,
  ComboboxRoot,
  ComboboxTrigger,
  ComboboxViewport,
} from "reka-ui";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";

/**
 * Combobox —— 边打字边筛的输入框：选负责人、选城市、选时区。
 *
 *   <Combobox v-model="owner" :items="people" label="负责人" placeholder="搜索姓名" />
 *
 * 外壳与 Input 同一套（同样悬停与聚焦的 ring、错误态、两档高度），
 * 列表用 Select 的那张菜单面：radius/2lg 行、悬停底色、选中打勾。
 * 列表贴整个输入框的宽度展开，不贴裸 input。
 */
type Item = { value: string; label: string; hint?: string };

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    items: Item[];
    label?: string;
    hint?: string;
    placeholder?: string;
    /** 没有匹配项时的一句提示。 */
    emptyText?: string;
    leadingIcon?: string;
    size?: "medium" | "small";
    disabled?: boolean;
    invalid?: boolean;
    required?: boolean;
    /** 打字时按 label 过滤；关掉就只能点选。 */
    filterable?: boolean;
  }>(),
  {
    size: "medium",
    emptyText: "没有匹配项",
    disabled: false,
    invalid: false,
    required: false,
    filterable: true,
  },
);

const emit = defineEmits<{ "update:modelValue": [string] }>();

const value = computed({
  get: () => props.modelValue,
  set: (v: string) => emit("update:modelValue", v),
});

const shell = computed(() =>
  cx(
    "relative flex w-full items-center gap-2 rounded-2lg",
    "border border-border-button-default bg-background-primary-default shadow-xs text-foreground-icon-tertiary",
    "transition-[background-color,border-color,box-shadow,color] duration-200 ease",
    props.size === "medium" ? "h-9 px-2" : "h-8 px-1.5",
    props.disabled
      ? "cursor-not-allowed bg-background-primary-disabled text-text-tertiary shadow-none"
      : "hover:border-border-button-hover hover:bg-background-primary-hover",
    props.invalid && "border-border-error-default bg-background-tertiary-error text-foreground-icon-error",
    !props.disabled && !props.invalid && "focus-within:ring-2 focus-within:ring-border-focus-ring",
  ),
);

const inputClass = computed(() =>
  cx(
    "min-w-0 flex-1 border-0 bg-transparent p-0 font-sans text-body-medium text-text-primary outline-none placeholder:text-text-tertiary",
    "disabled:cursor-not-allowed disabled:text-input-disabled-text",
    props.leadingIcon ? "pl-0" : "pl-1",
  ),
);
</script>

<template>
  <ComboboxRoot
    v-model="value"
    data-slot="combobox"
    v-bind="{ ...attrs, class: undefined }"
    :disabled="disabled"
    :ignore-filter="!filterable"
    :reset-search-term-on-blur="false"
    :class="cx('group flex w-full flex-col gap-1', attrs.class as string)"
  >
    <label v-if="label" class="text-body-medium text-text-primary">
      {{ label }}
      <span v-if="required" class="text-body-medium text-text-error-primary">*</span>
    </label>

    <ComboboxAnchor>
      <div :class="shell">
        <QiIcon v-if="leadingIcon" :name="leadingIcon" cls="size-5 shrink-0" />

        <!-- 选中后框里回显的是 label，不是 value；Reka 默认会直接把 value 当文本显示。 -->
        <ComboboxInput
          :class="inputClass"
          :display-value="(v: string) => items.find((item) => item.value === v)?.label ?? v"
          :placeholder="placeholder"
          :aria-invalid="invalid || undefined"
        />

        <ComboboxTrigger
          class="-m-1 flex shrink-0 cursor-pointer items-center justify-center rounded-md p-1 text-text-secondary outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          aria-label="展开列表"
        >
          <QiIcon name="QiChevronDown" cls="size-4 transition-transform duration-200 ease group-data-[state=open]:rotate-180" />
        </ComboboxTrigger>
      </div>
    </ComboboxAnchor>

    <ComboboxPortal>
      <ComboboxContent
        position="popper"
        :side-offset="4"
        class="z-50 max-h-[240px] w-[var(--reka-combobox-trigger-width)] max-w-[calc(100vw_-_32px)] overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default p-2 shadow-dropdown outline-none"
      >
        <ComboboxViewport class="flex max-h-[224px] flex-col gap-1 overflow-y-auto overscroll-contain outline-none">
          <ComboboxEmpty class="px-2 py-2 text-body-medium text-text-tertiary">{{ emptyText }}</ComboboxEmpty>

          <ComboboxItem
            v-for="item in items"
            :key="item.value"
            :value="item.value"
            class="flex w-full cursor-pointer items-center justify-between gap-2 rounded-2lg p-2 text-left text-body-medium text-text-primary outline-none transition-colors data-[highlighted]:bg-dropdown-item-hover-background data-[state=checked]:bg-dropdown-item-hover-background"
          >
            <span class="flex min-w-0 flex-1 items-center gap-2">
              <span class="truncate">{{ item.label }}</span>
              <span v-if="item.hint" class="shrink-0 text-caption-1-medium text-text-tertiary">{{ item.hint }}</span>
            </span>
            <ComboboxItemIndicator>
              <QiIcon name="QiCharCheck" cls="size-4 shrink-0 text-accent-500" />
            </ComboboxItemIndicator>
          </ComboboxItem>
        </ComboboxViewport>
      </ComboboxContent>
    </ComboboxPortal>

    <span v-if="hint" :class="cx('pt-px text-caption-1-medium', invalid ? 'text-text-error-primary' : 'text-text-secondary')">
      {{ hint }}
    </span>
  </ComboboxRoot>
</template>
