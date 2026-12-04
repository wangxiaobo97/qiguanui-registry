<script setup lang="ts">
import { computed, ref } from "vue";
import Button from "@/components/button/Button.vue";
import Chip from "@/components/chip/Chip.vue";
import Input from "@/components/input/Input.vue";
import { cx } from "@/lib/cx";
import type { NotificationItem } from "./types";

/**
 * 通知中心的左栏：搜索 + 全部/未读 + 列表。
 *
 * 已读状态是**受控**的：组件只发 `read`，改不改由使用方决定。原因很实际 ——
 * 已读要落库、要同步到铃铛的角标，组件内部改一份本地状态，和服务端那份就是
 * 两个真相，刷新后未读数会跳回去。
 *
 * 列表不整行变灰表示已读：灰底会让时间戳读不清，而时间恰恰是通知里最需要
 * 扫的信息。只用左侧圆点和标题字重区分。
 */
const props = withDefaults(
  defineProps<{
    items: NotificationItem[];
    /** 当前打开的条目 id，配合 `v-model`。 */
    modelValue?: string;
    searchPlaceholder?: string;
    /** 列表最大高度，超出滚动。 */
    maxHeight?: string;
    /** 是否显示「全部已读」按钮。 */
    markAll?: boolean;
  }>(),
  { modelValue: "", searchPlaceholder: "搜索通知", maxHeight: "560px", markAll: true },
);

const emit = defineEmits<{
  "update:modelValue": [string];
  /** 点开某条：使用方据此标已读。 */
  read: [string];
  "mark-all": [];
}>();

const keyword = ref("");
const tab = ref<"all" | "unread">("all");

const unreadCount = computed(() => props.items.filter((item) => item.unread).length);

const list = computed(() => {
  const kw = keyword.value.trim();
  return props.items.filter((item) => {
    const hitTab = tab.value === "all" || item.unread;
    const hitKw = !kw || item.title.includes(kw) || (item.body ?? "").includes(kw);
    return hitTab && hitKw;
  });
});

function open(item: NotificationItem) {
  emit("update:modelValue", item.id);
  if (item.unread) emit("read", item.id);
}
</script>

<template>
  <section class="flex flex-col overflow-hidden rounded-2xl border border-border-card bg-background-primary-default">
    <div class="flex flex-col gap-3 border-b border-separator-border p-3">
      <Input v-model="keyword" :placeholder="searchPlaceholder" leading-icon="QiSearch" size="small" />

      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-1">
          <button
            v-for="option in [
              { value: 'all', label: '全部' },
              { value: 'unread', label: '未读' },
            ]"
            :key="option.value"
            type="button"
            :aria-pressed="tab === option.value"
            :class="
              cx(
                'h-7 cursor-pointer rounded-lg px-2.5 text-caption-1-medium transition-colors',
                tab === option.value
                  ? 'bg-background-secondary-default text-text-primary'
                  : 'text-text-tertiary hover:text-text-primary',
              )
            "
            @click="tab = option.value as 'all' | 'unread'"
          >
            {{ option.label }}<template v-if="option.value === 'unread' && unreadCount"> {{ unreadCount }}</template>
          </button>
        </div>

        <div class="flex items-center gap-2">
          <Button v-if="markAll && unreadCount > 0" size="xs" variant="secondary" @click="emit('mark-all')">
            全部已读
          </Button>
          <span class="text-caption-1-regular text-text-tertiary">{{ list.length }} 条</span>
        </div>
      </div>
    </div>

    <ul class="flex min-h-0 flex-1 flex-col overflow-y-auto" :style="{ maxHeight }">
      <li v-for="item in list" :key="item.id">
        <button
          type="button"
          :aria-current="item.id === modelValue ? 'true' : undefined"
          :class="
            cx(
              'flex w-full cursor-pointer gap-2.5 border-b border-separator-border px-3 py-3 text-left transition-colors last:border-b-0',
              item.id === modelValue ? 'bg-background-secondary-default' : 'hover:bg-background-tertiary-default',
            )
          "
          @click="open(item)"
        >
          <span class="mt-1.5 flex w-2 shrink-0 justify-center">
            <span v-if="item.unread" class="size-2 rounded-full bg-accent-500" />
          </span>
          <span class="flex min-w-0 flex-1 flex-col gap-1">
            <span class="flex items-start justify-between gap-2">
              <span
                :class="
                  cx(
                    'min-w-0 flex-1 truncate text-body-2-regular',
                    item.unread ? 'font-medium text-text-primary' : 'text-text-secondary',
                  )
                "
              >
                {{ item.title }}
              </span>
              <span class="shrink-0 text-caption-1-regular text-text-tertiary">{{ item.time }}</span>
            </span>
            <span v-if="item.body" class="line-clamp-2 text-caption-1-regular text-text-tertiary">{{ item.body }}</span>
            <span v-if="item.tag" class="flex items-center gap-1.5">
              <Chip :color="item.tagColor ?? 'neutral'" variant="caption">{{ item.tag }}</Chip>
            </span>
          </span>
        </button>
      </li>

      <li v-if="list.length === 0" class="px-4 py-10 text-center">
        <span class="text-body-2-regular text-text-tertiary">
          {{ tab === "unread" ? "没有未读通知" : "没有匹配的通知" }}
        </span>
      </li>
    </ul>
  </section>
</template>
