<script setup lang="ts">
import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import Panel from "@/components/panel/Panel.vue";
import Button from "@/components/button/Button.vue";
import IconButton from "@/components/button/IconButton.vue";
import Input from "@/components/input/Input.vue";
import Select from "@/components/select/Select.vue";
import Checkbox from "@/components/checkbox/Checkbox.vue";
import Switch from "@/components/switch/Switch.vue";
import Chip from "@/components/chip/Chip.vue";
import RecordTable from "@/components/record-table/RecordTable.vue";
import FilterBar from "@/components/filter-bar/FilterBar.vue";
import type { TableColumn } from "@/components/table/types";
import Drawer from "@/components/drawer/Drawer.vue";
import { RULES } from "./_shared/data";

/**
 * 规则台账：风控里最常被打开的一页。
 *
 * 三个决定：启用开关直接进表格（改状态不该跳页）、批量操作只在选中后出现
 * （平时不占一整行）、命中数右对齐等宽数字（扫一眼就知道谁在跑量）。
 *
 * 后两条现在由 FilterBar 与 RecordTable 负责 —— 页面里只剩列定义、单元格和
 * 批量动作本身。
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

function bulkEnable(value: boolean) {
  rows.value = rows.value.map((rule) =>
    selected.value.includes(rule.id) ? { ...rule, enabled: value } : rule,
  );
  selected.value = [];
}

function bulkRemove() {
  rows.value = rows.value.filter((rule) => !selected.value.includes(rule.id));
  selected.value = [];
  page.value = 1;
}

const columns: TableColumn[] = [
  { key: "name", label: "规则", sortable: true },
  { key: "scene", label: "场景", width: "120px", sortable: true },
  { key: "hit", label: "命中数", align: "right", width: "110px", sortable: true },
  { key: "updatedAt", label: "更新", width: "130px", sortable: true },
  { key: "owner", label: "负责人", width: "110px" },
  { key: "enabled", label: "状态", width: "90px" },
  { key: "actions", label: "操作", width: "96px", sticky: true, locked: true },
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

    <RecordTable
      v-model="selected"
      v-model:page="page"
      :columns="columns"
      :rows="filtered"
      row-key="id"
      selectable
      :page-size="4"
      empty-text="没有符合条件的规则"
      storage-key="rules"
    >
      <template #toolbar>
        <FilterBar :selected-count="selected.length">
          <Input v-model="keyword" placeholder="搜索规则名或编号" leading-icon="QiSearch" class="w-[260px]" />
          <Select v-model="scene" :items="sceneItems" class="w-[150px]" />
          <Select v-model="enabledOnly" :items="enabledItems" class="w-[150px]" />

          <template #bulk>
            <Button size="small" variant="secondary" @click="bulkEnable(true)">批量启用</Button>
            <Button size="small" variant="secondary" @click="bulkEnable(false)">批量停用</Button>
            <Button size="small" variant="danger" @click="bulkRemove">删除</Button>
          </template>
        </FilterBar>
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
        <span class="text-body-2-regular tabular-nums text-text-secondary">{{
          Number(row.hit).toLocaleString("en-US")
        }}</span>
      </template>

      <template #cell-updatedAt="{ row }">
        <span class="text-caption-1-regular tabular-nums text-text-tertiary">{{ row.updatedAt }}</span>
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
        <div class="flex items-center gap-1">
          <IconButton icon="QiPencil" size="small" label="编辑" />
          <IconButton icon="QiMoreVert" size="small" label="更多" />
        </div>
      </template>

      <!-- 桌面走表格，窄屏换成卡片：8 列表格在 390 宽下只能横滑，扫不了。 -->
      <template #card="{ row, selected: picked, toggle }">
        <div class="flex flex-col gap-2 p-4">
          <div class="flex items-start gap-3">
            <Checkbox
              :model-value="picked"
              :aria-label="`选择 ${row.name}`"
              @update:model-value="toggle"
            />
            <div class="flex min-w-0 flex-1 flex-col gap-0.5">
              <span class="truncate text-body-2-medium text-text-primary">{{ row.name }}</span>
              <span class="text-caption-1-regular text-text-tertiary">{{ row.id }}</span>
            </div>
            <Switch
              :model-value="Boolean(row.enabled)"
              size="sm"
              :aria-label="`启用 ${row.name}`"
              @update:model-value="(value) => (row.enabled = value)"
            />
          </div>
          <div class="flex items-center gap-2 ps-7">
            <Chip color="neutral" variant="caption">{{ row.scene }}</Chip>
            <span class="text-caption-1-regular tabular-nums text-text-tertiary">
              命中 {{ Number(row.hit).toLocaleString("en-US") }}
            </span>
            <div class="ms-auto flex items-center gap-1">
              <IconButton icon="QiPencil" size="small" label="编辑" />
              <IconButton icon="QiMoreVert" size="small" label="更多" />
            </div>
          </div>
        </div>
      </template>
    </RecordTable>

    <Panel title="命中分布" description="近 30 天，按场景">
      <div class="flex flex-col gap-3">
        <div v-for="item in [
          { label: '账号安全', value: 1284, tone: 'bg-accent-500' },
          { label: '团伙识别', value: 599, tone: 'bg-status-purple-text' },
          { label: '资金风险', value: 326, tone: 'bg-status-yellow-text' },
          { label: '交易风险', value: 234, tone: 'bg-status-lime-text' },
        ]" :key="item.label" class="flex items-center gap-3">
          <span class="w-20 shrink-0 text-caption-1-regular text-text-secondary">{{ item.label }}</span>
          <span class="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-background-tertiary-default">
            <span :class="['block h-full rounded-full', item.tone]" :style="{ width: `${(item.value / 1284) * 100}%` }" />
          </span>
          <span class="w-14 shrink-0 text-right text-caption-1-medium tabular-nums text-text-primary">{{ item.value.toLocaleString('en-US') }}</span>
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
