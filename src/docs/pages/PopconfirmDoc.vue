<script setup lang="ts">
import Popconfirm from "@/components/popconfirm/Popconfirm.vue";
import { confirm } from "@/components/popconfirm/confirm";
import Button from "@/components/button/Button.vue";
import { toast } from "@/components/toast/store";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("popconfirm")!;

const INSTALL_COMMAND = "把 src/components/popconfirm/ 下的文件按路径复制进项目，并在根组件挂载 <ConfirmDialog />。";

const CODE_POPCONFIRM = `<Popconfirm
  title="确认删除这条风控规则？"
  description="删除后 5 分钟内全网失效，无法撤销。"
  confirm-variant="danger"
  confirm-text="确认删除"
  @confirm="onDelete"
>
  <Button variant="danger" size="small">删除规则</Button>
</Popconfirm>`;

const CODE_IMPERATIVE = `import { confirm } from "@/components/popconfirm/confirm";

async function handleDisable() {
  const ok = await confirm.danger(
    "确认批量停用所选规则？",
    "停用后可在操作审计日志中一键回滚。",
    "确认停用",
  );
  if (ok) toast.success("已停用所选规则");
}`;

async function triggerImperative() {
  const ok = await confirm.danger(
    "确认批量停用所选规则？",
    "停用后可在操作审计日志中一键回滚。",
    "确认停用",
  );
  if (ok) toast.success("已确认执行停用操作");
  else toast.info("已取消操作");
}
</script>

<template>
  <DocPage slug="popconfirm" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_POPCONFIRM" :install-command="INSTALL_COMMAND">
      <div class="flex flex-wrap items-center gap-3">
        <Popconfirm
          title="确认删除这条风控规则？"
          description="删除后 5 分钟内全网失效，无法撤销。"
          confirm-variant="danger"
          confirm-text="确认删除"
          @confirm="toast.success('已删除规则')"
        >
          <Button variant="danger" size="small">气泡确认删除</Button>
        </Popconfirm>

        <Button variant="secondary" size="small" @click="triggerImperative">
          命令式 confirm()
        </Button>
      </div>
    </HeroPreview>

    <InstallBlock slug="popconfirm" :deps="['reka-ui']" />

    <DocSection title="行内气泡确认" description="挂在删除、停用等行内操作按钮旁，无需弹窗打断当前视线。">
      <Preview>
        <Popconfirm
          title="确认重置当前筛选条件？"
          description="将恢复为默认展示列与排序。"
          @confirm="toast.info('已重置筛选')"
        >
          <Button variant="secondary" size="small">重置筛选</Button>
        </Popconfirm>
      </Preview>
      <CodeBlock :code="CODE_POPCONFIRM" />
    </DocSection>

    <DocSection title="命令式 confirm()" description="在应用根部挂一次 ConfirmDialog，业务代码直接 await confirm.danger(...) 即可。">
      <Preview>
        <Button variant="danger" size="small" @click="triggerImperative">批量停用所选规则</Button>
      </Preview>
      <CodeBlock :code="CODE_IMPERATIVE" />
    </DocSection>

    <PropsTable slug="popconfirm" />
  </DocPage>
</template>
