<script setup lang="ts">
import { computed, ref, useAttrs } from "vue";
defineOptions({ inheritAttrs: false });
const attrs = useAttrs();
import {
  ComboboxAnchor,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxPortal,
  ComboboxRoot,
  ComboboxTrigger,
  ComboboxViewport,
} from "reka-ui";
import QiIcon from "@/components/icon/QiIcon.vue";
import Spinner from "@/components/spinner/Spinner.vue";
import { cx } from "@/lib/cx";

/**
 * Combobox —— 边打字边筛的输入框：支持单选 / 多选标签、一键清空与远程异步搜索。
 *
 *   <Combobox v-model="owner" :items="people" clearable placeholder="搜索姓名" />
 *   <Combobox v-model="tags" :items="options" multiple clearable placeholder="选择多个标签" />
 *   <Combobox v-model="user" :items="remoteList" remote :loading="fetching" @search="onSearch" />
 */
type Item = { value: string; label: string; hint?: string };

const props = withDefaults(
  defineProps<{
    modelValue?: string | string[];
    items: Item[];
    label?: string;
    hint?: string;
    placeholder?: string;
    /** 没有匹配项时的一句提示。 */
    emptyText?: string;
    leadingIcon?: string;
    size?: "medium" | "small";
    disabled?: boolean;
    invalid?: boolean;
    required?: boolean;
    /** 打字时按 label 过滤；关掉就只能点选。 */
    filterable?: boolean;
    /** 多选模式：modelValue 为 string[]，选中项以紧凑标签芯片展示。 */
    multiple?: boolean;
    /** 允许一键清空已选值。 */
    clearable?: boolean;
    /** 远程搜索模式：禁用本地过滤，输入变化时触发 @search 事件。 */
    remote?: boolean;
    /** 远程检索加载态。 */
    loading?: boolean;
    /** 多选模式下最多展示的芯片数，超出折叠为 +N（默认单行显示 1 个，避免换行撑高）。 */
    maxTagCount?: number;
    /** 多选模式是否允许标签换行，默认 false（保持单行固定高度）。 */
    wrapTags?: boolean;
  }>(),
  {
    size: "medium",
    emptyText: "没有匹配项",
    disabled: false,
    invalid: false,
    required: false,
    filterable: true,
    multiple: false,
    clearable: false,
    remote: false,
    loading: false,
    wrapTags: false,
  },
);

const emit = defineEmits<{
  "update:modelValue": [string | string[]];
  search: [string];
  clear: [];
}>();

const searchTerm = ref("");

const value = computed({
  get: () => props.modelValue,
  set: (v: string | string[] | undefined) => {
    if (props.multiple) {
      emit("update:modelValue", Array.isArray(v) ? v : v ? [v] : []);
      searchTerm.value = "";
    } else {
      emit("update:modelValue", typeof v === "string" ? v : "");
    }
  },
});

const selectedList = computed<string[]>(() => {
  if (!props.multiple) return [];
  return Array.isArray(props.modelValue) ? props.modelValue : [];
});

const effectiveMaxTags = computed(() => {
  if (props.maxTagCount && props.maxTagCount > 0) return props.maxTagCount;
  return props.wrapTags ? selectedList.value.length : 1;
});

const visibleTags = computed(() => selectedList.value.slice(0, effectiveMaxTags.value));

const overflowCount = computed(() => Math.max(0, selectedList.value.length - visibleTags.value.length));
const overflowTitle = computed(() =>
  selectedList.value
    .slice(effectiveMaxTags.value)
    .map((v) => labelOf(v))
    .join("、"),
);

const hasValue = computed(() =>
  props.multiple ? selectedList.value.length > 0 : Boolean(props.modelValue && String(props.modelValue).length > 0),
);

function labelOf(val: string) {
  return props.items.find((item) => item.value === val)?.label ?? val;
}

function removeTag(val: string) {
  if (props.disabled) return;
  emit(
    "update:modelValue",
    selectedList.value.filter((item) => item !== val),
  );
}

function clearValue() {
  if (props.disabled) return;
  searchTerm.value = "";
  emit("update:modelValue", props.multiple ? [] : "");
  emit("clear");
}

function onSearchUpdate(q: string) {
  searchTerm.value = q;
  emit("search", q);
}

const shell = computed(() =>
  cx(
    "relative flex w-full items-center gap-1.5 rounded-2lg",
    "border border-border-button-default bg-background-primary-default shadow-xs text-foreground-icon-tertiary",
    "transition-[background-color,border-color,box-shadow,color] duration-200 ease",
    props.multiple && props.wrapTags
      ? "min-h-9 flex-wrap px-2 py-1"
      : props.size === "medium"
        ? "h-9 flex-nowrap px-2"
        : "h-8 flex-nowrap px-1.5",
    props.disabled
      ? "cursor-not-allowed bg-background-primary-disabled text-text-tertiary shadow-none"
      : "hover:border-border-button-hover hover:bg-background-primary-hover",
    props.invalid && "border-border-error-default bg-background-tertiary-error text-foreground-icon-error",
    !props.disabled && !props.invalid && "focus-within:ring-2 focus-within:ring-border-focus-ring",
  ),
);

const inputClass = computed(() =>
  cx(
    "min-w-[64px] flex-1 border-0 bg-transparent p-0 font-sans text-body-medium text-text-primary outline-none placeholder:text-text-tertiary",
    "disabled:cursor-not-allowed disabled:text-input-disabled-text",
    props.leadingIcon || (props.multiple && selectedList.value.length > 0) ? "pl-0" : "pl-1",
  ),
);
</script>

<template>
  <ComboboxRoot
    v-model="value"
    v-model:search-term="searchTerm"
    data-slot="combobox"
    v-bind="{ ...attrs, class: undefined }"
    :multiple="multiple"
    :disabled="disabled"
    :ignore-filter="remote || !filterable"
    :reset-search-term-on-blur="multiple"
    :class="cx('group flex w-full flex-col gap-1', attrs.class as string)"
    @update:search-term="onSearchUpdate"
  >
    <label v-if="label" class="text-body-medium text-text-primary">
      {{ label }}
      <span v-if="required" class="text-body-medium text-text-error-primary">*</span>
    </label>

    <ComboboxAnchor>
      <div :class="shell">
        <QiIcon v-if="leadingIcon" :name="leadingIcon" cls="size-4 shrink-0" />

        <!-- 多选已选标签芯片 -->
        <template v-if="multiple && selectedList.length > 0">
          <span
            v-for="val in visibleTags"
            :key="val"
            class="inline-flex max-w-[136px] shrink-0 items-center gap-1 rounded-md bg-background-secondary-default px-1.5 py-0.5 text-caption-1-medium text-text-primary"
          >
            <span class="truncate">{{ labelOf(val) }}</span>
            <button
              type="button"
              :aria-label="`移除 ${labelOf(val)}`"
              class="cursor-pointer text-text-tertiary hover:text-text-primary"
              @mousedown.prevent
              @click.stop="removeTag(val)"
            >
              <QiIcon name="QiCharMultiply" cls="size-3" />
            </button>
          </span>
          <span
            v-if="overflowCount > 0"
            :title="overflowTitle"
            class="inline-flex shrink-0 items-center rounded-md bg-background-secondary-default px-1.5 py-0.5 text-caption-1-medium text-text-secondary"
          >
            +{{ overflowCount }}
          </span>
        </template>

        <ComboboxInput
          :class="inputClass"
          :display-value="multiple ? undefined : (v: string) => items.find((item) => item.value === v)?.label ?? v"
          :placeholder="multiple && selectedList.length > 0 ? '' : placeholder"
          :aria-invalid="invalid || undefined"
        />

        <Spinner v-if="loading" size="xs" class="shrink-0" />

        <button
          v-if="clearable && hasValue && !disabled"
          type="button"
          aria-label="清空选择"
          class="flex shrink-0 cursor-pointer items-center justify-center rounded-md p-0.5 text-text-tertiary transition-colors hover:bg-background-secondary-hover hover:text-text-primary"
          @mousedown.prevent
          @click.stop="clearValue"
        >
          <QiIcon name="QiCharMultiply" cls="size-3.5" />
        </button>

        <ComboboxTrigger
          class="-m-1 flex shrink-0 cursor-pointer items-center justify-center rounded-md p-1 text-text-secondary outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          aria-label="展开列表"
        >
          <QiIcon name="QiChevronDown" cls="size-4 transition-transform duration-200 ease group-data-[state=open]:rotate-180" />
        </ComboboxTrigger>
      </div>
    </ComboboxAnchor>

    <ComboboxPortal>
      <ComboboxContent
        position="popper"
        :side-offset="4"
        class="z-50 max-h-[240px] w-[var(--reka-combobox-trigger-width)] max-w-[calc(100vw_-_32px)] overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default p-2 shadow-dropdown outline-none"
      >
        <ComboboxViewport class="flex max-h-[224px] flex-col gap-1 overflow-y-auto overscroll-contain outline-none">
          <div v-if="loading" class="flex items-center justify-center gap-2 py-4 text-caption-1-medium text-text-tertiary">
            <Spinner size="xs" />
            <span>正在检索…</span>
          </div>

          <template v-else>
            <ComboboxEmpty class="px-2 py-2 text-body-medium text-text-tertiary">{{ emptyText }}</ComboboxEmpty>

            <ComboboxItem
              v-for="item in items"
              :key="item.value"
              :value="item.value"
              class="flex w-full cursor-pointer items-center justify-between gap-2 rounded-2lg p-2 text-left text-body-medium text-text-primary outline-none transition-colors data-[highlighted]:bg-dropdown-item-hover-background data-[state=checked]:bg-dropdown-item-hover-background"
            >
              <span class="flex min-w-0 flex-1 items-center gap-2">
                <span class="truncate">{{ item.label }}</span>
                <span v-if="item.hint" class="shrink-0 text-caption-1-medium text-text-tertiary">{{ item.hint }}</span>
              </span>
              <ComboboxItemIndicator>
                <QiIcon name="QiCharCheck" cls="size-4 shrink-0 text-accent-500" />
              </ComboboxItemIndicator>
            </ComboboxItem>
          </template>
        </ComboboxViewport>
      </ComboboxContent>
    </ComboboxPortal>

    <span v-if="hint" :class="cx('pt-px text-caption-1-medium', invalid ? 'text-text-error-primary' : 'text-text-secondary')">
      {{ hint }}
    </span>
  </ComboboxRoot>
</template>
