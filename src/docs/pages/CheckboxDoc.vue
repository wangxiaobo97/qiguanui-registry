<script setup lang="ts">
import { ref } from "vue";
import Checkbox from "@/components/checkbox/Checkbox.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("checkbox")!;

const auto = ref(true);
const notify = ref(false);
const all = ref<boolean | "indeterminate">("indeterminate");
const md = ref(true);
const sm = ref(true);
const disabledOn = ref(true);
const disabledOff = ref(false);

const INSTALL_COMMAND = "把 src/components/checkbox/Checkbox.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<Checkbox v-model="auto">自动派单</Checkbox>
<Checkbox v-model="notify">命中后通知责任人</Checkbox>`;

const CODE_INDETERMINATE = `<!-- 部分选中：父项用它表达「子项有的选有的没选」 -->
<Checkbox v-model="all">全部规则</Checkbox>

// 在 <script setup> 里：
const all = ref<boolean | "indeterminate">("indeterminate")`;

const CODE_SIZE = `<Checkbox v-model="md">默认（md，20px 方框）</Checkbox>
<Checkbox v-model="sm" size="sm">紧凑（sm，16px 方框）</Checkbox>`;

const CODE_DISABLED = `<Checkbox :model-value="true" disabled>已选且不可改</Checkbox>
<Checkbox :model-value="false" disabled>未选且不可改</Checkbox>`;
</script>

<template>
  <DocPage slug="checkbox" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="flex flex-col gap-2">
        <Checkbox v-model="auto">自动派单</Checkbox>
        <Checkbox v-model="notify">命中后通知责任人</Checkbox>
      </div>
    </HeroPreview>

    <InstallBlock slug="checkbox" :deps="['reka-ui']" />

    <DocSection
      title="基础用法"
      description="文字就是标签，点文字同样切换。受控用 v-model，值只有 true 与 false。"
    >
      <Preview>
        <div class="flex flex-col gap-2">
          <Checkbox v-model="auto">自动派单</Checkbox>
          <Checkbox v-model="notify">命中后通知责任人</Checkbox>
        </div>
      </Preview>
      <CodeBlock :code="CODE_BASE" />
    </DocSection>

    <DocSection
      title="部分选中"
      description="用于「全选」父项：子项有的选有的没选时，父项显示一条横线而不是勾。它只是视觉状态，实际值仍由你的状态决定。"
    >
      <Preview>
        <Checkbox v-model="all">全部规则</Checkbox>
      </Preview>
      <CodeBlock :code="CODE_INDETERMINATE" />
    </DocSection>

    <DocSection
      title="尺寸"
      description="两档：md 20px 方框（默认，表单里用）、sm 16px（表格行内与紧凑列表用）。"
    >
      <Preview>
        <Checkbox v-model="md">默认（md）</Checkbox>
        <Checkbox v-model="sm" size="sm">紧凑（sm）</Checkbox>
      </Preview>
      <CodeBlock :code="CODE_SIZE" />
    </DocSection>

    <DocSection title="禁用" description="只读态保留勾选结果，把文字与方框一起压暗。">
      <Preview>
        <Checkbox :model-value="true" disabled>已选且不可改</Checkbox>
        <Checkbox v-model="disabledOff" :disabled="true">未选且不可改</Checkbox>
      </Preview>
      <CodeBlock :code="CODE_DISABLED" />
    </DocSection>

    <DocSection title="Checkbox" description="继承原生 input[type=checkbox] 的行为，标签走默认插槽。">
      <PropsTable
        slug="checkbox"
        component="Checkbox"
        :rows="[
          { name: 'modelValue', type: 'boolean | &quot;indeterminate&quot;', default: 'false', description: '选中状态；indeterminate 是半选的视觉态。' },
          { name: 'size', type: '&quot;md&quot; | &quot;sm&quot;', default: '&quot;md&quot;', description: '20 / 16 px 方框。' },
          { name: 'disabled', type: 'boolean', default: 'false', description: '禁用态，不可点击。' },
          { name: '默认插槽', type: 'slot', description: '可见标签，点击它会一起切换。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
