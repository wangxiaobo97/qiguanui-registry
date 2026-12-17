<script setup lang="ts">
import Result from "@/components/result/Result.vue";
import Button from "@/components/button/Button.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("result")!;

const CODE = `<Result
  status="success"
  title="批量导入完成"
  description="成功写入 124 条客户记录，2 条格式异常已归档为错误清单。"
>
  <template #extra>
    <Button size="small">查看客户台账</Button>
    <Button variant="secondary" size="small">继续导入</Button>
  </template>
</Result>`;
</script>

<template>
  <DocPage slug="result" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE" install-command="把 src/components/result/Result.vue 复制进项目。">
      <Result
        status="success"
        title="批量导入完成"
        description="成功写入 124 条客户记录，2 条格式异常已归档为错误清单。"
      >
        <template #extra>
          <Button size="small">查看客户台账</Button>
          <Button variant="secondary" size="small">继续导入</Button>
        </template>
      </Result>
    </HeroPreview>

    <InstallBlock slug="result" />

    <DocSection title="四种语义状态" description="通过 status 切换 success / info / warning / error 图标与柔和语义底色。">
      <Preview>
        <div class="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
          <Result status="warning" title="部分数据未通过校验" description="请修正手机号格式后重新提交。" />
          <Result status="error" title="同步任务执行失败" description="目标接口返回 503，可稍后重试。" />
        </div>
      </Preview>
      <CodeBlock :code="CODE" />
    </DocSection>

    <PropsTable slug="result" />
  </DocPage>
</template>
