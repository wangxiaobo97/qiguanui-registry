<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import Kbd from "@/components/kbd/Kbd.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import { NAV_GROUPS, type NavItem } from "./data";
import { preloadPage } from "./page-loaders";

/**
 * 侧栏导航 —— 结构照参考站：分组头（右侧 chevron）+ 带 L 形引导线的条目。
 *
 * 三条来自实测的细节：
 *   1. 分组头可折叠，状态存 localStorage，切页面不重置；
 *   2. 当前页所在分组即使被收起也强制展开，否则用户找不到自己在哪；
 *   3. 竖线贯穿整组，最后一项只画到中点 —— 收尾才不拖尾。
 *
 * 紧凑态（`compact`）只留图标：搜索框藏起来、分组标题换成一条分隔线、条目居中并用
 * `title` 兜住名字。**当前文档站不启用**（260 宽的条目名本身就是索引，收成 72 的图标栏
 * 要逐个 hover 才认得出来），能力留给需要窄栏的场景，默认关。
 */
const props = defineProps<{ current: string; compact?: boolean }>();

const emit = defineEmits<{ expand: []; navigate: [name: string] }>();

const STORAGE_KEY = "qiguanui-vue:docs:collapsed";
const collapsed = ref<Set<string>>(new Set());
const query = ref("");
const inputRef = ref<HTMLInputElement | null>(null);

onMounted(() => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) collapsed.value = new Set(JSON.parse(raw) as string[]);
  } catch {
    /* 隐私模式下 localStorage 会抛异常，保持默认全展开即可 */
  }
  window.addEventListener("keydown", onKey);
});

onBeforeUnmount(() => window.removeEventListener("keydown", onKey));

/** ⌘K / Ctrl+K 聚焦搜索框；紧凑态先展开侧栏，否则焦点落到一个看不见的输入框上。 */
async function onKey(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    if (props.compact) {
      emit("expand");
      await nextTick();
    }
    inputRef.value?.focus();
    inputRef.value?.select();
  }
}

function toggle(group: string) {
  const next = new Set(collapsed.value);
  if (next.has(group)) next.delete(group);
  else next.add(group);
  collapsed.value = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
  } catch {
    /* 存不了不影响当前交互 */
  }
}

const groups = computed(() => {
  const keyword = query.value.trim().toLowerCase();
  return NAV_GROUPS.map((group) => ({
    ...group,
    items: keyword
      ? group.items.filter((item) => item.title.toLowerCase().includes(keyword))
      : group.items,
  })).filter((group) => group.items.length > 0);
});

function isOpen(group: string, items: NavItem[]) {
  if (props.compact) return true; // 紧凑态没有分组标题可点，所有分组都要摊开
  if (query.value.trim()) return true; // 搜索时强制展开，否则命中项藏在收起的组里
  if (items.some((item) => item.name === props.current)) return true;
  return !collapsed.value.has(group);
}

/**
 * 左键单击交给站内切页（不整页重载）；中键/⌘/Ctrl/Shift 仍走浏览器，
 * 保留「在新标签打开」的习惯。
 */
function onNav(event: MouseEvent, item: NavItem) {
  if (!item.name) return;
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  emit("navigate", item.name);
}

function preloadItem(item: NavItem) {
  if (item.name) preloadPage(item.name);
}
</script>

<template>
  <div :class="cx('flex min-h-0 flex-1 flex-col', compact ? 'gap-0' : 'gap-3')">
    <!-- 搜索框：圆角胶囊、灰底，右侧 ⌘K 提示。紧凑态隐藏，⌘K 仍可唤回 -->
    <div v-if="!compact" class="flex w-full shrink-0 items-center gap-2 rounded-full bg-background-tertiary-default px-3 py-1.5">
      <QiIcon name="QiSearch" cls="size-4 shrink-0 text-text-tertiary" />
      <input
        ref="inputRef"
        v-model="query"
        placeholder="快速搜索"
        aria-label="搜索组件"
        class="min-w-0 flex-1 bg-transparent text-body-medium text-text-primary outline-none placeholder:text-text-tertiary"
        @keydown.esc="query = ''"
      />
      <Kbd v-if="!query" class="shrink-0">⌘K</Kbd>
      <button
        v-else
        type="button"
        class="shrink-0 cursor-pointer rounded-md px-1.5 py-0.5 text-[11px] text-text-tertiary transition-colors hover:bg-background-secondary-default hover:text-text-secondary"
        @click="query = ''"
      >
        清除
      </button>
    </div>

    <nav
      :class="
        cx(
          '-mr-1 flex min-h-0 flex-1 flex-col overflow-y-auto pe-1 [scrollbar-width:thin]',
          compact ? 'gap-0.5' : 'gap-1',
        )
      "
      aria-label="文档目录"
    >
      <p v-if="!groups.length" class="px-2.5 py-3 text-body-regular text-text-tertiary">没有匹配项</p>

      <div
        v-for="(group, groupIndex) in groups"
        :key="group.group"
        :class="
          cx(
            'flex flex-col',
            compact && groupIndex > 0 && 'mt-1.5 border-t border-border-button-default pt-1.5',
          )
        "
      >
        <button
          v-if="!compact"
          type="button"
          :aria-expanded="isOpen(group.group, group.items)"
          class="flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 pt-2 pb-1 text-caption-1-semibold tracking-wide text-text-tertiary uppercase transition-colors duration-150 ease outline-none hover:bg-background-secondary-hover hover:text-text-secondary focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          @click="toggle(group.group)"
        >
          <span class="-translate-y-px">{{ group.group }}</span>
          <!-- 自绘 chevron：只需要一个展开指示，图标库里的短箭头缩到 12px 会像 ↕ -->
          <svg
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            :class="[
              '-translate-y-px size-3 shrink-0 transition-transform duration-300 ease-in-out',
              isOpen(group.group, group.items) ? '' : '-rotate-90',
            ]"
          >
            <path d="M3 4.5 6 7.5 9 4.5" />
          </svg>
        </button>

        <div
          :class="[
            'grid transition-[grid-template-rows,opacity] duration-300 ease-in-out',
            isOpen(group.group, group.items) ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
          ]"
        >
          <div class="overflow-hidden">
            <div class="relative flex flex-col gap-1">
              <a
                v-for="(item, index) in group.items"
                :key="item.href"
                :href="item.href"
                :aria-current="item.name === current ? 'page' : undefined"
                :title="compact ? item.title : undefined"
                @click="onNav($event, item)"
                @mouseenter="preloadItem(item)"
                @focus="preloadItem(item)"
                :class="[
                  'relative flex items-center rounded-xl transition-all duration-150 ease focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
                  compact ? 'h-10 justify-center' : 'h-10 gap-2.5 pe-3 ps-8',
                  item.name === current
                    ? 'bg-gradient-to-b from-[#2B82FF] to-[#1769FF] font-medium text-white ring-1 ring-[#1562EE] shadow-[inset_0_1px_0_rgba(255,255,255,0.32),inset_0_-1px_1px_rgba(0,0,0,0.14),0_2px_6px_-1px_rgba(23,105,255,0.35)]'
                    : 'text-text-secondary hover:bg-[#E8EBF0] hover:text-text-primary dark:hover:bg-white/10',
                ]"
              >
                <!-- L 形引导线：竖线贯穿整组，每项伸一小段横线指向图标。紧凑态没有缩进可引，省掉 -->
                <span
                  v-if="!compact"
                  aria-hidden="true"
                  :class="[
                    'pointer-events-none absolute inset-y-0 start-[12.5px] w-4',
                    item.name === current ? 'text-white/40' : 'text-foreground-icon-quaternary',
                  ]"
                >
                  <span
                    :class="[
                      'absolute start-0 w-px bg-current',
                      index === group.items.length - 1 ? 'top-0 h-1/2' : 'inset-y-0',
                    ]"
                  />
                  <span class="absolute start-0 top-1/2 h-px w-2 bg-current" />
                </span>

                <QiIcon
                  :name="item.icon"
                  :cls="
                    cx('size-[18px] shrink-0', item.name === current ? 'text-white' : 'text-foreground-icon-tertiary')
                  "
                />
                <template v-if="!compact">
                  <span class="truncate">{{ item.title }}</span>
                  <span
                    v-if="item.tag"
                    :class="[
                      'ms-auto shrink-0 rounded-md px-1.5 py-px text-[10px] leading-4 font-semibold tracking-wide uppercase',
                      item.name === current
                        ? 'bg-white/20 text-white'
                        : 'bg-accent-50 text-accent-600 dark:bg-accent-950 dark:text-accent-400',
                    ]"
                  >
                    {{ item.tag }}
                  </span>
                  <span
                    v-else-if="item.demo"
                    aria-hidden="true"
                    :class="['ms-auto size-1.5 shrink-0 rounded-full', item.name === current ? 'bg-white' : 'bg-accent-500']"
                  />
                </template>
                <!-- 紧凑态只剩图标，demo 角标退化成右上角一个小点，否则这条信息就丢了 -->
                <span
                  v-else-if="item.demo"
                  aria-hidden="true"
                  class="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-accent-500"
                />
              </a>
            </div>
          </div>
        </div>
      </div>
    </nav>
  </div>
</template>
