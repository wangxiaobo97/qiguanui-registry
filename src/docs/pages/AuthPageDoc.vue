<script setup lang="ts">
import AuthPage from "@/components/auth-page/AuthPage.vue";
import Button from "@/components/button/Button.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import HeroPreview from "../HeroPreview.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";
import { toast } from "@/components/toast/store";

const entry = getEntry("auth-page")!;

const INSTALL_COMMAND = "npx github:wangxiaobo97/qiguanui-registry add auth-page --src ./src";

const CODE_BASIC = `<AuthPage
  :brand="{ mark: 'Q', name: 'Qiguan UI', sub: '企业级业财风控工作台', badge: 'v0.5 企业版' }"
  highlights-title="华东大区 · 本月业财概览"
  :highlights="[
    { label: '本月已核销', value: '¥128 万', hint: '+18.2% 环比', tone: 'lime' },
    { label: '合同审批闭环', value: '99.4%', hint: '平均 2.4 小时' },
    { label: '风控规则拦截', value: '2,443', hint: '误报率 0.38%', tone: 'accent' },
  ]"
  @submit="onLogin"
  @send-code="onSendCode"
  @provider-login="onProvider"
  @forgot-password="onForgot"
/>`;

const HIGHLIGHTS = [
  { label: "本月已核销", value: "¥128 万", hint: "+18.2% 环比", tone: "lime" as const },
  { label: "合同审批闭环", value: "99.4%", hint: "平均 2.4 小时" },
  { label: "风控规则拦截", value: "2,443", hint: "误报率 0.38%", tone: "accent" as const },
];
</script>

<template>
  <DocPage slug="auth-page" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASIC" :install-command="INSTALL_COMMAND">
      <div class="w-full overflow-hidden rounded-2xl border border-border-button-default">
        <AuthPage
          class="!min-h-[600px]"
          :brand="{ mark: 'Q', name: 'Qiguan UI', sub: '企业级业财风控工作台', badge: 'v0.5 企业版' }"
          highlights-title="华东大区 · 本月业财概览"
          :highlights="HIGHLIGHTS"
          default-account="wangxiaoyu@qiguan.io"
          default-password="Qiguan@2026"
          @submit="(p) => toast.success(`触发 ${p.mode} 登录`, { description: p.account || p.phone || p.tenant })"
          @send-code="() => toast.success('验证码已发送')"
          @provider-login="(id) => toast.info(`拉起 ${id} 登录`)"
          @forgot-password="(e) => toast.success(`已发送重置链接到 ${e}`)"
          @register="() => toast.info('触发试用申请')"
        />
      </div>
    </HeroPreview>

    <div class="flex items-center justify-between rounded-2xl border border-border-button-default bg-background-secondary-default/50 px-4 py-3">
      <span class="text-body-2-regular text-text-secondary">
        想看整屏双栏效果与暗色切换？打开独立整页演示。
      </span>
      <a href="?view=tpl&t=login" target="_blank" rel="noreferrer">
        <Button size="small" variant="secondary" trailing-icon="QiArrowRight">整页预览</Button>
      </a>
    </div>

    <InstallBlock slug="auth-page" :deps="['reka-ui']" />

    <DocSection
      title="为什么做成应用组件而不是只留一页模板"
      description="B 端产品的登录页都需要品牌视觉、三模式认证（密码 / 短信 OTP / 企业 SSO）、找回密码弹窗与协作账号入口。封装为 AuthPage 后，只需传业务 brand 与 highlights 并监听 @submit 即可直接落地，且内置的 AuthShader 随 .dark 自动切换深浅配色。"
    >
      <PropsTable slug="auth-page" />
    </DocSection>
  </DocPage>
</template>
