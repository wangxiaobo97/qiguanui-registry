<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";

/**
 * 页内目录 —— 不维护第二份章节清单，直接读 DOM 里 `main section[id]`，
 * 也就是 DocSection 渲染出来的真实章节。加一节不用改两处，也不会出现
 * 「目录里有、页面上没有」。
 *
 * 高亮判定用 IntersectionObserver，把判定线压到视口上方 96px：标题滚过这条线
 * 就算当前章节，比监听 scroll 算 offsetTop 省，快速滚动时也不抖。
 *
 * 文档页都是 defineAsyncComponent 按需加载的：首次打开时 chunk 还没挂载完，
 * 单靠 watch + nextTick 会扫到空列表，所以同时挂一个 MutationObserver 监听
 * `<main>` 子树变化，异步页一挂载就自动补扫。
 */
const props = defineProps<{ page: string }>();

const headings = ref<{ id: string; text: string }[]>([]);
const active = ref("");
let observer: IntersectionObserver | null = null;
let mutation: MutationObserver | null = null;
let rafId: number | null = null;

function scheduleScan() {
  if (rafId !== null) return;
  rafId = window.requestAnimationFrame(() => {
    rafId = null;
    void scan();
  });
}

async function scan() {
  await nextTick();
  observer?.disconnect();

  const nodes = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"));
  const next = nodes.map((node) => ({
    id: node.id,
    text: node.querySelector("h2")?.textContent ?? node.id,
  }));

  if (
    next.length === headings.value.length &&
    next.every((item, i) => item.id === headings.value[i]?.id && item.text === headings.value[i]?.text)
  ) {
    if (!nodes.length) return;
  } else {
    headings.value = next;
    active.value = next[0]?.id ?? "";
  }

  if (!nodes.length) return;

  observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]) active.value = (visible[0].target as HTMLElement).id;
    },
    { rootMargin: "-96px 0px -65% 0px", threshold: 0 },
  );
  nodes.forEach((node) => observer?.observe(node));
}

onMounted(() => {
  const main = document.querySelector("main");
  if (main) {
    mutation = new MutationObserver(() => {
      scheduleScan();
    });
    mutation.observe(main, { childList: true, subtree: true });
  }
  void scan();
});

watch(() => props.page, scheduleScan);
onBeforeUnmount(() => {
  if (rafId !== null) window.cancelAnimationFrame(rafId);
  observer?.disconnect();
  mutation?.disconnect();
});

function jump(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  active.value = id;
}
</script>

<template>
  <nav v-if="headings.length >= 2" aria-label="本页目录" class="flex flex-col gap-3">
    <div class="flex items-center gap-2 text-caption-1-semibold tracking-wide text-text-tertiary uppercase">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <path d="M1.5 3.5h11M1.5 7h7M1.5 10.5h9" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
      </svg>
      在此页面上
    </div>

    <ul class="flex flex-col border-s border-separator-border">
      <li v-for="heading in headings" :key="heading.id">
        <a
          :href="`#${heading.id}`"
          :aria-current="heading.id === active ? 'location' : undefined"
          :class="[
            '-ms-px block cursor-pointer border-s-2 py-1.5 ps-3 text-[13px] transition-colors duration-150',
            heading.id === active
              ? 'border-foreground-full font-medium text-text-primary'
              : 'border-transparent text-text-tertiary hover:text-text-secondary',
          ]"
          @click.prevent="jump(heading.id)"
        >
          {{ heading.text }}
        </a>
      </li>
    </ul>
  </nav>
</template>
