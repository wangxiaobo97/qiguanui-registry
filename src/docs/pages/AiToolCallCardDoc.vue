<script setup lang="ts">
import AiToolCallCard from "@/components/ai-tool-call-card/AiToolCallCard.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("ai-tool-call-card")!;

const SAMPLE_ARGS = { eventId: "EV-8839", windowMinutes: 10, includeDeviceGraph: true };
const SAMPLE_RESULT = {
  matchedRules: ["R-1042", "R-1088"],
  linkedAccounts: 37,
  vipCustomersAffected: 3,
  recommendation: "freeze_device_and_notify_csm",
};

const CODE = `<AiToolCallCard
  name="query_risk_event"
  summary="EV-8839 · 命中 2 条规则"
  status="success"
  duration="124ms"
  :args="args"
  :result="result"
  default-open
/>`;
</script>

<template>
  <DocPage slug="ai-tool-call-card" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE" install-command="把 src/components/ai-tool-call-card/AiToolCallCard.vue 复制进项目。">
      <div class="flex w-full max-w-xl flex-col gap-3">
        <AiToolCallCard
          name="query_risk_event"
          summary="EV-8839 · 命中 2 条规则"
          status="success"
          duration="124ms"
          :args="SAMPLE_ARGS"
          :result="SAMPLE_RESULT"
          default-open
        />
        <AiToolCallCard
          name="fetch_device_graph"
          summary="正在拉取设备指纹 8f2c…a1 关联图谱"
          status="running"
        />
      </div>
    </HeroPreview>

    <InstallBlock slug="ai-tool-call-card" />

    <DocSection title="多状态回执" description="支持 running（加载旋转）、success（绿色通过）与 error（红色告警）三种状态。">
      <Preview>
        <div class="flex w-full max-w-xl flex-col gap-2.5">
          <AiToolCallCard name="verify_customer_sla" summary="杭州禾木网络 · 白名单核验通过" status="success" duration="68ms" />
          <AiToolCallCard
            name="push_feishu_alert"
            summary="Webhook 签名校验失败"
            status="error"
            duration="312ms"
            :result="{ error: 'INVALID_SIGNATURE', retryable: true }"
          />
        </div>
      </Preview>
      <CodeBlock :code="CODE" />
    </DocSection>

    <PropsTable slug="ai-tool-call-card" />
  </DocPage>
</template>
