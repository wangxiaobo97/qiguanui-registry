import tokensCss from "@/styles/tokens.css?raw";

/**
 * 基础规范的数据直接读 tokens.css，不在这里手抄一份。
 *
 * 手抄的代价是「文档写着 14px、实际早改成 13px」这种错，而且没人会发现 ——
 * 页面与代码对不上时，读者只会怀疑组件。这里用 `?raw` 把源文件原文拿进来，
 * 在模块加载时解析一次，token 改完刷新页面就同步了。
 *
 * 只取**第一处**定义：tokens.css 后段有 `.dark` 覆盖与别名区，同一个变量会
 * 出现两三次，后出现的不是「更新值」，是另一套条件下的值。
 */

function firstDefinitions(source: string, prefix: string) {
  const pattern = new RegExp(`--${prefix}-([a-z0-9-]+):\\s*([^;]+);`, "g");
  const found = new Map<string, string>();
  for (const match of source.matchAll(pattern)) {
    if (!found.has(match[1])) found.set(match[1], match[2].trim());
  }
  return found;
}

export interface Swatch {
  /** 去掉 --color- 前缀的变量名，用作色块下方那行标签 */
  name: string;
  /** 完整变量名，色块用 var() 实时渲染 */
  token: string;
  /** 变量指向的基础色，鼠标悬停时给个交代 */
  value: string;
}

export interface SwatchGroup {
  title: string;
  description: string;
  items: Swatch[];
}

const COLORS = firstDefinitions(tokensCss, "color");

/** 变量名里的数字要按数值排（gray-50 / gray-100 / gray-900），字符串排会把 900 排到 100 前面。 */
function natural(a: string, b: string) {
  const split = (value: string) => value.split(/(-)?(\d+)/).filter(Boolean);
  const pa = split(a);
  const pb = split(b);
  for (let i = 0; i < Math.min(pa.length, pb.length); i += 1) {
    const na = Number(pa[i]);
    const nb = Number(pb[i]);
    if (!Number.isNaN(na) && !Number.isNaN(nb) && na !== nb) return na - nb;
    if (pa[i] !== pb[i]) return pa[i] < pb[i] ? -1 : 1;
  }
  return pa.length - pb.length;
}

function group(prefix: string, title: string, description: string): SwatchGroup {
  const items = [...COLORS]
    .filter(([name]) => name.startsWith(prefix))
    .map(([name, value]) => ({ name, token: `--color-${name}`, value }))
    .sort((a, b) => natural(a.name, b.name));
  return { title, description, items };
}

/**
 * 分组顺序照参考站：语义层在前（改主题只动这一层），基础色阶在后。
 * 只列这 10 组，是为了让「281 个变量」这件事有可读的入口 —— 全量摊开没人看得完。
 */
export const COLOR_GROUPS: SwatchGroup[] = [
  group("background-", "表面 Surface", "卡片、面板、页面底色的层级。primary 最亮，按数值逐级加深表示层级下沉。"),
  group("text-", "文字 Text", "按重要性分档：primary 正文、secondary 辅助说明、tertiary 弱化信息。"),
  group("foreground-", "前景 Foreground", "图标与文字共用的前景色，语义与 text 平行。"),
  group("border-", "边框 Border", "控件描边与分隔线。button-* 用于可交互控件，其余用于静态分隔。"),
  group("separator-", "分隔 Separator", "纯结构分隔线，不表达状态。"),
  group("status-", "状态 Status", "业务状态色，成对使用 background + text，不要只取其中一个。"),
  group("button-", "按钮 Button", "按钮自身的底色与描边，按下与悬停各一档。"),
  group("accent-", "强调 Accent", "主强调色的完整色阶，50 到 900；组件里只该用语义层，这一组是给语义层引用的。"),
  group("gray-", "中性色阶 Gray", "所有中性色的来源，语义层大多指向这里。"),
  group("blue-", "蓝色阶 Blue", "信息与链接色阶。"),
  group("red-", "红色阶 Red", "错误与危险动作色阶。"),
  group("orange-", "橙色阶 Orange", "警示色阶，介于红与琥珀之间。"),
  group("amber-", "琥珀色阶 Amber", "待处理与提醒色阶。"),
  group("emerald-", "翠绿色阶 Emerald", "成功与已就绪色阶。"),
  group("violet-", "紫色阶 Violet", "分隔与辅助标识色阶。"),
].filter((item) => item.items.length > 0);

/** 全量变量数（含 chart / calendar / docs 这些没单独分组的），页面上用来交代口径。 */
export const COLOR_TOTAL = COLORS.size;

export interface TypeStep {
  /** 完整类名，比如 text-body-medium */
  className: string;
  size: string;
  lineHeight: string;
  letterSpacing: string;
  weight: string;
}

export interface TypeFamily {
  key: string;
  title: string;
  steps: TypeStep[];
}

const FAMILY_TITLES: Record<string, string> = {
  "large-title": "特大标题",
  "display-1": "展示文字 1",
  "display-2": "展示文字 2",
  "display-3": "展示文字 3",
  "display-4": "展示文字 4",
  "title-1": "标题 1",
  "title-2": "标题 2",
  "title-3": "标题 3",
  headline: "小标题",
  body: "正文",
  "body-2": "正文 2",
  "caption-1": "说明文字 1",
  "caption-2": "说明文字 2",
};

const WEIGHT_ORDER = ["regular", "medium", "semibold", "bold"];

/**
 * --text-<族>-<字重> 是一个四件套：字号、行高、字距、字重。Tailwind v4 把
 * `--text-x--line-height` 这类后缀变量收在同一个工具类里，所以解析时要按
 * 「基准名 + 后缀」配对，不能把 `--text-body-medium--line-height` 当成一个类。
 */
const TYPE_FAMILIES: TypeFamily[] = (() => {
  const base = new Map<string, string>();
  const extra = new Map<string, Record<string, string>>();
  const pattern = /--text-([a-z0-9-]+?)(?:--(line-height|letter-spacing|font-weight))?:\s*([^;]+);/g;

  for (const match of tokensCss.matchAll(pattern)) {
    const [, name, prop, value] = match;
    const trimmed = value.trim();
    if (!prop) {
      if (!base.has(name)) base.set(name, trimmed);
      continue;
    }
    if (!extra.has(name)) extra.set(name, {});
    const store = extra.get(name)!;
    if (!store[prop]) store[prop] = trimmed;
  }

  const families = new Map<string, TypeStep[]>();
  for (const [name, size] of base) {
    const parts = name.split("-");
    const weight = parts.at(-1)!;
    if (!WEIGHT_ORDER.includes(weight)) continue;
    const family = parts.slice(0, -1).join("-");
    const meta = extra.get(name) ?? {};
    const list = families.get(family) ?? [];
    list.push({
      className: `text-${name}`,
      size,
      lineHeight: meta["line-height"] ?? "—",
      letterSpacing: meta["letter-spacing"] ?? "0",
      weight: meta["font-weight"] ?? "400",
    });
    families.set(family, list);
  }

  return Object.keys(FAMILY_TITLES)
    .filter((key) => families.has(key))
    .map((key) => ({
      key,
      title: FAMILY_TITLES[key],
      steps: families
        .get(key)!
        .sort((a, b) => WEIGHT_ORDER.indexOf(a.className.split("-").at(-1)!) - WEIGHT_ORDER.indexOf(b.className.split("-").at(-1)!)),
    }));
})();

export { TYPE_FAMILIES };

/** 52 个档位，页面顶部那句「13 个字号族、52 个档位」用它算，别写死。 */
export const TYPE_STEP_TOTAL = TYPE_FAMILIES.reduce((sum, family) => sum + family.steps.length, 0);

/** rem → px，按 16px 根字号换算；返回整数便于阅读。 */
export function toPx(value: string) {
  if (!value.endsWith("rem")) return value;
  return `${Math.round(Number.parseFloat(value) * 16)}px`;
}
