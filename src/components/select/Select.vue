<script setup lang="ts">
import { computed } from "vue";
import {
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectViewport,
} from "reka-ui";
import { cx } from "@/lib/cx";
import QiIcon from "@/components/icon/QiIcon.vue";

/**
 * Select —— 对应 React 版 components/base/select（react-aria ListBox）。
 *
 * Vue 侧换成 Reka UI 的 Select：语义一致（listbox + 键盘导航 + 焦点回收），
 * 但写法从「集合式 children」变成 Root/Trigger/Content 的 parts 组合。
 *
 * 触发器尺寸与 Input / DatePicker 逐项对齐：px-3（12px）刚好等于
 * 「外壳 p-2(8) + 内层 pl-1(4) + 边框 1」，同一行里文字左边缘对得上。
 */
type Item = { value: string; label: string };

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    items: Item[];
    label?: string;
    hint?: string;
    placeholder?: string;
    size?: "medium" | "small";
    disabled?: boolean;
    invalid?: boolean;
    required?: boolean;
  }>(),
  { size: "medium", disabled: false, invalid: false, required: false },
);

const emit = defineEmits<{ "update:modelValue": [string] }>();

const value = computed({
  get: () => props.modelValue,
  set: (v: string) => emit("update:modelValue", v),
});

const triggerClass = computed(() =>
  cx(
    "flex w-full cursor-pointer items-center justify-between rounded-2lg",
    "border border-border-button-default bg-background-primary-default shadow-xs text-text-primary",
    "transition-[background-color,border-color,box-shadow,padding,font-size] duration-200 ease",
    "hover:bg-background-primary-hover hover:border-border-button-hover",
    "outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-border-focus-ring",
    "disabled:cursor-not-allowed disabled:bg-background-primary-disabled disabled:text-text-tertiary disabled:shadow-none",
    props.size === "small"
      ? "gap-1 px-[7px] py-1 text-body-2-medium"
      : "gap-1.5 px-3 py-2 text-body-medium",
  ),
);
</script>

<template>
  <div :class="cx('group flex flex-col', (label || hint) && 'gap-1')">
    <label v-if="label" class="text-body-medium text-text-primary">
      {{ label }}
      <span v-if="required" class="text-body-medium text-text-error-primary">*</span>
    </label>

    <SelectRoot v-model="value" :disabled="disabled">
      <SelectTrigger :class="triggerClass" aria-label="选择">
        <SelectValue :placeholder="placeholder" class="min-w-0 truncate text-left" />
        <QiIcon
          name="QiChevronDown"
          :cls="size === 'small' ? 'size-3.5 shrink-0 text-text-secondary' : 'size-4 shrink-0 text-text-secondary'"
        />
      </SelectTrigger>

      <SelectPortal>
        <SelectContent
          position="popper"
          :side-offset="4"
          class="z-50 max-h-[240px] w-[var(--reka-select-trigger-width)] max-w-[calc(100vw-32px)] overflow-y-auto rounded-2xl border border-border-button-default bg-background-primary-default p-2 shadow-dropdown transition duration-150 ease-out outline-none data-[state=open]:opacity-100"
        >
          <SelectViewport class="flex w-full flex-col gap-1 outline-none">
            <SelectItem
              v-for="item in items"
              :key="item.value"
              :value="item.value"
              class="flex w-full cursor-pointer items-center justify-between gap-2 rounded-2lg p-2 text-left text-body-medium text-text-primary outline-none transition-colors data-[highlighted]:bg-dropdown-item-hover-background data-[state=checked]:bg-dropdown-item-hover-background"
            >
              <SelectItemText>{{ item.label }}</SelectItemText>
              <SelectItemIndicator>
                <QiIcon name="QiCharCheck" cls="size-4 shrink-0" />
              </SelectItemIndicator>
            </SelectItem>
          </SelectViewport>
        </SelectContent>
      </SelectPortal>
    </SelectRoot>

    <span
      v-if="hint"
      :class="cx('pt-px text-caption-1-medium', invalid ? 'text-text-error-primary' : 'text-text-secondary')"
    >
      {{ hint }}
    </span>
  </div>
</template>
