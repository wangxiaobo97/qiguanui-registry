#!/usr/bin/env node
/**
 * QiguanUI Vue registry 构建脚本
 *
 * 输入：src/components/**（源码）+ src/docs/data.ts（标题与描述）
 * 输出：
 *   public/r/<name>.json   每个组件族一条，含全部文件正文、外部依赖、兄弟依赖、props
 *   public/r/registry.json 索引
 *   registry/catalog.json  派生目录（文档站与 AI 共用）
 *   public/llms.txt        给 AI 的紧凑索引（组件清单 + 每组件 API + 铁律）
 *
 * 三条设计原则：
 *
 * 1. **源码零改动。** 组件里写的是 `@/components/icon/QiIcon.vue`，消费方项目
 *    只要把 `@` 指到 `src` 就能直接用。这里只在产物里把 target 补成仓库内
 *    路径，不改代码内容 —— 改写 import 会让「文档里的代码」和「真实源码」
 *    变成两份东西，改一次就要同步两处。
 *
 * 2. **清单与依赖全部扫描，不手写。** 手写依赖是最容易失同步的地方：加一句
 *    import 就得记着改一处 JSON。同名目录、兄弟组件、reka-ui、图标，全部从
 *    源码推导。
 *
 * 3. **props 从 defineProps 抽。** 文档页里的 props 表是手写的，会漂。这里
 *    按 SFC 的 `withDefaults(defineProps<{...}>(), {...})` 解析出属性名、类型、
 *    默认值与 JSDoc 说明，产物里的 props 与代码同源。
 *
 * 用法：
 *   node scripts/build-registry.mjs
 */

import { mkdirSync, readFileSync, writeFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = join(ROOT, "public", "r");
const BASE = (process.env.REGISTRY_BASE_URL ?? "").replace(/\/$/, "");

const read = (rel) => readFileSync(join(ROOT, rel), "utf8");
const write = (abs, content) => {
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, content, "utf8");
};

/* ------------------------------------------------------------------ 元信息 */

/**
 * 从 src/docs/data.ts 读目录。它不是 JSON，但结构稳定（name / title /
 * description / icon 四行一组），用块级正则读比引一个 TS 运行时便宜。
 *
 * 两个导出块分别读：基础组件与应用层在文档站是两组、在 llms.txt 是两层，
 * 合成一个 Map 会丢掉这个区别。`group` 落进 catalog 与 meta，下游只读这一份。
 */
function readEntryBlock(src, exportName) {
  const at = src.indexOf(`export const ${exportName}`);
  if (at < 0) return new Map();
  // 从 `= [` 起：类型注解 `DocEntry[]` 里也有方括号，直接找 `[` 会停在那对空括号上
  const eq = src.indexOf("= [", at);
  const arrStart = eq < 0 ? -1 : eq + 2;
  const body = arrStart < 0 ? null : sliceBalanced(src, arrStart, "[", "]");
  if (body == null) return new Map();

  const out = new Map();
  const re =
    /name:\s*"([a-z0-9-]+)",\s*\n\s*title:\s*"([^"]+)",\s*\n\s*description:\s*\n?\s*"([^"]+)",\s*\n\s*icon:\s*"([^"]+)"/g;
  for (const m of body.matchAll(re)) {
    out.set(m[1], { name: m[1], title: m[2], description: m[3], icon: m[4] });
  }
  return out;
}

function readCatalogMeta() {
  const src = read("src/docs/data.ts");
  const out = new Map();
  for (const [name, entry] of readEntryBlock(src, "COMPONENTS")) out.set(name, { ...entry, group: "基础组件" });
  for (const [name, entry] of readEntryBlock(src, "APPLICATION")) out.set(name, { ...entry, group: "应用组件" });
  return out;
}

/* ------------------------------------------------------------ SFC 解析工具 */

/** 从 openIdx 处的左括号开始，返回内部内容（不含两端括号）。跳过字符串与注释。 */
function sliceBalanced(src, startIdx, open, close) {
  let depth = 0;
  let quote = null;
  for (let i = startIdx; i < src.length; i++) {
    const ch = src[i];
    if (quote) {
      if (ch === "\\") i++;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
      continue;
    }
    if (ch === "/" && src[i + 1] === "/") {
      const nl = src.indexOf("\n", i);
      if (nl < 0) return null;
      i = nl;
      continue;
    }
    if (ch === "/" && src[i + 1] === "*") {
      const end = src.indexOf("*/", i + 2);
      if (end < 0) return null;
      i = end + 1;
      continue;
    }
    // `=>` 里的 `>` 不是泛型收尾
    if (open === "<" && ch === ">" && src.slice(Math.max(0, i - 2), i).trimEnd().endsWith("=")) continue;
    if (ch === open) depth++;
    else if (ch === close) {
      depth--;
      if (depth === 0) return src.slice(startIdx + 1, i);
    }
  }
  return null;
}

/**
 * 按顶层分隔符切分类型字面量的成员。
 * `{ a: string; b: { c: number }[] }` 里的 `;` 在花括号内，不会误切。
 * `=>` 里的 `>` 不是泛型收尾 —— 漏判会让深度变成 -1，之后所有分隔符都失效
 * （TagGroup 的 `modelValue: () => []` 踩过，默认值把后面几项全吞了）。
 */
function splitMembers(body, seps = [";"]) {
  const out = [];
  let depth = 0;
  let quote = null;
  let buf = "";
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (quote) {
      buf += ch;
      if (ch === "\\") {
        buf += body[++i] ?? "";
      } else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
      buf += ch;
      continue;
    }
    if (ch === ">" && body.slice(Math.max(0, i - 2), i).trimEnd().endsWith("=")) {
      buf += ch;
      continue;
    }
    if (ch === "{" || ch === "[" || ch === "(" || ch === "<") depth++;
    else if (ch === "}" || ch === "]" || ch === ")" || ch === ">") depth--;
    if (seps.includes(ch) && depth === 0) {
      out.push(buf);
      buf = "";
      continue;
    }
    buf += ch;
  }
  if (buf.trim()) out.push(buf);
  return out;
}

const squash = (s) => s.replace(/\s*\n\s*/g, " ").replace(/\s{2,}/g, " ").trim();
const stripComments = (s) =>
  s.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|\s)\/\/[^\n]*/g, " ");

/** 取出成员前面的注释说明。 */
function takeDoc(chunk) {
  const m = chunk.match(/^\s*\/\*\*([\s\S]*?)\*\/\s*/);
  if (!m) return { doc: "", rest: chunk };
  const doc = m[1]
    .split("\n")
    .map((l) => l.replace(/^\s*\*\s?/, "").trim())
    .filter(Boolean)
    .join(" ")
    .trim();
  return { doc, rest: chunk.slice(m[0].length) };
}

/**
 * 把组件内定义的 `type Variant = "primary" | ...` 展开进 props 类型。
 * 不展开的话产物里只有 `variant?: Variant`，AI 无法知道能传什么值 ——
 * 这类信息恰好是最容易写错的。
 *
 * 不能用「非贪婪匹配到第一个分号」：`type X = { a: string; b: string }` 会在
 * 第一个成员后面就被截断（TableColumn 踩过，类型只剩 `{ key: string[]`）。
 * 这里按括号配对找顶层分号。
 */
function parseTsTypes(text) {
  const map = new Map();

  for (const m of text.matchAll(/(?:^|\n)\s*(?:export\s+)?type\s+([A-Za-z_$][\w$]*)\s*=\s*/g)) {
    const start = m.index + m[0].length;
    let depth = 0;
    let quote = null;
    let end = text.length;
    for (let i = start; i < text.length; i++) {
      const ch = text[i];
      if (quote) {
        if (ch === "\\") i++;
        else if (ch === quote) quote = null;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === "`") {
        quote = ch;
        continue;
      }
      if (ch === ">" && text.slice(Math.max(0, i - 2), i).trimEnd().endsWith("=")) continue;
      if (ch === "{" || ch === "[" || ch === "(" || ch === "<") depth++;
      else if (ch === "}" || ch === "]" || ch === ")" || ch === ">") depth--;
      else if (ch === ";" && depth === 0) {
        end = i;
        break;
      }
    }
    const raw = squash(stripComments(text.slice(start, end))).replace(/^\|\s*/, "");
    if (raw) map.set(m[1], raw);
  }

  for (const m of text.matchAll(/(?:^|\n)\s*(?:export\s+)?interface\s+([A-Za-z_$][\w$]*)\s*\{/g)) {
    const start = text.indexOf("{", m.index);
    const body = sliceBalanced(text, start, "{", "}");
    if (body != null) map.set(m[1], `{ ${squash(stripComments(body))} }`);
  }

  return map;
}

/**
 * 只内联「短联合类型」（`"a" | "b"`），对象字面量与自引用类型保持别名。
 * 全内联会让 `TreeNode[]` 展开成四层嵌套、单行几千字符，既读不了也用不上。
 */
function expandType(type, aliases) {
  let out = type;
  const inlineable = new Map(
    [...aliases].filter(([name, body]) => !body.startsWith("{") && body.length <= 160 && !new RegExp(`\\b${name}\\b`).test(body.slice(body.indexOf(name) + name.length))),
  );
  for (let pass = 0; pass < 2; pass++) {
    for (const [name, body] of inlineable) {
      if (!new RegExp(`\\b${name}\\b`).test(out)) continue;
      out = out.replace(new RegExp(`\\b${name}\\b`, "g"), body.includes("|") ? `(${body})` : body);
    }
  }
  // 只拆掉「包裹联合类型」的那层括号，`() => void` 这类函数类型的括号要留着
  return out
    .replace(/\(([^()]*\|[^()]*)\)/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** 解析 `defineProps<{...}>()` 与随后的 `withDefaults(..., {...})`。 */
function parseProps(script, dir) {
  const at = script.indexOf("defineProps<");
  if (at < 0) return { props: [], types: {} };
  const aliases = parseTsTypes(script);
  const typesFile = join(ROOT, dir, "types.ts");
  if (existsSync(typesFile)) {
    for (const [k, v] of parseTsTypes(readFileSync(typesFile, "utf8"))) {
      if (!aliases.has(k)) aliases.set(k, v);
    }
  }
  const genStart = script.indexOf("<", at);
  const gen = sliceBalanced(script, genStart, "<", ">");
  if (gen == null) return { props: [], types: {} };

  // 类型字面量的外层花括号
  const braceStart = gen.indexOf("{");
  const body = braceStart < 0 ? gen : gen.slice(braceStart + 1, gen.lastIndexOf("}"));
  const members = splitMembers(body);

  // withDefaults 的第二个参数：默认值
  const defaults = new Map();
  const wd = script.lastIndexOf("withDefaults(", at);
  if (wd >= 0) {
    const dStart = script.indexOf(",", script.indexOf("defineProps<", wd) + 1);
    // 找到 defineProps 泛型闭合之后的下一个 `{`
    const probe = script.indexOf(">", genStart) + 1;
    const objStart = script.indexOf("{", probe);
    const obj = objStart > 0 ? sliceBalanced(script, objStart, "{", "}") : null;
    if (obj) {
      for (const raw of splitMembers(obj, [",", ";"])) {
        const m = raw.match(/^\s*([A-Za-z_$][\w$]*)\s*:\s*([\s\S]+)$/);
        if (m) defaults.set(m[1], squash(m[2]));
      }
    }
    void dStart;
  }

  const props = [];
  for (const raw of members) {
    const { doc, rest } = takeDoc(raw);
    const m = rest.trim().match(/^([A-Za-z_$][\w$]*)(\?)?\s*:\s*([\s\S]+)$/);
    if (!m) continue;
    props.push({
      name: m[1],
      type: expandType(squash(m[3]), aliases),
      required: !m[2],
      default: defaults.get(m[1]) ?? null,
      description: doc,
    });
  }

  // 被 props 引用的对象类型单独列一份，别名保留在 props 里不内联
  const types = {};
  for (const p of props) {
    for (const [name, body] of aliases) {
      if (body.startsWith("{") && new RegExp(`\\b${name}\\b`).test(p.type)) types[name] = body;
    }
  }

  return { props, types };
}

/** 解析 `defineEmits<{ "evt": [A, B]; evt2: [] }>()`。 */
function parseEmits(script) {
  const at = script.indexOf("defineEmits<");
  if (at < 0) return [];
  const gen = sliceBalanced(script, script.indexOf("<", at), "<", ">");
  if (!gen) return [];
  const braceStart = gen.indexOf("{");
  const body = braceStart < 0 ? gen : gen.slice(braceStart + 1, gen.lastIndexOf("}"));
  const out = [];
  for (const raw of splitMembers(body)) {
    const m = raw.trim().match(/^["']?([\w:-]+)["']?\s*:\s*\[([\s\S]*)\]$/);
    if (m) out.push({ name: m[1], payload: squash(m[2]) || "—" });
  }
  return out;
}

function parseSlots(template) {
  const names = new Set();
  for (const m of template.matchAll(/<slot\b([^>]*)>/g)) {
    const n = m[1].match(/\bname="([^"]+)"/);
    names.add(n ? n[1] : "default");
  }
  return [...names];
}

/* --------------------------------------------------------------- 依赖扫描 */

const PEER = new Set(["vue", "tailwindcss", "vite"]);

function listFiles(dir) {
  const abs = join(ROOT, dir);
  if (!existsSync(abs)) return [];
  return readdirSync(abs)
    .filter((f) => /\.(vue|ts|json)$/.test(f) && statSync(join(abs, f)).isFile())
    .sort()
    .map((f) => `${dir}/${f}`);
}

function scanFamily(dir) {
  const files = listFiles(dir);
  const fam = dir.split("/").pop();
  const siblings = new Set();
  const externals = new Set();
  let needsIcon = false;
  /**
   * 一个目录里常有多个组件（button 目录里是 Button / IconButton / CloseButton，
   * props 完全不同）。API 必须按组件分组，不能合并成一张表 —— 合并后
   * AI 会以为 Button 有 label 属性。
   */
  const api = [];

  for (const file of files) {
    const src = read(file);
    if (file.endsWith(".vue")) {
      const component = file.split("/").pop().replace(/\.vue$/, "");
      const script = src.match(/<script[^>]*>([\s\S]*?)<\/script>/)?.[1] ?? "";
      const template = src.match(/<template>([\s\S]*)<\/template>/)?.[1] ?? "";
      const { props, types } = parseProps(script, dir);
      const emits = parseEmits(script);
      api.push({
        component,
        file,
        props,
        types,
        emits,
        slots: parseSlots(template),
        vModel: props.some((p) => p.name === "modelValue") && emits.some((e) => e.name === "update:modelValue"),
      });
    }

    for (const m of src.matchAll(/from\s+"([^"]+)"/g)) {
      const spec = m[1];
      if (spec === "@/components/icon/QiIcon.vue") {
        needsIcon = true;
      } else if (spec.startsWith("@/components/")) {
        const dep = spec.split("/")[2];
        if (dep && dep !== fam) siblings.add(dep);
      } else if (spec.startsWith("@/") || spec.startsWith(".")) {
        // 内部路径
      } else if (!PEER.has(spec.split("/")[0])) {
        externals.add(spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]);
      }
    }
  }

  return { files, fam, siblings, externals, needsIcon, api };
}

function versions() {
  const pkg = JSON.parse(read("package.json"));
  return { ...pkg.dependencies, ...pkg.devDependencies };
}

/* ----------------------------------------------------------------- item */

function makeItem({ name, type, title, description, files, dependencies = [], registryDependencies = [], meta }) {
  return {
    $schema: "https://shadcn-vue.com/schema/registry-item.json",
    name,
    type,
    title,
    description,
    dependencies,
    registryDependencies: registryDependencies.map((d) => `${BASE}/r/${d}.json`),
    files: files.map((path) => ({
      path,
      type: path.endsWith(".vue") || path.endsWith(".ts") ? "registry:ui" : path.endsWith(".json") ? "registry:file" : "registry:file",
      target: path,
      content: read(path),
    })),
    ...(meta ? { meta } : {}),
  };
}

/* ------------------------------------------------------------------ 主流程 */

function main() {
  const meta = readCatalogMeta();
  const vers = versions();
  const dirs = readdirSync(join(ROOT, "src/components"), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  const warnings = [];
  const scans = new Map();
  for (const dir of dirs) scans.set(dir, scanFamily(`src/components/${dir}`));

  const dirToName = new Map(dirs.map((d) => [d, d]));
  const iconNames = Object.keys(JSON.parse(read("src/components/icon/icons.json")));

  // 基础件
  const baseItems = [
    makeItem({
      name: "cx",
      type: "registry:lib",
      title: "cx",
      description: "类名合并工具。已按 QiguanUI 的 text-* 字号档位扩展过 tailwind-merge。",
      files: ["src/lib/cx.ts"],
      dependencies: [`tailwind-merge@${vers["tailwind-merge"]}`],
    }),
    makeItem({
      name: "qingicon",
      type: "registry:lib",
      title: "图标出口",
      description: `QiIcon.vue + icons.json。图形为 24 网格、线宽 2 的 SVG 字符串，共 ${iconNames.length} 个。`,
      files: ["src/components/icon/QiIcon.vue", "src/components/icon/icons.json"],
    }),
    makeItem({
      name: "styles",
      type: "registry:file",
      title: "设计变量与基础样式",
      description: "语义色、字号档位、自定义工具类、表格样式与动效。按顺序 @import，少一个都会静默失效。",
      files: [
        "src/styles/tokens.css",
        "src/styles/utilities.css",
        "src/styles/table.css",
        "src/styles/motion.css",
      ],
    }),
  ];

  // 组件族
  const compItems = [];
  for (const dir of dirs) {
    if (dir === "icon") continue; // 已作为基础件下发
    const scan = scans.get(dir);
    const info = meta.get(dir) ?? { title: dir, description: "", icon: "", group: "基础组件" };
    if (!meta.has(dir)) warnings.push(`${dir}: data.ts 里没有条目，标题回退成目录名`);

    const registryDependencies = new Set(["styles", "cx"]);
    if (scan.needsIcon) registryDependencies.add("qingicon");
    for (const sib of scan.siblings) {
      if (dirToName.has(sib) && sib !== "icon") registryDependencies.add(sib);
      else if (sib === "icon") registryDependencies.add("qingicon");
      else warnings.push(`${dir}: 引用了目录 ${sib}，但它不在 components/ 下`);
    }

    const dependencies = [...scan.externals].map((p) => (vers[p] ? `${p}@${vers[p]}` : p));

    compItems.push(
      makeItem({
        name: dir,
        type: "registry:ui",
        title: info.title,
        description: info.description,
        files: scan.files,
        dependencies,
        registryDependencies: [...registryDependencies],
        meta: {
          dir,
          icon: info.icon,
          group: info.group,
          components: scan.api.map((a) => a.component),
          api: scan.api,
        },
      }),
    );
  }

  // 应用层排前面：它才是「装一块就能用」的入口，基础组件是它带下来的零件。
  compItems.sort((a, b) =>
    a.meta.group === b.meta.group ? a.name.localeCompare(b.name) : a.meta.group === "应用组件" ? -1 : 1,
  );

  const all = [...baseItems, ...compItems];

  /* 闭包校验：产物里出现的每个 @/ 路径，必须有 item 下发 */
  const provided = new Set(
    all.flatMap((item) => item.files.map((f) => f.path.replace(/\.(vue|ts|json|css)$/, ""))),
  );
  const missing = new Set();
  for (const item of all) {
    for (const f of item.files) {
      if (!/\.(vue|ts)$/.test(f.path)) continue;
      for (const m of f.content.matchAll(/from\s+"(@\/[^"]+)"/g)) {
        // `@/` 在消费方项目里指向 src/，闭包按仓库内路径比对
        const key = `src/${m[1].slice(2)}`.replace(/\.(vue|ts|json)$/, "");
        if (!provided.has(key)) missing.add(`${m[1]}  ←  ${item.name}`);
      }
    }
  }

  /* 落盘 */
  mkdirSync(OUT_DIR, { recursive: true });
  for (const item of all) {
    write(join(OUT_DIR, `${item.name}.json`), JSON.stringify(item, null, 2) + "\n");
  }
  // 版本号只有一个来源：package.json。CLI 靠它判断装的是哪一版、有没有更新。
  const { version } = JSON.parse(read("package.json"));
  write(
    join(OUT_DIR, "registry.json"),
    JSON.stringify(
      {
        $schema: "https://shadcn-vue.com/schema/registry.json",
        name: "qiguanui-vue",
        version,
        homepage: BASE || "/",
        items: all.map(({ name, type, title, description }) => ({ name, type, title, description })),
      },
      null,
      2,
    ) + "\n",
  );

  /* 派生目录 */
  const catalog = {
    generatedAt: new Date().toISOString(),
    base: BASE || "",
    total: compItems.length,
    items: compItems.map((item) => ({
      name: item.name,
      title: item.title,
      description: item.description,
      icon: item.meta.icon,
      group: item.meta.group,
      dir: `src/components/${item.meta.dir}`,
      files: item.files.map((f) => f.path),
      components: item.meta.components,
      api: item.meta.api,
      dependencies: item.dependencies,
      registryDependencies: item.registryDependencies.map((d) => d.split("/").pop().replace(".json", "")),
    })),
  };
  write(join(ROOT, "registry/catalog.json"), JSON.stringify(catalog, null, 2) + "\n");

  /*
   * 文档站的 props 表读这一份，不再手写。
   * 单独放 src/docs/ 是因为 tsconfig 的 include 只覆盖 src/，引用仓库根的
   * JSON 会报 TS6307（file not in project）。只留 API，不带文件正文。
   */
  write(
    join(ROOT, "src/docs/api.json"),
    JSON.stringify(
      {
        generatedAt: catalog.generatedAt,
        items: catalog.items.map((item) => ({
          name: item.name,
          title: item.title,
          dir: item.dir,
          files: item.files,
          components: item.api.map((c) => ({
            component: c.component,
            file: c.file,
            props: c.props,
            types: c.types,
            emits: c.emits,
            slots: c.slots,
            vModel: c.vModel,
          })),
        })),
      },
      null,
      2,
    ) + "\n",
  );

  /* llms.txt */
  write(join(ROOT, "public/llms.txt"), buildLlms(catalog));

  /* 报告 */
  console.log(`registry 已生成 → public/r/（${all.length} 个 item，${compItems.length} 个组件族）`);
  let propCount = 0;
  for (const item of compItems) {
    const nProps = item.meta.api.reduce((n, a) => n + a.props.length, 0);
    propCount += nProps;
    const kb = (Buffer.byteLength(JSON.stringify(item)) / 1024).toFixed(0);
    const reg = item.registryDependencies.map((d) => d.split("/").pop().replace(".json", ""));
    console.log(
      `  ${item.name.padEnd(16)} ${String(item.files.length).padStart(2)} 文件 ${String(nProps).padStart(2)} props ${kb.padStart(4)} KB  reg=[${reg.join(", ")}]`,
    );
  }
  console.log(`\n共抽取 ${propCount} 条 props；llms.txt ${(Buffer.byteLength(read("public/llms.txt")) / 1024).toFixed(1)} KB`);

  if (warnings.length) {
    console.log("\n⚠️ 需要注意：");
    for (const w of [...new Set(warnings)]) console.log(`  - ${w}`);
  }
  if (missing.size) {
    console.log("\n❌ 依赖闭包不完整：");
    for (const m of missing) console.log(`  - ${m}`);
    process.exitCode = 1;
  }
}

/* -------------------------------------------------------------- llms.txt */

function buildLlms(catalog) {
  const L = [];
  const p = (s = "") => L.push(s);

  const iconNames = Object.keys(JSON.parse(read("src/components/icon/icons.json")));

  p("# QiguanUI Vue");
  p();
  p("> 内部后台管理系统的设计系统（Vue 版）。Vue 3.5 + Tailwind v4 + Reka UI + tailwind-merge。");
  p("> 它是源码资产，不是 npm 包：组件以 .vue 文件复制进项目，装完可改。");
  p("> 在线文档与源码 Registry：https://wangxiaobo97.github.io/qiguanui-registry/ （索引 `/r/registry.json`，单组件 `/r/<name>.json`）。");
  p();

  p("## 1. 装");
  p();
  p("一条命令，无需克隆组件库仓库，依赖闭包（styles / cx / icon）会自动带上：");
  p();
  p("```bash");
  p("npx github:wangxiaobo97/qiguanui-registry add record-table app-shell --src ./src");
  p("npx github:wangxiaobo97/qiguanui-registry add button table toast --src ./src");
  p(`npx github:wangxiaobo97/qiguanui-registry list                 # ${catalog.total} 个组件的名字与一句话`);
  p("npx github:wangxiaobo97/qiguanui-registry info table           # 文件清单 + 依赖 + 每个 props 的类型与默认值");
  p("npx github:wangxiaobo97/qiguanui-registry list-icons 搜索       # 图标名（55 个，Qi 前缀）");
  p("npx github:wangxiaobo97/qiguanui-registry outdated --src ./src # 本地与 registry 的差异（可更新/已改/缺失）");
  p("```");
  p();
  p("应用层（`record-table` 等 9 个）优先装：它们会把依赖的基础组件一起带下来，不用手写 registryDependencies。");
  p();
  p("它会：拉齐依赖闭包 → 跳过你已改过的文件（加 `--overwrite` 才覆盖）→ 生成 `styles/main.css` →");
  p("检查 `@` 别名与 npm 依赖。装完在入口 `import \"./styles/main.css\"`。");
  p();
  p("样式入口的 `@import` 顺序不能换（tokens 必须早于 utilities）：");
  p();
  p("```css");
  p('@import "tailwindcss";');
  p('@import "./styles/tokens.css";');
  p('@import "./styles/utilities.css";');
  p('@import "./styles/table.css";');
  p('@import "./styles/motion.css";');
  p("```");
  p();

  p("## 2. 铁律");
  p();
  p("1. `@/` 就是 `src/`。**没有桶文件**，必须指到具体文件：`import Button from \"@/components/button/Button.vue\"`。目录导入会在构建期报错。");
  p("2. SFC 默认导出，组件名 = 文件名。`import Button from ...` 不加花括号。");
  p(`3. 图标传**名字字符串**，不是组件引用。名字只有 icons.json 里那 ${iconNames.length} 个（Qi 前缀）。拼错会渲染成虚线空框，开发态控制台会打「[QiIcon] 缺图标」。不要靠猜，先跑 list-icons。`);
  p("4. `QiCancel` 是「方框加叉」。要纯 × 用 `QiCharMultiply`。不确定名字时先 `list-icons` 查，查不到就只写文字。");
  p("5. `Table` 不是集合组件：给 `columns` 与 `rows`，单元格用 `#cell-<key>` 插槽。表头要放控件用 `#head-<key>`。");
  p("   **没有 `selectable` / `selection` / 分页 / 筛选 props，不要编。** 多选就是一列：`{ key: \"select\", label: \"\", width: \"44px\" }`，表头用 `#head-select` 放 Checkbox（`all` / `'indeterminate'` / `false` 三态），行用 `#cell-select` 放 Checkbox，选中态自己用 Set 存；翻页用 `Pagination`，切片在 computed 里做。");
  p("6. `Button variant=\"ghost\"` 是**浅蓝底 + 主色字**，不是无底色文字按钮。需要无底色用 `secondary`。");
  p("7. 表单控件（Input / Select / Combobox / DatePicker / Textarea …）已经是白底 + 1px 描边 + `h-9`。外面不要再套边框，否则会出现双框。");
  p("8. `bg-background-tertiary-default`（#E5E7EB）是**控件底**，不能当内容容器；卡内嵌面用 `bg-background-inner-default`；整页底色用 `bg-background-page`。");
  p("9. 纯图标按钮有两种，无障碍名写法不同：`<IconButton icon=\"QiSearch\" label=\"搜索\" />` 用 **`label`**；`<Button icon-only leading-icon=\"QiSearch\" aria-label=\"搜索\" />` 用 **`aria-label`**。把 `aria-label` 写到 IconButton 上不报错，但读屏读不到 —— 这类错上线后才被发现。");
  p("10. `Tooltip` 依赖根上的 `TooltipProvider`（管延迟与互斥）。漏了不是样式问题，是 inject 阶段直接抛错 —— 在 App.vue 或布局根上包一次即可，不要每个 Tooltip 各包一层，那样会丢掉相邻提示之间的延迟共享。");
  p();

  const appItems = catalog.items.filter((item) => item.group === "应用组件");
  const baseItems = catalog.items.filter((item) => item.group !== "应用组件");

  p(`## 3. 组件清单（${catalog.total}：应用层 ${appItems.length} + 基础 ${baseItems.length}）`);
  p();
  p("格式：`name` 标题 — 一句话 — 目录");
  p();
  p("分两层。**应用层**是拼好的页面构件：装 `record-table` 这一条，工具栏、多选、分页、窄屏卡片就都有了，它依赖的基础组件会自动带上。**基础组件**是零件，需要自己拼。没有「必须用应用层」的规定，但页面里重复写第三遍工具栏时，就该换成应用层了。");
  p();
  p(`### 3.1 应用层（${appItems.length}）`);
  p();
  for (const item of appItems) {
    p(`- \`${item.name}\` ${item.title} — ${item.description.replace(/\s+/g, " ")} — ${item.dir}`);
  }
  p();
  p(`### 3.2 基础组件（${baseItems.length}）`);
  p();
  for (const item of baseItems) {
    p(`- \`${item.name}\` ${item.title} — ${item.description.replace(/\s+/g, " ")} — ${item.dir}`);
  }
  p();

  p("## 4. 每个组件的 API");
  p();
  p("`props` 行格式：`名字?: 类型 = 默认值 — 说明`（`?` 表示可选）。源码里抽的，与文件一致。");
  p("一个目录里可能有多个组件，**props 不通用**，按组件分开看。");
  p();
  for (const item of catalog.items) {
    if (item === appItems[0]) {
      p(`### 4.1 应用层（${appItems.length}）`);
      p();
    }
    if (item === baseItems[0]) {
      p(`### 4.2 基础组件（${baseItems.length}）`);
      p();
    }
    p(`#### ${item.name} · ${item.title}`);
    p();
    p(`文件：${item.files.map((f) => `\`${f}\``).join("、")}`);
    if (item.dependencies.length) p(`依赖：${item.dependencies.join(", ")}`);
    const others = item.registryDependencies.filter((d) => !["cx", "styles", "qingicon"].includes(d));
    if (others.length) p(`内部依赖：${others.join(", ")}`);
    p();
    for (const c of item.api) {
      p(`**${c.component}** \`${c.file}\``);
      if (!c.props.length) p("- props：无（内容走插槽）");
      for (const pr of c.props) {
        const def = pr.default != null ? ` = ${pr.default}` : "";
        const doc = pr.description ? ` — ${pr.description}` : "";
        p(`- \`${pr.name}${pr.required ? "" : "?"}: ${pr.type}\`${def}${doc}`);
      }
      const typeEntries = Object.entries(c.types || {});
      if (typeEntries.length) {
        p(`- 类型：${typeEntries.map(([k, v]) => `\`${k}\` = ${v.replace(/\s*\|\s*/g, " | ")}`).join("；")}`);
      }
      if (c.emits.length) {
        p(`- emits：${c.emits.map((e) => (e.payload === "—" ? `\`${e.name}\`` : `\`${e.name}\`(${e.payload})`)).join("、")}`);
      }
      if (c.slots.length) p(`- slots：${c.slots.map((s) => `\`${s}\``).join("、")}`);
      if (c.vModel) p("- v-model：`modelValue` / `update:modelValue`");
      p();
    }
  }

  p("## 5. 完整源码");
  p();
  p("每个组件族的全部文件正文（含 props、默认值、内部依赖）在 registry 里，可直接整段读：");
  p();
  for (const item of catalog.items) p(`- ${item.name}: \`/r/${item.name}.json\``);
  p();
  p("索引：`/r/registry.json`。本地开发时前缀是 `http://localhost:5175`。");
  p();

  p("## 6. 常见错误");
  p();
  p("- 目录导入：`from \"@/components/table\"` → 没有 index，必须 `@/components/table/Table.vue`。");
  p("- 图标写成组件：`<QiPlus />` 不存在，是 `<Button leading-icon=\"QiPlus\" />`。");
  p("- 忘引样式：症状是所有颜色和字号失效、页面变浏览器默认样式；不会报错。");
  p("- 漏 `cx.ts`：运行时抛错，不是编译期 —— `cx` 是每个组件合并类名的入口。");
  p("- Select / DatePicker 需要 `reka-ui`，版本敏感（本仓库锁定 2.12.x）。");
  p("- 卡片描边用 `border-border-card`（#D1D5DB），输入框用 `border-border-button-default`（#E5E7EB）。混用会让 KPI 卡糊成一片。");
  p();

  return L.join("\n");
}

main();
