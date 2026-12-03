<script setup lang="ts">
import Avatar from "@/components/avatar/Avatar.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("avatar")!;

const INSTALL_COMMAND = "把 src/components/avatar/Avatar.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<Avatar initials="李" />
<Avatar initials="王" color="blue" />
<Avatar initials="赵" color="lime" />
<Avatar initials="陈" color="pink" />`;

const CODE_SIZE = `<Avatar size="xs" initials="李" />
<Avatar size="sm" initials="李" />
<Avatar size="md" initials="李" />
<Avatar size="lg" initials="李" />`;

const CODE_IMAGE = `<!-- 有 src 就显示照片，加载失败自动回落到首字母 -->
<Avatar src="/avatars/li.png" initials="李" alt="李雷" />`;

const CODE_LIST = `<div class="flex items-center gap-2">
  <Avatar size="sm" initials="李" color="blue" />
  <span class="text-body-medium text-text-primary">李雷</span>
</div>`;
</script>

<template>
  <DocPage slug="avatar" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <Avatar initials="李" />
      <Avatar initials="王" color="blue" />
      <Avatar initials="赵" color="lime" />
      <Avatar initials="陈" color="pink" />
    </HeroPreview>

    <InstallBlock slug="avatar" :deps="[]" />

    <DocSection
      title="四种尺寸"
      description="20 / 24 / 32 / 36。首字母字号随尺寸一起变，不是简单缩放，所以小尺寸下仍然清楚。"
    >
      <Preview>
        <Avatar size="xs" initials="李" />
        <Avatar size="sm" initials="李" />
        <Avatar size="md" initials="李" />
        <Avatar size="lg" initials="李" />
      </Preview>
      <CodeBlock :code="CODE_SIZE" />
    </DocSection>

    <DocSection
      title="图片与回落"
      description="给了 src 就渲染照片；加载失败自动换回首字母，不会留下浏览器的破损图标。"
    >
      <Preview>
        <Avatar src="/avatars/not-found.png" initials="李" alt="李雷" color="blue" />
        <Avatar initials="李" color="blue" />
      </Preview>
      <CodeBlock :code="CODE_IMAGE" />
    </DocSection>

    <DocSection
      title="列表与表格"
      description="常与姓名并排，用 sm 或 md；颜色只用来区分人，不要用来表达状态。"
    >
      <Preview>
        <div class="flex flex-col gap-3">
          <div class="flex items-center gap-2">
            <Avatar size="sm" initials="李" color="blue" />
            <span class="text-body-medium text-text-primary">李雷</span>
          </div>
          <div class="flex items-center gap-2">
            <Avatar size="sm" initials="韩" color="lime" />
            <span class="text-body-medium text-text-primary">韩梅梅</span>
          </div>
        </div>
      </Preview>
      <CodeBlock :code="CODE_LIST" />
    </DocSection>

    <DocSection title="Avatar" description="纯展示组件，图片地址变化时会重新探测一次。">
      <PropsTable
        slug="avatar"
        component="Avatar"
        :rows="[
          { name: 'size', type: '&quot;xs&quot; | &quot;sm&quot; | &quot;md&quot; | &quot;lg&quot;', default: '&quot;md&quot;', description: '20 / 24 / 32 / 36。' },
          { name: 'color', type: '&quot;neutral&quot; | &quot;blue&quot; | &quot;lime&quot; | &quot;pink&quot;', default: '&quot;neutral&quot;', description: '首字母底色，图片模式不生效。' },
          { name: 'src', type: 'string', description: '图片地址，优先于 initials。' },
          { name: 'alt', type: 'string', description: '图片替代文本，仅图片模式。' },
          { name: 'initials', type: 'string', description: '无图或加载失败时显示的文字，建议 1–2 个字符。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
