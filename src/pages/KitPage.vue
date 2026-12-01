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
import CloseButton from "@/components/button/CloseButton.vue";
import Tooltip from "@/components/tooltip/Tooltip.vue";
import Popover from "@/components/popover/Popover.vue";
import Accordion from "@/components/accordion/Accordion.vue";
import AccordionItem from "@/components/accordion/AccordionItem.vue";
import Radio from "@/components/radio/Radio.vue";
import RadioGroup from "@/components/radio/RadioGroup.vue";
import Switch from "@/components/switch/Switch.vue";
import Segmented from "@/components/segmented/Segmented.vue";
import Progress from "@/components/progress/Progress.vue";
import Slider from "@/components/slider/Slider.vue";
import SearchField from "@/components/search-field/SearchField.vue";
import Skeleton from "@/components/skeleton/Skeleton.vue";
import SkeletonText from "@/components/skeleton/SkeletonText.vue";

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
const popoverOpen = ref(false);
const radio = ref("all");
const switchOn = ref(true);
const switchOff = ref(false);
const segment = ref("week");
const progress = ref(64);
const slider = ref(40);
const sliderRange = ref([20, 70]);
const query = ref("鸿信");
const skeletonLoaded = ref(false);
const accordionOpen = ref("billing");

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

const segmentItems = [
  { value: "week", label: "本周" },
  { value: "month", label: "本月" },
  { value: "year", label: "全年" },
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

      <section class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">Tooltip / Popover</h2>
        <div class="flex flex-wrap items-center gap-2">
          <Tooltip content="导出为 CSV">
            <template #trigger><Button variant="secondary">悬停看提示</Button></template>
          </Tooltip>
          <Tooltip content="较长的提示文字会换行，最大宽度 240px。" size="md">
            <template #trigger><Button variant="ghost">md 尺寸</Button></template>
          </Tooltip>
          <Popover v-model:open="popoverOpen" title="分享看板" description="拿到链接的人可以只读查看" show-arrow>
            <template #trigger><Button variant="secondary">打开 Popover</Button></template>
            <Input v-model="query" placeholder="输入邮箱或团队名" leading-icon="QiUser" />
            <template #footer>
              <Button size="small" variant="secondary" @click="popoverOpen = false">取消</Button>
              <Button size="small">复制链接</Button>
            </template>
          </Popover>
          <CloseButton size="sm" />
        </div>
      </section>

      <section class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">Accordion · divided / separated</h2>
        <div class="grid gap-6 md:grid-cols-2">
          <Accordion v-model="accordionOpen" variant="divided">
            <AccordionItem value="billing" title="结算方式是怎样的？" description="按年预付，支持对公转账">
              每份订单在开通当天出账，支持按年或按季度预付。中途增购按剩余天数折算。
            </AccordionItem>
            <AccordionItem value="seats" title="以后可以加人吗？">
              可以，随时增购席位，价格按年折算后计入下一期账单。
            </AccordionItem>
          </Accordion>

          <Accordion variant="separated" indicator="plus">
            <AccordionItem value="a" title="通知设置" description="已开启 3 项" icon="QiInformation">
              站内信、邮件与短信三类通知各自独立开关。
            </AccordionItem>
            <AccordionItem value="b" title="权限范围" icon="QiUser">
              只读成员看不到金额与合同附件。
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      <section class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">Radio / Switch</h2>
        <div class="flex flex-wrap items-start gap-10">
          <RadioGroup v-model="radio" label="数据范围">
            <Radio value="all" label="全部客户" />
            <Radio value="mine" label="我负责的" />
            <Radio value="team" label="本部门" />
            <Radio value="none" label="不可选" disabled />
          </RadioGroup>

          <div class="flex flex-col gap-4">
            <div class="flex items-center gap-6">
              <Switch v-model="switchOn" size="sm" label="sm 28×16" />
              <Switch v-model="switchOn" size="md" label="md 42×24" />
              <Switch v-model="switchOn" size="lg" label="lg 56×32" />
            </div>
            <div class="flex items-center gap-6">
              <Switch v-model="switchOn" shape="rectangle" label="方形矩形" />
              <Switch v-model="switchOff" shape="rectangle" size="lg" label="关闭态" />
              <Switch v-model="switchOff" disabled label="禁用" />
            </div>
          </div>
        </div>
      </section>

      <section class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">Segmented / Progress</h2>
        <div class="flex flex-wrap items-start gap-10">
          <div class="flex flex-col gap-3">
            <Segmented v-model="segment" :items="segmentItems" />
            <Segmented v-model="segment" :items="segmentItems" variant="plain" />
          </div>

          <div class="flex w-[420px] max-w-full flex-col gap-4">
            <Progress :value="progress" label="导入客户台账" />
            <Progress :value="progress" size="sm" :show-value-label="false" label="小尺寸 4px" />
            <Progress :value="progress" label="大尺寸 8px" size="lg" description="还剩约 2 分钟" />
            <Progress is-indeterminate label="正在准备导出" />
          </div>
        </div>
      </section>

      <section class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">Slider · 单值 / 双值</h2>
        <div class="flex w-[420px] max-w-full flex-col gap-6 pb-2">
          <Slider v-model="slider" :min="0" :max="100" label="折扣上限（%）" />
          <Slider v-model="sliderRange" :min="0" :max="100" label="金额区间（万）" />
        </div>
      </section>

      <section class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">SearchField / Skeleton</h2>
        <div class="flex flex-wrap items-start gap-6">
          <div class="flex w-[320px] flex-col gap-3">
            <SearchField v-model="query" placeholder="搜索客户名称或负责人" />
            <SearchField v-model="query" shape="rounded" size="small" label="小尺寸 · 方角" />
          </div>

          <div class="flex flex-1 flex-col gap-4">
            <div class="flex items-center gap-3">
              <Skeleton shape="circle" class="size-10" />
              <div class="flex flex-1 flex-col gap-2">
                <Skeleton class="h-3.5 w-40" />
                <Skeleton class="h-3 w-24" />
              </div>
            </div>
            <SkeletonText :lines="3" />
            <div class="flex items-center gap-2">
              <Button size="small" variant="secondary" @click="skeletonLoaded = !skeletonLoaded">
                {{ skeletonLoaded ? "收起内容" : "显示内容" }}
              </Button>
              <Skeleton :is-loaded="skeletonLoaded" class="w-52">
                <span class="text-body-medium text-text-primary">中电鸿信信息科技 · 王小雨</span>
              </Skeleton>
            </div>
          </div>
        </div>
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
