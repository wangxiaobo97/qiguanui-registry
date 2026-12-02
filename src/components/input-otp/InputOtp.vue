<script setup lang="ts">
import { computed, ref } from "vue";
import { cx } from "@/lib/cx";

/**
 * InputOtp —— 对应 React 版 components/base/input-otp。
 *
 * 难点不在样式，而在「看着像 N 个输入框，其实是一个值」，两个视图每个方向都得同步：
 *   输入     填一格并前进
 *   退格     清当前格；当前格已空才后退
 *   左右键   只移动光标，不改值
 *   粘贴     从光标位置起铺开
 *   系统填充 一次性把整串塞进当前格 —— 所以每格都收多位（maxLength=length）
 *
 * 数字用等宽字体：比例字里 1 明显比 8 窄，一排固定格子会看着歪。
 */
const props = withDefaults(
  defineProps<{
    modelValue?: string;
    length?: number;
    disabled?: boolean;
    invalid?: boolean;
    /** 每多少位插一个空隙，比如 3 → 000 000。 */
    groupEvery?: number;
    ariaLabel?: string;
  }>(),
  { modelValue: undefined, length: 6, disabled: false, invalid: false, ariaLabel: "验证码" },
);

const emit = defineEmits<{
  "update:modelValue": [string];
  complete: [string];
}>();

const DIGITS_ONLY = /\D/g;
const internal = ref("");
const controlled = computed(() => props.modelValue !== undefined);

const code = computed(() =>
  (controlled.value ? (props.modelValue ?? "") : internal.value).replace(DIGITS_ONLY, "").slice(0, props.length),
);

function commit(next: string) {
  const clean = next.replace(DIGITS_ONLY, "").slice(0, props.length);
  if (!controlled.value) internal.value = clean;
  emit("update:modelValue", clean);
  if (clean.length === props.length) emit("complete", clean);
}

const boxes = ref<Array<HTMLInputElement | null>>([]);

function setBox(el: Element | { $el?: Element } | null, index: number) {
  boxes.value[index] = (el as HTMLInputElement) ?? null;
}

function focusBox(index: number) {
  const target = boxes.value[Math.max(0, Math.min(index, props.length - 1))];
  target?.focus();
  target?.select();
}

/** 从 index 起写入一串数字，输入与系统填充都走这里。 */
function writeFrom(index: number, digits: string) {
  const clean = digits.replace(DIGITS_ONLY, "");
  if (clean === "") return;

  const chars = code.value.padEnd(props.length, " ").split("");
  for (let offset = 0; offset < clean.length && index + offset < props.length; offset += 1) {
    chars[index + offset] = clean[offset];
  }
  commit(chars.join("").trimEnd());
  focusBox(index + clean.length);
}

function onKeydown(event: KeyboardEvent, index: number) {
  if (event.key === "Backspace") {
    event.preventDefault();
    const chars = code.value.padEnd(props.length, " ").split("");
    if (code.value[index]) {
      // 清当前格；只有当前格已空时才后退 —— 这样按住退格的手感才对。
      chars[index] = " ";
      commit(chars.join("").trimEnd());
      return;
    }
    chars[Math.max(0, index - 1)] = " ";
    commit(chars.join("").trimEnd());
    focusBox(index - 1);
    return;
  }

  if (event.key === "ArrowLeft") {
    event.preventDefault();
    focusBox(index - 1);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    focusBox(index + 1);
  }
}

function onPaste(event: ClipboardEvent, index: number) {
  event.preventDefault();
  writeFrom(index, event.clipboardData?.getData("text") ?? "");
}

function onInput(event: Event, index: number) {
  const el = event.target as HTMLInputElement;
  writeFrom(index, el.value);
  // 非数字被过滤后 DOM 里还留着它，单靠 :value 不会重设（值没变）。
  el.value = code.value[index] ?? "";
}
</script>

<template>
  <div
    data-slot="input-otp"
    role="group"
    :aria-label="ariaLabel"
    class="flex items-center gap-2"
  >
    <div
      v-for="(_, index) in length"
      :key="index"
      :class="cx('flex items-center', groupEvery && index > 0 && index % groupEvery === 0 && 'ml-3')"
    >
      <input
        :ref="(el) => setBox(el as Element | null, index)"
        :value="code[index] ?? ''"
        type="text"
        inputmode="numeric"
        autocomplete="one-time-code"
        :maxlength="length"
        :disabled="disabled"
        :aria-label="`第 ${index + 1} 位，共 ${length} 位`"
        :aria-invalid="invalid || undefined"
        :class="
          cx(
            'size-12 rounded-2lg text-center font-mono text-title-3-medium tabular-nums',
            'bg-background-primary-default text-text-primary',
            'border border-border-button-default shadow-xs',
            'transition-[background-color,border-color,box-shadow] duration-150 ease outline-none',
            'hover:border-border-button-hover',
            'focus:border-border-focus-ring focus:ring-2 focus:ring-border-focus-ring',
            invalid &&
              'border-border-error-default bg-background-tertiary-error text-foreground-icon-error hover:border-border-error-default',
            disabled &&
              'cursor-not-allowed bg-background-primary-disabled text-text-tertiary shadow-none',
          )
        "
        @input="onInput($event, index)"
        @keydown="onKeydown($event, index)"
        @paste="onPaste($event, index)"
        @focus="($event.target as HTMLInputElement).select()"
      />
    </div>
  </div>
</template>
