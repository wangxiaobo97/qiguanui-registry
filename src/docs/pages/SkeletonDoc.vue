<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from "vue";
import Skeleton from "@/components/skeleton/Skeleton.vue";
import SkeletonText from "@/components/skeleton/SkeletonText.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("skeleton")!;

/** 两秒后切到真实内容，用来看「原地淡入、不跳布局」。 */
const loaded = ref(false);
let timer: ReturnType<typeof setTimeout> | null = null;

onMounted(() => {
  timer = setTimeout(() => (loaded.value = true), 2000);
});
onBeforeUnmount(() => {
  if (timer) clearTimeout(timer);
});

const INSTALL_COMMAND = "把 src/components/skeleton/ 下两个文件与公共文件按路径复制进项目。";

const CODE_BASE = `<Skeleton class="h-4 w-[220px]" />
<Skeleton shape="circle" class="size-10" />
<SkeletonText :lines="3" />`;

const CODE_SHAPE = `<!-- 文本行：高度已经按正文行高给定 -->
<Skeleton shape="text" class="h-3.5 w-[220px]" />

<!-- 区块：尺寸由你给，组件不预设 -->
<Skeleton class="h-32 w-full" />

<!-- 圆形：头像，尺寸与方形一致时视觉重量才齐 -->
<Skeleton shape="circle" class="size-10" />`;

const CODE_LOADED = `<Skeleton :is-loaded="loaded">
  <div class="text-body-regular text-text-primary">这段是真实内容</div>
</Skeleton>

// 在 <script setup> 里：
const loaded = ref(false)
onMounted(() => setTimeout(() => (loaded.value = true), 2000))`;

const CODE_TEXT = `<SkeletonText :lines="4" />
<SkeletonText :lines="2" line-class-name="h-2.5" />`;
</script>

<template>
  <DocPage slug="skeleton" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="flex w-[360px] flex-col gap-3">
        <Skeleton class="h-4 w-[220px]" />
        <SkeletonText :lines="2" />
      </div>
    </HeroPreview>

    <InstallBlock slug="skeleton" :deps="[]" />

    <DocSection
      title="占位形状"
      description="按真实内容的形状量出占位，不要所有地方都用同一个灰条：头像用 circle，文本用 SkeletonText，区块给固定高度。"
    >
      <Preview>
        <div class="flex w-full max-w-[480px] flex-col gap-4">
          <div class="flex items-center gap-3">
            <Skeleton shape="circle" class="size-10" />
            <div class="flex flex-1 flex-col gap-2">
              <Skeleton class="h-3.5 w-[140px]" />
              <Skeleton class="h-3 w-[220px]" />
            </div>
          </div>
          <SkeletonText :lines="3" />
          <Skeleton class="h-24 w-full" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_SHAPE" />
    </DocSection>

    <DocSection
      title="加载完成"
      description="置 is-loaded 后骨架淡出、内容原地淡入。它不改外层尺寸，所以不要用 v-if 整块替换，否则布局会跳。"
    >
      <Preview>
        <div class="w-[360px]">
          <Skeleton :is-loaded="loaded" class="flex flex-col gap-2">
            <span class="text-body-medium text-text-primary">规则命中率</span>
            <span class="text-title-2-medium text-text-primary">92.4%</span>
            <span class="text-[13px] text-text-tertiary">较上周 +1.8%</span>
          </Skeleton>
        </div>
      </Preview>
      <CodeBlock :code="CODE_LOADED" />
    </DocSection>

    <DocSection
      title="多行文本"
      description="SkeletonText 一次生成若干行，最后一行自动短一截，看起来才像一段真的文字。"
    >
      <Preview>
        <div class="w-full max-w-[420px]">
          <SkeletonText :lines="4" />
        </div>
      </Preview>
      <CodeBlock :code="CODE_TEXT" />
    </DocSection>

    <DocSection title="Skeleton" description="单个占位块，尺寸与圆角都由外部类名决定。">
      <PropsTable
        slug="skeleton"
        component="Skeleton"
        :rows="[
          { name: 'shape', type: '&quot;rect&quot; | &quot;text&quot; | &quot;circle&quot;', default: '&quot;rect&quot;', description: '占位块的圆角形态。' },
          { name: 'isLoaded', type: 'boolean', default: 'false', description: '置 true 后淡入默认插槽的真实内容。' },
          { name: 'class', type: 'string', description: '尺寸由它给定（h-16 w-full 这类），组件本身不预设。' },
        ]"
      />
    </DocSection>

    <DocSection title="SkeletonText" description="多行文本占位。">
      <PropsTable
        slug="skeleton"
        component="SkeletonText"
        :rows="[
          { name: 'lines', type: 'number', default: '3', description: '生成几行占位。' },
          { name: 'lineClassName', type: 'string', default: '&quot;h-3.5&quot;', description: '单行高度，跟它替代的文字对齐。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
