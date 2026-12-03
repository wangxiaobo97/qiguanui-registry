<script setup lang="ts">
import { ref } from "vue";
import Input from "@/components/input/Input.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("input")!;

const name = ref("");
const keyword = ref("");
const account = ref("91320");
const required = ref("");
const disabled = ref("R-2026-0413");

const INSTALL_COMMAND = "把 src/components/input/Input.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<Input
  v-model="name"
  label="客户名称"
  hint="支持模糊匹配，回车即搜索"
  placeholder="请输入客户名称"
/>`;

const CODE_SIZE = `<Input label="规则名称" placeholder="请输入" />              <!-- 36px，默认 -->
<Input size="small" label="关键字" placeholder="客户、订单、规则" /> <!-- 32px -->`;

const CODE_ICON = `<Input v-model="keyword" leading-icon="QiSearch" placeholder="搜索客户…" />`;

const CODE_STATES = `<!-- 必填：标签后有星号 -->
<Input label="规则名称" required placeholder="请输入规则名称" />

<!-- 校验失败：边框转危险色，hint 换成错误文案 -->
<Input
  v-model="account"
  label="对公账号"
  invalid
  hint="账号格式不正确，应为 12-19 位数字"
/>

<!-- 禁用 -->
<Input v-model="code" disabled label="规则编号" />`;
</script>

<template>
  <DocPage slug="input" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="w-[320px]">
        <Input
          v-model="name"
          label="客户名称"
          hint="支持模糊匹配，回车即搜索"
          placeholder="请输入客户名称"
        />
      </div>
    </HeroPreview>

    <InstallBlock slug="input" :deps="[]" />

    <DocSection
      title="基础用法"
      description="标签、输入框、提示三件套，间距在组件内固定，不用外面再补 margin。"
    >
      <Preview>
        <div class="w-[320px]">
          <Input
            v-model="name"
            label="客户名称"
            hint="支持模糊匹配，回车即搜索"
            placeholder="请输入客户名称"
          />
        </div>
      </Preview>
      <CodeBlock :code="CODE_BASE" />
    </DocSection>

    <DocSection
      title="尺寸"
      description="两档：中号 36px（默认，表单主体）、小号 32px（工具栏与表格内联）。高度按 border-box 算，与 Button、Select、DatePicker 完全齐平。"
    >
      <Preview>
        <div class="flex w-[520px] flex-col gap-3">
          <Input label="规则名称" placeholder="请输入" />
          <Input size="small" label="关键字" placeholder="客户、订单、规则" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_SIZE" />
    </DocSection>

    <DocSection
      title="前置图标"
      description="leading-icon 传图标名，尺寸由组件按 size 注入；右侧要放按钮（清除、单位）用 #trailing 插槽。"
    >
      <Preview>
        <div class="w-[320px]">
          <Input v-model="keyword" leading-icon="QiSearch" placeholder="搜索客户…" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_ICON" />
    </DocSection>

    <DocSection
      title="必填、校验与禁用"
      description="required 在标签后加星号；invalid 把边框转成危险色，hint 正好复用成错误文案；disabled 压暗整块。"
    >
      <Preview>
        <div class="flex w-[320px] flex-col gap-3">
          <Input v-model="required" label="规则名称" required placeholder="请输入规则名称" />
          <Input
            v-model="account"
            label="对公账号"
            invalid
            hint="账号格式不正确，应为 12-19 位数字"
          />
          <Input v-model="disabled" disabled label="规则编号" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_STATES" />
    </DocSection>

    <DocSection title="Input" description="继承原生 input 的全部属性与事件，以下只列新增的。">
      <PropsTable
        slug="input"
        component="Input"
        :rows="[
          { name: 'modelValue', type: 'string', default: '&quot;&quot;', description: '输入值，配 v-model。' },
          { name: 'label', type: 'string', description: '上方标签；给了才有对应的 for/id 关联。' },
          { name: 'hint', type: 'string', description: '标签下方的说明，invalid 时当错误文案用。' },
          { name: 'placeholder', type: 'string', description: '占位文本。' },
          { name: 'size', type: '&quot;medium&quot; | &quot;small&quot;', default: '&quot;medium&quot;', description: '36 / 32 px 高。' },
          { name: 'leadingIcon', type: 'string', description: '前置图标名，取自 icons.json，尺寸按 size 注入。' },
          { name: 'trailing 插槽', type: 'slot', description: '右侧插槽，放清除按钮、单位或计数。' },
          { name: 'invalid', type: 'boolean', default: 'false', description: '校验失败态。' },
          { name: 'required', type: 'boolean', default: 'false', description: '标签后加星号，并透传给原生 input。' },
          { name: 'disabled', type: 'boolean', default: 'false', description: '禁用态。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
