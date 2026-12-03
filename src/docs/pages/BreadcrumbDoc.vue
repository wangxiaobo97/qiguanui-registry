<script setup lang="ts">
import Breadcrumb from "@/components/breadcrumb/Breadcrumb.vue";
import BreadcrumbItem from "@/components/breadcrumb/BreadcrumbItem.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("breadcrumb")!;

const INSTALL_COMMAND = "把 src/components/breadcrumb/ 整个目录与公共文件按路径复制进项目。";

const CODE_BASE = `<Breadcrumb>
  <BreadcrumbItem href="/" icon="QiArchive">工作台</BreadcrumbItem>
  <BreadcrumbItem href="/customers">客户管理</BreadcrumbItem>
  <BreadcrumbItem current>中电鸿信信息科技</BreadcrumbItem>
</Breadcrumb>`;

const CODE_ICON = `<BreadcrumbItem href="/" icon="QiArchive">工作台</BreadcrumbItem>`;

const CODE_SHORT = `<!-- 只有两级时不要加首页图标，两段文字已经够短 -->
<Breadcrumb>
  <BreadcrumbItem href="/">首页</BreadcrumbItem>
  <BreadcrumbItem current>商机详情</BreadcrumbItem>
</Breadcrumb>`;

const CODE_BEHAVIOR = `<!-- 链接 -->
<BreadcrumbItem href="/customers">客户管理</BreadcrumbItem>

<!-- 按钮：需要先在页面内做拦截时用 -->
<BreadcrumbItem @click="goBack">客户管理</BreadcrumbItem>

<!-- 当前页：不可交互，颜色更深一档 -->
<BreadcrumbItem current>中电鸿信信息科技</BreadcrumbItem>`;
</script>

<template>
  <DocPage slug="breadcrumb" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <Breadcrumb>
        <BreadcrumbItem href="/" icon="QiArchive">工作台</BreadcrumbItem>
        <BreadcrumbItem href="/customers">客户管理</BreadcrumbItem>
        <BreadcrumbItem current>中电鸿信信息科技</BreadcrumbItem>
      </Breadcrumb>
    </HeroPreview>

    <InstallBlock slug="breadcrumb" :deps="[]" />

    <DocSection
      title="图标只在首级出现"
      description="首页图标是给「回到最外层」这个动作做视觉锚点的，中间层级一律纯文字 —— 每级都挂图标，扫描路径的成本比省下的辨识度更高。"
    >
      <Preview>
        <div class="flex w-full flex-col gap-4">
          <Breadcrumb>
            <BreadcrumbItem href="/" icon="QiArchive">工作台</BreadcrumbItem>
            <BreadcrumbItem href="/customers">客户管理</BreadcrumbItem>
            <BreadcrumbItem current>中电鸿信信息科技</BreadcrumbItem>
          </Breadcrumb>
          <Breadcrumb>
            <BreadcrumbItem href="/">首页</BreadcrumbItem>
            <BreadcrumbItem current>商机详情</BreadcrumbItem>
          </Breadcrumb>
        </div>
      </Preview>
      <CodeBlock :code="CODE_SHORT" />
    </DocSection>

    <DocSection
      title="链接、按钮与当前页"
      description="给 href 渲染成 a，只给 click 渲染成 button，标了 current 就是当前页：不可点、带 aria-current=page、颜色更深。"
    >
      <Preview>
        <Breadcrumb>
          <BreadcrumbItem href="/" icon="QiArchive">工作台</BreadcrumbItem>
          <BreadcrumbItem href="/customers">客户管理</BreadcrumbItem>
          <BreadcrumbItem current>中电鸿信信息科技</BreadcrumbItem>
        </Breadcrumb>
      </Preview>
      <CodeBlock :code="CODE_BEHAVIOR" />
    </DocSection>

    <DocSection
      title="窄容器"
      description="整条可以横向滚动，滚动条藏起来。层级很深时不要把中间层省略掉 —— 省略号形状的「…」在面包屑里读起来像加载中，宁可让它滚。"
    >
      <Preview>
        <div class="w-[280px]">
          <Breadcrumb>
            <BreadcrumbItem href="/" icon="QiArchive">工作台</BreadcrumbItem>
            <BreadcrumbItem href="#">客户管理</BreadcrumbItem>
            <BreadcrumbItem href="#">华东大区</BreadcrumbItem>
            <BreadcrumbItem href="#">中电鸿信</BreadcrumbItem>
            <BreadcrumbItem current>续约合同</BreadcrumbItem>
          </Breadcrumb>
        </div>
      </Preview>
      <CodeBlock :code="CODE_ICON" />
    </DocSection>

    <DocSection title="Breadcrumb" description="容器只负责布局、滚动与 aria-label。">
      <PropsTable
        slug="breadcrumb"
        component="Breadcrumb"
        :rows="[
          { name: 'label', type: 'string', default: '&quot;Breadcrumb&quot;', description: 'nav 的无障碍名。' },
          { name: '默认插槽', type: 'slot', description: 'BreadcrumbItem 列表；分隔符由容器自动插入。' },
        ]"
      />
    </DocSection>

    <DocSection title="BreadcrumbItem" description="一级导航项。">
      <PropsTable
        slug="breadcrumb"
        component="BreadcrumbItem"
        :rows="[
          { name: 'href', type: 'string', description: '给值渲染成链接。' },
          { name: 'current', type: 'boolean', default: 'false', description: '标记当前页，不可交互。' },
          { name: 'icon', type: 'string', description: '前置图标名，16px，跟随本级颜色。' },
          { name: 'click 事件', type: 'event', description: '没有 href 时渲染成按钮并抛出点击。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
