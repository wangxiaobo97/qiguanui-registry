<script setup lang="ts">
import { ref } from "vue";
import AiThinkingCard, { type ThinkingStep } from "@/components/ai-thinking-card/AiThinkingCard.vue";
import Button from "@/components/button/Button.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("ai-thinking-card")!;

const status = ref<"thinking" | "done">("done");

const STEPS: ThinkingStep[] = [
  { id: "1", label: "检索近 30 天高危风险事件", detail: "命中 EV-8839、EV-8842 等 6 条关联样本", status: "done", duration: "0.4s" },
  { id: "2", label: "交叉比对设备指纹与规则阈值", detail: "规则 R-1042 在 8 分钟内触发 37 次异常登录", status: "done", duration: "0.9s" },
  { id: "3", label: "生成处置建议与影响面评估", detail: "建议封禁设备并保留 3 个白名单大客户账号", status: "done", duration: "1.1s" },
];

const LIVE_STEPS: ThinkingStep[] = [
  { id: "1", label: "检索规则命中明细", detail: "已加载近 7 天 2,443 条记录", status: "done", duration: "0.3s" },
  { id: "2", label: "评估阈值上调后的误报率变化", detail: "正在运行历史样本回放…", status: "running" },
  { id: "3", label: "输出灰度发布建议", status: "pending" },
];

const CODE = `<AiThinkingCard
  status="done"
  duration="2.4 秒"
  :steps="steps"
  summary="已完成设备画像与规则回放分析，结论如下："
  default-open
/>`;
</script>

<template>
  <DocPage slug="ai-thinking-card" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE" install-command="把 src/components/ai-thinking-card/AiThinkingCard.vue 复制进项目。">
      <div class="flex w-full max-w-xl flex-col gap-3">
        <div class="flex items-center gap-2">
          <Button size="small" :variant="status === 'done' ? 'primary' : 'secondary'" @click="status = 'done'">
            已完成态
          </Button>
          <Button size="small" :variant="status === 'thinking' ? 'primary' : 'secondary'" @click="status = 'thinking'">
            思考中态
          </Button>
        </div>

        <AiThinkingCard
          :status="status"
          duration="2.4 秒"
          :steps="status === 'thinking' ? LIVE_STEPS : STEPS"
          :summary="status === 'done' ? '已完成设备画像与历史规则回放分析，关键推导步骤如下：' : undefined"
          default-open
        />
      </div>
    </HeroPreview>

    <InstallBlock slug="ai-thinking-card" />

    <DocSection title="默认折叠回看" description="回答生成完毕后可默认折叠为单行摘要，点击随时展开复盘推理链路。">
      <Preview>
        <div class="w-full max-w-xl">
          <AiThinkingCard status="done" duration="1.8 秒" :steps="STEPS" />
        </div>
      </Preview>
      <CodeBlock :code="CODE" />
    </DocSection>

    <PropsTable slug="ai-thinking-card" />
  </DocPage>
</template>
