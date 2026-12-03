<script setup lang="ts">
import { ref } from "vue";
import FileUpload from "@/components/file-upload/FileUpload.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("file-upload")!;

const lastUploaded = ref("");

const INSTALL_COMMAND = "把 src/components/file-upload/FileUpload.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<FileUpload />`;

const CODE_LIMIT = `<FileUpload
  :allowed-extensions="['pdf', 'xlsx']"
  :max-bytes="2 * 1024 * 1024"
  @upload-complete="onDone"
/>`;

const CODE_CUSTOM = `<!-- 只改文案不改行为时，把限制写在自己的说明里 -->
<div class="flex flex-col gap-2">
  <p class="text-body-2-regular text-text-secondary">财务对账单请在每月 5 日前上传。</p>
  <FileUpload :allowed-extensions="['xlsx']" />
</div>`;
</script>

<template>
  <DocPage slug="file-upload" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="w-full max-w-[533px]">
        <FileUpload @upload-complete="(f) => (lastUploaded = f.name)" />
      </div>
    </HeroPreview>

    <InstallBlock slug="file-upload" :deps="[]" />

    <DocSection
      title="三种状态"
      description="空态是虚线圈，拖进来时描边变强调色；上传中四边描边按进度走一圈，顶部浮出百分比；成功后停 1.6 秒回到空态，回调在这时触发。"
    >
      <Preview>
        <div class="w-full max-w-[533px]">
          <FileUpload @upload-complete="(f) => (lastUploaded = f.name)" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_CUSTOM" />
    </DocSection>

    <DocSection
      title="限制格式与体积"
      description="不在扩展名列表里的文件、超过体积上限的文件都不进入上传流程，而是在原位换成一句红字提示，2.6 秒后自己退回。"
    >
      <Preview>
        <div class="flex w-full flex-col items-start gap-3">
          <div class="w-full max-w-[533px]">
            <FileUpload :allowed-extensions="['pdf', 'xlsx']" :max-bytes="2 * 1024 * 1024" />
          </div>
          <p v-if="lastUploaded" class="text-body-2-regular text-text-secondary">刚收到：{{ lastUploaded }}</p>
        </div>
      </Preview>
      <CodeBlock :code="CODE_LIMIT" />
    </DocSection>

    <DocSection
      title="FileUpload"
      description="上传本身是模拟的，接真实接口时监听 upload-complete，把文件丢给自己的上传层。"
    >
      <PropsTable
        slug="file-upload"
        component="FileUpload"
        :rows="[
          { name: 'allowedExtensions', type: 'readonly string[]', default: 'pdf / jpg / png / xlsx', description: '允许的扩展名，不带点。jpeg 与 jpg 同一类，说明文案会自动去重。' },
          { name: 'maxBytes', type: 'number', default: '8 * 1024 * 1024', description: '单文件体积上限，字节。' },
          { name: 'uploadComplete', type: '事件', description: '进度与成功态走完后触发，参数是 File。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
