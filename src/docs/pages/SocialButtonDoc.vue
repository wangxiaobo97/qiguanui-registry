<script setup lang="ts">
import SocialButton from "@/components/social-button/SocialButton.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("social-button")!;

const INSTALL_COMMAND = "把 src/components/social-button/SocialButton.vue、social.json 与公共文件按路径复制进项目。";

const CODE_BASE = `<SocialButton brand="google" />
<SocialButton brand="github" appearance="white" />
<SocialButton brand="apple" appearance="black" />`;

const CODE_WHITE = `<!-- 描边款才会露出品牌的多色正版标 -->
<SocialButton brand="google" appearance="white" />
<SocialButton brand="slack" appearance="white" />
<SocialButton brand="figma" appearance="white" />`;

const CODE_SIZE = `<SocialButton brand="google" size="small" />
<SocialButton brand="github" icon-only />
<SocialButton brand="figma" full-width />`;

const CODE_CUSTOM = `<SocialButton brand="custom" label="企业 SSO" color="#1f6feb" />`;
</script>

<template>
  <DocPage slug="social-button" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="flex flex-col items-center gap-3">
        <SocialButton brand="google" />
        <SocialButton brand="github" appearance="white" />
        <SocialButton brand="apple" appearance="black" />
      </div>
    </HeroPreview>

    <InstallBlock slug="social-button" :deps="[]" />

    <DocSection
      title="描边款露出正版标"
      description="品牌色或纯黑底上，多色标会和背景打架，所以只有描边款使用正版的彩色标；其余外观用单色字形，填充当前文字色。"
    >
      <Preview>
        <div class="flex flex-col items-center gap-3">
          <SocialButton brand="google" appearance="white" />
          <SocialButton brand="slack" appearance="white" />
          <SocialButton brand="figma" appearance="white" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_WHITE" />
    </DocSection>

    <DocSection
      title="尺寸与形态"
      description="medium 高 36、宽 300，与 Button 同一节奏；小号 32 高、250 宽。只要图标时是方形，文案自动转为无障碍名。"
    >
      <Preview>
        <div class="flex flex-col items-center gap-3">
          <SocialButton brand="google" size="small" />
          <div class="flex items-center gap-3">
            <SocialButton brand="github" icon-only />
            <SocialButton brand="apple" icon-only appearance="white" />
            <SocialButton brand="figma" icon-only appearance="black" />
          </div>
          <div class="w-[300px]">
            <SocialButton brand="figma" full-width />
          </div>
        </div>
      </Preview>
      <CodeBlock :code="CODE_SIZE" />
    </DocSection>

    <DocSection
      title="自家登录入口"
      description="没有预置品牌时用 custom，自己给图标、名字和填充色，形状与其余按钮保持一致。"
    >
      <Preview>
        <SocialButton brand="custom" label="企业 SSO" color="#1f6feb">
          <template #icon>
            <svg viewBox="0 0 24 24" class="size-[18px]" aria-hidden="true">
              <path
                d="M12 2 4 6v6c0 5 3.4 9.3 8 10 4.6-.7 8-5 8-10V6l-8-4Z"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linejoin="round"
              />
            </svg>
          </template>
        </SocialButton>
      </Preview>
      <CodeBlock :code="CODE_CUSTOM" />
    </DocSection>

    <DocSection
      title="SocialButton"
      description="品牌按名字传，logo、品牌色、无障碍名一次带齐，不会各写各的。"
    >
      <PropsTable
        slug="social-button"
        component="SocialButton"
        :rows="[
          { name: 'brand', type: 'string', description: '预置 24 家：google、github、apple、slack、figma、okta 等，或 custom。' },
          { name: 'appearance', type: '&quot;colorful&quot; | &quot;black&quot; | &quot;white&quot;', default: '&quot;colorful&quot;', description: '品牌色填充 / 纯黑 / 描边。' },
          { name: 'size', type: '&quot;medium&quot; | &quot;small&quot;', default: '&quot;medium&quot;', description: '36 高 300 宽，或 32 高 250 宽。' },
          { name: 'iconOnly', type: 'boolean', default: 'false', description: '方形，只显示 logo。' },
          { name: 'fullWidth', type: 'boolean', default: 'false', description: '撑满容器宽度。' },
          { name: 'href', type: 'string', description: '给则渲染 a 标签，OAuth 跳转用。' },
          { name: 'label / color', type: 'string', description: '仅 brand=custom 时生效。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
