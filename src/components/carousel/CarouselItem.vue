<script setup lang="ts">
import { computed, inject, onMounted, ref, type Ref } from "vue";

/**
 * CarouselItem —— 轮播里的一张卡。
 *
 * 默认铺满轨道，一屏一张；要让下一张露一角时，用 class 覆盖宽度即可
 * （比如 w-[80%]）。位置与总数由父级 Carousel 提供，这里不用手编号。
 */
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{ label?: string }>(), { label: "" });

const count = inject<Ref<number>>("carousel-count", ref(0));
const el = ref<HTMLElement | null>(null);
const index = ref(0);

onMounted(() => {
  const parent = el.value?.parentElement;
  if (parent && el.value) index.value = Array.from(parent.children).indexOf(el.value);
});

const positionLabel = computed(() => props.label || (count.value ? `第 ${index.value + 1} 张，共 ${count.value} 张` : ""));
</script>

<template>
  <div
    ref="el"
    data-slot="carousel-item"
    role="group"
    aria-roledescription="slide"
    :aria-label="positionLabel"
    v-bind="$attrs"
    class="w-full shrink-0 snap-start"
  >
    <slot />
  </div>
</template>
