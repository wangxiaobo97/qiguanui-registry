<script setup lang="ts">
import { computed, useAttrs, useTemplateRef } from "vue";
import { cx } from "@/lib/cx";
import QiIcon from "@/components/icon/QiIcon.vue";
import CloseButton from "@/components/button/CloseButton.vue";

defineOptions({ inheritAttrs: false });
const attrs = useAttrs();

/**
 * SearchField —— 对应 React 版 components/base/search-field。
 *
 * 外壳沿用 Input（同一套 hover / focus / invalid / disabled 状态与两种尺寸），
 * 左侧搜索图标，有字时右侧淡入小圆清除按钮。默认是胶囊形（表格上方、文档
 * 侧栏那个搜索框都是），表单里用 shape="rounded" 跟 Input 保持一致。
 *
 * Esc 清空，回车触发 submit。
 */
const props = withDefaults(
  defineProps<{
    modelValue?: string;
    label?: string;
    hint?: string;
    placeholder?: string;
    size?: "medium" | "small";
    shape?: "pill" | "rounded";
    disabled?: boolean;
    invalid?: boolean;
    clearLabel?: string;
  }>(),
  { modelValue: "", size: "medium", shape: "rounded", disabled: false, invalid: false, clearLabel: "清除" },
);

const emit = defineEmits<{
  "update:modelValue": [string];
  submit: [string];
  clear: [];
}>();

const inputRef = useTemplateRef<HTMLInputElement>("inputRef");

const value = computed({
  get: () => props.modelValue,
  set: (v: string) => emit("update:modelValue", v),
});

const isEmpty = computed(() => value.value.length === 0);

const shell = computed(() =>
  cx(
    "relative flex w-full items-center rounded-2lg",
    "border border-border-button-default bg-background-primary-default shadow-xs text-foreground-icon-tertiary",
    "transition-[background-color,border-color,box-shadow,color] duration-200 ease",
    props.size === "medium" ? "h-9 px-2" : "h-8 px-1.5",
    props.shape === "pill" && "rounded-full",
    props.disabled
      ? "cursor-not-allowed bg-background-primary-disabled text-text-tertiary shadow-none"
      : "hover:border-border-button-hover hover:bg-background-primary-hover",
    props.invalid && "border-border-error-default bg-background-tertiary-error text-foreground-icon-error",
    !props.disabled && !props.invalid && "focus-within:ring-2 focus-within:ring-border-focus-ring",
  ),
);

function clear() {
  value.value = "";
  emit("clear");
  inputRef.value?.focus();
}
</script>

<template>
  <div
    data-slot="search-field"
    v-bind="{ ...attrs, class: undefined }"
    :class="cx('group flex w-full flex-col items-start gap-1', attrs.class as string)"
  >
    <label v-if="label" class="text-body-medium text-text-primary">{{ label }}</label>

    <div :class="shell">
      <div class="flex w-full min-w-0 items-center gap-2">
        <div class="flex min-w-0 flex-1 items-center gap-0.5">
          <QiIcon name="QiSearch" :cls="size === 'medium' ? 'ms-1 size-5 shrink-0' : 'ms-1 size-4 shrink-0'" />

          <input
            ref="inputRef"
            v-model="value"
            type="search"
            :placeholder="placeholder"
            :disabled="disabled"
            :aria-invalid="invalid || undefined"
            :aria-label="!label ? placeholder : undefined"
            :class="
              cx(
                'min-w-0 flex-1 border-0 bg-transparent p-0 pl-1 font-sans text-text-primary outline-none placeholder:text-text-tertiary focus:placeholder:text-text-primary disabled:cursor-not-allowed disabled:text-input-disabled-text [&::-webkit-search-cancel-button]:hidden',
                size === 'medium' ? 'text-body-medium' : 'text-body-2-medium',
              )
            "
            @keydown.enter="emit('submit', value)"
            @keydown.esc="clear"
          />
        </div>

        <CloseButton
          size="2xs"
          :label="clearLabel"
          :tabindex="-1"
          :disabled="disabled"
          :class="
            cx(
              'me-0.5 bg-background-tertiary-hover transition-[opacity,scale,color] duration-150 ease-out',
              isEmpty || disabled ? 'pointer-events-none scale-50 opacity-0' : 'scale-100 opacity-100',
            )
          "
          @mousedown.prevent
          @click="clear"
        />
      </div>
    </div>

    <span
      v-if="hint"
      :class="cx('pt-px text-caption-1-medium', invalid ? 'text-text-error-primary' : 'text-text-secondary')"
    >
      {{ hint }}
    </span>
  </div>
</template>
