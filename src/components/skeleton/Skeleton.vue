<script setup lang="ts">
import { computed, useSlots } from "vue";
import { cx } from "@/lib/cx";

/**
 * Skeleton —— 对应 React 版 components/base/skeleton。
 *
 * 占位块用正文色的 8% 做底（写死灰色在深色卡片上会消失），叠加 `bui-skeleton`
 * 的扫光。有两种用法：
 *
 *   <Skeleton shape="circle" class="size-10" />
 *   <Skeleton :is-loaded="loaded"><Avatar /></Skeleton>
 *
 * 带子元素时先按真实内容撑出尺寸，加载完成后占位块淡出、内容从 4px 模糊里
 * 清晰起来。组件只有一个根节点，外部写的 class 由 Vue 自动合并。
 */
type Shape = "rect" | "text" | "circle";

const props = withDefaults(defineProps<{ shape?: Shape; isLoaded?: boolean }>(), {
  shape: "rect",
  isLoaded: false,
});

const slots = useSlots();

const shapeClass: Record<Shape, string> = {
  rect: "rounded-xl",
  text: "rounded-md",
  circle: "rounded-full",
};

const blockClass = computed(() => cx("bui-skeleton block bg-text-primary/8", shapeClass[props.shape]));

const FADE = "transition-[opacity,filter] duration-300 ease-out motion-reduce:transition-none";
</script>

<template>
  <span v-if="!slots.default" data-slot="skeleton" aria-hidden :class="cx(blockClass, 'relative')" />

  <span v-else data-slot="skeleton" class="relative block">
    <span
      :aria-hidden="!isLoaded || undefined"
      :inert="!isLoaded || undefined"
      :class="cx('block', FADE, isLoaded ? 'opacity-100 blur-[0px]' : 'opacity-0 motion-safe:blur-[4px]')"
    >
      <slot />
    </span>
    <span
      aria-hidden
      :class="cx(blockClass, 'pointer-events-none absolute inset-0', FADE, isLoaded && 'opacity-0')"
    />
  </span>
</template>
