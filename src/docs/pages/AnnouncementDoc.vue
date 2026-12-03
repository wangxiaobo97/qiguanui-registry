<script setup lang="ts">
import { ref } from "vue";
import Announcement from "@/components/announcement/Announcement.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("announcement")!;

const INSTALL_COMMAND = "把 src/components/announcement/Announcement.vue 与公共文件按路径复制进项目。";

/**
 * 关闭后不再用 key 重建 —— 那会让刚关掉的卡片立刻又冒出来，看着像关不掉。
 * 改成「关掉 → 留一行恢复入口」。
 */
const heroClosed = ref(false);
const plainClosed = ref(false);
const introClosed = ref(false);

const CODE_BASE = `<Announcement
  title="设计系统 2.0 已发布"
  description="新增 12 个组件，18 处样式修正。"
  action-label="查看更新"
  dismissible
/>`;

const CODE_PLAIN = `<!-- 只要标题：没有描述、没有按钮、不能关 -->
<Announcement title="试用期还剩 6 天" action-label="升级套餐" />`;

const CODE_INTRO = `<!-- 入场延迟 0.4 秒：等周围界面稳定后再出现 -->
<Announcement
  title="新版本可用"
  description="刷新后生效。"
  :intro-delay="0.4"
  dismissible
/>`;

const CODE_ICON = `<Announcement title="已通过安全审计" icon="QiCircleCheck" />`;
</script>

<template>
  <DocPage slug="announcement" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="w-[236px]">
        <Announcement
          v-if="!heroClosed"
          title="设计系统 2.0 已发布"
          description="新增 12 个组件，18 处样式修正。"
          action-label="查看更新"
          dismissible
          @close="heroClosed = true"
        />
        <button
          v-else
          type="button"
          class="text-caption-1-medium text-text-tertiary underline underline-offset-2"
          @click="heroClosed = false"
        >
          已关闭，点此重新显示
        </button>
      </div>
    </HeroPreview>

    <InstallBlock slug="announcement" :deps="[]" />

    <DocSection
      title="只有标题"
      description="描述、按钮、关闭都是可选的。侧栏里只留一句结论加一个动作时，高度会从 150 掉到 96，正好卡住侧栏底部。"
    >
      <Preview>
        <div class="w-[236px]">
          <Announcement
            v-if="!plainClosed"
            title="试用期还剩 6 天"
            action-label="升级套餐"
            dismissible
            @close="plainClosed = true"
          />
          <button
            v-else
            type="button"
            class="text-caption-1-medium text-text-tertiary underline underline-offset-2"
            @click="plainClosed = false"
          >
            已关闭，点此重新显示
          </button>
        </div>
        <div class="w-[236px]">
          <Announcement title="已通过安全审计" icon="QiCircleCheck" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_PLAIN" />
    </DocSection>

    <DocSection
      title="关闭与入场"
      description="关闭是自管理的：先播完模糊 + 缩到 0.85 的退场，再回调 close 让你从列表里摘掉。intro-delay 给的是入场延迟，用于「周围界面稳定后再出现」——不传就直接出现。"
    >
      <Preview>
        <div class="w-[236px]">
          <Announcement
            v-if="!introClosed"
            title="新版本可用"
            description="刷新后生效。"
            :intro-delay="0.4"
            dismissible
            @close="introClosed = true"
          />
          <button
            v-else
            type="button"
            class="text-caption-1-medium text-text-tertiary underline underline-offset-2"
            @click="introClosed = false"
          >
            已关闭，点此重新显示
          </button>
        </div>
      </Preview>
      <CodeBlock :code="CODE_INTRO" />
    </DocSection>

    <DocSection title="Announcement" description="给侧栏用的窄卡片，宽度跟随容器（260 侧栏里是 236）。">
      <PropsTable
        slug="announcement"
        component="Announcement"
        :rows="[
          { name: 'title', type: 'string', description: '一句话结论，必填。' },
          { name: 'description', type: 'string', description: '补充一行，说明影响面或下一步。' },
          { name: 'icon', type: 'string', default: '&quot;QiMedal&quot;', description: '前置图标名，20px。' },
          { name: 'actionLabel', type: 'string', description: '有值时渲染一条通栏 secondary 按钮。' },
          { name: 'dismissible', type: 'boolean', default: 'false', description: '右上角显示关闭按钮。' },
          { name: 'introDelay', type: 'number', description: '入场延迟（秒）。不传则不播入场。' },
          { name: 'action / close 事件', type: 'event', description: '点按钮、退场动画结束后分别抛出。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
