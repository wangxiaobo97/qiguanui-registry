<script setup lang="ts">
import { computed } from "vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import type { ArtifactCard, Citation } from "./data";

const props = defineProps<{
  tab: "citations" | "artifacts";
  citations: Citation[];
  artifacts: ArtifactCard[];
  activeCitationId: string | null;
  activeArtifactId: string | null;
  expanded: boolean;
}>();

const emit = defineEmits<{
  "update:tab": [tab: "citations" | "artifacts"];
  selectCitation: [id: string];
  selectArtifact: [id: string];
  toggleExpand: [];
  copy: [text: string];
  close: [];
}>();

const activeCitation = computed(
  () => props.citations.find((c) => c.id === props.activeCitationId) ?? props.citations[0] ?? null,
);

const activeArtifact = computed(
  () => props.artifacts.find((a) => a.id === props.activeArtifactId) ?? props.artifacts[0] ?? null,
);

const artifactCodeLines = computed(() => (activeArtifact.value?.code ? activeArtifact.value.code.split("\n") : []));

function currentCopyText(): string {
  if (props.tab === "citations" && activeCitation.value) return activeCitation.value.excerpt;
  if (props.tab === "artifacts" && activeArtifact.value) {
    const art = activeArtifact.value;
    if (art.code) return art.code;
    if (art.rows?.length) return art.rows.map((r) => `${r.label}: ${r.value}`).join("\n");
  }
  return "";
}
</script>

<template>
  <!-- 右侧面板：直接铺在纯白底上，无外框套娃，1:1 对照 BoardUI Changes/Browser 面板 -->
  <aside class="flex h-full min-h-0 flex-col bg-background-full px-2">
    <!-- 顶部工具栏：左浅蓝激活 Tab，右 3 个极简工具图标 -->
    <header class="flex shrink-0 items-center justify-between gap-2 pb-3 pt-0.5">
      <div class="flex items-center gap-1" role="tablist">
        <button
          type="button"
          role="tab"
          :aria-selected="tab === 'artifacts'"
          :class="
            cx(
              'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-caption-1-medium transition-colors',
              tab === 'artifacts'
                ? 'bg-accent-50 text-accent-600 dark:bg-accent-950/60 dark:text-accent-400'
                : 'text-text-secondary hover:bg-background-secondary-default/70 hover:text-text-primary',
            )
          "
          @click="emit('update:tab', 'artifacts')"
        >
          <QiIcon name="QiArchive" cls="size-3.5" />
          <span>产物</span>
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="tab === 'citations'"
          :class="
            cx(
              'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-caption-1-medium transition-colors',
              tab === 'citations'
                ? 'bg-accent-50 text-accent-600 dark:bg-accent-950/60 dark:text-accent-400'
                : 'text-text-secondary hover:bg-background-secondary-default/70 hover:text-text-primary',
            )
          "
          @click="emit('update:tab', 'citations')"
        >
          <QiIcon name="QiFileText" cls="size-3.5" />
          <span>引用</span>
        </button>
      </div>

      <div class="flex items-center gap-0.5 text-text-tertiary">
        <button
          type="button"
          aria-label="复制当前内容"
          title="复制当前内容"
          class="flex size-7 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-background-secondary-default hover:text-text-primary"
          @click="currentCopyText() && emit('copy', currentCopyText())"
        >
          <QiIcon name="QiCopy" cls="size-3.5" />
        </button>
        <button
          type="button"
          :aria-label="expanded ? '还原宽度' : '加宽面板'"
          :title="expanded ? '还原宽度' : '加宽面板'"
          class="flex size-7 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-background-secondary-default hover:text-text-primary"
          @click="emit('toggleExpand')"
        >
          <QiIcon name="QiArrowLeftRight" cls="size-3.5" />
        </button>
        <button
          type="button"
          aria-label="收起面板"
          title="收起面板"
          class="flex size-7 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-background-secondary-default hover:text-text-primary"
          @click="emit('close')"
        >
          <QiIcon name="QiCharMultiply" cls="size-3.5" />
        </button>
      </div>
    </header>

    <!-- 产物视图 -->
    <div v-if="tab === 'artifacts'" class="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <template v-if="activeArtifact">
        <!-- 摘要行 -->
        <div class="flex items-center justify-between gap-2 px-1 py-2 text-caption-1-medium text-text-primary">
          <div class="flex items-center gap-2">
            <span>{{ artifacts.length }} 份结构化产物</span>
            <span v-if="activeArtifact.meta" class="font-mono text-emerald-600 dark:text-emerald-400">
              {{ activeArtifact.meta }}
            </span>
          </div>
          <span class="rounded-md bg-background-secondary-default px-1.5 py-0.5 text-caption-1-medium text-text-secondary">
            {{ activeArtifact.tag }}
          </span>
        </div>

        <!-- 文件切换条（BoardUI 浅灰选中条） -->
        <div class="flex flex-col gap-1">
          <button
            v-for="(art, idx) in artifacts"
            :key="art.id"
            type="button"
            :class="
              cx(
                'flex h-8 cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 text-left transition-colors',
                art.id === activeArtifact.id
                  ? 'bg-background-secondary-default text-text-primary'
                  : 'text-text-secondary hover:bg-background-muted',
              )
            "
            @click="emit('selectArtifact', art.id)"
          >
            <span class="flex min-w-0 items-center gap-2">
              <QiIcon name="QiFileText" cls="size-3.5 shrink-0 text-accent-600" />
              <span class="truncate font-mono text-caption-1-medium">{{ art.title }}</span>
            </span>
            <span class="shrink-0 rounded bg-background-primary-default/80 px-1.5 py-0.5 text-caption-1-regular text-text-tertiary">
              {{ idx === artifacts.length - 1 ? "最新" : art.tag }}
            </span>
          </button>
        </div>

        <!-- 详情直接铺在白底上，无额外外框 -->
        <div class="mt-4 flex-1 px-1">
          <div v-if="activeArtifact.rows?.length" class="divide-y divide-separator-border/70">
            <div v-for="row in activeArtifact.rows" :key="row.label" class="flex items-center justify-between gap-3 py-3">
              <div class="min-w-0">
                <p class="truncate text-body-2-medium text-text-primary">{{ row.label }}</p>
                <p v-if="row.note" class="truncate text-caption-1-regular text-text-tertiary">{{ row.note }}</p>
              </div>
              <span
                :class="
                  cx(
                    'shrink-0 font-mono text-body-2-medium',
                    row.tone === 'danger' && 'text-text-error-primary',
                    row.tone === 'accent' && 'text-accent-600',
                    (!row.tone || row.tone === 'default') && 'text-text-primary',
                  )
                "
              >
                {{ row.value }}
              </span>
            </div>
          </div>

          <div v-else-if="artifactCodeLines.length" class="font-mono text-caption-1-regular leading-6">
            <div v-for="(line, idx) in artifactCodeLines" :key="idx" class="flex gap-3">
              <span class="w-5 shrink-0 select-none text-right text-text-tertiary/60">{{ idx + 1 }}</span>
              <span class="whitespace-pre-wrap break-words text-text-primary">{{ line }}</span>
            </div>
          </div>
        </div>
      </template>

      <div v-else class="flex flex-1 flex-col items-center justify-center rounded-2xl bg-background-muted p-6 text-center">
        <p class="text-body-2-medium text-text-secondary">暂无结构化产物</p>
        <p class="mt-1 text-caption-1-regular text-text-tertiary">对话生成的明细表、规则或草稿会实时展示于此</p>
      </div>
    </div>

    <!-- 引用视图 -->
    <div v-else class="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <template v-if="activeCitation">
        <div class="flex items-center justify-between gap-2 px-1 py-2 text-caption-1-medium text-text-primary">
          <span>{{ citations.length }} 条知识库溯源</span>
          <span class="text-caption-1-regular text-text-tertiary">{{ activeCitation.updatedAt }}</span>
        </div>

        <div class="flex flex-col gap-1">
          <button
            v-for="(cite, idx) in citations"
            :key="cite.id"
            type="button"
            :class="
              cx(
                'flex h-8 cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 text-left transition-colors',
                cite.id === activeCitation.id
                  ? 'bg-background-secondary-default text-text-primary'
                  : 'text-text-secondary hover:bg-background-muted',
              )
            "
            @click="emit('selectCitation', cite.id)"
          >
            <span class="flex min-w-0 items-center gap-2">
              <span class="font-mono text-caption-1-semibold tabular-nums text-accent-600">[{{ idx + 1 }}]</span>
              <span class="truncate text-caption-1-medium">{{ cite.title }}</span>
            </span>
            <span class="shrink-0 text-caption-1-regular text-text-tertiary">已命中</span>
          </button>
        </div>

        <div class="mt-4 flex flex-col gap-3 px-1">
          <div class="flex flex-col gap-0.5 border-b border-separator-border/70 pb-3">
            <span class="text-caption-1-regular text-text-tertiary">来源路径</span>
            <span class="font-mono text-caption-1-regular text-text-secondary">{{ activeCitation.source }}</span>
          </div>
          <p class="text-body-2-regular leading-relaxed text-text-primary">
            {{ activeCitation.excerpt }}
          </p>
        </div>
      </template>

      <div v-else class="flex flex-1 flex-col items-center justify-center rounded-2xl bg-background-muted p-6 text-center">
        <p class="text-body-2-medium text-text-secondary">暂无引用来源</p>
        <p class="mt-1 text-caption-1-regular text-text-tertiary">开启知识库提问后，命中的台账与制度原文会展示于此</p>
      </div>
    </div>
  </aside>
</template>
