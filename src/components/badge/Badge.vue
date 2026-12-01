<script setup lang="ts">
import { cx } from "@/lib/cx";

/**
 * Figma: dashboard 1 侧栏计数器（node 3731:2964）。
 * caption-1-semibold / px-4 / py-px / radius-sm，12×16 的小数字胶囊。
 */
withDefaults(defineProps<{ color?: "primary" | "neutral" }>(), { color: "neutral" });

const base =
  "inline-flex items-center justify-center rounded-sm px-1 py-px text-caption-1-semibold tracking-normal whitespace-nowrap";
</script>

<template>
  <span
    :class="cx(base, color === 'primary' ? 'bg-accent-400 text-text-white' : 'bg-badge-neutral-background text-text-secondary')"
    data-slot="badge"
  >
    <slot />
  </span>
</template>
