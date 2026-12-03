<script setup lang="ts">
/**
 * Props 表 —— 沿用参考站的卡片语言：2xl 圆角、1px 描边、灰底表头、
 * 12px 等宽类型值。四列宽 150 / 340 / 100 / 剩余，与参考站一致。
 *
 * 数据从哪来：
 *   - 给了 `slug` + `component`，属性名 / 类型 / 默认值**全部来自源码**
 *     （scripts/build-registry.mjs 扫 defineProps 生成 api.json）。手写的
 *     `rows` 只提供说明文案与插槽、事件这类源码抽不出的行。
 *   - 只给 `slug`（一个目录下有多个组件、一张表覆盖两个时），照旧渲染 `rows`，
 *     但在开发态把每行与源码比一遍，签名对不上会打 warn。
 *
 * 这样改组件不会留下「文档里还有、代码里已经删了」的属性：渲染以源码为准，
 * 手写行若指向不存在的属性，会在开发态报警而不是静默展示。
 */
import { computed } from "vue";
import { API_ITEMS, getComponent, getApi, type ApiComponent } from "./api";

export interface PropRow {
  name: string;
  type: string;
  default?: string;
  description: string;
  required?: boolean;
}

const props = defineProps<{
  /** 手写行：说明文案，以及插槽 / 事件 / 透传属性这类不来自 defineProps 的行 */
  rows?: PropRow[];
  /** 目录 slug，例如 "button" */
  slug?: string;
  /** 该目录下的组件名，例如 "Button"。给了就按源码生成属性行 */
  component?: string;
}>();

/** 行名可能是 `label / hint` 这种合并写法，拆开按单个属性匹配。 */
const namesOf = (name: string) => name.split(" / ").map((s) => s.trim());

/** 不是 defineProps 属性的行：插槽、事件、v-model、透传属性。 */
const isDocOnly = (name: string) =>
  /插槽|事件|^v-model$|^class$|^aria-|^data-|:|<|@|\./.test(name) || /^[A-Z]/.test(name);

/** 事件行的四种写法：`emit(...)`、`事件`、`event`、行名带「事件」。 */
const isEventRow = (row: PropRow) =>
  row.type.startsWith("emit(") || /事件/.test(row.type) || /^event$/i.test(row.type.trim()) || /事件/.test(row.name);

const comp = computed<ApiComponent | undefined>(() =>
  props.slug && props.component ? getComponent(props.slug, props.component) : undefined,
);

const merged = computed<PropRow[]>(() => {
  const legacy = props.rows ?? [];
  const target = comp.value;

  if (!target) {
    if (import.meta.env.DEV && props.slug) validate(props.slug, legacy);
    return legacy;
  }

  const used = new Set<string>();
  // `v-model` 不是属性名，是 modelValue 的用法说明。折进 modelValue 那一行，
  // 否则表里会出现 modelValue 与 v-model 两行讲同一件事。
  const vModelRow = legacy.find((r) => r.name.trim() === "v-model");

  const rows: PropRow[] = target.props.map((p) => {
    const hit =
      (p.name === "modelValue" ? vModelRow : undefined) ??
      legacy.find((r) => namesOf(r.name).includes(p.name));
    if (hit) used.add(hit.name);
    return {
      name: p.name,
      type: p.type,
      default: p.default ?? undefined,
      required: p.required,
      description: hit?.description || p.description,
    };
  });

  // 未被属性认领的行（插槽、事件、透传 class）原样跟在后面，保持原有顺序
  for (const r of legacy) if (!used.has(r.name)) rows.push(r);
  return rows;
});

/* ------------------------------------------------------------------ 开发态校验 */

const warned = new Set<string>();

function report(slug: string, lines: string[]) {
  if (!lines.length || warned.has(slug)) return;
  warned.add(slug);
  console.warn(`[PropsTable] ${slug} 的手写行与源码不一致：\n  - ${lines.join("\n  - ")}`);
}

/** 单组件模式：手写行指向了不存在的属性。 */
function validateSingle(slug: string, component: string, rows: PropRow[]) {
  const target = getComponent(slug, component);
  if (!target) {
    report(slug, [`${component} 不在 api.json 里 —— 组件改了名，或者 build:registry 没跑`]);
    return;
  }
  const known = new Set(target.props.map((p) => p.name));
  const stale = rows
    // 事件 / 插槽行常把几项写在一起（`close / action 事件`），整行跳过
    .filter((r) => !isEventRow(r) && !/插槽/.test(r.name))
    .flatMap((r) => namesOf(r.name))
    .filter((n) => !isDocOnly(n) && !known.has(n));
  report(slug, stale.map((n) => `${component} 没有 ${n} 这个属性`));
}

/**
 * 多组件模式（一张表覆盖两个组件，行名带 `IconButton.` 前缀）：
 * 逐个前缀比对，前缀不存在的也报出来。
 */
function validate(slug: string, rows: PropRow[]) {
  const item = getApi(slug);
  if (!item) return;

  const lines: string[] = [];
  for (const row of rows) {
    if (isEventRow(row) || /插槽/.test(row.name)) continue;
    const [rawName] = namesOf(row.name);

    const dot = rawName.indexOf(".");
    if (dot > 0) {
      const compName = rawName.slice(0, dot);
      const propName = rawName.slice(dot + 1);
      const target = item.components.find((c) => c.component === compName);
      if (!target) lines.push(`${compName} 不在 api.json 里`);
      else if (!target.props.some((p) => p.name === propName))
        lines.push(`${compName} 没有 ${propName} 这个属性`);
      continue;
    }

    if (isDocOnly(rawName)) continue;

    if (!item.components.some((c) => c.props.some((p) => p.name === rawName)))
      lines.push(`没有任何组件叫 ${rawName} 的属性`);
  }

  const names = item.components.map((c) => c.component).join(" / ");
  report(slug, lines.length ? lines.concat(`（本目录的组件：${names}）`) : []);
}

/* 类型别名不内联在单元格里（会撑爆类型列），在表下补一行定义 */
const typeNotes = computed(() => {
  const dict = comp.value?.types ?? {};
  return Object.entries(dict).filter(([name]) => merged.value.some((r) => new RegExp(`\\b${name}\\b`).test(r.type)));
});

/* 单组件模式也做一次校验：手写行里可能有源码已删的属性 */
if (import.meta.env.DEV && props.slug && props.component) {
  validateSingle(props.slug, props.component, props.rows ?? []);
}

/* 兜底：slug 写错时给出提示，而不是静默回落到手写表 */
if (import.meta.env.DEV && props.slug && !API_ITEMS.some((i) => i.name === props.slug)) {
  report(props.slug, [`api.json 里没有 ${props.slug} 这一项`]);
}
</script>

<template>
  <div class="overflow-x-auto rounded-2xl border border-border-button-default">
    <table class="w-full min-w-[680px] border-collapse text-left">
      <thead>
        <tr class="border-b border-separator-border bg-background-secondary-default">
          <th scope="col" class="w-[150px] px-4 py-2.5 text-caption-1-medium text-text-tertiary">属性</th>
          <th scope="col" class="w-[340px] px-4 py-2.5 text-caption-1-medium text-text-tertiary">类型</th>
          <th scope="col" class="w-[100px] px-4 py-2.5 text-caption-1-medium text-text-tertiary">默认值</th>
          <th scope="col" class="px-4 py-2.5 text-caption-1-medium text-text-tertiary">说明</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in merged"
          :key="row.name"
          class="border-b border-separator-border align-top last:border-0"
        >
          <td class="px-4 py-2.5">
            <span class="font-mono text-[12px] text-text-primary">{{ row.name }}</span>
            <span v-if="row.required" class="ml-0.5 text-danger-main">*</span>
          </td>
          <td class="px-4 py-2.5">
            <span class="font-mono text-[12px] leading-5 whitespace-nowrap text-text-secondary">{{ row.type }}</span>
          </td>
          <td class="px-4 py-2.5">
            <span v-if="row.default" class="font-mono text-[12px] text-text-tertiary">{{ row.default }}</span>
            <span v-else class="text-[13px] text-text-tertiary">—</span>
          </td>
          <td class="px-4 py-2.5">
            <span v-if="row.description" class="text-[13px] leading-5 text-text-secondary">{{ row.description }}</span>
            <span v-else class="text-[13px] leading-5 text-text-tertiary">—</span>
          </td>
        </tr>
      </tbody>
    </table>

    <div
      v-if="typeNotes.length"
      class="flex min-w-[680px] flex-col gap-1 border-t border-separator-border px-4 py-3"
    >
      <p v-for="[name, body] in typeNotes" :key="name" class="font-mono text-[12px] leading-5 text-text-tertiary">
        <span class="text-text-secondary">{{ name }}</span> = {{ body }}
      </p>
    </div>
  </div>
</template>
