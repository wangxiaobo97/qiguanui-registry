<script setup lang="ts">
import { computed, ref } from "vue";
import Select from "@/components/select/Select.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("select")!;

const risk = ref("");
const assignee = ref("cmcc");
const small = ref("");
const required = ref("");
const invalid = ref("bad");

const RISK_ITEMS = [
  { value: "low", label: "低风险" },
  { value: "mid", label: "中风险" },
  { value: "high", label: "高风险" },
];

const PEOPLE = [
  { value: "cmcc", label: "中电鸿信 · 91320…001" },
  { value: "sgcc", label: "国网江苏 · 91320…087" },
  { value: "bank", label: "江苏银行 · 91320…112" },
];

const SIZE_ITEMS = [
  { value: "a", label: "选项一" },
  { value: "b", label: "选项二" },
];

/* 长选项：真实台账里的枚举很少是「低风险」这么短 */
const LONG_ITEMS = [
  { value: "l1", label: "大额转账二次核验（对公账户 · 单笔 500 万元以上）" },
  { value: "l2", label: "异地登录提醒（跨省且为新设备）" },
  { value: "l3", label: "同一 IP 多账户登录（10 分钟内 3 个以上账户）" },
];
const long = ref("l1");
const longLabel = computed(() => LONG_ITEMS.find((i) => i.value === long.value)?.label ?? "");

const INSTALL_COMMAND = "把 src/components/select/Select.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<Select v-model="risk" label="风险等级" placeholder="请选择" :items="[
  { value: 'low', label: '低风险' },
  { value: 'mid', label: '中风险' },
  { value: 'high', label: '高风险' },
]" />`;

const CODE_SIZE = `<Select v-model="v" :items="items" placeholder="请选择" />                 <!-- 36px，默认 -->
<Select v-model="v" size="small" :items="items" placeholder="请选择" /> <!-- 32px -->`;

const CODE_REQUIRED = `<Select v-model="assignee" label="审核人" required :items="people" hint="用于自动分派审核人" />

<Select
  v-model="level"
  label="风险等级"
  invalid
  hint="必须选择一项"
  :items="riskItems"
/>`;

const CODE_DISABLED = `<Select v-model="v" disabled :items="items" placeholder="不可选" />`;

const CODE_LONG = `const items = [
  { value: 'l1', label: '大额转账二次核验（对公账户 · 单笔 500 万元以上）' },
]

<!-- 容器给窄，触发器自己会单行省略；完整值放 hint -->
<Select v-model="long" label="触发规则" :items="items" :hint="currentLabel" />`;
</script>

<template>
  <DocPage slug="select" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="w-[280px]">
        <Select v-model="risk" label="风险等级" placeholder="请选择" :items="RISK_ITEMS" />
      </div>
    </HeroPreview>

    <InstallBlock slug="select" :deps="['reka-ui']" />

    <DocSection
      title="基础用法"
      description="触发器与 Input 同高同圆角。值就是选中项的 value，配 v-model 即可。"
    >
      <Preview>
        <div class="w-[280px]">
          <Select v-model="risk" label="风险等级" placeholder="请选择" :items="RISK_ITEMS" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_BASE" />
    </DocSection>

    <DocSection
      title="尺寸"
      description="两档：medium 36px（默认，表单主体）、small 32px（表格行内与紧凑工具栏）。与 Input、Button 一一对应。"
    >
      <Preview>
        <div class="flex w-[420px] flex-col gap-3">
          <Select v-model="small" placeholder="请选择" :items="SIZE_ITEMS" />
          <Select v-model="risk" size="small" placeholder="请选择" :items="SIZE_ITEMS" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_SIZE" />
    </DocSection>

    <DocSection
      title="必填与校验"
      description="required 在标签后加星号；invalid 把边框转成危险色，hint 正好当错误文案，不用另开一个插槽。"
    >
      <Preview>
        <div class="flex w-[320px] flex-col gap-3">
          <Select
            v-model="assignee"
            label="审核人"
            required
            :items="PEOPLE"
            hint="用于自动分派审核人"
          />
          <Select
            v-model="invalid"
            label="风险等级"
            invalid
            hint="必须选择一项"
            :items="RISK_ITEMS"
          />
          <Select v-model="required" disabled placeholder="不可选" :items="RISK_ITEMS" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_REQUIRED" />
    </DocSection>

    <DocSection
      title="长选项在窄容器里"
      description="触发器单行省略，不会把布局顶开：值那一行是 min-w-0 + truncate，图标 shrink-0 固定不动。被截掉的完整值放 hint，或另给 title 挂悬停。真实台账的枚举常常二三十个字，别指望用户从省略号里猜。"
    >
      <Preview>
        <div class="flex w-[260px] flex-col gap-3">
          <Select v-model="long" label="触发规则" :items="LONG_ITEMS" :hint="longLabel" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_LONG" />
    </DocSection>

    <DocSection title="Select" description="单选下拉；暂不支持分组与搜索，这两块在迁移计划里。">
      <PropsTable
        slug="select"
        component="Select"
        :rows="[
          { name: 'modelValue', type: 'string', description: '选中项的 value，配 v-model。' },
          { name: 'items', type: '{ value: string; label: string }[]', required: true, description: '选项数组。' },
          { name: 'label', type: 'string', description: '上方标签。' },
          { name: 'hint', type: 'string', description: '标签下方说明，invalid 时当错误文案。' },
          { name: 'placeholder', type: 'string', description: '未选中时的占位文本。' },
          { name: 'size', type: '&quot;medium&quot; | &quot;small&quot;', default: '&quot;medium&quot;', description: '36 / 32 px 高。' },
          { name: 'invalid', type: 'boolean', default: 'false', description: '校验失败态。' },
          { name: 'required', type: 'boolean', default: 'false', description: '标签后加星号。' },
          { name: 'disabled', type: 'boolean', default: 'false', description: '禁用态。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
