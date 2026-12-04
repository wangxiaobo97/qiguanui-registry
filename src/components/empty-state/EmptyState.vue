<script setup lang="ts">
import QiIcon from "@/components/icon/QiIcon.vue";

/**
 * 空状态：没有数据时，说清楚「为什么空」和「下一步能做什么」。
 *
 * 不画插画。后台系统的空态多半出现在筛选之后，一张大图只会把重试按钮推走；
 * 图标 + 一句原因 + 一个动作，是这类页面里唯一能被读完的组合。
 *
 * 缺省标题写「还没有内容」而不是「暂无数据」—— 后者在筛选场景里是错的
 * （数据是有的，只是没命中），页面应该自己传更准的标题。
 */
withDefaults(
  defineProps<{
    /** 图标名，见 components/icon/icons.json。 */
    icon?: string;
    title: string;
    /** 一句话说明：是没建过，还是筛选没命中。 */
    description?: string;
    /** 紧凑版：放在卡片或列表内部时用，上下留白减半。 */
    compact?: boolean;
  }>(),
  { icon: "QiArchive", compact: false },
);
</script>

<template>
  <div
    :class="[
      'flex flex-col items-center justify-center gap-2 text-center',
      compact ? 'px-4 py-8' : 'px-4 py-14',
    ]"
  >
    <span class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-background-inner-default">
      <QiIcon :name="icon" cls="size-5 text-foreground-icon-secondary" />
    </span>

    <p class="text-body-medium text-text-primary">{{ title }}</p>
    <p v-if="description" class="max-w-[360px] text-caption-1-regular leading-5 text-text-tertiary">
      {{ description }}
    </p>

    <div v-if="$slots.default" class="mt-2 flex flex-wrap items-center justify-center gap-2">
      <slot />
    </div>
  </div>
</template>
