#!/usr/bin/env node
/**
 * qiguanui —— 把 registry 里的组件文件写进你的项目。
 *
 *   node bin/qiguanui.mjs add button table --src ../my-app/src
 *   node bin/qiguanui.mjs add button --registry http://localhost:5175/r
 *   node bin/qiguanui.mjs list
 *
 * 三条设计约束：
 *
 * 1. 不覆盖用户改过的文件。默认跳过已存在的文件并列出，只有 --overwrite 才重写 ——
 *    组件库的文件一旦落到别人仓库里就是别人的代码，静默覆盖等于删他的改动。
 * 2. 依赖是闭包，不是单个。装 button 必须同时有 cx / icon / styles，
 *    少一个不会编译失败，会在运行时白屏 —— 这类错误最难查，所以由工具兜住。
 * 3. 装完要能自证。写完检查别名、样式入口、npm 依赖三件事并逐条报告，
 *    而不是打一行「安装成功」把问题留给用户。
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = resolve(HERE, "..");

const tty = process.stdout.isTTY && !process.env.NO_COLOR;
const c = {
  dim: (s) => (tty ? `\x1b[2m${s}\x1b[0m` : s),
  b: (s) => (tty ? `\x1b[1m${s}\x1b[0m` : s),
  green: (s) => (tty ? `\x1b[32m${s}\x1b[0m` : s),
  yellow: (s) => (tty ? `\x1b[33m${s}\x1b[0m` : s),
  red: (s) => (tty ? `\x1b[31m${s}\x1b[0m` : s),
  cyan: (s) => (tty ? `\x1b[36m${s}\x1b[0m` : s),
};

const HELP = `
${c.b("qiguanui")} —— 安装 QiguanUI 组件到你的项目

${c.b("用法")}
  qiguanui add <组件...> [选项]
  qiguanui list [选项]
  qiguanui info <组件> [选项]
  qiguanui list-icons [关键字]

${c.b("选项")}
  --src <目录>        目标项目的 src 目录，默认 ./src
  --all              装全部 45 个组件
  --registry <地址>   registry 位置，可以是目录或 http(s) 地址
                      默认读本仓库的 public/r
  --overwrite        重写已存在的文件（默认跳过，保护你改过的代码）
  --dry-run          只打印会写哪些文件，不落盘
  --install          顺手执行 npm install 装缺的依赖
  -h, --help         显示这段

${c.b("例子")}
  qiguanui add button table
  qiguanui add date-picker --src ../crm/src
  qiguanui add toast --registry http://localhost:5175/r --dry-run
`;

/* ---------- 参数 ---------- */

function parseArgs(argv) {
  const opts = { src: "src", registry: null, overwrite: false, dryRun: false, install: false, all: false };
  const words = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h" || a === "--help") opts.help = true;
    else if (a === "--overwrite") opts.overwrite = true;
    else if (a === "--dry-run") opts.dryRun = true;
    else if (a === "--install") opts.install = true;
    else if (a === "--all") opts.all = true;
    else if (a === "--src") opts.src = argv[++i];
    else if (a === "--registry") opts.registry = argv[++i];
    else if (a.startsWith("--src=")) opts.src = a.slice(6);
    else if (a.startsWith("--registry=")) opts.registry = a.slice(11);
    else if (a.startsWith("-")) throw new Error(`不认识的参数：${a}`);
    else words.push(a);
  }
  return { opts, words };
}

/* ---------- registry 读取 ---------- */

const isUrl = (s) => /^https?:\/\//.test(s);

function resolveRegistry(opts) {
  if (opts.registry) return opts.registry.replace(/\/+$/, "");
  if (process.env.QIGUANUI_REGISTRY) return process.env.QIGUANUI_REGISTRY.replace(/\/+$/, "");
  const local = join(PKG_ROOT, "public/r");
  if (existsSync(join(local, "registry.json"))) return local;
  throw new Error(
    "找不到 registry。要么在仓库内运行，要么用 --registry 指向 /r 目录，\n" +
      "例如 --registry http://localhost:5175/r",
  );
}

async function readJson(registry, name) {
  if (isUrl(registry)) {
    const url = `${registry}/${name}.json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`);
    return res.json();
  }
  const file = join(registry, `${name}.json`);
  if (!existsSync(file)) throw new Error(`找不到 ${file}`);
  return JSON.parse(readFileSync(file, "utf8"));
}

/** 从 `/r/cx.json` 这种依赖地址里取出名字。 */
const depName = (ref) => ref.split("/").pop().replace(/\.json$/, "");

/* ---------- 依赖闭包 ---------- */

async function collect(registry, names) {
  const index = await readJson(registry, "registry");
  const known = new Map(index.items.map((i) => [i.name, i]));

  const missing = names.filter((n) => !known.has(n));
  if (missing.length) {
    const hint = missing
      .map((n) => {
        const near = [...known.keys()].filter((k) => k.includes(n) || n.includes(k));
        return near.length ? `${n}（是想写 ${near.slice(0, 3).join(" / ")} 吗？）` : n;
      })
      .join("、");
    throw new Error(`registry 里没有这些组件：${hint}`);
  }

  const items = new Map();
  const order = [];
  const visiting = new Set();

  async function walk(name, from) {
    if (items.has(name)) return;
    if (visiting.has(name)) throw new Error(`依赖成环：${[...visiting, name].join(" → ")}`);
    visiting.add(name);
    const item = await readJson(registry, name);
    items.set(name, item);
    order.push({ name, from });
    for (const ref of item.registryDependencies ?? []) await walk(depName(ref), name);
    visiting.delete(name);
  }

  for (const n of names) await walk(n, null);
  return { items, order, known };
}

/* ---------- 落盘 ---------- */

/** registry 里的 path 都是 `src/xxx`，把首段 src 换成用户指定的目录。 */
function targetPath(srcDir, registryPath) {
  const tail = registryPath.replace(/^src\//, "");
  return join(srcDir, ...tail.split("/"));
}

function plan({ items, order }, srcDir) {
  const writes = new Map(); // 绝对路径 → { content, from, type }
  for (const { name } of order) {
    const item = items.get(name);
    for (const f of item.files ?? []) {
      const dst = resolve(targetPath(srcDir, f.path));
      if (!writes.has(dst)) writes.set(dst, { content: f.content, from: name, type: f.type, path: f.path });
    }
  }
  const root = resolve(srcDir);
  for (const dst of writes.keys()) {
    if (!dst.startsWith(root + sep) && dst !== root) {
      throw new Error(`registry 里的路径跑出了目标目录：${dst}`);
    }
  }
  return writes;
}

function checkAlias(srcDir) {
  const projRoot = resolve(srcDir, "..");
  const files = ["tsconfig.json", "tsconfig.app.json", "jsconfig.json"].map((f) => join(projRoot, f));
  for (const f of files) {
    if (!existsSync(f)) continue;
    let raw = readFileSync(f, "utf8");
    // 去掉注释再匹配，tsconfig 允许注释
    raw = raw.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    if (/"@\/\*"\s*:/.test(raw) || /"@\/\*"/.test(raw)) return { ok: true, where: relative(process.cwd(), f) };
    try {
      const json = JSON.parse(raw);
      const paths = json?.compilerOptions?.paths ?? {};
      if (Object.keys(paths).some((k) => k.startsWith("@"))) {
        return { ok: true, where: relative(process.cwd(), f) };
      }
    } catch {
      /* 解析失败就按没找到处理，下面会提示 */
    }
  }
  for (const f of ["vite.config.ts", "vite.config.js", "vite.config.mjs"]) {
    const p = join(projRoot, f);
    if (!existsSync(p)) continue;
    const raw = readFileSync(p, "utf8");
    if (/"@"\s*:/.test(raw) || /'@'\s*:/.test(raw) || /"@\/"/.test(raw)) {
      return { ok: true, where: relative(process.cwd(), p) };
    }
  }
  return { ok: false };
}

const STYLE_ENTRY = `@import "tailwindcss";
@import "./tokens.css";
@import "./utilities.css";
@import "./table.css";
@import "./motion.css";
`;

function checkStyles(srcDir) {
  const stylesDir = join(srcDir, "styles");
  const entry = join(stylesDir, "main.css");
  if (!existsSync(entry)) return { missing: true, entry };
  const raw = readFileSync(entry, "utf8");
  const need = ["tokens.css", "utilities.css", "table.css", "motion.css"].filter(
    (f) => !raw.includes(f),
  );
  return { missing: false, entry, need };
}

/** `tailwind-merge@^3.7.2` / `@scope/pkg@1.0.0` → 包名。 */
function packageName(spec) {
  if (spec.startsWith("@")) return "@" + spec.slice(1).split("@")[0];
  return spec.split("@")[0];
}

function checkDeps(items) {
  const have = new Set();
  const pkgPath = join(process.cwd(), "package.json");
  if (existsSync(pkgPath)) {
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
    for (const k of Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })) have.add(k);
  }
  const want = new Set();
  for (const item of items.values()) {
    for (const d of item.dependencies ?? []) want.add(packageName(d));
  }
  return { missing: [...want].filter((n) => !have.has(n)) };
}

/* ---------- 命令 ---------- */

async function cmdList(opts) {
  const registry = resolveRegistry(opts);
  const index = await readJson(registry, "registry");
  const groups = [
    ["基础（自动随组件安装）", ["registry:lib", "registry:file"]],
    ["组件", ["registry:ui"]],
  ];
  for (const [label, types] of groups) {
    const list = index.items.filter((i) => types.includes(i.type));
    if (!list.length) continue;
    console.log(`\n${c.b(label)} ${c.dim(`(${list.length})`)}`);
    for (const i of list) {
      console.log(`  ${i.name.padEnd(16)} ${c.dim(i.title ?? "")}`);
    }
  }
  console.log(`\n${c.dim(`共 ${index.items.length} 项；qiguanui add <名字...>`)}\n`);
}

async function cmdInfo(name, opts) {
  const registry = resolveRegistry(opts);
  const { items, order } = await collect(registry, [name]);
  const item = items.get(name);
  console.log(`\n${c.b(item.name)}  ${c.dim(item.title ?? "")}`);
  if (item.description) console.log(`  ${item.description}`);
  console.log(`\n${c.b("文件")}`);
  for (const f of item.files ?? []) console.log(`  ${f.path}`);
  const deps = order.map((o) => o.name).filter((n) => n !== name);
  if (deps.length) console.log(`\n${c.b("会自动带上")} ${deps.join(", ")}`);
  for (const comp of item.meta?.api ?? []) {
    console.log(`\n${c.b(comp.component)}  ${c.dim(comp.file)}`);
    for (const p of comp.props) {
      const flag = p.required ? c.yellow(" 必填") : "";
      const def = p.default != null ? c.dim(` = ${p.default}`) : "";
      console.log(`  ${p.name.padEnd(18)} ${c.cyan(p.type)}${def}${flag}`);
    }
  }
  console.log();
}

async function cmdAdd(names, opts) {
  const registry = resolveRegistry(opts);
  if (opts.all) {
    const index = await readJson(registry, "registry");
    names = index.items.filter((i) => i.type === "registry:ui").map((i) => i.name);
  }
  const srcDir = resolve(opts.src);
  const { items, order } = await collect(registry, names);
  const writes = plan({ items, order }, srcDir);

  // 分两行说清楚「你要的」和「顺带带的」，比按拓扑序罗列好读
  const auto = order.map((o) => o.name).filter((n) => !names.includes(n));
  console.log(`\n${c.b("安装")} ${names.join("、")}`);
  if (auto.length) console.log(`${c.b("一并带上")} ${c.dim(auto.join("、"))} ${c.dim("（组件互相引用，缺一个会白屏）")}`);

  const exists = [];
  const fresh = [];
  for (const [dst, info] of writes) (existsSync(dst) ? exists : fresh).push([dst, info]);

  console.log(`\n${c.b(opts.dryRun ? "将写入" : "写入")} ${c.dim(`→ ${relative(process.cwd(), srcDir) || "."}/`)}`);
  for (const [dst] of fresh) console.log(`  ${c.green("+")} ${relative(process.cwd(), dst)}`);
  for (const [dst, info] of exists) {
    const mark = opts.overwrite ? c.yellow("~") : c.dim("-");
    const why = opts.overwrite ? "重写" : "已存在，跳过";
    console.log(`  ${mark} ${c.dim(relative(process.cwd(), dst))} ${c.dim(why)} ${c.dim(`(${info.from})`)}`);
  }

  if (!opts.dryRun) {
    for (const [dst, info] of fresh) {
      mkdirSync(dirname(dst), { recursive: true });
      writeFileSync(dst, info.content);
    }
    if (opts.overwrite) {
      for (const [dst, info] of exists) writeFileSync(dst, info.content);
    }
  }

  /* ---- 装完自检 ---- */

  const problems = [];
  const notes = [];

  const alias = checkAlias(srcDir);
  if (!alias.ok) {
    problems.push(
      `没找到 "@" 的路径别名。组件内部用 @/components/... 和 @/lib/cx 互相引用，\n` +
        `     在 vite.config.ts 里加：\n` +
        `       resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } }\n` +
        `     tsconfig.json 的 compilerOptions.paths 加 "@/*": ["./src/*"]`,
    );
  }

  const style = checkStyles(srcDir);
  if (!opts.dryRun) {
    if (style.missing) {
      mkdirSync(dirname(style.entry), { recursive: true });
      writeFileSync(style.entry, STYLE_ENTRY);
      notes.push(
        `已创建 ${relative(process.cwd(), style.entry)}，在你的入口文件里 import 它：\n` +
          `       import "./styles/main.css"`,
      );
    } else if (style.need.length) {
      problems.push(
        `${relative(process.cwd(), style.entry)} 少了 ${style.need.join("、")} 的 @import，\n` +
          `     顺序必须是 tokens → utilities → table → motion，少一个都会静默失效`,
      );
    }
  }

  const deps = checkDeps(items);
  if (deps.missing.length) {
    notes.push(`还缺 npm 依赖，执行：npm install ${deps.missing.join(" ")}`);
  }

  console.log();
  if (fresh.length || opts.overwrite) {
    const n = fresh.length + (opts.overwrite ? exists.length : 0);
    console.log(c.green(`✓ ${opts.dryRun ? "将写入" : "写入"} ${n} 个文件，来自 ${order.length} 个 registry 项`));
  } else {
    console.log(c.dim("没有新文件（全部已存在）。要覆盖请加 --overwrite"));
  }
  for (const n of notes) console.log(`\n${c.yellow("•")} ${n}`);
  for (const p of problems) console.log(`\n${c.red("✕")} ${p}`);
  console.log();

  if (deps.missing.length && opts.install && !opts.dryRun) {
    const { spawnSync } = await import("node:child_process");
    const r = spawnSync("npm", ["install", ...deps.missing.map((d) => d.replace(/@[^@]*$/, ""))], {
      stdio: "inherit",
    });
    if (r.status !== 0) process.exitCode = 1;
  }
  if (problems.length) process.exitCode = 1;
}

async function cmdIcons(keyword, opts) {
  const registry = resolveRegistry(opts);
  const item = await readJson(registry, "qingicon");
  const file = (item.files ?? []).find((f) => f.path.endsWith("icons.json"));
  if (!file) throw new Error("qingicon 里没有 icons.json");
  const all = Object.keys(JSON.parse(file.content));
  const hit = keyword ? all.filter((n) => n.toLowerCase().includes(keyword.toLowerCase())) : all;
  if (!hit.length) {
    console.log(`\n没有匹配 "${keyword}" 的图标。全部 ${all.length} 个用 qiguanui list-icons 看。\n`);
    process.exitCode = 1;
    return;
  }
  console.log(`\n${c.b(`图标 ${hit.length}/${all.length}`)} ${c.dim("传给 icon / leading-icon 时写字符串名字")}\n`);
  const width = Math.max(...hit.map((n) => n.length)) + 2;
  for (let i = 0; i < hit.length; i += 3) {
    console.log("  " + hit.slice(i, i + 3).map((n) => c.cyan(n.padEnd(width))).join(""));
  }
  console.log();
}

/* ---------- 入口 ---------- */

async function main() {
  const { opts, words } = parseArgs(process.argv.slice(2));
  if (opts.help || !words.length) {
    console.log(HELP);
    return;
  }
  const [cmd, ...rest] = words;
  if (cmd === "list") return cmdList(opts);
  if (cmd === "info") {
    if (!rest.length) throw new Error("info 需要一个组件名");
    return cmdInfo(rest[0], opts);
  }
  if (cmd === "add") {
    if (!rest.length && !opts.all) {
      throw new Error("add 需要组件名，例如 qiguanui add button；整套搬走用 add --all");
    }
    return cmdAdd(rest, opts);
  }
  if (cmd === "list-icons" || cmd === "icons") return cmdIcons(rest[0], opts);
  throw new Error(`不认识的命令：${cmd}（可用 add / list / info / list-icons）`);
}

main().catch((err) => {
  console.error(`\n${c.red("✕")} ${err.message}\n`);
  process.exit(1);
});
