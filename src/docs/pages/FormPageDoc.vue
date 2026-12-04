<script setup lang="ts">
import { computed, ref } from "vue";
import FormPage from "@/components/form-page/FormPage.vue";
import FormSection from "@/components/form-page/FormSection.vue";
import Input from "@/components/input/Input.vue";
import Select from "@/components/select/Select.vue";
import Textarea from "@/components/textarea/Textarea.vue";
import Switch from "@/components/switch/Switch.vue";
import Panel from "@/components/panel/Panel.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("form-page")!;

const INSTALL_COMMAND = "把 src/components/form-page/ 下的 FormPage.vue、FormSection.vue 一起装进项目。";

const name = ref("同一设备 10 分钟内多账号登录");
const scene = ref("账号安全");
const note = ref("");
const review = ref(true);
const saved = ref(false);

const sceneItems = [
  { value: "账号安全", label: "账号安全" },
  { value: "资金风险", label: "资金风险" },
  { value: "团伙识别", label: "团伙识别" },
];

const checks = computed(() => [
  { label: "规则名称已填写", done: name.value.trim().length > 0 },
  { label: "已选择场景", done: scene.value !== "" },
]);
const ready = computed(() => checks.value.every((check) => check.done));

const CODE_BASIC = `<FormPage
  title="新建规则"
  description="规则决定哪些行为会被拦下来。"
  back-href="/?view=tpl&t=rules"
  back-label="规则台账"
  submit-label="创建并启用"
  :submit-disabled="!ready"
  @submit="submit"
  @cancel="back"
>
  <FormSection :index="1" title="基本信息" description="名称会出现在事件详情里">
    <Input v-model="name" label="规则名称" required />
    <Select v-model="scene" label="所属场景" :items="sceneItems" />
  </FormSection>

  <FormSection :index="2" title="判定条件">
    …
  </FormSection>

  <template #aside>
    <Panel title="提交前检查">…</Panel>
  </template>
</FormPage>`;

const CODE_ASIDE = `<!-- #aside 出现时自动变成两栏，窄屏回落成一栏 -->
<FormPage title="…">
  <FormSection …>…</FormSection>
  <template #aside>
    <Panel title="预计影响">…</Panel>
  </template>
</FormPage>`;
</script>

<template>
  <DocPage slug="form-page" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASIC" :install-command="INSTALL_COMMAND">
      <FormPage
        class="w-full"
        title="新建规则"
        description="规则决定哪些行为会被拦下来。填完在右侧看预计影响，再决定阈值。"
        back-href="?view=docs&p=record-table"
        back-label="规则台账"
        submit-label="创建并启用"
        cancel-label="取消"
        :submit-disabled="!ready"
        @submit="saved = true"
      >
        <FormSection :index="1" title="基本信息" description="名称会出现在事件详情和通知里">
          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input v-model="name" label="规则名称" required />
            <Select v-model="scene" label="所属场景" :items="sceneItems" />
          </div>
        </FormSection>

        <FormSection :index="2" title="备注" description="给下一个接手的人看">
          <Textarea v-model="note" label="说明" :rows="3" placeholder="与哪条规则互斥、为什么要调整阈值" />
        </FormSection>

        <template #aside>
          <Panel title="提交前检查">
            <ul class="flex flex-col gap-2">
              <li v-for="check in checks" :key="check.label" class="flex items-center gap-2">
                <QiIcon
                  :name="check.done ? 'QiCharCheck' : 'QiCharMultiply'"
                  :cls="check.done ? 'size-3.5 text-status-lime-text' : 'size-3.5 text-text-tertiary'"
                />
                <span
                  :class="check.done ? 'text-body-2-regular text-text-secondary' : 'text-body-2-regular text-text-tertiary'"
                >
                  {{ check.label }}
                </span>
              </li>
            </ul>
          </Panel>

          <Panel title="通知">
            <div class="flex items-center justify-between gap-3">
              <span class="text-body-2-regular text-text-secondary">命中后推送到飞书</span>
              <Switch v-model="review" size="sm" aria-label="命中后推送到飞书" />
            </div>
          </Panel>
        </template>

        <template #note>
          <span class="text-caption-1-regular" :class="saved ? 'text-status-lime-text' : 'text-text-tertiary'">
            {{ saved ? "已提交审核，等待复核。" : "带 * 的为必填项" }}
          </span>
        </template>
      </FormPage>
    </HeroPreview>

    <InstallBlock slug="form-page" :deps="[]" />

    <DocSection
      title="分组要带序号"
      description="长表单从上往下滚时，序号是唯一能让人知道自己填到第几段的东西。内边距给 20 而不是 16 —— 控件比表格矮，留窄了会挤成一团。"
    >
      <Preview>
        <FormSection class="w-full max-w-[560px]" :index="1" title="基本信息" description="名称会出现在事件详情里">
          <Input label="规则名称" placeholder="同一设备 10 分钟内多账号登录" />
        </FormSection>
      </Preview>
      <CodeBlock
        code="<FormSection :index=&quot;1&quot; title=&quot;基本信息&quot; description=&quot;名称会出现在事件详情里&quot;>
  <Input label=&quot;规则名称&quot; />
</FormSection>"
      />
    </DocSection>

    <DocSection
      title="右栏：改一个数会怎样"
      description="整页表单相对抽屉的唯一优势，就是能常驻一块联动结果。没有右栏就用抽屉，别为了「页面大」而用整页。窄于 1024 时两栏回落成一栏，右栏排到表单后面。"
    >
      <CodeBlock :code="CODE_ASIDE" />
    </DocSection>

    <DocSection
      title="保存条吸底"
      description="5 段以上的表单，提交按钮离最后一个输入框太远的时候，每次都要回头找。左侧留了 #note 放校验状态或错误提示。"
    >
      <CodeBlock
        code="<template #note>
  <span class=&quot;text-caption-1-regular text-text-tertiary&quot;>带 * 的为必填项</span>
</template>"
      />
    </DocSection>

    <DocSection title="FormPage" description="只负责骨架；字段、校验、提交都由页面持有。">
      <PropsTable slug="form-page" component="FormPage" />
    </DocSection>

    <DocSection title="FormSection" description="与 Panel 的差别只有标题行：多了序号，内边距 20。">
      <PropsTable slug="form-page" component="FormSection" />
    </DocSection>
  </DocPage>
</template>
