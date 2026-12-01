<script setup lang="ts">
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "reka-ui";
import { cx } from "@/lib/cx";

/**
 * Tabs —— 对应 React 版 components/base/tabs。
 *
 * 指示条：底部 2px（h-0.5）accent-600；选中标签文字 accent-600 + medium，
 * 未选中 text-primary + regular。计数胶囊用 caption-1-medium。
 */
defineProps<{ tabs: { value: string; label: string; count?: number }[]; modelValue?: string }>();
const emit = defineEmits<{ "update:modelValue": [string] }>();
</script>

<template>
  <TabsRoot
    :model-value="modelValue"
    @update:model-value="(v) => emit('update:modelValue', String(v))"
    class="flex flex-col gap-4"
  >
    <TabsList class="flex items-center gap-6 border-b border-separator-border">
      <TabsTrigger
        v-for="tab in tabs"
        :key="tab.value"
        :value="tab.value"
        :class="
          cx(
            'group relative -mb-px inline-flex cursor-pointer items-center gap-1.5 border-b-2 border-transparent pb-2.5 pt-1 outline-none transition-colors',
            'data-[state=active]:border-accent-600',
            'focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-border-focus-ring',
          )
        "
      >
        <span
          :class="
            cx(
              'transition-colors',
              'group-data-[state=active]:text-body-medium group-data-[state=active]:text-accent-600 group-data-[state=inactive]:text-body-regular group-data-[state=inactive]:text-text-primary',
            )
          "
        >
          {{ tab.label }}
        </span>
        <span
          v-if="tab.count !== undefined"
          :class="
            cx(
              'inline-flex items-center justify-center rounded-sm px-1 py-px text-caption-1-medium whitespace-nowrap transition-colors',
              'group-data-[state=active]:bg-tab-count-selected-background group-data-[state=active]:text-accent-600',
              'group-data-[state=inactive]:bg-black/10 group-data-[state=inactive]:text-text-primary group-data-[state=inactive]:opacity-50',
            )
          "
        >
          {{ tab.count }}
        </span>
      </TabsTrigger>
    </TabsList>

    <TabsContent v-for="tab in tabs" :key="tab.value" :value="tab.value" class="outline-none">
      <slot :name="tab.value" />
    </TabsContent>
  </TabsRoot>
</template>
