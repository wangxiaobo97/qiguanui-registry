<script setup lang="ts">
import BarListCard from "@/components/bar-list-card/BarListCard.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("bar-list-card")!;

const ITEMS = [
  { name: "R-1042 同设备多账号登录", value: 1284, hint: "账号安全" },
  { name: "R-1088 异地大额提现核验", value: 842, hint: "资金风控" },
  { name: "R-1015 频繁改绑手机号", value: 536, hint: "账号安全" },
  { name: "R-1102 团伙注册聚集识别", value: 318, hint: "反欺诈" },
];

const CODE = `<BarListCard
  title="高频命中规则 Top4"
  description="近 30 天命中次数与占比"
  :items="items"
/>`;
</script>

<template>
  <DocPage slug="bar-list-card" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE" install-command="把 src/components/bar-list-card/BarListCard.vue 复制进项目。">
      <div class="w-full max-w-xl">
        <BarListCard title="高频命中规则 Top4" description="近 30 天命中次数与占比" :items="ITEMS" />
      </div>
    </HeroPreview>

    <InstallBlock slug="bar-list-card" />

    <DocSection title="多语义配色" description="通过 tone 切换 blue / emerald / violet / amber 柔和底条。">
      <Preview>
        <div class="w-full max-w-xl">
          <BarListCard title="渠道营收占比" description="本季度签约额分布" tone="emerald" :items="ITEMS" />
        </div>
      </Preview>
      <CodeBlock :code="CODE" />
    </DocSection>

    <PropsTable slug="bar-list-card" />
  </DocPage>
</template>
