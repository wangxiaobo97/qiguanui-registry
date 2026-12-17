<script setup lang="ts">
import { computed, ref } from "vue";
import AppShell from "./_shared/AppShell.vue";
import Panel from "@/components/panel/Panel.vue";
import Calendar, { type CalendarEvent } from "@/components/calendar/Calendar.vue";
import Drawer from "@/components/drawer/Drawer.vue";
import Input from "@/components/input/Input.vue";
import Select from "@/components/select/Select.vue";
import Button from "@/components/button/Button.vue";
import Chip from "@/components/chip/Chip.vue";
import Popconfirm from "@/components/popconfirm/Popconfirm.vue";
import { toast } from "@/components/toast/store";

interface ScheduleItem extends CalendarEvent {
  time: string;
  owner: string;
  type: string;
}

const selectedDate = ref("2026-12-17");
const addOpen = ref(false);
const draftTitle = ref("");
const draftTime = ref("15:00 - 16:00");
const draftType = ref<"blue" | "emerald" | "amber" | "rose">("blue");

const items = ref<ScheduleItem[]>([
  { id: "s1", date: "2026-12-17", title: "中电鸿信 8.8 折续约评审", tone: "blue", time: "10:00 - 11:30", owner: "周亦 / 王小雨", type: "客户拜访" },
  { id: "s2", date: "2026-12-17", title: "风控值班（白班）", tone: "emerald", time: "09:00 - 18:00", owner: "王小雨", type: "团队排班" },
  { id: "s3", date: "2026-12-18", title: "杭州禾木网络回款对账会", tone: "rose", time: "14:00 - 15:00", owner: "陈嘉", type: "催收跟进" },
  { id: "s4", date: "2026-12-19", title: "Q4 合规审计复核会", tone: "amber", time: "10:30 - 12:00", owner: "孙悦", type: "内部评审" },
  { id: "s5", date: "2026-12-22", title: "苏州思沃年度架构对齐", tone: "blue", time: "15:00 - 16:30", owner: "李振东", type: "客户拜访" },
]);

const dayItems = computed(() => items.value.filter((i) => i.date === selectedDate.value));

function createSchedule() {
  if (!draftTitle.value.trim()) return;
  items.value.push({
    id: `s-${Date.now()}`,
    date: selectedDate.value,
    title: draftTitle.value.trim(),
    tone: draftType.value,
    time: draftTime.value,
    owner: "王小雨",
    type: draftType.value === "emerald" ? "团队排班" : "客户拜访",
  });
  draftTitle.value = "";
  addOpen.value = false;
  toast.success(`已添加 ${selectedDate.value} 日程`);
}

function removeSchedule(id: string) {
  items.value = items.value.filter((i) => i.id !== id);
  toast.info("已取消该日程");
}
</script>

<template>
  <AppShell active="schedule" title="排班与日程" crumb="协作">
    <header class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-title-1-semibold text-text-primary">团队排班与客户拜访日程</h1>
        <p class="text-body-2-regular text-text-secondary">月视图统览值班排班与大客户评审，点击日期即刻管理当日议程。</p>
      </div>
      <Button leading-icon="QiPlus" @click="addOpen = true">新建日程</Button>
    </header>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <div class="lg:col-span-2">
        <Calendar v-model="selectedDate" :events="items" />
      </div>

      <Panel :title="`${selectedDate} 当日议程`" :description="`共 ${dayItems.length} 项安排`">
        <ul v-if="dayItems.length > 0" class="flex flex-col divide-y divide-separator-border">
          <li v-for="ev in dayItems" :key="ev.id" class="flex flex-col gap-2 py-3 first:pt-0 last:pb-0">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="text-body-2-medium text-text-primary">{{ ev.title }}</p>
                <p class="text-caption-1-regular text-text-tertiary">{{ ev.time }} · {{ ev.owner }}</p>
              </div>
              <Popconfirm title="确认取消这项日程？" confirm-variant="danger" @confirm="removeSchedule(ev.id)">
                <Button variant="secondary" size="small">取消</Button>
              </Popconfirm>
            </div>
            <div>
              <Chip size="small" :color="ev.tone === 'emerald' ? 'lime' : ev.tone === 'rose' ? 'rose' : 'blue'">
                {{ ev.type }}
              </Chip>
            </div>
          </li>
        </ul>
        <p v-else class="py-10 text-center text-body-2-regular text-text-tertiary">
          当日暂无排班或拜访安排
        </p>
      </Panel>
    </div>

    <Drawer v-model:open="addOpen" :title="`新建日程 · ${selectedDate}`" size="sm">
      <div class="flex flex-col gap-4">
        <Input v-model="draftTitle" label="日程主题" placeholder="如：华南区大客户季度复盘" required />
        <Input v-model="draftTime" label="时间段" placeholder="15:00 - 16:00" />
        <Select
          v-model="draftType"
          label="日程分类"
          :items="[
            { value: 'blue', label: '客户拜访' },
            { value: 'emerald', label: '团队排班' },
            { value: 'amber', label: '内部评审' },
            { value: 'rose', label: '紧急跟进' },
          ]"
        />
      </div>
      <template #footer>
        <Button variant="secondary" @click="addOpen = false">取消</Button>
        <Button :disabled="!draftTitle.trim()" @click="createSchedule">保存日程</Button>
      </template>
    </Drawer>
  </AppShell>
</template>
