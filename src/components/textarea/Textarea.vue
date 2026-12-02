<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { cx } from "@/lib/cx";

/**
 * Textarea —— 对应 React 版 components/base/textarea。
 *
 * 与 Input 共用一套外壳配方：rounded-2lg、白底 + 1px 描边 + shadow-xs，
 * 内边距 8 + 控件 4 = 12px 到文字（small 是 10px），所以上下相邻的输入框
 * 和文本域左右边缘对齐。
 *
 * 比单行输入多出来的四件事：
 *   rows        静息高度（默认 3 行）
 *   autoResize  随内容逐行长高，到 maxRows 封顶后转滚动
 *   resize      原生拖拽把手，autoResize 打开时强制关掉
 *   showCount   与 maxLength 配合的计数器
 *
 *   <Textarea v-model="note" label="备注" :rows="4" show-count :max-length="280" />
 */
const props = withDefaults(
  defineProps<{
    modelValue?: string;
    label?: string;
    hint?: string;
    placeholder?: string;
    size?: "medium" | "small";
    rows?: number;
    autoResize?: boolean;
    maxRows?: number;
    resize?: "none" | "vertical";
    maxLength?: number;
    showCount?: boolean;
    disabled?: boolean;
    invalid?: boolean;
    required?: boolean;
  }>(),
  {
    modelValue: "",
    rows: 3,
    autoResize: false,
    resize: "vertical",
    showCount: false,
    disabled: false,
    invalid: false,
    required: false,
  },
);

defineOptions({ inheritAttrs: false });

const emit = defineEmits<{ "update:modelValue": [string] }>();

const field = ref<HTMLTextAreaElement | null>(null);

/** 样式未解析时的兜底行高（text-body-medium 是 14/20）。 */
const FALLBACK_LINE_HEIGHT = 20;

/**
 * 从 0 开始量，才能缩小也能长高。读实际行高而不是写死，是为了让调用方
 * 用 class 改字号时，行数上下限依然成立。
 */
function fit() {
  const el = field.value;
  if (!el) return;

  if (!props.autoResize) {
    el.style.height = "";
    el.style.maxHeight = "";
    el.style.overflowY = "";
    return;
  }

  const line = parseFloat(getComputedStyle(el).lineHeight) || FALLBACK_LINE_HEIGHT;
  const ceiling = props.maxRows ? props.maxRows * line : Infinity;
  el.style.height = "0px";
  const next = Math.max(el.scrollHeight, props.rows * line);
  el.style.height = `${Math.min(next, ceiling)}px`;
  el.style.maxHeight = props.maxRows ? `${ceiling}px` : "";
  el.style.overflowY = next > ceiling ? "auto" : "hidden";
}

onMounted(fit);
watch(() => [props.modelValue, props.autoResize, props.rows, props.maxRows], () => nextTick(fit));

const count = computed(() => props.modelValue.length);

const shell = computed(() =>
  cx(
    "relative flex w-full flex-col rounded-2lg",
    "border border-border-button-default bg-background-primary-default shadow-xs text-foreground-icon-tertiary",
    "transition-[background-color,border-color,box-shadow,color] duration-200 ease",
    props.size === "medium" ? "p-2" : "px-1.5 py-2",
    props.disabled
      ? "cursor-not-allowed bg-background-primary-disabled text-text-tertiary shadow-none"
      : "hover:border-border-button-hover hover:bg-background-primary-hover",
    props.invalid && "border-border-error-default bg-background-tertiary-error text-foreground-icon-error",
    !props.disabled && !props.invalid && "focus-within:ring-2 focus-within:ring-border-focus-ring",
  ),
);

const resizeClass = computed(() => (props.autoResize || props.resize === "none" ? "resize-none" : "resize-y"));

function onInput(event: Event) {
  fit();
  emit("update:modelValue", (event.target as HTMLTextAreaElement).value);
}
</script>

<template>
  <!-- $attrs 里带了 class，必须显式接到外层：只落在 textarea 上时，
       调用方写的 col-span-2 / w-[320px] 只会改变输入区，外壳宽度不动。 -->
  <div class="flex w-full flex-col gap-1" :class="$attrs.class">
    <label v-if="label" :for="$attrs.id as string | undefined" class="text-body-medium text-text-primary">
      {{ label }}
      <span v-if="required" class="text-body-medium text-text-error-primary">*</span>
    </label>

    <div :class="shell">
      <textarea
        ref="field"
        v-bind="$attrs"
        :value="modelValue"
        :rows="rows"
        :placeholder="placeholder"
        :maxlength="maxLength"
        :disabled="disabled"
        :aria-invalid="invalid || undefined"
        :aria-required="required || undefined"
        :class="
          cx(
            'block w-full min-w-0 border-0 bg-transparent p-0 px-1 font-sans text-body-medium text-text-primary outline-none',
            'placeholder:text-text-tertiary focus:placeholder:text-text-primary',
            'disabled:cursor-not-allowed disabled:text-input-disabled-text disabled:placeholder:text-input-disabled-text',
            'aria-invalid:placeholder:text-text-error-placeholder',
            resizeClass,
          )
        "
        @input="onInput"
      />
    </div>

    <div v-if="hint || showCount" class="flex w-full items-start justify-between gap-3">
      <span v-if="hint" :class="cx('pt-px text-caption-1-medium', invalid ? 'text-text-error-primary' : 'text-text-secondary')">
        {{ hint }}
      </span>
      <span v-else />
      <span
        v-if="showCount"
        :class="cx('ml-auto shrink-0 pt-px text-caption-1-medium tabular-nums', invalid ? 'text-text-error-primary' : 'text-text-tertiary')"
      >
        {{ maxLength ? `${count}/${maxLength}` : count }}
      </span>
    </div>
  </div>
</template>
