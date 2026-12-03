<script setup lang="ts">
import { ref } from "vue";
import TimeField from "@/components/time-field/TimeField.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("time-field")!;

const start = ref("09:30");
const alarm = ref("07:05:00");
const short = ref("18:00");
const disabled = ref("08:00");

const INSTALL_COMMAND = "把 src/components/time-field/TimeField.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<TimeField v-model="start" label="开始时间" />`;

const CODE_CYCLE = `<!-- 12 小时制多一段上下午；值仍按 24 小时存 -->
<TimeField v-model="alarm" hour-cycle="12" granularity="second" label="闹钟" />`;

const CODE_SIZE = `<TimeField v-model="v" size="small" label="紧凑（32px）" />
<TimeField v-model="v" label="默认（36px）" />`;

const CODE_STATE = `<TimeField v-model="v" disabled label="禁用" />
<TimeField v-model="v" :invalid="true" hint="营业时间需在 9:00 之后" label="错误" />`;
</script>

<template>
  <DocPage slug="time-field" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="w-full max-w-[280px]">
        <TimeField v-model="start" label="开始时间" />
      </div>
    </HeroPreview>

    <InstallBlock slug="time-field" :deps="[]" />

    <DocSection
      title="逐段输入"
      description="焦点落在一段上时整段选中，敲数字直接覆盖；输满两位自动跳到下一段。上下键改当前段，Backspace 清空这一段，左右键在两段之间走。"
    >
      <Preview>
        <div class="flex w-full flex-col items-start gap-4">
          <div class="w-full max-w-[280px]">
            <TimeField v-model="start" label="会议开始" :hint="`当前值 ${start || '未填写'}`" />
          </div>
        </div>
      </Preview>
      <CodeBlock :code="CODE_BASE" />
    </DocSection>

    <DocSection
      title="12 小时制与秒"
      description="hour-cycle=12 时多一段 AM / PM，点它或按 A / P 切换；granularity=second 多一段秒。值始终按 24 小时制存储，换显示制式不丢信息。"
    >
      <Preview>
        <div class="flex w-full flex-col items-start gap-4">
          <div class="w-full max-w-[280px]">
            <TimeField v-model="alarm" :hour-cycle="12" granularity="second" label="闹钟" />
          </div>
        </div>
      </Preview>
      <CodeBlock :code="CODE_CYCLE" />
    </DocSection>

    <DocSection title="两档高度" description="与输入框同一套尺寸：默认 36px，small 32px，用于表格内行内编辑。">
      <Preview>
        <div class="flex w-full flex-col items-start gap-4">
          <div class="w-full max-w-[280px]">
            <TimeField v-model="short" size="small" label="紧凑（32px）" />
          </div>
          <div class="w-full max-w-[280px]">
            <TimeField v-model="short" label="默认（36px）" />
          </div>
        </div>
      </Preview>
      <CodeBlock :code="CODE_SIZE" />
    </DocSection>

    <DocSection title="禁用与错误" description="禁用后各段一起压暗且不可聚焦；错误态沿用输入框的底与说明文字。">
      <Preview>
        <div class="flex w-full flex-col items-start gap-4">
          <div class="w-full max-w-[280px]">
            <TimeField v-model="disabled" disabled label="禁用" />
          </div>
          <div class="w-full max-w-[280px]">
            <TimeField v-model="start" :invalid="true" hint="营业时间需在 9:00 之后" label="错误" />
          </div>
        </div>
      </Preview>
      <CodeBlock :code="CODE_STATE" />
    </DocSection>

    <DocSection title="TimeField" description="段式输入，值以 HH:mm 或 HH:mm:ss 字符串双向绑定。">
      <PropsTable
        slug="time-field"
        component="TimeField"
        :rows="[
          { name: 'modelValue', type: 'string', default: '&quot;&quot;', description: 'HH:mm 或 HH:mm:ss，24 小时制。' },
          { name: 'hourCycle', type: '12 | 24', default: '24', description: '换 12 小时显示，存储不变。' },
          { name: 'granularity', type: '&quot;minute&quot; | &quot;second&quot;', default: '&quot;minute&quot;', description: '是否显示秒。' },
          { name: 'label / hint', type: 'string', description: '字段标签与下方说明。' },
          { name: 'size', type: '&quot;medium&quot; | &quot;small&quot;', default: '&quot;medium&quot;', description: '36px 或 32px。' },
          { name: 'withIcon', type: 'boolean', default: 'true', description: '左侧时钟图标。' },
          { name: 'disabled / invalid', type: 'boolean', default: 'false', description: '禁用与错误态。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
