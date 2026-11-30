# 数字输入

带加减步进按钮的数字输入，支持最小最大值、步长与键盘上下键。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/number-field/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/number-field.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/number-field.json`
- 分组：表单录入

## 带步进的数字输入

右侧上下箭头与键盘 ↑↓ 都能调整。外观与 `Input` 同源，并排放不会错位；`hideSteppers` 可把箭头收起来，退回纯数字输入。

```tsx
<NumberField label="额度（万元）" defaultValue={120} className="w-full" />
```

## 格式化显示

formatOptions 走浏览器数字格式化：百分比自动乘 100，货币带符号与千分位。

```tsx
{/* 百分比、货币这类用 formatOptions，不要自己在外面拼字符串 */}
<NumberField label="折扣" defaultValue={0.85} formatOptions={{ style: "percent" }} />
```

## 范围与步长

`minValue` / `maxValue` 会真正限制输入与箭头，不只是视觉提示；超出范围时组件自己回弹。

```tsx
<NumberField label="复核次数" defaultValue={3} minValue={1} maxValue={10} step={1} />
```

## NumberField

继承 react-aria `NumberField`。

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `ReactNode` | — | 字段标签。 |
| `hint` | `ReactNode` | — | 下方提示。 |
| `defaultValue / value` | `number` | — | 受控与非受控二选一。 |
| `minValue / maxValue` | `number` | — | 取值边界，会真的拦住输入。 |
| `step` | `number` | 1 | 箭头与方向键的步长。 |
| `formatOptions` | `Intl.NumberFormatOptions` | — | 百分比、货币等格式化。 |
| `hideSteppers` | `boolean` | false | 隐藏上下箭头。 |
| `size` | `"medium" \| "small"` | "medium" | 与 Input 同档位。 |
