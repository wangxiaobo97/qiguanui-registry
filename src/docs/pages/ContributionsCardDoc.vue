<script setup lang="ts">
import ContributionsCard, { type ContributionCell } from "@/components/contributions-card/ContributionsCard.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("contributions-card")!;

const CELLS: ContributionCell[] = Array.from({ length: 126 }, (_, i) => {
  const level = ((i * 7 + (i % 5) * 3) % 5) as 0 | 1 | 2 | 3 | 4;
  const month = Math.floor(i / 28) + 8;
  const day = (i % 28) + 1;
  return {
    date: `2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    count: level * 14 + (i % 7),
    level,
  };
});

const METRICS = [
  { label: "累计拦截", value: "9.4万" },
  { label: "峰值并发", value: "562/s" },
  { label: "最长稳定运行", value: "62 天" },
  { label: "自动处置率", value: "68.4%" },
];

const CODE = `<ContributionsCard
  title="风控与 AI 活跃度"
  total="958"
  delta="+14.8%"
  tone="violet"
  :metrics="metrics"
  :cells="cells"
/>`;
</script>

<template>
  <DocPage slug="contributions-card" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE" install-command="把 src/components/contributions-card/ContributionsCard.vue 复制进项目。">
      <div class="w-full max-w-2xl">
        <ContributionsCard title="风控与 AI 活跃度" total="958" delta="+14.8%" tone="violet" :metrics="METRICS" :cells="CELLS" />
      </div>
    </HeroPreview>

    <InstallBlock slug="contributions-card" />

    <DocSection title="多色系切换" description="支持 violet / emerald / blue 三档语义色阶，悬停任意色块查看当日明细。">
      <Preview>
        <div class="w-full max-w-2xl">
          <ContributionsCard title="团队审批贡献" total="1,284" delta="+8.2%" tone="emerald" :metrics="METRICS" :cells="CELLS" />
        </div>
      </Preview>
      <CodeBlock :code="CODE" />
    </DocSection>

    <PropsTable slug="contributions-card" />
  </DocPage>
</template>
