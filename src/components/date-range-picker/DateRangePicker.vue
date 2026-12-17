<script setup lang="ts">
import { computed, ref, shallowRef, useAttrs, watch } from "vue";
defineOptions({ inheritAttrs: false });
const attrs = useAttrs();
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from "reka-ui";
import { CalendarDate, getLocalTimeZone, parseDate, today } from "@internationalized/date";
import QiIcon from "@/components/icon/QiIcon.vue";
import Button from "@/components/button/Button.vue";
import { cx } from "@/lib/cx";

/**
 * DateRangePicker —— 账期 / 签约周期 / 回款区间选择。
 *
 *   <DateRangePicker v-model="range" label="签约日期" />
 *
 * 值统一为 `[start, end]` 两个 "YYYY-MM-DD" 字符串（空态为 `["", ""]`）。
 * 内置「近 7 天 / 近 30 天 / 本月 / 上月 / 本季度」快捷账期，点「应用」后写回。
 */
export interface DateRangePreset {
  label: string;
  range: [string, string];
}

const props = withDefaults(
  defineProps<{
    modelValue?: [string, string];
    label?: string;
    hint?: string;
    placeholder?: string;
    size?: "medium" | "small";
    disabled?: boolean;
    /** 快捷区间；不传时提供默认常用账期。 */
    presets?: DateRangePreset[];
  }>(),
  {
    modelValue: () => ["", ""],
    placeholder: "开始日期 — 结束日期",
    size: "medium",
    disabled: false,
  },
);

const emit = defineEmits<{ "update:modelValue": [[string, string]] }>();

const open = ref(false);
const startPending = shallowRef<CalendarDate | null>(null);
const endPending = shallowRef<CalendarDate | null>(null);
const hoverDate = shallowRef<CalendarDate | null>(null);
const view = shallowRef<CalendarDate>(today(getLocalTimeZone()));

const WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"];

function buildDefaultPresets(): DateRangePreset[] {
  const now = today(getLocalTimeZone());
  const monthStart = now.set({ day: 1 });
  const prevMonthEnd = monthStart.subtract({ days: 1 });
  const prevMonthStart = prevMonthEnd.set({ day: 1 });
  const quarterStartMonth = Math.floor((now.month - 1) / 3) * 3 + 1;
  const quarterStart = new CalendarDate(now.year, quarterStartMonth, 1);

  return [
    { label: "近 7 天", range: [now.subtract({ days: 6 }).toString(), now.toString()] },
    { label: "近 30 天", range: [now.subtract({ days: 29 }).toString(), now.toString()] },
    { label: "本月", range: [monthStart.toString(), now.toString()] },
    { label: "上月", range: [prevMonthStart.toString(), prevMonthEnd.toString()] },
    { label: "本季度", range: [quarterStart.toString(), now.toString()] },
  ];
}

const presetList = computed(() => props.presets ?? buildDefaultPresets());

const flatDays = computed<CalendarDate[]>(() => {
  const first = view.value.set({ day: 1 });
  const offset = (first.toDate(getLocalTimeZone()).getDay() + 6) % 7;
  const start = first.subtract({ days: offset });
  return Array.from({ length: 42 }, (_, i) => start.add({ days: i }));
});

const heading = computed(() => `${view.value.year} 年 ${view.value.month} 月`);

const display = computed(() => {
  const [s, e] = props.modelValue ?? ["", ""];
  if (!s && !e) return "";
  const fmt = (v: string) => v.replaceAll("-", "/");
  return e ? `${fmt(s)} — ${fmt(e)}` : fmt(s);
});

function safeParse(str?: string): CalendarDate | null {
  if (!str) return null;
  try {
    return parseDate(str);
  } catch {
    return null;
  }
}

watch(open, (next) => {
  if (!next) return;
  const s = safeParse(props.modelValue?.[0]);
  const e = safeParse(props.modelValue?.[1]);
  startPending.value = s;
  endPending.value = e;
  hoverDate.value = null;
  view.value = s ?? today(getLocalTimeZone());
});

function pickDay(day: CalendarDate) {
  if (!startPending.value || (startPending.value && endPending.value)) {
    startPending.value = day;
    endPending.value = null;
    return;
  }
  if (day.compare(startPending.value) < 0) {
    endPending.value = startPending.value;
    startPending.value = day;
  } else {
    endPending.value = day;
  }
}

function selectPreset(preset: DateRangePreset) {
  const s = safeParse(preset.range[0]);
  const e = safeParse(preset.range[1]);
  startPending.value = s;
  endPending.value = e;
  if (s) view.value = s;
}

function isSame(a: CalendarDate | null, b: CalendarDate | null) {
  return Boolean(a && b && a.compare(b) === 0);
}

const effectiveEnd = computed(() => endPending.value ?? hoverDate.value);

function inRange(day: CalendarDate) {
  const s = startPending.value;
  const e = effectiveEnd.value;
  if (!s || !e) return false;
  const lo = s.compare(e) <= 0 ? s : e;
  const hi = s.compare(e) <= 0 ? e : s;
  return day.compare(lo) > 0 && day.compare(hi) < 0;
}

function isEdge(day: CalendarDate) {
  return isSame(day, startPending.value) || isSame(day, endPending.value);
}

function prevMonth() {
  view.value = view.value.subtract({ months: 1 });
}

function nextMonth() {
  view.value = view.value.add({ months: 1 });
}

function clear() {
  startPending.value = null;
  endPending.value = null;
  emit("update:modelValue", ["", ""]);
  open.value = false;
}

function apply() {
  if (!startPending.value) {
    emit("update:modelValue", ["", ""]);
  } else {
    const s = startPending.value.toString();
    const e = (endPending.value ?? startPending.value).toString();
    emit("update:modelValue", [s, e]);
  }
  open.value = false;
}
</script>

<template>
  <div
    data-slot="date-range-picker"
    v-bind="{ ...attrs, class: undefined }"
    :class="cx('inline-flex w-full flex-col gap-1', attrs.class as string)"
  >
    <span v-if="label" class="text-body-medium text-text-primary">{{ label }}</span>

    <PopoverRoot v-model:open="open">
      <PopoverTrigger as-child>
        <button
          type="button"
          :disabled="disabled"
          :class="
            cx(
              'flex w-full cursor-pointer items-center gap-1.5 rounded-2lg border border-border-button-default bg-background-primary-default text-left shadow-xs outline-none transition-[background-color,border-color,box-shadow] duration-150 ease',
              'hover:border-border-button-hover hover:bg-background-primary-hover',
              'focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-border-focus-ring',
              'disabled:cursor-not-allowed disabled:bg-background-primary-disabled disabled:text-text-tertiary disabled:shadow-none',
              size === 'medium' ? 'h-9 px-2.5 text-body-medium' : 'h-8 px-2 text-body-2-medium',
            )
          "
        >
          <QiIcon
            name="QiCalendar"
            :cls="size === 'medium' ? 'size-4 shrink-0 text-text-secondary' : 'size-4 shrink-0 text-text-secondary'"
          />
          <span :class="cx('min-w-0 flex-1 truncate tabular-nums', display ? 'text-text-primary' : 'text-text-tertiary')">
            {{ display || placeholder }}
          </span>
          <QiIcon
            name="QiChevronDown"
            :cls="size === 'medium' ? 'size-4 shrink-0 text-text-secondary' : 'size-3.5 shrink-0 text-text-secondary'"
          />
        </button>
      </PopoverTrigger>

      <PopoverPortal>
        <PopoverContent
          align="start"
          :side-offset="4"
          class="z-50 flex flex-col overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default shadow-dropdown outline-none sm:flex-row"
        >
          <!-- 左侧快捷账期 -->
          <div
            v-if="presetList.length"
            class="flex shrink-0 flex-row gap-1 overflow-x-auto border-b border-separator-border p-2 sm:w-28 sm:flex-col sm:border-r sm:border-b-0"
          >
            <button
              v-for="preset in presetList"
              :key="preset.label"
              type="button"
              class="shrink-0 cursor-pointer rounded-lg px-2.5 py-1.5 text-left text-body-2-regular text-text-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary"
              @click="selectPreset(preset)"
            >
              {{ preset.label }}
            </button>
          </div>

          <!-- 右侧单月日历 -->
          <div class="flex w-[280px] flex-col gap-3 p-3">
            <div class="flex items-center justify-between">
              <button
                type="button"
                aria-label="上个月"
                class="flex size-7 cursor-pointer items-center justify-center rounded-lg text-foreground-icon-secondary hover:bg-background-secondary-default hover:text-text-primary"
                @click="prevMonth"
              >
                <QiIcon name="QiChevronLeft" cls="size-4" />
              </button>
              <span class="text-body-medium text-text-primary tabular-nums">{{ heading }}</span>
              <button
                type="button"
                aria-label="下个月"
                class="flex size-7 cursor-pointer items-center justify-center rounded-lg text-foreground-icon-secondary hover:bg-background-secondary-default hover:text-text-primary"
                @click="nextMonth"
              >
                <QiIcon name="QiChevronRight" cls="size-4" />
              </button>
            </div>

            <div class="grid grid-cols-7 gap-y-1 text-center">
              <span v-for="w in WEEKDAYS" :key="w" class="py-1 text-caption-1-medium text-text-tertiary">
                {{ w }}
              </span>

              <button
                v-for="day in flatDays"
                :key="day.toString()"
                type="button"
                :disabled="day.month !== view.month"
                :class="
                  cx(
                    'flex h-8 w-full items-center justify-center rounded-lg text-body-2-regular tabular-nums transition-colors',
                    day.month !== view.month && 'pointer-events-none opacity-0',
                    day.month === view.month && !isEdge(day) && !inRange(day) && 'cursor-pointer text-text-primary hover:bg-background-secondary-default',
                    day.month === view.month && inRange(day) && 'cursor-pointer rounded-none bg-accent-50 text-accent-700 dark:bg-accent-950/70 dark:text-accent-300',
                    day.month === view.month && isEdge(day) && 'cursor-pointer bg-accent-500 font-medium text-text-white',
                  )
                "
                @click="pickDay(day)"
                @mouseenter="startPending && !endPending && (hoverDate = day)"
              >
                {{ day.day }}
              </button>
            </div>

            <div class="flex items-center justify-between border-t border-separator-border pt-2.5">
              <button
                type="button"
                class="cursor-pointer text-caption-1-medium text-text-tertiary hover:text-text-primary"
                @click="clear"
              >
                清空
              </button>
              <div class="flex items-center gap-1.5">
                <Button size="xs" variant="secondary" @click="open = false">取消</Button>
                <Button size="xs" @click="apply">应用</Button>
              </div>
            </div>
          </div>
        </PopoverContent>
      </PopoverPortal>
    </PopoverRoot>

    <span v-if="hint" class="text-caption-1-regular text-text-tertiary">{{ hint }}</span>
  </div>
</template>
