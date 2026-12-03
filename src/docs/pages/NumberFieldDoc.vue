<script setup lang="ts">
import { ref } from "vue";
import NumberField from "@/components/number-field/NumberField.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("number-field")!;

const seats = ref(5);
const atMin = ref(1);
const atMax = ref(50);
const small = ref(3);
const locked = ref(12);

const INSTALL_COMMAND = "把 src/components/number-field/NumberField.vue 按路径复制进项目。";

const CODE_BASE = `<NumberField v-model="seats" label="席位数" :min="1" :max="50" />`;

const CODE_LIMITS = `<!-- 到边界那一侧的按钮自动禁用；按住步进按钮会连续走 -->
<NumberField v-model="atMin" label="已到下限" :min="1" :max="50" />
<NumberField v-model="atMax" label="已到上限" :min="1" :max="50" />`;

const CODE_SIZE = `<NumberField v-model="v" size="small" label="紧凑（32px）" />
<NumberField v-model="v" label="默认（36px）" />`;

const CODE_STATE = `<NumberField v-model="v" disabled label="禁用" />
<NumberField v-model="v" :invalid="true" hint="必须在 1 到 50 之间" label="错误" />`;
</script>

<template>
  <DocPage slug="number-field" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="w-full max-w-[320px]">
        <NumberField v-model="seats" label="席位数" :min="1" :max="50" />
      </div>
    </HeroPreview>

    <InstallBlock slug="number-field" :deps="[]" />

    <DocSection
      title="步进与边界"
      description="加减按钮到边界自动禁用，不是点了再纠正。按住不放会先等 400ms 再连续步进，与桌面端输入框的手感一致。"
    >
      <Preview>
        <div class="flex w-full flex-col items-center gap-3">
          <div class="w-full max-w-[320px]">
            <NumberField v-model="atMin" label="已到下限" :min="1" :max="50" />
          </div>
          <div class="w-full max-w-[320px]">
            <NumberField v-model="atMax" label="已到上限" :min="1" :max="50" />
          </div>
        </div>
      </Preview>
      <CodeBlock :code="CODE_LIMITS" />
    </DocSection>

    <DocSection title="两档高度" description="与输入框同一套尺寸：默认 36px，small 32px，常用于表格内的行内编辑。">
      <Preview>
        <div class="flex w-full flex-col items-center gap-3">
          <div class="w-full max-w-[320px]">
            <NumberField v-model="small" size="small" label="紧凑（32px）" :min="0" :max="20" />
          </div>
          <div class="w-full max-w-[320px]">
            <NumberField v-model="seats" label="默认（36px）" :min="1" :max="50" />
          </div>
        </div>
      </Preview>
      <CodeBlock :code="CODE_SIZE" />
    </DocSection>

    <DocSection title="禁用与错误" description="禁用后按钮与输入一起压暗；错误态沿用输入框的红底与提示文案。">
      <Preview>
        <div class="flex w-full flex-col items-center gap-3">
          <div class="w-full max-w-[320px]">
            <NumberField v-model="locked" disabled label="禁用" />
          </div>
          <div class="w-full max-w-[320px]">
            <NumberField
              v-model="locked"
              :invalid="true"
              hint="必须在 1 到 50 之间"
              label="错误"
            />
          </div>
        </div>
      </Preview>
      <CodeBlock :code="CODE_STATE" />
    </DocSection>

    <DocSection
      title="NumberField"
      description="输入与步进共用同一个值；失焦时把越界或空值纠正回边界。"
    >
      <PropsTable
        slug="number-field"
        component="NumberField"
        :rows="[
          { name: 'modelValue', type: 'number', default: '0', description: '当前值，越界会被夹到 min / max。' },
          { name: 'min', type: 'number', default: '0', description: '下限，到位后减号禁用。' },
          { name: 'max', type: 'number', default: '9999', description: '上限，到位后加号禁用。' },
          { name: 'step', type: 'number', default: '1', description: '点一次、按一次方向键走的量。' },
          { name: 'label', type: 'string', description: '字段标签。' },
          { name: 'hint', type: 'string', description: '标签下方的说明，错误态变红。' },
          { name: 'size', type: '&quot;medium&quot; | &quot;small&quot;', default: '&quot;medium&quot;', description: '36px 或 32px。' },
          { name: 'hideSteppers', type: 'boolean', default: 'false', description: '隐藏加减按钮，方向键仍可步进。' },
          { name: 'disabled', type: 'boolean', default: 'false', description: '禁用态。' },
          { name: 'invalid', type: 'boolean', default: 'false', description: '错误态。' },
          { name: 'leadingIcon', type: 'string', description: '输入框左侧图标名。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
