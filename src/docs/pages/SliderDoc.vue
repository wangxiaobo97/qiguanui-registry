<script setup lang="ts">
import { ref } from "vue";
import Slider from "@/components/slider/Slider.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("slider")!;

const threshold = ref(60);
const range = ref<number[]>([20, 60]);
const disabled = ref(40);

const INSTALL_COMMAND = "把 src/components/slider/Slider.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<Slider v-model="threshold" label="命中阈值" :min="0" :max="100" />`;

const CODE_RANGE = `<!-- 双端取值：值是数组 -->
<Slider v-model="range" label="金额区间（万元）" :min="0" :max="200" :step="5" />`;

const CODE_HIDE = `<Slider v-model="v" :show-tooltip="false" label="轮询间隔" :min="1" :max="30" />
<!-- 拖动的数值已经在旁边的输入框里显示时，关掉气泡避免重复 -->`;

const CODE_DISABLED = `<Slider v-model="v" disabled label="命中阈值" />`;
</script>

<template>
  <DocPage slug="slider" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="w-full max-w-[420px]">
        <Slider v-model="threshold" label="命中阈值" :min="0" :max="100" />
      </div>
    </HeroPreview>

    <InstallBlock slug="slider" :deps="['reka-ui']" />

    <DocSection
      title="单值"
      description="拖动时值直接写回 v-model，气泡显示当前数值。min / max / step 决定区间与粒度。"
    >
      <Preview>
        <div class="w-full max-w-[420px]">
          <Slider v-model="threshold" label="命中阈值" :min="0" :max="100" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_BASE" />
    </DocSection>

    <DocSection
      title="区间"
      description="值是数组时自动变成双端滑块，两端各带一个气泡；区间滑块请不要给 step=0。"
    >
      <Preview>
        <div class="w-full max-w-[420px]">
          <Slider v-model="range" label="金额区间（万元）" :min="0" :max="200" :step="5" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_RANGE" />
    </DocSection>

    <DocSection
      title="不显示数值"
      description="数值已经在旁边显示（比如和输入框联动）时，把气泡关掉，避免同一个数字出现两次。"
    >
      <Preview>
        <div class="w-full max-w-[420px]">
          <Slider
            v-model="threshold"
            :show-tooltip="false"
            label="轮询间隔"
            :min="1"
            :max="30"
          />
        </div>
      </Preview>
      <CodeBlock :code="CODE_HIDE" />
    </DocSection>

    <DocSection title="禁用" description="禁用后轨道与滑块一起压暗，仍保留当前位置。">
      <Preview>
        <div class="w-full max-w-[420px]">
          <Slider v-model="disabled" disabled label="命中阈值" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_DISABLED" />
    </DocSection>

    <DocSection title="Slider" description="单值与区间共用一套 api，值类型决定形态。">
      <PropsTable
        slug="slider"
        component="Slider"
        :rows="[
          { name: 'modelValue', type: 'number | number[]', default: '0', description: '单值或 [下限, 上限]。' },
          { name: 'min', type: 'number', default: '0', description: '取值下限。' },
          { name: 'max', type: 'number', default: '100', description: '取值上限。' },
          { name: 'step', type: 'number', default: '1', description: '步长。' },
          { name: 'label', type: 'string', description: '控件上方的标签，给了就不必再写 aria-label。' },
          { name: 'showTooltip', type: 'boolean', default: 'true', description: '是否显示数值气泡。' },
          { name: 'disabled', type: 'boolean', default: 'false', description: '禁用态。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
