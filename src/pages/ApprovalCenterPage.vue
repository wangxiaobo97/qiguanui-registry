<script setup lang="ts">
import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import StatCard from "@/components/stat-card/StatCard.vue";
import Tabs from "@/components/tabs/Tabs.vue";
import RecordTable from "@/components/record-table/RecordTable.vue";
import FilterBar from "@/components/filter-bar/FilterBar.vue";
import type { TableColumn } from "@/components/table/types";
import SearchField from "@/components/search-field/SearchField.vue";
import Select from "@/components/select/Select.vue";
import Button from "@/components/button/Button.vue";
import Avatar from "@/components/avatar/Avatar.vue";
import Chip from "@/components/chip/Chip.vue";
import Drawer from "@/components/drawer/Drawer.vue";
import Descriptions from "@/components/descriptions/Descriptions.vue";
import type { DescriptionItem } from "@/components/descriptions/types";
import Timeline from "@/components/timeline/Timeline.vue";
import type { TimelineItem } from "@/components/timeline/types";
import Textarea from "@/components/textarea/Textarea.vue";
import Divider from "@/components/divider/Divider.vue";
import { toast } from "@/components/toast/store";
import { fmtMoney } from "./_shared/data";

/**
 * 审批中心（流程待办聚合页）：
 * 串联 StatCard、Tabs（待办/发起/已办/抄送）、RecordTable（批量审批）、Drawer（Descriptions + Timeline + 批复意见）。
 */

type ApprovalCategory = "合同用印" | "付款核销" | "规则发布" | "权限申请" | "费用报销";
type ApprovalStatus = "待审批" | "已通过" | "已驳回" | "已抄送";
type ApprovalTab = "pending" | "initiated" | "done" | "cc";
type AvatarColor = "blue" | "pink" | "lime" | "purple" | "yellow" | "cyan" | "neutral";

interface ApprovalItem {
  id: string;
  title: string;
  category: ApprovalCategory;
  applicant: string;
  initials: string;
  color: AvatarColor;
  dept: string;
  summary: string;
  amount?: number;
  urgent: boolean;
  submittedAt: string;
  currentNode: string;
  status: ApprovalStatus;
  bucket: ApprovalTab;
  steps: TimelineItem[];
}

const approvals = ref<ApprovalItem[]>([
  {
    id: "AP-20261217-01",
    title: "中电鸿信年度框架协议（8.8 折特批）",
    category: "合同用印",
    applicant: "李振东",
    initials: "李",
    color: "blue",
    dept: "企业客户部",
    summary: "年度风控引擎订阅 + 私有化部署，含税总额 ¥1,280,000，申请 8.8 折并加急用印。",
    amount: 1280000,
    urgent: true,
    submittedAt: "2026-12-17 08:45",
    currentNode: "风控与法务复核",
    status: "待审批",
    bucket: "pending",
    steps: [
      { id: "s1", title: "提交合同审批", actor: "李振东", time: "12-17 08:45", description: "附上报价明细与客户资信评估报告。", status: "done" },
      { id: "s2", title: "大区总监审批", actor: "周亦", time: "12-17 09:05", description: "大客户续约战略单，同意折扣方案。", status: "done" },
      { id: "s3", title: "风控与法务复核", actor: "王小雨（当前）", time: "待处理", description: "需复核违约上限及数据跨境条款。", status: "active" },
      { id: "s4", title: "财务归档用印", actor: "孙悦", status: "pending" },
    ],
  },
  {
    id: "AP-20261217-02",
    title: "高危交易限额规则 v3.4 灰度上线",
    category: "规则发布",
    applicant: "陈嘉",
    initials: "陈",
    color: "lime",
    dept: "规则引擎组",
    summary: "调整单日大额转账触发阈值由 50 万降至 30 万，预计影响日均 1.2% 订单进入人工复审。",
    urgent: true,
    submittedAt: "2026-12-17 08:12",
    currentNode: "风控负责人审批",
    status: "待审批",
    bucket: "pending",
    steps: [
      { id: "s1", title: "发起规则发布", actor: "陈嘉", time: "12-17 08:12", description: "回测近 30 天样本，误杀率 < 0.08%。", status: "done" },
      { id: "s2", title: "风控负责人审批", actor: "王小雨（当前）", time: "待处理", description: "确认灰度比例（10%）与回滚预案。", status: "active" },
      { id: "s3", title: "生产环境生效", actor: "自动发布", status: "pending" },
    ],
  },
  {
    id: "AP-20261216-09",
    title: "申请「审计专员」跨部门只读数据权限",
    category: "权限申请",
    applicant: "林静",
    initials: "林",
    color: "pink",
    dept: "合规审计组",
    summary: "因 Q4 内控审计需要，申请临时开通财务核销台账与合同附件 30 天只读权限。",
    urgent: false,
    submittedAt: "2026-12-16 17:30",
    currentNode: "管理员授权审批",
    status: "待审批",
    bucket: "pending",
    steps: [
      { id: "s1", title: "提交权限申请", actor: "林静", time: "12-16 17:30", description: "有效期：2026-12-17 至 2027-01-16。", status: "done" },
      { id: "s2", title: "管理员授权审批", actor: "王小雨（当前）", time: "待处理", status: "active" },
    ],
  },
  {
    id: "AP-20261216-07",
    title: "华东云资源 12 月账单付款核销",
    category: "付款核销",
    applicant: "吴凯",
    initials: "吴",
    color: "purple",
    dept: "平台研发部",
    summary: "12 月份生产集群弹性算力与对象存储费用结算，已附增值税专用发票。",
    amount: 86400,
    urgent: false,
    submittedAt: "2026-12-16 15:20",
    currentNode: "部门负责人确认",
    status: "待审批",
    bucket: "pending",
    steps: [
      { id: "s1", title: "提交付款单", actor: "吴凯", time: "12-16 15:20", description: "较上月下降 4.2%，已核对账单明细。", status: "done" },
      { id: "s2", title: "部门负责人确认", actor: "王小雨（当前）", time: "待处理", status: "active" },
      { id: "s3", title: "财务打款", actor: "孙悦", status: "pending" },
    ],
  },
  {
    id: "AP-20261215-14",
    title: "Q4 反欺诈策略集批量降级演练",
    category: "规则发布",
    applicant: "王小雨",
    initials: "王",
    color: "blue",
    dept: "风控与合规部",
    summary: "计划周五晚 23:00 执行核心策略集群熔断切换演练，预计窗口 15 分钟。",
    urgent: false,
    submittedAt: "2026-12-15 16:05",
    currentNode: "运维总监审批",
    status: "待审批",
    bucket: "initiated",
    steps: [
      { id: "s1", title: "发起变更申请", actor: "王小雨", time: "12-15 16:05", status: "done" },
      { id: "s2", title: "运维总监审批", actor: "吴凯", time: "处理中", status: "active" },
    ],
  },
  {
    id: "AP-20261214-03",
    title: "苏州思沃软件续约回款 90 万核销确认",
    category: "付款核销",
    applicant: "孙悦",
    initials: "孙",
    color: "blue",
    dept: "财务与内控部",
    summary: "银行流水已到账 900,000 元，核销首期应收款并更新客户信用额度。",
    amount: 900000,
    urgent: false,
    submittedAt: "2026-12-14 11:20",
    currentNode: "已完成",
    status: "已通过",
    bucket: "done",
    steps: [
      { id: "s1", title: "提交核销申请", actor: "孙悦", time: "12-14 11:20", status: "done" },
      { id: "s2", title: "风控额度复核", actor: "王小雨", time: "12-14 13:08", description: "流水核对无误，同意释放额度。", status: "done" },
    ],
  },
  {
    id: "AP-20261213-11",
    title: "华东大区差旅与客户招待费报销",
    category: "费用报销",
    applicant: "周亦",
    initials: "周",
    color: "lime",
    dept: "华东大区",
    summary: "南京与杭州大客户年度拜访交通住宿费用合计 ¥6,820。",
    amount: 6820,
    urgent: false,
    submittedAt: "2026-12-13 18:10",
    currentNode: "已归档",
    status: "已抄送",
    bucket: "cc",
    steps: [
      { id: "s1", title: "提交报销单", actor: "周亦", time: "12-13 18:10", status: "done" },
      { id: "s2", title: "财务审核通过", actor: "孙悦", time: "12-14 09:40", description: "票据齐全，已转出纳打款并抄送相关部门。", status: "done" },
    ],
  },
]);

const activeTab = ref("pending");
const query = ref("");
const categoryFilter = ref("all");
const selectedIds = ref<string[]>([]);
const page = ref(1);

const CATEGORY_OPTIONS = [
  { value: "all", label: "全部类型" },
  { value: "合同用印", label: "合同用印" },
  { value: "付款核销", label: "付款核销" },
  { value: "规则发布", label: "规则发布" },
  { value: "权限申请", label: "权限申请" },
  { value: "费用报销", label: "费用报销" },
];

const pendingCount = computed(() => approvals.value.filter((a) => a.bucket === "pending").length);
const initiatedCount = computed(() => approvals.value.filter((a) => a.bucket === "initiated").length);
const doneCount = computed(() => approvals.value.filter((a) => a.bucket === "done").length);
const ccCount = computed(() => approvals.value.filter((a) => a.bucket === "cc").length);

const tabs = computed(() => [
  { value: "pending", label: "待我审批", count: pendingCount.value },
  { value: "initiated", label: "我发起的", count: initiatedCount.value },
  { value: "done", label: "已处理", count: doneCount.value },
  { value: "cc", label: "抄送我的", count: ccCount.value },
]);

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  return approvals.value.filter((a) => {
    if (a.bucket !== activeTab.value) return false;
    if (categoryFilter.value !== "all" && a.category !== categoryFilter.value) return false;
    if (q && !`${a.id} ${a.title} ${a.applicant} ${a.dept} ${a.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
});

const columns: TableColumn[] = [
  { key: "title", label: "审批事项", width: "260px", sticky: "left", locked: true },
  { key: "category", label: "类型", width: "100px" },
  { key: "applicant", label: "发起人", width: "136px" },
  { key: "amount", label: "涉及金额", width: "116px", align: "right", sortable: true },
  { key: "currentNode", label: "当前节点", width: "136px" },
  { key: "status", label: "状态", width: "92px" },
  { key: "submittedAt", label: "提交时间", width: "144px", sortable: true },
  { key: "actions", label: "操作", width: "96px", align: "right", sticky: "right", locked: true },
];

/* ───────────────────────── 抽屉详情与审批动作 ───────────────────────── */
const drawerOpen = ref(false);
const activeItem = ref<ApprovalItem | null>(null);
const comment = ref("");

const QUICK_COMMENTS = ["同意，按流程推进", "已核对明细，同意通过", "请补充附件后重新提交"];

function openDetail(row: ApprovalItem) {
  activeItem.value = row;
  comment.value = "";
  drawerOpen.value = true;
}

const detailDescriptions = computed<DescriptionItem[]>(() => {
  const item = activeItem.value;
  if (!item) return [];
  return [
    { key: "id", label: "审批单号", value: item.id, mono: true, copyable: true },
    { key: "category", label: "业务类型", value: item.category },
    { key: "applicant", label: "发起人", value: `${item.applicant}（${item.dept}）` },
    { key: "amount", label: "涉及金额", value: item.amount ? fmtMoney(item.amount) : "—", mono: true },
    { key: "submittedAt", label: "提交时间", value: item.submittedAt, mono: true },
    { key: "node", label: "当前节点", value: item.currentNode },
  ];
});

function handleDecision(decision: "approve" | "reject") {
  const item = activeItem.value;
  if (!item) return;
  if (decision === "reject" && !comment.value.trim()) {
    toast.error("驳回时请填写驳回原因");
    return;
  }
  const now = "12-17 09:42";
  const activeStep = item.steps.find((s) => s.status === "active");
  if (activeStep) {
    activeStep.status = decision === "approve" ? "done" : "error";
    activeStep.time = now;
    activeStep.description = comment.value.trim() || (decision === "approve" ? "同意通过。" : "驳回修改。");
  }
  item.status = decision === "approve" ? "已通过" : "已驳回";
  item.currentNode = decision === "approve" ? "已完成" : "已退回发起人";
  item.bucket = "done";
  drawerOpen.value = false;
  selectedIds.value = selectedIds.value.filter((id) => id !== item.id);
  if (decision === "approve") {
    toast.success(`已同意「${item.title}」`);
  } else {
    toast.info(`已驳回「${item.title}」`);
  }
}

function bulkApprove() {
  const set = new Set(selectedIds.value);
  let count = 0;
  approvals.value.forEach((item) => {
    if (set.has(item.id) && item.bucket === "pending") {
      const activeStep = item.steps.find((s) => s.status === "active");
      if (activeStep) {
        activeStep.status = "done";
        activeStep.time = "12-17 09:42";
        activeStep.description = "批量审批通过。";
      }
      item.status = "已通过";
      item.currentNode = "已完成";
      item.bucket = "done";
      count += 1;
    }
  });
  selectedIds.value = [];
  toast.success(`已批量同意 ${count} 条审批单`);
}
</script>

<template>
  <AppShell active="approvals" title="审批中心" crumb="协作">
    <div class="mx-auto flex w-full max-w-[1440px] flex-col gap-5">
      <!-- 顶部指标 -->
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="待我审批" :value="`${pendingCount} 条`" :delta="pendingCount > 0 ? '含 2 条加急' : '已全部清零'" :delta-direction="pendingCount > 0 ? 'up' : undefined" />
        <StatCard label="本周已处理" :value="`${doneCount + 18} 条`" delta="通过率 94%" />
        <StatCard label="我发起的" :value="`${initiatedCount} 条`" delta="1 条流转中" />
        <StatCard label="平均审批耗时" value="1.8 小时" delta="-18% 较上周" delta-direction="down" />
      </div>

      <!-- 分类标签 + 台账 -->
      <Tabs v-model="activeTab" :tabs="tabs" @update:model-value="selectedIds = []">
        <template v-for="t in tabs" :key="t.value" #[t.value]>
          <RecordTable
            v-model="selectedIds"
            v-model:page="page"
            :columns="columns"
            :rows="filtered"
            :selectable="activeTab === 'pending'"
            :page-size="10"
            storage-key="approval-center"
            empty-text="当前分类下暂无审批单据"
          >
            <template #toolbar>
              <FilterBar :selected-count="selectedIds.length" unit="条">
                <SearchField v-model="query" placeholder="搜单号、标题或发起人" size="small" class="w-60" />
                <Select v-model="categoryFilter" :items="CATEGORY_OPTIONS" size="small" class="w-36" />
                <template #bulk>
                  <Button size="small" leading-icon="QiCharCheck" @click="bulkApprove">批量同意</Button>
                </template>
              </FilterBar>
            </template>

            <template #cell-title="{ row }">
              <div class="flex flex-col gap-0.5">
                <div class="flex items-center gap-1.5">
                  <Chip v-if="row.urgent" size="small" color="rose">加急</Chip>
                  <button
                    type="button"
                    class="cursor-pointer truncate text-left text-body-2-medium text-text-primary hover:text-accent-600"
                    @click="openDetail(row as unknown as ApprovalItem)"
                  >
                    {{ row.title }}
                  </button>
                </div>
                <span class="font-mono text-caption-1-regular text-text-tertiary">{{ row.id }}</span>
              </div>
            </template>

            <template #cell-category="{ row }">
              <Chip size="small" color="gray">{{ row.category }}</Chip>
            </template>

            <template #cell-applicant="{ row }">
              <div class="flex items-center gap-2">
                <Avatar size="xs" :color="(row as unknown as ApprovalItem).color" :initials="(row as unknown as ApprovalItem).initials" />
                <div class="flex min-w-0 flex-col">
                  <span class="truncate text-body-2-regular text-text-primary">{{ row.applicant }}</span>
                  <span class="truncate text-caption-1-regular text-text-tertiary">{{ row.dept }}</span>
                </div>
              </div>
            </template>

            <template #cell-amount="{ row }">
              <span class="font-mono text-body-2-medium text-text-primary">
                {{ row.amount ? fmtMoney(Number(row.amount)) : "—" }}
              </span>
            </template>

            <template #cell-status="{ row }">
              <Chip
                size="small"
                :color="
                  row.status === '已通过'
                    ? 'lime'
                    : row.status === '已驳回'
                      ? 'rose'
                      : row.status === '待审批'
                        ? 'yellow'
                        : 'blue'
                "
              >
                {{ row.status }}
              </Chip>
            </template>

            <template #cell-submittedAt="{ row }">
              <span class="font-mono text-caption-1-regular text-text-secondary">{{ row.submittedAt }}</span>
            </template>

            <template #cell-actions="{ row }">
              <Button
                :variant="activeTab === 'pending' ? 'primary' : 'secondary'"
                size="small"
                @click="openDetail(row as unknown as ApprovalItem)"
              >
                {{ activeTab === 'pending' ? '审批' : '查看' }}
              </Button>
            </template>
          </RecordTable>
        </template>
      </Tabs>
    </div>

    <!-- 审批详情与批复抽屉 -->
    <Drawer
      v-model:open="drawerOpen"
      :title="activeItem ? activeItem.title : '审批详情'"
      size="lg"
    >
      <div v-if="activeItem" class="flex flex-col gap-5">
        <Descriptions :items="detailDescriptions" :columns="2" bordered />

        <div class="rounded-xl border border-border-button-default bg-background-inner-default p-4">
          <p class="mb-1 text-caption-1-medium text-text-tertiary">申请说明</p>
          <p class="text-body-2-regular text-text-primary">{{ activeItem.summary }}</p>
        </div>

        <Divider align="start">审批流转记录</Divider>
        <Timeline :items="activeItem.steps" />

        <template v-if="activeItem.bucket === 'pending'">
          <Divider align="start">批复意见</Divider>
          <div class="flex flex-col gap-2.5">
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="quick in QUICK_COMMENTS"
                :key="quick"
                type="button"
                class="cursor-pointer rounded-lg border border-border-button-default bg-background-primary-default px-2.5 py-1 text-caption-1-regular text-text-secondary transition-colors hover:border-border-button-hover hover:text-text-primary"
                @click="comment = quick"
              >
                {{ quick }}
              </button>
            </div>
            <Textarea
              v-model="comment"
              label="审批意见"
              placeholder="同意时选填；驳回时请写明修改要求…"
              :rows="3"
            />
          </div>
        </template>
      </div>

      <template #footer>
        <Button variant="secondary" @click="drawerOpen = false">关闭</Button>
        <template v-if="activeItem && activeItem.bucket === 'pending'">
          <Button variant="danger" @click="handleDecision('reject')">驳回</Button>
          <Button leading-icon="QiCharCheck" @click="handleDecision('approve')">同意通过</Button>
        </template>
      </template>
    </Drawer>
  </AppShell>
</template>
