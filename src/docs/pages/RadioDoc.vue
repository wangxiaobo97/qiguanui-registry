<script setup lang="ts">
import { ref } from "vue";
import Radio from "@/components/radio/Radio.vue";
import RadioGroup from "@/components/radio/RadioGroup.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("radio")!;

const channel = ref("im");
const level = ref("md-a");
const small = ref("sm-a");
const withDisabled = ref("im");

const INSTALL_COMMAND = "把 src/components/radio/ 下两个文件与公共文件按路径复制进项目。";

const CODE_BASE = `<RadioGroup v-model="channel" label="通知方式">
  <Radio value="im" label="站内信" />
  <Radio value="mail" label="邮件" />
  <Radio value="sms" label="短信" />
</RadioGroup>`;

const CODE_SIZE = `<RadioGroup v-model="level">
  <Radio value="md-a" label="默认（md，20px）" />
</RadioGroup>

<Radio value="sm-a" size="sm" label="紧凑（sm，16px）" />`;

const CODE_DISABLED = `<RadioGroup v-model="channel" label="通知方式">
  <Radio value="im" label="站内信" />
  <Radio value="mail" label="邮件" disabled />
  <Radio value="sms" label="短信（暂未开放）" disabled />
</RadioGroup>`;
</script>

<template>
  <DocPage slug="radio" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <RadioGroup v-model="channel" label="通知方式">
        <Radio value="im" label="站内信" />
        <Radio value="mail" label="邮件" />
        <Radio value="sms" label="短信" />
      </RadioGroup>
    </HeroPreview>

    <InstallBlock slug="radio" :deps="['reka-ui']" />

    <DocSection
      title="基础用法"
      description="一组必须放在 RadioGroup 里，组上给 label 当这组选项的名字，选项用 value 区分。"
    >
      <Preview>
        <RadioGroup v-model="channel" label="通知方式">
          <Radio value="im" label="站内信" />
          <Radio value="mail" label="邮件" />
          <Radio value="sms" label="短信" />
        </RadioGroup>
      </Preview>
      <CodeBlock :code="CODE_BASE" />
    </DocSection>

    <DocSection
      title="尺寸"
      description="两档：md 20px（默认）、sm 16px。与复选框档位一致，混排时圆点与方框看起来一样大。"
    >
      <Preview>
        <div class="flex flex-col gap-4">
          <RadioGroup v-model="level" label="默认档">
            <Radio value="md-a" label="站内信" />
            <Radio value="md-b" label="邮件" />
          </RadioGroup>
          <RadioGroup v-model="small" label="紧凑档">
            <Radio value="sm-a" size="sm" label="站内信" />
            <Radio value="sm-b" size="sm" label="邮件" />
          </RadioGroup>
        </div>
      </Preview>
      <CodeBlock :code="CODE_SIZE" />
    </DocSection>

    <DocSection
      title="禁用"
      description="整组禁用传在 Group 上，只禁一项传在 Radio 上。禁用的选项仍占位，不要从列表里删掉再重排。"
    >
      <Preview>
        <RadioGroup v-model="withDisabled" label="通知方式">
          <Radio value="im" label="站内信" />
          <Radio value="mail" label="邮件" disabled />
          <Radio value="sms" label="短信（暂未开放）" disabled />
        </RadioGroup>
      </Preview>
      <CodeBlock :code="CODE_DISABLED" />
    </DocSection>

    <DocSection title="RadioGroup" description="管选中值与整组禁用。">
      <PropsTable
        slug="radio"
        component="RadioGroup"
        :rows="[
          { name: 'modelValue', type: 'string', description: '选中项的 value，配 v-model。' },
          { name: 'label', type: 'string', description: '这组选项的名称，读屏会先念它。' },
          { name: 'disabled', type: 'boolean', default: 'false', description: '整组禁用。' },
          { name: '默认插槽', type: 'slot', description: '放 Radio。' },
        ]"
      />
    </DocSection>

    <DocSection title="Radio" description="单个选项，方向键在组内移动选中。">
      <PropsTable
        slug="radio"
        component="Radio"
        :rows="[
          { name: 'value', type: 'string', required: true, description: '组内唯一标识。' },
          { name: 'label', type: 'string', description: '选项文字，点击文字同样选中。' },
          { name: 'size', type: '&quot;md&quot; | &quot;sm&quot;', default: '&quot;md&quot;', description: '20 / 16 px 圆点。' },
          { name: 'disabled', type: 'boolean', default: 'false', description: '禁用单个选项。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
