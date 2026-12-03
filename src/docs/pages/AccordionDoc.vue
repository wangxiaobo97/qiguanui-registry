<script setup lang="ts">
import { ref } from "vue";
import Accordion from "@/components/accordion/Accordion.vue";
import AccordionItem from "@/components/accordion/AccordionItem.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("accordion")!;

const open = ref("rule");
const openContained = ref("a");
const openSeparated = ref("a");
const openPlus = ref("");

const INSTALL_COMMAND = "把 src/components/accordion/ 下两个文件按路径复制进项目。";

const CODE_BASE = `<Accordion v-model="open" variant="divided">
  <AccordionItem value="rule" title="风控规则" description="共 12 条，6 条启用">
    规则按命中次数排序，灰度中的规则单独标出。
  </AccordionItem>
  <AccordionItem value="list" title="名单库" description="3 个名单同步中">
    黑名单即时生效，白名单每小时同步一次。
  </AccordionItem>
</Accordion>`;

const CODE_VARIANTS = `<!-- 默认：条目之间一条分隔线 -->
<Accordion variant="divided" />

<!-- 整体一个描边容器，适合嵌在卡片里 -->
<Accordion variant="contained" />

<!-- 每条独立成块，间距更多 -->
<Accordion variant="separated" />`;

const CODE_PLUS = `<!-- 指示器换成加号，适合「添加 / 展开更多」语境的列表 -->
<Accordion v-model="open" variant="separated" indicator="plus">
  <AccordionItem value="a" title="区块一">内容一</AccordionItem>
</Accordion>`;

const CODE_ICON = `<AccordionItem
  value="rule"
  title="风控规则"
  description="共 12 条，6 条启用"
  icon="QiFilterFunnel"
>
  规则按命中次数排序。
</AccordionItem>`;
</script>

<template>
  <DocPage slug="accordion" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="w-full max-w-[520px]">
        <Accordion v-model="open" variant="divided">
          <AccordionItem value="rule" title="风控规则" description="共 12 条，6 条启用">
            规则按命中次数排序，灰度中的规则单独标出。
          </AccordionItem>
          <AccordionItem value="list" title="名单库" description="3 个名单同步中">
            黑名单即时生效，白名单每小时同步一次。
          </AccordionItem>
        </Accordion>
      </div>
    </HeroPreview>

    <InstallBlock slug="accordion" :deps="['reka-ui']" />

    <DocSection
      title="分隔样式"
      description="三种容器形态由 variant 控制：条目间一条线、整体一个描边容器、每条独立成块并留出间距。"
    >
      <Preview>
        <div class="w-full max-w-[420px]">
          <Accordion v-model="openContained" variant="contained">
            <AccordionItem value="a" title="区块一">内容一</AccordionItem>
            <AccordionItem value="b" title="区块二">内容二</AccordionItem>
          </Accordion>
        </div>
        <div class="w-full max-w-[420px]">
          <Accordion v-model="openSeparated" variant="separated">
            <AccordionItem value="a" title="区块一">内容一</AccordionItem>
            <AccordionItem value="b" title="区块二">内容二</AccordionItem>
          </Accordion>
        </div>
      </Preview>
      <CodeBlock :code="CODE_VARIANTS" />
    </DocSection>

    <DocSection
      title="手风琴"
      description="同时只展开一个：展开新的会自动收起旧的。允许把已展开的那一项再点回去收起。"
    >
      <Preview>
        <div class="w-full max-w-[520px]">
          <Accordion v-model="open" variant="divided">
            <AccordionItem value="rule" title="风控规则" description="共 12 条，6 条启用">
              规则按命中次数排序，灰度中的规则单独标出。
            </AccordionItem>
            <AccordionItem value="list" title="名单库" description="3 个名单同步中">
              黑名单即时生效，白名单每小时同步一次。
            </AccordionItem>
          </Accordion>
        </div>
      </Preview>
      <CodeBlock :code="CODE_BASE" />
    </DocSection>

    <DocSection
      title="指示器"
      description="indicator 换成 plus 后，右侧是加号而不是箭头，适合「添加、展开更多」这类列表。"
    >
      <Preview>
        <div class="w-full max-w-[420px]">
          <Accordion v-model="openPlus" variant="separated" indicator="plus">
            <AccordionItem value="a" title="区块一">内容一</AccordionItem>
            <AccordionItem value="b" title="区块二">内容二</AccordionItem>
          </Accordion>
        </div>
      </Preview>
      <CodeBlock :code="CODE_PLUS" />
    </DocSection>

    <DocSection
      title="图标与说明"
      description="标题前的图标取图标名；description 是标题下方的补充说明，收起时仍然可见，用来先交代这一段里有什么。"
    >
      <Preview>
        <div class="w-full max-w-[520px]">
          <Accordion variant="divided" model-value="rule">
            <AccordionItem
              value="rule"
              title="风控规则"
              description="共 12 条，6 条启用"
              icon="QiFilterFunnel"
            >
              规则按命中次数排序。
            </AccordionItem>
          </Accordion>
        </div>
      </Preview>
      <CodeBlock :code="CODE_ICON" />
    </DocSection>

    <DocSection title="Accordion" description="一组里同时只有一个能展开，受控值是那一个的 value。">
      <PropsTable
        slug="accordion"
        component="Accordion"
        :rows="[
          { name: 'modelValue', type: 'string', description: '当前展开项的 value；空串表示全部收起。配 v-model 使用。' },
          { name: 'variant', type: '&quot;divided&quot; | &quot;contained&quot; | &quot;separated&quot;', default: '&quot;divided&quot;', description: '容器形态。' },
          { name: 'indicator', type: '&quot;chevron&quot; | &quot;plus&quot;', default: '&quot;chevron&quot;', description: '右侧指示器。' },
          { name: 'collapsible', type: 'boolean', default: 'true', description: '是否允许把展开项再收起。' },
          { name: '默认插槽', type: 'slot', description: '放 AccordionItem。' },
        ]"
      />
    </DocSection>

    <DocSection title="AccordionItem" description="每一条的标题区与内容区。">
      <PropsTable
        slug="accordion"
        component="AccordionItem"
        :rows="[
          { name: 'value', type: 'string', required: true, description: '组内唯一标识，展开状态靠它判断。' },
          { name: 'title', type: 'string', required: true, description: '标题文字。' },
          { name: 'description', type: 'string', description: '标题下方的补充说明，收起时仍可见。' },
          { name: 'icon', type: 'string', description: '标题前的图标名，取自 icons.json。' },
          { name: 'headingLevel', type: '2 | 3 | 4 | 5 | 6', default: '3', description: '标题的标题层级，影响读屏的大纲。' },
          { name: 'disabled', type: 'boolean', default: 'false', description: '禁用后不可展开。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
