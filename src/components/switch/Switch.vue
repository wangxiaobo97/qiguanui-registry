<script setup lang="ts">
import { computed } from "vue";
import { SwitchRoot, SwitchThumb } from "reka-ui";
import { cx } from "@/lib/cx";

/**
 * Switch —— 对应 React 版 components/base/switch
 * （Figma "Toogles"，node 3856:3807）。
 *
 * 形状 × 尺寸：
 *   形状  pill（全圆）/ rectangle（轨道 radius/md，滑块 radius/xs）
 *   尺寸  sm 28×16 · md 42×24 · lg 56×32（轨道宽×高，滑块 = 高 − 2×内边距）
 *
 * 轨道关：background/tertiary（无边框）；开：Button/Primary 渐变 + 内描边 +
 * 顶部高光（lg 正好是共用的 --shadow-checkbox-selected）。滑块是白色渐变 +
 * 接地阴影，中间还有一颗浮雕小片：关是白→灰，开是 accent 渐变。
 */
type Size = "sm" | "md" | "lg";
type Shape = "pill" | "rectangle";

const props = withDefaults(
  defineProps<{
    modelValue?: boolean;
    size?: Size;
    shape?: Shape;
    disabled?: boolean;
    label?: string;
  }>(),
  { modelValue: false, size: "md", shape: "pill", disabled: false },
);

const emit = defineEmits<{ "update:modelValue": [boolean] }>();

const checked = computed({
  get: () => props.modelValue,
  set: (v: boolean) => emit("update:modelValue", v),
});

const sizes = {
  sm: {
    track: "h-4 w-7",
    trackRadius: { pill: "rounded-full", rectangle: "rounded-[3px]" },
    onShadow:
      "shadow-[inset_0_1px_0_0_rgb(255_255_255/0.25),inset_0_0_0_0.5px_var(--color-accent-500)]",
    thumb: "size-3",
    thumbRadius: { pill: "rounded-full", rectangle: "rounded-[1px]" },
    offset: "left-0.5 top-0.5",
    travel: "translate-x-3",
    chip: "size-[5px] border-[0.25px] shadow-[0_2px_2px_0_rgb(0_0_0/0.03)]",
    chipRadius: { pill: "rounded-full", rectangle: "rounded-[0.5px]" },
  },
  md: {
    track: "h-6 w-[42px]",
    trackRadius: { pill: "rounded-full", rectangle: "rounded-[4.5px]" },
    onShadow:
      "shadow-[inset_0_1.5px_0_0_rgb(255_255_255/0.25),inset_0_0_0_0.75px_var(--color-accent-500)]",
    thumb: "size-[18px]",
    thumbRadius: { pill: "rounded-full", rectangle: "rounded-[1.5px]" },
    offset: "left-[3px] top-[3px]",
    travel: "translate-x-[18px]",
    chip: "size-[7.5px] border-[0.375px] shadow-[0_3px_3px_0_rgb(0_0_0/0.03)]",
    chipRadius: { pill: "rounded-full", rectangle: "rounded-[0.75px]" },
  },
  lg: {
    track: "h-8 w-14",
    trackRadius: { pill: "rounded-full", rectangle: "rounded-md" },
    onShadow: "shadow-checkbox-selected",
    thumb: "size-6",
    thumbRadius: { pill: "rounded-full", rectangle: "rounded-xs" },
    offset: "left-1 top-1",
    travel: "translate-x-6",
    chip: "size-[10px] border-[0.5px] shadow-[0_4px_4px_0_rgb(0_0_0/0.03)]",
    chipRadius: { pill: "rounded-full", rectangle: "rounded-[1px]" },
  },
} as const;

const s = computed(() => sizes[props.size]);
</script>

<template>
  <SwitchRoot
    v-model="checked"
    data-slot="switch"
    :disabled="disabled"
    :class="
      cx(
        'group inline-flex select-none items-center gap-2 outline-none',
        disabled ? 'cursor-not-allowed' : 'cursor-pointer',
      )
    "
  >
    <span
      data-slot="switch-track"
      aria-hidden
      :class="
        cx(
          'relative shrink-0 transition-colors duration-200 ease',
          s.track,
          s.trackRadius[shape],
          checked ? cx('bg-linear-to-b from-accent-500 to-accent-600', s.onShadow) : 'bg-background-tertiary-default',
          disabled && 'opacity-50',
          'group-focus-visible:ring-2 group-focus-visible:ring-border-focus-ring group-focus-visible:ring-offset-2',
        )
      "
    >
      <span
        :class="
          cx(
            'absolute flex items-center justify-center',
            'bg-linear-to-b from-control-indicator-background from-[43.837%] to-control-indicator-background-subtle',
            'shadow-[0_3px_3px_0_rgb(0_0_0/0.03),0_0.75px_0_0_rgb(0_0_0/0.05)]',
            'transition-transform duration-200 ease',
            s.thumb,
            s.thumbRadius[shape],
            s.offset,
            checked && s.travel,
          )
        "
      >
        <!-- 浮雕小片。渐变从下往上（to-t），不加 transform，
             否则亚像素尺寸会糊 1px。 -->
        <span
          :class="
            cx(
              'border-solid bg-linear-to-t from-[43.837%]',
              s.chip,
              s.chipRadius[shape],
              checked
                ? 'border-accent-600 from-switch-on-chip-start to-switch-on-chip-end'
                : 'border-border-button-default/50 from-switch-off-chip-start to-switch-off-chip-end',
            )
          "
        />
      </span>
    </span>

    <span v-if="label || $slots.default" class="text-body-medium text-text-primary">
      <slot>{{ label }}</slot>
    </span>
  </SwitchRoot>
</template>
