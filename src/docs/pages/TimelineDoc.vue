<script setup lang="ts">
import Timeline from "@/components/timeline/Timeline.vue";
import type { TimelineItem } from "@/components/timeline/types";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("timeline")!;

const INSTALL_COMMAND = "把 src/components/timeline/Timeline.vue 与公共文件按路径复制进项目。";

const APPROVAL_FLOW: TimelineItem[] = [
  { id: "1", title: "发起合同审批", actor: "王小雨", time: "12-08 09:30", description: "提交年度框架协议与报价明细。", status: "done" },
  { id: "2", title: "销售总监审核", actor: "李振东", time: "12-08 11:15", description: "同意折扣方案（8.8 折），转法务审核。", status: "done" },
  { id: "3", title: "法务条款审核", actor: "陈嘉", time: "处理中", description: "正在复核违约责任与知识产权归属条款。", status: "active" },
  { id: "4", title: "财务复核 & 用印", actor: "周亦", status: "pending" },
];

const CODE_VERTICAL = `<Timeline :items="items" />`;
const CODE_HORIZONTAL = `<Timeline :items="items" mode="horizontal" />`;
</script>

<template>
  <DocPage slug="timeline" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_VERTICAL" :install-command="INSTALL_COMMAND">
      <div class="w-full max-w-[520px]">
        <Timeline :items="APPROVAL_FLOW" />
      </div>
    </HeroPreview>

    <InstallBlock slug="timeline" :deps="['qingicon']" />

    <DocSection title="横向阶段进度" description="单据或商机顶部展示当前所处审批/推进阶段。">
      <Preview>
        <div class="w-full">
          <Timeline :items="APPROVAL_FLOW" mode="horizontal" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_HORIZONTAL" />
    </DocSection>

    <DocSection title="Timeline">
      <PropsTable slug="timeline" component="Timeline" />
    </DocSection>
  </DocPage>
</template>
