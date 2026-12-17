import { ref } from "vue";

/**
 * 极简客户端路由（基于 URLSearchParams + History API）：
 * 零依赖、不引入 vue-router，让模板页与文档页之间全部走无刷新切换，
 * 避免每次点菜单整页重载 HTML/CSS/JS。
 */
export const currentSearch = ref(typeof window !== "undefined" ? window.location.search : "");

const prefetchers = new Map<string, () => Promise<unknown>>();
const prefetched = new Set<string>();

if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    currentSearch.value = window.location.search;
  });
}

export function registerPrefetchers(map: Record<string, () => Promise<unknown>>) {
  for (const [key, loader] of Object.entries(map)) {
    prefetchers.set(key, loader);
  }
}

/** 鼠标悬停或聚焦导航项时预加载目标异步 chunk，让点击瞬间命中缓存。 */
export function prefetchTemplate(name: string) {
  if (prefetched.has(name)) return;
  const loader = prefetchers.get(name);
  if (!loader) return;
  prefetched.add(name);
  loader().catch(() => {
    prefetched.delete(name);
  });
}

export function navigate(href: string) {
  if (typeof window === "undefined") return;
  const url = new URL(href, window.location.href);
  if (url.origin !== window.location.origin) {
    window.location.href = href;
    return;
  }
  const nextSearch = url.search;
  if (nextSearch === currentSearch.value && url.pathname === window.location.pathname) return;
  window.history.pushState({}, "", url);
  currentSearch.value = nextSearch;
  window.scrollTo({ top: 0 });
}

/** 普通左键点击走 SPA 无刷新跳转；按住 ⌘/Ctrl/Shift 或中键保留浏览器原生新标签行为。 */
export function onSpaLinkClick(e: MouseEvent, href: string) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
    return;
  }
  e.preventDefault();
  navigate(href);
}
