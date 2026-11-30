# 文字提示

悬停或聚焦时出现的简短说明，不承载交互元素。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/tooltip/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/tooltip.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/tooltip.json`
- 分组：浮层与反馈

## 一句话说明

只讲不可见的补充信息，**不承载交互元素**。里面的文字不会被读屏当作按钮名 —— 如果提示内容本身是操作入口，应该用 `Popover`。

```tsx
<TooltipTrigger delay={100}>
  <IconButton icon={QiInformation} size="small" aria-label="说明" />
  <Tooltip size="md">悬停或聚焦都会弹出，箭头自动跟随方位。</Tooltip>
</TooltipTrigger>
```

## 触发方式

悬停与键盘聚焦都会弹出。delay 默认 0，密集图标行调到 300-500。

```tsx
<TooltipTrigger delay={400}>
  <IconButton icon={QiInformation} size="small" aria-label="说明" />
  <Tooltip size="sm">延迟 400ms 后才出现</Tooltip>
</TooltipTrigger>
```

## Tooltip / TooltipTrigger

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `TooltipTrigger.delay` | `number` | 0 | 出现前的延迟毫秒数。 |
| `Tooltip.size` | `"sm" \| "md"` | "sm" | 12px / 14px 两档；md 适合稍长的说明。 |
| `Tooltip.showArrow` | `boolean` | true | 是否显示指向箭头，按方位换形。 |
| `children` | `ReactNode` | — | 提示文案，建议一句话、不超过 30 字。 |
