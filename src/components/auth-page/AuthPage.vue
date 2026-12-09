<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import AuthShader from "./AuthShader.vue";
import Tabs from "@/components/tabs/Tabs.vue";
import Input from "@/components/input/Input.vue";
import InputOtp from "@/components/input-otp/InputOtp.vue";
import Checkbox from "@/components/checkbox/Checkbox.vue";
import Button from "@/components/button/Button.vue";
import Divider from "@/components/divider/Divider.vue";
import Chip from "@/components/chip/Chip.vue";
import Modal from "@/components/modal/Modal.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import type {
  AuthBrand,
  AuthHighlight,
  AuthMode,
  AuthProvider,
  AuthSubmitPayload,
  AuthTrustItem,
} from "./types";

/**
 * AuthPage —— 企业级双栏登录页组件。
 *
 * 左栏内置 WebGL 流体着色器品牌区、磨砂业务指标卡与安全背书；
 * 右栏内置账号密码、手机验证码（InputOtp）、企业 SSO 三模式切换，
 * 附带找回密码弹窗与企业微信/飞书等快捷登录入口。
 *
 * 100% 走语义 token，不依赖文档站或外部路由库，复制进任意 Vue 3 项目即可使用。
 */
const props = withDefaults(
  defineProps<{
    /** 品牌信息（左栏顶部与移动端左上角）。 */
    brand?: AuthBrand;
    /** 左栏主标语，支持换行符 `\n`。 */
    headline?: string;
    /** 左栏副标题说明。 */
    description?: string;
    /** 左栏指标预览卡标题。 */
    highlightsTitle?: string;
    /** 左栏指标卡右上角状态标签。 */
    highlightsStatus?: string;
    /** 左栏指标卡的 3 项关键数字，不传则不展示卡片。 */
    highlights?: AuthHighlight[];
    /** 左栏底部安全/合规背书条目。 */
    trustItems?: AuthTrustItem[];
    /** 右栏表单主标题。 */
    title?: string;
    /** 右栏表单副标题。 */
    subtitle?: string;
    /** 启用的登录模式，默认全部三种。 */
    modes?: AuthMode[];
    /** 底部第三方/企业协作登录方式，传空数组可隐藏。 */
    providers?: AuthProvider[];
    /** 提交中禁用按钮并展示加载文案。 */
    loading?: boolean;
    /** 左栏是否启用 WebGL 流体着色器背景。 */
    showShader?: boolean;
    /** 鼠标在左栏滑动时是否划开流体背景并随指针离开渐隐合拢。 */
    cursorWake?: boolean;
    /** 是否展示「忘记密码」入口及内置重置弹窗。 */
    showForgotPassword?: boolean;
    /** 是否展示底部注册/申请试用引导。 */
    showRegister?: boolean;
    /** 预填账号（适合演示环境）。 */
    defaultAccount?: string;
    /** 预填密码（适合演示环境）。 */
    defaultPassword?: string;
    /** 预填手机号。 */
    defaultPhone?: string;
    /** 预填租户编码。 */
    defaultTenant?: string;
    /** 页脚版权文案。 */
    copyright?: string;
  }>(),
  {
    brand: () => ({ mark: "Q", name: "Qiguan UI", sub: "Vue 3 + Tailwind v4 组件库", badge: "源码级" }),
    headline: "为开发与 AI 而生的\nB 端 Vue 3 设计系统",
    description: "组件源码直接复制到你的项目，一套语义 Token 自动适配深浅主题，覆盖台账、审批、看板与表单全场景。",
    highlightsTitle: "Qiguan UI · 核心资产",
    highlightsStatus: "开箱即用",
    highlights: () => [],
    trustItems: () => [
      { icon: "QiArchive", label: "源码归你所有 · 零运行时锁定" },
      { icon: "QiRectangleKeyboard", label: "原生支持 llms.txt 智能体接入" },
      { icon: "QiCircleCheck", label: "基于 Reka UI · 无障碍就绪" },
    ],
    title: "欢迎登录",
    subtitle: "输入企业账号或手机号进入运营控制台",
    modes: () => ["password", "sms", "sso"],
    providers: () => [
      { id: "wecom", label: "企业微信", icon: "QiCircleUser" },
      { id: "feishu", label: "飞书登录", icon: "QiMail" },
    ],
    loading: false,
    showShader: true,
    cursorWake: true,
    showForgotPassword: true,
    showRegister: true,
    defaultAccount: "",
    defaultPassword: "",
    defaultPhone: "",
    defaultTenant: "",
    copyright: "© 2026 Qiguan UI",
  },
);

const emit = defineEmits<{
  submit: [AuthSubmitPayload];
  "send-code": [phone: string];
  "provider-login": [providerId: string];
  "forgot-password": [email: string];
  register: [];
}>();

const MODE_LABELS: Record<AuthMode, string> = {
  password: "账号密码",
  sms: "验证码登录",
  sso: "企业 SSO",
};

const tabs = computed(() => props.modes.map((m) => ({ value: m, label: MODE_LABELS[m] })));
const activeMode = ref<string>(props.modes[0] ?? "password");

const account = ref(props.defaultAccount);
const password = ref(props.defaultPassword);
const showPassword = ref(false);
const remember = ref(true);

const phone = ref(props.defaultPhone);
const otp = ref("");
const countdown = ref(0);
let timer: number | null = null;

const tenant = ref(props.defaultTenant);

const forgotOpen = ref(false);
const resetEmail = ref(props.defaultAccount);

const headlineLines = computed(() => props.headline.split("\n"));

function onSendCode() {
  if (countdown.value > 0) return;
  emit("send-code", phone.value);
  countdown.value = 60;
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

function onSubmit() {
  const mode = activeMode.value as AuthMode;
  if (mode === "password") {
    emit("submit", { mode, account: account.value, password: password.value, remember: remember.value });
  } else if (mode === "sms") {
    emit("submit", { mode, phone: phone.value, otp: otp.value });
  } else {
    emit("submit", { mode, tenant: tenant.value });
  }
}

function onForgotSubmit() {
  emit("forgot-password", resetEmail.value);
  forgotOpen.value = false;
}
</script>

<template>
  <div
    data-slot="auth-page"
    class="grid min-h-screen grid-cols-1 bg-background-primary-default lg:grid-cols-[minmax(0,1.08fr)_minmax(440px,0.92fr)]"
  >
    <!-- 左栏：品牌视觉区 -->
    <aside class="hidden p-4 lg:flex">
      <div
        class="relative isolate flex w-full flex-col justify-between overflow-hidden rounded-3xl border border-border-button-default bg-accent-50 p-10 dark:bg-accent-950/60"
      >
        <AuthShader v-if="showShader" :cursor-wake="cursorWake" />

        <!-- 顶部品牌标识 -->
        <div class="relative z-10 flex items-center justify-between gap-3">
          <component
            :is="brand.href ? 'a' : 'div'"
            :href="brand.href"
            class="flex items-center gap-2.5"
          >
            <span
              class="flex size-9 items-center justify-center rounded-xl bg-accent-600 text-body-semibold text-white shadow-xs"
            >
              {{ brand.mark ?? brand.name.slice(0, 1) }}
            </span>
            <div class="flex flex-col">
              <span class="text-body-semibold text-text-primary">{{ brand.name }}</span>
              <span v-if="brand.sub" class="text-caption-2-regular text-text-secondary">{{ brand.sub }}</span>
            </div>
          </component>
          <Chip v-if="brand.badge" size="sm" color="blue">{{ brand.badge }}</Chip>
        </div>

        <!-- 中部主张 + 业务指标预览卡 -->
        <div class="relative z-10 my-auto flex max-w-lg flex-col gap-6 py-8">
          <div class="flex flex-col gap-3">
            <h2 class="text-title-1-semibold leading-tight text-text-primary">
              <template v-for="(line, i) in headlineLines" :key="i">
                {{ line }}<br v-if="i < headlineLines.length - 1" />
              </template>
            </h2>
            <p v-if="description" class="text-body-regular text-text-secondary">
              {{ description }}
            </p>
          </div>

          <slot name="brand-extra">
            <div
              v-if="highlights.length > 0"
              class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default/85 p-5 shadow-xs backdrop-blur-md"
            >
              <div class="flex items-center justify-between">
                <span class="text-body-2-medium text-text-primary">{{ highlightsTitle }}</span>
                <Chip v-if="highlightsStatus" size="xs" color="lime">{{ highlightsStatus }}</Chip>
              </div>

              <div class="grid grid-cols-3 gap-3">
                <div
                  v-for="item in highlights"
                  :key="item.label"
                  class="flex flex-col gap-1 rounded-xl border border-separator-border bg-background-primary-default/90 p-3"
                >
                  <span class="text-caption-1-regular text-text-tertiary">{{ item.label }}</span>
                  <span class="text-headline-semibold tabular-nums text-text-primary">{{ item.value }}</span>
                  <span
                    v-if="item.hint"
                    :class="
                      cx(
                        'text-caption-2-medium',
                        item.tone === 'lime'
                          ? 'text-status-lime-text'
                          : item.tone === 'accent'
                            ? 'text-accent-600 dark:text-accent-400'
                            : 'text-text-secondary',
                      )
                    "
                  >
                    {{ item.hint }}
                  </span>
                </div>
              </div>
            </div>
          </slot>
        </div>

        <!-- 底部企业安全背书 -->
        <div
          v-if="trustItems.length > 0"
          class="relative z-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-caption-1-regular text-text-secondary"
        >
          <span v-for="t in trustItems" :key="t.label" class="inline-flex items-center gap-1.5">
            <QiIcon :name="t.icon" cls="size-3.5 text-accent-600 dark:text-accent-400" />
            {{ t.label }}
          </span>
        </div>
      </div>
    </aside>

    <!-- 右栏：认证表单区 -->
    <main class="flex flex-col justify-between px-6 py-6 sm:px-10">
      <header class="flex items-center justify-between gap-3">
        <component
          :is="brand.href ? 'a' : 'div'"
          :href="brand.href"
          class="flex items-center gap-2 lg:invisible"
        >
          <span class="flex size-8 items-center justify-center rounded-lg bg-accent-600 text-body-2-semibold text-white">
            {{ brand.mark ?? brand.name.slice(0, 1) }}
          </span>
          <span class="text-body-semibold text-text-primary">{{ brand.name }}</span>
        </component>

        <div class="flex items-center gap-2">
          <slot name="header-actions" />
        </div>
      </header>

      <section class="mx-auto flex w-full max-w-[384px] flex-col gap-6 py-8">
        <div class="flex flex-col gap-1.5">
          <h1 class="text-title-1-semibold text-text-primary">{{ title }}</h1>
          <p v-if="subtitle" class="text-body-2-regular text-text-secondary">{{ subtitle }}</p>
        </div>

        <Tabs v-model="activeMode" :tabs="tabs">
          <template #password>
            <form class="flex flex-col gap-4 pt-1" @submit.prevent="onSubmit">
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
                  v-if="showForgotPassword"
                  type="button"
                  class="cursor-pointer text-body-2-medium text-accent-600 hover:underline dark:text-accent-400"
                  @click="forgotOpen = true"
                >
                  忘记密码？
                </button>
              </div>

              <Button type="submit" class="mt-1 w-full" :disabled="loading">
                {{ loading ? "正在验证身份…" : "登录控制台" }}
              </Button>
            </form>
          </template>

          <template #sms>
            <form class="flex flex-col gap-4 pt-1" @submit.prevent="onSubmit">
              <div class="flex items-end gap-2">
                <div class="min-w-0 flex-1">
                  <Input
                    v-model="phone"
                    label="企业绑定手机号"
                    leading-icon="QiUser"
                    placeholder="请输入 11 位手机号"
                  />
                </div>
                <Button variant="secondary" class="shrink-0" :disabled="countdown > 0" @click="onSendCode">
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
                  @complete="onSubmit"
                />
                <span class="pt-1 text-caption-1-regular text-text-tertiary">
                  输入完整 6 位验证码后将自动提交校验
                </span>
              </div>

              <Button type="submit" class="mt-1 w-full" :disabled="loading">
                {{ loading ? "正在校验…" : "验证并登录" }}
              </Button>
            </form>
          </template>

          <template #sso>
            <form class="flex flex-col gap-4 pt-1" @submit.prevent="onSubmit">
              <Input
                v-model="tenant"
                label="企业租户编码"
                leading-icon="QiArchive"
                placeholder="例如：qiguan-east"
                hint="将跳转至您所在企业的统一身份认证中心（IdP）完成登录"
              />
              <Button type="submit" class="mt-1 w-full" trailing-icon="QiArrowRight" :disabled="loading">
                {{ loading ? "正在跳转 IdP…" : "前往企业单点登录" }}
              </Button>
            </form>
          </template>
        </Tabs>

        <template v-if="providers.length > 0">
          <Divider>或使用企业协作账号</Divider>

          <div class="grid grid-cols-2 gap-2.5">
            <Button
              v-for="p in providers"
              :key="p.id"
              variant="secondary"
              :leading-icon="p.icon"
              @click="emit('provider-login', p.id)"
            >
              {{ p.label }}
            </Button>
          </div>
        </template>

        <p v-if="showRegister" class="text-center text-caption-1-regular text-text-tertiary">
          还没有企业空间？
          <button
            type="button"
            class="cursor-pointer font-medium text-accent-600 hover:underline dark:text-accent-400"
            @click="emit('register')"
          >
            申请开通试用
          </button>
        </p>
      </section>

      <footer class="flex flex-wrap items-center justify-between gap-2 text-caption-1-regular text-text-tertiary">
        <span>{{ copyright }}</span>
        <div class="flex items-center gap-4">
          <slot name="footer-links" />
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
        <Button variant="primary" @click="onForgotSubmit">发送重置链接</Button>
      </template>
    </Modal>
  </div>
</template>
