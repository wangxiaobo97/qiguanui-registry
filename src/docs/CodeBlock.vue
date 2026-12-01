<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";

/**
 * 代码块 —— 与参考站同一套：外卡 1px 灰底，内片白底三层投影。
 *
 * 着色只用灰阶层次 + 一处紫色（命令行）。参考站的代码块里没有彩色语法高亮，
 * 唯一的彩色是 `$` 与命令主体；照这个克制程度做，代码块才不会在浅灰卡片里跳。
 */
type Kind = "comment" | "string" | "tag" | "attr" | "punct" | "plain";

const props = withDefaults(
  defineProps<{
    code: string;
    label?: string;
    /** inline = 单行命令（h-14，不换行） */
    variant?: "block" | "inline";
    /** inline 变体默认在前面加 `$ ` */
    prompt?: boolean;
  }>(),
  { label: "usage", variant: "block", prompt: true },
);

/**
 * 极简词法切分，只做视觉分层不做语法分析。
 *
 * 分组顺序不可换：注释必须先于字符串，否则 `<!-- "x" -->` 里的引号会先被
 * 当成字符串，把注释切碎。Vue 模板用 `<!-- -->`，脚本块还要认 `//`。
 */
const TOKEN_RE =
  /(<!--[\s\S]*?-->)|(\/\*[\s\S]*?\*\/)|(\/\/[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(<\/?)([A-Za-z][\w-]*)|([A-Za-z_:@][\w:.-]*)(?==)|([{}()[\]<>/=;,.:?|&])/g;

const TOKEN_CLASS: Record<Kind, string> = {
  comment: "text-text-tertiary",
  string: "text-text-secondary",
  tag: "text-text-primary",
  attr: "text-text-primary",
  punct: "text-text-secondary",
  plain: "text-text-primary",
};

const source = computed(() => props.code.replace(/\n+$/, ""));

const tokens = computed(() => {
  const code = source.value;
  const out: { kind: Kind; value: string }[] = [];
  let cursor = 0;

  for (const match of code.matchAll(TOKEN_RE)) {
    const index = match.index ?? 0;
    if (index > cursor) out.push({ kind: "plain", value: code.slice(cursor, index) });

    const [raw, block, blockCss, line, str, tagOpen, tagName, attr, punct] = match;

    if (block || blockCss || line) out.push({ kind: "comment", value: raw });
    else if (str) out.push({ kind: "string", value: raw });
    else if (tagName !== undefined) {
      out.push({ kind: "punct", value: tagOpen });
      out.push({ kind: "tag", value: tagName });
    } else if (attr !== undefined) out.push({ kind: "attr", value: attr });
    else if (punct !== undefined) out.push({ kind: "punct", value: punct });

    cursor = index + raw.length;
  }

  if (cursor < code.length) out.push({ kind: "plain", value: code.slice(cursor) });
  return out;
});

const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | null = null;

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer);
});

async function copy() {
  try {
    await navigator.clipboard.writeText(source.value);
  } catch {
    // 非安全上下文会拒绝写剪贴板。静默降级，不给"已复制"的错误反馈。
    return;
  }
  copied.value = true;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => (copied.value = false), 1800);
}

/** 三层投影，与参考站逐字一致：底部 2px 实边 + 1px 紧贴 + 10px 弥散。 */
const CODE_SHADOW =
  "shadow-[0px_2px_0px_0px_rgba(0,0,0,0.03),0px_1px_2px_0px_rgba(0,0,0,0.05),0px_6px_10px_0px_rgba(0,0,0,0.02)]";
</script>

<template>
  <!-- 单行命令：不发散、不换行，头部可放包管理器切换 -->
  <div v-if="variant === 'inline'" class="flex w-full flex-col gap-0 rounded-2xl bg-background-secondary-default p-1">
    <div class="flex items-center justify-between">
      <div class="ps-2">
        <slot name="header">
          <span class="text-caption-1-medium text-text-tertiary">{{ label }}</span>
        </slot>
      </div>
      <div class="pe-1">
        <button
          type="button"
          :aria-label="copied ? '已复制' : '复制代码'"
          class="flex size-7 cursor-pointer items-center justify-center rounded-2lg text-foreground-icon-secondary transition-colors hover:bg-background-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          @click="copy"
        >
          <QiIcon :name="copied ? 'QiCharCheck' : 'QiCopy'" :cls="cx('size-4 shrink-0', copied ? 'text-success-main' : '')" />
        </button>
      </div>
    </div>
    <div class="p-1">
      <div :class="['flex h-14 items-center overflow-x-auto rounded-xl bg-docs-code-background px-5 py-3', CODE_SHADOW]">
        <code class="font-mono text-[14px] leading-5 whitespace-nowrap">
          <span v-if="prompt" class="text-[#fb64b6]">$ </span>
          <span class="text-docs-command-accent">{{ source }}</span>
        </code>
      </div>
    </div>
  </div>

  <div v-else class="flex w-full flex-col gap-0 rounded-2xl bg-background-secondary-default p-1">
    <div class="flex items-center justify-between">
      <div class="relative inline-flex items-start gap-0.5 rounded-2lg bg-segmented-control-background p-1">
        <span class="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-body-medium text-text-secondary">
          {{ label }}
        </span>
      </div>
      <div class="pe-1">
        <button
          type="button"
          :aria-label="copied ? '已复制' : '复制代码'"
          class="flex size-7 cursor-pointer items-center justify-center rounded-2lg text-foreground-icon-secondary transition-colors hover:bg-background-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          @click="copy"
        >
          <QiIcon :name="copied ? 'QiCharCheck' : 'QiCopy'" :cls="cx('size-4 shrink-0', copied ? 'text-success-main' : '')" />
        </button>
      </div>
    </div>
    <div class="p-1">
      <div :class="['overflow-auto rounded-xl bg-docs-code-background px-5 py-3', CODE_SHADOW]">
        <code class="block font-mono text-[14px] leading-5 whitespace-pre"><span
          v-for="(token, index) in tokens"
          :key="index"
          :class="TOKEN_CLASS[token.kind]"
          >{{ token.value }}</span></code>
      </div>
    </div>
  </div>
</template>
