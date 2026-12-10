<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref } from "vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { getApi } from "./api";
import { DOC_PAGE_KEY } from "./doc-context";

const props = defineProps<{
  code: string;
  installCommand: string;
}>();

const SITE_BASE = "https://wangxiaobo97.github.io/qiguanui-registry";

const docCtx = inject(DOC_PAGE_KEY, null);
const rootRef = ref<HTMLElement | null>(null);
const open = ref(false);
const copiedLabel = ref("");
let resetTimer: ReturnType<typeof setTimeout> | undefined;

const slug = computed(
  () => docCtx?.value.slug || props.installCommand.match(/src\/components\/([a-z0-9-]+)\//)?.[1] || "",
);
const apiItem = computed(() => (slug.value ? getApi(slug.value) : undefined));
const pageTitle = computed(() => docCtx?.value.title || apiItem.value?.title || slug.value || "组件");
const pageDescription = computed(() => docCtx?.value.description || "");

const cliCommand = computed(() =>
  slug.value ? `npx github:wangxiaobo97/qiguanui-registry add ${slug.value} --src ./src` : props.installCommand,
);
const registryJsonUrl = computed(() =>
  slug.value ? `${SITE_BASE}/r/${slug.value}.json` : `${SITE_BASE}/r/registry.json`,
);
const llmsUrl = `${SITE_BASE}/llms.txt`;

function escapeCell(value: string) {
  return value.replace(/\|/g, "\\|").replace(/\n+/g, " ").trim();
}

const markdownText = computed(() => {
  const lines: string[] = [];
  const heading = slug.value ? `# ${pageTitle.value} (${slug.value})` : `# ${pageTitle.value}`;
  lines.push(heading);
  if (pageDescription.value) {
    lines.push("", pageDescription.value);
  }

  lines.push(
    "",
    "## 安装",
    "",
    "```bash",
    cliCommand.value,
    "```",
    "",
    `- Registry JSON: ${registryJsonUrl.value}`,
    `- 完整 AI 规范: ${llmsUrl}`,
    "",
    "## 示例",
    "",
    "```vue",
    props.code.trim(),
    "```",
  );

  const components = apiItem.value?.components ?? [];
  if (components.length) {
    lines.push("", "## API");
    for (const comp of components) {
      lines.push("", `### ${comp.component}`, "", `源码位置：\`${comp.file}\``);
      if (comp.props.length) {
        lines.push("", "| Prop | 类型 | 默认值 | 说明 |", "| --- | --- | --- | --- |");
        for (const p of comp.props) {
          const def = p.default ?? (p.required ? "必填" : "—");
          lines.push(
            `| \`${escapeCell(p.name)}\` | \`${escapeCell(p.type)}\` | \`${escapeCell(def)}\` | ${escapeCell(p.description || "—")} |`,
          );
        }
      }
      if (comp.emits.length) {
        lines.push("", `**Emits**: ${comp.emits.map((e) => `\`${e.name}\``).join(", ")}`);
      }
      if (comp.slots.length) {
        lines.push("", `**Slots**: ${comp.slots.map((s) => `\`${s}\``).join(", ")}`);
      }
    }
  }

  return lines.join("\n");
});

const promptText = computed(() => {
  const components = apiItem.value?.components ?? [];
  const propSummary = components
    .map((comp) => {
      const names = comp.props.map((p) => p.name).join(", ");
      return names ? `${comp.component} props: ${names}` : comp.component;
    })
    .join("；");

  return [
    `请在我的 Vue 3 + TypeScript + Tailwind CSS v4 项目中接入并使用 Qiguan UI 的「${pageTitle.value}」组件${slug.value ? `（${slug.value}）` : ""}。`,
    pageDescription.value ? `组件定位：${pageDescription.value}` : "",
    "",
    "1. 安装命令：",
    cliCommand.value,
    "",
    `2. 组件清单与规范：`,
    `- Registry JSON: ${registryJsonUrl.value}`,
    `- AI 使用总览: ${llmsUrl}`,
    propSummary ? `- 可用组件与 Props：${propSummary}` : "",
    "",
    "3. 参考示例：",
    "```vue",
    props.code.trim(),
    "```",
    "",
    "要求：使用语义化 Tailwind token（不要硬编码 hex 颜色或 Arbitrary px），直接通过 `@/components/...` 具名/默认导入。",
  ]
    .filter((line, idx, arr) => !(line === "" && (idx === 0 || arr[idx - 1] === "")))
    .join("\n");
});

const chatgptUrl = computed(() => `https://chatgpt.com/?q=${encodeURIComponent(promptText.value)}`);
const claudeUrl = computed(() => `https://claude.ai/new?q=${encodeURIComponent(promptText.value)}`);

async function copyText(text: string, label: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    return;
  }
  copiedLabel.value = label;
  open.value = false;
  if (resetTimer) clearTimeout(resetTimer);
  resetTimer = setTimeout(() => {
    copiedLabel.value = "";
  }, 1800);
}

function onPointerDown(event: PointerEvent) {
  if (!open.value) return;
  if (rootRef.value && !rootRef.value.contains(event.target as Node)) {
    open.value = false;
  }
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key === "Escape" && open.value) {
    open.value = false;
  }
}

onMounted(() => {
  document.addEventListener("pointerdown", onPointerDown);
  document.addEventListener("keydown", onKeyDown);
});

onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", onPointerDown);
  document.removeEventListener("keydown", onKeyDown);
  if (resetTimer) clearTimeout(resetTimer);
});

const menuItemClass =
  "flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-body-2-medium text-text-primary transition-colors hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring";
</script>

<template>
  <div ref="rootRef" class="relative inline-flex">
    <div class="inline-flex items-stretch rounded-xl border border-border-button-default bg-background-primary-default shadow-xs">
      <button
        type="button"
        class="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-l-[11px] px-3 text-body-2-medium text-text-primary transition-colors hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
        @click="copyText(markdownText, '已复制页面')"
      >
        <QiIcon
          :name="copiedLabel ? 'QiCharCheck' : 'QiCopy'"
          :cls="copiedLabel ? 'size-4 text-accent-600' : 'size-4 text-foreground-icon-secondary'"
        />
        <span>{{ copiedLabel || "复制页面" }}</span>
      </button>

      <span aria-hidden="true" class="my-1.5 w-px bg-border-button-default" />

      <button
        type="button"
        :aria-expanded="open"
        aria-haspopup="menu"
        aria-label="更多复制选项"
        class="inline-flex h-9 w-8 cursor-pointer items-center justify-center rounded-r-[11px] text-foreground-icon-secondary transition-colors hover:bg-background-secondary-hover hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
        @click="open = !open"
      >
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          :class="['size-3.5 transition-transform duration-150', open ? 'rotate-180' : '']"
        >
          <path d="m4 6 4 4 4-4" />
        </svg>
      </button>
    </div>

    <div
      v-if="open"
      role="menu"
      class="absolute right-0 top-full z-40 mt-1.5 w-[232px] rounded-2xl border border-border-button-default bg-background-primary-default p-1.5 shadow-lg"
    >
      <button type="button" role="menuitem" :class="menuItemClass" @click="copyText(markdownText, '已复制 Markdown')">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true" class="size-4 shrink-0 text-foreground-icon-secondary">
          <rect x="1.5" y="3" width="13" height="10" rx="2" />
          <path d="M4 10V6l2 2.5L8 6v4M11.5 6v4m0 0-1.5-1.5m1.5 1.5L13 8.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <span class="flex-1 truncate">复制 Markdown</span>
      </button>

      <button type="button" role="menuitem" :class="menuItemClass" @click="copyText(promptText, '已复制提示词')">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="size-4 shrink-0 text-foreground-icon-secondary">
          <path d="m8 2 1.2 3.3L12.5 6.5 9.2 7.7 8 11 6.8 7.7 3.5 6.5l3.3-1.2L8 2Z" />
          <path d="m12.5 10.5.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5.5-1.5Z" />
        </svg>
        <span class="flex-1 truncate">复制提示词</span>
      </button>

      <button type="button" role="menuitem" :class="menuItemClass" @click="copyText(cliCommand, '已复制命令')">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="size-4 shrink-0 text-foreground-icon-secondary">
          <rect x="1.75" y="2.5" width="12.5" height="11" rx="2" />
          <path d="m4.5 6 2 2-2 2M8 10h3.5" />
        </svg>
        <span class="flex-1 truncate">复制安装命令</span>
      </button>

      <div class="my-1 border-t border-separator-border" />

      <a :href="registryJsonUrl" target="_blank" rel="noopener noreferrer" role="menuitem" :class="menuItemClass" @click="open = false">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="size-4 shrink-0 text-foreground-icon-secondary">
          <path d="M5.5 3.5c-1 0-1.5.5-1.5 1.5v1.7c0 .6-.4 1.1-1 1.3.6.2 1 .7 1 1.3V11c0 1 .5 1.5 1.5 1.5M10.5 3.5c1 0 1.5.5 1.5 1.5v1.7c0 .6.4 1.1 1 1.3-.6.2-1 .7-1 1.3V11c0 1-.5 1.5-1.5 1.5" />
        </svg>
        <span class="flex-1 truncate">查看 Registry JSON</span>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="size-3.5 shrink-0 text-foreground-icon-tertiary">
          <path d="M6.5 3.5h6v6M12.5 3.5 7 9M11.5 10.5v2a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h2" />
        </svg>
      </a>

      <a :href="llmsUrl" target="_blank" rel="noopener noreferrer" role="menuitem" :class="menuItemClass" @click="open = false">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="size-4 shrink-0 text-foreground-icon-secondary">
          <path d="M4 2.25h5.5L12.5 5.25v8.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-10.5a1 1 0 0 1 1-1Z" />
          <path d="M9.5 2.5v3h3M5.5 8h5M5.5 10.5h3.5" />
        </svg>
        <span class="flex-1 truncate">查看 llms.txt</span>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="size-3.5 shrink-0 text-foreground-icon-tertiary">
          <path d="M6.5 3.5h6v6M12.5 3.5 7 9M11.5 10.5v2a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h2" />
        </svg>
      </a>

      <div class="my-1 border-t border-separator-border" />

      <a :href="chatgptUrl" target="_blank" rel="noopener noreferrer" role="menuitem" :class="menuItemClass" @click="open = false">
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" class="size-4 shrink-0 text-text-secondary">
          <path d="M14.7 6.53a3.7 3.7 0 0 0-.32-3.04 3.74 3.74 0 0 0-4.02-1.8 3.7 3.7 0 0 0-2.79-1.24 3.74 3.74 0 0 0-3.57 2.59 3.7 3.7 0 0 0-2.47 1.79 3.74 3.74 0 0 0 .46 4.38 3.7 3.7 0 0 0 .32 3.04 3.74 3.74 0 0 0 4.02 1.8A3.7 3.7 0 0 0 9.12 15.3a3.74 3.74 0 0 0 3.57-2.59 3.7 3.7 0 0 0 2.47-1.79 3.74 3.74 0 0 0-.46-4.39ZM9.12 14.3a2.78 2.78 0 0 1-1.78-.65l.09-.05 2.95-1.7a.48.48 0 0 0 .24-.42V7.32l1.25.72a.04.04 0 0 1 .02.03v3.44a2.79 2.79 0 0 1-2.77 2.79Zm-5.95-2.54a2.78 2.78 0 0 1-.33-1.87l.09.05 2.95 1.7a.48.48 0 0 0 .48 0l3.6-2.08v1.44a.04.04 0 0 1-.02.04l-2.98 1.72a2.79 2.79 0 0 1-3.79-1Zm-.78-6.43a2.78 2.78 0 0 1 1.45-1.22v3.52a.48.48 0 0 0 .24.41l3.6 2.08-1.25.72a.04.04 0 0 1-.04 0L3.4 9.13a2.79 2.79 0 0 1-1.01-3.8Zm10.22 2.38-3.6-2.08 1.25-.72a.04.04 0 0 1 .04 0l2.98 1.72a2.79 2.79 0 0 1-.43 5.03V8.12a.48.48 0 0 0-.24-.41Zm1.24-1.87-.09-.05-2.95-1.7a.48.48 0 0 0-.48 0l-3.6 2.08V4.73a.04.04 0 0 1 .02-.04l2.98-1.72a2.79 2.79 0 0 1 4.12 2.87ZM6.05 8.43 4.8 7.71a.04.04 0 0 1-.02-.04V4.23a2.79 2.79 0 0 1 4.56-2.14l-.09.05-2.95 1.7a.48.48 0 0 0-.24.42l-.01 4.17Zm.68-1.46L8 6.23l1.27.74v1.47L8 9.17l-1.27-.73V6.97Z" />
        </svg>
        <span class="flex-1 truncate">在 ChatGPT 中打开</span>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="size-3.5 shrink-0 text-foreground-icon-tertiary">
          <path d="M6.5 3.5h6v6M12.5 3.5 7 9M11.5 10.5v2a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h2" />
        </svg>
      </a>

      <a :href="claudeUrl" target="_blank" rel="noopener noreferrer" role="menuitem" :class="menuItemClass" @click="open = false">
        <svg viewBox="0 0 16 16" fill="none" stroke="#D97757" stroke-width="1.6" stroke-linecap="round" aria-hidden="true" class="size-4 shrink-0">
          <path d="M8 2v12M2 8h12M3.76 3.76l8.48 8.48M12.24 3.76l-8.48 8.48" />
        </svg>
        <span class="flex-1 truncate">在 Claude 中打开</span>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="size-3.5 shrink-0 text-foreground-icon-tertiary">
          <path d="M6.5 3.5h6v6M12.5 3.5 7 9M11.5 10.5v2a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h2" />
        </svg>
      </a>
    </div>
  </div>
</template>
