<script setup lang="ts">
import { ref } from "vue";
import Popover from "@/components/popover/Popover.vue";
import Button from "@/components/button/Button.vue";
import Input from "@/components/input/Input.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("popover")!;

const open = ref(false);
const controlled = ref(false);
const customer = ref("");

const INSTALL_COMMAND = "把 src/components/popover/Popover.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<Popover title="分享看板" description="拿到链接的人只能查看，不能改。">
  <template #trigger>
    <Button variant="secondary">分享</Button>
  </template>

  <Input placeholder="分享链接" readonly />

  <template #footer>
    <Button size="small" @click="open = false">复制链接</Button>
  </template>
</Popover>`;

const CODE_CONTROLLED = `<!-- 受控：点确定才关，点外部不关 -->
<Popover v-model:open="open" title="筛选条件" description="改动即时生效">
  <template #trigger>
    <Button variant="secondary">筛选</Button>
  </template>

  <Input v-model="customer" label="客户名称" />

  <template #footer>
    <Button size="small" variant="secondary" @click="open = false">取消</Button>
    <Button size="small" @click="open = false">确定</Button>
  </template>
</Popover>`;

const CODE_ARROW = `<Popover :show-arrow="false" side="bottom" align="end" width="w-[280px]" title="标题">
  <template #trigger><IconButton icon="QiMoreVert" label="更多" /></template>
  浮层内容
</Popover>`;
</script>

<template>
  <DocPage slug="popover" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <Popover title="分享看板" description="拿到链接的人只能查看，不能改。">
        <template #trigger>
          <Button variant="secondary">分享</Button>
        </template>
        <Input placeholder="分享链接" readonly />
        <template #footer>
          <Button size="small" @click="open = false">复制链接</Button>
        </template>
      </Popover>
    </HeroPreview>

    <InstallBlock slug="popover" :deps="['reka-ui']" />

    <DocSection
      title="锚定浮层"
      description="位置自动计算，靠近视口边缘会翻转；箭头跟着方位走。宽度默认 320px，需要时用 width 改。"
    >
      <Preview>
        <Popover title="分享看板" description="拿到链接的人只能查看，不能改。">
          <template #trigger>
            <Button variant="secondary">分享</Button>
          </template>
          <Input placeholder="分享链接" readonly />
          <template #footer>
            <Button size="small">复制链接</Button>
          </template>
        </Popover>
      </Preview>
      <CodeBlock :code="CODE_BASE" />
    </DocSection>

    <DocSection
      title="受控打开"
      description="默认点外部就关。需要「点确定才关」时改成受控：自己在按钮回调里把 open 置 false。"
    >
      <Preview>
        <Popover
          v-model:open="controlled"
          title="筛选条件"
          description="改动即时生效"
          :close-on-outside="false"
        >
          <template #trigger>
            <Button variant="secondary">筛选</Button>
          </template>
          <Input v-model="customer" label="客户名称" />
          <template #footer>
            <Button size="small" variant="secondary" @click="controlled = false">取消</Button>
            <Button size="small" @click="controlled = false">确定</Button>
          </template>
        </Popover>
      </Preview>
      <CodeBlock :code="CODE_CONTROLLED" />
    </DocSection>

    <DocSection
      title="方位与箭头"
      description="side 换方位、align 调对齐；内容已经自带边界（比如一个完整的表单）时，把箭头关掉更干净。"
    >
      <Preview>
        <Popover :show-arrow="false" side="bottom" align="start" width="w-[280px]" title="批量操作">
          <template #trigger>
            <Button variant="secondary">更多</Button>
          </template>
          <p class="px-1 pb-1 text-body-regular text-text-secondary">
            选中 3 条规则后可以批量停用或导出。
          </p>
        </Popover>
      </Preview>
      <CodeBlock :code="CODE_ARROW" />
    </DocSection>

    <DocSection title="Popover" description="触发器与浮层一起给，浮层内容走默认插槽。">
      <PropsTable
        slug="popover"
        component="Popover"
        :rows="[
          { name: 'open', type: 'boolean', description: '受控开关，配 v-model:open；不传则内部自管。' },
          { name: 'title', type: 'string', description: '浮层标题。' },
          { name: 'description', type: 'string', description: '标题下方的一句说明。' },
          { name: 'width', type: 'string', default: '&quot;w-80&quot;', description: '表面宽度类。' },
          { name: 'showArrow', type: 'boolean', default: 'false', description: '是否显示指向触发器的小箭头。' },
          { name: 'side', type: '&quot;top&quot; | &quot;bottom&quot; | &quot;left&quot; | &quot;right&quot;', default: '&quot;bottom&quot;', description: '优先方位，贴边时自动翻转。' },
          { name: 'align', type: '&quot;start&quot; | &quot;center&quot; | &quot;end&quot;', default: '&quot;center&quot;', description: '与触发器的对齐方式。' },
          { name: 'closeOnOutside', type: 'boolean', default: 'true', description: '点外部是否关闭；表单类浮层传 false，改由内部按钮决定。' },
          { name: 'trigger 插槽', type: 'slot', description: '触发器。' },
          { name: 'footer 插槽', type: 'slot', description: '操作条，靠右对齐。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
