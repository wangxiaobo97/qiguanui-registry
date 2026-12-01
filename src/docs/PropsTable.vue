<script setup lang="ts">
/**
 * Props 表 —— 沿用参考站的卡片语言：2xl 圆角、1px 描边、灰底表头、
 * 12px 等宽类型值。四列宽 150 / 340 / 100 / 剩余，与参考站一致。
 */
export interface PropRow {
  name: string;
  type: string;
  default?: string;
  description: string;
  required?: boolean;
}

defineProps<{ rows: PropRow[] }>();
</script>

<template>
  <div class="overflow-x-auto rounded-2xl border border-border-button-default">
    <table class="w-full min-w-[680px] border-collapse text-left">
      <thead>
        <tr class="border-b border-separator-border bg-background-secondary-default">
          <th scope="col" class="w-[150px] px-4 py-2.5 text-caption-1-medium text-text-tertiary">属性</th>
          <th scope="col" class="w-[340px] px-4 py-2.5 text-caption-1-medium text-text-tertiary">类型</th>
          <th scope="col" class="w-[100px] px-4 py-2.5 text-caption-1-medium text-text-tertiary">默认值</th>
          <th scope="col" class="px-4 py-2.5 text-caption-1-medium text-text-tertiary">说明</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in rows"
          :key="row.name"
          class="border-b border-separator-border align-top last:border-0"
        >
          <td class="px-4 py-2.5">
            <span class="font-mono text-[12px] text-text-primary">{{ row.name }}</span>
            <span v-if="row.required" class="ml-0.5 text-danger-main">*</span>
          </td>
          <td class="px-4 py-2.5">
            <span class="font-mono text-[12px] leading-5 whitespace-nowrap text-text-secondary">{{ row.type }}</span>
          </td>
          <td class="px-4 py-2.5">
            <span v-if="row.default" class="font-mono text-[12px] text-text-tertiary">{{ row.default }}</span>
            <span v-else class="text-[13px] text-text-tertiary">—</span>
          </td>
          <td class="px-4 py-2.5">
            <span class="text-[13px] leading-5 text-text-secondary">{{ row.description }}</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
