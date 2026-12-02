<script setup lang="ts">
import GuidePage from "../GuidePage.vue";
import DocSection from "../DocSection.vue";
import { TYPE_FAMILIES, TYPE_STEP_TOTAL, toPx } from "../foundations";

/**
 * 字体排版页。
 *
 * 示例文字用内联样式渲染，样式值全部来自 tokens.css 解析出来的四件套 ——
 * 类名是动态拼的，Tailwind 扫不到，写 `class="text-body-medium"` 反而需要把
 * 52 个类名一个个列出来。这样既不用维护那份清单，也不会出现「类名对、数值错」。
 *
 * 类名本身仍然显示在右侧，读者复制的是类名，不是这串 inline style。
 */
const families = TYPE_FAMILIES;
const totalSteps = TYPE_STEP_TOTAL;
/**
 * 示例文字按字号长度给：64px 的档位上 7 个汉字必然被截断，读起来像排版坏了。
 * 大字号只留「风控台账」，小字号才用完整句子 —— 每行都要看得完整。
 */
const SAMPLES = ["风控台账 Aa 123", "客户续约风险 Aa 123", "审批流 Aa 123", "数据字典 Aa 123"];

const sampleOf = (index: number, size: string) => {
  const rem = Number.parseFloat(size);
  if (Number.isNaN(rem) || rem >= 2.5) return "风控台账";
  if (rem >= 1.5) return "风控台账 Aa";
  return SAMPLES[index % SAMPLES.length];
};

const styleOf = (step: { size: string; lineHeight: string; weight: string; letterSpacing: string }) => ({
  fontSize: step.size,
  lineHeight: step.lineHeight,
  fontWeight: step.weight,
  letterSpacing: step.letterSpacing,
});
</script>

<template>
  <GuidePage
    crumb="基础规范"
    title="字体排版"
    :description="`${families.length} 个字号族、${totalSteps} 个档位。每个档位一次性带上字号、行高、字重与字距，调用方只写一个类名。`"
  >
    <DocSection title="怎么用">
      <p class="text-headline-medium text-pretty text-text-secondary">
        写
        <code class="rounded bg-background-secondary-default px-1 py-0.5 font-mono text-[13px] text-text-primary">text-body-medium</code>
        就同时拿到 14px / 20px / 500 三件事，不要再单独写
        <code class="rounded bg-background-secondary-default px-1 py-0.5 font-mono text-[13px] text-text-primary">text-sm font-medium</code>
        —— 后者会与行高脱钩，两处字号看起来一样大、行距却不同。
      </p>

      <div class="flex flex-col gap-1 rounded-2xl border border-border-button-default px-4 py-3">
        <p class="text-body-medium text-text-primary">
          命名规则：text-&lt;族&gt;-&lt;字重&gt;，族在前、字重在后，字重只有 regular / medium / semibold / bold 四档。
        </p>
        <p class="text-body-2-regular text-text-tertiary">
          字体族统一 Inter（可变字重），中文回落到系统黑体。标题与正文共用同一族，靠字号与字重拉层级。
        </p>
      </div>
    </DocSection>

    <DocSection
      v-for="(family, familyIndex) in families"
      :key="family.key"
      :title="family.title"
      :description="`${family.key} · ${family.steps.length} 个档位`"
    >
      <div class="flex flex-col">
        <div
          v-for="(step, stepIndex) in family.steps"
          :key="step.className"
          class="flex items-center justify-between gap-6 border-b border-separator-border py-3"
        >
          <p
            class="min-w-0 truncate text-text-primary"
            :style="styleOf(step)"
          >
            {{ sampleOf(familyIndex + stepIndex, step.size) }}
          </p>
          <span class="shrink-0 text-[11px] leading-4 whitespace-nowrap text-text-tertiary">
            {{ step.className }} · {{ toPx(step.size) }} / {{ toPx(step.lineHeight) }} / {{ step.weight }}
          </span>
        </div>
      </div>
    </DocSection>
  </GuidePage>
</template>
