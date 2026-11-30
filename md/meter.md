# 量表

带阈值刻度的用量表，用于容量、额度这类有上限的指标。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/meter/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/meter.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/meter.json`
- 分组：数据展示

## 已知区间里的一个量

Progress 表示完成度（到 100% 结束），Meter 表示有上限的资源用量（存储、席位、配额）。

```tsx
<Meter label="存储用量" value={72} tone="warning" className="w-full" />
<Meter label="席位占用" value={18} maxValue={20} tone="error" className="w-full" />
```

## 配色表达水位

`tone` 不是装饰：accent 是正常水位，warning 表示接近上限，error 表示已超或即将不可用。不要为了好看把正常状态的表做成红色。

```tsx
<Meter label="接口配额" value={320} maxValue={1000} tone="accent" className="w-full" />
```

## Meter

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `ReactNode` | — | 指标名称，渲染在轨道上方。 |
| `value` | `number` | — | 当前值；与 maxValue 一起决定比例。 |
| `maxValue` | `number` | 100 | 上限值。 |
| `tone` | `"accent" \| "success" \| "warning" \| "error"` | "accent" | 水位色，按实际状态选。 |
| `description` | `ReactNode` | — | 标签下方的补充说明。 |
| `showValueLabel` | `boolean` | true | 是否显示当前值。 |
| `size` | `"sm" \| "md" \| "lg"` | "md" | 轨道粗细档位。 |
