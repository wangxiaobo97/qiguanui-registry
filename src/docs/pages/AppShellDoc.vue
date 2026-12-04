<script setup lang="ts">
import { ref } from "vue";
import AppShell from "@/components/app-shell/AppShell.vue";
import type { NavGroup } from "@/components/app-shell/types";
import Panel from "@/components/panel/Panel.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { isDark, toggleTheme } from "@/lib/theme";
import { cx } from "@/lib/cx";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("app-shell")!;

const INSTALL_COMMAND = "把 src/components/app-shell/ 下的 AppShell.vue 与 types.ts 装进项目。";

const NAV: NavGroup[] = [
  { label: "概览", items: [{ name: "workbench", label: "工作台", icon: "QiMenu" }] },
  {
    label: "风控",
    items: [
      { name: "rules", label: "规则台账", icon: "QiFilterFunnel" },
      { name: "events", label: "风险事件", icon: "QiWarningAlert" },
    ],
  },
  { label: "协作", items: [{ name: "inbox", label: "通知中心", icon: "QiBell", badge: 6 }] },
];

const BOTTOM = [
  { name: "workbench", label: "工作台", icon: "QiMenu" },
  { name: "rules", label: "风控", icon: "QiFilterFunnel" },
  { name: "inbox", label: "通知", icon: "QiBell" },
];

const BRAND = { mark: "Q", name: "Qiguan UI", sub: "运营控制台" };
const USER = { name: "王小雨", role: "风控运营" };

/** 收起状态演示：真实项目里存 localStorage，组件不管存储。 */
const collapsed = ref(false);

const CODE_BASIC = `<AppShell
  :nav="nav"
  :bottom="bottom"
  active="rules"
  title="规则台账"
  crumb="风控"
  :brand="{ mark: 'Q', name: 'Qiguan UI', sub: '运营控制台' }"
  :user="{ name: '王小雨', role: '风控运营' }"
  :notifications="6"
  collapsible
  v-model:collapsed="collapsed"
>
  <!-- 页面内容 -->
</AppShell>`;

const CODE_CONTAINED = `<!-- 外层已给定高度时（预览框、iframe 内嵌） -->
<div class="h-[420px] overflow-hidden rounded-2xl border">
  <AppShell contained … />
</div>`;
</script>

<template>
  <DocPage slug="app-shell" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASIC" :install-command="INSTALL_COMMAND">
      <div class="h-[420px] w-full overflow-hidden rounded-2xl border border-border-card">
        <AppShell
          contained
          collapsible
          v-model:collapsed="collapsed"
          :nav="NAV"
          :bottom="BOTTOM"
          active="rules"
          title="规则台账"
          crumb="风控"
          :brand="BRAND"
          :user="USER"
          :notifications="6"
        >
          <template #sidebar-actions="{ collapsed: shut }">
            <button
              type="button"
              :aria-label="isDark ? '切换到亮色' : '切换到暗色'"
              :title="isDark ? '切换到亮色' : '切换到暗色'"
              :class="
                cx(
                  'flex shrink-0 cursor-pointer items-center justify-center rounded-lg text-foreground-icon-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary',
                  shut ? 'size-6' : 'size-8',
                )
              "
              @click="toggleTheme"
            >
              <QiIcon :name="isDark ? 'QiSun' : 'QiMoonWaningCrescent'" :cls="shut ? 'size-3.5' : 'size-4'" />
            </button>
          </template>

          <h1 class="text-title-1-semibold text-text-primary">规则台账</h1>
          <Panel title="命中分布" description="近 30 天，按场景">
            <p class="text-body-2-regular text-text-secondary">页面内容从默认插槽进来，宽度上限 1200。</p>
          </Panel>
        </AppShell>
      </div>
    </HeroPreview>

    <InstallBlock slug="app-shell" :deps="[]" />

    <DocSection
      title="三处导航读同一份数组"
      description="侧栏、顶栏面包屑、底部标签栏。不是为了省代码，而是因为「侧栏有条目、底栏没有」在小屏上就是死路 —— 用户看得到入口，点不进去。"
    >
      <Preview>
        <div class="h-[380px] w-full max-w-[520px] overflow-hidden rounded-2xl border border-border-card">
          <AppShell
            contained
            :nav="NAV"
            active="workbench"
            title="工作台"
            :brand="BRAND"
            :user="USER"
            :search="false"
          >
            <div class="grid grid-cols-2 gap-3">
              <div v-for="i in 4" :key="i" class="h-16 rounded-xl bg-background-inner-default" />
            </div>
          </AppShell>
        </div>
      </Preview>
      <CodeBlock :code="CODE_BASIC" />
    </DocSection>

    <DocSection
      title="底栏最多 5 格"
      description="超过 5 格手指就点不准。没进底栏的条目从页面内的宫格入口进，或者干脆不放 —— bottom 由使用方显式给，不是从 nav 自动截取前 5 条。自动截取看着方便，实际会截出「工作台、概览、分析、客户、商机」这种没有逻辑的组合。"
    >
      <p class="text-body-2-regular text-text-secondary">
        上面示例的底栏是「工作台 / 风控 / 通知」三条 —— 看得出来是挑过的，不是前三条。
        缩窗口到 1024 以下就能看到它出现。
      </p>
    </DocSection>

    <DocSection
      title="contained：外层已经有高度时"
      description="默认撑满视口（min-h-screen）。放进预览框、抽屉或 iframe 时传 contained，侧栏跟着容器走，不再按 100vh 计算。"
    >
      <CodeBlock :code="CODE_CONTAINED" />
    </DocSection>

    <DocSection
      title="收起：240 → 64，只留图标"
      description="顶栏上的「内容区」千差万别，侧栏却经常要让人腾地方看宽表。传 collapsible 才出现收起按钮 —— 收起状态归使用方（v-model:collapsed），组件不碰 localStorage，也不自己记。"
    >
      <p class="text-body-2-regular text-text-secondary">
        收起按钮在侧栏底部左侧、用户块的右边 —— 顶部品牌行留给标识，底部这行本来就是工具区。
        收起后：品牌只留标记，分组标题隐去改用分隔线，条目居中并带 title 提示，未读数退化成红点，
        底部变成「头像 + 一列图标」。上面那个预览里点底部的箭头就能看到。
        自己接管 `#brand` / `#sidebar-footer` / `#sidebar-actions` 时，插槽会多给一个 `collapsed`，
        文字与图标按它自己决定留不留 —— 组件不替你的内容猜宽度。
      </p>
      <CodeBlock
        :code="`<AppShell collapsible v-model:collapsed=&quot;collapsed&quot; … />`"
      />
    </DocSection>

    <DocSection
      title="AppShell"
      description="导航是数据，外观插槽只留了 brand / sidebar-footer / sidebar-actions / search / actions。"
    >
      <PropsTable slug="app-shell" component="AppShell" />
    </DocSection>
  </DocPage>
</template>
