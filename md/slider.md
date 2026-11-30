# 滑块

在连续或分段区间内取值，可单值也可双端区间。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/slider/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/slider.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/slider.json`
- 分组：表单录入

## 单值滑块

`formatValue` 决定数值的显示文案（百分号、单位都在这里加），但不要用它做 四舍五入以外的换算。

```tsx
<Slider
  aria-label="命中阈值"
  label="命中阈值"
  defaultValue={62}
  minValue={0}
  maxValue={100}
  formatValue={(value) => `${value}%`}
/>
```

## 区间滑块

双端取值用 `RangeSlider`，值是数组。`thumbLabels` 必须给两个名字，读屏才知道当前拖的是下限还是上限。

```tsx
<RangeSlider
  aria-label="金额区间（万元）"
  label="金额区间（万元）"
  defaultValue={[20, 80]}
  minValue={0}
  maxValue={100}
  thumbLabels={["下限", "上限"]}
  formatValue={(value) => `${value}`}
/>
```

## Slider / RangeSlider

继承 react-aria `Slider`。

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `ReactNode` | — | 控件上方标签。给了就不必再写 aria-label。 |
| `minValue / maxValue` | `number` | 0 / 100 | 取值区间。 |
| `step` | `number` | 1 | 步长。 |
| `defaultValue / value` | `number 或 [number, number]` | — | 单值与区间两种形态；受控非受控二选一。 |
| `formatValue` | `(v) => string` | — | 数值的显示文案，单位与百分号在这里加。 |
| `thumbLabels` | `[string, string]` | — | RangeSlider 必填，两个滑块的名称。 |
