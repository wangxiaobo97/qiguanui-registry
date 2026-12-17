<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import { MODEL_OPTIONS, REASONING_OPTIONS, type ReasoningLevel } from "./data";

const props = defineProps<{
  draft: string;
  model: string;
  reasoning: ReasoningLevel;
  useKnowledgeBase: boolean;
  attachments: string[];
  isStreaming: boolean;
  contextPercent: number;
  contextLabel: string;
}>();

const emit = defineEmits<{
  "update:draft": [value: string];
  "update:model": [value: string];
  "update:reasoning": [value: ReasoningLevel];
  "update:useKnowledgeBase": [value: boolean];
  send: [];
  stop: [];
  addAttachment: [];
  removeAttachment: [index: number];
  quickPrompt: [prompt: string];
}>();

const quickMenuOpen = ref(false);
const modelMenuOpen = ref(false);
const rootRef = ref<HTMLElement | null>(null);

const currentModel = computed(() => MODEL_OPTIONS.find((m) => m.value === props.model) ?? MODEL_OPTIONS[0]);
const currentReasoning = computed(
  () => REASONING_OPTIONS.find((r) => r.value === props.reasoning) ?? REASONING_OPTIONS[1],
);

const ringRadius = 7;
const ringCircumference = 2 * Math.PI * ringRadius;
const ringOffset = computed(() => ringCircumference * (1 - Math.min(100, Math.max(0, props.contextPercent)) / 100));

function onKeydown(e: KeyboardEvent) {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    emit("send");
  }
}

function onOutsideClick(e: MouseEvent) {
  if (rootRef.value && !rootRef.value.contains(e.target as Node)) {
    quickMenuOpen.value = false;
    modelMenuOpen.value = false;
  }
}

onMounted(() => document.addEventListener("click", onOutsideClick));
onBeforeUnmount(() => document.removeEventListener("click", onOutsideClick));
</script>

<template>
  <div ref="rootRef" class="relative px-4 pb-3.5 pt-2 sm:px-6">
    <!-- 附件芯片（如有） -->
    <div v-if="attachments.length" class="mx-auto mb-2 flex max-w-3xl flex-wrap gap-1.5 px-2">
      <span
        v-for="(file, idx) in attachments"
        :key="file"
        class="inline-flex items-center gap-1.5 rounded-full border border-separator-border bg-background-primary-default px-2.5 py-1 text-caption-1-medium text-text-secondary shadow-xs"
      >
        <QiIcon name="QiFileExcel" cls="size-3.5 text-accent-600" />
        <span>{{ file }}</span>
        <button
          type="button"
          class="cursor-pointer text-text-tertiary hover:text-text-primary"
          @click="emit('removeAttachment', idx)"
        >
          <QiIcon name="QiCharMultiply" cls="size-3" />
        </button>
      </span>
    </div>

    <!-- 底部悬浮胶囊输入条（约 52px 高，生成时流光边框） -->
    <div class="mx-auto max-w-3xl">
      <div :class="cx('relative rounded-full p-[1.5px] transition-all', isStreaming ? 'composer-glow' : 'bg-transparent')">
        <div
          :class="
            cx(
              'relative flex h-[52px] items-center gap-2 rounded-full bg-background-primary-default pl-2 pr-2 shadow-sm',
              isStreaming ? 'border border-transparent' : 'border border-separator-border focus-within:border-accent-400',
            )
          "
        >
          <!-- 左侧 + 快捷菜单 -->
          <div class="relative shrink-0">
            <button
              type="button"
              aria-label="快捷操作"
              class="flex size-9 cursor-pointer items-center justify-center rounded-full bg-ai-chat-composer-add-background text-text-secondary transition-colors hover:bg-ai-chat-composer-add-hover-background hover:text-text-primary"
              @click.stop="quickMenuOpen = !quickMenuOpen; modelMenuOpen = false"
            >
              <QiIcon name="QiPlus" cls="size-4" />
            </button>

            <div
              v-if="quickMenuOpen"
              class="absolute bottom-12 left-0 z-20 w-52 rounded-2xl border border-separator-border bg-background-primary-default p-1.5 shadow-lg"
            >
              <button
                type="button"
                class="flex w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-left text-caption-1-medium text-text-primary hover:bg-background-secondary-default"
                @click="emit('addAttachment'); quickMenuOpen = false"
              >
                <QiIcon name="QiCloudArrowUp" cls="size-3.5 text-accent-600" />
                <span>挂载参考台账文件</span>
              </button>
              <button
                type="button"
                class="flex w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-left text-caption-1-medium text-text-primary hover:bg-background-secondary-default"
                @click="emit('quickPrompt', '汇总本月逾期应收账款'); quickMenuOpen = false"
              >
                <QiIcon name="QiFileExcel" cls="size-3.5 text-text-secondary" />
                <span>快速查逾期应收款</span>
              </button>
              <button
                type="button"
                class="flex w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-left text-caption-1-medium text-text-primary hover:bg-background-secondary-default"
                @click="emit('quickPrompt', '解释风控规则 R-1042 逻辑'); quickMenuOpen = false"
              >
                <QiIcon name="QiFilterFunnel" cls="size-3.5 text-text-secondary" />
                <span>分析风控规则 R-1042</span>
              </button>
            </div>
          </div>

          <!-- 中间无边框输入 -->
          <input
            :value="draft"
            type="text"
            placeholder="输入业务问题或单据编号…"
            class="h-10 min-w-0 flex-1 border-0 bg-transparent px-1 text-body-2-regular text-text-primary placeholder:text-text-placeholder focus:outline-none"
            @input="emit('update:draft', ($event.target as HTMLInputElement).value)"
            @keydown="onKeydown"
          />

          <!-- 右侧模型 / 推理强度 -->
          <div class="relative shrink-0">
            <button
              type="button"
              class="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-separator-border bg-background-muted px-2.5 text-caption-1-medium text-text-secondary transition-colors hover:border-border-button-hover hover:text-text-primary"
              @click.stop="modelMenuOpen = !modelMenuOpen; quickMenuOpen = false"
            >
              <span class="hidden sm:inline">{{ currentModel.label }}</span>
              <span class="sm:hidden">{{ currentModel.badge }}</span>
              <span class="text-text-tertiary">·</span>
              <span class="text-accent-600">{{ currentReasoning.label }}</span>
              <QiIcon name="QiChevronDown" cls="size-3 text-text-tertiary" />
            </button>

            <div
              v-if="modelMenuOpen"
              class="absolute bottom-12 right-0 z-20 w-56 rounded-2xl border border-separator-border bg-background-primary-default p-2 shadow-lg"
            >
              <p class="px-2 pb-1 text-[11px] font-medium text-text-tertiary">模型</p>
              <button
                v-for="opt in MODEL_OPTIONS"
                :key="opt.value"
                type="button"
                :class="
                  cx(
                    'flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-1.5 text-caption-1-medium transition-colors',
                    opt.value === model
                      ? 'bg-accent-50 text-accent-700 dark:bg-accent-950/60 dark:text-accent-300'
                      : 'text-text-primary hover:bg-background-secondary-default',
                  )
                "
                @click="emit('update:model', opt.value)"
              >
                <span>{{ opt.label }}</span>
                <span class="text-[11px] text-text-tertiary">{{ opt.badge }}</span>
              </button>

              <p class="mt-2 border-t border-separator-border px-2 pb-1 pt-2 text-[11px] font-medium text-text-tertiary">
                推理强度
              </p>
              <div class="grid grid-cols-3 gap-1">
                <button
                  v-for="lvl in REASONING_OPTIONS"
                  :key="lvl.value"
                  type="button"
                  :class="
                    cx(
                      'cursor-pointer rounded-lg py-1 text-caption-1-medium transition-colors',
                      lvl.value === reasoning
                        ? 'bg-accent-600 text-text-white'
                        : 'bg-background-secondary-default text-text-secondary hover:text-text-primary',
                    )
                  "
                  @click="emit('update:reasoning', lvl.value); modelMenuOpen = false"
                >
                  {{ lvl.label }}
                </button>
              </div>
            </div>
          </div>

          <!-- 蓝色圆形发送 / 停止钮 -->
          <button
            v-if="isStreaming"
            type="button"
            aria-label="停止生成"
            class="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-accent-600 text-text-white transition-colors hover:bg-accent-700"
            @click="emit('stop')"
          >
            <QiIcon name="QiPause" cls="size-4" />
          </button>
          <button
            v-else
            type="button"
            aria-label="发送消息"
            :disabled="!draft.trim()"
            class="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-accent-600 text-text-white transition-colors hover:bg-accent-700 disabled:cursor-not-allowed disabled:opacity-40"
            @click="emit('send')"
          >
            <QiIcon name="QiArrowUp" cls="size-4" />
          </button>
        </div>
      </div>

      <!-- 下方知识库挂载 + 圆形上下文用量环 -->
      <div class="mt-2 flex items-center justify-between gap-3 px-2">
        <button
          type="button"
          :class="
            cx(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-0.5 text-caption-1-medium transition-colors',
              useKnowledgeBase
                ? 'bg-accent-50 text-accent-700 dark:bg-accent-950/60 dark:text-accent-300'
                : 'text-text-tertiary hover:bg-background-secondary-default hover:text-text-secondary',
            )
          "
          @click="emit('update:useKnowledgeBase', !useKnowledgeBase)"
        >
          <QiIcon name="QiArchive" cls="size-3.5" />
          <span>{{ useKnowledgeBase ? "企业知识库 · 已挂载 (3)" : "企业知识库 · 未开启" }}</span>
        </button>

        <div class="flex items-center gap-1.5 text-caption-1-regular text-text-tertiary" :title="contextLabel">
          <svg class="size-4 -rotate-90" viewBox="0 0 18 18" aria-hidden="true">
            <circle cx="9" cy="9" :r="ringRadius" fill="none" stroke="currentColor" stroke-opacity="0.2" stroke-width="2" />
            <circle
              cx="9"
              cy="9"
              :r="ringRadius"
              fill="none"
              class="stroke-accent-500 transition-[stroke-dashoffset] duration-300"
              stroke-width="2"
              stroke-linecap="round"
              :stroke-dasharray="ringCircumference"
              :stroke-dashoffset="ringOffset"
            />
          </svg>
          <span class="font-mono text-[11px]">{{ contextPercent }}% · {{ contextLabel }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.composer-glow {
  background: linear-gradient(90deg, var(--color-accent-400), var(--color-accent-600), var(--color-violet-500), var(--color-accent-400));
  background-size: 240% 100%;
  animation: composer-flow 2.2s linear infinite;
}

@keyframes composer-flow {
  0% { background-position: 0% 50%; }
  100% { background-position: 240% 50%; }
}
</style>
