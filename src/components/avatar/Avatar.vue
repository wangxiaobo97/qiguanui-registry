<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { cx } from "@/lib/cx";

/**
 * Avatar —— 对应 React 版 components/base/avatar。
 *
 * 尺寸（Figma 实测）：xs 20 / sm 24 / md 32 / lg 36。
 * 有 src 时渲染图片，否则显示首字母；图片加载失败要能回落到首字母 ——
 * React 版为此加了预加载探测，这里同样做，否则会露出浏览器的破损图标。
 */
const props = withDefaults(
  defineProps<{
    size?: "xs" | "sm" | "md" | "lg";
    color?: "neutral" | "blue" | "lime" | "pink" | "purple" | "yellow" | "cyan";
    /** 图片地址。给了就优先于首字母。 */
    src?: string;
    alt?: string;
    /** 回落到首字母时可省。 */
    initials?: string;
  }>(),
  { size: "md", color: "neutral" },
);

const SIZE = {
  xs: "size-5 text-[10px] leading-[15px] font-semibold",
  sm: "size-6 text-caption-1-semibold tracking-normal",
  md: "size-8 text-headline-semibold",
  lg: "size-9 text-[18px] leading-6 font-semibold",
};

const COLOR = {
  neutral: "bg-avatar-neutral-background text-text-secondary",
  blue: "bg-status-blue-background text-status-blue-text",
  lime: "bg-status-lime-background text-status-lime-text",
  // React 版叫 pink，语义色里这一档叫 rose，取同一份变量。
  pink: "bg-status-rose-background text-status-rose-text",
  purple: "bg-status-purple-background text-status-purple-text",
  yellow: "bg-status-yellow-background text-status-yellow-text",
  cyan: "bg-status-cyan-background text-status-cyan-text",
};

/** 加载失败的地址。同一个 src 只判一次，换图后重新给机会。 */
const failedSrc = ref<string | null>(null);
let probe: HTMLImageElement | null = null;

watch(
  () => props.src,
  (src) => {
    failedSrc.value = null;
    probe = null;
    if (!src) return;

    // 主动探一次：loading="lazy" 的图在首屏之外不会立刻发请求，
    // 只靠 img 的 error 事件会晚很久才触发。
    const img = new Image();
    img.onerror = () => {
      if (probe === img) failedSrc.value = src;
    };
    img.src = src;
    probe = img;
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  probe = null;
});

const showImage = computed(() => Boolean(props.src) && failedSrc.value !== props.src);
</script>

<template>
  <span
    data-slot="avatar"
    :class="
      cx(
        'inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full text-center align-middle',
        'transition-[width,height,font-size] duration-200 ease',
        SIZE[size],
        COLOR[color],
      )
    "
  >
    <img
      v-if="showImage"
      :src="src"
      :alt="alt ?? ''"
      loading="lazy"
      decoding="async"
      class="size-full object-cover"
      @error="failedSrc = src ?? null"
    />
    <slot v-else>{{ initials }}</slot>
  </span>
</template>
