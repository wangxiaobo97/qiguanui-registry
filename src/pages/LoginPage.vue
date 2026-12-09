<script setup lang="ts">
import { ref } from "vue";
import AuthPage from "@/components/auth-page/AuthPage.vue";
import type { AuthHighlight, AuthSubmitPayload } from "@/components/auth-page/types";
import QiIcon from "@/components/icon/QiIcon.vue";
import { isDark, toggleTheme } from "@/lib/theme";
import { toast } from "@/components/toast/store";

const loading = ref(false);

const HIGHLIGHTS: AuthHighlight[] = [
  { label: "组件族", value: "59 个", hint: "420+ 语义 Props", tone: "accent" },
  { label: "B 端模板", value: "23 套", hint: "业财 · 商机 · 风控" },
  { label: "接入方式", value: "零锁定", hint: "CLI + llms.txt", tone: "lime" },
];

function handleSubmit(payload: AuthSubmitPayload) {
  if (payload.mode === "password" && (!payload.account?.trim() || !payload.password?.trim())) {
    toast.error("请填写账号与密码");
    return;
  }
  if (payload.mode === "sms" && (payload.otp?.length ?? 0) < 6) {
    toast.error("请输入完整 6 位短信验证码");
    return;
  }
  if (payload.mode === "sso" && !payload.tenant?.trim()) {
    toast.error("请填写企业租户编码");
    return;
  }

  loading.value = true;
  window.setTimeout(() => {
    loading.value = false;
    toast.success("登录成功", { description: "欢迎回来，王小雨（华东大区）" });
    window.setTimeout(() => {
      window.location.href = "?view=tpl&t=workbench";
    }, 450);
  }, 400);
}

function handleSendCode(phone: string) {
  if (phone.replace(/\D/g, "").length < 11) {
    toast.error("请输入 11 位手机号");
    return;
  }
  toast.success("验证码已发送", { description: "演示环境请输入任意 6 位数字（如 123456）。" });
}

function handleProvider(id: string) {
  const name = id === "wecom" ? "企业微信" : "飞书";
  toast.info(`正在拉起${name}授权`, { description: "演示模式已模拟完成企业身份校验。" });
}

function handleForgot(email: string) {
  if (!email.trim()) {
    toast.error("请输入企业邮箱");
    return;
  }
  toast.success("重置邮件已发送", { description: `请前往 ${email} 查收 15 分钟内有效的重置链接。` });
}

function handleRegister() {
  toast.info("已收到试用申请意向", { description: "客户成功顾问将在 1 个工作日内联系您开通沙箱。" });
}
</script>

<template>
  <AuthPage
    :brand="{ mark: 'Q', name: 'Qiguan UI', sub: 'Vue 3 + Tailwind v4 组件库', badge: 'v0.5 源码级', href: '?view=docs&p=getting-started' }"
    headline="为开发与 AI 而生的&#10;B 端 Vue 3 设计系统"
    description="组件源码直接复制到你的项目，一套语义 Token 自动适配深浅主题，覆盖台账、审批、看板与表单全场景。"
    highlights-title="Qiguan UI · 核心资产"
    highlights-status="开箱即用"
    :highlights="HIGHLIGHTS"
    default-account="wangxiaoyu@qiguan.io"
    default-password="Qiguan@2026"
    default-phone="138 1208 6699"
    default-tenant="qiguan-east"
    :loading="loading"
    @submit="handleSubmit"
    @send-code="handleSendCode"
    @provider-login="handleProvider"
    @forgot-password="handleForgot"
    @register="handleRegister"
  >
    <template #header-actions>
      <button
        type="button"
        :aria-label="isDark ? '切换到亮色模式' : '切换到暗色模式'"
        :title="isDark ? '切换到亮色模式' : '切换到暗色模式'"
        class="flex size-8 cursor-pointer items-center justify-center rounded-2lg border border-border-button-default bg-background-primary-default text-foreground-icon-secondary shadow-xs transition-colors hover:border-border-button-hover hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
        @click="toggleTheme"
      >
        <QiIcon :name="isDark ? 'QiSun' : 'QiMoonWaningCrescent'" cls="size-4" />
      </button>
      <a
        href="?view=tpl&t=workbench"
        class="inline-flex h-8 items-center gap-1 rounded-2lg border border-border-button-default bg-background-primary-default px-3 text-caption-1-medium text-text-secondary shadow-xs transition-colors hover:border-border-button-hover hover:text-text-primary"
      >
        直接进入工作台
        <QiIcon name="QiArrowRight" cls="size-3.5" />
      </a>
    </template>

    <template #footer-links>
      <a href="?view=docs&p=getting-started" class="hover:text-text-secondary">组件文档</a>
      <a href="?view=docs&p=templates" class="hover:text-text-secondary">全部模板</a>
    </template>
  </AuthPage>
</template>
