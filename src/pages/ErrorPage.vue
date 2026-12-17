<script setup lang="ts">
import { computed, ref } from "vue";
import Button from "@/components/button/Button.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";
import { toast } from "@/components/toast/store";
import { navigate, onSpaLinkClick } from "@/lib/router";

/**
 * 错误页：403 / 404 / 网络失败。
 *
 * 三种状态的骨架相同，差异只有图标、编号、文案与主按钮 —— 所以做成一页
 * 三态，而不是三个几乎一样的页面。真实项目里这三个路由各自独立，但样式
 * 应该是同一份，改一处就全改。
 *
 * 页面不带侧栏：出错时把导航摆出来反而诱惑用户乱点，只留「回工作台」。
 */
const mode = ref("404");

const STATES = {
  "404": {
    code: "404",
    icon: "QiSearch",
    tone: "neutral",
    title: "页面不存在",
    desc: "链接可能已经失效，或者这条记录被删除了。检查一下地址，或者回工作台重新找。",
    primary: "回到工作台",
    secondary: "搜索记录",
    trace: "trace 7f3c-91a2",
  },
  "403": {
    code: "403",
    icon: "QiLock",
    tone: "yellow",
    title: "没有访问权限",
    desc: "你当前的「只读」角色不包含这个页面。需要的话让管理员在设置里加权限，通常当天生效。",
    primary: "申请权限",
    secondary: "回到工作台",
    trace: "trace 2b88-40de",
  },
  offline: {
    code: "—",
    icon: "QiWarningAlert",
    tone: "rose",
    title: "连不上服务器",
    desc: "请求超时了，可能是网络抖动，也可能服务正在发布。数据没有丢，恢复后会自动同步。",
    primary: "重新加载",
    secondary: "查看服务状态",
    trace: "trace 9ac1-5e70",
  },
} as const;

const current = computed(() => STATES[mode.value as keyof typeof STATES]);

function onPrimary() {
  if (mode.value === "404") navigate("?view=tpl&t=workbench");
  else if (mode.value === "403") toast.success("已向管理员王小雨发送权限申请");
  else toast.info("正在重新连接服务器…");
}

function onSecondary() {
  if (mode.value === "404") navigate("?view=tpl&t=customers");
  else if (mode.value === "403") navigate("?view=tpl&t=workbench");
  else toast.info("所有核心服务运行正常（延迟 24ms）");
}

async function copyTrace() {
  try {
    await navigator.clipboard.writeText(current.value.trace);
    toast.success(`已复制 ${current.value.trace}`);
  } catch {
    toast.info(`错误编号：${current.value.trace}`);
  }
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-background-page">
    <header class="flex h-16 shrink-0 items-center justify-between px-6">
      <a href="./" class="flex items-center gap-2.5">
        <span class="flex size-7 items-center justify-center rounded-lg bg-accent-500 text-body-semibold text-text-white"
          >Q</span
        >
        <span class="text-body-medium text-text-primary">Qiguan UI</span>
      </a>

      <div class="flex items-center gap-1">
        <span class="me-1 text-caption-1-regular text-text-tertiary">其他状态</span>
        <button
          v-for="key in ['404', '403', 'offline']"
          :key="key"
          type="button"
          :class="
            cx(
              'rounded-md px-2 py-1 text-caption-1-medium transition-colors',
              mode === key
                ? 'bg-background-primary-default text-text-primary shadow-xs'
                : 'text-text-tertiary hover:text-text-primary',
            )
          "
          @click="mode = key"
        >
          {{ key === "offline" ? "网络失败" : key }}
        </button>
      </div>
    </header>

    <main class="flex flex-1 items-center justify-center px-6 pb-24">
      <div class="flex w-full max-w-[440px] flex-col items-center text-center">
        <span
          :class="
            cx(
              'flex size-16 items-center justify-center rounded-2xl border',
              current.tone === 'yellow'
                ? 'border-status-yellow-text/20 bg-status-yellow-background'
                : current.tone === 'rose'
                  ? 'border-status-rose-text/20 bg-status-rose-background'
                  : 'border-border-button-default bg-background-primary-default',
            )
          "
        >
          <QiIcon
            :name="current.icon"
            :cls="
              cx(
                'size-7',
                current.tone === 'yellow'
                  ? 'text-status-yellow-text'
                  : current.tone === 'rose'
                    ? 'text-status-rose-text'
                    : 'text-foreground-icon-secondary',
              )
            "
          />
        </span>

        <p class="mt-6 text-[44px] font-semibold leading-none tracking-tight text-text-primary tabular-nums">
          {{ current.code }}
        </p>
        <h1 class="mt-4 text-title-2-semibold text-text-primary">{{ current.title }}</h1>
        <p class="mt-2 max-w-[340px] text-body-2-regular text-text-secondary">{{ current.desc }}</p>

        <div class="mt-6 flex items-center gap-2">
          <Button @click="onPrimary">{{ current.primary }}</Button>
          <Button variant="secondary" @click="onSecondary">{{ current.secondary }}</Button>
        </div>

        <p class="mt-10 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-caption-1-regular text-text-tertiary">
          <span>错误编号 {{ current.trace }}</span>
          <span class="text-separator-border">·</span>
          <button type="button" class="cursor-pointer hover:text-text-primary" @click="copyTrace">复制</button>
          <span class="text-separator-border">·</span>
          <button type="button" class="cursor-pointer hover:text-text-primary" @click="toast.info('已为您接入值班技术支持')">联系支持</button>
        </p>
      </div>
    </main>

    <footer class="flex h-14 shrink-0 items-center justify-center gap-4 text-caption-1-regular text-text-tertiary">
      <a href="?view=docs" class="hover:text-text-primary" @click="(e) => onSpaLinkClick(e, '?view=docs')">组件文档</a>
      <a href="?view=tpl&t=market" class="hover:text-text-primary" @click="(e) => onSpaLinkClick(e, '?view=tpl&t=market')">模板市场</a>
      <span>Qiguan UI · v2.4.1</span>
    </footer>
  </div>
</template>
