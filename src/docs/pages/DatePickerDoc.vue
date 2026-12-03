<script setup lang="ts">
import { ref } from "vue";
import DatePicker from "@/components/date-picker/DatePicker.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("date-picker")!;

const due = ref("2026-12-18");
const empty = ref("");
const locked = ref("2026-11-30");
const bounded = ref("2026-12-10");

const INSTALL_COMMAND = "把 src/components/date-picker/DatePicker.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<DatePicker v-model="due" label="交付日期" />`;

const CODE_COMMIT = `<!-- 选择先落在待定值上，点「应用」才写回，点「取消」或外面就丢弃 -->
<DatePicker v-model="due" label="签约日期" :hint="\`当前：\${due || '未选择'}\`" />`;

const CODE_RANGE = `<!-- 限定可选范围，越界的日子直接不可点 -->
<DatePicker v-model="d" :min="'2026-12-01'" :max="'2026-12-31'" label="本月内" />`;

const CODE_SIZE = `<DatePicker v-model="v" size="small" label="紧凑（32px）" />
<DatePicker v-model="v" disabled label="禁用" />`;
</script>

<template>
  <DocPage slug="date-picker" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="w-full max-w-[260px]">
        <DatePicker v-model="due" label="交付日期" />
      </div>
    </HeroPreview>

    <InstallBlock slug="date-picker" :deps="['@internationalized/date']" />

    <DocSection
      title="先选后应用"
      description="点日期只是选中，底部先显示待定值；点「应用」才写回 v-model。想反悔就点取消或直接点外面，字段保持原样。"
    >
      <Preview>
        <div class="w-full max-w-[260px]">
          <DatePicker v-model="due" label="签约日期" :hint="`当前：${due || '未选择'}`" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_COMMIT" />
    </DocSection>

    <DocSection
      title="限定可选范围"
      description="min / max 之外的日子直接禁用，翻到那几个月也不会给出可点的假象。"
    >
      <Preview>
        <div class="w-full max-w-[260px]">
          <DatePicker v-model="bounded" min="2026-12-01" max="2026-12-31" label="本月内" hint="只允许 12 月" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_RANGE" />
    </DocSection>

    <DocSection title="尺寸与空态" description="没选时显示占位而不是空格；禁用后整块压暗且不可展开。">
      <Preview>
        <div class="flex w-full flex-col items-start gap-4">
          <div class="w-full max-w-[260px]">
            <DatePicker v-model="empty" size="small" label="紧凑（32px）" />
          </div>
          <div class="w-full max-w-[260px]">
            <DatePicker v-model="locked" disabled label="禁用" />
          </div>
        </div>
      </Preview>
      <CodeBlock :code="CODE_SIZE" />
    </DocSection>

    <DocSection title="DatePicker" description="值是与表单一致的 YYYY-MM-DD 字符串。">
      <PropsTable
        slug="date-picker"
        component="DatePicker"
        :rows="[
          { name: 'modelValue', type: 'string', description: 'YYYY-MM-DD；空串表示未选。' },
          { name: 'label / hint / placeholder', type: 'string', description: '标签、下方说明、空态文案。' },
          { name: 'min / max', type: 'string', description: '可选范围（含端点），越界禁用。' },
          { name: 'size', type: '&quot;medium&quot; | &quot;small&quot;', default: '&quot;medium&quot;', description: '36px 或 32px。' },
          { name: 'disabled', type: 'boolean', default: 'false', description: '禁用态。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
