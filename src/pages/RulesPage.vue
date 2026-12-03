<script setup lang="ts">
import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import Panel from "./_shared/Panel.vue";
import Button from "@/components/button/Button.vue";
import IconButton from "@/components/button/IconButton.vue";
import Input from "@/components/input/Input.vue";
import Select from "@/components/select/Select.vue";
import Checkbox from "@/components/checkbox/Checkbox.vue";
import Switch from "@/components/switch/Switch.vue";
import Chip from "@/components/chip/Chip.vue";
import Table from "@/components/table/Table.vue";
import type { TableColumn } from "@/components/table/types";
import Pagination from "@/components/pagination/Pagination.vue";
import Drawer from "@/components/drawer/Drawer.vue";
import { RULES } from "./_shared/data";

/**
 * 规则台账：风控里最常被打开的一页。
 *
 * 三个决定：启用开关直接进表格（改状态不该跳页）、批量操作只在选中后出现
 * （平时不占一整行）、命中数右对齐等宽数字（扫一眼就知道谁在跑量）。
 */
const rows = ref(RULES.map((rule) => ({ ...rule })));
const keyword = ref("");
const scene = ref("all");
const enabledOnly = ref("all");
const page = ref(1);
const selected = ref<string[]>([]);

const sceneItems = [
  { value: "all", label: "全部场景" },
  { value: "账号安全", label: "账号安全" },
  { value: "资金风险", label: "资金风险" },
  { value: "团伙识别", label: "团伙识别" },
  { value: "交易风险", label: "交易风险" },
];

const enabledItems = [
  { value: "all", label: "全部状态" },
  { value: "on", label: "已启用" },
  { value: "off", label: "已停用" },
];

const filtered = computed(() => {
  const kw = keyword.value.trim();
  return rows.value.filter((rule) => {
    const hitKw = !kw || rule.name.includes(kw) || rule.id.includes(kw);
    const hitScene = scene.value === "all" || rule.scene === scene.value;
    const hitEnabled =
      enabledOnly.value === "all" || (enabledOnly.value === "on" ? rule.enabled : !rule.enabled);
    return hitKw && hitScene && hitEnabled;
  });
});

const allChecked = computed(() => filtered.value.length > 0 && selected.value.length === filtered.value.length);
const someChecked = computed(() => selected.value.length > 0 && !allChecked.value);

function toggleAll(value: boolean | "indeterminate") {
  selected.value = value === true ? filtered.value.map((rule) => rule.id) : [];
}

function toggleOne(id: string, value: boolean | "indeterminate") {
  selected.value = value === true ? [...selected.value, id] : selected.value.filter((item) => item !== id);
}

function bulkEnable(value: boolean) {
  rows.value = rows.value.map((rule) =>
    selected.value.includes(rule.id) ? { ...rule, enabled: value } : rule,
  );
  selected.value = [];
}

const columns: TableColumn[] = [
  { key: "pick", label: "", width: "44px" },
  { key: "name", label: "规则" },
  { key: "scene", label: "场景", width: "120px" },
  { key: "hit", label: "命中数", align: "right", width: "110px" },
  { key: "updatedAt", label: "更新", width: "130px" },
  { key: "owner", label: "负责人", width: "110px" },
  { key: "enabled", label: "状态", width: "90px" },
  { key: "actions", label: "操作", align: "right", width: "96px", sticky: true },
];

const creating = ref(false);
const newName = ref("");
const newScene = ref("账号安全");
</script>

<template>
  <AppShell active="rules" title="规则台账" crumb="风控">
    <header class="flex flex-wrap items-end justify-between gap-3">
      <div class="flex flex-col gap-1">
        <h1 class="text-title-1-semibold text-text-primary">规则台账</h1>
        <p class="text-body-2-regular text-text-secondary">
          共 {{ rows.length }} 条规则，{{ rows.filter((r) => r.enabled).length }} 条生效中，近 30 天命中
          {{ rows.reduce((sum, r) => sum + r.hit, 0).toLocaleString("en-US") }} 次
        </p>
      </div>
      <div class="flex items-center gap-2">
        <Button variant="secondary" leading-icon="QiCircleDownload">导出</Button>
        <Button leading-icon="QiAdd" @click="creating = true">新建规则</Button>
      </div>
    </header>

    <Panel flush>
      <div class="flex flex-wrap items-center gap-3 px-4 py-3">
        <div class="flex flex-1 flex-wrap items-center gap-3">
          <Input v-model="keyword" placeholder="搜索规则名或编号" leading-icon="QiSearch" class="w-[260px]" />
          <Select v-model="scene" :items="sceneItems" class="w-[150px]" />
          <Select v-model="enabledOnly" :items="enabledItems" class="w-[150px]" />
        </div>

        <span v-if="selected.length > 0" class="text-caption-1-regular text-text-secondary">
          已选 {{ selected.length }} 条
        </span>
        <div v-if="selected.length > 0" class="flex items-center gap-2">
          <Button size="small" variant="secondary" @click="bulkEnable(true)">批量启用</Button>
          <Button size="small" variant="secondary" @click="bulkEnable(false)">批量停用</Button>
          <Button size="small" variant="danger" @click="selected = []">删除</Button>
        </div>
      </div>

      <!-- 桌面走表格，窄屏换成卡片：8 列表格在 390 宽下只能横滑，扫不了。 -->
      <div class="hidden border-t border-separator-border lg:block">
        <Table :columns="columns" :rows="filtered" row-key="id" hoverable empty-text="没有符合条件的规则">
          <!-- 全选归位到表头：它选的是「这张表里的行」，站在工具栏里像在选筛选条件。 -->
          <template #head-pick>
            <Checkbox
              :model-value="allChecked ? true : someChecked ? 'indeterminate' : false"
              aria-label="全选"
              @update:model-value="toggleAll"
            />
          </template>

          <template #cell-pick="{ row }">
            <Checkbox
              :model-value="selected.includes(String(row.id))"
              :aria-label="`选择 ${row.name}`"
              @update:model-value="(value) => toggleOne(String(row.id), value)"
            />
          </template>

          <template #cell-name="{ row }">
            <div class="flex flex-col gap-0.5">
              <span class="text-body-2-medium text-text-primary">{{ row.name }}</span>
              <span class="text-caption-1-regular text-text-tertiary">{{ row.id }}</span>
            </div>
          </template>

          <template #cell-scene="{ row }">
            <Chip color="neutral" variant="caption">{{ row.scene }}</Chip>
          </template>

          <template #cell-hit="{ row }">
            <span class="text-body-2-regular text-text-secondary tabular-nums">{{ Number(row.hit).toLocaleString("en-US") }}</span>
          </template>

          <template #cell-updatedAt="{ row }">
            <span class="text-caption-1-regular text-text-tertiary tabular-nums">{{ row.updatedAt }}</span>
          </template>

          <template #cell-owner="{ row }">
            <span class="text-caption-1-regular text-text-secondary">{{ row.owner }}</span>
          </template>

          <template #cell-enabled="{ row }">
            <div class="flex items-center gap-2">
              <Switch
                :model-value="Boolean(row.enabled)"
                size="sm"
                :aria-label="`启用 ${row.name}`"
                @update:model-value="(value) => (row.enabled = value)"
              />
              <span class="text-caption-1-regular text-text-tertiary">{{ row.enabled ? "启用" : "停用" }}</span>
            </div>
          </template>

          <template #cell-actions="{ row }">
            <div class="flex items-center justify-end gap-1">
              <IconButton icon="QiPencil" size="small" label="编辑" />
              <IconButton icon="QiMoreVert" size="small" label="更多" />
            </div>
          </template>
        </Table>
      </div>

      <ul class="flex flex-col divide-y divide-separator-border border-t border-separator-border lg:hidden">
        <li v-for="rule in filtered" :key="rule.id" class="flex flex-col gap-2 p-4">
          <div class="flex items-start gap-3">
            <Checkbox
              :model-value="selected.includes(String(rule.id))"
              :aria-label="`选择 ${rule.name}`"
              @update:model-value="(value) => toggleOne(String(rule.id), value)"
            />
            <div class="flex min-w-0 flex-1 flex-col gap-0.5">
              <span class="text-body-2-medium text-text-primary">{{ rule.name }}</span>
              <span class="text-caption-1-regular text-text-tertiary">{{ rule.id }}</span>
            </div>
            <Switch
              :model-value="Boolean(rule.enabled)"
              size="sm"
              :aria-label="`启用 ${rule.name}`"
              @update:model-value="(value) => (rule.enabled = value)"
            />
          </div>
          <div class="flex items-center gap-2 ps-7">
            <Chip color="neutral" variant="caption">{{ rule.scene }}</Chip>
            <span class="text-caption-1-regular text-text-tertiary tabular-nums">
              命中 {{ Number(rule.hit).toLocaleString("en-US") }}
            </span>
            <div class="ms-auto flex items-center gap-1">
              <IconButton icon="QiPencil" size="small" label="编辑" />
              <IconButton icon="QiMoreVert" size="small" label="更多" />
            </div>
          </div>
        </li>
        <li v-if="filtered.length === 0" class="px-4 py-10 text-center">
          <span class="text-body-2-regular text-text-tertiary">没有符合条件的规则</span>
        </li>
      </ul>

      <template #footer>
        <span class="whitespace-nowrap text-caption-1-regular text-text-tertiary">
          显示 {{ filtered.length }} / {{ rows.length }} 条
        </span>
        <Pagination v-model:page="page" :total-pages="3" />
      </template>
    </Panel>

    <Panel title="命中分布" description="近 30 天，按场景">
      <div class="flex flex-col gap-3">
        <div v-for="item in [
          { label: '账号安全', value: 1796, tone: 'bg-accent-500' },
          { label: '团伙识别', value: 599, tone: 'bg-status-purple-text' },
          { label: '资金风险', value: 326, tone: 'bg-status-yellow-text' },
          { label: '交易风险', value: 234, tone: 'bg-status-lime-text' },
        ]" :key="item.label" class="flex items-center gap-3">
          <span class="w-20 shrink-0 text-caption-1-regular text-text-secondary">{{ item.label }}</span>
          <span class="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-background-tertiary-default">
            <span :class="['block h-full rounded-full', item.tone]" :style="{ width: `${(item.value / 1796) * 100}%` }" />
          </span>
          <span class="w-14 shrink-0 text-right text-caption-1-medium text-text-primary tabular-nums">{{ item.value }}</span>
        </div>
      </div>
    </Panel>

    <Drawer v-model:open="creating" title="新建规则" placement="end" size="md">
      <div class="flex flex-col gap-4">
        <Input v-model="newName" label="规则名称" placeholder="例如：同一设备 10 分钟内多账号登录" required />
        <Select v-model="newScene" label="所属场景" :items="sceneItems.slice(1)" />
        <Input label="命中阈值" placeholder="10" hint="单位由场景决定，登录场景为次数 / 10 分钟" />
        <Input label="生效范围" placeholder="全部客户" hint="留空表示全部客户生效" />
      </div>
      <template #footer>
        <Button variant="secondary" @click="creating = false">取消</Button>
        <Button @click="creating = false">创建并启用</Button>
      </template>
    </Drawer>
  </AppShell>
</template>
