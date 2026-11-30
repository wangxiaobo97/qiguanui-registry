# 时间选择

按时/分/秒段选择的时间输入，键盘方向键可逐段调整。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/time-field/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/time-field.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/time-field.json`
- 分组：表单录入

## 逐段输入的时间

时、分、秒三段可独立聚焦，↑↓ 调整、←→ 切换。值类型 Time，提交前 toString()。

```tsx
import { Time } from "@internationalized/date";

<TimeField label="回访时间" defaultValue={new Time(9, 30)} className="w-full" />
```

## 前置图标

`icon` 接受组件引用，与 `Input` 的 leadingIcon 同一套尺寸逻辑。它只是视觉提示，不承担交互。

```tsx
{/* 可给前置图标提示语义，例如闹钟 */}
<TimeField label="提醒时间" icon={QiTimer} defaultValue={new Time(8, 0)} className="w-full" />
```

## TimeField

继承 react-aria `TimeField`。

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `ReactNode` | — | 字段标签。 |
| `hint` | `ReactNode` | — | 下方提示；isInvalid 时作为错误文案。 |
| `defaultValue / value` | `Time \| null` | — | 值类型来自 @internationalized/date。 |
| `onChange` | `(value: Time \| null) => void` | — | 变化时触发。 |
| `hourCycle` | `12 \| 24` | 24 | 12 或 24 小时制。 |
| `size` | `"medium" \| "small"` | "medium" | 与 Input 同档位。 |
| `icon` | `ComponentType` | — | 前置图标组件引用。 |
