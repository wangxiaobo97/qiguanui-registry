<script setup lang="ts">
import Tooltip from "@/components/tooltip/Tooltip.vue";
import Button from "@/components/button/Button.vue";
import IconButton from "@/components/button/IconButton.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("tooltip")!;

const INSTALL_COMMAND = "把 src/components/tooltip/Tooltip.vue 与公共文件按路径复制进项目。";

const CODE_PROVIDER = `// App.vue 或布局根上包一次即可，不要每个 Tooltip 各包一层
import { TooltipProvider } from "reka-ui";

<TooltipProvider :delay-duration="0" :skip-delay-duration="300">
  <RouterView />
</TooltipProvider>`;
const CODE_BASE = `<Tooltip content="悬停或聚焦查看提示">
  <Button variant="secondary">悬停我</Button>
</Tooltip>`;

const CODE_ICON = `<!-- 图标按钮没有可见文字，提示必须写清楚它在做什么 -->
<Tooltip content="导出当前筛选结果">
  <IconButton icon="QiCircleDownload" label="导出" />
</Tooltip>`;

const CODE_SIDE = `<Tooltip content="出现在上方" side="top">…</Tooltip>
<Tooltip content="出现在右侧" side="right">…</Tooltip>
<Tooltip content="不带箭头" :show-arrow="false">…</Tooltip>`;

const CODE_SIZE = `<Tooltip content="一句话说明" size="sm">…</Tooltip>
<Tooltip content="稍长一点的说明文字，仍然不超过 30 字" size="md">…</Tooltip>`;
</script>

<template>
  <DocPage slug="tooltip" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <Tooltip content="悬停或聚焦查看提示">
        <Button variant="secondary">悬停我</Button>
      </Tooltip>
    </HeroPreview>

    <InstallBlock slug="tooltip" :deps="['reka-ui']" />

    <DocSection
      title="先在根上包 Provider"
      description="Tooltip 依赖 TooltipProvider 管理延迟与相邻提示的互斥。漏了会在 inject 阶段直接抛错 —— 不是样式问题，是根本渲染不出来。"
    >
      <CodeBlock :code="CODE_PROVIDER" label="App.vue" />
    </DocSection>

    <DocSection
      title="基础用法"
      description="悬停与键盘聚焦都会弹出，Esc 关掉。提示只讲不可见的补充信息，不承载按钮、链接这类交互元素。"
    >
      <Preview>
        <Tooltip content="悬停或聚焦查看提示">
          <Button variant="secondary">悬停我</Button>
        </Tooltip>
        <Tooltip content="这一段是规则的适用范围，不影响命中计算">
          <Button variant="ghost">适用范围</Button>
        </Tooltip>
      </Preview>
      <CodeBlock :code="CODE_BASE" />
    </DocSection>

    <DocSection
      title="图标按钮"
      description="纯图标按钮没有可见文字，提示是唯一说清动作的地方，内容写成动词短语，不要只写「提示」。"
    >
      <Preview>
        <Tooltip content="导出当前筛选结果">
          <IconButton icon="QiCircleDownload" label="导出" />
        </Tooltip>
        <Tooltip content="刷新列表">
          <IconButton icon="QiArrowUpDown" label="刷新" />
        </Tooltip>
        <Tooltip content="删除这条规则（已停用的可以删）">
          <IconButton icon="QiDeleteTrash" label="删除" />
        </Tooltip>
      </Preview>
      <CodeBlock :code="CODE_ICON" />
    </DocSection>

    <DocSection
      title="方位与箭头"
      description="side 决定优先出现的方位，贴近视口边缘时会自动翻转。箭头默认显示，指向上再加一层贴边容器时可以关掉。"
    >
      <Preview>
        <Tooltip content="出现在上方" side="top">
          <Button variant="secondary">上方</Button>
        </Tooltip>
        <Tooltip content="出现在右侧" side="right">
          <Button variant="secondary">右侧</Button>
        </Tooltip>
        <Tooltip content="不带箭头" :show-arrow="false">
          <Button variant="secondary">无箭头</Button>
        </Tooltip>
      </Preview>
      <CodeBlock :code="CODE_SIDE" />
    </DocSection>

    <DocSection
      title="两档尺寸"
      description="sm 用 caption 字号，适合密集的图标行；md 用正文字号，适合稍长的说明。两者都建议不超过 30 字。"
    >
      <Preview>
        <Tooltip content="一句话说明" size="sm">
          <Button variant="secondary">sm</Button>
        </Tooltip>
        <Tooltip content="稍长一点的说明文字，仍然不超过 30 字" size="md">
          <Button variant="secondary">md</Button>
        </Tooltip>
      </Preview>
      <CodeBlock :code="CODE_SIZE" />
    </DocSection>

    <DocSection title="Tooltip" description="触发器由你给，内容是一句话。">
      <PropsTable
        slug="tooltip"
        component="Tooltip"
        :rows="[
          { name: 'content', type: 'string', description: '提示文案，建议一句话、不超过 30 字。' },
          { name: 'size', type: '&quot;sm&quot; | &quot;md&quot;', default: '&quot;sm&quot;', description: '内边距与字号档位。' },
          { name: 'showArrow', type: 'boolean', default: 'true', description: '是否显示指向触发器的小三角。' },
          { name: 'side', type: '&quot;top&quot; | &quot;bottom&quot; | &quot;left&quot; | &quot;right&quot;', default: '&quot;top&quot;', description: '优先方位，贴边自动翻转。' },
          { name: 'disabled', type: 'boolean', default: 'false', description: '关掉提示，常用于触屏或已有关联说明的场景。' },
          { name: 'trigger 插槽', type: 'slot', description: '触发器，一般是一个按钮。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
