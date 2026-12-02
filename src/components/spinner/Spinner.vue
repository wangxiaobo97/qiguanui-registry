<script setup lang="ts">
import { computed, useAttrs } from "vue";
import { cx } from "@/lib/cx";

/**
 * Spinner —— 对应 React 版 components/base/spinner。
 *
 * 轨道上跑一束光：三段同形圆弧叠三倍模糊，后面两层弧更短、略落后几度，
 * 于是锐利的头总在最前，光晕像彗尾拖在身后，外面再补一圈淡轨道。
 * 全部用 currentColor 画，所以给文字色就能换色。
 *
 * 无障碍：默认包一层 role="progressbar" 的不确定进度语义，名字 "Loading"；
 * 外层已经说明了「正在忙」时传 aria-hidden，避免重复朗读。
 *
 *   <Spinner />
 *   <Spinner size="sm" class="text-white" aria-hidden />
 */
type Size = "xs" | "sm" | "md" | "lg" | "xl";

const props = withDefaults(defineProps<{ size?: Size; track?: boolean; label?: string }>(), {
  size: "md",
  track: true,
  label: "Loading",
});

defineOptions({ inheritAttrs: false });

const attrs = useAttrs();

/** class 给图形本身（换色靠它），其余属性留给外层语义容器。 */
const wrapperAttrs = computed(() => {
  const { class: _class, ...rest } = attrs as Record<string, unknown>;
  return rest;
});

const hidden = computed(() => Boolean((attrs as Record<string, unknown>)["aria-hidden"]));

/** 盒子尺寸与线宽（px）。 */
const SIZES: Record<Size, { box: number; line: number }> = {
  xs: { box: 12, line: 1.5 },
  sm: { box: 16, line: 2 },
  md: { box: 20, line: 2 },
  lg: { box: 24, line: 2.5 },
  xl: { box: 32, line: 3 },
};

const dims = computed(() => SIZES[props.size]);

/** 三层：外圈柔光 → 中圈过渡 → 内圈锐利弧。arc 是弧长，lag 是落后角。 */
const LAYERS = [
  { widthRatio: 4, blurRatio: 1.6, opacity: 0.32, arc: 110, lag: 22 },
  { widthRatio: 2, blurRatio: 0.6, opacity: 0.6, arc: 200, lag: 9 },
  { widthRatio: 1, blurRatio: 0, opacity: 1, arc: 290, lag: 0 },
] as const;

/** 每层的位置、模糊与旋转：环的半径由线宽推出，bleed 撑开容器避免裁掉光晕。 */
const layerStyles = computed(() =>
  LAYERS.map((layer) => {
    const { box, line } = dims.value;
    const width = line * layer.widthRatio;
    const blur = line * layer.blurRatio;
    const center = box / 2 - line / 2;
    const inner = center - width / 2;
    const outer = center + width / 2;
    const bleed = Math.max(0, outer + blur * 2 - box / 2);
    const ring = `radial-gradient(circle, transparent ${inner}px, #000 ${inner + 0.5}px, #000 ${outer - 0.5}px, transparent ${outer}px)`;
    const arc = `conic-gradient(transparent ${360 - layer.arc}deg, currentColor 360deg)`;

    return {
      wrapper: {
        inset: `${-bleed}px`,
        filter: blur > 0 ? `blur(${blur}px)` : undefined,
        opacity: layer.opacity,
        rotate: `${-layer.lag}deg`,
      },
      arc: { background: arc, maskImage: ring, WebkitMaskImage: ring },
    };
  }),
);
</script>

<template>
  <span
    v-bind="wrapperAttrs"
    data-slot="spinner"
    :role="hidden ? undefined : 'progressbar'"
    :aria-label="hidden ? undefined : label"
    class="inline-flex shrink-0"
  >
    <span
      data-slot="spinner-glyph"
      aria-hidden
      :class="cx('relative inline-flex shrink-0 text-accent-500', attrs.class as string)"
      :style="{ width: `${dims.box}px`, height: `${dims.box}px` }"
    >
      <span
        v-if="track"
        class="absolute inset-0 rounded-full border-current opacity-15"
        :style="{ borderWidth: `${dims.line}px` }"
      />

      <span class="absolute inset-0 animate-spin [animation-duration:900ms] motion-reduce:[animation-duration:2400ms]">
        <span v-for="(layer, i) in layerStyles" :key="i" aria-hidden class="absolute" :style="layer.wrapper">
          <span class="absolute inset-0" :style="layer.arc" />
        </span>

        <!-- 锐利弧的圆头，落在弧的起点（12 点）。 -->
        <span
          class="absolute left-1/2 top-0 rounded-full bg-current"
          :style="{ width: `${dims.line}px`, height: `${dims.line}px`, translate: '-50% 0' }"
        />
      </span>
    </span>
  </span>
</template>
