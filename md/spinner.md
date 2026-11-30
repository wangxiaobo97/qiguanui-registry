# 加载指示

小尺寸的旋转加载标识，用于按钮内或区块加载。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/spinner/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/spinner.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/spinner.json`
- 分组：数据展示

## 五档尺寸

按钮内用 xs，输入框内用 sm，独立区块用 lg / xl。无 loading 语义，需在外层加 aria-busy。

```tsx
<Spinner size="xs" />   {/* 14px，按钮内 */}
<Spinner size="sm" />   {/* 16px */}
<Spinner size="md" />   {/* 20px，默认 */}
<Spinner size="lg" />   {/* 24px */}
<Spinner size="xl" />   {/* 32px，区块级加载 */}
```

## 去掉轨道

`track` 默认开，是一圈淡色底环，浅色背景上更好看；放在深色条或有色按钮里时关掉它，只留旋转弧。

```tsx
{/* 默认带淡色轨道；在深色背景上去掉轨道更干净 */}
<Spinner size="md" track={false} className="text-foreground-icon-secondary" />
```

## Spinner

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "xl"` | "md" | 14 / 16 / 20 / 24 / 32 px。 |
| `track` | `boolean` | true | 是否显示淡色底环。 |
| `className` | `string` | — | 常用改颜色：text-foreground-icon-secondary 等。 |
