<script setup lang="ts">
import { computed, ref, useId } from "vue";

/**
 * 折线 + 面积。给看板与分析页用，不引图表库：这里只需要一条趋势线，
 * 引 echarts 等于为了 30 行代码装 1MB。
 *
 * 曲线用两段三次贝塞尔在中点处收口（cardinal 的简化版），比折线少一点棱角，
 * 又不会像样条那样在拐点冲出数据范围。
 * 支持鼠标移入/移动时自动锁定最近数据点，显示垂直参考线、高亮点与悬浮 Tooltip。
 */
const props = withDefaults(
  defineProps<{
    values: number[];
    labels?: string[];
    height?: number;
    tone?: "accent" | "lime" | "rose" | "purple";
    /** 是否画三条横向参考线。 */
    grid?: boolean;
    /** 数值格式化函数，用于悬浮提示。 */
    format?: (value: number) => string;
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

const hoveredIndex = ref<number | null>(null);

const geo = computed(() => {
  const vs = props.values.length > 1 ? props.values : [0, 0];
  const max = Math.max(...vs);
  const min = Math.min(...vs);
  const span = max - min || 1;
  const step = (VIEW_W - PAD * 2) / (vs.length - 1);

  const points = vs.map((value, index) => {
    const x = PAD + index * step;
    const y = VIEW_H - PAD - ((value - min) / span) * (VIEW_H - PAD * 2);
    return { x, y, value };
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

const activePoint = computed(() => {
  const pts = geo.value.points;
  const idx = hoveredIndex.value !== null ? hoveredIndex.value : pts.length - 1;
  const pt = pts[Math.min(Math.max(idx, 0), pts.length - 1)];
  const xPct = (pt.x / VIEW_W) * 100;
  const yPct = (pt.y / VIEW_H) * 100;
  return {
    index: idx,
    value: pt.value,
    label: props.labels?.[idx] ?? `#${idx + 1}`,
    left: `${xPct}%`,
    top: `${yPct}%`,
    xPct,
    yPct,
  };
});

const tooltipAlignClass = computed(() => {
  const x = activePoint.value.xPct;
  if (x < 18) return "translate-x-0";
  if (x > 82) return "-translate-x-full";
  return "-translate-x-1/2";
});

const formatValue = (v: number) => (props.format ? props.format(v) : v.toLocaleString());

function onPointerMove(e: MouseEvent) {
  const el = e.currentTarget as HTMLElement | null;
  if (!el || geo.value.points.length === 0) return;
  const rect = el.getBoundingClientRect();
  const relX = Math.min(Math.max((e.clientX - rect.left) / Math.max(rect.width, 1), 0), 1);
  const idx = Math.round(relX * (geo.value.points.length - 1));
  hoveredIndex.value = idx;
}

function onPointerLeave() {
  hoveredIndex.value = null;
}
</script>

<template>
  <div class="flex w-full flex-col gap-2">
    <div
      class="relative w-full cursor-crosshair select-none"
      :style="{ height: `${height}px` }"
      @mousemove="onPointerMove"
      @mouseleave="onPointerLeave"
    >
      <svg
        :viewBox="`0 0 ${VIEW_W} ${VIEW_H}`"
        preserveAspectRatio="none"
        class="size-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient :id="uid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" :stop-color="TONE[tone]" stop-opacity="0.2" />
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

      <!-- 悬停时的垂直参考线 -->
      <span
        v-if="hoveredIndex !== null"
        aria-hidden="true"
        class="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 border-l border-dashed border-text-tertiary/60 transition-[left] duration-100"
        :style="{ left: activePoint.left }"
      />

      <!-- 高亮数据点（未悬停显示末端点，悬停跟随锁定点并放大） -->
      <span
        class="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background-primary-default transition-all duration-100"
        :class="hoveredIndex !== null ? 'size-3 shadow-sm ring-4 ring-accent-500/15' : 'size-2'"
        :style="{ left: activePoint.left, top: activePoint.top, backgroundColor: TONE[tone] }"
      />

      <!-- 悬停 Tooltip 浮卡 -->
      <div
        v-if="hoveredIndex !== null"
        class="pointer-events-none absolute z-20 -translate-y-full rounded-xl border border-separator-border bg-background-primary-default/95 px-2.5 py-1.5 shadow-md backdrop-blur-xs transition-[left,top] duration-100"
        :class="tooltipAlignClass"
        :style="{
          left: activePoint.left,
          top: `max(${activePoint.yPct}% - 12px, 4px)`,
        }"
      >
        <div class="flex items-center gap-2 whitespace-nowrap">
          <span class="size-2 shrink-0 rounded-full" :style="{ backgroundColor: TONE[tone] }" />
          <span class="text-caption-1-regular text-text-secondary">{{ activePoint.label }}</span>
          <span class="text-body-2-semibold tabular-nums text-text-primary">{{ formatValue(activePoint.value) }}</span>
        </div>
      </div>
    </div>

    <!-- 刻度按点的位置绝对定位：用 justify-between 平铺时，标签与数据点会错开半个刻度 -->
    <div v-if="labels?.length" class="relative mt-2 h-4">
      <span
        v-for="(label, index) in labels"
        :key="label"
        class="absolute whitespace-nowrap transition-colors duration-100"
        :class="[
          index === 0 ? '' : index === labels.length - 1 ? '-translate-x-full' : '-translate-x-1/2',
          hoveredIndex === index ? 'text-caption-1-medium text-text-primary' : 'text-caption-1-regular text-text-tertiary',
        ]"
        :style="{ left: `${(index / Math.max(labels.length - 1, 1)) * 100}%` }"
      >
        {{ label }}
      </span>
    </div>
  </div>
</template>
