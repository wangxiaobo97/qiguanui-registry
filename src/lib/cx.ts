import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge 不认识我们的 text-* 文本样式（text-body-medium 等），
 * 会把它当文字颜色，和 text-text-primary 一起出现时被丢掉。
 * 这里显式登记，与 styles/tokens.css 里的 @theme 定义一一对应。
 */
const TEXT_FAMILIES = [
  "large-title",
  "display-1",
  "display-2",
  "display-3",
  "display-4",
  "title-1",
  "title-2",
  "title-3",
  "headline",
  "body",
  "body-2",
  "caption-1",
  "caption-2",
] as const;

const TEXT_WEIGHTS = ["regular", "medium", "semibold", "bold"] as const;

const TEXT_STYLE_SUFFIXES = TEXT_FAMILIES.flatMap((family) =>
  TEXT_WEIGHTS.map((weight) => `${family}-${weight}`),
);

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: TEXT_STYLE_SUFFIXES }],
    },
  },
});

export const cx = twMerge;
