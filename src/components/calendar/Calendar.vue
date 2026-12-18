<script setup lang="ts">
import { computed, ref, watch } from "vue";
import Button from "@/components/button/Button.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";

/**
 * Calendar —— 月视图日程日历，支持年月下拉切换、日期选中、今日快捷跳转与彩色日程徽标。
 *
 *   <Calendar v-model="selectedDate" :events="events" />
 */
export interface CalendarEvent {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  tone?: "blue" | "emerald" | "amber" | "rose" | "violet";
}

const props = withDefaults(
  defineProps<{
    /** 选中日期，格式 YYYY-MM-DD。 */
    modelValue?: string;
    events?: CalendarEvent[];
  }>(),
  {
    modelValue: "2026-12-17",
    events: () => [],
  },
);

const emit = defineEmits<{
  "update:modelValue": [string];
  select: [string];
}>();

function parseDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return { year: y || 2026, month: (m || 12) - 1, day: d || 17 };
}

function fmt(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

const init = parseDate(props.modelValue);
const viewYear = ref(init.year);
const viewMonth = ref(init.month);

watch(
  () => props.modelValue,
  (val) => {
    if (!val) return;
    const p = parseDate(val);
    viewYear.value = p.year;
    viewMonth.value = p.month;
  },
);

const YEARS = [2024, 2025, 2026, 2027, 2028, 2029, 2030];
const MONTHS = Array.from({ length: 12 }, (_, i) => i);
const WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"];

const eventsByDate = computed(() => {
  const map = new Map<string, CalendarEvent[]>();
  for (const ev of props.events) {
    const list = map.get(ev.date) ?? [];
    list.push(ev);
    map.set(ev.date, list);
  }
  return map;
});

const cells = computed(() => {
  const firstDay = new Date(viewYear.value, viewMonth.value, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(viewYear.value, viewMonth.value + 1, 0).getDate();
  const prevMonthDays = new Date(viewYear.value, viewMonth.value, 0).getDate();

  const out: { iso: string; day: number; inMonth: boolean }[] = [];
  for (let i = startOffset - 1; i >= 0; i--) {
    const d = prevMonthDays - i;
    const prevM = viewMonth.value === 0 ? 11 : viewMonth.value - 1;
    const prevY = viewMonth.value === 0 ? viewYear.value - 1 : viewYear.value;
    out.push({ iso: fmt(prevY, prevM, d), day: d, inMonth: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    out.push({ iso: fmt(viewYear.value, viewMonth.value, d), day: d, inMonth: true });
  }
  const rest = 42 - out.length;
  for (let d = 1; d <= rest; d++) {
    const nextM = viewMonth.value === 11 ? 0 : viewMonth.value + 1;
    const nextY = viewMonth.value === 11 ? viewYear.value + 1 : viewYear.value;
    out.push({ iso: fmt(nextY, nextM, d), day: d, inMonth: false });
  }
  return out;
});

const TONE_CLASS: Record<NonNullable<CalendarEvent["tone"]>, string> = {
  blue: "bg-accent-50 text-accent-700 dark:bg-accent-950/60 dark:text-accent-300",
  emerald: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  amber: "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  rose: "bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300",
  violet: "bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300",
};

function stepMonth(delta: number) {
  const next = new Date(viewYear.value, viewMonth.value + delta, 1);
  viewYear.value = next.getFullYear();
  viewMonth.value = next.getMonth();
}

function goToday() {
  viewYear.value = 2026;
  viewMonth.value = 11;
  pick("2026-12-17");
}

function pick(iso: string) {
  emit("update:modelValue", iso);
  emit("select", iso);
}
</script>

<template>
  <section
    data-slot="calendar"
    class="flex flex-col overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default"
  >
    <header class="flex flex-wrap items-center justify-between gap-2 border-b border-separator-border px-4 py-3">
      <!-- 年份 + 月份下拉选择器 -->
      <div class="flex items-center gap-2">
        <label class="relative inline-flex items-center">
          <select
            v-model.number="viewYear"
            aria-label="选择年份"
            class="h-8 cursor-pointer appearance-none rounded-lg border border-border-button-default bg-background-primary-default pl-2.5 pr-7 text-body-medium tabular-nums text-text-primary shadow-xs outline-none transition-colors hover:border-border-button-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          >
            <option v-for="y in YEARS" :key="y" :value="y">{{ y }} 年</option>
          </select>
          <QiIcon name="QiChevronDown" cls="pointer-events-none absolute right-2 size-3.5 text-text-tertiary" />
        </label>

        <label class="relative inline-flex items-center">
          <select
            v-model.number="viewMonth"
            aria-label="选择月份"
            class="h-8 cursor-pointer appearance-none rounded-lg border border-border-button-default bg-background-primary-default pl-2.5 pr-7 text-body-medium tabular-nums text-text-primary shadow-xs outline-none transition-colors hover:border-border-button-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          >
            <option v-for="m in MONTHS" :key="m" :value="m">{{ m + 1 }} 月</option>
          </select>
          <QiIcon name="QiChevronDown" cls="pointer-events-none absolute right-2 size-3.5 text-text-tertiary" />
        </label>
      </div>

      <div class="flex items-center gap-1.5">
        <Button variant="secondary" size="small" @click="goToday">今天</Button>
        <Button variant="secondary" size="small" icon-only leading-icon="QiChevronLeft" aria-label="上一月" @click="stepMonth(-1)" />
        <Button variant="secondary" size="small" icon-only leading-icon="QiChevronRight" aria-label="下一月" @click="stepMonth(1)" />
      </div>
    </header>

    <div class="grid grid-cols-7 border-b border-separator-border bg-background-muted/60 text-center">
      <span v-for="w in WEEKDAYS" :key="w" class="py-2 text-caption-1-medium text-text-tertiary">周{{ w }}</span>
    </div>

    <div class="grid grid-cols-7 divide-x divide-y divide-separator-border/70">
      <button
        v-for="cell in cells"
        :key="cell.iso"
        type="button"
        :class="
          cx(
            'flex min-h-[82px] cursor-pointer flex-col gap-1 p-1.5 text-left transition-colors hover:bg-background-muted/70',
            !cell.inMonth && 'bg-background-muted/30 text-text-tertiary',
            cell.iso === modelValue && 'bg-accent-50/40 ring-1 ring-inset ring-accent-500 dark:bg-accent-950/30',
          )
        "
        @click="pick(cell.iso)"
      >
        <span
          :class="
            cx(
              'flex size-6 items-center justify-center rounded-full text-caption-1-medium tabular-nums',
              cell.iso === '2026-12-17'
                ? 'bg-accent-600 text-text-white'
                : cell.inMonth
                  ? 'text-text-primary'
                  : 'text-text-tertiary',
            )
          "
        >
          {{ cell.day }}
        </span>

        <div class="flex flex-col gap-0.5">
          <span
            v-for="ev in (eventsByDate.get(cell.iso) ?? []).slice(0, 2)"
            :key="ev.id"
            :class="cx('truncate rounded px-1.5 py-0.5 text-caption-1-medium', TONE_CLASS[ev.tone ?? 'blue'])"
          >
            {{ ev.title }}
          </span>
          <span
            v-if="(eventsByDate.get(cell.iso)?.length ?? 0) > 2"
            class="px-1 text-caption-1-regular tabular-nums text-text-tertiary"
          >
            +{{ (eventsByDate.get(cell.iso)?.length ?? 0) - 2 }} 更多
          </span>
        </div>
      </button>
    </div>
  </section>
</template>
