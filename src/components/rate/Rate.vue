<script setup lang="ts">
import { computed, ref } from "vue";
import { cx } from "@/lib/cx";

/**
 * Rate —— 星级满意度评分，支持悬停预览、只读展示与分级文案。
 *
 *   <Rate v-model="score" :texts="['极差', '较差', '一般', '满意', '非常满意']" />
 */
const props = withDefaults(
  defineProps<{
    modelValue?: number;
    max?: number;
    readonly?: boolean;
    disabled?: boolean;
    size?: "sm" | "md" | "lg";
    texts?: string[];
  }>(),
  {
    modelValue: 0,
    max: 5,
    readonly: false,
    disabled: false,
    size: "md",
  },
);

const emit = defineEmits<{
  "update:modelValue": [number];
  change: [number];
}>();

const hoverValue = ref<number | null>(null);
const displayValue = computed(() => hoverValue.value ?? props.modelValue);
const currentText = computed(() => {
  if (!props.texts?.length || displayValue.value <= 0) return "";
  return props.texts[Math.min(props.texts.length - 1, Math.ceil(displayValue.value) - 1)] ?? "";
});

const iconSize = computed(() => (props.size === "sm" ? "size-4" : props.size === "lg" ? "size-6" : "size-5"));

function pick(n: number) {
  if (props.readonly || props.disabled) return;
  emit("update:modelValue", n);
  emit("change", n);
}
</script>

<template>
  <div
    data-slot="rate"
    role="radiogroup"
    aria-label="评分"
    class="inline-flex items-center gap-1"
    @mouseleave="hoverValue = null"
  >
    <button
      v-for="n in max"
      :key="n"
      type="button"
      role="radio"
      :aria-checked="modelValue === n"
      :aria-label="`${n} 星`"
      :disabled="disabled || readonly"
      :class="
        cx(
          'inline-flex items-center justify-center rounded-md p-0.5 transition-transform outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
          !readonly && !disabled ? 'cursor-pointer hover:scale-110' : 'cursor-default',
          disabled && 'opacity-50',
        )
      "
      @mouseenter="!readonly && !disabled && (hoverValue = n)"
      @click="pick(n)"
    >
      <svg
        viewBox="0 0 24 24"
        :class="cx(iconSize, n <= displayValue ? 'fill-amber-400 text-amber-400' : 'fill-none text-text-disabled')"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M12 3.5l2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.8-5.4 2.8 1-6-4.3-4.2 6-.9L12 3.5z" />
      </svg>
    </button>

    <span v-if="currentText" class="ms-1.5 text-caption-1-medium text-text-secondary">
      {{ currentText }}
    </span>
  </div>
</template>
