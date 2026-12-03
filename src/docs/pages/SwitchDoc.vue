<script setup lang="ts">
import { ref } from "vue";
import Switch from "@/components/switch/Switch.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("switch")!;

const auto = ref(true);
const freeze = ref(false);
const sm = ref(true);
const md = ref(true);
const lg = ref(true);
const rect = ref(true);
const disabledOn = ref(true);
const disabledOff = ref(false);

const INSTALL_COMMAND = "把 src/components/switch/Switch.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<Switch v-model="auto" label="开启自动派单" />
<Switch v-model="freeze" label="命中后冻结账户" />`;

const CODE_SIZE = `<Switch v-model="a" size="sm" label="小号" />
<Switch v-model="b" size="md" label="中号（默认）" />
<Switch v-model="c" size="lg" label="大号" />`;

const CODE_SHAPE = `<!-- pill：圆角轨道，页面里默认 -->
<Switch v-model="a" shape="pill" label="圆角轨道" />

<!-- rectangle：方角轨道，用于表格行内与设置面板 -->
<Switch v-model="b" shape="rectangle" label="方角轨道" />`;

const CODE_DISABLED = `<Switch :model-value="true" disabled label="已开启且不可改" />
<Switch :model-value="false" disabled label="已关闭且不可改" />`;
</script>

<template>
  <DocPage slug="switch" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="flex flex-col gap-3">
        <Switch v-model="auto" label="开启自动派单" />
        <Switch v-model="freeze" label="命中后冻结账户" />
      </div>
    </HeroPreview>

    <InstallBlock slug="switch" :deps="['reka-ui']" />

    <DocSection
      title="基础用法"
      description="切换后立即生效，不需要提交。如果一个开关旁边还要放「保存」按钮，说明这里该用复选框。"
    >
      <Preview>
        <div class="flex flex-col gap-3">
          <Switch v-model="auto" label="开启自动派单" />
          <Switch v-model="freeze" label="命中后冻结账户" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_BASE" />
    </DocSection>

    <DocSection
      title="三档尺寸"
      description="sm 28×16、md 42×24（默认）、lg 56×32。设置项列表里统一用 md，单独一行的大设置项可以用 lg。"
    >
      <Preview>
        <div class="flex flex-col gap-3">
          <Switch v-model="sm" size="sm" label="小号" />
          <Switch v-model="md" size="md" label="中号" />
          <Switch v-model="lg" size="lg" label="大号" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_SIZE" />
    </DocSection>

    <DocSection
      title="轨道形状"
      description="pill 是圆的，rectangle 是方角。方角更「工程感」，用在密集的设置面板里比圆角更贴表格线。"
    >
      <Preview>
        <div class="flex flex-col gap-3">
          <Switch v-model="rect" shape="pill" label="圆角轨道" />
          <Switch v-model="md" shape="rectangle" label="方角轨道" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_SHAPE" />
    </DocSection>

    <DocSection title="禁用" description="禁用态保留当前的开关位置，只把整块压暗。">
      <Preview>
        <div class="flex flex-col gap-3">
          <Switch :model-value="true" disabled label="已开启且不可改" />
          <Switch v-model="disabledOff" :disabled="true" label="已关闭且不可改" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_DISABLED" />
    </DocSection>

    <DocSection title="Switch" description="继承原生开关的键盘行为（空格切换）。">
      <PropsTable
        slug="switch"
        component="Switch"
        :rows="[
          { name: 'modelValue', type: 'boolean', default: 'false', description: '开关状态，配 v-model。' },
          { name: 'size', type: '&quot;sm&quot; | &quot;md&quot; | &quot;lg&quot;', default: '&quot;md&quot;', description: '28×16 / 42×24 / 56×32。' },
          { name: 'shape', type: '&quot;pill&quot; | &quot;rectangle&quot;', default: '&quot;pill&quot;', description: '轨道形状。' },
          { name: 'label', type: 'string', description: '可见标签，点击文字也能切换。' },
          { name: 'disabled', type: 'boolean', default: 'false', description: '禁用态。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
