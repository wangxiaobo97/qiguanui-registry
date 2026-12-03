<script setup lang="ts">
import { ref } from "vue";
import Textarea from "@/components/textarea/Textarea.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("textarea")!;

const INSTALL_COMMAND = "把 src/components/textarea/Textarea.vue 与公共文件按路径复制进项目。";

const note = ref("下周三前把续约方案同步给客户，附件走企微。");
const auto = ref("");

const CODE_BASE = `<Textarea v-model="note" label="跟进备注" :rows="3" />`;

const CODE_COUNT = `<Textarea
  v-model="note"
  label="跟进备注"
  hint="内部可见，客户不会看到"
  :rows="3"
  show-count
  :max-length="200"
/>`;

const CODE_AUTO = `<!-- 从 3 行长起，到 5 行封顶，再长就滚动 -->
<Textarea v-model="auto" label="自动长高" auto-resize :rows="3" :max-rows="5" />`;

const CODE_STATES = `<Textarea label="禁用" disabled model-value="已归档，不可编辑" />
<Textarea label="错误" invalid hint="这一项必填" placeholder="请填写跟进结论" />`;
</script>

<template>
  <DocPage slug="textarea" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="w-[420px]">
        <Textarea v-model="note" label="跟进备注" :rows="3" />
      </div>
    </HeroPreview>

    <InstallBlock slug="textarea" :deps="[]" />

    <DocSection
      title="计数与提示"
      description="hint 在左、计数在右，同一行。计数与 max-length 一起用时自动写成 21/200；不传 max-length 就只显示已输入的长度。"
    >
      <Preview>
        <div class="w-full">
          <Textarea
            v-model="note"
            label="跟进备注"
            hint="内部可见，客户不会看到"
            :rows="3"
            show-count
            :max-length="200"
          />
        </div>
      </Preview>
      <CodeBlock :code="CODE_COUNT" />
    </DocSection>

    <DocSection
      title="自动长高"
      description="随内容逐行长高，到 max-rows 封顶后转为内部滚动。打开它之后原生拖拽把手会被强制关掉 —— 两套高度控制同时开必然打架。"
    >
      <Preview>
        <div class="w-full">
          <Textarea
            v-model="auto"
            label="自动长高"
            placeholder="粘贴一段较长的文本，会逐行长高，到 5 行封顶"
            auto-resize
            :rows="3"
            :max-rows="5"
          />
        </div>
      </Preview>
      <CodeBlock :code="CODE_AUTO" />
    </DocSection>

    <DocSection
      title="禁用与错误"
      description="外壳配方与 Input 完全一致：禁用换灰底、错误换浅红底 + 红字，hint 跟着变红。这样两者在表单里上下相邻时，左右边缘能对齐。"
    >
      <Preview>
        <div class="flex w-full flex-col gap-4">
          <Textarea label="禁用" disabled model-value="已归档，不可编辑" />
          <Textarea label="错误" invalid hint="这一项必填" placeholder="请填写跟进结论" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_STATES" />
    </DocSection>

    <DocSection title="Textarea" description="其余属性（id、name、aria-*）原样落到内部的 textarea 元素上。">
      <PropsTable
        slug="textarea"
        component="Textarea"
        :rows="[
          { name: 'v-model', type: 'string', description: '文本内容。' },
          { name: 'label / hint', type: 'string', description: '标签与下方提示。' },
          { name: 'size', type: '&quot;medium&quot; | &quot;small&quot;', default: '&quot;medium&quot;', description: '内边距与到文字的间距。' },
          { name: 'rows', type: 'number', default: '3', description: '静息行数，也是 auto-resize 的下限。' },
          { name: 'autoResize', type: 'boolean', default: 'false', description: '随内容长高。' },
          { name: 'maxRows', type: 'number', description: 'auto-resize 的上限行数，超过转为滚动。' },
          { name: 'resize', type: '&quot;none&quot; | &quot;vertical&quot;', default: '&quot;vertical&quot;', description: '原生拖拽把手；auto-resize 时忽略。' },
          { name: 'showCount', type: 'boolean', default: 'false', description: '显示字符计数。' },
          { name: 'maxLength', type: 'number', description: '浏览器强制的字数上限，与计数配合。' },
          { name: 'disabled / invalid / required', type: 'boolean', default: 'false', description: '禁用、错误、必填。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
