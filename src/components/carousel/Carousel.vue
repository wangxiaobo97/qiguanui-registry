<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, provide, ref } from "vue";
import IconButton from "@/components/button/IconButton.vue";
import { cx } from "@/lib/cx";

/**
 * Carousel —— 横向滑动的卡片序列。
 *
 * 用原生滚动 + CSS scroll-snap，不套 transform 轨道：触摸滑动、触控板惯性、
 * 键盘滚动全都免费，亚像素定位也比 translate 稳。JS 只回答 DOM 答不了的三件事：
 * 现在停在第几张、两端到了没有。
 *
 * 位置读每张卡的 offsetLeft，不按卡宽算，所以卡宽不等、断点变化、gap 调整都不会算错。
 */
const props = withDefaults(
  defineProps<{
    /** 给读屏用，说明这组是什么。 */
    label?: string;
    showArrows?: boolean;
    showDots?: boolean;
    align?: "start" | "center";
    gap?: number;
  }>(),
  { label: "轮播", showArrows: true, showDots: true, align: "start", gap: 16 },
);

const trackRef = ref<HTMLDivElement | null>(null);
const active = ref(0);
const atStart = ref(true);
const atEnd = ref(false);
const count = ref(0);

provide("carousel-count", count);

const items = () => Array.from(trackRef.value?.children ?? []) as HTMLElement[];

function measure() {
  const track = trackRef.value;
  if (!track) return;

  count.value = track.children.length;

  // 1px 余量：retina 上 scrollLeft 是小数，严格相等会让末端箭头一直亮着。
  const start = track.scrollLeft <= 1;
  const end = track.scrollLeft >= track.scrollWidth - track.clientWidth - 1;
  atStart.value = start;
  atEnd.value = end;

  const all = items();
  if (all.length === 0) return;

  // 末端几张会共用视口，最后一张永远靠不到左边缘，按「最近」会停在前一张，
  // 于是最后一个圆点永远不亮、点了像坏了 —— 两端直接钉住。
  if (end) {
    active.value = all.length - 1;
    return;
  }
  if (start) {
    active.value = 0;
    return;
  }

  let nearest = 0;
  let shortest = Number.POSITIVE_INFINITY;
  all.forEach((item, index) => {
    const distance = Math.abs(item.offsetLeft - track.scrollLeft);
    if (distance < shortest) {
      shortest = distance;
      nearest = index;
    }
  });
  active.value = nearest;
}

let observer: ResizeObserver | undefined;

onMounted(() => {
  const track = trackRef.value;
  if (!track) return;
  // ResizeObserver 观察时会先触发一次，首次测量就靠这个。
  observer = new ResizeObserver(measure);
  observer.observe(track);
  track.addEventListener("scroll", measure, { passive: true });
  measure();
});

onBeforeUnmount(() => {
  observer?.disconnect();
  trackRef.value?.removeEventListener("scroll", measure);
});

function scrollToIndex(index: number) {
  const track = trackRef.value;
  const target = items()[Math.max(0, Math.min(index, count.value - 1))];
  if (!track || !target) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  track.scrollTo({ left: target.offsetLeft, behavior: reduce ? "auto" : "smooth" });
}

const trackClass = computed(() =>
  cx(
    "relative flex w-full overflow-x-auto overscroll-x-contain outline-none",
    "snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
    "focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:ring-offset-2",
    props.align === "center" && "[&>*]:snap-center",
  ),
);
</script>

<template>
  <div data-slot="carousel" role="group" aria-roledescription="carousel" :aria-label="label" class="flex w-full flex-col gap-4">
    <div v-if="showArrows && count > 0" class="flex items-center justify-end gap-2">
      <IconButton
        icon="QiArrowLeft"
        size="small"
        label="上一张"
        :disabled="atStart"
        @click="scrollToIndex(active - 1)"
      />
      <IconButton icon="QiArrowRight" size="small" label="下一张" :disabled="atEnd" @click="scrollToIndex(active + 1)" />
    </div>

    <!-- tabindex 让轨道可聚焦，聚焦后方向键就能滚 —— 浏览器自己的行为。滚动条内联隐藏，组件自包含。 -->
    <div ref="trackRef" tabindex="0" :class="trackClass" :style="{ gap: `${gap}px` }">
      <slot />
    </div>

    <div v-if="showDots && count > 1" class="flex items-center justify-center gap-1.5">
      <button
        v-for="index in count"
        :key="index"
        type="button"
        :aria-label="`第 ${index} 张`"
        :aria-current="index - 1 === active"
        :class="
          cx(
            'h-1.5 cursor-pointer rounded-full transition-all duration-200 ease-out',
            index - 1 === active ? 'w-4 bg-text-primary' : 'w-1.5 bg-background-tertiary-default hover:bg-border-button-active',
          )
        "
        @click="scrollToIndex(index - 1)"
      />
    </div>
  </div>
</template>
