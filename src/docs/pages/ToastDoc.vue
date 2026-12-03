<script setup lang="ts">
import Button from "@/components/button/Button.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { toast } from "@/components/toast/store";
import { getEntry } from "../data";

const entry = getEntry("toast")!;

const INSTALL_COMMAND = "把 src/components/toast/ 整个目录与公共文件按路径复制进项目，并在应用根部挂一次 Toaster。";

/** 「先占位、后台跑完再落定」的演示：模板里不能直接碰 window，收到 script 里。 */
function runExport() {
  const id = toast("正在导出报表…", { duration: Infinity, description: "完成后会在这里提示。" });
  window.setTimeout(() => {
    toast.update(id, {
      title: "导出完成",
      status: "success",
      description: "已生成 12 条记录。",
      duration: 4000,
    });
  }, 1600);
}

const CODE_BASE = `<!-- 应用根部挂一次 -->
<Toaster position="bottom-end" />

<!-- 任何地方都能调用 -->
toast.success("已保存");
toast.error("上传失败", { description: "文件超过 20MB，请压缩后重试。" });
toast.info("已复制到剪贴板");`;

const CODE_DURATION = `// 默认 5 秒后自动关
toast("已提交审核");

// 不自动关：等任务结果回来再更新同一条
const id = toast("正在导出报表…", { duration: Infinity });
toast.update(id, { title: "导出完成", status: "success", duration: 4000 });

// 主动关掉一条（不传 id 就全关）
toast.dismiss(id);`;

const CODE_ACTIONS = `toast("有新版本可用", {
  actions: [
    { label: "稍后" },
    { label: "立即刷新", variant: "primary" },
  ],
});

// 悬浮读的时候不该被抢走，所以鼠标或焦点进入整摞时全部倒计时暂停
toast.error("同步失败", { description: "下次重试在 30 秒后。", dismissible: false });`;
</script>

<template>
  <DocPage slug="toast" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="flex flex-wrap items-center gap-2">
        <Button size="small" variant="secondary" @click="toast.success('已保存')">成功</Button>
        <Button
          size="small"
          variant="secondary"
          @click="toast.error('上传失败', { description: '文件超过 20MB，请压缩后重试。' })"
        >
          错误
        </Button>
        <Button size="small" variant="secondary" @click="toast.info('已复制到剪贴板')">信息</Button>
      </div>
    </HeroPreview>

    <InstallBlock slug="toast" :deps="[]" />

    <DocSection
      title="三种状态"
      description="状态只改变左侧的图标与圆底颜色，卡片本身不变 —— 这是刻意的：一条提示长什么样，不应该取决于是不是坏消息。"
    >
      <Preview>
        <div class="flex flex-wrap items-center gap-2">
          <Button size="small" variant="secondary" @click="toast.success('已保存')">成功</Button>
          <Button
            size="small"
            variant="secondary"
            @click="toast.error('上传失败', { description: '文件超过 20MB，请压缩后重试。' })"
          >
            错误
          </Button>
          <Button size="small" variant="secondary" @click="toast.info('已复制到剪贴板')">信息</Button>
        </div>
      </Preview>
      <CodeBlock :code="CODE_DURATION" />
    </DocSection>

    <DocSection
      title="更新同一条"
      description="duration 传 Infinity 就一直在；拿到返回的 id 后可以原地改成结果。适合「先占位、后台跑完再落定」的流程 —— 用户看到的是同一条提示变了内容，而不是消失又冒出一条新的。"
    >
      <Preview>
        <Button
          size="small"
          variant="secondary"
          @click="runExport"
        >
          导出报表
        </Button>
      </Preview>
      <CodeBlock :code="CODE_DURATION" />
    </DocSection>

    <DocSection
      title="带操作与暂停"
      description="点任一动作都会关掉这条。鼠标或键盘焦点进入这一摞时，全部倒计时暂停 —— 正在读、或正伸手点按钮的人，不该被抢走提示。"
    >
      <Preview>
        <Button
          size="small"
          variant="secondary"
          @click="
            toast('有新版本可用', {
              actions: [{ label: '稍后' }, { label: '立即刷新', variant: 'primary' }],
            })
          "
        >
          带两个动作
        </Button>
      </Preview>
      <CodeBlock :code="CODE_ACTIONS" />
    </DocSection>

    <DocSection title="Toaster" description="一个应用只需要一个，多挂的会自动让位。">
      <PropsTable
        slug="toast"
        component="Toaster"
        :rows="[
          { name: 'position', type: 'Position', default: '&quot;bottom-end&quot;', description: '四个角、两条边中点，或 start/end 的书写方向版。' },
          { name: 'limit', type: 'number', default: '3', description: '同时最多显示几条，超出的最旧那条让位。' },
          { name: 'duration', type: 'number', default: '5000', description: '默认倒计时毫秒数。' },
          { name: 'label', type: 'string', default: '&quot;通知&quot;', description: '区域的无障碍名。' },
        ]"
      />
    </DocSection>

    <DocSection title="toast()" description="函数式调用，返回 id 供 update / dismiss 使用。">
      <PropsTable
        :rows="[
          { name: 'title', type: 'string', description: '一句话结论。' },
          { name: 'description', type: 'string', description: '第二行补充。' },
          { name: 'status', type: '&quot;neutral&quot; | &quot;information&quot; | &quot;success&quot; | &quot;error&quot;', default: '&quot;neutral&quot;', description: '决定图标与圆底色。' },
          { name: 'duration', type: 'number', default: '5000', description: '毫秒；Infinity 表示不自动关。' },
          { name: 'actions', type: 'ToastAction[]', description: '下方小按钮，点任一个都会关掉这条。' },
          { name: 'dismissible', type: 'boolean', default: 'true', description: '是否显示右上角关闭按钮。' },
          { name: 'onDismiss', type: '() => void', description: '离场动画播完后调用。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
