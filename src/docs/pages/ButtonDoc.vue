<script setup lang="ts">
import Button from "@/components/button/Button.vue";
import IconButton from "@/components/button/IconButton.vue";
import CloseButton from "@/components/button/CloseButton.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

/**
 * 按钮页。
 *
 * 文案与章节顺序照参考站，代码示例全部改写成本库真实的 Vue 写法 ——
 * 图标在这里传的是**图标名**（icons.json 的键），不是组件引用，这是与
 * React 版最需要注意的差别。
 */
const entry = getEntry("button")!;

const FILES = [
  "src/components/button/Button.vue",
  "src/components/button/IconButton.vue",
  "src/components/button/CloseButton.vue",
  "src/components/icon/QiIcon.vue",
  "src/lib/cx.ts",
  "src/styles/tokens.css",
  "src/styles/utilities.css",
];

/** 复制按钮落地的不是一条命令（这一版没有 CLI），而是可以照着做的三步。 */
const INSTALL_COMMAND = [
  "把下列文件按相同路径复制进项目：",
  "src/components/button/Button.vue",
  "src/components/button/IconButton.vue",
  "src/components/button/CloseButton.vue",
  "src/components/icon/QiIcon.vue",
  "src/components/icon/icons.json",
  "src/lib/cx.ts",
  "src/styles/tokens.css",
  "src/styles/utilities.css",
  "",
  "本组件族不引入额外运行时依赖；项目需 Vue 3.5 + Tailwind v4。",
  "",
  "最后在全局样式里引入一次变量：",
  '@import "tailwindcss";',
  '@import "../styles/tokens.css";',
].join("\n");

const CODE_VARIANTS = `<Button>主要操作</Button>                     <!-- 默认 primary -->
<Button variant="secondary">次要操作</Button>  <!-- 白底描边 -->
<Button variant="ghost">幽灵按钮</Button>      <!-- 无底色 -->
<Button variant="danger">危险操作</Button>     <!-- 破坏性动作 -->`;

const CODE_SIZES = `<Button size="medium" leading-icon="QiPlus">中</Button>   <!-- 36px，默认 -->
<Button size="small" leading-icon="QiPlus">小</Button>    <!-- 32px -->
<Button size="xs" leading-icon="QiPlus">Xs</Button>       <!-- 24px -->
<Button trailing-icon="QiArrowRight">继续</Button>
<Button icon-only leading-icon="QiMoreVert" aria-label="更多" />`;

const CODE_ICONS = `<Button leading-icon="QiPlus">新建项目</Button>   <!-- 传图标名 -->
<Button trailing-icon="QiArrowRight">继续</Button>
<IconButton icon="QiPlus" label="添加" />        <!-- 纯图标必须给 label -->`;

const CODE_DISABLED = `<Button disabled>不可用</Button>
<Button variant="secondary" disabled>不可用</Button>
<Button variant="ghost" disabled>不可用</Button>
<Button variant="danger" disabled>不可用</Button>`;

const CODE_FAMILY = `<!-- 方形图标按钮：两档尺寸都保持 10px 圆角 -->
<IconButton icon="QiSearch" label="搜索" />
<IconButton icon="QiFilterFunnel" size="small" label="筛选" />

<!-- 自带 X 图形，每档笔画是真实像素，不是缩放近似 -->
<CloseButton size="md" />
<CloseButton size="sm" />`;
</script>

<template>
  <DocPage slug="button" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_VARIANTS" :install-command="INSTALL_COMMAND">
      <Button>主要操作</Button>
      <Button variant="secondary">次要操作</Button>
      <Button variant="ghost">幽灵按钮</Button>
      <Button variant="danger">危险操作</Button>
    </HeroPreview>

    <InstallBlock :files="FILES" :dependencies="[]" tokens-path="../styles/tokens.css" />

    <DocSection title="变体" description="四种变体由 variant 控制。主要与危险使用实心填充，次要带 1px 描边，幽灵无底色。">
      <Preview>
        <Button>主要操作</Button>
        <Button variant="secondary">次要操作</Button>
        <Button variant="ghost">幽灵按钮</Button>
        <Button variant="danger">危险操作</Button>
      </Preview>
      <CodeBlock :code="CODE_VARIANTS" />
    </DocSection>

    <DocSection
      title="尺寸"
      description="三档尺寸：中号 36px（默认）、小号 32px、xs 24px。仅图标按钮在每档下都是正方形，图标分别为 20 / 18 / 14 px。"
    >
      <Preview>
        <Button size="medium" leading-icon="QiPlus">中</Button>
        <Button size="small" leading-icon="QiPlus">小</Button>
        <Button size="xs" leading-icon="QiPlus">Xs</Button>
        <Button trailing-icon="QiArrowRight">继续</Button>
        <Button icon-only leading-icon="QiMoreVert" aria-label="更多" />
      </Preview>
      <CodeBlock :code="CODE_SIZES" />
    </DocSection>

    <DocSection
      title="图标"
      description="leading-icon / trailing-icon 收到的是图标名（icons.json 的键），不是组件引用。尺寸由组件按 size 注入，不要在外部再给宽高。"
    >
      <Preview>
        <Button leading-icon="QiPlus">新建项目</Button>
        <Button trailing-icon="QiArrowRight">继续</Button>
        <Button icon-only leading-icon="QiPlus" aria-label="添加" />
      </Preview>
      <CodeBlock :code="CODE_ICONS" />
    </DocSection>

    <DocSection
      title="禁用"
      description="原生 disabled 属性会把每种变体切换到静音态。描边类按钮在禁用时保留轮廓、只让文字变浅，以便仍被读作「一个关着的按钮」，而不是一行普通文字。"
    >
      <Preview>
        <Button disabled>不可用</Button>
        <Button variant="secondary" disabled>不可用</Button>
        <Button variant="ghost" disabled>不可用</Button>
        <Button variant="danger" disabled>不可用</Button>
      </Preview>
      <CodeBlock :code="CODE_DISABLED" />
    </DocSection>

    <DocSection
      title="同族组件"
      description="有容器用 Button，只有图标用 IconButton，浮层右上角用 CloseButton。链接型与按钮组仍在迁移中，未随这一版落地。"
    >
      <Preview>
        <IconButton icon="QiSearch" label="搜索" />
        <IconButton icon="QiFilterFunnel" size="small" label="筛选" />
        <CloseButton size="md" />
        <CloseButton size="sm" />
        <CloseButton size="xs" />
      </Preview>
      <CodeBlock :code="CODE_FAMILY" />
    </DocSection>

    <DocSection title="Button" description="继承原生 button 的全部属性与事件，以下只列本组件新增的。">
      <PropsTable
        :rows="[
          { name: 'variant', type: '&quot;primary&quot; | &quot;secondary&quot; | &quot;ghost&quot; | &quot;danger&quot;', default: '&quot;primary&quot;', description: '视觉层级。' },
          { name: 'size', type: '&quot;medium&quot; | &quot;small&quot; | &quot;xs&quot;', default: '&quot;medium&quot;', description: '36 / 32 / 24 px。' },
          { name: 'iconOnly', type: 'boolean', default: 'false', description: '只渲染图标并强制为正方形。必须同时提供 aria-label。' },
          { name: 'leadingIcon', type: 'string', description: '前置图标名（QiPlus），取自 icons.json，不是组件引用。尺寸按 size 注入。' },
          { name: 'trailingIcon', type: 'string', description: '后置图标名。iconOnly 为 true 时不渲染。' },
          { name: 'type', type: '&quot;button&quot; | &quot;submit&quot; | &quot;reset&quot;', default: '&quot;button&quot;', description: '默认 button。' },
          { name: 'disabled', type: 'boolean', default: 'false', description: '原生属性，切换到静音态。' },
          { name: '默认插槽', type: 'slot', description: '按钮文字。iconOnly 为 true 时忽略。' },
        ]"
      />
    </DocSection>

    <DocSection title="族内其余组件" description="各自独立文件，props 差异如下。">
      <PropsTable
        :rows="[
          { name: 'IconButton.icon', type: 'string', required: true, description: '必填图标名；size 仅 medium（36）/ small（32），两者圆角都是 10px。' },
          { name: 'IconButton.label', type: 'string', required: true, description: '无可见文字，必须有可访问名称，落到 aria-label。' },
          { name: 'IconButton.size', type: '&quot;medium&quot; | &quot;small&quot;', default: '&quot;medium&quot;', description: '图标 20 / 16 px。' },
          { name: 'CloseButton.size', type: '&quot;2xs&quot; | &quot;xs&quot; | &quot;sm&quot; | &quot;md&quot;', default: '&quot;xs&quot;', description: '自带 X 图形，每档笔画宽度是真实像素值而非缩放近似。' },
          { name: 'CloseButton.label', type: 'string', default: '&quot;关闭&quot;', description: '落到 aria-label，默认中文「关闭」。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
