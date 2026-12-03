<script setup lang="ts">
import { ref } from "vue";
import InputOtp from "@/components/input-otp/InputOtp.vue";
import DocPage from "../DocPage.vue";
import DocSection from "../DocSection.vue";
import Preview from "../Preview.vue";
import HeroPreview from "../HeroPreview.vue";
import CodeBlock from "../CodeBlock.vue";
import PropsTable from "../PropsTable.vue";
import InstallBlock from "../InstallBlock.vue";
import { getEntry } from "../data";

const entry = getEntry("input-otp")!;

const code = ref("");
const grouped = ref("");
const lastComplete = ref("");

const INSTALL_COMMAND = "把 src/components/input-otp/InputOtp.vue 与公共文件按路径复制进项目。";

const CODE_BASE = `<InputOtp v-model="code" :length="6" @complete="onComplete" />`;

const CODE_GROUP = `<!-- groupEvery=3 每三位插一个空隙 -->
<InputOtp v-model="code" :length="6" :group-every="3" />`;

const CODE_STATE = `<InputOtp v-model="code" :invalid="true" />
<InputOtp v-model="code" disabled />`;

const CODE_COMPLETE = `<InputOtp v-model="code" :length="4" @complete="send" />`;
</script>

<template>
  <DocPage slug="input-otp" :title="entry.title" :description="entry.description">
    <HeroPreview :code="CODE_BASE" :install-command="INSTALL_COMMAND">
      <div class="flex flex-col items-center gap-3">
        <InputOtp v-model="code" :length="6" />
        <p class="text-caption-1-medium text-text-tertiary">
          {{ code ? `已输入 ${code.length} 位` : "输入任意数字试试" }}
        </p>
      </div>
    </HeroPreview>

    <InstallBlock slug="input-otp" :deps="[]" />

    <DocSection
      title="分组"
      description="六位常按 3 + 3 分两段，八位按 4 + 4。分组只是视觉间隔，值仍然是一个字符串。"
    >
      <Preview>
        <InputOtp v-model="grouped" :length="6" :group-every="3" />
      </Preview>
      <CodeBlock :code="CODE_GROUP" />
    </DocSection>

    <DocSection
      title="填完即回调"
      description="最后一位落下的瞬间触发 complete，可以直接在那里发请求，不必再监听长度。"
    >
      <Preview>
        <div class="flex flex-col items-center gap-3">
          <InputOtp v-model="grouped" :length="4" @complete="lastComplete = $event" />
          <p class="text-caption-1-medium text-text-tertiary">
            {{ lastComplete ? `收到完整验证码：${lastComplete}` : "填满四位触发 complete" }}
          </p>
        </div>
      </Preview>
      <CodeBlock :code="CODE_COMPLETE" />
    </DocSection>

    <DocSection
      title="禁用与错误"
      description="错误态每格都带红边与红底 —— 读屏软件看的是每一格，不是外层容器。"
    >
      <Preview>
        <div class="flex flex-col gap-4">
          <InputOtp :model-value="'2048'" :length="4" :invalid="true" />
          <InputOtp :model-value="'204815'" disabled />
        </div>
      </Preview>
      <CodeBlock :code="CODE_STATE" />
    </DocSection>

    <DocSection
      title="InputOtp"
      description="对外是一个字符串；粘贴与系统自动填充都会从当前格起铺开，不会只收到一位。"
    >
      <PropsTable
        slug="input-otp"
        component="InputOtp"
        :rows="[
          { name: 'modelValue', type: 'string', default: '&quot;&quot;', description: '整串验证码，非数字会被过滤。' },
          { name: 'length', type: 'number', default: '6', description: '格子数量。' },
          { name: 'groupEvery', type: 'number', description: '每多少位插一个空隙，如 3 得到 000 000。' },
          { name: 'disabled', type: 'boolean', default: 'false', description: '禁用态。' },
          { name: 'invalid', type: 'boolean', default: 'false', description: '错误态。' },
          { name: 'complete 事件', type: 'event', description: '填满最后一位时触发，参数是整串值。' },
          { name: 'ariaLabel', type: 'string', default: '&quot;验证码&quot;', description: '整组的可访问名。' },
        ]"
      />
    </DocSection>
  </DocPage>
</template>
