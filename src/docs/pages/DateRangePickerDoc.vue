<script setup lang="ts">
import { ref } from "vue";
import DateRangePicker from "@/components/date-range-picker/DateRangePicker.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("date-range-picker")!;

const INSTALL_COMMAND = "把 src/components/date-range-picker/DateRangePicker.vue 与公共文件按路径复制进项目。";

const range = ref<[string, string]>(["2026-12-01", "2026-12-31"]);

const CODE_DEMO = `<DateRangePicker v-model="range" label="签约账期" />`;
</script>

<template>
  <DocPage slug="date-range-picker" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_DEMO" :install-command="INSTALL_COMMAND">
      <div class="w-full max-w-[300px]">
        <DateRangePicker v-model="range" label="签约账期" hint="支持左侧快捷账期或手动点选起止日期" />
      </div>
    </HeroPreview>

    <InstallBlock slug="date-range-picker" :deps="['qingicon', 'button']" />

    <DocSection title="紧凑尺寸" description="用于台账筛选栏（FilterBar）与表格上方工具条。">
      <Preview>
        <div class="w-full max-w-[260px]">
          <DateRangePicker v-model="range" size="small" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_DEMO" />
    </DocSection>

    <DocSection title="DateRangePicker">
      <PropsTable slug="date-range-picker" component="DateRangePicker" />
    </DocSection>
  </DocPage>
</template>
