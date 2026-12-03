<script setup lang="ts">
import { computed, watchEffect } from "vue";
import icons from "./icons.json";

/**
 * 图标出口。
 *
 * 图形来自 QingIcon 上游（qingicon-react）的 SVG 字符串，已剥掉外层 <svg>
 * 并把线宽统一成 2 —— 与本库 24 网格的其余图标同重量。React 版是通过
 * 组件包装实现的，Vue 侧没有 JSX，直接渲染字符串更省事。
 *
 * 新增图标：在 React 仓库跑一次导出脚本，把新名字补进 icons.json。
 */
const props = withDefaults(
  defineProps<{
    name: string;
    /** Tailwind 尺寸类，默认 size-5（20px，与 Button medium 一致）。 */
    cls?: string;
  }>(),
  { cls: "size-5" },
);

const inner = computed(() => (icons as Record<string, string>)[props.name] ?? "");

/**
 * 名字写错时以前是静默的：v-if 为假，页面上什么都不出现，控制台也不响。
 * 这类错误只有「那里少了个图标」才被人看见，而人往往不知道那里该有图标。
 * 现在渲染一个虚线空框占位（尺寸与真实图标一致，不会挤动布局），
 * 并在开发态把可用名字打到控制台。
 *
 * 不用 `import.meta.env`：它由 vite/client 类型提供，而消费方不一定把那套类型
 * 加进 tsconfig —— 那样这里会报 TS2339，一个纯提示逻辑不该让别人的构建红掉。
 */
const DEV = (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV === true;

if (DEV) {
  watchEffect(() => {
    if (!inner.value) {
      console.warn(
        `[QiIcon] 没有名为 "${props.name}" 的图标，已用空框占位。` +
          `可用名字见 components/icon/icons.json（共 ${Object.keys(icons).length} 个，Qi 前缀）。`,
      );
    }
  });
}
</script>

<template>
  <svg
    v-if="inner"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :class="cls"
    aria-hidden="true"
    v-html="inner"
  />
  <span
    v-else
    :class="[cls, 'inline-block rounded-[4px] border border-dashed border-current align-middle opacity-40']"
    :title="`缺图标：${name}`"
    aria-hidden="true"
  />
</template>
