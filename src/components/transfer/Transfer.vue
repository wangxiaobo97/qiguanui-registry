<script setup lang="ts">
import { computed, ref } from "vue";
import Checkbox from "@/components/checkbox/Checkbox.vue";
import SearchField from "@/components/search-field/SearchField.vue";
import Button from "@/components/button/Button.vue";
import { cx } from "@/lib/cx";

/**
 * Transfer —— 双栏穿梭框：角色权限分配、字典项批量授权、字段勾选。
 *
 *   <Transfer v-model="selectedKeys" :items="allItems" :titles="['待分配', '已分配']" searchable />
 */
export interface TransferItem {
  key: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

const props = withDefaults(
  defineProps<{
    modelValue: string[];
    items: TransferItem[];
    titles?: [string, string];
    searchable?: boolean;
  }>(),
  {
    titles: () => ["备选项", "已选项"],
    searchable: true,
  },
);

const emit = defineEmits<{
  "update:modelValue": [string[]];
  change: [string[]];
}>();

const leftQuery = ref("");
const rightQuery = ref("");
const leftChecked = ref<string[]>([]);
const rightChecked = ref<string[]>([]);

const targetSet = computed(() => new Set(props.modelValue));
const leftItems = computed(() => props.items.filter((i) => !targetSet.value.has(i.key)));
const rightItems = computed(() => props.items.filter((i) => targetSet.value.has(i.key)));

const filteredLeft = computed(() => {
  const q = leftQuery.value.trim().toLowerCase();
  return q ? leftItems.value.filter((i) => `${i.label} ${i.description ?? ""}`.toLowerCase().includes(q)) : leftItems.value;
});

const filteredRight = computed(() => {
  const q = rightQuery.value.trim().toLowerCase();
  return q ? rightItems.value.filter((i) => `${i.label} ${i.description ?? ""}`.toLowerCase().includes(q)) : rightItems.value;
});

function toggleCheck(side: "left" | "right", key: string, checked: boolean) {
  const list = side === "left" ? leftChecked : rightChecked;
  list.value = checked ? [...new Set([...list.value, key])] : list.value.filter((k) => k !== key);
}

function toggleAll(side: "left" | "right", pool: TransferItem[], checked: boolean) {
  const list = side === "left" ? leftChecked : rightChecked;
  const enabledKeys = pool.filter((i) => !i.disabled).map((i) => i.key);
  list.value = checked ? [...new Set([...list.value, ...enabledKeys])] : list.value.filter((k) => !enabledKeys.includes(k));
}

function moveToRight() {
  if (!leftChecked.value.length) return;
  const next = [...new Set([...props.modelValue, ...leftChecked.value])];
  leftChecked.value = [];
  emit("update:modelValue", next);
  emit("change", next);
}

function moveToLeft() {
  if (!rightChecked.value.length) return;
  const removeSet = new Set(rightChecked.value);
  const next = props.modelValue.filter((k) => !removeSet.has(k));
  rightChecked.value = [];
  emit("update:modelValue", next);
  emit("change", next);
}
</script>

<template>
  <div data-slot="transfer" class="grid grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
    <!-- 左栏 -->
    <section class="flex h-72 flex-col overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default">
      <header class="flex items-center justify-between gap-2 border-b border-separator-border px-3 py-2.5">
        <Checkbox
          :model-value="filteredLeft.length > 0 && filteredLeft.every((i) => i.disabled || leftChecked.includes(i.key))"
          @update:model-value="toggleAll('left', filteredLeft, Boolean($event))"
        >
          <span class="text-body-2-medium text-text-primary">{{ titles[0] }}</span>
        </Checkbox>
        <span class="text-caption-1-regular tabular-nums text-text-tertiary">
          {{ leftChecked.length }}/{{ leftItems.length }}
        </span>
      </header>

      <div v-if="searchable" class="border-b border-separator-border p-2">
        <SearchField v-model="leftQuery" size="small" placeholder="筛选备选项…" />
      </div>

      <ul class="min-h-0 flex-1 overflow-y-auto p-1.5">
        <li
          v-for="item in filteredLeft"
          :key="item.key"
          :class="cx('rounded-xl px-2 py-1.5 transition-colors hover:bg-background-secondary-default', item.disabled && 'opacity-50')"
        >
          <Checkbox
            :model-value="leftChecked.includes(item.key)"
            :disabled="item.disabled"
            @update:model-value="toggleCheck('left', item.key, Boolean($event))"
          >
            <span class="flex min-w-0 flex-col">
              <span class="truncate text-body-2-regular text-text-primary">{{ item.label }}</span>
              <span v-if="item.description" class="truncate text-caption-1-regular text-text-tertiary">{{ item.description }}</span>
            </span>
          </Checkbox>
        </li>
        <li v-if="filteredLeft.length === 0" class="py-8 text-center text-caption-1-regular text-text-tertiary">
          暂无可选项
        </li>
      </ul>
    </section>

    <!-- 中间穿梭操作钮 -->
    <div class="flex flex-row justify-center gap-2 sm:flex-col">
      <Button
        variant="secondary"
        size="small"
        icon-only
        leading-icon="QiChevronRight"
        aria-label="移入已选项"
        :disabled="leftChecked.length === 0"
        @click="moveToRight"
      />
      <Button
        variant="secondary"
        size="small"
        icon-only
        leading-icon="QiChevronLeft"
        aria-label="移回备选项"
        :disabled="rightChecked.length === 0"
        @click="moveToLeft"
      />
    </div>

    <!-- 右栏 -->
    <section class="flex h-72 flex-col overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default">
      <header class="flex items-center justify-between gap-2 border-b border-separator-border px-3 py-2.5">
        <Checkbox
          :model-value="filteredRight.length > 0 && filteredRight.every((i) => i.disabled || rightChecked.includes(i.key))"
          @update:model-value="toggleAll('right', filteredRight, Boolean($event))"
        >
          <span class="text-body-2-medium text-text-primary">{{ titles[1] }}</span>
        </Checkbox>
        <span class="text-caption-1-regular tabular-nums text-text-tertiary">
          {{ rightChecked.length }}/{{ rightItems.length }}
        </span>
      </header>

      <div v-if="searchable" class="border-b border-separator-border p-2">
        <SearchField v-model="rightQuery" size="small" placeholder="筛选已选项…" />
      </div>

      <ul class="min-h-0 flex-1 overflow-y-auto p-1.5">
        <li
          v-for="item in filteredRight"
          :key="item.key"
          :class="cx('rounded-xl px-2 py-1.5 transition-colors hover:bg-background-secondary-default', item.disabled && 'opacity-50')"
        >
          <Checkbox
            :model-value="rightChecked.includes(item.key)"
            :disabled="item.disabled"
            @update:model-value="toggleCheck('right', item.key, Boolean($event))"
          >
            <span class="flex min-w-0 flex-col">
              <span class="truncate text-body-2-regular text-text-primary">{{ item.label }}</span>
              <span v-if="item.description" class="truncate text-caption-1-regular text-text-tertiary">{{ item.description }}</span>
            </span>
          </Checkbox>
        </li>
        <li v-if="filteredRight.length === 0" class="py-8 text-center text-caption-1-regular text-text-tertiary">
          暂无已选项
        </li>
      </ul>
    </section>
  </div>
</template>
