<script setup lang="ts">
import { ref } from "vue";
import AiComposer from "@/components/ai-composer/AiComposer.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { toast } from "@/components/toast/store";
import { getEntry } from "../data";

const entry = getEntry("ai-composer")!;

const text = ref("分析 EV-8839 关联设备在过去 30 天的异常登录路径");
const model = ref("Qiguan-Pro");
const reasoning = ref(true);
const streaming = ref(false);

function onSubmit(val: string) {
  streaming.value = true;
  toast.info(`已发送至 ${model.value}：${val.slice(0, 18)}…`);
  window.setTimeout(() => {
    streaming.value = false;
    text.value = "";
  }, 1800);
}

const CODE = `<AiComposer
  v-model="text"
  v-model:model="model"
  v-model:reasoning="reasoning"
  :streaming="streaming"
  :context-percent="42"
  @submit="onSubmit"
  @stop="streaming = false"
/>`;
</script>

<template>
  <DocPage slug="ai-composer" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE" install-command="把 src/components/ai-composer/AiComposer.vue 复制进项目。">
      <div class="w-full max-w-2xl">
        <AiComposer
          v-model="text"
          v-model:model="model"
          v-model:reasoning="reasoning"
          :streaming="streaming"
          :context-percent="42"
          @submit="onSubmit"
          @stop="streaming = false"
          @attach="toast.info('触发挂载知识库或附件')"
        />
      </div>
    </HeroPreview>

    <InstallBlock slug="ai-composer" />

    <DocSection title="生成中流光态" description="传入 streaming=true 时边框呈现蓝紫流光与柔和扩散光晕，发送钮自动切换为停止钮。">
      <Preview>
        <div class="w-full max-w-2xl">
          <AiComposer
            model-value="正在生成处置报告与规则调优建议…"
            streaming
            model="Qiguan-Reasoning"
            reasoning
            :context-percent="76"
          />
        </div>
      </Preview>
      <CodeBlock :code="CODE" />
    </DocSection>

    <PropsTable slug="ai-composer" />
  </DocPage>
</template>
