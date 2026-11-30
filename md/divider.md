# 分隔线

横向或纵向的分隔线，可带文字标签。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/divider/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/divider.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/divider.json`
- 分组：数据展示

## 三种线型

`single` 是常规分隔；`double` 用在两个大区块之间，视觉重量更足；`fill` 是灰底实心条，用于把内容切成两组而不是单纯画一条线。

```tsx
<Divider variant="single">单线</Divider>
<Divider variant="double">双线</Divider>   {/* 章节之间的强分隔 */}
<Divider variant="fill">填充条</Divider>   {/* 灰底实心条，用于视觉分组 */}
```

## 带文字时的对齐

传了 `children` 就会在线中间插入文字，此时 `align` 决定文字位置。没有 children 时 align 不起作用。

```tsx
<Divider variant="single" align="start">左对齐</Divider>
<Divider variant="single" align="center">居中对齐</Divider>
<Divider variant="single" align="end">右对齐</Divider>
```

## Divider

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `"single" \| "double" \| "fill"` | "single" | 线型。 |
| `align` | `"start" \| "center" \| "end"` | "center" | 只在有 children 时生效。 |
| `children` | `ReactNode` | — | 线中的文字，可不传。 |
| `contentClassName` | `string` | — | 文字区的类名，例如加宽背景遮挡。 |
