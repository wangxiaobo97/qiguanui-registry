<script setup lang="ts">
import FunnelChartCard from "@/components/funnel-chart-card/FunnelChartCard.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("funnel-chart-card")!;

const STAGES = [
  { label: "触发风险告警", value: 2443, displayValue: "2,443 起" },
  { label: "策略自动拦截", value: 1662, displayValue: "1,662 起" },
  { label: "人工复核确认", value: 1120, displayValue: "1,120 起" },
  { label: "处置闭环归档", value: 986, displayValue: "986 起" },
];

const CODE = `<FunnelChartCard
  title="风险处置闭环漏斗"
  description="近 30 天告警到闭环转化率"
  :stages="stages"
/>`;
</script>

<template>
  <DocPage slug="funnel-chart-card" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE" install-command="把 src/components/funnel-chart-card/FunnelChartCard.vue 复制进项目。">
      <div class="w-full max-w-xl">
        <FunnelChartCard title="风险处置闭环漏斗" description="近 30 天告警到闭环转化率" :stages="STAGES" />
      </div>
    </HeroPreview>

    <InstallBlock slug="funnel-chart-card" />

    <DocSection title="自动计算转化率" description="右上角自动汇总首尾总转化率，每一步自动计算较上步留存比例。">
      <Preview>
        <div class="w-full max-w-xl">
          <FunnelChartCard title="商机转化漏斗" description="Q4 大客户推进进度" :stages="STAGES" />
        </div>
      </Preview>
      <CodeBlock :code="CODE" />
    </DocSection>

    <PropsTable slug="funnel-chart-card" />
  </DocPage>
</template>
