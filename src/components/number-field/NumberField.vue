<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useAttrs, watch } from "vue";
defineOptions({ inheritAttrs: false });
const attrs = useAttrs();
import Input from "@/components/input/Input.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";

/**
 * NumberField —— 对应 React 版 components/base/number-field。
 *
 * 外壳与 Input 完全共用（hover / focus / invalid / disabled 四态、两档高度），
 * 只在尾部多一对步进按钮：按住不放会连续步进，到边界那一侧自动禁用。
 *
 *   <NumberField v-model="seats" label="席位数" :min="1" :max="50" />
 */
const props = withDefaults(
  defineProps<{
    modelValue?: number;
    min?: number;
    max?: number;
    step?: number;
    label?: string;
    hint?: string;
    placeholder?: string;
    size?: "medium" | "small";
    leadingIcon?: string;
    /** 隐藏加减按钮；方向键仍可步进。 */
    hideSteppers?: boolean;
    disabled?: boolean;
    invalid?: boolean;
  }>(),
  { modelValue: 0, min: 0, max: 9999, step: 1, size: "medium", hideSteppers: false, disabled: false, invalid: false },
);

const emit = defineEmits<{ "update:modelValue": [number] }>();

const clamp = (v: number) => Math.min(props.max, Math.max(props.min, v));

/** 输入中的文本单独存一份：允许用户敲出 "-" 或空串这类中间态。 */
const text = ref(String(props.modelValue));

watch(
  () => props.modelValue,
  (v) => {
    if (Number(text.value) !== v) text.value = String(v);
  },
);

function commit(raw: string) {
  const parsed = Number(raw);
  // 空串或非数字：不当场改成 min，等失焦再回正，否则输入过程会被打断。
  if (raw.trim() === "" || Number.isNaN(parsed)) return;
  emit("update:modelValue", clamp(parsed));
}

function onInput(v: string) {
  text.value = v;
  commit(v);
}

function onBlur() {
  const parsed = Number(text.value);
  const next = text.value.trim() === "" || Number.isNaN(parsed) ? props.min : clamp(parsed);
  text.value = String(next);
  emit("update:modelValue", next);
}

function stepBy(delta: number) {
  const next = clamp(Number(text.value || props.min) + delta);
  if (next === Number(text.value)) return;
  text.value = String(next);
  emit("update:modelValue", next);
}

const atMin = computed(() => Number(text.value || props.min) <= props.min);
const atMax = computed(() => Number(text.value || props.min) >= props.max);

/* ——— 按住连续步进：先等 400ms，再每 60ms 走一步（与 React Aria 的手感一致）。 */

let delayTimer: number | undefined;
let repeatTimer: number | undefined;

function startRepeat(delta: number) {
  if (props.disabled) return;
  stepBy(delta);
  delayTimer = window.setTimeout(() => {
    repeatTimer = window.setInterval(() => stepBy(delta), 60);
  }, 400);
}

function stopRepeat() {
  window.clearTimeout(delayTimer);
  window.clearInterval(repeatTimer);
  delayTimer = undefined;
  repeatTimer = undefined;
}

onBeforeUnmount(stopRepeat);

function onKeydown(event: KeyboardEvent) {
  if (props.disabled) return;
  const map: Record<string, number> = {
    ArrowUp: props.step,
    ArrowDown: -props.step,
  };
  if (event.key in map) {
    event.preventDefault();
    stepBy(map[event.key]);
    return;
  }
  if (event.key === "Home") {
    event.preventDefault();
    stepBy(props.min - Number(text.value || 0));
  } else if (event.key === "End") {
    event.preventDefault();
    stepBy(props.max - Number(text.value || 0));
  }
}

const stepperClass = computed(() =>
  cx(
    "flex shrink-0 items-center justify-center rounded-md text-foreground-icon-secondary outline-none",
    "transition-colors duration-150 ease-out hover:bg-background-tertiary-hover hover:text-text-primary",
    "active:bg-background-tertiary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring",
    // 到边界那一侧的按钮会 disabled，但浏览器不会自动变淡，得自己给。
    "disabled:cursor-not-allowed disabled:text-input-disabled-text disabled:hover:bg-transparent disabled:hover:text-input-disabled-text",
    props.size === "small" ? "size-5" : "size-6",
    props.disabled && "pointer-events-none text-input-disabled-text",
  ),
);
</script>

<template>
  <div
    data-slot="number-field"
    v-bind="{ ...attrs, class: undefined }"
    :class="cx('flex w-full flex-col items-start', attrs.class as string)"
  >
    <Input
      :model-value="text"
      :label="label"
      :hint="hint"
      :placeholder="placeholder"
      :size="size"
      :leading-icon="leadingIcon"
      :disabled="disabled"
      :invalid="invalid"
      @update:model-value="onInput"
      @blur="onBlur"
      @keydown="onKeydown"
    >
      <template v-if="!hideSteppers" #trailing>
        <span class="-my-1 -me-1 flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            tabindex="-1"
            aria-label="减少"
            :class="stepperClass"
            :disabled="disabled || atMin"
            @pointerdown="startRepeat(-step)"
            @pointerup="stopRepeat"
            @pointerleave="stopRepeat"
            @pointercancel="stopRepeat"
          >
            <QiIcon name="QiCharMinus" cls="size-4" />
          </button>
          <button
            type="button"
            tabindex="-1"
            aria-label="增加"
            :class="stepperClass"
            :disabled="disabled || atMax"
            @pointerdown="startRepeat(step)"
            @pointerup="stopRepeat"
            @pointerleave="stopRepeat"
            @pointercancel="stopRepeat"
          >
            <QiIcon name="QiPlus" cls="size-4" />
          </button>
        </span>
      </template>
    </Input>
  </div>
</template>
