<script setup lang="ts">
import { ref } from "vue";
import Modal from "@/components/modal/Modal.vue";
import Button from "@/components/button/Button.vue";
import Input from "@/components/input/Input.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("modal")!;

const base = ref(false);
const lg = ref(false);
const danger = ref(false);
const ruleName = ref("");

const INSTALL_COMMAND = "把 src/components/modal/Modal.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<Button @click="open = true">打开弹窗</Button>

<Modal v-model:open="open" title="新建规则">
  表单内容

  <template #footer>
    <Button variant="secondary" @click="open = false">取消</Button>
    <Button @click="open = false">保存</Button>
  </template>
</Modal>`;

const CODE_SIZE = `<Modal v-model:open="open" size="sm" title="sm 400" />
<Modal v-model:open="open" size="md" title="md 480（默认）" />
<Modal v-model:open="open" size="lg" title="lg 640" />
<Modal v-model:open="open" size="xl" title="xl 800" />`;

const CODE_DANGER = `<Modal v-model:open="danger" title="删除这条规则？" size="md">
  删除后不可恢复，关联的历史记录仍会保留。

  <template #footer>
    <Button variant="secondary" @click="danger = false">取消</Button>
    <Button variant="danger" @click="danger = false">执行删除</Button>
  </template>
</Modal>`;
</script>

<template>
  <DocPage slug="modal" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <Button @click="base = true">打开弹窗</Button>
    </HeroPreview>

    <InstallBlock slug="modal" :deps="['reka-ui']" />

    <DocSection
      title="基础弹窗"
      description="三段：标题与关闭、可滚动的内容区、右对齐的操作区。内容再多也只滚中间那段，页脚始终可见。"
    >
      <Preview>
        <Button @click="base = true">打开弹窗</Button>
      </Preview>
      <CodeBlock :code="CODE_BASE" />
    </DocSection>

    <DocSection
      title="尺寸"
      description="四档：sm 400 / md 480（默认）/ lg 640 / xl 800。窄屏下都会退化为视口宽减边距，不需要额外写响应式。"
    >
      <Preview>
        <Button variant="secondary" @click="lg = true">打开 lg 宽度弹窗</Button>
      </Preview>
      <CodeBlock :code="CODE_SIZE" />
    </DocSection>

    <DocSection
      title="危险确认"
      description="不可逆动作用危险按钮收尾，主按钮不是「确定」而是具体动作，例如「执行删除」。"
    >
      <Preview>
        <Button variant="danger" @click="danger = true">删除规则</Button>
      </Preview>
      <CodeBlock :code="CODE_DANGER" />
    </DocSection>

    <DocSection title="Modal" description="受控打开；关闭时把 open 置 false。">
      <PropsTable
        slug="modal"
        component="Modal"
        :rows="[
          { name: 'open', type: 'boolean', default: 'false', description: '是否打开，配 v-model:open。' },
          { name: 'title', type: 'string', description: '标题；也可以用 title 插槽放更复杂的内容。' },
          { name: 'size', type: '&quot;sm&quot; | &quot;md&quot; | &quot;lg&quot; | &quot;xl&quot;', default: '&quot;md&quot;', description: '400 / 480 / 640 / 800 px。' },
          { name: '默认插槽', type: 'slot', description: '内容区，超高时自己滚动。' },
          { name: 'footer 插槽', type: 'slot', description: '操作区，按钮从右往左排。' },
        ]"
      />
    </DocSection>

    <!-- 三个弹窗实例放在页面末尾，避免演示区里出现空的占位 -->
    <Modal v-model:open="base" title="新建规则">
      <div class="flex flex-col gap-4">
        <p class="text-body-regular text-text-secondary">填写后立即生效，可在规则列表里随时停用。</p>
        <Input v-model="ruleName" label="规则名称" placeholder="请输入规则名称" />
      </div>
      <template #footer>
        <Button variant="secondary" @click="base = false">取消</Button>
        <Button @click="base = false">保存</Button>
      </template>
    </Modal>

    <Modal v-model:open="lg" title="批量导入规则" size="lg">
      <div class="flex flex-col gap-4">
        <p class="text-body-regular text-text-secondary">
          支持 xlsx 与 csv，单次上限 5000 行。导入过程不阻塞页面，可在任务列表里看进度。
        </p>
        <div class="h-[180px] rounded-2xl border border-dashed border-border-button-default" />
      </div>
      <template #footer>
        <Button variant="secondary" @click="lg = false">取消</Button>
        <Button @click="lg = false">开始导入</Button>
      </template>
    </Modal>

    <Modal v-model:open="danger" title="删除这条规则？" size="md">
      <p class="text-body-regular text-text-secondary">删除后不可恢复，关联的历史记录仍会保留。</p>
      <template #footer>
        <Button variant="secondary" @click="danger = false">取消</Button>
        <Button variant="danger" @click="danger = false">执行删除</Button>
      </template>
    </Modal>
  </DocPage>
</template>
