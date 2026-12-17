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

const ringRadius = 6;
const ringCircumference = 2 * Math.PI * ringRadius;
const ringOffset = computed(() => ringCircumference * (1 - Math.min(100, Math.max(0, props.contextPercent)) / 100));

function cycleReasoning() {
  const order: ReasoningLevel[] = ["low", "medium", "high"];
  const next = order[(order.indexOf(props.reasoning) + 1) % order.length];
  emit("update:reasoning", next);
}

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
  <div ref="rootRef" class="shrink-0 px-5 pb-3 pt-2 sm:px-8">
    <!-- 附件芯片（如有） -->
    <div v-if="attachments.length" class="mb-2 flex flex-wrap gap-1.5 px-2">
      <span
        v-for="(file, idx) in attachments"
        :key="file"
        class="inline-flex items-center gap-1.5 rounded-full bg-background-primary-default px-2.5 py-1 text-caption-1-medium text-text-secondary shadow-xs"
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

    <!-- 底部悬浮胶囊输入条（52px 高，流式时内部极光晕染 + 流光描边） -->
    <div :class="cx('relative rounded-full p-[1.5px] transition-all', isStreaming ? 'composer-glow' : 'bg-transparent')">
      <div
        class="relative flex h-[52px] items-center gap-2 overflow-visible rounded-full border border-separator-border/70 bg-background-primary-default pl-2 pr-2 shadow-xs"
      >
        <!-- 流式时内部柔和极光光晕 -->
        <div
          v-if="isStreaming"
          class="pointer-events-none absolute inset-0 rounded-full opacity-25 composer-aurora"
          aria-hidden="true"
        />

        <!-- 左侧圆形 + 快捷菜单 -->
        <div class="relative z-10 shrink-0">
          <button
            type="button"
            aria-label="快捷操作"
            class="flex size-9 cursor-pointer items-center justify-center rounded-full bg-ai-chat-composer-add-background text-text-primary transition-colors hover:bg-ai-chat-composer-add-hover-background"
            @click.stop="quickMenuOpen = !quickMenuOpen; modelMenuOpen = false"
          >
            <QiIcon name="QiPlus" cls="size-4" />
          </button>

          <div
            v-if="quickMenuOpen"
            class="absolute bottom-12 left-0 z-30 w-52 rounded-2xl border border-separator-border bg-background-primary-default p-1.5 shadow-lg"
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
          placeholder="向企管 AI 提问…"
          class="relative z-10 h-10 min-w-0 flex-1 border-0 bg-transparent px-1 text-body-2-regular text-text-primary placeholder:text-text-placeholder focus:outline-none"
          @input="emit('update:draft', ($event.target as HTMLInputElement).value)"
          @keydown="onKeydown"
        />

        <!-- 右侧无边框模型文本下拉 -->
        <div class="relative z-10 shrink-0">
          <button
            type="button"
            class="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-2.5 text-caption-1-medium text-text-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary"
            @click.stop="modelMenuOpen = !modelMenuOpen; quickMenuOpen = false"
          >
            <span>{{ currentModel.label }}</span>
            <QiIcon name="QiChevronDown" cls="size-3.5 text-text-tertiary" />
          </button>

          <div
            v-if="modelMenuOpen"
            class="absolute bottom-12 right-0 z-30 w-52 rounded-2xl border border-separator-border bg-background-primary-default p-1.5 shadow-lg"
          >
            <button
              v-for="opt in MODEL_OPTIONS"
              :key="opt.value"
              type="button"
              :class="
                cx(
                  'flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-1.5 text-caption-1-medium transition-colors',
                  opt.value === model
                    ? 'bg-accent-50 text-accent-600 dark:bg-accent-950/60 dark:text-accent-300'
                    : 'text-text-primary hover:bg-background-secondary-default',
                )
              "
              @click="emit('update:model', opt.value); modelMenuOpen = false"
            >
              <span>{{ opt.label }}</span>
              <span class="text-[11px] text-text-tertiary">{{ opt.badge }}</span>
            </button>
          </div>
        </div>

        <!-- 快捷挂载图标钮 -->
        <button
          type="button"
          aria-label="挂载文件"
          title="挂载参考文件"
          class="relative z-10 hidden size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary sm:flex"
          @click="emit('addAttachment')"
        >
          <QiIcon name="QiCloudArrowUp" cls="size-4" />
        </button>

        <!-- 蓝色圆形发送 / 停止钮 -->
        <button
          v-if="isStreaming"
          type="button"
          aria-label="停止生成"
          class="relative z-10 flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-accent-600 text-text-white transition-colors hover:bg-accent-700"
          @click="emit('stop')"
        >
          <QiIcon name="QiPause" cls="size-4" />
        </button>
        <button
          v-else
          type="button"
          aria-label="发送消息"
          :disabled="!draft.trim()"
          class="relative z-10 flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-accent-600 text-text-white transition-colors hover:bg-accent-700 disabled:cursor-not-allowed disabled:opacity-45"
          @click="emit('send')"
        >
          <QiIcon name="QiArrowUp" cls="size-4" />
        </button>
      </div>
    </div>

    <!-- 底部极简状态栏（BoardUI 风格：左上下文源，右推理强度 + 百分比圆环小胶囊） -->
    <div class="mt-2.5 flex items-center justify-between gap-3 px-2 text-caption-1-regular text-text-tertiary">
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="inline-flex cursor-pointer items-center gap-1.5 transition-colors hover:text-text-primary"
          :class="useKnowledgeBase && 'text-text-secondary'"
          @click="emit('update:useKnowledgeBase', !useKnowledgeBase)"
        >
          <QiIcon name="QiArchive" cls="size-3.5" />
          <span>{{ useKnowledgeBase ? "知识库 (3)" : "知识库关" }}</span>
        </button>
        <span class="hidden items-center gap-1.5 sm:inline-flex">
          <QiIcon name="QiFolder" cls="size-3.5" />
          <span>业财与风控</span>
        </span>
      </div>

      <div class="flex items-center gap-2.5">
        <button
          type="button"
          class="inline-flex cursor-pointer items-center gap-1 transition-colors hover:text-text-primary"
          @click="cycleReasoning"
        >
          <span>推理 · {{ currentReasoning.label }}</span>
          <QiIcon name="QiChevronDown" cls="size-3" />
        </button>

        <div class="inline-flex items-center gap-1.5 rounded-full bg-background-secondary-default/90 px-2 py-0.5 text-[11px] font-medium text-text-secondary">
          <svg class="size-3.5 -rotate-90" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="8" cy="8" :r="ringRadius" fill="none" stroke="currentColor" stroke-opacity="0.2" stroke-width="2" />
            <circle
              cx="8"
              cy="8"
              :r="ringRadius"
              fill="none"
              class="stroke-text-secondary transition-[stroke-dashoffset] duration-300"
              stroke-width="2"
              stroke-linecap="round"
              :stroke-dasharray="ringCircumference"
              :stroke-dashoffset="ringOffset"
            />
          </svg>
          <span class="font-mono tabular-nums">{{ contextPercent }}%</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.composer-glow {
  background: linear-gradient(90deg, var(--color-accent-400), var(--color-violet-400), var(--color-accent-500));
  background-size: 200% 100%;
  animation: composer-flow 2.4s linear infinite;
}

.composer-aurora {
  background: linear-gradient(90deg, transparent 20%, var(--color-accent-200) 55%, var(--color-violet-200) 80%, transparent 100%);
}

@keyframes composer-flow {
  0% { background-position: 0% 50%; }
  100% { background-position: 200% 50%; }
}
</style>
