<script setup lang="ts">
import type { Component } from "vue";
import DocsShell from "./DocsShell.vue";
import DocsIndex from "./DocsIndex.vue";
import AppIndex from "./AppIndex.vue";
import PlaceholderDoc from "./PlaceholderDoc.vue";
import GettingStartedDoc from "./pages/GettingStartedDoc.vue";
import InstallDoc from "./pages/InstallDoc.vue";
import AiDoc from "./pages/AiDoc.vue";
import ColorsDoc from "./pages/ColorsDoc.vue";
import TypographyDoc from "./pages/TypographyDoc.vue";
import TemplatesDoc from "./pages/TemplatesDoc.vue";
import AccordionDoc from "./pages/AccordionDoc.vue";
import AnnouncementDoc from "./pages/AnnouncementDoc.vue";
import AvatarDoc from "./pages/AvatarDoc.vue";
import BadgeDoc from "./pages/BadgeDoc.vue";
import BreadcrumbDoc from "./pages/BreadcrumbDoc.vue";
import ButtonDoc from "./pages/ButtonDoc.vue";
import CheckboxDoc from "./pages/CheckboxDoc.vue";
import ChipDoc from "./pages/ChipDoc.vue";
import CarouselDoc from "./pages/CarouselDoc.vue";
import DatePickerDoc from "./pages/DatePickerDoc.vue";
import DividerDoc from "./pages/DividerDoc.vue";
import ColorPickerDoc from "./pages/ColorPickerDoc.vue";
import ContextMenuDoc from "./pages/ContextMenuDoc.vue";
import CommandPaletteDoc from "./pages/CommandPaletteDoc.vue";
import ComboboxDoc from "./pages/ComboboxDoc.vue";
import DrawerDoc from "./pages/DrawerDoc.vue";
import DropdownDoc from "./pages/DropdownDoc.vue";
import InputDoc from "./pages/InputDoc.vue";
import InputOtpDoc from "./pages/InputOtpDoc.vue";
import KbdDoc from "./pages/KbdDoc.vue";
import MeterDoc from "./pages/MeterDoc.vue";
import ModalDoc from "./pages/ModalDoc.vue";
import NotificationDoc from "./pages/NotificationDoc.vue";
import NumberFieldDoc from "./pages/NumberFieldDoc.vue";
import PaginationDoc from "./pages/PaginationDoc.vue";
import PopoverDoc from "./pages/PopoverDoc.vue";
import ProgressDoc from "./pages/ProgressDoc.vue";
import RadioDoc from "./pages/RadioDoc.vue";
import SearchFieldDoc from "./pages/SearchFieldDoc.vue";
import SegmentedDoc from "./pages/SegmentedDoc.vue";
import SelectDoc from "./pages/SelectDoc.vue";
import SkeletonDoc from "./pages/SkeletonDoc.vue";
import SliderDoc from "./pages/SliderDoc.vue";
import SpinnerDoc from "./pages/SpinnerDoc.vue";
import SwitchDoc from "./pages/SwitchDoc.vue";
import TableDoc from "./pages/TableDoc.vue";
import TabsDoc from "./pages/TabsDoc.vue";
import TagDoc from "./pages/TagDoc.vue";
import TextareaDoc from "./pages/TextareaDoc.vue";
import ToastDoc from "./pages/ToastDoc.vue";
import TooltipDoc from "./pages/TooltipDoc.vue";
import TreeViewDoc from "./pages/TreeViewDoc.vue";
import TimeFieldDoc from "./pages/TimeFieldDoc.vue";
import SocialButtonDoc from "./pages/SocialButtonDoc.vue";
import FileUploadDoc from "./pages/FileUploadDoc.vue";
import AppShellDoc from "./pages/AppShellDoc.vue";
import DetailPageDoc from "./pages/DetailPageDoc.vue";
import EmptyStateDoc from "./pages/EmptyStateDoc.vue";
import FilterBarDoc from "./pages/FilterBarDoc.vue";
import FormPageDoc from "./pages/FormPageDoc.vue";
import NotificationCenterDoc from "./pages/NotificationCenterDoc.vue";
import PanelDoc from "./pages/PanelDoc.vue";
import RecordTableDoc from "./pages/RecordTableDoc.vue";
import StatCardDoc from "./pages/StatCardDoc.vue";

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
  "accordion": AccordionDoc,
  "ai": AiDoc,
  "colors": ColorsDoc,
  "getting-started": GettingStartedDoc,
  "install": InstallDoc,
  "templates": TemplatesDoc,
  "typography": TypographyDoc,
  "announcement": AnnouncementDoc,
  "avatar": AvatarDoc,
  "badge": BadgeDoc,
  "breadcrumb": BreadcrumbDoc,
  "button": ButtonDoc,
  "carousel": CarouselDoc,
  "checkbox": CheckboxDoc,
  "chip": ChipDoc,
  "combobox": ComboboxDoc,
  "command-palette": CommandPaletteDoc,
  "context-menu": ContextMenuDoc,
  "date-picker": DatePickerDoc,
  "color-picker": ColorPickerDoc,
  "divider": DividerDoc,
  "drawer": DrawerDoc,
  "dropdown": DropdownDoc,
  "file-upload": FileUploadDoc,
  "input": InputDoc,
  "input-otp": InputOtpDoc,
  "kbd": KbdDoc,
  "meter": MeterDoc,
  "modal": ModalDoc,
  "notification": NotificationDoc,
  "number-field": NumberFieldDoc,
  "pagination": PaginationDoc,
  "popover": PopoverDoc,
  "progress": ProgressDoc,
  "radio": RadioDoc,
  "search-field": SearchFieldDoc,
  "segmented": SegmentedDoc,
  "select": SelectDoc,
  "skeleton": SkeletonDoc,
  "slider": SliderDoc,
  "social-button": SocialButtonDoc,
  "spinner": SpinnerDoc,
  "switch": SwitchDoc,
  "table": TableDoc,
  "tabs": TabsDoc,
  "tag": TagDoc,
  "textarea": TextareaDoc,
  "time-field": TimeFieldDoc,
  "toast": ToastDoc,
  "tree-view": TreeViewDoc,
  "tooltip": TooltipDoc,
  "app-index": AppIndex,
  "app-shell": AppShellDoc,
  "detail-page": DetailPageDoc,
  "empty-state": EmptyStateDoc,
  "filter-bar": FilterBarDoc,
  "form-page": FormPageDoc,
  "notification-center": NotificationCenterDoc,
  "panel": PanelDoc,
  "record-table": RecordTableDoc,
  "stat-card": StatCardDoc,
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
