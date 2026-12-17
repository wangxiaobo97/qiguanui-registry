<script setup lang="ts">
import { computed } from "vue";
import SearchField from "@/components/search-field/SearchField.vue";
import IconButton from "@/components/button/IconButton.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import type { Conversation } from "./data";

const props = defineProps<{
  conversations: Conversation[];
  activeId: string;
  query: string;
}>();

const emit = defineEmits<{
  "update:query": [value: string];
  select: [id: string];
  create: [];
  delete: [id: string];
}>();

const filtered = computed(() => {
  const q = props.query.trim().toLowerCase();
  if (!q) return props.conversations;
  return props.conversations.filter((c) => c.title.toLowerCase().includes(q));
});

const grouped = computed(() => {
  const groups: { label: "今天" | "近 7 天"; items: Conversation[] }[] = [
    { label: "今天", items: filtered.value.filter((c) => c.group === "今天") },
    { label: "近 7 天", items: filtered.value.filter((c) => c.group === "近 7 天") },
  ];
  return groups.filter((g) => g.items.length > 0);
});
</script>

<template>
  <aside
    class="flex h-full min-h-0 flex-col overflow-hidden rounded-3xl border border-separator-border bg-background-primary-default shadow-xs"
  >
    <div class="flex items-center justify-between gap-2 px-4 pb-2 pt-4">
      <div class="flex items-center gap-2">
        <span
          class="flex size-7 items-center justify-center rounded-xl bg-accent-50 text-accent-600 dark:bg-accent-950/60 dark:text-accent-400"
        >
          <QiIcon name="QiSearch" cls="size-3.5" />
        </span>
        <span class="text-body-medium text-text-primary">会话</span>
      </div>
      <button
        type="button"
        class="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-background-secondary-default px-3 text-caption-1-medium text-text-primary transition-colors hover:bg-background-secondary-hover"
        @click="emit('create')"
      >
        <QiIcon name="QiPlus" cls="size-3.5" />
        <span>新对话</span>
      </button>
    </div>

    <div class="px-3.5 py-2">
      <SearchField
        :model-value="query"
        placeholder="搜索历史会话…"
        size="small"
        @update:model-value="emit('update:query', $event)"
      />
    </div>

    <div class="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3 pb-4 pt-1">
      <template v-if="grouped.length > 0">
        <div v-for="group in grouped" :key="group.label" class="flex flex-col gap-1">
          <span class="px-2.5 pb-0.5 text-caption-1-medium text-text-tertiary">{{ group.label }}</span>
          <div
            v-for="conv in group.items"
            :key="conv.id"
            :class="
              cx(
                'group flex items-center gap-1.5 rounded-2xl px-2.5 py-2 transition-colors',
                conv.id === activeId
                  ? 'bg-background-secondary-default text-text-primary'
                  : 'text-text-secondary hover:bg-background-muted hover:text-text-primary',
              )
            "
          >
            <button
              type="button"
              class="flex min-w-0 flex-1 cursor-pointer flex-col gap-0.5 text-left"
              @click="emit('select', conv.id)"
            >
              <span
                :class="
                  cx(
                    'truncate text-body-2-regular',
                    conv.id === activeId ? 'font-medium text-text-primary' : 'text-text-primary',
                  )
                "
              >
                {{ conv.title }}
              </span>
              <span class="text-caption-1-regular text-text-tertiary">
                {{ conv.messages.length }} 条 · {{ conv.updatedAt }}
              </span>
            </button>
            <IconButton
              icon="QiDeleteTrash"
              size="small"
              label="删除会话"
              class="opacity-0 transition-opacity group-hover:opacity-100"
              @click="emit('delete', conv.id)"
            />
          </div>
        </div>
      </template>

      <p v-else class="my-auto py-8 text-center text-caption-1-regular text-text-tertiary">
        没有匹配的历史会话
      </p>
    </div>
  </aside>
</template>
