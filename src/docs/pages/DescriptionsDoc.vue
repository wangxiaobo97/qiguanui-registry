<script setup lang="ts">
import Descriptions from "@/components/descriptions/Descriptions.vue";
import type { DescriptionItem } from "@/components/descriptions/types";
import Chip from "@/components/chip/Chip.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("descriptions")!;

const INSTALL_COMMAND = "把 src/components/descriptions/Descriptions.vue 与公共文件按路径复制进项目。";

const CONTRACT_ITEMS: DescriptionItem[] = [
  { key: "code", label: "合同编号", value: "HT-2026-1208-019", copyable: true, mono: true },
  { key: "customer", label: "签约主体", value: "中电鸿信信息科技有限公司" },
  { key: "status", label: "合同状态", value: "审批中" },
  { key: "amount", label: "合同总额（含税）", value: "¥1,280,000.00", mono: true },
  { key: "tax", label: "纳税人识别号", value: "91320100MA1X88294K", copyable: true, mono: true },
  { key: "term", label: "账期约定", value: "验收后 30 个工作日" },
  { key: "remark", label: "备注说明", value: "含一年标准维保与两次现场巡检，分三期回款（30% / 50% / 20%）。", span: 3 },
];

const CODE_DEMO = `<Descriptions :items="items" :columns="3" bordered>
  <template #value-status>
    <Chip color="yellow" variant="caption">审批中</Chip>
  </template>
</Descriptions>`;
</script>

<template>
  <DocPage slug="descriptions" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_DEMO" :install-command="INSTALL_COMMAND">
      <div class="w-full">
        <Descriptions :items="CONTRACT_ITEMS" :columns="3" bordered>
          <template #value-status>
            <Chip color="yellow" variant="caption">审批中</Chip>
          </template>
        </Descriptions>
      </div>
    </HeroPreview>

    <InstallBlock slug="descriptions" :deps="['qingicon']" />

    <DocSection title="无框态（信息概览）" description="详情页卡片内部常用无框态，更轻量。">
      <Preview>
        <div class="w-full">
          <Descriptions :items="CONTRACT_ITEMS.slice(0, 6)" :columns="3" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_DEMO" />
    </DocSection>

    <DocSection title="Descriptions">
      <PropsTable slug="descriptions" component="Descriptions" />
    </DocSection>
  </DocPage>
</template>
