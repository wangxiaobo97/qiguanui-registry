<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import QiIcon from "@/components/icon/QiIcon.vue";
import { cx } from "@/lib/cx";

/**
 * FileUpload —— 拖拽或点选上传，带格式/体积校验、四边进度描边与成功态。
 *
 * 上传本身是模拟的（0→100 走计时器），组件不绑任何后端；接真实上传时监听
 * uploadComplete 再调自己的接口。
 */
const props = withDefaults(
  defineProps<{
    /** 允许的扩展名，不带点。 */
    allowedExtensions?: readonly string[];
    /** 单个文件上限，字节。 */
    maxBytes?: number;
  }>(),
  {
    allowedExtensions: () => ["pdf", "jpg", "jpeg", "png", "xlsx"],
    maxBytes: 8 * 1024 * 1024,
  },
);

const emit = defineEmits<{ uploadComplete: [File] }>();

function formatFileSize(bytes: number) {
  if (bytes >= 1024 * 1024) {
    const mb = bytes / (1024 * 1024);
    return `${mb >= 10 ? Math.round(mb) : Math.round(mb * 10) / 10} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

const extensionFor = (name: string) => name.split(".").pop()?.toLowerCase() ?? "";

const fileIcon = (file: File) => {
  const ext = extensionFor(file.name);
  return ext === "xlsx" ? "QiFileExcel" : ["jpg", "jpeg", "png"].includes(ext) ? "QiImages" : "QiFileText";
};

/* ——— 状态机：idle → uploading → complete → idle */

const phase = ref<"idle" | "uploading" | "complete">("idle");
const progress = ref(0);
const file = ref<File | null>(null);
const rejection = ref<string | null>(null);
const dragOver = ref(false);
const busy = computed(() => phase.value !== "idle");

const inputEl = ref<HTMLInputElement | null>(null);
const boxEl = ref<HTMLElement | null>(null);
const box = ref({ width: 533, height: 164 });

const timers: number[] = [];
const later = (fn: () => void, ms: number) => {
  timers.push(window.setTimeout(fn, ms));
};

onBeforeUnmount(() => timers.forEach((t) => window.clearTimeout(t)));

let observer: ResizeObserver | undefined;
watch(boxEl, (el) => {
  if (!el) return;
  observer = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (width > 0) box.value = { width, height };
  });
  observer.observe(el);
});
onBeforeUnmount(() => observer?.disconnect());

function startUpload(next: File) {
  const ext = extensionFor(next.name);
  if (!props.allowedExtensions.map((v) => v.toLowerCase()).includes(ext)) {
    rejection.value = `只支持 ${allowedExtensionsLabel.value} 格式`;
    later(() => (rejection.value = null), 2600);
    return;
  }
  if (next.size > props.maxBytes) {
    rejection.value = `文件超过 ${formatFileSize(props.maxBytes)}`;
    later(() => (rejection.value = null), 2600);
    return;
  }

  file.value = next;
  progress.value = 0;
  phase.value = "uploading";

  let value = 0;
  const tick = () => {
    value = Math.min(100, value + 2 + Math.random() * 5);
    progress.value = Math.round(value);
    if (value < 100) {
      later(tick, 90);
      return;
    }
    phase.value = "complete";
    later(() => {
      emit("uploadComplete", next);
      phase.value = "idle";
      file.value = null;
    }, 1600);
  };
  later(tick, 250);
}

function onPick(event: Event) {
  const el = event.target as HTMLInputElement;
  const picked = el.files?.[0];
  el.value = "";
  if (picked) startUpload(picked);
}

function onDrop(event: DragEvent) {
  dragOver.value = false;
  const dropped = event.dataTransfer?.files?.[0];
  if (dropped && !busy.value) startUpload(dropped);
}

function openPicker() {
  if (!busy.value) inputEl.value?.click();
}

/* ——— 分段入场：离场先停在原位淡出 200ms，再回到 hidden，避免元素瞬移 */

type Stagger = "shown" | "hiding" | "hidden";

const hideIdle = ref(false);
const hideBusy = ref(false);
const hideUploading = ref(false);
const hideComplete = ref(false);
const flash = (target: typeof hideIdle) => {
  target.value = true;
  later(() => (target.value = false), 200);
};

watch(busy, (b) => flash(b ? hideIdle : hideBusy));
watch(phase, (p, prev) => {
  if (prev === "uploading") flash(hideUploading);
  if (prev === "complete") flash(hideComplete);
});

const idleReveal = computed<Stagger>(() => (busy.value ? (hideIdle.value ? "hiding" : "hidden") : "shown"));
const busyReveal = computed<Stagger>(() => (busy.value ? "shown" : hideBusy.value ? "hiding" : "hidden"));
const uploadingLine = computed<Stagger>(() =>
  phase.value === "uploading" ? "shown" : hideUploading.value ? "hiding" : "hidden",
);
const completeLine = computed<Stagger>(() => (phase.value === "complete" ? "shown" : hideComplete.value ? "hiding" : "hidden"));

const staggerClass = (s: Stagger) => cx("t-stagger", s === "shown" && "is-shown", s === "hiding" && "is-hiding");
const lineClass = (s: Stagger) =>
  cx(
    s === "shown" && "translate-y-0 opacity-100 blur-0",
    s === "hiding" && "translate-y-0 opacity-0 blur-0 [transition:opacity_200ms_ease]",
    s === "hidden" && "translate-y-3 opacity-0 blur-[3px] transition-none",
  );

/* ——— 进度描边：从顶边中点起顺时针一圈，按 pathLength=100 做 dash */

const ringPath = computed(() => {
  const { width, height } = box.value;
  const inset = 1;
  const radius = 15;
  const x0 = inset;
  const y0 = inset;
  const x1 = width - inset;
  const y1 = height - inset;
  const arc = (ex: number, ey: number) => `A ${radius} ${radius} 0 0 1 ${ex} ${ey}`;
  return [
    `M ${width / 2} ${y0}`,
    `H ${x1 - radius}`,
    arc(x1, y0 + radius),
    `V ${y1 - radius}`,
    arc(x1 - radius, y1),
    `H ${x0 + radius}`,
    arc(x0, y1 - radius),
    `V ${y0 + radius}`,
    arc(x0 + radius, y0),
    "Z",
  ].join(" ");
});

const dash = computed(() => `${progress.value >= 100 ? 102 : progress.value} 200`);

const allowedExtensionsLabel = computed(() =>
  props.allowedExtensions
    .filter((e) => e.toLowerCase() !== "jpeg")
    .map((e) => e.toUpperCase())
    .join("、"),
);
</script>

<template>
  <div
    ref="boxEl"
    data-slot="file-upload"
    role="button"
    :tabindex="busy ? -1 : 0"
    aria-label="上传文件"
    :class="
      cx(
        'group relative h-[164px] w-full shrink-0 rounded-2xl outline-none',
        'transition-colors duration-300 ease-out',
        busy ? 'bg-background-primary-default' : 'cursor-pointer bg-background-secondary-default',
        'focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:ring-offset-2',
      )
    "
    @click="openPicker"
    @keydown="
      (e) => {
        if (!busy && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          openPicker();
        }
      }
    "
    @dragover="
      (e) => {
        e.preventDefault();
        if (!busy) dragOver = true;
      }
    "
    @dragleave="dragOver = false"
    @drop="
      (e) => {
        e.preventDefault();
        onDrop(e);
      }
    "
  >
    <input
      ref="inputEl"
      type="file"
      :accept="allowedExtensions.map((e) => `.${e}`).join(',')"
      class="sr-only"
      tabindex="-1"
      @change="onPick"
    />

    <!-- 虚线框：拖拽与 hover 时描边变强调色，上传开始后淡出 -->
    <div
      aria-hidden="true"
      :class="
        cx(
          'pointer-events-none absolute inset-0 rounded-2xl border-2 border-dashed',
          dragOver ? 'border-border-button-active' : 'border-border-checkbox-default group-hover:border-border-button-active',
          'transition-[opacity,border-color] duration-300 ease-out',
          busy ? 'opacity-0' : 'opacity-100',
        )
      "
    />

    <svg
      aria-hidden="true"
      :viewBox="`0 0 ${box.width} ${box.height}`"
      preserveAspectRatio="none"
      :class="
        cx(
          'pointer-events-none absolute inset-0 size-full transition-opacity duration-300 ease-out',
          busy ? 'opacity-100' : 'opacity-0',
        )
      "
    >
      <rect
        x="1"
        y="1"
        :width="box.width - 2"
        :height="box.height - 2"
        rx="15"
        fill="none"
        stroke="var(--color-border-button-default)"
        stroke-width="2"
      />
      <path
        :d="ringPath"
        fill="none"
        stroke="var(--color-accent-400)"
        stroke-width="2"
        stroke-linecap="round"
        :pathLength="100"
        :stroke-dasharray="busy ? dash : '0 200'"
        class="transition-[stroke-dasharray] duration-200 ease-linear"
      />
    </svg>

    <!-- 百分比浮标：贴在顶边中点，随上传进度上浮出现 -->
    <div
      aria-hidden="true"
      :class="
        cx(
          'absolute -top-[9.5px] left-1/2 -translate-x-1/2 rounded-md bg-accent-400 px-1.5 py-0.5',
          'text-caption-1-medium whitespace-nowrap text-white tabular-nums',
          '[transition:opacity_160ms_ease-out,filter_160ms_ease-out,translate_300ms_ease-out]',
          busy ? 'translate-y-0 opacity-100 blur-0' : '-translate-y-2.5 opacity-0 blur-[2px]',
        )
      "
    >
      {{ progress }}%
    </div>

    <!-- 空态 -->
    <div
      :class="cx('absolute inset-0 flex flex-col items-center justify-center gap-3.5', staggerClass(idleReveal), busy && 'pointer-events-none')"
    >
      <span
        :class="
          cx(
            't-stagger-line t-stagger-line--1 flex size-10 items-center justify-center rounded-full bg-file-upload-icon-background p-2.5',
            lineClass(idleReveal),
          )
        "
      >
        <QiIcon
          name="QiCloudArrowUp"
          cls="size-6 shrink-0 text-file-upload-icon-foreground transition-colors duration-150 ease group-hover:text-file-upload-icon-foreground-hover"
        />
      </span>
      <div class="flex flex-col items-center gap-2 text-center">
        <p
          :class="
            cx(
              't-stagger-line t-stagger-line--2 text-body-medium',
              lineClass(idleReveal),
              rejection ? 'text-text-error-primary' : 'text-text-secondary',
            )
          "
        >
          <template v-if="rejection">{{ rejection }}</template>
          <template v-else>拖拽文件到此处，或 <span class="text-accent-500">点击选择</span></template>
        </p>
        <p :class="cx('t-stagger-line t-stagger-line--3 text-body-2-regular text-text-tertiary', lineClass(idleReveal))">
          {{ allowedExtensionsLabel }}（最大 {{ formatFileSize(maxBytes) }}）
        </p>
      </div>
    </div>

    <!-- 上传中 / 成功 -->
    <div
      :class="cx('absolute inset-0 flex flex-col items-center justify-center', staggerClass(busyReveal), !busy && 'pointer-events-none')"
    >
      <span
        :class="
          cx(
            't-stagger-line t-stagger-line--1 flex size-10 items-center justify-center rounded-full border border-border-button-default bg-background-primary-default p-2',
            lineClass(busyReveal),
          )
        "
      >
        <QiIcon v-if="file" :name="fileIcon(file)" cls="size-6 shrink-0 text-foreground-icon-secondary" />
      </span>
      <p
        :class="
          cx(
            't-stagger-line t-stagger-line--2 mt-3.5 max-w-[90%] truncate text-body-medium text-text-primary',
            lineClass(busyReveal),
          )
        "
      >
        {{ file?.name }}
      </p>
      <div :class="cx('t-stagger-line t-stagger-line--3 relative mt-1 h-[18px] w-full', lineClass(busyReveal))">
        <p
          :class="
            cx(
              'absolute inset-x-0 text-center text-body-2-regular text-text-secondary',
              uploadingLine === 'shown' && 'translate-y-0 opacity-100 blur-0',
              uploadingLine === 'hiding' && 'translate-y-0 opacity-0 blur-0 [transition:opacity_200ms_ease]',
              uploadingLine === 'hidden' && 'translate-y-3 opacity-0 blur-[3px] transition-none',
            )
          "
        >
          上传中 {{ file ? formatFileSize(file.size) : "" }}…
        </p>
        <p
          :class="
            cx(
              'absolute inset-x-0 text-center text-body-2-regular text-text-secondary',
              completeLine === 'shown' && 'translate-y-0 opacity-100 blur-0',
              completeLine === 'hiding' && 'translate-y-0 opacity-0 blur-0 [transition:opacity_200ms_ease]',
              completeLine === 'hidden' && 'translate-y-3 opacity-0 blur-[3px] transition-none',
            )
          "
        >
          上传成功
        </p>
      </div>
    </div>
  </div>
</template>
