<script setup lang="ts">
import { ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import Panel from "@/components/panel/Panel.vue";
import Steps from "@/components/steps/Steps.vue";
import Result from "@/components/result/Result.vue";
import Table from "@/components/table/Table.vue";
import Select from "@/components/select/Select.vue";
import Button from "@/components/button/Button.vue";
import Chip from "@/components/chip/Chip.vue";
import Popconfirm from "@/components/popconfirm/Popconfirm.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { toast } from "@/components/toast/store";

const step = ref(2);
const selectedFile = ref("2026Q4_客户应收台账_128条.xlsx");
const targetModule = ref("customers");

const STEP_ITEMS = [
  { title: "上传数据文件", description: "支持 CSV / XLSX" },
  { title: "字段映射", description: "匹配系统台账字段" },
  { title: "校验预览", description: "展开查看异常行原因" },
  { title: "导入结果", description: "生成回执与任务记录" },
];

const MAPPINGS = ref([
  { source: "企业全称", target: "name", sample: "杭州禾木网络有限公司" },
  { source: "统一信用代码", target: "creditCode", sample: "91330108MA2K8F219X" },
  { source: "应收金额(元)", target: "amount", sample: "216,000" },
  { source: "负责人姓名", target: "owner", sample: "陈嘉" },
]);

const FIELD_OPTIONS = [
  { value: "name", label: "客户名称 (name)" },
  { value: "creditCode", label: "信用代码 (creditCode)" },
  { value: "amount", label: "合同金额 (amount)" },
  { value: "owner", label: "负责人 (owner)" },
];

const PREVIEW_COLS = [
  { key: "line", label: "行号", width: "76px" },
  { key: "name", label: "客户名称" },
  { key: "amount", label: "应收金额", align: "right" as const },
  { key: "status", label: "校验状态", width: "110px" },
];

const previewRows = ref([
  { id: "r1", line: "#12", name: "杭州禾木网络有限公司", amount: "¥216,000", status: "通过", reason: "字段完整，信用代码校验通过。" },
  { id: "r2", line: "#19", name: "无锡蓝湾科技有限公司", amount: "¥128,000", status: "异常", reason: "统一信用代码长度不足 18 位（当前 16 位），建议补全或跳过。" },
  { id: "r3", line: "#27", name: "中电鸿信信息技术", amount: "¥1,280,000", status: "通过", reason: "匹配存量客户，将按「覆盖更新」策略合并。" },
  { id: "r4", line: "#41", name: "苏州思沃软件", amount: "¥-8,000", status: "异常", reason: "应收金额为负数，请确认是否为红字冲销单据。" },
]);

const tasks = ref([
  { id: "T-901", file: "2026Q4_客户应收台账_128条.xlsx", total: 128, ok: 126, fail: 2, time: "10 分钟前" },
  { id: "T-898", file: "风控黑名单设备指纹_1215.csv", total: 540, ok: 540, fail: 0, time: "昨天 16:40" },
]);

function finishImport() {
  step.value = 3;
  toast.success("批量导入任务已执行完成");
}

function removeTask(id: string) {
  tasks.value = tasks.value.filter((t) => t.id !== id);
  toast.info("已删除导入任务记录");
}
</script>

<template>
  <AppShell active="import-wizard" title="批量导入中心" crumb="系统治理">
    <header class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-title-1-semibold text-text-primary">数据批量导入与任务中心</h1>
        <p class="text-body-2-regular text-text-secondary">四步向导完成台账上传、字段映射、异常行展开核对与回执归档。</p>
      </div>
      <Button variant="secondary" leading-icon="QiDownload" @click="toast.info('已下载标准导入模板.xlsx')">
        下载模板
      </Button>
    </header>

    <Panel>
      <Steps v-model:current="step" clickable :items="STEP_ITEMS" />
    </Panel>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <!-- 左侧主向导卡片 -->
      <Panel :title="STEP_ITEMS[step].title" :description="STEP_ITEMS[step].description" class="lg:col-span-2">
        <!-- Step 0: 上传文件 -->
        <div v-if="step === 0" class="flex flex-col gap-4">
          <div class="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border-button-hover bg-background-muted/60 px-6 py-10 text-center">
            <span class="flex size-12 items-center justify-center rounded-2xl bg-accent-50 text-accent-600 dark:bg-accent-950/60">
              <QiIcon name="QiUpload" cls="size-6" />
            </span>
            <p class="text-body-medium text-text-primary">已选择：{{ selectedFile }}</p>
            <p class="text-caption-1-regular text-text-secondary">单次支持最多 50,000 行，自动识别 UTF-8 与 GBK 编码</p>
            <Button variant="secondary" size="small" @click="selectedFile = '2026Q4_客户台账_更新版.xlsx'; toast.success('已切换上传文件')">
              重新选择文件
            </Button>
          </div>
          <div class="flex items-center justify-between">
            <Select v-model="targetModule" :items="[{ value: 'customers', label: '目标台账：客户与应收' }, { value: 'rules', label: '目标台账：风控策略库' }]" size="small" class="w-60" />
            <Button @click="step = 1">下一步：字段映射</Button>
          </div>
        </div>

        <!-- Step 1: 字段映射 -->
        <div v-else-if="step === 1" class="flex flex-col gap-4">
          <div class="divide-y divide-separator-border rounded-xl border border-separator-border">
            <div v-for="m in MAPPINGS" :key="m.source" class="grid grid-cols-1 items-center gap-3 p-3 sm:grid-cols-3">
              <span class="text-body-2-medium text-text-primary">{{ m.source }}</span>
              <Select v-model="m.target" :items="FIELD_OPTIONS" size="small" />
              <span class="truncate font-mono text-caption-1-regular text-text-tertiary">示例：{{ m.sample }}</span>
            </div>
          </div>
          <div class="flex justify-end gap-2">
            <Button variant="secondary" @click="step = 0">上一步</Button>
            <Button @click="step = 2">下一步：校验预览</Button>
          </div>
        </div>

        <!-- Step 2: 校验预览（支持展开行看错误原因） -->
        <div v-else-if="step === 2" class="flex flex-col gap-4">
          <Table :columns="PREVIEW_COLS" :rows="previewRows" expandable :default-expanded-keys="['r2']" :customizable="false">
            <template #cell-status="{ row }">
              <Chip size="small" :color="row.status === '通过' ? 'lime' : 'rose'">{{ row.status }}</Chip>
            </template>
            <template #expanded="{ row }">
              <div class="flex items-center justify-between gap-3 text-caption-1-regular">
                <span class="text-text-secondary">校验明细：{{ row.reason }}</span>
                <Button v-if="row.status === '异常'" variant="secondary" size="small" @click="row.status = '通过'; row.reason = '已手动确认跳过校验'; toast.success('已标记为忽略异常')">
                  标记忽略
                </Button>
              </div>
            </template>
          </Table>
          <div class="flex justify-end gap-2">
            <Button variant="secondary" @click="step = 1">上一步</Button>
            <Button @click="finishImport">确认写入 126 条有效记录</Button>
          </div>
        </div>

        <!-- Step 3: 导入结果 -->
        <Result
          v-else
          status="success"
          title="批量导入任务已完成"
          description="已成功写入 126 条客户应收记录，2 条异常行已打包为错误明细供下载复核。"
        >
          <template #extra>
            <Button size="small" @click="step = 0">发起新导入</Button>
            <Button variant="secondary" size="small" leading-icon="QiDownload" @click="toast.info('已导出 2 条异常行 CSV')">
              下载异常明细
            </Button>
          </template>
        </Result>
      </Panel>

      <!-- 右侧近期任务记录 -->
      <Panel title="近期导入任务" description="支持气泡确认清理历史记录">
        <ul class="flex flex-col divide-y divide-separator-border">
          <li v-for="t in tasks" :key="t.id" class="flex flex-col gap-2 py-3 first:pt-0 last:pb-0">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="truncate text-body-2-medium text-text-primary">{{ t.file }}</p>
                <p class="text-caption-1-regular text-text-tertiary">{{ t.id }} · {{ t.time }}</p>
              </div>
              <Popconfirm title="确认删除该导入记录？" confirm-variant="danger" @confirm="removeTask(t.id)">
                <Button variant="secondary" size="small">删除</Button>
              </Popconfirm>
            </div>
            <div class="flex items-center gap-2 text-caption-1-medium">
              <Chip size="small" color="lime">成功 {{ t.ok }}</Chip>
              <Chip v-if="t.fail > 0" size="small" color="rose">异常 {{ t.fail }}</Chip>
            </div>
          </li>
        </ul>
      </Panel>
    </div>
  </AppShell>
</template>
