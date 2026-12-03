<script setup lang="ts">
import { ref } from "vue";
import Combobox from "@/components/combobox/Combobox.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("combobox")!;

const owner = ref("lin");
const city = ref("");
const plain = ref("");

const PEOPLE = [
  { value: "lin", label: "林可", hint: "售前" },
  { value: "zhao", label: "赵一鸣", hint: "交付" },
  { value: "qian", label: "钱宇", hint: "资金" },
  { value: "sun", label: "孙晓", hint: "售前" },
  { value: "li", label: "李维", hint: "研发" },
];

const CITIES = [
  { value: "sh", label: "上海" },
  { value: "bj", label: "北京" },
  { value: "gz", label: "广州" },
  { value: "sz", label: "深圳" },
  { value: "hz", label: "杭州" },
  { value: "cd", label: "成都" },
];

const INSTALL_COMMAND = "把 src/components/combobox/Combobox.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<Combobox v-model="owner" :items="people" label="负责人" placeholder="搜索姓名" />`;

const CODE_HINT = `<!-- 行尾可以带一小段浅色说明，用来交代部门或区域 -->
<Combobox
  v-model="owner"
  :items="people"
  label="负责人"
  :hint="\`当前：\${owner}\`"
/>`;

const CODE_STATIC = `<!-- 不打字也能选：filterable 关掉，只留点选 -->
<Combobox v-model="city" :items="cities" :filterable="false" label="城市" />`;

const CODE_EMPTY = `<Combobox v-model="v" :items="cities" empty-text="没有这个城市，换个关键词" />`;
</script>

<template>
  <DocPage slug="combobox" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="w-full max-w-[320px]">
        <Combobox v-model="owner" :items="PEOPLE" label="负责人" placeholder="搜索姓名" />
      </div>
    </HeroPreview>

    <InstallBlock slug="combobox" :deps="[]" />

    <DocSection
      title="边打字边筛"
      description="输入即过滤，命中项留在列表里；方向键上下走，回车选中，Esc 收起但保留已选。列表贴整个输入框的宽度展开。"
    >
      <Preview>
        <div class="flex w-full flex-col items-start gap-3">
          <div class="w-full max-w-[320px]">
            <Combobox
              v-model="owner"
              :items="PEOPLE"
              label="负责人"
              :hint="`当前选择：${PEOPLE.find((p) => p.value === owner)?.label ?? '未选择'}`"
            />
          </div>
        </div>
      </Preview>
      <CodeBlock :code="CODE_HINT" />
    </DocSection>

    <DocSection
      title="不打字也能选"
      description="关掉过滤后就是普通下拉：适合选项少而固定、用户不会去搜的字段，比如城市与币种。"
    >
      <Preview>
        <div class="w-full max-w-[320px]">
          <Combobox v-model="city" :items="CITIES" :filterable="false" label="城市" placeholder="选择城市" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_STATIC" />
    </DocSection>

    <DocSection title="空结果与禁用" description="没有匹配项时给一句话，不留白；禁用后整块压暗且不可展开。">
      <Preview>
        <div class="flex w-full flex-col items-start gap-3">
          <div class="w-full max-w-[320px]">
            <Combobox v-model="plain" :items="CITIES" label="搜索无结果时" empty-text="没有这个城市，换个关键词" />
          </div>
          <div class="w-full max-w-[320px]">
            <Combobox v-model="city" :items="CITIES" label="禁用" disabled />
          </div>
        </div>
      </Preview>
      <CodeBlock :code="CODE_EMPTY" />
    </DocSection>

    <DocSection title="Combobox" description="外壳与 Input 同一套，列表与 Select 同一张菜单面。">
      <PropsTable
        slug="combobox"
        component="Combobox"
        :rows="[
          { name: 'modelValue', type: 'string', description: '选中项的值。' },
          { name: 'items', type: '{ value, label, hint? }[]', description: '候选项；hint 显示在行尾。' },
          { name: 'filterable', type: 'boolean', default: 'true', description: '是否按输入过滤。' },
          { name: 'emptyText', type: 'string', default: '&quot;没有匹配项&quot;', description: '无结果时的一句话。' },
          { name: 'label / hint / placeholder', type: 'string', description: '标签、下方说明、占位。' },
          { name: 'size', type: '&quot;medium&quot; | &quot;small&quot;', default: '&quot;medium&quot;', description: '36px 或 32px。' },
          { name: 'disabled / invalid', type: 'boolean', default: 'false', description: '禁用与错误态。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
