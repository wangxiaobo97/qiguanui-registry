<script setup lang="ts">
import { ref } from "vue";
import Steps from "@/components/steps/Steps.vue";
import Button from "@/components/button/Button.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("steps")!;
const current = ref(1);

const ITEMS = [
  { title: "上传数据文件", description: "支持 CSV / Excel" },
  { title: "字段映射", description: "匹配系统台账列" },
  { title: "校验预览", description: "自动识别异常行" },
  { title: "导入完成", description: "生成回执报告" },
];

const CODE = `<Steps v-model:current="current" clickable :items="[
  { title: '上传数据文件', description: '支持 CSV / Excel' },
  { title: '字段映射', description: '匹配系统台账列' },
  { title: '校验预览', description: '自动识别异常行' },
  { title: '导入完成', description: '生成回执报告' },
]" />`;
</script>

<template>
  <DocPage slug="steps" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE" install-command="把 src/components/steps/Steps.vue 复制进项目。">
      <div class="w-full max-w-2xl">
        <Steps v-model:current="current" clickable :items="ITEMS" />
      </div>
    </HeroPreview>

    <InstallBlock slug="steps" />

    <DocSection title="可点击切换" description="开启 clickable 后支持直接点击节点跳转，也可配合上/下一步按钮推进。">
      <Preview>
        <div class="flex w-full flex-col gap-4">
          <Steps v-model:current="current" clickable :items="ITEMS" />
          <div class="flex gap-2">
            <Button variant="secondary" size="small" :disabled="current <= 0" @click="current--">上一步</Button>
            <Button size="small" :disabled="current >= ITEMS.length - 1" @click="current++">下一步</Button>
          </div>
        </div>
      </Preview>
      <CodeBlock :code="CODE" />
    </DocSection>

    <PropsTable slug="steps" />
  </DocPage>
</template>
