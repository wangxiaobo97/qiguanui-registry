<script setup lang="ts">
import { computed, ref } from "vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";

/**
 * AiComposer —— AI 对话胶囊流光输入条。
 *
 * 支持流式生成态轨道流光边框与停止按钮、模型切换、推理深度切换、
 * 附件/知识库胶囊，以及可选的环形上下文用量指示器。
 */
const props = withDefaults(
  defineProps<{
    modelValue?: string;
    placeholder?: string;
    streaming?: boolean;
    disabled?: boolean;
    models?: string[];
    model?: string;
    reasoning?: boolean;
    contextPercent?: number;
  }>(),
  {
    modelValue: "",
    placeholder: "输入你的问题，Enter 发送，Shift + Enter 换行…",
    streaming: false,
    disabled: false,
    models: () => ["Qiguan-Pro", "Qiguan-Reasoning", "Qiguan-Fast"],
    model: "Qiguan-Pro",
    reasoning: false,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
  "update:model": [value: string];
  "update:reasoning": [value: boolean];
  submit: [text: string];
  stop: [];
  attach: [];
}>();

const focused = ref(false);

const canSubmit = computed(() => !props.disabled && !props.streaming && props.modelValue.trim().length > 0);

const ringDashOffset = computed(() => {
  const pct = Math.min(Math.max(props.contextPercent ?? 0, 0), 100);
  const c = 2 * Math.PI * 7;
  return c - (pct / 100) * c;
});

function onInput(e: Event) {
  emit("update:modelValue", (e.target as HTMLTextAreaElement).value);
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    if (canSubmit.value) {
      emit("submit", props.modelValue.trim());
    }
  }
}

function cycleModel() {
  const idx = props.models.indexOf(props.model);
  const next = props.models[(idx + 1) % props.models.length] ?? props.model;
  emit("update:model", next);
}

function onActionClick() {
  if (props.streaming) {
    emit("stop");
  } else if (canSubmit.value) {
    emit("submit", props.modelValue.trim());
  }
}
</script>

<template>
  <div
    data-slot="ai-composer"
    :class="
      cx(
        'relative rounded-3xl p-[1.5px] transition-all duration-200',
        streaming
          ? 'bg-gradient-to-r from-[#2B82FF] via-[#7C5CFF] to-[#1769FF] shadow-[0_0_24px_-4px_rgba(37,99,235,0.42)]'
          : focused
            ? 'bg-accent-500/70 shadow-sm'
            : 'bg-border-button-default',
      )
    "
  >
    <div class="flex flex-col gap-2 rounded-[22.5px] bg-background-primary-default px-4 py-3">
      <textarea
        :value="modelValue"
        rows="2"
        :disabled="disabled"
        :placeholder="placeholder"
        class="max-h-40 min-h-[44px] w-full resize-none border-0 bg-transparent text-body-regular text-text-primary outline-none placeholder:text-text-tertiary"
        @input="onInput"
        @keydown="onKeydown"
        @focus="focused = true"
        @blur="focused = false"
      />

      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            title="挂载附件或知识库"
            aria-label="挂载附件"
            class="flex size-8 cursor-pointer items-center justify-center rounded-xl text-foreground-icon-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary"
            @click="emit('attach')"
          >
            <QiIcon name="QiPlus" cls="size-4" />
          </button>

          <button
            type="button"
            :aria-pressed="reasoning"
            :class="
              cx(
                'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl px-2.5 text-caption-1-medium transition-colors',
                reasoning
                  ? 'bg-accent-50 text-accent-600 dark:bg-accent-950/70 dark:text-accent-400'
                  : 'text-text-secondary hover:bg-background-secondary-default hover:text-text-primary',
              )
            "
            @click="emit('update:reasoning', !reasoning)"
          >
            <QiIcon name="QiSparkles" cls="size-4" />
            <span>深度推理</span>
          </button>

          <slot name="chips" />
        </div>

        <div class="flex items-center gap-2">
          <span
            v-if="contextPercent !== undefined"
            class="inline-flex items-center gap-1.5 text-caption-1-regular tabular-nums text-text-tertiary"
            :title="`上下文占用 ${contextPercent}%`"
          >
            <svg viewBox="0 0 18 18" class="size-4 -rotate-90" aria-hidden="true">
              <circle cx="9" cy="9" r="7" fill="none" stroke="var(--color-background-tertiary-default)" stroke-width="2.2" />
              <circle
                cx="9"
                cy="9"
                r="7"
                fill="none"
                stroke="var(--color-accent-500)"
                stroke-width="2.2"
                :stroke-dasharray="2 * Math.PI * 7"
                :stroke-dashoffset="ringDashOffset"
                stroke-linecap="round"
              />
            </svg>
            <span>{{ contextPercent }}%</span>
          </span>

          <button
            type="button"
            class="inline-flex h-8 cursor-pointer items-center gap-1 rounded-xl px-2.5 text-caption-1-medium text-text-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary"
            @click="cycleModel"
          >
            <span>{{ model }}</span>
            <QiIcon name="QiChevronDown" cls="size-3.5 text-text-tertiary" />
          </button>

          <button
            type="button"
            :aria-label="streaming ? '停止生成' : '发送消息'"
            :disabled="!streaming && !canSubmit"
            :class="
              cx(
                'flex size-9 cursor-pointer items-center justify-center rounded-full transition-all duration-150',
                streaming
                  ? 'bg-text-primary text-background-primary-default hover:opacity-90'
                  : canSubmit
                    ? 'bg-gradient-to-b from-[#2B82FF] to-[#1769FF] text-white shadow-xs hover:brightness-105'
                    : 'cursor-not-allowed bg-background-secondary-default text-text-tertiary',
              )
            "
            @click="onActionClick"
          >
            <QiIcon :name="streaming ? 'QiPause' : 'QiArrowUp'" cls="size-4" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
