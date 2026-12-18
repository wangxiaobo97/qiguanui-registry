<script setup lang="ts">
import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import Panel from "@/components/panel/Panel.vue";
import Table from "@/components/table/Table.vue";
import Pagination from "@/components/pagination/Pagination.vue";
import Transfer from "@/components/transfer/Transfer.vue";
import Modal from "@/components/modal/Modal.vue";
import Popconfirm from "@/components/popconfirm/Popconfirm.vue";
import Button from "@/components/button/Button.vue";
import Chip from "@/components/chip/Chip.vue";
import { cx } from "@/lib/cx";
import { toast } from "@/components/toast/store";

const GROUPS = [
  { code: "ar_status", name: "应收账款状态", module: "业财" },
  { code: "risk_level", name: "风险事件等级", module: "风控" },
  { code: "approval_type", name: "审批单据类型", module: "治理" },
  { code: "ticket_priority", name: "工单优先级", module: "协作" },
];

const activeGroup = ref("ar_status");
const page = ref(1);
const pageSize = ref(10);
const assignOpen = ref(false);
const assignedModules = ref(["finance", "crm"]);

const ALL_MODULES = [
  { key: "finance", label: "财务对账台账", description: "FinanceLedger" },
  { key: "crm", label: "客户与商机管理", description: "Customers / Pipeline" },
  { key: "risk", label: "风控规则引擎", description: "Rules / Strategies" },
  { key: "audit", label: "操作审计日志", description: "AuditLogs" },
  { key: "ai", label: "AI 问答知识库", description: "AiChat" },
];

const dictItems = ref([
  { id: "d1", group: "ar_status", label: "待开票", value: "PENDING_INVOICE", sort: 1, enabled: true },
  { id: "d2", group: "ar_status", label: "已开票待回款", value: "INVOICED", sort: 2, enabled: true },
  { id: "d3", group: "ar_status", label: "已逾期", value: "OVERDUE", sort: 3, enabled: true },
  { id: "d4", group: "ar_status", label: "已核销", value: "SETTLED", sort: 4, enabled: true },
  { id: "d5", group: "risk_level", label: "高危拦截", value: "HIGH", sort: 1, enabled: true },
  { id: "d6", group: "risk_level", label: "中危人审", value: "MEDIUM", sort: 2, enabled: true },
  { id: "d7", group: "approval_type", label: "框架合同特批", value: "CONTRACT_DISCOUNT", sort: 1, enabled: true },
  { id: "d8", group: "ticket_priority", label: "P0 紧急阻断", value: "P0", sort: 1, enabled: true },
]);

const currentItems = computed(() => dictItems.value.filter((i) => i.group === activeGroup.value));

const COLUMNS = [
  { key: "label", label: "字典标签" },
  { key: "value", label: "枚举键值" },
  { key: "sort", label: "排序", width: "80px", align: "right" as const },
  { key: "enabled", label: "状态", width: "90px" },
  { key: "actions", label: "操作", width: "100px", align: "right" as const },
];

function deleteItem(id: string) {
  dictItems.value = dictItems.value.filter((i) => i.id !== id);
  toast.success("已删除字典项");
}
</script>

<template>
  <AppShell active="dictionary" title="数据字典" crumb="系统治理">
    <header class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-title-1-semibold text-text-primary">数据字典与系统参数管理</h1>
        <p class="text-body-2-regular text-text-secondary">统一维护跨模块枚举值，支持穿梭框批量授权生效范围与气泡确认删除。</p>
      </div>
      <Button leading-icon="QiSliders" @click="assignOpen = true">批量授权模块</Button>
    </header>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
      <Panel title="字典分组" description="共 4 组核心枚举">
        <ul class="flex flex-col gap-1">
          <li v-for="g in GROUPS" :key="g.code">
            <button
              type="button"
              :class="
                cx(
                  'flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left transition-colors',
                  activeGroup === g.code
                    ? 'bg-accent-50 text-accent-700 dark:bg-accent-950/60 dark:text-accent-300'
                    : 'text-text-secondary hover:bg-background-secondary-default hover:text-text-primary',
                )
              "
              @click="activeGroup = g.code"
            >
              <span class="flex min-w-0 flex-col">
                <span class="truncate text-body-2-medium">{{ g.name }}</span>
                <code class="truncate font-mono text-caption-1-regular opacity-70">{{ g.code }}</code>
              </span>
              <Chip size="small" color="neutral">{{ g.module }}</Chip>
            </button>
          </li>
        </ul>
      </Panel>

      <Panel title="字典项明细" :description="`当前分组：${activeGroup} · 已授权 ${assignedModules.length} 个业务模块`">
        <Table :columns="COLUMNS" :rows="currentItems">
          <template #cell-value="{ row }">
            <code class="rounded bg-background-secondary-default px-1.5 py-0.5 font-mono text-caption-1-regular text-text-primary">
              {{ row.value }}
            </code>
          </template>
          <template #cell-enabled="{ row }">
            <Chip size="small" :color="row.enabled ? 'lime' : 'neutral'">{{ row.enabled ? "启用" : "停用" }}</Chip>
          </template>
          <template #cell-actions="{ row }">
            <Popconfirm title="确认删除该枚举项？" description="引用该键值的历史记录将显示原始编码。" confirm-variant="danger" @confirm="deleteItem(String(row.id))">
              <Button variant="secondary" size="small">删除</Button>
            </Popconfirm>
          </template>
        </Table>

        <div class="mt-4 border-t border-separator-border pt-4">
          <Pagination
            v-model:page="page"
            v-model:page-size="pageSize"
            :total="currentItems.length"
            :total-pages="2"
            :page-sizes="[10, 20, 50]"
          />
        </div>
      </Panel>
    </div>

    <Modal v-model:open="assignOpen" title="批量授权字典生效模块" size="lg">
      <Transfer v-model="assignedModules" :items="ALL_MODULES" :titles="['未授权模块', '已授权模块']" />
      <template #footer>
        <Button variant="secondary" @click="assignOpen = false">取消</Button>
        <Button @click="assignOpen = false; toast.success(`已同步授权至 ${assignedModules.length} 个模块`)">保存授权</Button>
      </template>
    </Modal>
  </AppShell>
</template>
