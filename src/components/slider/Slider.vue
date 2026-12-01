<script setup lang="ts">
import { computed } from "vue";
import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from "reka-ui";
import { cx } from "@/lib/cx";

/**
 * Slider —— 对应 React 版 components/base/slider。
 *
 * 轨道 6px，未选部分 background/tertiary + 内阴影，选中段 accent 渐变；
 * 滑块 20px 白底，悬停放大 5%、拖动放大 10% 并换成 accent 边框；
 * 上方常驻数值气泡（拖动或聚焦时上浮 2px、阴影加深）。
 *
 *   <Slider v-model="volume" :min="0" :max="100" label="音量" />
 *   <Slider v-model="range" :min="0" :max="1000" />   // 数组 = 双滑块
 */
type ModelValue = number | number[];

const props = withDefaults(
  defineProps<{
    modelValue?: ModelValue;
    min?: number;
    max?: number;
    step?: number;
    label?: string;
    /** 是否显示数值气泡，默认显示。 */
    showTooltip?: boolean;
    disabled?: boolean;
  }>(),
  { modelValue: 0, min: 0, max: 100, step: 1, showTooltip: true, disabled: false },
);

const emit = defineEmits<{ "update:modelValue": [ModelValue] }>();

const values = computed<number[]>(() =>
  Array.isArray(props.modelValue) ? props.modelValue : [props.modelValue],
);

const percentOf = (v: number) => {
  const span = props.max - props.min || 1;
  return Math.min(100, Math.max(0, ((v - props.min) / span) * 100));
};

const startPercent = computed(() => (values.value.length > 1 ? percentOf(values.value[0]) : 0));
const endPercent = computed(() => percentOf(values.value[values.value.length - 1]));

/**
 * Reka 的 SliderRoot 始终按数组收值（多滑块是它的原生形态）。
 * 外部传的是单值时，取回第一个元素还原成单值，调用方不用关心这层。
 */
function onUpdate(next: number[] | undefined) {
  const list = next ?? [];
  emit("update:modelValue", Array.isArray(props.modelValue) ? list : (list[0] ?? props.min));
}
</script>

<template>
  <SliderRoot
    data-slot="slider"
    :model-value="values"
    :min="min"
    :max="max"
    :step="step"
    :disabled="disabled"
    orientation="horizontal"
    :class="cx('group flex w-full min-w-0 flex-col gap-2', disabled && 'cursor-not-allowed opacity-50')"
    @update:model-value="onUpdate"
  >
    <span v-if="label" class="text-body-medium text-text-primary">{{ label }}</span>

    <SliderTrack
      :class="cx('group/track relative h-8 w-full touch-none', showTooltip && 'mt-8')"
    >
      <span
        aria-hidden
        class="absolute left-0 right-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-background-tertiary-default shadow-[inset_0_1px_1px_rgb(0_0_0/0.06)] transition-colors duration-150 ease group-hover/track:bg-background-tertiary-hover"
      />
      <span
        aria-hidden
        class="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-linear-to-r from-accent-500 to-accent-600 shadow-[inset_0_1px_0_rgb(255_255_255/0.24),0_1px_2px_rgb(4_80_226/0.16)]"
        :style="{ left: `${startPercent}%`, right: `${100 - endPercent}%` }"
      />

      <SliderThumb
        v-for="(value, index) in values"
        :key="index"
        :index="index"
        :aria-label="values.length > 1 ? (index === 0 ? '最小值' : '最大值') : '数值'"
        :class="
          cx(
            'group/thumb top-1/2 flex size-5 cursor-grab items-center justify-center rounded-full border border-border-button-default bg-control-indicator-background outline-none active:cursor-grabbing',
            'shadow-[0_2px_4px_rgb(0_0_0/0.10),inset_0_1px_0_rgb(255_255_255/0.8)]',
            'transition-[scale,box-shadow,border-color] duration-150 ease',
            'hover:scale-105 hover:border-border-button-hover',
            'focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:ring-offset-2',
            'data-[state=active]:z-20 data-[state=active]:scale-110 data-[state=active]:border-accent-500',
            'data-[state=active]:shadow-[0_3px_8px_color-mix(in_srgb,var(--color-accent-600)_22%,transparent)]',
          )
        "
      >
        <span
          v-if="showTooltip"
          aria-hidden
          class="pointer-events-none absolute bottom-[calc(100%+9px)] left-1/2 flex h-7 min-w-8 -translate-x-1/2 items-center justify-center whitespace-nowrap rounded-lg border border-border-button-default bg-background-primary-default px-2 text-caption-1-medium text-text-primary shadow-xs transition-[translate,box-shadow] duration-150 ease group-hover/thumb:-translate-y-0.5 group-hover/thumb:shadow-dropdown"
        >
          {{ value }}
          <span
            aria-hidden
            class="absolute -bottom-[4.5px] left-1/2 size-2 -translate-x-1/2 rotate-45 border-b border-r border-border-button-default bg-background-primary-default"
          />
        </span>

        <span
          aria-hidden
          class="size-2 rounded-full bg-linear-to-b from-accent-500 to-accent-600 shadow-[inset_0_1px_0_rgb(255_255_255/0.24)] transition-[filter] duration-150 ease group-hover/thumb:brightness-110"
        />
      </SliderThumb>
    </SliderTrack>
  </SliderRoot>
</template>
