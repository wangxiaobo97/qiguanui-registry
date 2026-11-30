# 徽标

状态徽标与标签，含 Chip 与 StatusDot 两个同族变体，用于表达状态、分类与数量。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/badge/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/badge.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/badge.json`
- 分组：数据展示

## 徽标 Badge

用于**计数** ：尺寸小、等宽、没有语义色。颜色只有两档，因为它表达的只是「有没有」而不是「什么状态」。

```tsx
{/* 数量与计数：小、方、等宽 */}
<Badge>12</Badge>
<Badge color="primary">新</Badge>
```

## 标签 Chip

用于**状态与分类** ：9 种语义色 × 3 种尺寸档。颜色按业务含义固定（高风险用 rose、待处理用 yellow），不要按美观随意选。

```tsx
{/* 状态与分类：三种尺寸档 */}
<Chip color="rose">高风险</Chip>
<Chip variant="subtle" color="yellow">待处理</Chip>
<Chip variant="caption" color="neutral">草稿</Chip>
```

## 状态点 StatusDot

当标签文字已经说明了状态、只需要一个视觉锚点时用它。它不自带文字，必须与相邻文本一起出现，否则读屏用户拿不到任何信息。

```tsx
<StatusDot color="green" />   {/* 正常 */}
<StatusDot color="yellow" />  {/* 待处理 */}
<StatusDot color="indigo" />  {/* 进行中 */}
```

## Props

三个组件都是纯展示，没有行为属性。

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `Badge.color` | `"primary" \| "neutral"` | "neutral" | 只有两档：强调（蓝）与中性（灰）。 |
| `Chip.variant` | `"bold" \| "subtle" \| "caption"` | "bold" | 尺寸与字重档位；caption 最小，用于表格内。 |
| `Chip.color` | `ChipColor` | "neutral" | lime / rose / yellow / cyan / blue / purple / neutral / gray / soft，共 9 种。 |
| `StatusDot.color` | `"green" \| "yellow" \| "indigo"` | "green" | 三档状态色，带外发光晕圈。 |
| `className` | `string` | — | 三者都接受，用于微调外边距。 |
