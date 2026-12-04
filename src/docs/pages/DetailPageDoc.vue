<script setup lang="ts">
import DetailPage from "@/components/detail-page/DetailPage.vue";
import Panel from "@/components/panel/Panel.vue";
import Button from "@/components/button/Button.vue";
import IconButton from "@/components/button/IconButton.vue";
import Avatar from "@/components/avatar/Avatar.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("detail-page")!;

const INSTALL_COMMAND = "把 src/components/detail-page/ 下的 DetailPage.vue 与 types.ts 装进项目。";

const STATS = [
  { label: "预计金额", value: "¥980,000" },
  { label: "赢单概率", value: "65%" },
  { label: "负责人", value: "王小雨" },
  { label: "下一步", value: "方案评审" },
];

const CODE_BASIC = `<DetailPage
  title="中电鸿信 · 风控中台"
  subtitle="中电鸿信信息科技 · OP-2026-0417 · 最近更新 12-02"
  avatar-text="中"
  :badges="[{ label: '方案', color: 'blue' }, { label: '进行中' }]"
  :stats="stats"
  back-href="/?view=tpl&t=customers"
  back-label="客户台账"
>
  <template #actions>
    <Button variant="secondary" leading-icon="QiPencil">编辑</Button>
    <Button leading-icon="QiArrowRight">推进阶段</Button>
    <IconButton icon="QiMoreVert" label="更多操作" />
  </template>

  <template #tabs>
    <Tabs v-model="tab" :items="tabs" />
  </template>

  <Panel title="概览">…</Panel>
</DetailPage>`;

const CODE_STATS = `<!-- 数字行可以整块替换：放图表、放标签都行 -->
<DetailPage title="…" subtitle="…">
  <template #stats>
    <div class="col-span-2 text-body-2-regular text-text-secondary">自定义统计区</div>
  </template>
</DetailPage>`;
</script>

<template>
  <DocPage slug="detail-page" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASIC" :install-command="INSTALL_COMMAND">
      <DetailPage
        class="w-full"
        title="中电鸿信 · 风控中台"
        subtitle="中电鸿信信息科技 · OP-2026-0417 · 最近更新 12-02"
        avatar-text="中"
        :badges="[{ label: '方案', color: 'blue' }, { label: '进行中' }]"
        :stats="STATS"
      >
        <template #actions>
          <Button size="small" variant="secondary" leading-icon="QiPencil">编辑</Button>
          <Button size="small" leading-icon="QiArrowRight">推进阶段</Button>
          <IconButton icon="QiMoreVert" size="small" label="更多操作" />
        </template>
      </DetailPage>
    </HeroPreview>

    <InstallBlock slug="detail-page" :deps="[]" />

    <DocSection
      title="头卡只放第一眼要判断的四件事"
      description="标题、状态、关键数字、主操作。剩下的字段一律往下排 —— 头卡一旦变成长表单，扫读就失效了，而详情页最需要的能力恰恰是扫读。"
    >
      <Preview>
        <DetailPage
          class="w-full max-w-[720px]"
          title="EV-8839 · 提现请求集中来自 3 个新设备"
          subtitle="风险事件 · 高优先级 · 触发于 09:41"
          avatar-text="险"
          :badges="[{ label: '待处置', color: 'rose' }]"
          :stats="[
            { label: '涉及账号', value: '12' },
            { label: '涉及金额', value: '¥86,400' },
            { label: '命中规则', value: 'R-2087' },
            { label: '等待时长', value: '18 分钟' },
          ]"
        >
          <template #actions>
            <Button size="small">封禁并冻结</Button>
          </template>
        </DetailPage>
      </Preview>
      <CodeBlock :code="CODE_BASIC" />
    </DocSection>

    <DocSection
      title="标签栏放在卡外面"
      description="#tabs 故意渲染在头卡之后、不在卡内。塞进卡里，标签栏的下划线和卡片的描边会挤在一起，还多出一条没意义的分隔线。"
    >
      <CodeBlock
        code="<DetailPage …>
  <template #tabs>
    <Tabs v-model=&quot;tab&quot; :items=&quot;tabs&quot; />
  </template>
  <Panel title=&quot;概览&quot;>…</Panel>
</DetailPage>"
      />
    </DocSection>

    <DocSection
      title="数字行可以整块换掉"
      description="统计行是插槽。四个数字是最常见的情形，但有时那里更适合放一条进度、一组标签 —— 那就用 #stats 自己排，组件不拦。"
    >
      <CodeBlock :code="CODE_STATS" />
    </DocSection>

    <DocSection title="DetailPage" description="只排头卡；正文、标签栏、右栏都由页面决定。">
      <PropsTable slug="detail-page" component="DetailPage" />
    </DocSection>
  </DocPage>
</template>
