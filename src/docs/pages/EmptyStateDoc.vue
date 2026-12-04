<script setup lang="ts">
import EmptyState from "@/components/empty-state/EmptyState.vue";
import Button from "@/components/button/Button.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("empty-state")!;

const INSTALL_COMMAND = "把 src/components/empty-state/EmptyState.vue 与公共文件按路径复制进项目。";

const CODE_BASIC = `<EmptyState
  icon="QiFilterFunnel"
  title="没有符合条件的规则"
  description="试试放宽「场景」或清空搜索词。"
/>`;

const CODE_ACTION = `<EmptyState
  title="还没有规则"
  description="规则决定哪些行为会被拦下来。先建一条，跑一天再调阈值。"
>
  <Button leading-icon="QiAdd">新建规则</Button>
  <Button variant="secondary">看示例规则</Button>
</EmptyState>`;

const CODE_COMPACT = `<EmptyState compact title="没有更多通知" />`;
</script>

<template>
  <DocPage slug="empty-state" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASIC" :install-command="INSTALL_COMMAND">
      <div class="w-full max-w-[560px] rounded-2xl border border-border-card">
        <EmptyState
          icon="QiFilterFunnel"
          title="没有符合条件的规则"
          description="试试放宽「场景」或清空搜索词。"
        />
      </div>
    </HeroPreview>

    <InstallBlock slug="empty-state" :deps="[]" />

    <DocSection
      title="说清是哪种空"
      description="「暂无数据」在筛选之后是错的 —— 数据是有的，只是没命中。空态的标题应该由页面传，组件不替你猜。"
    >
      <Preview>
        <div class="grid w-full gap-4 md:grid-cols-2">
          <div class="rounded-2xl border border-border-card">
            <EmptyState title="还没有规则" description="规则决定哪些行为会被拦下来。" />
          </div>
          <div class="rounded-2xl border border-border-card">
            <EmptyState
              icon="QiFilterFunnel"
              title="没有符合条件的规则"
              description="当前筛选下 0 条，共 28 条规则。"
            />
          </div>
        </div>
      </Preview>
      <CodeBlock :code="CODE_BASIC" />
    </DocSection>

    <DocSection
      title="留一个能点的下一步"
      description="只有文案的空态是把问题丢回给用户。默认插槽放动作，最多两个 —— 第三个开始就说明这里其实是「新手引导」，该另做一页。"
    >
      <Preview>
        <div class="w-full max-w-[560px] rounded-2xl border border-border-card">
          <EmptyState
            title="还没有规则"
            description="规则决定哪些行为会被拦下来。先建一条，跑一天再调阈值。"
          >
            <Button leading-icon="QiAdd">新建规则</Button>
            <Button variant="secondary">看示例规则</Button>
          </EmptyState>
        </div>
      </Preview>
      <CodeBlock :code="CODE_ACTION" />
    </DocSection>

    <DocSection title="紧凑版" description="放在卡片、抽屉或通知列表内部时传 compact，上下留白减半。">
      <Preview>
        <div class="w-full max-w-[420px] rounded-2xl border border-border-card">
          <EmptyState compact title="没有更多通知" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_COMPACT" />
    </DocSection>

    <DocSection title="EmptyState" description="纯展示，没有状态与事件；动作走默认插槽。">
      <PropsTable slug="empty-state" component="EmptyState" />
    </DocSection>
  </DocPage>
</template>
