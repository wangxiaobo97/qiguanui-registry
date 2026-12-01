<script setup lang="ts">
import { computed } from "vue";
import { cx } from "@/lib/cx";
import QiIcon from "@/components/icon/QiIcon.vue";

/**
 * Figma: Qiguan UI → Input (node 3665:1849)。
 *
 * 外壳：rounded-2lg、底色 background/tertiary、ring-2 inset 透明，
 * 靠 ring 变色表达 hover / focus / invalid —— 与 React 版
 * inputFieldClassName() 同一份配方，只是 Vue 侧颜色由状态计算得出。
 *
 * 尺寸：medium p-2（8 四周，撑出 36 高）、small h-8 px-1.5 py-2。
 */
const props = withDefaults(
  defineProps<{
    modelValue?: string;
    label?: string;
    hint?: string;
    placeholder?: string;
    size?: "medium" | "small";
    leadingIcon?: string;
    disabled?: boolean;
    invalid?: boolean;
    required?: boolean;
  }>(),
  { size: "medium", disabled: false, invalid: false, required: false },
);

const emit = defineEmits<{ "update:modelValue": [string] }>();

const value = computed({
  get: () => props.modelValue ?? "",
  set: (v: string) => emit("update:modelValue", v),
});

const shell = computed(() =>
  cx(
    "relative flex w-full items-center rounded-2lg bg-background-tertiary-default text-foreground-icon-tertiary",
    "ring-2 ring-inset ring-transparent transition-[background-color,box-shadow,color] duration-150 ease",
    props.size === "medium" ? "p-2" : "h-8 px-1.5 py-2",
    props.disabled && "bg-input-disabled-background text-input-disabled-foreground",
    props.invalid && "bg-background-tertiary-error text-foreground-icon-error",
    !props.disabled &&
      !props.invalid &&
      "hover:ring-border-button-hover focus-within:ring-border-button-active",
  ),
);
</script>

<template>
  <div class="group flex flex-col gap-1">
    <label v-if="label" class="text-body-medium text-text-primary">
      {{ label }}
      <span v-if="required" class="text-body-medium text-text-error-primary">*</span>
    </label>

    <div :class="shell">
      <div class="flex w-full min-w-0 items-center gap-2">
        <div class="flex min-w-0 flex-1 items-center gap-0.5">
          <QiIcon v-if="leadingIcon" :name="leadingIcon" cls="size-5 shrink-0" />
          <input
            v-model="value"
            :placeholder="placeholder"
            :disabled="disabled"
            :aria-invalid="invalid || undefined"
            class="min-w-0 flex-1 bg-transparent border-0 outline-none p-0 m-0 pl-1 font-sans text-body-medium text-text-primary placeholder:text-text-tertiary focus:placeholder:text-text-primary disabled:cursor-not-allowed disabled:text-input-disabled-text disabled:placeholder:text-input-disabled-text"
          />
        </div>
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
