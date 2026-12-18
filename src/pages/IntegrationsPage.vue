<script setup lang="ts">
import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import StatCard from "@/components/stat-card/StatCard.vue";
import Button from "@/components/button/Button.vue";
import SearchField from "@/components/search-field/SearchField.vue";
import Tabs from "@/components/tabs/Tabs.vue";
import Switch from "@/components/switch/Switch.vue";
import Chip from "@/components/chip/Chip.vue";
import Drawer from "@/components/drawer/Drawer.vue";
import Input from "@/components/input/Input.vue";
import Checkbox from "@/components/checkbox/Checkbox.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { toast } from "@/components/toast/store";
import { cx } from "@/lib/cx";

/**
 * 集成市场与连接器管理（Integrations）。
 * 串联 StatCard、Tabs 分类、SearchField 实时检索、连接器卡片网格（Switch 启停）、
 * 右侧配置 Drawer（Webhook/密钥/订阅事件 + 连通性测试）。
 */
interface IntegrationItem {
  id: string;
  name: string;
  category: "notify" | "sso" | "data" | "finance";
  categoryLabel: string;
  icon: string;
  desc: string;
  connected: boolean;
  callsToday: string;
  lastSync: string;
  endpoint: string;
  secret: string;
  events: string[];
}

const INITIAL_ITEMS: IntegrationItem[] = [
  {
    id: "feishu",
    name: "飞书消息与审批",
    category: "notify",
    categoryLabel: "消息通知",
    icon: "QiMessage",
    desc: "高危风险事件秒级推送至风控值班群，支持卡片内直接认领与审批回写。",
    connected: true,
    callsToday: "1,482 次",
    lastSync: "2 分钟前",
    endpoint: "https://open.feishu.cn/open-apis/bot/v2/hook/qg-risk-01",
    secret: "fs_sec_9a82c1e4f019",
    events: ["高危风险告警", "规则上线审批", "日报自动推送"],
  },
  {
    id: "dingtalk",
    name: "钉钉告警机器人",
    category: "notify",
    categoryLabel: "消息通知",
    icon: "QiBell",
    desc: "按策略严重等级分流至不同部门群，支持加签验签与 @ 指定值班负责人。",
    connected: true,
    callsToday: "864 次",
    lastSync: "6 分钟前",
    endpoint: "https://oapi.dingtalk.com/robot/send?access_token=qg_dt_8821",
    secret: "SEC7f29d0a11b40e2",
    events: ["高危风险告警", "审计异常阻断"],
  },
  {
    id: "wecom",
    name: "企业微信",
    category: "notify",
    categoryLabel: "消息通知",
    icon: "QiUsers",
    desc: "同步组织架构成员与离职状态，自动回收离职员工的风控后台访问权限。",
    connected: false,
    callsToday: "—",
    lastSync: "未配置",
    endpoint: "https://qyapi.weixin.qq.com/cgi-bin/webhook/send",
    secret: "",
    events: ["组织成员同步"],
  },
  {
    id: "oidc",
    name: "Okta / OIDC 单点登录",
    category: "sso",
    categoryLabel: "身份与 SSO",
    icon: "QiShield",
    desc: "统一企业身份认证与 MFA 强校验，自动映射 RBAC 角色与数据权限范围。",
    connected: true,
    callsToday: "312 次",
    lastSync: "14 分钟前",
    endpoint: "https://corp.okta.com/oauth2/default/.well-known/openid-configuration",
    secret: "oidc_live_44c81e9a",
    events: ["身份登录回调", "角色权限变更"],
  },
  {
    id: "kingdee",
    name: "金蝶云星空财务",
    category: "finance",
    categoryLabel: "业财系统",
    icon: "QiFileExcel",
    desc: "合同签署与回款核销后自动生成应收凭证，双向同步开票状态与账期。",
    connected: true,
    callsToday: "218 次",
    lastSync: "18 分钟前",
    endpoint: "https://api.kingdee.com/k3cloud/v2/voucher/sync",
    secret: "kd_prod_7103be2c",
    events: ["财务核销回执", "合同用印完成"],
  },
  {
    id: "yonyou",
    name: "用友 BIP 业财套件",
    category: "finance",
    categoryLabel: "业财系统",
    icon: "QiFileText",
    desc: "对接企业 ERP 客户主数据与授信额度，实时拦截超额签约风险。",
    connected: false,
    callsToday: "—",
    lastSync: "未配置",
    endpoint: "https://openapi.yonyoucloud.com/iuap-api-gateway/v1/erp",
    secret: "",
    events: ["财务核销回执"],
  },
  {
    id: "snowflake",
    name: "Snowflake 实时数仓",
    category: "data",
    categoryLabel: "数据同步",
    icon: "QiDatabase",
    desc: "每 5 分钟增量归档规则命中明细、风险事件样本与模型评估指标。",
    connected: true,
    callsToday: "2,190 次",
    lastSync: "刚刚",
    endpoint: "https://qg-cn-east.snowflakecomputing.com/v1/ingest",
    secret: "sf_rsa_key_8812af",
    events: ["审计日志归档", "规则命中快照"],
  },
  {
    id: "s3",
    name: "对象存储 S3 归档",
    category: "data",
    categoryLabel: "数据同步",
    icon: "QiCloudArrowUp",
    desc: "按日将合规审计日志与导出报表加密落盘，满足等保三级 180 天留存要求。",
    connected: false,
    callsToday: "—",
    lastSync: "未配置",
    endpoint: "s3://qiguan-audit-archive-prod/logs/",
    secret: "",
    events: ["审计日志归档"],
  },
  {
    id: "webhook",
    name: "自定义 Webhook",
    category: "data",
    categoryLabel: "数据同步",
    icon: "QiLink",
    desc: "向内部自研风控引擎或业务中台发送标准 JSON 事件回调，支持失败自动重试。",
    connected: true,
    callsToday: "640 次",
    lastSync: "4 分钟前",
    endpoint: "https://risk-bus.internal.qiguan.cn/hooks/events",
    secret: "whsec_qg_99210bc",
    events: ["高危风险告警", "规则上线审批", "财务核销回执"],
  },
];

const ALL_EVENTS = [
  "高危风险告警",
  "规则上线审批",
  "财务核销回执",
  "审计日志归档",
  "组织成员同步",
  "日报自动推送",
];

const items = ref<IntegrationItem[]>(INITIAL_ITEMS.map((item) => ({ ...item, events: [...item.events] })));
const activeTab = ref("all");
const query = ref("");

const TABS = computed(() => [
  { value: "all", label: "全部", badge: items.value.length },
  { value: "connected", label: "已连接", badge: items.value.filter((i) => i.connected).length },
  { value: "notify", label: "消息通知" },
  { value: "sso", label: "身份与 SSO" },
  { value: "finance", label: "业财系统" },
  { value: "data", label: "数据同步" },
]);

const filtered = computed(() => {
  const kw = query.value.trim().toLowerCase();
  return items.value.filter((item) => {
    if (activeTab.value === "connected" && !item.connected) return false;
    if (!["all", "connected"].includes(activeTab.value) && item.category !== activeTab.value) return false;
    if (!kw) return true;
    return (
      item.name.toLowerCase().includes(kw) ||
      item.desc.toLowerCase().includes(kw) ||
      item.categoryLabel.toLowerCase().includes(kw)
    );
  });
});

const connectedCount = computed(() => items.value.filter((i) => i.connected).length);
const notifyReadyCount = computed(() => items.value.filter((i) => i.category === "notify" && i.connected).length);

const drawerOpen = ref(false);
const editingId = ref<string | null>(null);
const draftName = ref("");
const draftEndpoint = ref("");
const draftSecret = ref("");
const draftEvents = ref<string[]>([]);
const testing = ref(false);

function openConfig(item: IntegrationItem) {
  editingId.value = item.id;
  draftName.value = item.name;
  draftEndpoint.value = item.endpoint;
  draftSecret.value = item.secret;
  draftEvents.value = [...item.events];
  drawerOpen.value = true;
}

function openCreateWebhook() {
  editingId.value = null;
  draftName.value = "业务中台事件回调";
  draftEndpoint.value = "https://api.example.com/qiguan/webhook";
  draftSecret.value = "whsec_live_new_001";
  draftEvents.value = ["高危风险告警", "规则上线审批"];
  drawerOpen.value = true;
}

function toggleEvent(ev: string, checked: boolean) {
  if (checked) {
    if (!draftEvents.value.includes(ev)) draftEvents.value.push(ev);
  } else {
    draftEvents.value = draftEvents.value.filter((e) => e !== ev);
  }
}

function onToggleConnect(item: IntegrationItem, next: boolean) {
  item.connected = next;
  item.lastSync = next ? "刚刚" : "已停用";
  if (next && item.callsToday === "—") item.callsToday = "12 次";
  toast.success(next ? `已启用「${item.name}」` : `已停用「${item.name}」`);
}

function testConnection() {
  if (!draftEndpoint.value.trim()) {
    toast.error("请先填写回调或接口地址");
    return;
  }
  testing.value = true;
  window.setTimeout(() => {
    testing.value = false;
    toast.success(`连通性测试通过 · HTTP 200 OK（耗时 86ms）`);
  }, 500);
}

function saveConfig() {
  if (!draftName.value.trim() || !draftEndpoint.value.trim()) {
    toast.error("名称与接口地址不能为空");
    return;
  }
  if (editingId.value) {
    const target = items.value.find((i) => i.id === editingId.value);
    if (target) {
      target.endpoint = draftEndpoint.value.trim();
      target.secret = draftSecret.value.trim();
      target.events = [...draftEvents.value];
      target.connected = true;
      target.lastSync = "刚刚";
      if (target.callsToday === "—") target.callsToday = "24 次";
    }
    toast.success(`已保存「${draftName.value}」配置`);
  } else {
    items.value.unshift({
      id: `custom-${Date.now()}`,
      name: draftName.value.trim(),
      category: "data",
      categoryLabel: "数据同步",
      icon: "QiLink",
      desc: "自定义事件回调通道，实时接收风控告警与审批状态变更。",
      connected: true,
      callsToday: "1 次",
      lastSync: "刚刚",
      endpoint: draftEndpoint.value.trim(),
      secret: draftSecret.value.trim(),
      events: [...draftEvents.value],
    });
    toast.success(`已创建并启用「${draftName.value}」`);
  }
  drawerOpen.value = false;
}

/** 避免引用未注册图标名，统一兜底到已验证的 QiIcon。 */
function resolveIcon(name: string) {
  return name === "QiUsers" ? "QiCircleUser" : name;
}
</script>

<template>
  <AppShell active="integrations" title="集成市场" crumb="系统治理">
    <header class="flex flex-wrap items-end justify-between gap-3">
      <div class="flex flex-col gap-1">
        <h1 class="text-title-1-semibold text-text-primary">集成市场与连接器</h1>
        <p class="text-body-2-regular text-text-secondary">
          统一管理消息告警、SSO 身份认证、财务 ERP 与实时数仓通道，随时启停与测试连通性。
        </p>
      </div>
      <div class="flex items-center gap-2">
        <Button leading-icon="QiPlus" @click="openCreateWebhook">新建自定义 Webhook</Button>
      </div>
    </header>

    <!-- 4 项统一 StatCard -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="已连接应用"
        :value="`${connectedCount} / ${items.length}`"
        hint="覆盖通知、SSO 与数仓"
        icon="QiLink"
      />
      <StatCard
        label="今日 Webhook 投递"
        value="5,706 次"
        delta="+12.4%"
        trend="up"
        hint="较昨日"
        icon="QiCloudArrowUp"
      />
      <StatCard
        label="投递成功率"
        value="99.94%"
        delta="+0.08pp"
        trend="up"
        hint="失败自动 3 次重试"
        icon="QiCircleCheck"
      />
      <StatCard
        label="告警通道就绪"
        :value="`${notifyReadyCount} 条`"
        hint="飞书 / 钉钉实时推送中"
        icon="QiBell"
      />
    </div>

    <!-- 分类筛选与搜索 -->
    <div class="flex flex-wrap items-center justify-between gap-3">
      <Tabs v-model="activeTab" :tabs="TABS" />
      <SearchField
        v-model="query"
        size="small"
        shape="rounded"
        placeholder="搜索连接器名称或用途"
        class="w-full sm:w-64"
      />
    </div>

    <!-- 连接器卡片网格 -->
    <div class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      <article
        v-for="item in filtered"
        :key="item.id"
        class="flex flex-col justify-between gap-4 rounded-2xl border border-border-card bg-background-primary-default p-5 transition-colors duration-150 hover:border-border-button-hover"
      >
        <div class="flex flex-col gap-3">
          <div class="flex items-start justify-between gap-3">
            <div class="flex items-center gap-3">
              <span
                :class="
                  cx(
                    'flex size-10 shrink-0 items-center justify-center rounded-xl',
                    item.connected
                      ? 'bg-accent-50 text-accent-600 dark:bg-accent-950/70 dark:text-accent-400'
                      : 'bg-background-inner-default text-foreground-icon-secondary',
                  )
                "
              >
                <QiIcon :name="resolveIcon(item.icon)" cls="size-5" />
              </span>
              <div class="flex min-w-0 flex-col gap-0.5">
                <h3 class="truncate text-headline-semibold text-text-primary">{{ item.name }}</h3>
                <div class="flex items-center gap-2">
                  <Chip variant="caption">{{ item.categoryLabel }}</Chip>
                  <span
                    :class="
                      cx(
                        'inline-flex items-center gap-1 text-caption-1-medium',
                        item.connected ? 'text-status-lime-text' : 'text-text-tertiary',
                      )
                    "
                  >
                    <span
                      :class="
                        cx(
                          'size-1.5 rounded-full',
                          item.connected ? 'bg-status-lime-text' : 'bg-text-tertiary',
                        )
                      "
                    />
                    {{ item.connected ? "已连接" : "未配置" }}
                  </span>
                </div>
              </div>
            </div>

            <Switch
              :model-value="item.connected"
              :aria-label="`启停 ${item.name}`"
              @update:model-value="(v) => onToggleConnect(item, Boolean(v))"
            />
          </div>

          <p class="text-body-2-regular leading-relaxed text-text-secondary">{{ item.desc }}</p>
        </div>

        <footer class="flex items-center justify-between gap-2 border-t border-separator-border pt-3">
          <div class="flex items-center gap-3 text-caption-1-regular text-text-tertiary tabular-nums">
            <span>今日 {{ item.callsToday }}</span>
            <span>·</span>
            <span>{{ item.lastSync }}</span>
          </div>
          <Button size="small" variant="secondary" @click="openConfig(item)">配置</Button>
        </footer>
      </article>
    </div>

    <!-- 右侧配置抽屉 -->
    <Drawer v-model:open="drawerOpen" :title="editingId ? `配置 · ${draftName}` : '新建自定义 Webhook'">
      <div class="flex flex-col gap-5">
        <div class="flex flex-col gap-1.5">
          <label class="text-body-2-medium text-text-primary">连接器名称</label>
          <Input v-model="draftName" :disabled="Boolean(editingId)" placeholder="输入连接器名称" />
        </div>

        <div class="flex flex-col gap-1.5">
          <label class="text-body-2-medium text-text-primary">Webhook / 接口地址</label>
          <Input v-model="draftEndpoint" placeholder="https://..." />
        </div>

        <div class="flex flex-col gap-1.5">
          <label class="text-body-2-medium text-text-primary">签名密钥（Signing Secret）</label>
          <Input v-model="draftSecret" type="password" placeholder="可选，用于 HMAC-SHA256 验签" />
        </div>

        <div class="flex flex-col gap-2.5">
          <label class="text-body-2-medium text-text-primary">订阅事件</label>
          <div class="grid grid-cols-2 gap-2.5 rounded-xl border border-separator-border bg-background-muted/60 p-3.5">
            <Checkbox
              v-for="ev in ALL_EVENTS"
              :key="ev"
              :model-value="draftEvents.includes(ev)"
              :label="ev"
              @update:model-value="(checked) => toggleEvent(ev, Boolean(checked))"
            />
          </div>
        </div>

        <div class="flex items-center justify-between gap-2 border-t border-separator-border pt-4">
          <Button variant="secondary" :loading="testing" leading-icon="QiRefresh" @click="testConnection">
            测试连通性
          </Button>
          <div class="flex items-center gap-2">
            <Button variant="ghost" @click="drawerOpen = false">取消</Button>
            <Button @click="saveConfig">保存并启用</Button>
          </div>
        </div>
      </div>
    </Drawer>
  </AppShell>
</template>
