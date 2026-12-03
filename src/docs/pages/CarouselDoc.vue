<script setup lang="ts">
import Carousel from "@/components/carousel/Carousel.vue";
import CarouselItem from "@/components/carousel/CarouselItem.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("carousel")!;

const INSTALL_COMMAND =
  "把 src/components/carousel/Carousel.vue、CarouselItem.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<Carousel label="行业案例">
  <CarouselItem v-for="item in items" :key="item.title">
    <article class="rounded-2xl border border-border-component-detail-container p-5">
      <p class="text-title-4-semibold text-text-primary">{{ item.title }}</p>
      <p class="mt-1 text-body-2-regular text-text-secondary">{{ item.desc }}</p>
    </article>
  </CarouselItem>
</Carousel>`;

const CODE_PEEK = `<!-- 让下一张露一角：在 CarouselItem 上覆盖宽度 -->
<Carousel label="产品图" align="center">
  <CarouselItem class="w-[80%]">…</CarouselItem>
</Carousel>`;

const SLIDES = [
  { title: "制造业", desc: "三条产线的排产与质量追溯，在同一张工单上闭环。", tone: "bg-background-secondary-default" },
  { title: "零售连锁", desc: "门店补货从申请到入库 6 小时，缺货率下降 12%。", tone: "bg-background-tertiary-default" },
  { title: "物流", desc: "用车需求与运力池自动撮合，空驶里程减少四分之一。", tone: "bg-background-secondary-hover" },
  { title: "金融服务", desc: "贷前尽调材料集中归档，审核周期从 5 天压到 1 天。", tone: "bg-background-tertiary-hover" },
];
</script>

<template>
  <DocPage slug="carousel" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="w-full max-w-[520px]">
        <Carousel label="行业案例">
          <CarouselItem v-for="slide in SLIDES" :key="slide.title">
            <article :class="['h-[160px] rounded-2xl border border-border-component-detail-container p-5', slide.tone]">
              <p class="text-title-4-semibold text-text-primary">{{ slide.title }}</p>
              <p class="mt-2 text-body-2-regular text-text-secondary">{{ slide.desc }}</p>
            </article>
          </CarouselItem>
        </Carousel>
      </div>
    </HeroPreview>

    <InstallBlock slug="carousel" :deps="[]" />

    <DocSection
      title="滑动"
      description="轨道是原生横向滚动加 scroll-snap，触摸、触控板惯性、键盘方向键都能用；箭头和圆点只是给鼠标补的入口，到头那一侧自动禁用。"
    >
      <Preview>
        <div class="w-full max-w-[520px]">
          <Carousel label="行业案例">
            <CarouselItem v-for="slide in SLIDES" :key="slide.title">
              <article :class="['h-[160px] rounded-2xl border border-border-component-detail-container p-5', slide.tone]">
                <p class="text-title-4-semibold text-text-primary">{{ slide.title }}</p>
                <p class="mt-2 text-body-2-regular text-text-secondary">{{ slide.desc }}</p>
              </article>
            </CarouselItem>
          </Carousel>
        </div>
      </Preview>
      <CodeBlock :code="CODE_BASE" />
    </DocSection>

    <DocSection
      title="露一角"
      description="卡宽写在 CarouselItem 上而不是轨道上，所以要让下一张露出来，只覆写这一项的宽度，不用改组件。"
    >
      <Preview>
        <div class="w-full max-w-[520px]">
          <Carousel label="产品图" align="center" :show-dots="false">
            <CarouselItem v-for="slide in SLIDES" :key="slide.title" class="w-[72%]">
              <article :class="['h-[140px] rounded-2xl border border-border-component-detail-container p-5', slide.tone]">
                <p class="text-title-4-semibold text-text-primary">{{ slide.title }}</p>
              </article>
            </CarouselItem>
          </Carousel>
        </div>
      </Preview>
      <CodeBlock :code="CODE_PEEK" />
    </DocSection>

    <DocSection
      title="Carousel"
      description="位置读每张卡的 offsetLeft，不按卡宽算，所以卡宽不等、断点变化、gap 调整都不会算错。"
    >
      <PropsTable
        slug="carousel"
        component="Carousel"
        :rows="[
          { name: 'label', type: 'string', description: '这组卡片是什么，给读屏用。' },
          { name: 'showArrows', type: 'boolean', default: 'true', description: '轨道上方的上一张 / 下一张。' },
          { name: 'showDots', type: 'boolean', default: 'true', description: '下方位置指示。' },
          { name: 'align', type: '&quot;start&quot; | &quot;center&quot;', default: '&quot;start&quot;', description: '卡片停靠的位置。' },
          { name: 'gap', type: 'number', default: '16', description: '卡片间距，px。' },
          { name: 'CarouselItem.class', type: 'string', description: '覆盖宽度即「露一角」布局。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
