<script setup lang="ts">
import { computed, ref } from "vue";
import GuidePage from "../GuidePage.vue";
import DocSection from "../DocSection.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import SearchField from "@/components/search-field/SearchField.vue";
import Segmented from "@/components/segmented/Segmented.vue";
import Button from "@/components/button/Button.vue";
import EmptyState from "@/components/empty-state/EmptyState.vue";

/** public 资源在子路径部署时也要能取到。 */
const BASE = import.meta.env.BASE_URL;

type TemplateCategory = "governance" | "b2b" | "risk" | "workspace" | "foundation";

interface TemplateCard {
  slug: string;
  title: string;
  desc: string;
  href: string;
  category: TemplateCategory;
  categoryLabel: string;
  icon?: string;
  isNew?: boolean;
}

/**
 * 模板页。
 *
 * 每张卡点开就是那个页面本身，缩略图由 scripts/make-templates.py 截的真实页面。
 * 这里不摆「即将上线」的空卡 —— 列表里出现点不开的条目，比少几条更糟。
 */
const TEMPLATES: TemplateCard[] = [
  {
    slug: "integrations",
    title: "集成市场与连接器",
    desc: "飞书/钉钉/SSO/金蝶/数仓 9 大连接器网格 + Switch 实时启停 + 右侧 Webhook 配置与连通性测试抽屉。",
    href: "?view=tpl&t=integrations",
    category: "governance",
    categoryLabel: "系统治理",
    isNew: true,
  },
  {
    slug: "billing",
    title: "计费与订阅管理",
    desc: "月付/年付方案切换 + 席位/事件/AI Token 配额进度 + 3 档方案对比与升降级确认 + 历史账单电子发票台账。",
    href: "?view=tpl&t=billing",
    category: "governance",
    categoryLabel: "系统治理",
    isNew: true,
  },
  {
    slug: "ai-chat",
    title: "AI 问答助手",
    desc: "独立全屏三栏 Bento 工作台 + 流式步骤卡与胶囊流光 + 产物/引用无框侧栏。",
    href: "?view=tpl&t=ai-chat",
    category: "workspace",
    categoryLabel: "协作与概览",
    isNew: true,
  },
  {
    slug: "import-wizard",
    title: "批量导入与任务中心",
    desc: "4 步 Steps 向导（上传/字段映射/校验展开行/Result 回执）+ 近期任务气泡确认。",
    href: "?view=tpl&t=import-wizard",
    category: "governance",
    categoryLabel: "系统治理",
    isNew: true,
  },
  {
    slug: "tickets",
    title: "工单与客户支持中心",
    desc: "多选 Combobox 标签筛选 + Table 加载/展开行 SLA 步骤条 + Rate 满意度评分 + 命令式关闭确认。",
    href: "?view=tpl&t=tickets",
    category: "workspace",
    categoryLabel: "协作与概览",
    isNew: true,
  },
  {
    slug: "dictionary",
    title: "数据字典与参数管理",
    desc: "左分组右台账 + Transfer 穿梭框批量授权生效模块 + Popconfirm 气泡删除 + 每页条数分页。",
    href: "?view=tpl&t=dictionary",
    category: "governance",
    categoryLabel: "系统治理",
    isNew: true,
  },
  {
    slug: "schedule",
    title: "团队排班与拜访日程",
    desc: "全月视图 Calendar 日历 + 右侧当日议程面板 + 新建日程抽屉与气泡取消。",
    href: "?view=tpl&t=schedule",
    category: "workspace",
    categoryLabel: "协作与概览",
    isNew: true,
  },
  {
    slug: "org",
    title: "组织与权限管理（RBAC）",
    desc: "左侧部门树 + 成员台账与启停开关 + 角色权限矩阵与数据范围配置。",
    href: "?view=tpl&t=org",
    category: "governance",
    categoryLabel: "系统治理",
    isNew: true,
  },
  {
    slug: "approvals",
    title: "审批中心",
    desc: "待我审批 / 我发起 / 已处理 / 抄送四视图 + 批量同意 + 审批流时间线与批复抽屉。",
    href: "?view=tpl&t=approvals",
    category: "governance",
    categoryLabel: "系统治理",
    isNew: true,
  },
  {
    slug: "audit",
    title: "操作审计日志",
    desc: "多维筛选 + 真实 CSV 导出 + 字段级变更前后 Diff 对比与 JSON 抽屉。",
    href: "?view=tpl&t=audit",
    category: "governance",
    categoryLabel: "系统治理",
    isNew: true,
  },
  { slug: "contract", title: "合同详情与审批", desc: "DetailPage + Descriptions + 审批时间线 + 可编辑标的明细 + 回款计划。", href: "?view=tpl&t=contract", category: "b2b", categoryLabel: "业财 CRM" },
  { slug: "finance", title: "财务收付款台账", desc: "应收指标 + 账期区间筛选 + 左右固定列与合计行 + 回款核销抽屉。", href: "?view=tpl&t=finance", category: "b2b", categoryLabel: "业财 CRM" },
  { slug: "pipeline", title: "商机漏斗看板", desc: "五阶段拖拽看板 + 实时加权营收 + 阶段详情抽屉与快速新建商机。", href: "?view=tpl&t=pipeline", category: "b2b", categoryLabel: "业财 CRM" },
  { slug: "order-form", title: "新建单据（主子表）", desc: "主表信息 + 可编辑产品明细 + 税率折扣实时汇总 + 吸底审批条。", href: "?view=tpl&t=order-form", category: "b2b", categoryLabel: "业财 CRM" },
  { slug: "login", title: "企业登录页", desc: "WebGL 流体品牌区 + 账号密码 / 手机验证码 / 企业 SSO 三模式登录。", href: "?view=tpl&t=login", category: "foundation", categoryLabel: "通用基础" },
  { slug: "customers", title: "客户台账", desc: "筛选条 + 可分页台账 + 窄屏卡片列表。", href: "?view=tpl&t=customers", category: "b2b", categoryLabel: "业财 CRM" },
  { slug: "opportunity", title: "商机详情", desc: "状态头卡 + 阶段进度 + 描述卡。", href: "?view=tpl&t=opportunity", category: "b2b", categoryLabel: "业财 CRM" },
  { slug: "dashboard", title: "概览看板", desc: "KPI 卡 + 图表 + 待办表格。", href: "?view=tpl&t=dashboard", category: "workspace", categoryLabel: "协作与概览" },
  { slug: "workbench", title: "工作台", desc: "带 KPI 与待办的工作台首页。", href: "?view=tpl&t=workbench", category: "workspace", categoryLabel: "协作与概览" },
  { slug: "rules", title: "规则台账", desc: "规则列表、启用开关与批量操作。", href: "?view=tpl&t=rules", category: "risk", categoryLabel: "风控" },
  { slug: "strategies", title: "策略台账", desc: "策略清单与风险等级分布。", href: "?view=tpl&t=strategies", category: "risk", categoryLabel: "风控" },
  { slug: "events", title: "风险事件", desc: "事件台账与处置状态追踪。", href: "?view=tpl&t=events", category: "risk", categoryLabel: "风控" },
  { slug: "analytics", title: "分析页", desc: "多图表组合的分析视图。", href: "?view=tpl&t=analytics", category: "workspace", categoryLabel: "协作与概览" },
  { slug: "inbox", title: "通知中心", desc: "左侧通知列表 + 右侧详情。", href: "?view=tpl&t=inbox", category: "workspace", categoryLabel: "协作与概览" },
  { slug: "settings", title: "设置页", desc: "分组设置项与开关。", href: "?view=tpl&t=settings", category: "governance", categoryLabel: "系统治理" },
  { slug: "agents", title: "多智能体", desc: "多智能体协作对话。", href: "?view=tpl&t=agents", category: "workspace", categoryLabel: "协作与概览" },
  { slug: "market", title: "模板市场", desc: "卡片网格的模板市场。", href: "?view=tpl&t=market", category: "workspace", categoryLabel: "协作与概览" },
  { slug: "kit", title: "模块演示", desc: "区块与表单组件的组合演示。", href: "?view=kit", category: "foundation", categoryLabel: "通用基础" },
  { slug: "icons", title: "图标库", desc: "70 个 QingIcon 企业常用图标检索与复制。", href: "?view=tpl&t=icons", category: "foundation", categoryLabel: "通用基础", isNew: true },
  { slug: "form", title: "新建规则（整页表单）", desc: "分五段的长表单，右栏常驻校验与影响面，底部吸底保存。", href: "?view=tpl&t=form", category: "risk", categoryLabel: "风控" },
  { slug: "empty", title: "空状态", desc: "首次无数据、搜不到、无权限三种空态。", href: "?view=tpl&t=empty", category: "foundation", categoryLabel: "通用基础" },
  { slug: "error", title: "错误页", desc: "404 / 403 / 网络失败，一页三态。", href: "?view=tpl&t=error", category: "foundation", categoryLabel: "通用基础" },
  { slug: "mobile", title: "移动端布局", desc: "底栏、卡片列表、整页详情三屏参照。", href: "?view=tpl&t=mobile", category: "foundation", categoryLabel: "通用基础" },
];

const category = ref("all");
const query = ref("");

const CATEGORY_ITEMS = [
  { value: "all", label: `全部 (${TEMPLATES.length})` },
  { value: "governance", label: "系统治理" },
  { value: "b2b", label: "业财 CRM" },
  { value: "risk", label: "风控" },
  { value: "workspace", label: "协作与概览" },
  { value: "foundation", label: "通用基础" },
];

const filteredTemplates = computed(() => {
  const q = query.value.trim().toLowerCase();
  return TEMPLATES.filter((item) => {
    if (category.value !== "all" && item.category !== category.value) return false;
    if (q && !`${item.title} ${item.desc} ${item.slug} ${item.categoryLabel}`.toLowerCase().includes(q)) return false;
    return true;
  });
});

function resetFilter() {
  category.value = "all";
  query.value = "";
}

const CHOICES = [
  {
    need: "企业 AI 知识库问答 / Copilot",
    stack: "会话侧栏 Panel + 模型 Select + 流式消息流 + 可折叠思考过程 + 引用 Drawer",
    ready: "AI 问答助手",
  },
  {
    need: "组织架构与权限管理（RBAC）",
    stack: "Tabs + TreeView + RecordTable + 权限矩阵 Checkbox + RadioGroup + Drawer",
    ready: "组织与权限管理（RBAC）",
  },
  {
    need: "跨业务统一审批中心",
    stack: "StatCard + Tabs + RecordTable(批量) + Drawer(Descriptions + Timeline + Textarea)",
    ready: "审批中心",
  },
  {
    need: "操作审计与变更追踪",
    stack: "DateRangePicker + 多维 Select + CSV 导出 + Drawer(字段 Diff / JSON)",
    ready: "操作审计日志",
  },
  {
    need: "合同详情与审批流",
    stack: "DetailPage + Descriptions + Timeline + EditableTable + Table(summary)",
    ready: "合同详情与审批",
  },
  {
    need: "财务对账与核销台账",
    stack: "StatCard + DateRangePicker + Table(summary/sticky) + Drawer",
    ready: "财务收付款台账",
  },
  {
    need: "商机漏斗与阶段推进",
    stack: "StatCard + 拖拽分列看板 + Drawer + Descriptions + Modal",
    ready: "商机漏斗看板",
  },
  {
    need: "主子表录单（订单 / 报价）",
    stack: "Panel + EditableTable(flush) + DatePicker + 常驻汇总卡 + 吸底条",
    ready: "新建单据（主子表）",
  },
  {
    need: "企业登录 / 单点认证",
    stack: "双栏品牌区 + Tabs + Input / InputOtp + Modal（重置密码）",
    ready: "企业登录页",
  },
  {
    need: "台账 / 列表（多字段、筛选）",
    stack: "AppShell + Panel + Table + Pagination",
    ready: "客户台账、规则台账",
  },
  {
    need: "概览 / 看板（指标 + 图表）",
    stack: "StatCard + ChartArea / ChartBars / ChartDonut",
    ready: "概览看板、分析页",
  },
  {
    need: "查看单条（状态 + 详情）",
    stack: "状态头卡 + 阶段条 + Tabs + 描述卡",
    ready: "商机详情",
  },
  {
    need: "处置 / 编辑单条",
    stack: "Drawer + Radio / Textarea + 底部按钮",
    ready: "风险事件、规则台账",
  },
  {
    need: "列表 + 详情双栏",
    stack: "两栏网格 + 列表 + 详情卡",
    ready: "通知中心",
  },
  {
    need: "分组设置 / 表单",
    stack: "左侧分组 + Switch / Input / Radio",
    ready: "设置页",
  },
  {
    need: "新建整页表单",
    stack: "FormSection + Input 系列 + 吸底保存条",
    ready: "新建规则",
  },
  {
    need: "空列表 / 无权限",
    stack: "图标 + 原因标题 + 主次按钮",
    ready: "空状态",
  },
  {
    need: "出错兜底（404 / 403 / 断网）",
    stack: "整屏居中 + 错误编号 + 回主流程",
    ready: "错误页",
  },
  {
    need: "移动端",
    stack: "底部导航 + 卡片列表 + 整页详情",
    ready: "移动端布局",
  },
];

const MISSING = [
  { title: "暗色主题", desc: "tokens 里有 .dark 一档（文档站侧栏底部与模板侧栏均可切）；部分旧模板页固定亮色，作为逐像素对照设计稿的基准。" },
  { title: "打印样式表", desc: "操作审计页已支持真实 CSV 导出；A4 打印样式表（自动隐藏侧栏与操作列）待补。" },
];
</script>

<template>
  <GuidePage crumb="基础规范" title="模板" description="仓库里在用的 31 个企业级页面，支持按业务分类检索，点开即可直接交互。">
    <!-- 分类筛选与关键词搜索 -->
    <div class="flex flex-wrap items-center justify-between gap-3 pt-6">
      <Segmented v-model="category" :items="CATEGORY_ITEMS" />
      <SearchField v-model="query" placeholder="搜索模板名称、组件或场景…" size="small" class="w-full sm:w-64" />
    </div>

    <div v-if="filteredTemplates.length > 0" class="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-2 xl:grid-cols-3">
      <a
        v-for="item in filteredTemplates"
        :key="item.slug"
        :href="item.href"
        target="_blank"
        rel="noreferrer"
        class="group flex flex-col overflow-hidden rounded-2xl border border-border-button-default transition-colors duration-150 hover:border-border-button-hover"
      >
        <div class="aspect-[16/10] overflow-hidden border-b border-border-button-default bg-background-secondary-default">
          <div
            v-if="item.icon"
            class="flex size-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-accent-50 via-background-primary-default to-background-secondary-default px-6 text-center dark:from-accent-950/60"
          >
            <span class="flex size-11 items-center justify-center rounded-2xl border border-border-button-default bg-background-primary-default text-accent-600 shadow-xs">
              <QiIcon :name="item.icon" cls="size-5" />
            </span>
            <span class="text-caption-1-medium text-text-secondary">点击直接打开交互演示</span>
          </div>
          <img
            v-else
            :src="`${BASE}previews/tpl-${item.slug}.webp`"
            :alt="item.title"
            loading="lazy"
            class="size-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </div>
        <div class="flex flex-col gap-1 p-4">
          <div class="flex items-center gap-1.5">
            <p class="text-body-medium text-text-primary">{{ item.title }}</p>
            <span
              v-if="item.isNew"
              class="rounded-md bg-accent-50 px-1.5 py-px text-[10px] leading-4 font-semibold tracking-wide text-accent-600 uppercase dark:bg-accent-950 dark:text-accent-400"
            >
              NEW
            </span>
            <QiIcon
              name="QiArrowRight"
              cls="size-3.5 text-text-tertiary opacity-0 transition-opacity group-hover:opacity-100"
            />
            <span class="ms-auto text-caption-1-regular text-text-tertiary">{{ item.slug }}</span>
          </div>
          <p class="text-body-2-regular text-text-secondary">{{ item.desc }}</p>
        </div>
      </a>
    </div>

    <div v-else class="pt-6">
      <EmptyState
        icon="QiSearch"
        title="没有匹配的模板"
        description="换个关键词或切换回「全部」分类查看所有页面。"
      >
        <Button variant="secondary" size="small" @click="resetFilter">重置筛选</Button>
      </EmptyState>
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

    <DocSection title="还没做的" description="列清楚比留着空白更有用">
      <ul class="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <li
          v-for="item in MISSING"
          :key="item.title"
          class="flex flex-col gap-1 rounded-2xl border border-dashed border-border-button-default p-4"
        >
          <span class="text-body-2-medium text-text-primary">{{ item.title }}</span>
          <span class="text-caption-1-regular text-text-secondary">{{ item.desc }}</span>
        </li>
      </ul>
    </DocSection>
  </GuidePage>
</template>
