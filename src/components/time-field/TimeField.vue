<script setup lang="ts">
import { computed, nextTick, ref, useAttrs, watch } from "vue";
defineOptions({ inheritAttrs: false });
const attrs = useAttrs();
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";

/**
 * TimeField —— 逐段输入的时刻：会议开始、营业时间、提醒。
 *
 *   <TimeField v-model="start" label="开始时间" />
 *   <TimeField v-model="alarm" hour-cycle="12" granularity="second" label="闹钟" />
 *
 * 值是 "HH:mm" 或 "HH:mm:ss"（24 小时制存储）。12 小时制只影响显示，
 * 多一段上下午。上下键改当前段，数字键覆盖，输满两位自动跳下一段。
 */
const props = withDefaults(
  defineProps<{
    modelValue?: string;
    label?: string;
    hint?: string;
    size?: "medium" | "small";
    /** 12 或 24。 */
    hourCycle?: 12 | 24;
    granularity?: "minute" | "second";
    /** 显示左侧时钟；false 隐藏。 */
    withIcon?: boolean;
    disabled?: boolean;
    invalid?: boolean;
  }>(),
  {
    modelValue: "",
    size: "medium",
    hourCycle: 24,
    granularity: "minute",
    withIcon: true,
    disabled: false,
    invalid: false,
  },
);

const emit = defineEmits<{ "update:modelValue": [string] }>();

type PartKey = "hour" | "minute" | "second" | "meridiem";

const order = computed<PartKey[]>(() => {
  const base: PartKey[] = ["hour", "minute"];
  if (props.granularity === "second") base.push("second");
  if (props.hourCycle === 12) base.push("meridiem");
  return base;
});

/** 编辑中的显示值：12 小时制下 hour 是 1–12，存储仍是 24 小时。 */
const parts = ref<Record<PartKey, string>>({ hour: "", minute: "", second: "", meridiem: "AM" });

function toDisplay(h24: number) {
  // 24 小时制按两位显示（09:30）；12 小时制只有一位时留一位（9:30 AM）。
  if (props.hourCycle === 12) return String(h24 % 12 === 0 ? 12 : h24 % 12);
  return String(h24).padStart(2, "0");
}

function fromDisplay(hour: string, meridiem: string) {
  const h = Number(hour);
  if (props.hourCycle === 12) {
    const base = h % 12;
    return meridiem === "PM" ? base + 12 : base;
  }
  return h;
}

function parse(value: string) {
  const m = /^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/.exec(value.trim());
  if (!m) return null;
  return { hour: Number(m[1]), minute: Number(m[2]), second: Number(m[3] ?? 0) };
}

function syncFromModel(value: string) {
  const parsed = parse(value);
  if (!parsed) {
    parts.value = { hour: "", minute: "", second: "", meridiem: "AM" };
    return;
  }
  const h24 = parsed.hour;
  parts.value = {
    hour: toDisplay(h24),
    minute: String(parsed.minute).padStart(2, "0"),
    second: String(parsed.second).padStart(2, "0"),
    meridiem: h24 >= 12 ? "PM" : "AM",
  };
}

watch(() => [props.modelValue, props.hourCycle], () => syncFromModel(props.modelValue), { immediate: true });

const segRefs = new Map<PartKey, HTMLInputElement>();
const setRef = (key: PartKey) => (el: unknown) => {
  if (el) segRefs.set(key, el as HTMLInputElement);
  else segRefs.delete(key);
};

const focusAt = async (key: PartKey) => {
  await nextTick();
  const el = segRefs.get(key);
  el?.focus();
  el?.select();
};

const nextKey = (key: PartKey) => {
  const list = order.value;
  const index = list.indexOf(key);
  return list[index + 1];
};

const prevKey = (key: PartKey) => {
  const list = order.value;
  const index = list.indexOf(key);
  return index > 0 ? list[index - 1] : undefined;
};

/** 段内允许的最大值：12 小时制的小时是 12，不是 11。 */
const maxOf = (key: PartKey) => (key === "hour" ? (props.hourCycle === 12 ? 12 : 23) : 59);

function commit() {
  const { hour, minute, second, meridiem } = parts.value;
  if (hour === "" || minute === "") {
    emit("update:modelValue", "");
    return;
  }
  const h = fromDisplay(hour, meridiem);
  const mm = String(Math.min(59, Number(minute))).padStart(2, "0");
  const ss = String(Math.min(59, Number(second || 0))).padStart(2, "0");
  emit("update:modelValue", props.granularity === "second" ? `${String(h).padStart(2, "0")}:${mm}:${ss}` : `${String(h).padStart(2, "0")}:${mm}`);
}

function onInput(key: PartKey, event: Event) {
  const el = event.target as HTMLInputElement;
  const digits = el.value.replace(/\D/g, "").slice(-2);

  if (key === "meridiem") return;

  if (digits === "") {
    parts.value[key] = "";
    el.value = "";
    return;
  }

  // 输满两位才判断越界：先让 "1" 停住，等第二位进来再决定 13 是不是 3。
  if (digits.length === 2) {
    const max = maxOf(key);
    const clamped = Math.min(max, Number(digits));
    parts.value[key] = String(clamped).padStart(2, "0");
    el.value = parts.value[key];
    commit();
    const next = nextKey(key);
    if (next) focusAt(next);
    return;
  }

  parts.value[key] = digits;
  el.value = digits;
  if (key === "hour" && props.hourCycle === 12 && Number(digits) > 1) {
    commit();
    const next = nextKey(key);
    if (next) focusAt(next);
  }
}

function onBlurSegment(key: PartKey) {
  if (key === "meridiem") return;
  const value = parts.value[key];
  if (value === "") return;
  // 只输了一位就离开：补零，别把 "9" 当成 90。
  parts.value[key] = value.padStart(2, "0");
  if (props.hourCycle === 12 && key === "hour" && Number(parts.value.hour) > 12) parts.value.hour = "12";
  commit();
}

function step(key: PartKey, delta: number) {
  if (key === "meridiem") {
    parts.value.meridiem = parts.value.meridiem === "AM" ? "PM" : "AM";
    commit();
    return;
  }
  const max = maxOf(key);
  const min = key === "hour" && props.hourCycle === 12 ? 1 : 0;
  const current = Number(parts.value[key] || min);
  let next = current + delta;
  if (next > max) next = min;
  if (next < min) next = max;
  parts.value[key] = String(next).padStart(2, "0");
  commit();
}

function onKeydown(key: PartKey, event: KeyboardEvent) {
  if (props.disabled) return;
  if (event.key === "ArrowUp") {
    event.preventDefault();
    step(key, 1);
  } else if (event.key === "ArrowDown") {
    event.preventDefault();
    step(key, -1);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    const next = key === "meridiem" ? undefined : nextKey(key);
    if (next) focusAt(next);
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    const prev = prevKey(key);
    if (prev) focusAt(prev);
  } else if (event.key === "Backspace" && parts.value[key] !== "") {
    event.preventDefault();
    parts.value[key] = "";
    const el = segRefs.get(key);
    if (el) el.value = "";
    commit();
  } else if ((event.key === "a" || event.key === "p") && key === "meridiem") {
    event.preventDefault();
    parts.value.meridiem = event.key === "a" ? "AM" : "PM";
    commit();
  }
}

const shell = computed(() =>
  cx(
    "relative flex w-full items-center rounded-2lg",
    "border border-border-button-default bg-background-primary-default shadow-xs text-foreground-icon-tertiary",
    "transition-[background-color,border-color,box-shadow,color] duration-200 ease",
    props.size === "medium" ? "h-9 px-2" : "h-8 px-1.5",
    props.disabled
      ? "cursor-not-allowed bg-background-primary-disabled text-text-tertiary shadow-none"
      : "hover:border-border-button-hover hover:bg-background-primary-hover",
    props.invalid && "border-border-error-default bg-background-tertiary-error text-foreground-icon-error",
    !props.disabled && !props.invalid && "focus-within:ring-2 focus-within:ring-border-focus-ring",
  ),
);

const segmentClass = computed(() =>
  cx(
    "min-w-0 rounded-md border-0 bg-transparent px-0.5 text-center font-sans text-body-regular tabular-nums text-text-primary caret-transparent outline-none",
    "transition-colors duration-100 ease-out",
    "placeholder:text-text-tertiary focus:bg-accent-500 focus:text-white",
    props.disabled && "cursor-not-allowed text-input-disabled-text",
  ),
);

const segWidth = computed(() => (props.hourCycle === 12 ? "w-[2.2ch]" : "w-[2.4ch]"));
</script>

<template>
  <div
    data-slot="time-field"
    v-bind="{ ...attrs, class: undefined }"
    :class="cx('group flex w-full flex-col gap-1', attrs.class as string)"
  >
    <label v-if="label" class="text-body-medium text-text-primary">{{ label }}</label>

    <div :class="shell">
      <QiIcon
        v-if="withIcon"
        name="QiClock"
        :class="cx('size-5 shrink-0', invalid ? 'text-foreground-icon-error' : 'text-foreground-icon-tertiary')"
      />
      <div :class="cx('flex items-center gap-0', size === 'small' ? 'ps-0.5' : 'ps-1')">
        <template v-for="(key, index) in order" :key="key">
          <span v-if="index > 0 && key !== 'meridiem'" class="text-body-regular text-text-tertiary" aria-hidden="true">:</span>

          <button
            v-if="key === 'meridiem'"
            type="button"
            :disabled="disabled"
            :class="cx(segmentClass, 'w-[3.2ch] cursor-pointer text-body-regular')"
            :aria-label="`上下午，当前 ${parts.meridiem === 'AM' ? '上午' : '下午'}`"
            @click="step('meridiem', 1)"
          >
            {{ parts.meridiem === "AM" ? "AM" : "PM" }}
          </button>

          <input
            v-else
            :ref="setRef(key)"
            :value="parts[key]"
            type="text"
            inputmode="numeric"
            maxlength="2"
            :disabled="disabled"
            :placeholder="key === 'hour' ? 'hh' : key === 'minute' ? 'mm' : 'ss'"
            :aria-label="key === 'hour' ? '小时' : key === 'minute' ? '分钟' : '秒'"
            :aria-invalid="invalid || undefined"
            :class="cx(segmentClass, segWidth)"
            @focus="($event.target as HTMLInputElement).select()"
            @input="onInput(key, $event)"
            @blur="onBlurSegment(key)"
            @keydown="onKeydown(key, $event)"
          />
        </template>
      </div>
    </div>

    <span v-if="hint" :class="cx('pt-px text-caption-1-medium', invalid ? 'text-text-error-primary' : 'text-text-secondary')">
      {{ hint }}
    </span>
  </div>
</template>
