<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { ToggleGroupItem, ToggleGroupRoot } from "reka-ui";
import { cx } from "@/lib/cx";

/**
 * Segmented —— 对应 React 版 components/base/segmented-control
 * （Figma dashboard 的 Weekly / Monthly / Yearly，node 3731:3096）。
 *
 *   track    bg background/tertiary，p 4，radius 10，gap 2
 *   segment  px 10 py 4，radius 6
 *     选中    bg segmented-control/selected（浅色下为白）、shadow/2xs、Body 1/Medium
 *     未选中  透明、Body 1/Regular、text/secondary
 *
 * 白色滑块是单独一层绝对定位的 span，位置和宽高从选中项实测得来 ——
 * 用背景色直接切会让选中态「跳」，这里能横向滑过去。
 */
type Variant = "solid" | "plain";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    items?: { value: string; label: string; disabled?: boolean }[];
    variant?: Variant;
  }>(),
  { variant: "solid", items: () => [] },
);

const emit = defineEmits<{ "update:modelValue": [string] }>();

const root = ref<HTMLElement | null>(null);
const thumb = ref<{ left: number; top: number; width: number; height: number } | null>(null);

const selected = computed({
  get: () => props.modelValue ?? "",
  set: (v: string) => emit("update:modelValue", v),
});

/**
 * 模板 ref 挂在 ToggleGroupRoot 上，拿到的是组件实例而不是 DOM，
 * 直接 querySelector 会失败（滑块一直是 null）。这里统一取一次根元素。
 */
function el(): HTMLElement | null {
  const ref: unknown = root.value;
  const node = (ref as { $el?: unknown })?.$el ?? ref;
  return node instanceof HTMLElement ? node : null;
}

function measure() {
  const node = el();
  if (!node) return;
  const active = node.querySelector<HTMLElement>('[data-state="on"]');
  if (!active) {
    thumb.value = null;
    return;
  }
  thumb.value = {
    left: active.offsetLeft,
    top: active.offsetTop,
    width: active.offsetWidth,
    height: active.offsetHeight,
  };
}

let resizeObserver: ResizeObserver | null = null;
let mutationObserver: MutationObserver | null = null;

/*
 * 首帧量不到滑块：Reka 在挂载之后才把 data-state="on" 写到选中项上，
 * 这时 onMounted 里的量取已经跑完，thumb 一直是 null，白色滑块整个不出现。
 * 所以除了 ResizeObserver，还要监听 data-state 的变化，选中态一变就重量。
 */
onMounted(async () => {
  await nextTick();
  measure();

  const node = el();
  if (node) {
    resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(node);

    mutationObserver = new MutationObserver(measure);
    mutationObserver.observe(node, {
      attributes: true,
      subtree: true,
      attributeFilter: ["data-state"],
    });
  }
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  mutationObserver?.disconnect();
});

watch([selected, () => props.items], () => nextTick(measure), { deep: true });
</script>

<template>
  <ToggleGroupRoot
    ref="root"
    v-model="selected"
    data-slot="segmented-control"
    type="single"
    :class="
      cx(
        'relative inline-flex items-start gap-0.5 rounded-2lg',
        variant === 'solid' && 'bg-segmented-control-background p-1',
      )
    "
  >
    <span
      v-if="variant === 'solid' && thumb"
      aria-hidden
      class="pointer-events-none absolute left-0 top-0 rounded-md bg-segmented-control-selected-background shadow-2xs transition-[transform,width,height] duration-200 ease"
      :style="{
        transform: `translate(${thumb.left}px, ${thumb.top}px)`,
        width: `${thumb.width}px`,
        height: `${thumb.height}px`,
      }"
    />

    <ToggleGroupItem
      v-for="item in items"
      :key="item.value"
      :value="item.value"
      :disabled="item.disabled"
      data-slot="segmented-control-item"
      :class="
        cx(
          'relative z-10 inline-flex cursor-pointer items-center justify-center rounded-md px-2.5 py-1 text-center whitespace-nowrap',
          'transition-colors duration-200 ease',
          'outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
          'text-body-regular text-text-secondary hover:text-text-primary data-[state=on]:text-body-medium data-[state=on]:text-text-primary',
          'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
        )
      "
    >
      {{ item.label }}
    </ToggleGroupItem>
  </ToggleGroupRoot>
</template>
