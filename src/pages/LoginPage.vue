<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";
import HeroShader from "@/docs/HeroShader.vue";
import Tabs from "@/components/tabs/Tabs.vue";
import Input from "@/components/input/Input.vue";
import InputOtp from "@/components/input-otp/InputOtp.vue";
import Checkbox from "@/components/checkbox/Checkbox.vue";
import Button from "@/components/button/Button.vue";
import Divider from "@/components/divider/Divider.vue";
import Chip from "@/components/chip/Chip.vue";
import Modal from "@/components/modal/Modal.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { isDark, toggleTheme } from "@/lib/theme";
import { toast } from "@/components/toast/store";

/**
 * 企业级双栏登录页：
 *   左侧 = WebGL 流体着色器品牌区 + 业财风控实时价值预览卡；
 *   右侧 = 账号密码 / 手机验证码（InputOtp）/ 企业 SSO 三模式登录 + 找回密码弹窗。
 * 100% 使用 QiguanUI 语义 token，深浅主题一键无缝切换。
 */
const mode = ref("password");
const LOGIN_TABS = [
  { value: "password", label: "账号密码" },
  { value: "sms", label: "验证码登录" },
  { value: "sso", label: "企业 SSO" },
];

const account = ref("wangxiaoyu@qiguan.io");
const password = ref("Qiguan@2026");
const showPassword = ref(false);
const remember = ref(true);

const phone = ref("138 1208 6699");
const otp = ref("");
const countdown = ref(0);
let timer: number | null = null;

const tenant = ref("qiguan-east");
const submitting = ref(false);

const forgotOpen = ref(false);
const resetEmail = ref("wangxiaoyu@qiguan.io");

function sendCode() {
  if (countdown.value > 0) return;
  if (phone.value.replace(/\D/g, "").length < 11) {
    toast.error("请输入 11 位手机号");
    return;
  }
  countdown.value = 60;
  toast.success("验证码已发送", { description: "演示环境请输入任意 6 位数字（如 123456）。" });
  timer = window.setInterval(() => {
    countdown.value -= 1;
    if (countdown.value <= 0 && timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  }, 1000);
}

onBeforeUnmount(() => {
  if (timer !== null) window.clearInterval(timer);
});

function submitLogin() {
  if (mode.value === "password") {
    if (!account.value.trim() || !password.value.trim()) {
      toast.error("请填写账号与密码");
      return;
    }
  } else if (mode.value === "sms") {
    if (otp.value.length < 6) {
      toast.error("请输入完整 6 位短信验证码");
      return;
    }
  } else if (mode.value === "sso") {
    if (!tenant.value.trim()) {
      toast.error("请填写企业租户编码");
      return;
    }
  }

  submitting.value = true;
  window.setTimeout(() => {
    submitting.value = false;
    toast.success("登录成功", { description: "欢迎回来，王小雨（华东大区）" });
    window.setTimeout(() => {
      window.location.href = "?view=tpl&t=workbench";
    }, 450);
  }, 400);
}

function loginWithProvider(name: string) {
  toast.info(`正在拉起${name}授权`, { description: "演示模式已模拟完成企业身份校验。" });
}

function submitReset() {
  if (!resetEmail.value.trim()) {
    toast.error("请输入企业邮箱");
    return;
  }
  forgotOpen.value = false;
  toast.success("重置邮件已发送", { description: `请前往 ${resetEmail.value} 查收 15 分钟内有效的重置链接。` });
}
</script>

<template>
  <div class="grid min-h-screen grid-cols-1 bg-background-primary-default lg:grid-cols-[minmax(0,1.08fr)_minmax(440px,0.92fr)]">
    <!-- 左栏：品牌视觉与核心价值预览（大屏展示） -->
    <aside class="hidden p-4 lg:flex">
      <div
        class="relative isolate flex w-full flex-col justify-between overflow-hidden rounded-3xl border border-border-button-default bg-accent-50 p-10 dark:bg-accent-950/60"
      >
        <HeroShader />

        <!-- 顶部品牌标识 -->
        <div class="relative z-10 flex items-center justify-between gap-3">
          <a href="?view=docs&p=getting-started" class="flex items-center gap-2.5">
            <span
              class="flex size-9 items-center justify-center rounded-xl bg-accent-600 text-body-semibold text-white shadow-xs"
            >
              Q
            </span>
            <div class="flex flex-col">
              <span class="text-body-semibold text-text-primary">Qiguan UI</span>
              <span class="text-caption-2-regular text-text-secondary">企业级业财风控工作台</span>
            </div>
          </a>
          <Chip size="sm" color="blue">v0.5 企业版</Chip>
        </div>

        <!-- 中部主张 + 玻璃拟态业务指标卡 -->
        <div class="relative z-10 my-auto flex max-w-lg flex-col gap-6 py-8">
          <div class="flex flex-col gap-3">
            <h2 class="text-title-1-semibold leading-tight text-text-primary">
              让商机、合同与财务对账，<br />在同一个工作台顺畅流转
            </h2>
            <p class="text-body-regular text-text-secondary">
              覆盖客户台账、漏斗看板、合同审批与应收核销全链路，一套语义化设计规范开箱即用。
            </p>
          </div>

          <div
            class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default/85 p-5 shadow-xs backdrop-blur-md"
          >
            <div class="flex items-center justify-between">
              <span class="text-body-2-medium text-text-primary">华东大区 · 本月业财概览</span>
              <Chip size="xs" color="lime">系统运行正常</Chip>
            </div>

            <div class="grid grid-cols-3 gap-3">
              <div class="flex flex-col gap-1 rounded-xl border border-separator-border bg-background-primary-default/90 p-3">
                <span class="text-caption-1-regular text-text-tertiary">本月已核销</span>
                <span class="text-headline-semibold tabular-nums text-text-primary">¥128 万</span>
                <span class="text-caption-2-medium text-status-lime-text">+18.2% 环比</span>
              </div>
              <div class="flex flex-col gap-1 rounded-xl border border-separator-border bg-background-primary-default/90 p-3">
                <span class="text-caption-1-regular text-text-tertiary">合同审批闭环</span>
                <span class="text-headline-semibold tabular-nums text-text-primary">99.4%</span>
                <span class="text-caption-2-medium text-text-secondary">平均 2.4 小时</span>
              </div>
              <div class="flex flex-col gap-1 rounded-xl border border-separator-border bg-background-primary-default/90 p-3">
                <span class="text-caption-1-regular text-text-tertiary">风控规则拦截</span>
                <span class="text-headline-semibold tabular-nums text-text-primary">2,443</span>
                <span class="text-caption-2-medium text-accent-600">误报率 0.38%</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 底部企业安全背书 -->
        <div class="relative z-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-caption-1-regular text-text-secondary">
          <span class="inline-flex items-center gap-1.5">
            <QiIcon name="QiLock" cls="size-3.5 text-accent-600" />
            ISO 27001 / 等保三级
          </span>
          <span class="inline-flex items-center gap-1.5">
            <QiIcon name="QiCircleCheck" cls="size-3.5 text-accent-600" />
            支持 SAML / OIDC 单点登录
          </span>
          <span class="inline-flex items-center gap-1.5">
            <QiIcon name="QiArchive" cls="size-3.5 text-accent-600" />
            支持私有化部署
          </span>
        </div>
      </div>
    </aside>

    <!-- 右栏：登录表单区 -->
    <main class="flex flex-col justify-between px-6 py-6 sm:px-10">
      <!-- 顶部工具行：移动端品牌 + 外观切换 + 返回演示 -->
      <header class="flex items-center justify-between gap-3">
        <a href="?view=docs&p=getting-started" class="flex items-center gap-2 lg:invisible">
          <span class="flex size-8 items-center justify-center rounded-lg bg-accent-600 text-body-2-semibold text-white">
            Q
          </span>
          <span class="text-body-semibold text-text-primary">Qiguan UI</span>
        </a>

        <div class="flex items-center gap-2">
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
        </div>
      </header>

      <!-- 核心表单卡片 -->
      <section class="mx-auto flex w-full max-w-[384px] flex-col gap-6 py-8">
        <div class="flex flex-col gap-1.5">
          <h1 class="text-title-1-semibold text-text-primary">欢迎登录</h1>
          <p class="text-body-2-regular text-text-secondary">
            输入企业账号或手机号进入 Qiguan UI 运营控制台
          </p>
        </div>

        <Tabs v-model="mode" :tabs="LOGIN_TABS">
          <!-- 1. 账号密码 -->
          <template #password>
            <form class="flex flex-col gap-4 pt-1" @submit.prevent="submitLogin">
              <Input
                v-model="account"
                label="企业邮箱 / 账号"
                leading-icon="QiMail"
                placeholder="name@company.com"
                autocomplete="username"
              />

              <div class="relative">
                <Input
                  v-model="password"
                  label="登录密码"
                  :type="showPassword ? 'text' : 'password'"
                  leading-icon="QiLock"
                  placeholder="请输入登录密码"
                  autocomplete="current-password"
                />
                <button
                  type="button"
                  :aria-label="showPassword ? '隐藏密码' : '显示密码'"
                  class="absolute right-2.5 top-[30px] flex size-7 cursor-pointer items-center justify-center rounded-md text-foreground-icon-tertiary transition-colors hover:text-text-primary"
                  @click="showPassword = !showPassword"
                >
                  <QiIcon :name="showPassword ? 'QiEyeOff' : 'QiEye'" cls="size-4" />
                </button>
              </div>

              <div class="flex items-center justify-between gap-2">
                <Checkbox v-model="remember">7 天内免登录</Checkbox>
                <button
                  type="button"
                  class="cursor-pointer text-body-2-medium text-accent-600 hover:underline dark:text-accent-400"
                  @click="forgotOpen = true"
                >
                  忘记密码？
                </button>
              </div>

              <Button type="submit" class="mt-1 w-full" :disabled="submitting">
                {{ submitting ? "正在验证身份…" : "登录控制台" }}
              </Button>
            </form>
          </template>

          <!-- 2. 手机验证码 -->
          <template #sms>
            <form class="flex flex-col gap-4 pt-1" @submit.prevent="submitLogin">
              <div class="flex items-end gap-2">
                <div class="min-w-0 flex-1">
                  <Input
                    v-model="phone"
                    label="企业绑定手机号"
                    leading-icon="QiUser"
                    placeholder="请输入 11 位手机号"
                  />
                </div>
                <Button
                  variant="secondary"
                  class="shrink-0"
                  :disabled="countdown > 0"
                  @click="sendCode"
                >
                  {{ countdown > 0 ? `${countdown}s 后重发` : "获取验证码" }}
                </Button>
              </div>

              <div class="flex flex-col gap-1.5">
                <span class="text-body-medium text-text-primary">6 位短信验证码</span>
                <InputOtp
                  v-model="otp"
                  :length="6"
                  :group-every="3"
                  aria-label="短信验证码"
                  @complete="submitLogin"
                />
                <span class="pt-1 text-caption-1-regular text-text-tertiary">
                  演示环境输入任意 6 位数字即可自动提交
                </span>
              </div>

              <Button type="submit" class="mt-1 w-full" :disabled="submitting">
                {{ submitting ? "正在校验…" : "验证并登录" }}
              </Button>
            </form>
          </template>

          <!-- 3. 企业 SSO -->
          <template #sso>
            <form class="flex flex-col gap-4 pt-1" @submit.prevent="submitLogin">
              <Input
                v-model="tenant"
                label="企业租户编码"
                leading-icon="QiArchive"
                placeholder="例如：qiguan-east"
                hint="将跳转至您所在企业的统一身份认证中心（IdP）完成登录"
              />
              <Button type="submit" class="mt-1 w-full" trailing-icon="QiArrowRight" :disabled="submitting">
                {{ submitting ? "正在跳转 IdP…" : "前往企业单点登录" }}
              </Button>
            </form>
          </template>
        </Tabs>

        <Divider>或使用企业协作账号</Divider>

        <div class="grid grid-cols-2 gap-2.5">
          <Button variant="secondary" leading-icon="QiCircleUser" @click="loginWithProvider('企业微信')">
            企业微信
          </Button>
          <Button variant="secondary" leading-icon="QiMail" @click="loginWithProvider('飞书')">
            飞书登录
          </Button>
        </div>

        <p class="text-center text-caption-1-regular text-text-tertiary">
          还没有企业空间？
          <button
            type="button"
            class="cursor-pointer font-medium text-accent-600 hover:underline dark:text-accent-400"
            @click="toast.info('已收到试用申请意向', { description: '客户成功顾问将在 1 个工作日内联系您开通沙箱。' })"
          >
            申请开通试用
          </button>
        </p>
      </section>

      <!-- 底部版权与协议 -->
      <footer class="flex flex-wrap items-center justify-between gap-2 text-caption-1-regular text-text-tertiary">
        <span>© 2026 Qiguan UI</span>
        <div class="flex items-center gap-4">
          <a href="?view=docs&p=getting-started" class="hover:text-text-secondary">组件文档</a>
          <a href="?view=docs&p=templates" class="hover:text-text-secondary">全部模板</a>
        </div>
      </footer>
    </main>

    <!-- 找回密码弹窗 -->
    <Modal
      v-model:open="forgotOpen"
      title="重置登录密码"
      description="输入绑定的企业邮箱，我们将发送一封 15 分钟内有效的密码重置链接。"
      size="sm"
    >
      <Input v-model="resetEmail" label="企业邮箱" leading-icon="QiMail" placeholder="name@company.com" />
      <template #footer>
        <Button variant="secondary" @click="forgotOpen = false">取消</Button>
        <Button variant="primary" @click="submitReset">发送重置链接</Button>
      </template>
    </Modal>
  </div>
</template>
