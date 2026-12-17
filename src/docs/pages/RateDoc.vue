<script setup lang="ts">
import { ref } from "vue";
import Rate from "@/components/rate/Rate.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("rate")!;
const score = ref(4);
const TEXTS = ["极差", "较差", "一般", "满意", "非常满意"];

const CODE = `<Rate v-model="score" :texts="['极差', '较差', '一般', '满意', '非常满意']" />`;
</script>

<template>
  <DocPage slug="rate" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE" install-command="把 src/components/rate/Rate.vue 复制进项目。">
      <Rate v-model="score" :texts="TEXTS" size="lg" />
    </HeroPreview>

    <InstallBlock slug="rate" />

    <DocSection title="尺寸与只读展示" description="支持 sm / md / lg 三档尺寸，列表页展示历史评分时可加 readonly。">
      <Preview>
        <div class="flex flex-col gap-3">
          <Rate :model-value="5" size="sm" readonly :texts="TEXTS" />
          <Rate v-model="score" size="md" :texts="TEXTS" />
        </div>
      </Preview>
      <CodeBlock :code="CODE" />
    </DocSection>

    <PropsTable slug="rate" />
  </DocPage>
</template>
