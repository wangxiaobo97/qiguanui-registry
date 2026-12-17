<script setup lang="ts">
import { ref } from "vue";
import Transfer from "@/components/transfer/Transfer.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("transfer")!;
const targetKeys = ref(["ar_status", "risk_level"]);
const ITEMS = [
  { key: "ar_status", label: "应收状态", description: "ar_status · 业财模块" },
  { key: "risk_level", label: "风险等级", description: "risk_level · 风控模块" },
  { key: "contract_type", label: "合同类型", description: "contract_type · 业财模块" },
  { key: "ticket_sla", label: "工单 SLA 等级", description: "ticket_sla · 客服模块" },
  { key: "audit_action", label: "审计动作类型", description: "audit_action · 系统治理" },
];

const CODE = `<Transfer
  v-model="targetKeys"
  :items="items"
  :titles="['全部字典', '已授权模块']"
  searchable
/>`;
</script>

<template>
  <DocPage slug="transfer" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE" install-command="把 src/components/transfer/Transfer.vue 复制进项目。">
      <div class="w-full max-w-2xl">
        <Transfer v-model="targetKeys" :items="ITEMS" :titles="['全部字典', '已授权模块']" />
      </div>
    </HeroPreview>

    <InstallBlock slug="transfer" />

    <DocSection title="双栏检索与全选" description="左右两栏独立支持搜索与全选，适合批量权限分配与字段授权。">
      <Preview>
        <div class="w-full max-w-2xl">
          <Transfer v-model="targetKeys" :items="ITEMS" :titles="['待分配', '已分配']" />
        </div>
      </Preview>
      <CodeBlock :code="CODE" />
    </DocSection>

    <PropsTable slug="transfer" />
  </DocPage>
</template>
