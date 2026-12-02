<script setup lang="ts">
import { computed } from "vue";
import { cx } from "@/lib/cx";

/**
 * ProgressTrack —— 只有轨道，不带标签与说明。
 *
 * Progress 与 Meter 共用这一份：前者说「任务做到哪」，后者说「用掉了多少」，
 * 但画的都是同一条 rail + fill。轨道色取 border/button/default（任何表面上
 * 都有边），填充用 currentColor，所以外层给文字色就能换色。
 *
 *   <ProgressTrack :percentage="64" />
 *   <ProgressTrack :percentage="72" class="text-chart-8-active" />
 */
type Size = "sm" | "md" | "lg";

const props = withDefaults(
  defineProps<{
    /** 0–100。 */
    percentage?: number;
    size?: Size;
    /** 不确定进度：光带扫过，不画填充。 */
    indeterminate?: boolean;
  }>(),
  { percentage: 0, size: "md", indeterminate: false },
);

const HEIGHT: Record<Size, string> = { sm: "h-1", md: "h-1.5", lg: "h-2" };

const pct = computed(() => Math.min(100, Math.max(0, props.percentage)));
</script>

<template>
  <div
    data-slot="progress-track"
    :class="cx('relative w-full rounded-full bg-border-button-default text-accent-500', HEIGHT[size])"
  >
    <!-- 不确定态：光带扫过。clip-path 只裁长度、不裁厚度，好让柔光溢出轨道。 -->
    <span v-if="indeterminate" aria-hidden class="absolute inset-0 [clip-path:inset(-8px_0_round_9999px)]">
      <span
        class="absolute inset-y-0 left-0 w-2/5 animate-[bui-progress-sweep_1.6s_cubic-bezier(0.65,0,0.35,1)_infinite] motion-reduce:[animation-duration:4s]"
      >
        <span class="absolute inset-0">
          <span
            class="absolute -inset-y-[5px] left-0 right-[10px] rounded-full bg-linear-to-r from-transparent to-current opacity-30 blur-[5px]"
          />
          <span
            class="absolute -inset-y-[1.5px] left-[25%] right-[4px] rounded-full bg-linear-to-r from-transparent to-current opacity-60 blur-[2px]"
          />
          <span class="absolute inset-y-0 left-[35%] right-0 rounded-full bg-linear-to-r from-transparent to-current" />
        </span>
      </span>
    </span>

    <span v-else class="absolute inset-0 overflow-hidden rounded-full">
      <!-- 用 translate 而不是改 width：变化走合成层，500ms 缓动不触发重排。 -->
      <span
        class="absolute inset-0 rounded-full bg-current transition-[translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        :style="{ translate: `${pct - 100}% 0` }"
      />
    </span>
  </div>
</template>
