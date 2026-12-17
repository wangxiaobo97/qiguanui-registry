<script setup lang="ts">
import { ref } from "vue";
import Calendar from "@/components/calendar/Calendar.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("calendar")!;
const selected = ref("2026-12-17");
const EVENTS = [
  { id: "e1", date: "2026-12-17", title: "中电鸿信续约评审", tone: "blue" as const },
  { id: "e2", date: "2026-12-17", title: "风控值班 · 王小雨", tone: "emerald" as const },
  { id: "e3", date: "2026-12-19", title: "Q4 合规审计复核", tone: "amber" as const },
  { id: "e4", date: "2026-12-22", title: "杭州禾木催收跟进", tone: "rose" as const },
];

const CODE = `<Calendar v-model="selected" :events="events" />`;
</script>

<template>
  <DocPage slug="calendar" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE" install-command="把 src/components/calendar/Calendar.vue 复制进项目。">
      <div class="w-full max-w-2xl">
        <Calendar v-model="selected" :events="EVENTS" />
      </div>
    </HeroPreview>

    <InstallBlock slug="calendar" />

    <DocSection title="月视图日程" description="点击任意日期选中并联动右侧议程面板，支持多色事件徽标与一键回到今天。">
      <Preview>
        <div class="w-full max-w-2xl">
          <Calendar v-model="selected" :events="EVENTS" />
        </div>
      </Preview>
      <CodeBlock :code="CODE" />
    </DocSection>

    <PropsTable slug="calendar" />
  </DocPage>
</template>
