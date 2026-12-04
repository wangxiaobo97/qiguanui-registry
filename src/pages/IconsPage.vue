<script setup lang="ts">
import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import Panel from "@/components/panel/Panel.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import Input from "@/components/input/Input.vue";
import Chip from "@/components/chip/Chip.vue";
import { toast } from "@/components/toast/store";
import icons from "@/components/icon/icons.json";

/**
 * 图标库：QingIcon 的检索与复制。
 *
 * 图标名是唯一的调用凭据，所以点击直接复制 `<QiIcon name="…" />` 而不是只复制名字 ——
 * 少一步拼接，用的人不会写错大小写。
 */
const ALL = Object.keys(icons).sort();
const keyword = ref("");
const copied = ref("");

const list = computed(() => {
  const kw = keyword.value.trim().toLowerCase();
  return kw ? ALL.filter((name) => name.toLowerCase().includes(kw)) : ALL;
});

type IconMap = Record<string, string>;
const paths = icons as IconMap;

/** 按使用场景粗分几组，方便没有明确目标时浏览。 */
const GROUPS = [
  { label: "全部", names: ALL },
  { label: "箭头", names: ALL.filter((name) => /Arrow|Chevron/.test(name)) },
  { label: "文件", names: ALL.filter((name) => /File|Folder|Archive|Images|Copy/.test(name)) },
  { label: "状态", names: ALL.filter((name) => /Circle|Warning|Information|Loader|Check/.test(name)) },
  { label: "操作", names: ALL.filter((name) => /Pencil|Delete|Plus|Minus|Multiply|Search|Filter/.test(name)) },
];

const group = ref("全部");
const shown = computed(() => {
  const source = GROUPS.find((item) => item.label === group.value)?.names ?? ALL;
  const kw = keyword.value.trim().toLowerCase();
  return kw ? source.filter((name) => name.toLowerCase().includes(kw)) : source;
});

async function copy(name: string) {
  const snippet = `<QiIcon name="${name}" cls="size-4" />`;
  try {
    await navigator.clipboard.writeText(snippet);
    copied.value = name;
    toast.success("已复制", { description: snippet });
    window.setTimeout(() => {
      if (copied.value === name) copied.value = "";
    }, 1600);
  } catch {
    toast.error("复制失败", { description: "浏览器拒绝了剪贴板访问，请手动选中复制。" });
  }
}

const TOTAL_STROKE = Object.keys(paths).length;
</script>

<template>
  <AppShell active="icons" title="图标库" crumb="其他">
    <header class="flex flex-wrap items-end justify-between gap-3">
      <div class="flex flex-col gap-1">
        <h1 class="text-title-1-semibold text-text-primary">图标库</h1>
        <p class="text-body-2-regular text-text-secondary">
          {{ TOTAL_STROKE }} 个图标，统一 24 网格、线宽 2，点击复制调用代码。
        </p>
      </div>
      <Chip color="blue" variant="subtle">来源 · QingIcon 2.0</Chip>
    </header>

    <Panel>
      <div class="flex flex-wrap items-center gap-3">
        <Input v-model="keyword" placeholder="搜索图标名，如 File、Arrow" leading-icon="QiSearch" class="w-[280px]" />
        <div class="flex flex-wrap items-center gap-1">
          <button
            v-for="item in GROUPS"
            :key="item.label"
            type="button"
            class="h-7 rounded-lg px-2.5 text-caption-1-medium text-text-tertiary transition-colors hover:bg-background-tertiary-default hover:text-text-primary"
            :class="group === item.label && 'bg-background-secondary-default !text-text-primary'"
            @click="group = item.label"
          >
            {{ item.label }} {{ item.names.length }}
          </button>
        </div>
        <span class="ms-auto text-caption-1-regular text-text-tertiary">显示 {{ shown.length }} 个</span>
      </div>

      <div class="mt-4 grid grid-cols-3 gap-2 border-t border-separator-border pt-4 sm:grid-cols-5 lg:grid-cols-7">
        <button
          v-for="name in shown"
          :key="name"
          type="button"
          :title="name"
          class="group flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-transparent px-2 py-3 transition-colors hover:border-border-button-default hover:bg-background-tertiary-default"
          @click="copy(name)"
        >
          <span class="relative flex size-8 items-center justify-center">
            <QiIcon :name="name" cls="size-5 text-foreground-icon-primary" />
          </span>
          <span class="w-full truncate text-center text-caption-1-regular text-text-tertiary group-hover:text-text-secondary">
            {{ copied === name ? "已复制" : name.replace(/^Qi/, "") }}
          </span>
        </button>
      </div>

      <p v-if="shown.length === 0" class="py-10 text-center text-body-2-regular text-text-tertiary">
        没有匹配的图标，换个关键词试试。
      </p>
    </Panel>

    <Panel title="用法" description="与其他组件同一套引入方式">
      <pre class="overflow-x-auto rounded-xl bg-background-tertiary-default p-4 font-mono text-caption-1-regular leading-6 text-text-secondary"><code>&lt;script setup lang="ts"&gt;
import QiIcon from "@/components/icon/QiIcon.vue";
&lt;/script&gt;

&lt;template&gt;
  &lt;QiIcon name="QiFilterFunnel" cls="size-4 text-foreground-icon-secondary" /&gt;
&lt;/template&gt;</code></pre>

      <ul class="mt-4 flex flex-col gap-2 border-t border-separator-border pt-4">
        <li class="flex gap-2 text-body-2-regular text-text-secondary">
          <QiIcon name="QiCharCheck" cls="size-4 shrink-0 text-status-lime-text" />
          尺寸用 cls 传，默认 24；常用档位是 size-3.5 / size-4 / size-5。
        </li>
        <li class="flex gap-2 text-body-2-regular text-text-secondary">
          <QiIcon name="QiCharCheck" cls="size-4 shrink-0 text-status-lime-text" />
          颜色走 currentColor，用 text-* 控制，不要给图标单独写 fill。
        </li>
        <li class="flex gap-2 text-body-2-regular text-text-secondary">
          <QiIcon name="QiCharCheck" cls="size-4 shrink-0 text-status-lime-text" />
          QiAdd 是方框加号，QiPlus 是纯加号；带按钮边框时用前者。
        </li>
      </ul>
    </Panel>
  </AppShell>
</template>
