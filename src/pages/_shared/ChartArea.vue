<script setup lang="ts">
import { computed, useId } from "vue";

/**
 * 折线 + 面积。给看板与分析页用，不引图表库：这里只需要一条趋势线，
 * 引 echarts 等于为了 30 行代码装 1MB。
 *
 * 曲线用两段三次贝塞尔在中点处收口（cardinal 的简化版），比折线少一点棱角，
 * 又不会像样条那样在拐点冲出数据范围。
 */
const props = withDefaults(
  defineProps<{
    values: number[];
    labels?: string[];
    height?: number;
    tone?: "accent" | "lime" | "rose" | "purple";
    /** 是否画三条横向参考线。 */
    grid?: boolean;
  }>(),
  { height: 180, tone: "accent", grid: true },
);

const TONE: Record<string, string> = {
  accent: "var(--color-accent-500)",
  lime: "var(--color-status-lime-text)",
  rose: "var(--color-status-rose-text)",
  purple: "var(--color-status-purple-text)",
};

/** 渐变 id 必须全局唯一，否则同页两条线的填充会串成同一个。 */
const uid = `area-${useId()}`;

/** 视图坐标固定 320×120，实际尺寸交给外层拉伸，线宽用 non-scaling 保住 2px。 */
const VIEW_W = 320;
const VIEW_H = 120;
const PAD = 6;

const geo = computed(() => {
  const vs = props.values.length > 1 ? props.values : [0, 0];
  const max = Math.max(...vs);
  const min = Math.min(...vs);
  const span = max - min || 1;
  const step = (VIEW_W - PAD * 2) / (vs.length - 1);

  const points = vs.map((value, index) => {
    const x = PAD + index * step;
    const y = VIEW_H - PAD - ((value - min) / span) * (VIEW_H - PAD * 2);
    return { x, y };
  });

  let line = `M${points[0].x},${points[0].y}`;
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1];
    const cur = points[i];
    const mid = (prev.x + cur.x) / 2;
    line += ` C${mid},${prev.y} ${mid},${cur.y} ${cur.x},${cur.y}`;
  }

  const last = points[points.length - 1];
  const area = `${line} L${last.x},${VIEW_H} L${points[0].x},${VIEW_H} Z`;

  return { line, area, last, points };
});

/** 末端点的百分比位置，交给 HTML 层画圆点 —— SVG 被拉伸后圆会变椭圆。 */
const marker = computed(() => {
  const { last } = geo.value;
  return {
    left: `${(last.x / VIEW_W) * 100}%`,
    top: `${(last.y / VIEW_H) * 100}%`,
  };
});
</script>

<template>
  <div class="flex w-full flex-col gap-2">
    <div class="relative w-full" :style="{ height: `${height}px` }">
      <svg
        :viewBox="`0 0 ${VIEW_W} ${VIEW_H}`"
        preserveAspectRatio="none"
        class="size-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient :id="uid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" :stop-color="TONE[tone]" stop-opacity="0.18" />
            <stop offset="100%" :stop-color="TONE[tone]" stop-opacity="0.01" />
          </linearGradient>
        </defs>

        <g v-if="grid" stroke="var(--color-separator-border)" stroke-width="1" vector-effect="non-scaling-stroke">
          <line v-for="i in 3" :key="i" :x1="0" :x2="VIEW_W" :y1="(VIEW_H / 4) * i" :y2="(VIEW_H / 4) * i" />
        </g>

        <path :d="geo.area" :fill="`url(#${uid})`" />
        <path
          :d="geo.line"
          fill="none"
          :stroke="TONE[tone]"
          stroke-width="2"
          stroke-linecap="round"
          vector-effect="non-scaling-stroke"
        />
      </svg>

      <span
        class="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background-primary-default"
        :style="{ ...marker, backgroundColor: TONE[tone] }"
      />
    </div>

    <!-- 刻度按点的位置绝对定位：用 justify-between 平铺时，标签与数据点会错开半个刻度 -->
    <div v-if="labels?.length" class="relative mt-2 h-4">
      <span
        v-for="(label, index) in labels"
        :key="label"
        class="absolute whitespace-nowrap text-caption-1-regular text-text-tertiary"
        :class="
          index === 0 ? '' : index === labels.length - 1 ? '-translate-x-full' : '-translate-x-1/2'
        "
        :style="{ left: `${(index / Math.max(labels.length - 1, 1)) * 100}%` }"
      >
        {{ label }}
      </span>
    </div>
  </div>
</template>
