<script setup lang="ts">
import { computed } from "vue";
import { cx } from "@/lib/cx";
import QiIcon from "@/components/icon/QiIcon.vue";

/**
 * Figma: Qiguan UI → Input (node 3665:1849)。
 *
 * 外壳：rounded-2lg、白底 + 1px 描边 + shadow-xs，与 Select / DatePicker /
 * InputOtp 同一套配方 —— 这几种控件经常并排出现在查询栏里，外壳不同一眼就
 * 看得出来。hover 换 border + 浅底，focus 加 2px 主色 ring。
 *
 * 尺寸：medium h-9（36，含描边，与 Button 齐平）、small h-8（32）。
 */
const props = withDefaults(
  defineProps<{
    modelValue?: string;
    label?: string;
    hint?: string;
    placeholder?: string;
    size?: "medium" | "small";
    leadingIcon?: string;
    /** 原生 input 类型，NumberField 这类要在同一层外壳里换形态时会用到。 */
    type?: string;
    disabled?: boolean;
    invalid?: boolean;
    required?: boolean;
  }>(),
  { size: "medium", type: "text", disabled: false, invalid: false, required: false },
);

const emit = defineEmits<{
  "update:modelValue": [string];
  /** 透传原生事件。blur 不冒泡，外层组件靠 fallthrough 监听不到，只能在这里转一次。 */
  blur: [FocusEvent];
  focus: [FocusEvent];
  keydown: [KeyboardEvent];
}>();

const value = computed({
  get: () => props.modelValue ?? "",
  set: (v: string) => emit("update:modelValue", v),
});

/**
 * 外壳与 Select / DatePicker 同一配方：白底 + 1px 描边 + shadow-xs。
 *
 * 早先是灰底无描边（background/tertiary + 透明 ring），单看没问题，但和
 * 下拉框并排时同一行里两种外壳 —— 查询栏一眼就能看出不是一套控件。
 */
const shell = computed(() =>
  cx(
    "relative flex w-full items-center rounded-2lg",
    "border border-border-button-default bg-background-primary-default shadow-xs text-foreground-icon-tertiary",
    "transition-[background-color,border-color,box-shadow,color] duration-200 ease",
    props.size === "medium" ? "h-9 px-2" : "h-8 px-1.5",
    props.disabled
      ? "cursor-not-allowed bg-background-primary-disabled text-text-tertiary shadow-none"
      : "hover:border-border-button-hover hover:bg-background-primary-hover",
    props.invalid && "border-border-error-default bg-background-tertiary-error text-foreground-icon-error",
    !props.disabled && !props.invalid && "focus-within:ring-2 focus-within:ring-border-focus-ring",
  ),
);
</script>

<template>
  <!-- w-full：NumberField 的根容器是 items-start，不撑宽的话外壳会缩成
       内容宽度，步进按钮就跑到卡片外面去了。 -->
  <div class="group flex w-full flex-col gap-1">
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
            :type="type"
            :placeholder="placeholder"
            :disabled="disabled"
            :aria-invalid="invalid || undefined"
            class="min-w-0 flex-1 bg-transparent border-0 outline-none p-0 m-0 pl-1 font-sans text-body-medium text-text-primary placeholder:text-text-tertiary focus:placeholder:text-text-primary disabled:cursor-not-allowed disabled:text-input-disabled-text disabled:placeholder:text-input-disabled-text"
            @blur="emit('blur', $event)"
            @focus="emit('focus', $event)"
            @keydown="emit('keydown', $event)"
          />
        </div>

        <!-- 尾部附加区（步进按钮之类）。负外边距把 8px 内边距吃掉，让按钮贴到外壳边缘。 -->
        <slot name="trailing" />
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
