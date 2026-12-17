<script setup lang="ts">
import { computed, ref, useAttrs, watch } from "vue";
defineOptions({ inheritAttrs: false });
const attrs = useAttrs();
import {
  CalendarCell,
  CalendarCellTrigger,
  CalendarHeading,
  CalendarNext,
  CalendarPrev,
  CalendarRoot,
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
} from "reka-ui";
import { CalendarDate, getLocalTimeZone, parseDate, today } from "@internationalized/date";
import QiIcon from "@/components/icon/QiIcon.vue";
import Button from "@/components/button/Button.vue";
import { cx } from "@/lib/cx";

/**
 * DatePicker —— 选一天：触发器上显示日期，点开是单月日历。
 *
 *   <DatePicker v-model="due" label="交付日期" />
 *
 * 值与 v-model 都是 "YYYY-MM-DD" 字符串，和其他表单字段一致；内部换成
 * CalendarDate 交给日历。选择先落在待定值上，点「应用」才写回，点「取消」
 * 或点外面就丢弃 —— 与参考站同一套提交语义。
 */
const props = withDefaults(
  defineProps<{
    modelValue?: string;
    label?: string;
    hint?: string;
    placeholder?: string;
    size?: "medium" | "small";
    disabled?: boolean;
    /** 最早 / 最晚可选，含端点。 */
    min?: string;
    max?: string;
  }>(),
  { modelValue: "", placeholder: "选择日期", size: "medium", disabled: false },
);

const emit = defineEmits<{ "update:modelValue": [string] }>();

const open = ref(false);
// reka 的 DateValue 联合类型对 CalendarDate 与 ZonedDateTime 的私有字段互不兼容，
// 这里按 CalendarDate 用，类型上放宽一层，避免每个绑定都要断言一次。
const pending = ref<any>(null);
const view = ref<any>(today(getLocalTimeZone()));

const WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"];

/** 当月 6×7 = 42 格，周一起始；跨月的格子渲染成空白，保持行高一致。 */
const flatDays = computed<any[]>(() => {
  const first = view.value.set({ day: 1 });
  const offset = (first.toDate(getLocalTimeZone()).getDay() + 6) % 7;
  const start = first.subtract({ days: offset });
  return Array.from({ length: 42 }, (_, i) => start.add({ days: i }));
});

const display = computed(() => (props.modelValue ? props.modelValue.replaceAll("-", "/") : ""));

watch(open, (next) => {
  if (!next) return;
  // 每次打开都回到当前值所在的月份，而不是上次翻到的那一屏。
  const current = props.modelValue ? parseDate(props.modelValue) : null;
  pending.value = current;
  view.value = current ?? today(getLocalTimeZone());
});

function apply() {
  emit("update:modelValue", pending.value ? pending.value.toString() : "");
  open.value = false;
}

function cancel() {
  open.value = false;
}

const toDate = (value?: string) => (value ? parseDate(value) : undefined);

const isDisabledDate = (date: any) => {
  const min = toDate(props.min);
  const max = toDate(props.max);
  if (min && date.compare(min) < 0) return true;
  if (max && date.compare(max) > 0) return true;
  return false;
};

const triggerClass = computed(() =>
  cx(
    "inline-flex w-full cursor-pointer items-center gap-0.5 rounded-2lg border border-border-button-default bg-background-primary-default shadow-xs outline-none",
    "transition-[background-color,border-color,box-shadow] duration-150 ease",
    "hover:bg-background-primary-hover hover:border-border-button-hover",
    "focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-border-focus-ring",
    "disabled:cursor-not-allowed disabled:bg-background-primary-disabled disabled:text-text-tertiary disabled:shadow-none",
    props.size === "small" ? "h-8 px-1.5" : "h-9 px-2",
  ),
);

const cellClass = computed(() =>
  cx(
    "relative flex size-8 items-center justify-center rounded-lg text-body-medium text-text-primary outline-none transition-colors",
    "hover:bg-background-secondary-hover",
    "data-[disabled]:cursor-not-allowed data-[disabled]:text-text-tertiary",
    "data-[unavailable]:text-text-tertiary data-[unavailable]:line-through",
    "data-[selected]:bg-accent-500 data-[selected]:text-white data-[selected]:hover:bg-accent-500",
    "data-[focused]:ring-2 data-[focused]:ring-inset data-[focused]:ring-border-focus-ring",
    "data-[today]:after:absolute data-[today]:after:bottom-1 data-[today]:after:left-1/2 data-[today]:after:size-1 data-[today]:after:-translate-x-1/2 data-[today]:after:rounded-full data-[today]:after:bg-accent-500 data-[selected]:after:bg-white",
  ),
);
</script>

<template>
  <div v-bind="{ ...attrs, class: undefined }" :class="cx('flex w-full flex-col gap-1', attrs.class as string)">
    <label v-if="label" class="text-body-medium text-text-primary">{{ label }}</label>

    <PopoverRoot v-model:open="open">
      <PopoverTrigger as-child :disabled="disabled">
        <button type="button" :class="triggerClass">
          <QiIcon name="QiCalendar" cls="size-5 shrink-0 text-text-secondary" />
          <span
            :class="
              cx(
                'flex-1 whitespace-nowrap px-1 text-left',
                size === 'small' ? 'text-body-2-medium' : 'text-body-medium',
                display ? 'text-text-primary' : 'text-text-tertiary',
              )
            "
          >
            {{ display || placeholder }}
          </span>
        </button>
      </PopoverTrigger>

      <PopoverPortal>
        <PopoverContent
          :side-offset="4"
          align="end"
          :class="
            cx(
              'z-50 origin-top rounded-3xl bg-background-secondary-default shadow-dropdown outline-none',
              'transition duration-150 ease-out data-[state=closed]:opacity-0 motion-safe:data-[state=closed]:scale-95',
            )
          "
        >
          <CalendarRoot
            v-model="pending"
            v-model:placeholder="view"
            locale="zh-CN"
            weekday-format="short"
            :is-date-disabled="isDisabledDate"
            class="flex flex-col p-2"
          >
            <div class="w-[326px] shrink-0 rounded-2xl bg-background-primary-default p-[15px] shadow-xs">
              <div class="flex flex-col gap-5">
                <div class="flex items-center justify-between">
                  <CalendarPrev
                    class="flex size-4 cursor-pointer items-center justify-center rounded-[3px] text-text-secondary outline-none transition-colors duration-150 ease hover:bg-background-secondary-hover disabled:pointer-events-none disabled:opacity-40"
                  >
                    <QiIcon name="QiChevronLeft" cls="size-4" />
                  </CalendarPrev>
                  <CalendarHeading class="flex-1 text-center text-body-medium text-text-primary" />
                  <CalendarNext
                    class="flex size-4 cursor-pointer items-center justify-center rounded-[3px] text-text-secondary outline-none transition-colors duration-150 ease hover:bg-background-secondary-hover disabled:pointer-events-none disabled:opacity-40"
                  >
                    <QiIcon name="QiChevronRight" cls="size-4" />
                  </CalendarNext>
                </div>

                <!-- 7×32 + 6×12 = 296，正好等于白卡内宽；用 grid 而不是 table，
                     省得 border-spacing 的外缘间距把「六」「日」挤出卡片。 -->
                <div class="grid grid-cols-7 gap-3">
                  <div
                    v-for="day in WEEKDAYS"
                    :key="`w-${day}`"
                    class="flex h-6 w-8 items-center justify-center text-body-medium text-text-secondary"
                  >
                    {{ day }}
                  </div>

                  <template v-for="date in flatDays" :key="date.toString()">
                    <CalendarCell v-if="date.month === view.month && date.year === view.year" :date="date" class="justify-self-start">
                      <CalendarCellTrigger :day="date" :month="view" :class="cellClass">
                        {{ date.day }}
                      </CalendarCellTrigger>
                    </CalendarCell>
                    <div v-else class="size-8" />
                  </template>
                </div>
              </div>

              <div class="flex items-center justify-between pt-3 pr-4 pl-4">
                <span class="text-body-medium text-text-secondary tabular-nums">
                  {{ pending ? pending.toString().replaceAll("-", "/") : "未选择" }}
                </span>
                <div class="flex items-center gap-2.5">
                  <Button variant="secondary" @click="cancel">取消</Button>
                  <Button :disabled="!pending" @click="apply">应用</Button>
                </div>
              </div>
            </div>
          </CalendarRoot>
        </PopoverContent>
      </PopoverPortal>
    </PopoverRoot>

    <span v-if="hint" class="pt-px text-caption-1-medium text-text-secondary">{{ hint }}</span>
  </div>
</template>
