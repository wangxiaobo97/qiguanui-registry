<script setup lang="ts">
import { defineAsyncComponent } from "vue";
import type { Component } from "vue";
import DocsShell from "./DocsShell.vue";
import DocsIndex from "./DocsIndex.vue";
import AppIndex from "./AppIndex.vue";
import PlaceholderDoc from "./PlaceholderDoc.vue";

/**
 * 文档站入口。
 *
 * 路由用查询参数（?view=docs&p=button）而不是 vue-router：这一版是 Vite 单页
 * 验证工程，组件库本身不该把路由选型塞给使用方。等文档站真的要独立部署时，
 * 换路由只影响这一个文件。
 */
const props = defineProps<{ slug: string }>();

/** slug → 页面组件。加一页只需在这里补一行。 */
const PAGES: Record<string, Component> = {
  "accordion": defineAsyncComponent(() => import("./pages/AccordionDoc.vue")),
  "ai": defineAsyncComponent(() => import("./pages/AiDoc.vue")),
  "colors": defineAsyncComponent(() => import("./pages/ColorsDoc.vue")),
  "getting-started": defineAsyncComponent(() => import("./pages/GettingStartedDoc.vue")),
  "install": defineAsyncComponent(() => import("./pages/InstallDoc.vue")),
  "templates": defineAsyncComponent(() => import("./pages/TemplatesDoc.vue")),
  "typography": defineAsyncComponent(() => import("./pages/TypographyDoc.vue")),
  "announcement": defineAsyncComponent(() => import("./pages/AnnouncementDoc.vue")),
  "avatar": defineAsyncComponent(() => import("./pages/AvatarDoc.vue")),
  "badge": defineAsyncComponent(() => import("./pages/BadgeDoc.vue")),
  "breadcrumb": defineAsyncComponent(() => import("./pages/BreadcrumbDoc.vue")),
  "button": defineAsyncComponent(() => import("./pages/ButtonDoc.vue")),
  "carousel": defineAsyncComponent(() => import("./pages/CarouselDoc.vue")),
  "checkbox": defineAsyncComponent(() => import("./pages/CheckboxDoc.vue")),
  "chip": defineAsyncComponent(() => import("./pages/ChipDoc.vue")),
  "combobox": defineAsyncComponent(() => import("./pages/ComboboxDoc.vue")),
  "command-palette": defineAsyncComponent(() => import("./pages/CommandPaletteDoc.vue")),
  "context-menu": defineAsyncComponent(() => import("./pages/ContextMenuDoc.vue")),
  "date-picker": defineAsyncComponent(() => import("./pages/DatePickerDoc.vue")),
  "color-picker": defineAsyncComponent(() => import("./pages/ColorPickerDoc.vue")),
  "divider": defineAsyncComponent(() => import("./pages/DividerDoc.vue")),
  "drawer": defineAsyncComponent(() => import("./pages/DrawerDoc.vue")),
  "dropdown": defineAsyncComponent(() => import("./pages/DropdownDoc.vue")),
  "file-upload": defineAsyncComponent(() => import("./pages/FileUploadDoc.vue")),
  "input": defineAsyncComponent(() => import("./pages/InputDoc.vue")),
  "input-otp": defineAsyncComponent(() => import("./pages/InputOtpDoc.vue")),
  "kbd": defineAsyncComponent(() => import("./pages/KbdDoc.vue")),
  "meter": defineAsyncComponent(() => import("./pages/MeterDoc.vue")),
  "modal": defineAsyncComponent(() => import("./pages/ModalDoc.vue")),
  "notification": defineAsyncComponent(() => import("./pages/NotificationDoc.vue")),
  "number-field": defineAsyncComponent(() => import("./pages/NumberFieldDoc.vue")),
  "pagination": defineAsyncComponent(() => import("./pages/PaginationDoc.vue")),
  "popover": defineAsyncComponent(() => import("./pages/PopoverDoc.vue")),
  "progress": defineAsyncComponent(() => import("./pages/ProgressDoc.vue")),
  "radio": defineAsyncComponent(() => import("./pages/RadioDoc.vue")),
  "search-field": defineAsyncComponent(() => import("./pages/SearchFieldDoc.vue")),
  "segmented": defineAsyncComponent(() => import("./pages/SegmentedDoc.vue")),
  "select": defineAsyncComponent(() => import("./pages/SelectDoc.vue")),
  "skeleton": defineAsyncComponent(() => import("./pages/SkeletonDoc.vue")),
  "slider": defineAsyncComponent(() => import("./pages/SliderDoc.vue")),
  "social-button": defineAsyncComponent(() => import("./pages/SocialButtonDoc.vue")),
  "spinner": defineAsyncComponent(() => import("./pages/SpinnerDoc.vue")),
  "switch": defineAsyncComponent(() => import("./pages/SwitchDoc.vue")),
  "table": defineAsyncComponent(() => import("./pages/TableDoc.vue")),
  "tabs": defineAsyncComponent(() => import("./pages/TabsDoc.vue")),
  "tag": defineAsyncComponent(() => import("./pages/TagDoc.vue")),
  "textarea": defineAsyncComponent(() => import("./pages/TextareaDoc.vue")),
  "time-field": defineAsyncComponent(() => import("./pages/TimeFieldDoc.vue")),
  "toast": defineAsyncComponent(() => import("./pages/ToastDoc.vue")),
  "tree-view": defineAsyncComponent(() => import("./pages/TreeViewDoc.vue")),
  "tooltip": defineAsyncComponent(() => import("./pages/TooltipDoc.vue")),
  "app-index": AppIndex,
  "app-shell": defineAsyncComponent(() => import("./pages/AppShellDoc.vue")),
  "detail-page": defineAsyncComponent(() => import("./pages/DetailPageDoc.vue")),
  "empty-state": defineAsyncComponent(() => import("./pages/EmptyStateDoc.vue")),
  "filter-bar": defineAsyncComponent(() => import("./pages/FilterBarDoc.vue")),
  "form-page": defineAsyncComponent(() => import("./pages/FormPageDoc.vue")),
  "notification-center": defineAsyncComponent(() => import("./pages/NotificationCenterDoc.vue")),
  "panel": defineAsyncComponent(() => import("./pages/PanelDoc.vue")),
  "record-table": defineAsyncComponent(() => import("./pages/RecordTableDoc.vue")),
  "stat-card": defineAsyncComponent(() => import("./pages/StatCardDoc.vue")),
};

const page = PAGES[props.slug];
</script>

<template>
  <DocsShell :current="slug">
    <DocsIndex v-if="slug === 'index'" />
    <component :is="page" v-else-if="page" />
    <PlaceholderDoc v-else :slug="slug" />
  </DocsShell>
</template>
