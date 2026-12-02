<script setup lang="ts">
import GuidePage from "../GuidePage.vue";
import DocSection from "../DocSection.vue";
import QiIcon from "@/components/icon/QiIcon.vue";

/**
 * 模板页。
 *
 * 只列仓库里真的在跑的页面（台账与自检页），每张卡点开就是那个页面本身。
 * 参考站有 13 个模板，这一版迁移过来只有 2 个 —— 补齐之前不摆空卡片，
 * 缺的形态放在下方表格里说明该由哪些组件拼。
 */
const TEMPLATES = [
  {
    title: "客户台账",
    copy: "台账页：KPI 卡 + 筛选条 + 可分页表格。",
    href: "/",
    image: "/previews/customers.png",
  },
  {
    title: "模块演示",
    copy: "全部组件的自检页：区块与表单控件按分组排开。",
    href: "/?view=kit",
    image: "/previews/kit.png",
  },
];

const CHOICES = [
  {
    need: "台账 / 列表（多字段、筛选）",
    stack: "Table + Pagination + 筛选条",
    ready: "客户台账",
  },
  {
    need: "组件自检 / 联调",
    stack: "分组的区块容器 + 各类表单控件",
    ready: "模块演示",
  },
  {
    need: "新建 / 编辑",
    stack: "Modal 或 Drawer + Input 系列 + Button",
    ready: "按组件页拼",
  },
  {
    need: "查看单条",
    stack: "详情卡（表面 Surface 分层）+ 状态标签",
    ready: "按组件页拼",
  },
];
</script>

<template>
  <GuidePage crumb="基础规范" title="模板" description="仓库里在用的页面，预览可直接操作。">
    <div class="grid grid-cols-1 gap-4 pt-6 sm:grid-cols-2">
      <a
        v-for="item in TEMPLATES"
        :key="item.title"
        :href="item.href"
        target="_blank"
        rel="noreferrer"
        class="group flex flex-col overflow-hidden rounded-2xl border border-border-button-default transition-colors duration-150 hover:border-border-button-hover"
      >
        <div class="aspect-[16/10] overflow-hidden border-b border-border-button-default bg-background-secondary-default">
          <img
            :src="item.image"
            :alt="item.title"
            class="size-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </div>
        <div class="flex flex-col gap-1 p-4">
          <div class="flex items-center gap-1.5">
            <p class="text-body-medium text-text-primary">{{ item.title }}</p>
            <QiIcon name="QiArrowRight" cls="size-3.5 text-text-tertiary opacity-0 transition-opacity group-hover:opacity-100" />
          </div>
          <p class="text-body-2-regular text-text-secondary">{{ item.copy }}</p>
        </div>
      </a>
    </div>

    <DocSection title="怎么选">
      <div class="overflow-hidden rounded-2xl border border-border-button-default">
        <table class="w-full border-collapse text-left">
          <thead>
            <tr class="border-b border-separator-border">
              <th class="px-4 py-2.5 text-caption-1-medium font-normal text-text-tertiary">需求形态</th>
              <th class="px-4 py-2.5 text-caption-1-medium font-normal text-text-tertiary">用哪一套</th>
              <th class="px-4 py-2.5 text-caption-1-medium font-normal text-text-tertiary">现成模板</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in CHOICES" :key="row.need" class="border-b border-separator-border last:border-b-0">
              <td class="px-4 py-2.5 align-top text-body-2-medium text-text-primary">{{ row.need }}</td>
              <td class="px-4 py-2.5 align-top text-body-2-regular text-text-secondary">{{ row.stack }}</td>
              <td class="px-4 py-2.5 align-top text-body-2-regular whitespace-nowrap text-text-tertiary">{{ row.ready }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </DocSection>
  </GuidePage>
</template>
