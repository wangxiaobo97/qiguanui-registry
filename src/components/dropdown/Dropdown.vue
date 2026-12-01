<script setup lang="ts">
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "reka-ui";

/**
 * Dropdown —— 对应 React 版 components/base/dropdown（react-aria Menu）。
 *
 * 面板与 Select 共用同一套表面配方（MENU_POPOVER_SURFACE）：
 * rounded-2xl、p-2.5、shadow-dropdown、行间距 gap-1。
 *
 * 用法：
 *   <Dropdown>
 *     <template #trigger><Button>操作</Button></template>
 *     <DropdownItem @select="...">编辑</DropdownItem>
 *   </Dropdown>
 */
withDefaults(defineProps<{ width?: string; align?: "start" | "center" | "end" }>(), {
  width: "w-[200px]",
  align: "end",
});
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger as-child>
      <slot name="trigger" />
    </DropdownMenuTrigger>

    <DropdownMenuPortal>
      <DropdownMenuContent
        :side-offset="4"
        :align="align"
        :class="[
          width,
          'z-50 max-w-[calc(100vw-32px)] overflow-y-auto rounded-2xl border border-border-button-default bg-background-primary-default p-2.5 shadow-dropdown outline-none',
        ]"
      >
        <div class="flex w-full flex-col gap-1">
          <slot />
        </div>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
