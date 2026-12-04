<script setup lang="ts">
import StatCard from "@/components/stat-card/StatCard.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("stat-card")!;

const INSTALL_COMMAND = "把 src/components/stat-card/StatCard.vue 与公共文件按路径复制进项目。";

const CODE_GRID = `<div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
  <StatCard label="本月回款" value="¥382.4 万" delta="+12.4%" trend="up" hint="较上月" icon="QiChartColumn" />
  <StatCard label="在跑规则" value="28" delta="+3" trend="up" hint="本周新增" icon="QiFilterFunnel" />
  <StatCard label="待处理事件" value="16" delta="-8" trend="down" hint="较昨日" icon="QiWarningAlert" />
  <StatCard label="平均处置时长" value="42 分钟" hint="目标 30 分钟" icon="QiClock" />
</div>`;

const CODE_PLAIN = `<!-- 没有方向：不传 delta，也不传 trend -->
<StatCard label="当前在线" value="1,284" hint="最近 5 分钟" />`;
</script>

<template>
  <DocPage slug="stat-card" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_GRID" :install-command="INSTALL_COMMAND">
      <div class="grid w-full grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="本月回款"
          value="¥382.4 万"
          delta="+12.4%"
          trend="up"
          hint="较上月"
          icon="QiChartColumn"
        />
        <StatCard label="在跑规则" value="28" delta="+3" trend="up" hint="本周新增" icon="QiFilterFunnel" />
        <StatCard label="待处理事件" value="16" delta="-8" trend="down" hint="较昨日" icon="QiWarningAlert" />
        <StatCard label="平均处置时长" value="42 分钟" hint="目标 30 分钟" icon="QiClock" />
      </div>
    </HeroPreview>

    <InstallBlock slug="stat-card" :deps="[]" />

    <DocSection
      title="只有数字用大字号"
      description="标签、变化量、补充说明全部压到 caption。四个卡并排时，眼睛应该先落在 382.4 万上，而不是先读到「较上月」。"
    >
      <Preview>
        <div class="grid w-full gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="本月回款" value="¥382.4 万" delta="+12.4%" trend="up" hint="较上月" />
          <StatCard label="在跑规则" value="28" delta="+3" trend="up" hint="本周新增" />
          <StatCard label="待处理事件" value="16" delta="-8" trend="down" hint="较昨日" />
          <StatCard label="平均处置时长" value="42 分钟" hint="目标 30 分钟" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_GRID" />
    </DocSection>

    <DocSection
      title="没有方向就别给箭头"
      description="涨用 rose、跌用 lime（中文语境）。但「当前在线人数」这类指标本来就没有好坏方向 —— 不传 delta 就不画那一行，硬给一个绿箭头是编出来的信息。"
    >
      <Preview>
        <div class="grid w-full gap-3 sm:grid-cols-2">
          <StatCard label="当前在线" value="1,284" hint="最近 5 分钟" />
          <StatCard label="规则覆盖率" value="92%" delta="+0.0%" trend="flat" hint="与上周持平" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_PLAIN" />
    </DocSection>

    <DocSection title="StatCard" description="值由页面格式化好再传；卡不认识业务单位，也不做单位换算。">
      <PropsTable slug="stat-card" component="StatCard" />
    </DocSection>
  </DocPage>
</template>
