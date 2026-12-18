<script setup lang="ts">
import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import StatCard from "@/components/stat-card/StatCard.vue";
import Panel from "@/components/panel/Panel.vue";
import Tabs from "@/components/tabs/Tabs.vue";
import TreeView from "@/components/tree-view/TreeView.vue";
import type { TreeNode } from "@/components/tree-view/types";
import RecordTable from "@/components/record-table/RecordTable.vue";
import FilterBar from "@/components/filter-bar/FilterBar.vue";
import type { TableColumn } from "@/components/table/types";
import SearchField from "@/components/search-field/SearchField.vue";
import Select from "@/components/select/Select.vue";
import Button from "@/components/button/Button.vue";
import Avatar from "@/components/avatar/Avatar.vue";
import Chip from "@/components/chip/Chip.vue";
import Switch from "@/components/switch/Switch.vue";
import Checkbox from "@/components/checkbox/Checkbox.vue";
import RadioGroup from "@/components/radio/RadioGroup.vue";
import Radio from "@/components/radio/Radio.vue";
import Drawer from "@/components/drawer/Drawer.vue";
import Modal from "@/components/modal/Modal.vue";
import Input from "@/components/input/Input.vue";
import Descriptions from "@/components/descriptions/Descriptions.vue";
import type { DescriptionItem } from "@/components/descriptions/types";
import { cx } from "@/lib/cx";
import { toast } from "@/components/toast/store";

/**
 * 组织架构与权限管理（RBAC）：
 * 串联 TreeView（部门层级）+ RecordTable（成员台账）+ 角色权限矩阵（菜单/动作/数据范围）+ 抽屉/弹窗。
 */

const activeTab = ref("org");

/* ───────────────────────── 部门树 ───────────────────────── */
interface DeptInfo {
  id: string;
  name: string;
  leader: string;
  desc: string;
  parentId?: string;
}

const DEPTS: DeptInfo[] = [
  { id: "root", name: "企管科技集团", leader: "赵明远", desc: "全公司组织根节，含全部一级业务与职能部门。" },
  { id: "risk", name: "风控与合规部", leader: "王小雨", desc: "负责风控引擎策略、规则审计与风险事件处置。", parentId: "root" },
  { id: "risk-rule", name: "规则引擎组", leader: "陈嘉", desc: "规则配置、灰度验证与策略效果复盘。", parentId: "risk" },
  { id: "risk-audit", name: "合规审计组", leader: "林静", desc: "数据安全合规与操作审计抽检。", parentId: "risk" },
  { id: "sales", name: "企业客户部", leader: "李振东", desc: "大客户拓展、商机跟进与年度框架签约。", parentId: "root" },
  { id: "sales-east", name: "华东大区", leader: "周亦", desc: "江浙沪大客户交付与续约。", parentId: "sales" },
  { id: "finance", name: "财务与内控部", leader: "孙悦", desc: "应收应付核销、开票管理与预算复核。", parentId: "root" },
  { id: "eng", name: "平台研发部", leader: "吴凯", desc: "中台基础服务、权限中心与集成网关研发。", parentId: "root" },
];

const DEPT_CHILDREN_MAP: Record<string, string[]> = {
  root: ["root", "risk", "risk-rule", "risk-audit", "sales", "sales-east", "finance", "eng"],
  risk: ["risk", "risk-rule", "risk-audit"],
  "risk-rule": ["risk-rule"],
  "risk-audit": ["risk-audit"],
  sales: ["sales", "sales-east"],
  "sales-east": ["sales-east"],
  finance: ["finance"],
  eng: ["eng"],
};

const deptQuery = ref("");
const selectedDept = ref<string>("root");

/* ───────────────────────── 成员数据 ───────────────────────── */
type MemberStatus = "正常" | "已停用" | "待激活";
type AvatarColor = "blue" | "pink" | "lime" | "purple" | "yellow" | "cyan" | "neutral";

interface MemberRow {
  id: string;
  name: string;
  initials: string;
  color: AvatarColor;
  jobNo: string;
  email: string;
  deptId: string;
  deptName: string;
  roleId: string;
  roleName: string;
  dataScope: string;
  status: MemberStatus;
  enabled: boolean;
  lastLogin: string;
}

const members = ref<MemberRow[]>([
  { id: "U-1001", name: "王小雨", initials: "王", color: "blue", jobNo: "QG-0102", email: "xiaoyu.wang@qiguan.cn", deptId: "risk", deptName: "风控与合规部", roleId: "role-admin", roleName: "超级管理员", dataScope: "全部数据", status: "正常", enabled: true, lastLogin: "2026-12-17 09:14" },
  { id: "U-1002", name: "陈嘉", initials: "陈", color: "lime", jobNo: "QG-0118", email: "jia.chen@qiguan.cn", deptId: "risk-rule", deptName: "规则引擎组", roleId: "role-risk", roleName: "风控运营", dataScope: "本部门及下级", status: "正常", enabled: true, lastLogin: "2026-12-17 08:52" },
  { id: "U-1003", name: "林静", initials: "林", color: "pink", jobNo: "QG-0124", email: "jing.lin@qiguan.cn", deptId: "risk-audit", deptName: "合规审计组", roleId: "role-auditor", roleName: "审计专员", dataScope: "全部数据（只读）", status: "正常", enabled: true, lastLogin: "2026-12-16 18:20" },
  { id: "U-1004", name: "李振东", initials: "李", color: "blue", jobNo: "QG-0089", email: "zhendong.li@qiguan.cn", deptId: "sales", deptName: "企业客户部", roleId: "role-sales", roleName: "销售主管", dataScope: "本部门及下级", status: "正常", enabled: true, lastLogin: "2026-12-17 09:03" },
  { id: "U-1005", name: "周亦", initials: "周", color: "lime", jobNo: "QG-0145", email: "yi.zhou@qiguan.cn", deptId: "sales-east", deptName: "华东大区", roleId: "role-sales", roleName: "销售主管", dataScope: "仅本部门", status: "正常", enabled: true, lastLogin: "2026-12-16 17:41" },
  { id: "U-1006", name: "孙悦", initials: "孙", color: "blue", jobNo: "QG-0076", email: "yue.sun@qiguan.cn", deptId: "finance", deptName: "财务与内控部", roleId: "role-finance", roleName: "财务核销员", dataScope: "全部财务单据", status: "正常", enabled: true, lastLogin: "2026-12-17 09:28" },
  { id: "U-1007", name: "吴凯", initials: "吴", color: "purple", jobNo: "QG-0163", email: "kai.wu@qiguan.cn", deptId: "eng", deptName: "平台研发部", roleId: "role-admin", roleName: "超级管理员", dataScope: "全部数据", status: "正常", enabled: true, lastLogin: "2026-12-16 21:05" },
  { id: "U-1008", name: "许明哲", initials: "许", color: "cyan", jobNo: "QG-0191", email: "mingzhe.xu@qiguan.cn", deptId: "sales-east", deptName: "华东大区", roleId: "role-sales", roleName: "销售主管", dataScope: "仅本人", status: "待激活", enabled: false, lastLogin: "从未登录" },
  { id: "U-1009", name: "高远", initials: "高", color: "pink", jobNo: "QG-0054", email: "yuan.gao@qiguan.cn", deptId: "finance", deptName: "财务与内控部", roleId: "role-finance", roleName: "财务核销员", dataScope: "仅本部门", status: "已停用", enabled: false, lastLogin: "2026-11-28 14:10" },
]);

function countMembersInDept(deptId: string) {
  const scope = DEPT_CHILDREN_MAP[deptId] ?? [deptId];
  return members.value.filter((m) => scope.includes(m.deptId)).length;
}

const deptTree = computed<TreeNode[]>(() => {
  const q = deptQuery.value.trim().toLowerCase();
  const raw: TreeNode[] = [
    {
      id: "root",
      label: "企管科技集团",
      icon: "QiArchive",
      expandedIcon: "QiArchive",
      trailing: String(countMembersInDept("root")),
      children: [
        {
          id: "risk",
          label: "风控与合规部",
          trailing: String(countMembersInDept("risk")),
          children: [
            { id: "risk-rule", label: "规则引擎组", icon: "QiFilterFunnel", trailing: String(countMembersInDept("risk-rule")) },
            { id: "risk-audit", label: "合规审计组", icon: "QiLock", trailing: String(countMembersInDept("risk-audit")) },
          ],
        },
        {
          id: "sales",
          label: "企业客户部",
          trailing: String(countMembersInDept("sales")),
          children: [
            { id: "sales-east", label: "华东大区", icon: "QiCircleUser", trailing: String(countMembersInDept("sales-east")) },
          ],
        },
        { id: "finance", label: "财务与内控部", icon: "QiFileExcel", trailing: String(countMembersInDept("finance")) },
        { id: "eng", label: "平台研发部", icon: "QiRectangleKeyboard", trailing: String(countMembersInDept("eng")) },
      ],
    },
  ];
  if (!q) return raw;
  const filterNodes = (nodes: TreeNode[]): TreeNode[] =>
    nodes.flatMap((n) => {
      const children = n.children ? filterNodes(n.children) : [];
      if (n.label.toLowerCase().includes(q) || children.length > 0) {
        return [{ ...n, children: children.length > 0 ? children : undefined }];
      }
      return [];
    });
  return filterNodes(raw);
});

const currentDeptInfo = computed(() => DEPTS.find((d) => d.id === selectedDept.value) ?? DEPTS[0]);

/* ───────────────────────── 成员筛选与表格 ───────────────────────── */
const memberQuery = ref("");
const roleFilter = ref("all");
const statusFilter = ref("all");
const selectedMemberIds = ref<string[]>([]);
const memberPage = ref(1);

const ROLE_OPTIONS = [
  { value: "all", label: "全部角色" },
  { value: "role-admin", label: "超级管理员" },
  { value: "role-risk", label: "风控运营" },
  { value: "role-sales", label: "销售主管" },
  { value: "role-finance", label: "财务核销员" },
  { value: "role-auditor", label: "审计专员" },
];

const STATUS_OPTIONS = [
  { value: "all", label: "全部状态" },
  { value: "正常", label: "正常" },
  { value: "待激活", label: "待激活" },
  { value: "已停用", label: "已停用" },
];

const filteredMembers = computed(() => {
  const scope = DEPT_CHILDREN_MAP[selectedDept.value] ?? [selectedDept.value];
  const q = memberQuery.value.trim().toLowerCase();
  return members.value.filter((m) => {
    if (!scope.includes(m.deptId)) return false;
    if (roleFilter.value !== "all" && m.roleId !== roleFilter.value) return false;
    if (statusFilter.value !== "all" && m.status !== statusFilter.value) return false;
    if (q && !`${m.name} ${m.jobNo} ${m.email} ${m.roleName}`.toLowerCase().includes(q)) return false;
    return true;
  });
});

const memberColumns: TableColumn[] = [
  { key: "name", label: "成员", width: "180px", sticky: "left", locked: true, sortable: true },
  { key: "deptName", label: "所属部门", width: "130px", sortable: true },
  { key: "roleName", label: "角色", width: "120px" },
  { key: "dataScope", label: "数据权限", width: "128px" },
  { key: "status", label: "账号状态", width: "92px" },
  { key: "enabled", label: "启用", width: "76px" },
  { key: "lastLogin", label: "最近登录", width: "148px", sortable: true },
  { key: "actions", label: "操作", width: "88px", align: "right", sticky: "right", locked: true },
];

function toggleMemberEnabled(row: MemberRow, val: boolean) {
  row.enabled = val;
  row.status = val ? "正常" : "已停用";
  toast.success(`${row.name} 已${val ? "启用" : "停用"}`);
}

function bulkDisable() {
  const set = new Set(selectedMemberIds.value);
  members.value.forEach((m) => {
    if (set.has(m.id)) {
      m.enabled = false;
      m.status = "已停用";
    }
  });
  toast.info(`已批量停用 ${set.size} 位成员`);
  selectedMemberIds.value = [];
}

/* ───────────────────────── 成员抽屉 & 邀请弹窗 ───────────────────────── */
const memberDrawerOpen = ref(false);
const editingMember = ref<MemberRow | null>(null);
const editRoleId = ref("role-risk");
const editDeptId = ref("risk");

function openMemberDrawer(row: MemberRow) {
  editingMember.value = row;
  editRoleId.value = row.roleId;
  editDeptId.value = row.deptId;
  memberDrawerOpen.value = true;
}

const memberDescriptions = computed<DescriptionItem[]>(() => {
  const m = editingMember.value;
  if (!m) return [];
  return [
    { key: "jobNo", label: "工号", value: m.jobNo, mono: true, copyable: true },
    { key: "email", label: "企业邮箱", value: m.email, mono: true, copyable: true },
    { key: "status", label: "当前状态", value: m.status },
    { key: "lastLogin", label: "最近登录", value: m.lastLogin, mono: true },
  ];
});

function saveMemberDrawer() {
  if (!editingMember.value) return;
  const roleLabel = ROLE_OPTIONS.find((r) => r.value === editRoleId.value)?.label ?? editingMember.value.roleName;
  const deptLabel = DEPTS.find((d) => d.id === editDeptId.value)?.name ?? editingMember.value.deptName;
  editingMember.value.roleId = editRoleId.value;
  editingMember.value.roleName = roleLabel;
  editingMember.value.deptId = editDeptId.value;
  editingMember.value.deptName = deptLabel;
  memberDrawerOpen.value = false;
  toast.success(`已更新 ${editingMember.value.name} 的部门与角色权限`);
}

const inviteOpen = ref(false);
const inviteName = ref("");
const inviteEmail = ref("");
const inviteDept = ref("risk");
const inviteRole = ref("role-risk");

function submitInvite() {
  if (!inviteName.value.trim() || !inviteEmail.value.trim()) {
    toast.error("请填写成员姓名与企业邮箱");
    return;
  }
  const deptLabel = DEPTS.find((d) => d.id === inviteDept.value)?.name ?? "企管科技集团";
  const roleLabel = ROLE_OPTIONS.find((r) => r.value === inviteRole.value)?.label ?? "风控运营";
  const name = inviteName.value.trim();
  members.value.unshift({
    id: `U-${1010 + members.value.length}`,
    name,
    initials: name.slice(0, 1),
    color: "blue",
    jobNo: `QG-0${200 + members.value.length}`,
    email: inviteEmail.value.trim(),
    deptId: inviteDept.value,
    deptName: deptLabel,
    roleId: inviteRole.value,
    roleName: roleLabel,
    dataScope: "仅本部门",
    status: "待激活",
    enabled: false,
    lastLogin: "从未登录",
  });
  inviteOpen.value = false;
  inviteName.value = "";
  inviteEmail.value = "";
  toast.success(`已向 ${name} 发送激活邀请邮件`);
}

/* ───────────────────────── 角色与权限矩阵 ───────────────────────── */
type ActionKey = "view" | "create" | "edit" | "delete" | "export" | "approve";

interface ModulePerm {
  moduleKey: string;
  moduleName: string;
  group: string;
  actions: Record<ActionKey, boolean>;
}

interface RoleDef {
  id: string;
  name: string;
  code: string;
  desc: string;
  builtin?: boolean;
  dataScope: "all" | "dept_sub" | "dept" | "self";
  permissions: ModulePerm[];
}

const ACTION_HEADERS: { key: ActionKey; label: string }[] = [
  { key: "view", label: "查看" },
  { key: "create", label: "新增" },
  { key: "edit", label: "编辑" },
  { key: "delete", label: "删除" },
  { key: "export", label: "导出" },
  { key: "approve", label: "审批" },
];

function makePerms(preset: "all" | "risk" | "sales" | "finance" | "readonly"): ModulePerm[] {
  const mods = [
    { moduleKey: "customers", moduleName: "客户与商机台账", group: "客户与业财" },
    { moduleKey: "contracts", moduleName: "合同与回款计划", group: "客户与业财" },
    { moduleKey: "finance", moduleName: "财务收付款核销", group: "客户与业财" },
    { moduleKey: "rules", moduleName: "风控规则与策略", group: "风控管理" },
    { moduleKey: "approvals", moduleName: "流程审批中心", group: "协同办公" },
    { moduleKey: "org", moduleName: "组织架构与权限", group: "系统治理" },
    { moduleKey: "audit", moduleName: "操作审计日志", group: "系统治理" },
  ];
  return mods.map((m) => {
    if (preset === "all") {
      return { ...m, actions: { view: true, create: true, edit: true, delete: true, export: true, approve: true } };
    }
    if (preset === "readonly") {
      return { ...m, actions: { view: true, create: false, edit: false, delete: false, export: true, approve: false } };
    }
    if (preset === "risk") {
      const isRisk = m.group === "风控管理" || m.moduleKey === "approvals";
      return { ...m, actions: { view: true, create: isRisk, edit: isRisk, delete: false, export: isRisk, approve: isRisk } };
    }
    if (preset === "sales") {
      const isSales = m.moduleKey === "customers" || m.moduleKey === "contracts";
      return { ...m, actions: { view: isSales || m.moduleKey === "approvals", create: isSales, edit: isSales, delete: false, export: isSales, approve: false } };
    }
    const isFin = m.moduleKey === "finance" || m.moduleKey === "contracts";
    return { ...m, actions: { view: isFin || m.moduleKey === "approvals", create: isFin, edit: isFin, delete: false, export: isFin, approve: isFin } };
  });
}

const roles = ref<RoleDef[]>([
  { id: "role-admin", name: "超级管理员", code: "SUPER_ADMIN", desc: "拥有全模块读写、权限配置与系统治理能力。", builtin: true, dataScope: "all", permissions: makePerms("all") },
  { id: "role-risk", name: "风控运营", code: "RISK_OPERATOR", desc: "管理规则与策略发布、处置风险事件并参与风控审批。", dataScope: "dept_sub", permissions: makePerms("risk") },
  { id: "role-sales", name: "销售主管", code: "SALES_LEAD", desc: "管理本区域客户台账、商机推进与合同发起。", dataScope: "dept_sub", permissions: makePerms("sales") },
  { id: "role-finance", name: "财务核销员", code: "FINANCE_CLERK", desc: "负责财务应收核销、开票状态维护与合同复核。", dataScope: "all", permissions: makePerms("finance") },
  { id: "role-auditor", name: "审计专员", code: "COMPLIANCE_AUDITOR", desc: "全模块只读与日志导出权限，不可变更业务数据。", builtin: true, dataScope: "all", permissions: makePerms("readonly") },
]);

const activeRoleId = ref("role-risk");
const activeRole = computed(() => roles.value.find((r) => r.id === activeRoleId.value) ?? roles.value[0]);

function roleMemberCount(roleId: string) {
  return members.value.filter((m) => m.roleId === roleId).length;
}

function rowAllChecked(perm: ModulePerm): boolean | "indeterminate" {
  const vals = ACTION_HEADERS.map((a) => perm.actions[a.key]);
  const count = vals.filter(Boolean).length;
  if (count === 0) return false;
  if (count === vals.length) return true;
  return "indeterminate";
}

function toggleRowAll(perm: ModulePerm, checked: boolean | "indeterminate") {
  const target = checked === true;
  ACTION_HEADERS.forEach((a) => {
    perm.actions[a.key] = target;
  });
}

function saveRoleMatrix() {
  const r = activeRole.value;
  toast.success(`已保存角色「${r.name}」的权限矩阵与数据范围`);
}

/* ───────────────────────── KPI 统计 ───────────────────────── */
const activeMemberCount = computed(() => members.value.filter((m) => m.status === "正常").length);
const pendingMemberCount = computed(() => members.value.filter((m) => m.status === "待激活").length);

const tabs = computed(() => [
  { value: "org", label: "组织与成员", count: members.value.length },
  { value: "roles", label: "角色与权限矩阵", count: roles.value.length },
]);
</script>

<template>
  <AppShell active="org" title="组织与权限" crumb="系统治理">
    <div class="mx-auto flex w-full max-w-[1440px] flex-col gap-5">
      <!-- 顶部指标概览 -->
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="在职成员总数" :value="`${members.length} 人`" delta="本月 +2" delta-direction="up" />
        <StatCard label="正常启用账号" :value="`${activeMemberCount} 人`" :delta="`占比 ${Math.round((activeMemberCount / members.length) * 100)}%`" />
        <StatCard label="已配置角色" :value="`${roles.length} 个`" delta="含 2 个系统内置" />
        <StatCard label="待激活邀请" :value="`${pendingMemberCount} 人`" :delta="pendingMemberCount > 0 ? '需 7 日内确认' : '已全部激活'" />
      </div>

      <!-- 主视图切换 -->
      <Tabs v-model="activeTab" :tabs="tabs">
        <!-- Tab 1: 组织架构 + 成员台账 -->
        <template #org>
          <div class="grid grid-cols-1 gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
            <!-- 左侧部门树 -->
            <Panel title="组织架构" description="点击部门筛选下属成员">
              <div class="flex flex-col gap-3">
                <SearchField v-model="deptQuery" placeholder="搜索部门名称…" size="small" />
                <TreeView
                  v-model="selectedDept"
                  :items="deptTree"
                  :default-expanded="['root', 'risk', 'sales']"
                  size="sm"
                  label="公司部门树"
                />
              </div>
            </Panel>

            <!-- 右侧部门信息 + 成员表 -->
            <div class="flex min-w-0 flex-col gap-4">
              <!-- 当前部门概况卡 -->
              <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-button-default bg-background-primary-default px-5 py-3.5 shadow-xs">
                <div class="flex min-w-0 flex-col gap-0.5">
                  <div class="flex items-center gap-2">
                    <span class="text-body-medium text-text-primary">{{ currentDeptInfo.name }}</span>
                    <Chip size="small" color="blue">负责人：{{ currentDeptInfo.leader }}</Chip>
                    <span class="text-caption-1-regular text-text-tertiary">共 {{ filteredMembers.length }} 人</span>
                  </div>
                  <p class="text-caption-1-regular text-text-secondary">{{ currentDeptInfo.desc }}</p>
                </div>
                <Button leading-icon="QiPlus" size="small" @click="inviteOpen = true">邀请成员</Button>
              </div>

              <RecordTable
                v-model="selectedMemberIds"
                v-model:page="memberPage"
                :columns="memberColumns"
                :rows="filteredMembers"
                selectable
                :page-size="8"
                storage-key="org-members"
                empty-text="该部门下暂无符合条件的成员"
              >
                <template #toolbar>
                  <FilterBar :selected-count="selectedMemberIds.length" unit="人">
                    <SearchField v-model="memberQuery" placeholder="搜姓名、工号或邮箱" size="small" class="w-56" />
                    <Select v-model="roleFilter" :items="ROLE_OPTIONS" size="small" class="w-36" />
                    <Select v-model="statusFilter" :items="STATUS_OPTIONS" size="small" class="w-32" />
                    <template #bulk>
                      <Button variant="danger" size="small" @click="bulkDisable">批量停用</Button>
                    </template>
                  </FilterBar>
                </template>

                <template #cell-name="{ row }">
                  <div class="flex items-center gap-2.5">
                    <Avatar size="sm" :color="(row as unknown as MemberRow).color" :initials="(row as unknown as MemberRow).initials" />
                    <div class="flex min-w-0 flex-col">
                      <span class="truncate text-body-2-medium text-text-primary">{{ row.name }}</span>
                      <span class="truncate font-mono text-caption-1-regular text-text-tertiary">{{ row.jobNo }}</span>
                    </div>
                  </div>
                </template>

                <template #cell-roleName="{ row }">
                  <Chip size="small" :color="row.roleId === 'role-admin' ? 'blue' : row.roleId === 'role-auditor' ? 'yellow' : 'gray'">
                    {{ row.roleName }}
                  </Chip>
                </template>

                <template #cell-status="{ row }">
                  <Chip
                    size="small"
                    :color="row.status === '正常' ? 'lime' : row.status === '待激活' ? 'yellow' : 'rose'"
                  >
                    {{ row.status }}
                  </Chip>
                </template>

                <template #cell-enabled="{ row }">
                  <Switch
                    :model-value="Boolean(row.enabled)"
                    :aria-label="`切换 ${row.name} 启用状态`"
                    @update:model-value="(v) => toggleMemberEnabled(row as unknown as MemberRow, v)"
                  />
                </template>

                <template #cell-lastLogin="{ row }">
                  <span class="font-mono text-caption-1-regular text-text-secondary">{{ row.lastLogin }}</span>
                </template>

                <template #cell-actions="{ row }">
                  <Button variant="secondary" size="small" @click="openMemberDrawer(row as unknown as MemberRow)">
                    权限
                  </Button>
                </template>
              </RecordTable>
            </div>
          </div>
        </template>

        <!-- Tab 2: 角色与权限矩阵 -->
        <template #roles>
          <div class="grid grid-cols-1 gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
            <!-- 左侧角色列表 -->
            <Panel title="角色列表" description="选择角色配置菜单与数据权限">
              <div class="flex flex-col gap-1.5">
                <button
                  v-for="role in roles"
                  :key="role.id"
                  type="button"
                  :class="
                    cx(
                      'flex w-full cursor-pointer flex-col gap-1 rounded-xl border px-3 py-2.5 text-left transition-colors',
                      role.id === activeRole.id
                        ? 'border-accent-500 bg-accent-50/70 dark:bg-accent-950/40'
                        : 'border-transparent hover:bg-background-secondary-default',
                    )
                  "
                  @click="activeRoleId = role.id"
                >
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-body-2-medium text-text-primary">{{ role.name }}</span>
                    <span class="text-caption-1-regular text-text-tertiary">{{ roleMemberCount(role.id) }} 人</span>
                  </div>
                  <div class="flex items-center gap-1.5">
                    <span class="font-mono text-caption-1-regular text-text-tertiary">{{ role.code }}</span>
                    <Chip v-if="role.builtin" size="small" color="gray">内置</Chip>
                  </div>
                </button>
              </div>
            </Panel>

            <!-- 右侧权限矩阵 -->
            <div class="flex min-w-0 flex-col gap-4">
              <Panel :title="`${activeRole.name} · 权限配置`" :description="activeRole.desc">
                <template #actions>
                  <Button size="small" leading-icon="QiCharCheck" @click="saveRoleMatrix">保存变更</Button>
                </template>

                <div class="flex flex-col gap-6">
                  <!-- 数据权限范围 -->
                  <div class="rounded-xl border border-border-button-default bg-background-inner-default p-4">
                    <RadioGroup v-model="activeRole.dataScope" label="数据可见范围" orientation="horizontal">
                      <Radio value="all" label="全部数据" />
                      <Radio value="dept_sub" label="本部门及下级" />
                      <Radio value="dept" label="仅本部门" />
                      <Radio value="self" label="仅本人创建/负责" />
                    </RadioGroup>
                  </div>

                  <!-- 功能模块矩阵表 -->
                  <div class="overflow-x-auto rounded-xl border border-border-button-default">
                    <table class="w-full border-collapse text-left">
                      <thead>
                        <tr class="border-b border-separator-border bg-background-secondary-default">
                          <th class="px-4 py-2.5 text-caption-1-medium font-normal text-text-tertiary">业务模块</th>
                          <th class="w-20 px-3 py-2.5 text-center text-caption-1-medium font-normal text-text-tertiary">全选</th>
                          <th
                            v-for="act in ACTION_HEADERS"
                            :key="act.key"
                            class="w-20 px-3 py-2.5 text-center text-caption-1-medium font-normal text-text-tertiary"
                          >
                            {{ act.label }}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr
                          v-for="perm in activeRole.permissions"
                          :key="perm.moduleKey"
                          class="border-b border-separator-border last:border-b-0 hover:bg-background-secondary-default/50"
                        >
                          <td class="px-4 py-3">
                            <div class="flex flex-col">
                              <span class="text-body-2-medium text-text-primary">{{ perm.moduleName }}</span>
                              <span class="text-caption-1-regular text-text-tertiary">{{ perm.group }}</span>
                            </div>
                          </td>
                          <td class="px-3 py-3 text-center">
                            <div class="inline-flex justify-center">
                              <Checkbox
                                :model-value="rowAllChecked(perm)"
                                :aria-label="`全选 ${perm.moduleName}`"
                                @update:model-value="(v) => toggleRowAll(perm, v)"
                              />
                            </div>
                          </td>
                          <td v-for="act in ACTION_HEADERS" :key="act.key" class="px-3 py-3 text-center">
                            <div class="inline-flex justify-center">
                              <Checkbox
                                v-model="perm.actions[act.key]"
                                :aria-label="`${perm.moduleName} ${act.label}`"
                              />
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </Panel>
            </div>
          </div>
        </template>
      </Tabs>
    </div>

    <!-- 成员权限抽屉 -->
    <Drawer v-model:open="memberDrawerOpen" :title="editingMember ? `成员权限 · ${editingMember.name}` : '成员权限'" size="md">
      <div v-if="editingMember" class="flex flex-col gap-5">
        <Descriptions :items="memberDescriptions" :columns="1" bordered />
        <Select
          v-model="editDeptId"
          label="调整所属部门"
          :items="DEPTS.map((d) => ({ value: d.id, label: d.name }))"
        />
        <Select
          v-model="editRoleId"
          label="分配角色"
          :items="ROLE_OPTIONS.filter((r) => r.value !== 'all')"
          hint="角色变更将在成员下次请求接口时立即生效。"
        />
      </div>
      <template #footer>
        <Button variant="secondary" @click="memberDrawerOpen = false">取消</Button>
        <Button @click="saveMemberDrawer">保存权限</Button>
      </template>
    </Drawer>

    <!-- 邀请成员弹窗 -->
    <Modal v-model:open="inviteOpen" title="邀请新成员加入" size="md">
      <div class="flex flex-col gap-4">
        <Input v-model="inviteName" label="姓名" placeholder="如：张晨" required />
        <Input v-model="inviteEmail" label="企业邮箱" placeholder="chen.zhang@qiguan.cn" required />
        <Select
          v-model="inviteDept"
          label="所属部门"
          :items="DEPTS.map((d) => ({ value: d.id, label: d.name }))"
        />
        <Select
          v-model="inviteRole"
          label="初始角色"
          :items="ROLE_OPTIONS.filter((r) => r.value !== 'all')"
        />
      </div>
      <template #footer>
        <Button variant="secondary" @click="inviteOpen = false">取消</Button>
        <Button leading-icon="QiMail" @click="submitInvite">发送邀请</Button>
      </template>
    </Modal>
  </AppShell>
</template>
