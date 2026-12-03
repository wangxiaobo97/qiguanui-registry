<script setup lang="ts">
import { ref } from "vue";
import ColorPicker from "@/components/color-picker/ColorPicker.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("color-picker")!;

const brand = ref("#2563eb");
const accent = ref("#16a34a");
const bare = ref("#f97316");

const SWATCHES = ["#2563eb", "#0ea5e9", "#16a34a", "#eab308", "#f97316", "#ef4444", "#a855f7", "#64748b"];

const INSTALL_COMMAND = "把 src/components/color-picker/ColorPicker.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<ColorPicker v-model="brand" label="主题色" />`;

const CODE_SWATCH = `<!-- 色板由调用方给，用品牌自己的那组颜色最省事 -->
<ColorPicker
  v-model="brand"
  label="主题色"
  :swatches="['#2563eb', '#16a34a', '#f97316', '#ef4444']"
/>`;

const CODE_WELL = `<!-- 只有色块，用于表格行内或工具条 -->
<ColorPicker v-model="v" well />
<ColorPicker v-model="v" :allow-custom="false" label="只能从色板选" />`;
</script>

<template>
  <DocPage slug="color-picker" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="w-full max-w-[260px]">
        <ColorPicker v-model="brand" label="主题色" />
      </div>
    </HeroPreview>

    <InstallBlock slug="color-picker" :deps="[]" />

    <DocSection
      title="色板点选"
      description="一格一个常用色，间隔 6px；当前选中那格加一圈强调边。色板是数据，换一组颜色不用改组件。"
    >
      <Preview>
        <div class="flex w-full flex-col items-start gap-4">
          <div class="w-full max-w-[260px]">
            <ColorPicker v-model="brand" label="主题色" :swatches="SWATCHES" :hint="`当前：${brand}`" />
          </div>
        </div>
      </Preview>
      <CodeBlock :code="CODE_SWATCH" />
    </DocSection>

    <DocSection
      title="自定义与色块"
      description="允许自己填：接受 #RGB 与 #RRGGBB，失焦时补成 6 位；填错回退到上一个有效值。只要色块时用 well，行内摆放不成负担。"
    >
      <Preview>
        <div class="flex w-full flex-col items-start gap-4">
          <div class="w-full max-w-[260px]">
            <ColorPicker v-model="accent" label="强调色（可自定义）" />
          </div>
          <div class="flex items-center gap-3">
            <ColorPicker v-model="bare" well />
            <span class="text-body-2-regular text-text-secondary">{{ bare }}</span>
          </div>
        </div>
      </Preview>
      <CodeBlock :code="CODE_WELL" />
    </DocSection>

    <DocSection title="ColorPicker" description="值统一是 6 位 hex，空值与非法值不会写回。">
      <PropsTable
        slug="color-picker"
        component="ColorPicker"
        :rows="[
          { name: 'modelValue', type: 'string', default: '&quot;#2563eb&quot;', description: '#RRGGBB。' },
          { name: 'swatches', type: 'string[]', description: '常用色，点一下即选中。' },
          { name: 'allowCustom', type: 'boolean', default: 'true', description: '是否允许手填色值。' },
          { name: 'well', type: 'boolean', default: 'false', description: '只显示色块的形态。' },
          { name: 'label / hint', type: 'string', description: '标签与下方说明。' },
          { name: 'disabled', type: 'boolean', default: 'false', description: '禁用态。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
