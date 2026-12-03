<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from "vue";
import Progress from "@/components/progress/Progress.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("progress")!;

/** 一条会自己往前走的进度，用来看真实的推进感，而不是三个静态数字。 */
const running = ref(18);
let timer: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
  timer = setInterval(() => {
    running.value = running.value >= 100 ? 18 : running.value + 4;
  }, 600);
});

onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
});

const INSTALL_COMMAND = "把 src/components/progress/Progress.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<Progress :value="64" label="数据导入" description="1.2 万条，预计还需 2 分钟" />`;

const CODE_SIZE = `<Progress :value="42" size="sm" />   <!-- 4px -->
<Progress :value="42" size="md" />   <!-- 6px，默认 -->
<Progress :value="42" size="lg" />   <!-- 8px -->`;

const CODE_INDETERMINATE = `<!-- 不知道要多久时用，不要给它一个假的百分比 -->
<Progress is-indeterminate label="校验中" :show-value-label="false" />`;

const CODE_LABEL = `<Progress :value="92" label="规则命中率" />
<Progress :value="92" label="规则命中率" :show-value-label="false" />`;
</script>

<template>
  <DocPage slug="progress" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="w-full max-w-[480px]">
        <Progress :value="64" label="数据导入" description="1.2 万条，预计还需 2 分钟" />
      </div>
    </HeroPreview>

    <InstallBlock slug="progress" :deps="[]" />

    <DocSection
      title="基础用法"
      description="value 是 0–100 的百分比。给了 label 就在上方显示标题，description 是标题下的一句补充。"
    >
      <Preview>
        <div class="flex w-full max-w-[520px] flex-col gap-6">
          <Progress :value="running" label="数据导入" description="1.2 万条，预计还需 2 分钟" />
          <Progress :value="48" label="额度校验" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_BASE" />
    </DocSection>

    <DocSection
      title="三档粗细"
      description="sm 4px 用于表格行内，md 6px 是默认，lg 8px 用于页面顶部的整块任务。"
    >
      <Preview>
        <div class="flex w-full max-w-[520px] flex-col gap-5">
          <Progress :value="42" size="sm" />
          <Progress :value="42" size="md" />
          <Progress :value="42" size="lg" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_SIZE" />
    </DocSection>

    <DocSection
      title="不确定态"
      description="任务确实在推进但无法预估剩余时间时给 is-indeterminate，让它来回扫，不显示百分比。"
    >
      <Preview>
        <div class="w-full max-w-[520px]">
          <Progress is-indeterminate label="校验中" :show-value-label="false" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_INDETERMINATE" />
    </DocSection>

    <DocSection
      title="标签与数值"
      description="有 label 时右侧默认显示百分比；数字已经在正文里说过时关掉，避免同一句话读两遍。"
    >
      <Preview>
        <div class="flex w-full max-w-[520px] flex-col gap-5">
          <Progress :value="92" label="规则命中率" />
          <Progress :value="92" label="规则命中率" :show-value-label="false" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_LABEL" />
    </DocSection>

    <DocSection title="Progress" description="只有线形一种形态；卡片里的单指标需要环形时，等环形版本落地。">
      <PropsTable
        slug="progress"
        component="Progress"
        :rows="[
          { name: 'value', type: 'number', default: '0', description: '0–100 的百分比；max 可改上限。' },
          { name: 'max', type: 'number', default: '100', description: '进度上限。' },
          { name: 'label', type: 'string', description: '进度条上方的标签。' },
          { name: 'description', type: 'string', description: '标签下方的补充说明。' },
          { name: 'showValueLabel', type: 'boolean', description: '是否显示右侧百分比；默认有 label 且不是不确定态时显示。' },
          { name: 'isIndeterminate', type: 'boolean', default: 'false', description: '不确定态，来回扫动。' },
          { name: 'size', type: '&quot;sm&quot; | &quot;md&quot; | &quot;lg&quot;', default: '&quot;md&quot;', description: '4 / 6 / 8 px 高。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
