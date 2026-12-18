<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from "reka-ui";
import QiIcon from "@/components/icon/QiIcon.vue";
import Kbd from "@/components/kbd/Kbd.vue";
import { cx } from "@/lib/cx";

/**
 * CommandPalette —— 可搜索的动作清单，⌘K / Ctrl+K 唤出：跳页、执行命令、找记录。
 *
 *   const groups = [{ title: "导航", items: [{ id: "home", label: "工作台", icon: "QiArchive" }] }];
 *   <CommandPalette v-model:open="open" :groups="groups" @select="run" />
 *
 * 面板距顶部 12vh，黑色 20% 遮罩，进出场 200ms：淡入、上浮 10px、从 4px 模糊转清。
 * 焦点始终留在搜索框，方向键移动的是列表里的高亮行。
 */
type Item = {
  id: string;
  label: string;
  icon?: string;
  /** 行尾的浅色说明，比如分组名或路径。 */
  description?: string;
  /** 行尾的快捷键提示，比如 ⌘N。 */
  shortcut?: string;
  disabled?: boolean;
};
type Group = { title?: string; items: Item[] };

const props = withDefaults(
  defineProps<{
    open?: boolean;
    groups: Group[];
    /** 打开与关闭的快捷键字母；false 关闭该功能。 */
    shortcut?: string | false;
    label?: string;
    placeholder?: string;
    emptyText?: string;
  }>(),
  {
    open: false,
    shortcut: "k",
    label: "命令面板",
    placeholder: "输入命令或搜索…",
    emptyText: "没有匹配项",
  },
);

const emit = defineEmits<{ "update:open": [boolean]; select: [string] }>();

const isOpen = computed({
  get: () => props.open,
  set: (v: boolean) => emit("update:open", v),
});

const query = ref("");
const activeIndex = ref(0);
const inputEl = ref<HTMLInputElement | null>(null);
const listEl = ref<HTMLElement | null>(null);

const normalize = (text: string) => text.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

const filteredGroups = computed<Group[]>(() => {
  const q = normalize(query.value.trim());
  if (!q) return props.groups;
  return props.groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => normalize(`${item.label} ${item.description ?? ""}`).includes(q)),
    }))
    .filter((group) => group.items.length > 0);
});

const flatItems = computed(() => filteredGroups.value.flatMap((group) => group.items));

watch(query, () => (activeIndex.value = 0));

watch(isOpen, async (open) => {
  if (!open) return;
  // 每次打开都从空查询、列表顶部开始。
  query.value = "";
  activeIndex.value = 0;
  await nextTick();
  inputEl.value?.focus();
});

function run(item: Item) {
  if (item.disabled) return;
  isOpen.value = false;
  emit("select", item.id);
}

function move(delta: number) {
  const total = flatItems.value.length;
  if (total === 0) return;
  activeIndex.value = (activeIndex.value + delta + total) % total;
  const el = listEl.value?.querySelector<HTMLElement>(`[data-index="${activeIndex.value}"]`);
  el?.scrollIntoView({ block: "nearest" });
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === "ArrowDown") {
    event.preventDefault();
    move(1);
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    move(-1);
  } else if (event.key === "Enter") {
    event.preventDefault();
    const item = flatItems.value[activeIndex.value];
    if (item) run(item);
  } else if (event.key === "Escape") {
    // 有查询时先清空，再按一次才关 —— 与 React 版一致。
    if (query.value) {
      event.preventDefault();
      query.value = "";
    }
  }
}

/** 稳定索引：把分组拍平后的位置写进 data-index，键盘与鼠标共用一套。 */
function indexOf(item: Item) {
  return flatItems.value.findIndex((entry) => entry.id === item.id);
}

function onGlobalKeydown(event: KeyboardEvent) {
  if (props.shortcut === false) return;
  if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== props.shortcut.toLowerCase()) return;
  event.preventDefault();
  isOpen.value = !isOpen.value;
}

onMounted(() => window.addEventListener("keydown", onGlobalKeydown));
onBeforeUnmount(() => window.removeEventListener("keydown", onGlobalKeydown));
</script>

<template>
  <DialogRoot v-model:open="isOpen">
    <DialogPortal>
      <DialogOverlay
        class="fixed inset-0 z-[100] bg-black/20 transition-opacity duration-150 ease-out data-[state=closed]:opacity-0"
        @click="isOpen = false"
      />

      <DialogContent
        class="pointer-events-none fixed inset-0 z-[101] flex items-start justify-center bg-transparent px-4 pt-[12vh] outline-none"
        @keydown="onKeydown"
        @click.self="isOpen = false"
      >
        <div
          class="pointer-events-auto flex max-h-[min(560px,76vh)] w-full max-w-[560px] flex-col overflow-clip rounded-3xl border border-border-button-default bg-background-primary-default shadow-sidebar outline-none transition-[opacity,translate,scale,filter] duration-200 ease-out data-[state=closed]:opacity-0 motion-safe:data-[state=closed]:translate-y-2.5 motion-safe:data-[state=closed]:scale-[0.98]"
        >
          <DialogTitle class="sr-only">{{ label }}</DialogTitle>

          <div class="flex shrink-0 items-center gap-2 border-b border-separator-border p-3">
            <QiIcon name="QiSearch" cls="size-5 shrink-0 text-foreground-icon-secondary" />
            <input
              ref="inputEl"
              v-model="query"
              type="text"
              :placeholder="placeholder"
              :aria-label="label"
              class="min-w-0 flex-1 border-0 bg-transparent p-0 font-sans text-body-medium text-text-primary outline-none placeholder:text-text-tertiary"
            />
            <button
              type="button"
              aria-label="关闭搜索"
              class="cursor-pointer rounded-lg px-2 py-0.5 text-caption-1-medium text-text-tertiary transition-colors hover:bg-background-secondary-default hover:text-text-primary"
              @click="isOpen = false"
            >
              ESC
            </button>
          </div>

          <div ref="listEl" class="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto overscroll-contain p-2 [scrollbar-width:thin]">
            <div
              v-if="flatItems.length === 0"
              class="flex min-h-32 flex-col items-center justify-center gap-1 px-4 text-center text-body-medium text-text-tertiary"
            >
              {{ emptyText }}
            </div>

            <template v-for="(group, gi) in filteredGroups" :key="group.title ?? gi">
              <p v-if="group.title" :class="cx('px-3 pt-1 pb-1 text-body-2-medium text-text-tertiary', gi > 0 && 'pt-3')">
                {{ group.title }}
              </p>

              <button
                v-for="item in group.items"
                :key="item.id"
                type="button"
                :data-index="indexOf(item)"
                :disabled="item.disabled"
                :class="
                  cx(
                    'flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-start outline-none transition-colors duration-100 ease-out',
                    indexOf(item) === activeIndex && 'bg-background-secondary-default',
                    'disabled:cursor-not-allowed disabled:opacity-50',
                  )
                "
                @mouseenter="activeIndex = indexOf(item)"
                @click="run(item)"
              >
                <span class="flex min-w-0 flex-1 items-center gap-2">
                  <QiIcon v-if="item.icon" :name="item.icon" cls="size-4 shrink-0 text-foreground-icon-secondary" />
                  <span class="min-w-0 truncate text-body-medium text-text-primary">{{ item.label }}</span>
                </span>
                <span v-if="item.description" class="shrink-0 text-body-regular text-text-tertiary">{{ item.description }}</span>
                <Kbd v-if="item.shortcut">{{ item.shortcut }}</Kbd>
              </button>
            </template>
          </div>

          <div class="flex shrink-0 items-center justify-between border-t border-separator-border px-3 py-2 text-body-regular text-text-tertiary">
            <span>↑ ↓ 导航</span>
            <span class="flex items-center gap-1.5">选择 <Kbd aria-label="回车">↵</Kbd></span>
          </div>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
