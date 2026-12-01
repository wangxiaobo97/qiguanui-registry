<script setup lang="ts">
import { computed } from "vue";
import { RadioGroupRoot } from "reka-ui";

/**
 * RadioGroup —— 一组 Radio 的容器：方向键切换、单选、表单取值。
 * 间距 gap-2，纵向。可选一行标签。
 */
const props = withDefaults(
  defineProps<{ modelValue?: string; label?: string; disabled?: boolean }>(),
  { modelValue: "", disabled: false },
);

const emit = defineEmits<{ "update:modelValue": [string] }>();

const selected = computed({
  get: () => props.modelValue,
  set: (v: string) => emit("update:modelValue", v),
});
</script>

<template>
  <RadioGroupRoot v-model="selected" data-slot="radio-group" :disabled="disabled" class="flex flex-col gap-2">
    <span v-if="label" class="text-body-medium text-text-primary">{{ label }}</span>
    <slot />
  </RadioGroupRoot>
</template>
