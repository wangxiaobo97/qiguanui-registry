<script setup lang="ts">
import QiIcon from "@/components/icon/QiIcon.vue";
import IconButton from "@/components/button/IconButton.vue";
import { cx } from "@/lib/cx";
import type { ArtifactCard, Citation } from "./data";

defineProps<{
  tab: "citations" | "artifacts";
  citations: Citation[];
  artifacts: ArtifactCard[];
  activeCitationId: string | null;
  activeArtifactId: string | null;
}>();

const emit = defineEmits<{
  "update:tab": [tab: "citations" | "artifacts"];
  selectCitation: [id: string];
  selectArtifact: [id: string];
  copy: [text: string];
  close: [];
}>();

function artifactToText(art: ArtifactCard): string {
  if (art.code) return art.code;
  if (art.rows?.length) {
    return [art.title, ...art.rows.map((r) => `${r.label}: ${r.value}${r.note ? ` (${r.note})` : ""}`)].join("\n");
  }
  return art.title;
}
</script>

<template>
  <aside
    class="flex h-full min-h-0 flex-col overflow-hidden rounded-3xl border border-separator-border bg-background-primary-default shadow-xs"
  >
    <header class="flex items-center justify-between gap-2 border-b border-separator-border px-4 py-3">
      <div class="inline-flex rounded-full bg-background-secondary-default p-0.5">
        <button
          type="button"
          :class="
            cx(
              'cursor-pointer rounded-full px-3 py-1 text-caption-1-medium transition-colors',
              tab === 'citations'
                ? 'bg-background-primary-default text-text-primary shadow-xs'
                : 'text-text-secondary hover:text-text-primary',
            )
          "
          @click="emit('update:tab', 'citations')"
        >
          引用 ({{ citations.length }})
        </button>
        <button
          type="button"
          :class="
            cx(
              'cursor-pointer rounded-full px-3 py-1 text-caption-1-medium transition-colors',
              tab === 'artifacts'
                ? 'bg-background-primary-default text-text-primary shadow-xs'
                : 'text-text-secondary hover:text-text-primary',
            )
          "
          @click="emit('update:tab', 'artifacts')"
        >
          产物 ({{ artifacts.length }})
        </button>
      </div>
      <IconButton icon="QiCharMultiply" size="small" label="收起面板" @click="emit('close')" />
    </header>

    <div class="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
      <template v-if="tab === 'citations'">
        <template v-if="citations.length > 0">
          <article
            v-for="(cite, idx) in citations"
            :key="cite.id"
            :class="
              cx(
                'flex flex-col gap-2 rounded-2xl border p-3.5 transition-colors',
                cite.id === activeCitationId
                  ? 'border-accent-500/50 bg-accent-50/40 dark:bg-accent-950/30'
                  : 'border-separator-border bg-background-muted/60 hover:border-border-button-hover',
              )
            "
            @click="emit('selectCitation', cite.id)"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="flex min-w-0 items-center gap-1.5">
                <span
                  class="flex size-5 shrink-0 items-center justify-center rounded-md bg-background-primary-default text-[11px] font-semibold text-accent-600 shadow-xs"
                >
                  {{ idx + 1 }}
                </span>
                <h3 class="truncate text-body-2-medium text-text-primary">{{ cite.title }}</h3>
              </div>
              <IconButton icon="QiCopy" size="small" label="复制片段" @click.stop="emit('copy', cite.excerpt)" />
            </div>

            <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-caption-1-regular text-text-tertiary">
              <span class="truncate font-mono">{{ cite.source }}</span>
              <span>· {{ cite.updatedAt }}</span>
            </div>

            <p
              class="rounded-xl bg-background-primary-default p-2.5 text-caption-1-regular leading-relaxed text-text-secondary"
            >
              {{ cite.excerpt }}
            </p>
          </article>
        </template>

        <div v-else class="my-auto flex flex-col items-center gap-2 py-10 text-center">
          <QiIcon name="QiFileText" cls="size-6 text-text-tertiary" />
          <p class="text-body-2-medium text-text-secondary">暂无知识库引用</p>
          <p class="max-w-[200px] text-caption-1-regular text-text-tertiary">
            发起提问后，命中的台账与制度原文将自动归档在此处。
          </p>
        </div>
      </template>

      <template v-else>
        <template v-if="artifacts.length > 0">
          <article
            v-for="art in artifacts"
            :key="art.id"
            :class="
              cx(
                'flex flex-col gap-2.5 rounded-2xl border p-3.5 transition-colors',
                art.id === activeArtifactId
                  ? 'border-accent-500/50 bg-accent-50/40 dark:bg-accent-950/30'
                  : 'border-separator-border bg-background-muted/60 hover:border-border-button-hover',
              )
            "
            @click="emit('selectArtifact', art.id)"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <h3 class="truncate text-body-2-medium text-text-primary">{{ art.title }}</h3>
                <p v-if="art.subtitle" class="truncate text-caption-1-regular text-text-tertiary">
                  {{ art.subtitle }}
                </p>
              </div>
              <IconButton icon="QiCopy" size="small" label="复制产物" @click.stop="emit('copy', artifactToText(art))" />
            </div>

            <div v-if="art.rows?.length" class="flex flex-col divide-y divide-separator-border rounded-xl bg-background-primary-default px-3">
              <div v-for="row in art.rows" :key="row.label" class="flex items-center justify-between gap-2 py-2">
                <div class="min-w-0">
                  <div class="truncate text-caption-1-medium text-text-primary">{{ row.label }}</div>
                  <div v-if="row.note" class="truncate text-[11px] text-text-tertiary">{{ row.note }}</div>
                </div>
                <span
                  :class="
                    cx(
                      'shrink-0 font-mono text-caption-1-medium',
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

            <pre
              v-else-if="art.code"
              class="overflow-x-auto whitespace-pre-wrap rounded-xl bg-background-primary-default p-3 font-mono text-[12px] leading-relaxed text-text-secondary"
            >{{ art.code }}</pre>
          </article>
        </template>

        <div v-else class="my-auto flex flex-col items-center gap-2 py-10 text-center">
          <QiIcon name="QiArchive" cls="size-6 text-text-tertiary" />
          <p class="text-body-2-medium text-text-secondary">暂无结构化产物</p>
          <p class="max-w-[200px] text-caption-1-regular text-text-tertiary">
            对话中生成的汇总表、策略表达式与邮件草稿将沉淀于此。
          </p>
        </div>
      </template>
    </div>
  </aside>
</template>
