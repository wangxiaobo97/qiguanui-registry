<script setup lang="ts">
import { computed, ref } from "vue";
import Button from "@/components/button/Button.vue";
import Input from "@/components/input/Input.vue";
import Select from "@/components/select/Select.vue";
import Table from "@/components/table/Table.vue";
import type { TableColumn } from "@/components/table/types";
import Chip from "@/components/chip/Chip.vue";
import Modal from "@/components/modal/Modal.vue";
import Dropdown from "@/components/dropdown/Dropdown.vue";
import DropdownItem from "@/components/dropdown/DropdownItem.vue";
import IconButton from "@/components/button/IconButton.vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import AppShell from "./_shared/AppShell.vue";

/**
 * 验证页：客户台账。
 *
 * 只用清单里给过的五个字段（客户名称 / 负责人 / 到期日 / 续约金额 / 状态），
 * 不加统计卡、不加批量操作、不加多余列 —— 目的是验证组件视觉，
 * 不是做功能。
 */
type Customer = {
  id: string;
  name: string;
  owner: string;
  expireAt: string;
  amount: number;
  status: "renewing" | "churned";
};

const allRows: Customer[] = [
  { id: "1", name: "中电鸿信信息科技", owner: "王小雨", expireAt: "2026-12-31", amount: 1280000, status: "renewing" },
  { id: "2", name: "江苏云途数据", owner: "李振东", expireAt: "2027-01-15", amount: 860000, status: "renewing" },
  { id: "3", name: "杭州禾木网络", owner: "陈嘉", expireAt: "2026-11-30", amount: 432000, status: "renewing" },
  { id: "4", name: "南京元启智能", owner: "周亦", expireAt: "2026-10-08", amount: 275000, status: "churned" },
  { id: "5", name: "苏州思沃软件", owner: "王小雨", expireAt: "2027-03-20", amount: 1560000, status: "renewing" },
  { id: "6", name: "合肥知源信息", owner: "陈嘉", expireAt: "2026-09-12", amount: 198000, status: "churned" },
];

const keyword = ref("");
const status = ref("all");
const sortKey = ref("");
const sortDirection = ref<"asc" | "desc">("asc");

const statusItems = [
  { value: "all", label: "全部状态" },
  { value: "renewing", label: "待续约" },
  { value: "churned", label: "已流失" },
];

const columns: TableColumn[] = [
  { key: "name", label: "客户名称", sortable: true },
  { key: "owner", label: "负责人" },
  { key: "expireAt", label: "到期日", sortable: true, width: "140px" },
  { key: "amount", label: "续约金额", align: "right", sortable: true, width: "140px" },
  { key: "status", label: "状态", width: "120px" },
  { key: "actions", label: "操作", align: "right", width: "140px", sticky: true },
];

const rows = computed(() => {
  const kw = keyword.value.trim();
  let list = allRows.filter((r) => {
    const hitKw = !kw || r.name.includes(kw) || r.owner.includes(kw);
    const hitStatus = status.value === "all" || r.status === status.value;
    return hitKw && hitStatus;
  });

  if (sortKey.value) {
    const key = sortKey.value as keyof Customer;
    list = [...list].sort((a, b) => {
      const av = a[key];
      const bv = b[key];
      const cmp = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv));
      return sortDirection.value === "asc" ? cmp : -cmp;
    });
  }

  return list;
});

const renewingCount = computed(() => allRows.filter((r) => r.status === "renewing").length);

function onSort(key: string) {
  if (sortKey.value === key) {
    sortDirection.value = sortDirection.value === "asc" ? "desc" : "asc";
  } else {
    sortKey.value = key;
    sortDirection.value = "asc";
  }
}

/** ¥1,280,000 —— 不用 toLocaleString，避免运行环境语言差异。 */
function fmtAmount(n: number) {
  return "¥" + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

const editing = ref(false);
const editingRow = ref<Customer | null>(null);

function openEdit(row: Customer) {
  editingRow.value = { ...row };
  editing.value = true;
}
</script>

<template>
  <AppShell active="customers" title="客户台账">
    <header class="flex items-end justify-between gap-4">
      <div class="flex flex-col gap-1">
        <h1 class="text-title-1-semibold text-text-primary">客户台账</h1>
        <p class="text-body-2-regular text-text-secondary">
          共 {{ allRows.length }} 家客户，{{ renewingCount }} 家待续约
        </p>
      </div>
      <Button leading-icon="QiAdd">新建客户</Button>
    </header>

    <section class="overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default">
      <div class="flex flex-wrap items-center gap-3 border-b border-separator-border p-4">
          <Input v-model="keyword" placeholder="搜索客户名称或负责人" leading-icon="QiSearch" class="w-[300px]" />
          <Select v-model="status" :items="statusItems" class="w-[160px]" />
        </div>

        <Table
          :columns="columns"
          :rows="rows"
          row-key="id"
          hoverable
          class="hidden lg:block"
          :sort-key="sortKey"
          :sort-direction="sortDirection"
          @sort="onSort"
        >
          <template #cell-name="{ row }">
            <span class="font-medium text-text-primary">{{ row.name }}</span>
          </template>

          <template #cell-expireAt="{ row }">
            <span class="tabular-nums text-text-secondary">{{ row.expireAt }}</span>
          </template>

          <template #cell-amount="{ row }">
            <span class="tabular-nums">{{ fmtAmount(Number(row.amount)) }}</span>
          </template>

          <template #cell-status="{ row }">
            <Chip :color="row.status === 'renewing' ? 'lime' : 'rose'" variant="bold">
              {{ row.status === "renewing" ? "待续约" : "已流失" }}
            </Chip>
          </template>

          <!--
            操作列照 React 版 RowAction:行列操作：删除、编辑两个图标按钮平铺，
            其余动作收进「⋮」。全部塞进菜单会让每行都要点两次才能编辑。
          -->
          <template #cell-actions="{ row }">
            <div class="flex items-center justify-end gap-2.5">
              <IconButton icon="QiDeleteTrash" size="small" label="删除" />
              <IconButton
                icon="QiPencil"
                size="small"
                label="编辑"
                @click="openEdit(row as Customer)"
              />
              <Dropdown width="w-[168px]">
                <template #trigger>
                  <!-- 触发器手写样式以对齐 IconButton small：
                       把 IconButton 塞进 Trigger 会嵌套 <button>。 -->
                  <button
                    type="button"
                    aria-label="更多操作"
                    class="relative inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-2lg border border-border-button-default bg-background-primary-default text-foreground-icon-primary shadow-xs outline-none transition-[background-color,border-color,box-shadow,color] duration-150 ease hover:border-border-button-hover hover:bg-background-primary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:ring-offset-2 data-[state=open]:border-border-button-active data-[state=open]:bg-background-primary-active"
                  >
                    <QiIcon name="QiMoreVert" cls="size-4 shrink-0" />
                  </button>
                </template>
                <DropdownItem icon="QiCopy">复制行</DropdownItem>
                <DropdownItem icon="QiCircleDownload">导出</DropdownItem>
                <DropdownItem icon="QiArchive">归档</DropdownItem>
              </Dropdown>
            </div>
          </template>
      </Table>

      <!-- 窄屏：一行一卡，字段从上往下读，操作收成两个图标按钮。 -->
      <ul class="flex flex-col divide-y divide-separator-border lg:hidden">
        <li v-for="row in rows" :key="row.id" class="flex flex-col gap-2.5 p-4">
          <div class="flex items-start gap-3">
            <div class="flex min-w-0 flex-1 flex-col gap-0.5">
              <span class="truncate text-body-2-medium text-text-primary">{{ row.name }}</span>
              <span class="text-caption-1-regular text-text-tertiary">
                {{ row.owner }} · 到期 {{ row.expireAt }}
              </span>
            </div>
            <Chip :color="row.status === 'renewing' ? 'lime' : 'rose'" variant="bold">
              {{ row.status === "renewing" ? "待续约" : "已流失" }}
            </Chip>
          </div>
          <div class="flex items-center justify-between border-t border-separator-border pt-2.5">
            <span class="text-body-2-medium text-text-primary tabular-nums">{{ fmtAmount(Number(row.amount)) }}</span>
            <div class="flex items-center gap-2">
              <IconButton icon="QiDeleteTrash" size="small" label="删除" />
              <IconButton icon="QiPencil" size="small" label="编辑" @click="openEdit(row as Customer)" />
            </div>
          </div>
        </li>
        <li v-if="rows.length === 0" class="px-4 py-10 text-center">
          <span class="text-body-2-regular text-text-tertiary">没有符合条件的客户</span>
        </li>
      </ul>
    </section>

    <Modal v-model:open="editing" title="编辑客户" size="md">
      <div v-if="editingRow" class="flex flex-col gap-4">
        <Input v-model="editingRow.name" label="客户名称" required />
        <Input v-model="editingRow.owner" label="负责人" />
        <Select
          v-model="editingRow.status"
          label="状态"
          :items="statusItems.slice(1)"
        />
      </div>

      <template #footer>
        <Button variant="secondary" @click="editing = false">取消</Button>
        <Button @click="editing = false">保存</Button>
      </template>
    </Modal>
  </AppShell>
</template>
