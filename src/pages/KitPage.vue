<script setup lang="ts">
import { ref } from "vue";
import Button from "@/components/button/Button.vue";
import Input from "@/components/input/Input.vue";
import Select from "@/components/select/Select.vue";
import Table from "@/components/table/Table.vue";
import type { TableColumn } from "@/components/table/types";
import Chip from "@/components/chip/Chip.vue";
import Badge from "@/components/badge/Badge.vue";
import Checkbox from "@/components/checkbox/Checkbox.vue";
import Tabs from "@/components/tabs/Tabs.vue";
import Modal from "@/components/modal/Modal.vue";
import Dropdown from "@/components/dropdown/Dropdown.vue";
import DropdownItem from "@/components/dropdown/DropdownItem.vue";
import IconButton from "@/components/button/IconButton.vue";

/**
 * 组件自检页（?view=kit）。
 *
 * 只做一件事：把第一批 10 个组件并排放一遍，用来和 React 版逐项比视觉。
 * 不是产品页面，不进导航。
 */
const keyword = ref("");
const city = ref("nj");
const agreed = ref<boolean | "indeterminate">(true);
const tab = ref("all");
const modalOpen = ref(false);

const cityItems = [
  { value: "nj", label: "南京" },
  { value: "sz", label: "苏州" },
  { value: "hz", label: "杭州" },
];

const columns: TableColumn[] = [
  { key: "name", label: "客户名称" },
  { key: "amount", label: "续约金额", align: "right" },
  { key: "status", label: "状态" },
];

const rows = [
  { id: "1", name: "中电鸿信信息科技", amount: "¥1,280,000", status: "待续约" },
  { id: "2", name: "南京元启智能", amount: "¥275,000", status: "已流失" },
];

const tabs = [
  { value: "all", label: "全部", count: 24 },
  { value: "renewing", label: "待续约", count: 12 },
  { value: "churned", label: "已流失", count: 8 },
];

</script>

<template>
  <div class="min-h-screen bg-background-tertiary-default p-8">
    <div class="mx-auto flex max-w-[1080px] flex-col gap-4">
      <h1 class="text-title-2-semibold text-text-primary">组件自检</h1>

      <section class="flex flex-col gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">Button · primary / secondary / ghost / danger</h2>
        <div class="flex flex-wrap items-center gap-2">

        <Button leading-icon="QiAdd">新建客户</Button>
        <Button variant="secondary">次要操作</Button>
        <Button variant="ghost">文字按钮</Button>
        <Button variant="danger">删除</Button>
        <Button variant="secondary" leading-icon="QiFilterFunnel">筛选</Button>
        <Button disabled>禁用</Button>
      
        </div>
      </section>

      <section class="flex flex-col gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">IconButton · medium 36 / small 32</h2>
        <div class="flex flex-wrap items-center gap-2.5">
          <IconButton icon="QiDeleteTrash" label="删除" />
          <IconButton icon="QiPencil" label="编辑" />
          <IconButton icon="QiMoreVert" label="更多操作" />
          <IconButton icon="QiDeleteTrash" size="small" label="删除" />
          <IconButton icon="QiPencil" size="small" label="编辑" />
          <IconButton icon="QiMoreVert" size="small" label="更多操作" />
          <IconButton icon="QiPencil" size="small" label="禁用" disabled />
        </div>
      </section>

      <section class="flex flex-col gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">Button · size / icon-only</h2>
        <div class="flex flex-wrap items-center gap-2">

        <Button size="small">Small</Button>
        <Button size="xs">Xs</Button>
        <Button size="small" variant="secondary" icon-only leading-icon="QiPencil" aria-label="编辑" />
        <Button size="xs" variant="ghost" icon-only leading-icon="QiDeleteTrash" aria-label="删除" />
      
        </div>
      </section>

      <section class="flex flex-col gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">Input / Select / Checkbox</h2>
        <div class="flex flex-wrap items-center gap-2">

        <Input v-model="keyword" placeholder="搜索客户名称" leading-icon="QiSearch" class="w-[260px]" />
        <Select v-model="city" :items="cityItems" class="w-[180px]" />
        <Checkbox v-model="agreed">记住选择</Checkbox>
      
        </div>
      </section>

      <section class="flex flex-col gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">Chip / Badge</h2>
        <div class="flex flex-wrap items-center gap-2">

        <Chip color="lime">待续约</Chip>
        <Chip color="rose">已流失</Chip>
        <Chip color="blue">进行中</Chip>
        <Chip color="neutral">草稿</Chip>
        <Chip color="yellow" variant="subtle">待审批</Chip>
        <Badge color="primary">12</Badge>
        <Badge color="neutral">8</Badge>
      
        </div>
      </section>

      <section class="flex flex-col gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">Dropdown</h2>
        <div class="flex flex-wrap items-center gap-2">

        <Dropdown>
          <template #trigger><Button variant="secondary">更多操作</Button></template>
          <DropdownItem icon="QiPencil">编辑</DropdownItem>
          <DropdownItem icon="QiDeleteTrash" danger>删除</DropdownItem>
        </Dropdown>
        <Button variant="secondary" @click="modalOpen = true">打开弹窗</Button>
      
        </div>
      </section>

      <section class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">Tabs · Table</h2>
        <Tabs v-model="tab" :tabs="tabs">
          <template #all>
            <Table :columns="columns" :rows="rows" hoverable>
              <template #cell-status="{ row }">
                <Chip :color="row.status === '待续约' ? 'lime' : 'rose'">{{ row.status }}</Chip>
              </template>
            </Table>
          </template>
          <template #renewing><div class="py-6 text-body-regular text-text-tertiary">待续约列表</div></template>
          <template #churned><div class="py-6 text-body-regular text-text-tertiary">已流失列表</div></template>
        </Tabs>
      </section>
    </div>

    <Modal v-model:open="modalOpen" title="弹窗标题">
      <div class="flex flex-col gap-4">
        <Input label="客户名称" model-value="中电鸿信信息科技" />
        <Select v-model="city" label="城市" :items="cityItems" />
      </div>
      <template #footer>
        <Button variant="secondary" @click="modalOpen = false">取消</Button>
        <Button @click="modalOpen = false">保存</Button>
      </template>
    </Modal>
  </div>
</template>
