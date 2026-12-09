<script setup lang="ts">
import { computed } from "vue";
import { RadioGroupRoot } from "reka-ui";

/**
 * RadioGroup —— 一组 Radio 的容器：方向键切换、单选、表单取值。
 * 默认纵向（vertical），传入 `orientation="horizontal"` 时横向并排并与表单输入框（h-9）基线对齐。
 */
const props = withDefaults(
  defineProps<{
    modelValue?: string;
    label?: string;
    disabled?: boolean;
    /** 排列方向：默认纵向，表单两列并排时可切横向。 */
    orientation?: "vertical" | "horizontal";
  }>(),
  { modelValue: "", disabled: false, orientation: "vertical" },
);

const emit = defineEmits<{ "update:modelValue": [string] }>();

const selected = computed({
  get: () => props.modelValue,
  set: (v: string) => emit("update:modelValue", v),
});
</script>

<template>
  <RadioGroupRoot
    v-model="selected"
    data-slot="radio-group"
    :disabled="disabled"
    :orientation="orientation"
    :class="orientation === 'horizontal' ? 'flex flex-col gap-1' : 'flex flex-col gap-2'"
  >
    <span v-if="label" class="text-body-medium text-text-primary">{{ label }}</span>
    <div :class="orientation === 'horizontal' ? 'flex min-h-9 flex-wrap items-center gap-x-5 gap-y-2' : 'flex flex-col gap-2'">
      <slot />
    </div>
  </RadioGroupRoot>
</template>
