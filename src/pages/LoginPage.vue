<script setup lang="ts">
import { ref } from "vue";
import AuthPage from "@/components/auth-page/AuthPage.vue";
import type { AuthHighlight, AuthSubmitPayload } from "@/components/auth-page/types";
import QiIcon from "@/components/icon/QiIcon.vue";
import { isDark, toggleTheme } from "@/lib/theme";
import { toast } from "@/components/toast/store";

const loading = ref(false);

const HIGHLIGHTS: AuthHighlight[] = [
  { label: "本月已核销", value: "¥128 万", hint: "+18.2% 环比", tone: "lime" },
  { label: "合同审批闭环", value: "99.4%", hint: "平均 2.4 小时" },
  { label: "风控规则拦截", value: "2,443", hint: "误报率 0.38%", tone: "accent" },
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
    :brand="{ mark: 'Q', name: 'Qiguan UI', sub: '企业级业财风控工作台', badge: 'v0.5 企业版', href: '?view=docs&p=getting-started' }"
    highlights-title="华东大区 · 本月业财概览"
    highlights-status="系统运行正常"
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
