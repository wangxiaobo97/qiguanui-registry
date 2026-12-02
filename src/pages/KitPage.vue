<script setup lang="ts">
import { onMounted, ref } from "vue";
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
import Kbd from "@/components/kbd/Kbd.vue";
import Divider from "@/components/divider/Divider.vue";
import Spinner from "@/components/spinner/Spinner.vue";
import Meter from "@/components/meter/Meter.vue";
import Textarea from "@/components/textarea/Textarea.vue";
import TagGroup from "@/components/tag/TagGroup.vue";
import Tag from "@/components/tag/Tag.vue";
import Breadcrumb from "@/components/breadcrumb/Breadcrumb.vue";
import BreadcrumbItem from "@/components/breadcrumb/BreadcrumbItem.vue";
import Pagination from "@/components/pagination/Pagination.vue";
import Announcement from "@/components/announcement/Announcement.vue";
import Avatar from "@/components/avatar/Avatar.vue";
import NumberField from "@/components/number-field/NumberField.vue";
import InputOtp from "@/components/input-otp/InputOtp.vue";
import Notification from "@/components/notification/Notification.vue";
import Drawer from "@/components/drawer/Drawer.vue";
import { toast } from "@/components/toast/store";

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

/* 第二批：Kbd / Divider / Spinner / Meter / Textarea / Tag / Breadcrumb / Pagination / Announcement / Toast */
const note = ref("下周三前把续约方案同步给客户，附件走企微。");
const topics = ref(["设计系统", "组件迁移"]);
const picked = ref<string[]>(["design"]);
const page = ref(3);
const announcementClosed = ref(false);
const seats = ref(8);
const otp = ref("");
const drawerOpen = ref(false);

function dropTag(id: string) {
  topics.value = topics.value.filter((item) => item !== id);
}

function showToast() {
  toast.success("已保存", { description: "客户资料更新成功。" });
}

/**
 * 自检页的截图开关：`?view=kit&toast=stack` 一进来就弹三条。
 * 无头截图点不到按钮，留这个口子比每次手点稳。
 */
onMounted(() => {
  const demo = new URLSearchParams(location.search).get("toast");
  if (!demo) return;

  if (demo === "stack") {
    toast.success("已保存", { description: "客户资料更新成功。", duration: Infinity });
    toast.error("上传失败", { description: "文件超过 20MB，请压缩后重试。", duration: Infinity });
    toast("有新版本可用", {
      duration: Infinity,
      actions: [{ label: "稍后" }, { label: "立即刷新", variant: "primary" }],
    });
  }
});

function showExportToast() {
  const id = toast("正在导出报表…", { duration: Infinity, description: "完成后会在这里提示。" });
  window.setTimeout(() => {
    toast.update(id, { title: "导出完成", status: "success", description: "已生成 12 条记录。", duration: 4000 });
  }, 1600);
}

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

    <!-- 第二批：10 个补齐的组件 -->
    <div class="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
      <section class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">Kbd / Divider</h2>

        <div class="flex flex-wrap items-center gap-1.5">
          <Kbd>⌘</Kbd><Kbd>K</Kbd>
          <span class="mx-2 text-body-regular text-text-tertiary">打开命令面板</span>
          <Kbd>Esc</Kbd>
        </div>

        <div class="flex flex-col gap-4">
          <Divider />
          <Divider align="start">今天</Divider>
          <Divider variant="double">已同步 12 条</Divider>
          <Divider variant="fill">本季度累计回款 386 万</Divider>
        </div>
      </section>

      <section class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">Spinner</h2>

        <div class="flex items-center gap-6">
          <Spinner size="xs" />
          <Spinner size="sm" />
          <Spinner size="md" />
          <Spinner size="lg" />
          <Spinner size="xl" />
        </div>

        <div class="flex items-center gap-3">
          <Button disabled>
            <Spinner size="sm" class="text-white" aria-hidden />
            正在保存
          </Button>
          <Spinner size="sm" class="text-text-tertiary" :track="false" />
          <span class="text-body-regular text-text-secondary">不带轨道</span>
        </div>
      </section>

      <section class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">Meter</h2>

        <Meter label="存储空间" :value="72" value-label="7.2 / 10 GB" description="超出后需要清理归档" />
        <Meter label="席位" :value="19" :max="20" tone="warning" />
        <Meter label="接口额度" :value="96" tone="error" size="lg" />
        <Meter label="线索转化" :value="42" tone="success" size="sm" />
      </section>

      <section class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">Textarea</h2>

        <Textarea v-model="note" label="跟进备注" hint="内部可见，客户不会看到" :rows="3" show-count :max-length="200" />
        <Textarea
          model-value=""
          label="自动长高"
          placeholder="粘贴一段较长的文本，会逐行长高，到 5 行封顶"
          auto-resize
          :max-rows="5"
        />
      </section>

      <section class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">Tag</h2>

        <TagGroup v-model="picked" label="筛选题" selection-mode="multiple">
          <Tag id="design" color="blue">设计系统</Tag>
          <Tag id="eng" color="purple">组件迁移</Tag>
          <Tag id="data" color="cyan">数据看板</Tag>
          <Tag id="ops">运维</Tag>
        </TagGroup>

        <Divider />

        <TagGroup label="已添加标签" removable :model-value="topics" @remove="dropTag">
          <Tag v-for="item in topics" :id="item" :key="item" color="neutral">{{ item }}</Tag>
        </TagGroup>

        <TagGroup label="空状态" empty-state="还没有标签">
          <template #default />
        </TagGroup>
      </section>

      <section class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">Breadcrumb</h2>

        <Breadcrumb>
          <BreadcrumbItem href="#" icon="QiArchive">工作台</BreadcrumbItem>
          <BreadcrumbItem href="#">客户管理</BreadcrumbItem>
          <BreadcrumbItem current>中电鸿信信息科技</BreadcrumbItem>
        </Breadcrumb>

        <Divider />

        <Breadcrumb>
          <BreadcrumbItem href="#">首页</BreadcrumbItem>
          <BreadcrumbItem current>商机详情</BreadcrumbItem>
        </Breadcrumb>
      </section>

      <section class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">Pagination</h2>

        <Pagination v-model:page="page" :total-pages="12" />
        <div class="text-caption-1-medium text-text-tertiary">当前第 {{ page }} 页 · 窗口宽于 420px 时显示完整版</div>

        <Divider />

        <div class="w-[300px]">
          <Pagination v-model:page="page" :total-pages="24" :sibling-count="2" />
          <div class="mt-2 text-caption-1-medium text-text-tertiary">300px 容器：自动切紧凑版</div>
        </div>
      </section>

      <section class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">Announcement</h2>

        <div class="w-[236px]">
          <Announcement
            v-if="!announcementClosed"
            title="设计系统 2.0 已发布"
            description="新增 12 个组件，18 处样式修正。"
            action-label="查看更新"
            dismissible
            @close="announcementClosed = true"
          />
          <Button v-else size="xs" variant="secondary" @click="announcementClosed = false">重新显示</Button>
        </div>

        <Divider />

        <div class="w-[236px]">
          <Announcement title="试用期还剩 6 天" action-label="升级套餐" />
        </div>
      </section>

      <section class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">Toast</h2>

        <div class="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="small" @click="showToast">成功提示</Button>
          <Button
            variant="secondary"
            size="small"
            @click="toast.error('上传失败', { description: '文件超过 20MB，请压缩后重试。' })"
          >
            错误提示
          </Button>
          <Button variant="secondary" size="small" @click="toast.info('已复制到剪贴板')">信息提示</Button>
          <Button
            variant="secondary"
            size="small"
            @click="
              toast('有新版本可用', {
                actions: [{ label: '稍后' }, { label: '立即刷新', variant: 'primary' }],
              })
            "
          >
            带操作
          </Button>
          <Button variant="secondary" size="small" @click="showExportToast">导出进度</Button>
        </div>

        <div class="text-caption-1-medium text-text-tertiary">右下角出现；鼠标移入整摞时倒计时暂停。</div>
      </section>
      <section class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">Avatar</h2>

        <div class="flex flex-wrap items-center gap-4">
          <Avatar size="xs" initials="李" />
          <Avatar size="sm" initials="王" color="blue" />
          <Avatar size="md" initials="赵" color="lime" />
          <Avatar size="lg" initials="陈" color="pink" />
          <Avatar src="/avatars/missing.png" initials="韩" color="blue" />
        </div>

        <div class="text-caption-1-medium text-text-tertiary">
          20 / 24 / 32 / 36；最后一个传了不存在的图片，应回落到首字母而不是破损图标。
        </div>
      </section>

      <section class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">NumberField</h2>

        <!-- 每个字段占满一行：并排时 w-[220px] 会被 flex 压扁，label 和输入框会错位。 -->
        <div class="flex w-full max-w-[320px] flex-col gap-3">
          <NumberField v-model="seats" label="席位数" :min="1" :max="50" />
          <NumberField :model-value="1" label="已到下限" :min="1" :max="50" />
          <NumberField :model-value="50" label="已到上限" :min="1" :max="50" />
        </div>

        <div class="text-caption-1-medium text-text-tertiary">到边界那一侧的按钮应禁用；按住按钮会连续步进。</div>
      </section>

      <section class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">InputOtp</h2>

        <div class="flex flex-wrap items-center gap-6">
          <InputOtp v-model="otp" :length="6" />
          <InputOtp :model-value="'204815'" :length="6" :group-every="3" />
        </div>

        <div class="text-caption-1-medium text-text-tertiary">
          输入会自动前进；退格在当前格已空时后退；粘贴从当前格起铺开。
        </div>
      </section>

      <section class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">Notification</h2>

        <div class="flex w-full max-w-[520px] flex-col gap-3">
          <Notification status="neutral" title="有 3 条新消息" timestamp="刚刚" reopenable />
          <Notification
            status="information"
            title="版本更新"
            description="今晚 22:00 起灰度。"
            reopenable
          />
          <Notification
            status="success"
            title="导出完成"
            description="已生成 12 条记录。"
            :actions="[{ label: '下载', variant: 'primary' }]"
            reopenable
          />
          <Notification
            :avatar="{ initials: '李', color: 'blue' }"
            title="李雷 指派给你一个商机"
            timestamp="10 分钟前"
            reopenable
          />
        </div>
      </section>

      <section class="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
        <h2 class="text-body-medium text-text-secondary">Drawer</h2>

        <div class="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="small" @click="drawerOpen = true">打开右侧抽屉</Button>
        </div>

        <div class="text-caption-1-medium text-text-tertiary">Esc 或点遮罩关闭；关闭后焦点回到触发按钮。</div>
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

    <Drawer v-model:open="drawerOpen" title="筛选" placement="end" size="md">
      <p class="text-body-regular text-text-secondary">抽屉与弹窗共用 Dialog 内核，焦点与关闭行为一致。</p>
      <template #footer>
        <Button variant="secondary" @click="drawerOpen = false">取消</Button>
        <Button @click="drawerOpen = false">应用</Button>
      </template>
    </Drawer>
  </div>
</template>
