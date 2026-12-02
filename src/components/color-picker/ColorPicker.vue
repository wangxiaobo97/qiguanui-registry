<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";

/**
 * ColorPicker —— 取一个颜色：色板点选，或自己填。
 *
 *   <ColorPicker v-model="brand" :swatches="['#2563eb', '#16a34a']" />
 *   <ColorWell v-model="brand" />     <!-- 只有一个色块，点开同一个面板 -->
 *
 * 值统一用 hex（#RRGGBB）。色板是一组常用值；自定义输入接受 #RGB / #RRGGBB，
 * 也接受 3 位简写，失焦时回正成 6 位。
 */
const props = withDefaults(
  defineProps<{
    modelValue?: string;
    label?: string;
    hint?: string;
    /** 常用色，点一下就选中。 */
    swatches?: string[];
    /** 允许自己填色值。 */
    allowCustom?: boolean;
    disabled?: boolean;
    placeholder?: string;
    /** 只显示一个色块（ColorWell 形态），不显示色值与箭头。 */
    well?: boolean;
  }>(),
  {
    modelValue: "#2563eb",
    allowCustom: true,
    disabled: false,
    well: false,
    placeholder: "输入色值",
    swatches: () => [
      "#2563eb",
      "#0ea5e9",
      "#16a34a",
      "#eab308",
      "#f97316",
      "#ef4444",
      "#a855f7",
      "#64748b",
    ],
  },
);

const emit = defineEmits<{ "update:modelValue": [string] }>();

const open = ref(false);

const normalize = (raw: string) => {
  const text = raw.trim();
  if (!text) return "";
  const short = /^#?([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(text);
  if (short) return `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}`.toLowerCase();
  const full = /^#?([0-9a-f]{6})$/i.exec(text);
  if (full) return `#${full[1]}`.toLowerCase();
  return null;
};

const custom = ref(props.modelValue ?? "");

const isValid = computed(() => normalize(custom.value) !== null && normalize(custom.value) !== "");

function commit(raw: string) {
  const next = normalize(raw);
  if (!next) return;
  emit("update:modelValue", next);
}

function pick(color: string) {
  custom.value = color;
  emit("update:modelValue", color);
}

function onCustomInput(event: Event) {
  const value = (event.target as HTMLInputElement).value;
  custom.value = value;
  const next = normalize(value);
  if (next) emit("update:modelValue", next);
}

function onCustomBlur() {
  const next = normalize(custom.value);
  if (next) {
    custom.value = next;
    emit("update:modelValue", next);
  } else {
    custom.value = props.modelValue ?? "";
  }
}

const display = computed(() => (props.modelValue ?? "").toUpperCase());

/** 面板贴触发器下方展开，点外面收起。用 document 监听而不是 Popover：
 *  这里只有一个面板、没有焦点陷阱，少一层依赖更好维护。 */
const wrap = ref<HTMLElement | null>(null);

function onDocPointer(event: PointerEvent) {
  if (!open.value) return;
  if (wrap.value?.contains(event.target as Node)) return;
  open.value = false;
}

onMounted(() => window.addEventListener("pointerdown", onDocPointer));
onBeforeUnmount(() => window.removeEventListener("pointerdown", onDocPointer));
</script>

<template>
  <div ref="wrap" data-slot="color-picker" class="relative flex w-full flex-col gap-1">
    <label v-if="label" class="text-body-medium text-text-primary">{{ label }}</label>

    <button
      v-if="well"
      type="button"
      :disabled="disabled"
      aria-label="选择颜色"
      class="size-9 cursor-pointer rounded-2lg border border-border-button-default shadow-xs outline-none transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-border-focus-ring"
      :style="{ backgroundColor: modelValue }"
      @click="open = !open"
    />

    <button
      v-else
      type="button"
      :disabled="disabled"
      :class="
        cx(
          'flex w-full cursor-pointer items-center gap-2 rounded-2lg border border-border-button-default bg-background-primary-default p-2 text-left shadow-xs outline-none',
          'transition-[background-color,border-color,box-shadow] duration-150 ease',
          'hover:bg-background-primary-hover hover:border-border-button-hover',
          'focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-border-focus-ring',
          'disabled:cursor-not-allowed disabled:bg-background-primary-disabled disabled:shadow-none',
        )
      "
      @click="open = !open"
    >
      <span
        class="size-5 shrink-0 rounded-md border border-black/10"
        :style="{ backgroundColor: modelValue }"
        aria-hidden="true"
      />
      <span class="flex-1 font-sans text-body-medium text-text-primary tabular-nums">{{ display }}</span>
      <QiIcon
        name="QiChevronDown"
        :cls="cx('size-4 shrink-0 text-text-secondary transition-transform duration-200', open && 'rotate-180')"
      />
    </button>

    <div
      v-if="open"
      :class="
        cx(
          'absolute left-0 top-[calc(100%_+_4px)] z-50 min-w-[240px] rounded-2xl border border-border-button-default bg-background-primary-default p-3 shadow-dropdown',
          !well && 'w-full',
        )
      "
    >
      <div class="grid grid-cols-8 gap-1.5">
        <button
          v-for="color in swatches"
          :key="color"
          type="button"
          :aria-label="color"
          :class="
            cx(
              'size-6 cursor-pointer rounded-md border outline-none transition-transform hover:scale-110',
              modelValue?.toLowerCase() === color.toLowerCase()
                ? 'border-border-focus-ring ring-2 ring-border-focus-ring'
                : 'border-black/10',
            )
          "
          :style="{ backgroundColor: color }"
          @click="pick(color)"
        />
      </div>

      <div v-if="allowCustom" class="mt-3 flex items-center gap-2">
        <span class="text-body-2-regular text-text-tertiary">自定义</span>
        <input
          :value="custom"
          type="text"
          :placeholder="placeholder"
          :class="
            cx(
              'min-w-0 flex-1 rounded-lg bg-background-tertiary-default px-2 py-1.5 font-sans text-body-2-regular text-text-primary outline-none ring-2 ring-inset ring-transparent',
              'transition-[box-shadow] duration-150 focus:ring-border-button-active',
              !isValid && custom && 'ring-border-error-primary',
            )
          "
          @input="onCustomInput"
          @blur="onCustomBlur"
        />
      </div>
    </div>

    <span v-if="hint" class="pt-px text-caption-1-medium text-text-secondary">{{ hint }}</span>
  </div>
</template>
