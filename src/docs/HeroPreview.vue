<script setup lang="ts">
import { ref } from "vue";
import Button from "@/components/button/Button.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import CodeBlock from "./CodeBlock.vue";

/**
 * 首屏示例 —— 固定 min-h-[327px]，左上角「预览 / 代码」，右上角复制。
 *
 * 固定高度是必要的：切预览与代码时若高度自由变化，页面会跳，而这里正是首屏。
 */
const props = defineProps<{
  code: string;
  installCommand: string;
}>();

const tab = ref<"preview" | "code">("preview");
const copied = ref(false);

async function copyCommand() {
  try {
    await navigator.clipboard.writeText(props.installCommand);
  } catch {
    return;
  }
  copied.value = true;
  setTimeout(() => (copied.value = false), 1800);
}
</script>

<template>
  <section id="预览" class="flex scroll-mt-14 flex-col gap-4 pt-4">
    <div class="flex items-center justify-between gap-2">
      <div class="flex flex-1 items-center justify-start">
        <!-- 分段控件用库自己的实现：轨底、白色滑块、6px 圆角，与参考站同一套数值 -->
        <div class="relative inline-flex items-start gap-0.5 rounded-2lg bg-segmented-control-background p-1">
          <button
            v-for="item in [
              { value: 'preview', label: '预览' },
              { value: 'code', label: '代码' },
            ]"
            :key="item.value"
            type="button"
            role="tab"
            :aria-selected="tab === item.value"
            :class="[
              'relative z-10 inline-flex cursor-pointer items-center justify-center rounded-md px-2.5 py-1 text-center whitespace-nowrap transition-colors duration-200 ease outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
              tab === item.value
                ? 'bg-background-primary-default text-body-medium text-text-primary shadow-xs'
                : 'text-body-regular text-text-tertiary hover:text-text-secondary',
            ]"
            @click="tab = item.value as 'preview' | 'code'"
          >
            {{ item.label }}
          </button>
        </div>
      </div>

      <div class="flex flex-1 items-center justify-end gap-2">
        <Button :leading-icon="copied ? 'QiCharCheck' : 'QiCopy'" @click="copyCommand">
          {{ copied ? "已复制" : "复制安装命令" }}
        </Button>
      </div>
    </div>

    <!-- data-hero-card / data-hero-body 给截图脚本当锚点：缩略图只截组件本身，不连边框一起截。 -->
    <div
      data-hero-card
      class="flex min-h-[327px] items-center justify-center rounded-3xl border border-border-component-detail-container p-8"
    >
      <!--
        w-full 不能省：外层是 justify-center 的 flex，这一层作为 flex item 只按内容收缩，
        里面写 w-full 的示例（滑块、表格）会跟着塌成内容宽度 —— 之前滑块只有 70px 宽。
      -->
      <div v-if="tab === 'preview'" data-hero-body class="flex w-full flex-wrap items-center justify-center gap-3">
        <slot />
      </div>
      <div v-else class="w-full">
        <CodeBlock :code="code" />
      </div>
    </div>
  </section>
</template>
