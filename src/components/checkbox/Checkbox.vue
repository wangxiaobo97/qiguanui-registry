<script setup lang="ts">
import { CheckboxIndicator, CheckboxRoot } from "reka-ui";
import { computed } from "vue";
import { cx } from "@/lib/cx";

/**
 * Checkbox —— 对应 React 版 components/base/checkbox（react-aria Checkbox）。
 *
 * Figma: radius/sm(4px)，md 16×16 / sm 14×14。
 * 选中态用 Button/Primary 的同一道渐变（bg-button-primary），
 * 未选中是白底 + border/checkbox/default + shadow/xs。
 * 半选（indeterminate）由 Reka 的 v-model="'indeterminate'" 支持。
 */
const props = withDefaults(
  defineProps<{
    modelValue?: boolean | "indeterminate";
    size?: "md" | "sm";
    disabled?: boolean;
  }>(),
  { modelValue: false, size: "md", disabled: false },
);

const emit = defineEmits<{ "update:modelValue": [boolean | "indeterminate"] }>();

const value = computed({
  get: () => props.modelValue,
  set: (v: boolean | "indeterminate") => emit("update:modelValue", v),
});

const boxSize = computed(() => (props.size === "md" ? "size-4" : "size-3.5"));
const labelStyle = computed(() => (props.size === "md" ? "text-body-medium" : "text-body-2-medium"));
</script>

<template>
  <label
    :class="
      cx(
        'group inline-flex select-none items-center',
        size === 'md' ? 'gap-2' : 'gap-1.5',
        disabled ? 'cursor-not-allowed' : 'cursor-pointer',
      )
    "
    data-slot="checkbox"
  >
    <CheckboxRoot
      v-model="value"
      :disabled="disabled"
      :class="
        cx(
          boxSize,
          'flex shrink-0 items-center justify-center rounded-sm border border-border-checkbox-default bg-background-primary-default shadow-xs outline-none transition-colors',
          'hover:border-neutral-400',
          'focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-border-focus-ring',
          'data-[state=checked]:border-transparent data-[state=checked]:bg-button-primary',
          'data-[state=indeterminate]:border-transparent data-[state=indeterminate]:bg-button-primary',
          'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
        )
      "
    >
      <CheckboxIndicator class="flex items-center justify-center text-text-white">
        <svg v-if="value === 'indeterminate'" viewBox="0 0 12 12" fill="none" class="size-2.5" aria-hidden="true">
          <path d="M2.5 6H9.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
        <svg v-else viewBox="0 0 12 12" fill="none" class="size-2.5" aria-hidden="true">
          <path d="M2 6.2L4.6 8.8L10 3.4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </CheckboxIndicator>
    </CheckboxRoot>

    <span v-if="$slots.default" :class="cx(labelStyle, 'min-w-0 text-text-primary')">
      <slot />
    </span>
  </label>
</template>
