<script setup lang="ts">
import { cx } from "@/lib/cx";

/**
 * Figma: Qiguan UI → dashboard 1 status dropdown dots（node 3731:3266）。
 *
 * 12×12 的点：6px 实心点居中在一块淡色光晕上。
 *   green  → 光晕 color/green/100，点 green/500
 *   yellow → 光晕 color/warning-border，点 yellow/500
 *   indigo → 光晕 color/indigo/100，点 indigo/500
 * 暗色只把光晕降到 40% 透明度（token 里已覆盖），中心点保持实心。
 *
 * 它不自带文字，必须与相邻文本一起出现 —— 单独放一个点，读屏用户拿不到任何信息，
 * 所以根节点固定 aria-hidden，语义交给旁边那行字。
 */
type Color = "green" | "yellow" | "indigo" | "rose";

withDefaults(defineProps<{ color?: Color }>(), { color: "green" });

const HALO: Record<Color, string> = {
  green: "bg-status-dot-green-halo",
  yellow: "bg-status-dot-yellow-halo",
  indigo: "bg-status-dot-indigo-halo",
  rose: "bg-status-rose-background",
};

const DOT: Record<Color, string> = {
  green: "bg-green-500",
  yellow: "bg-yellow-500",
  indigo: "bg-indigo-500",
  rose: "bg-status-rose-text",
};
</script>

<template>
  <span
    aria-hidden="true"
    data-slot="status-dot"
    :class="cx('inline-flex size-3 shrink-0 items-center justify-center rounded-full', HALO[color])"
  >
    <span :class="cx('size-1.5 rounded-full', DOT[color])" />
  </span>
</template>
