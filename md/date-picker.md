# 日期选择

日历面板与输入框结合的日期选择，支持区间与快捷选项。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/date-picker/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/date-picker.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/date-picker.json`
- 分组：表单录入

## 日历面板

触发器与 Input 一致，点开是月历。值类型 CalendarDate，提交前用 toString() 转 YYYY-MM-DD。

```tsx
import { CalendarDate, type DateValue } from "@internationalized/date";

<DatePicker
  label="生效日期"
  defaultValue={new CalendarDate(2026, 9, 18)}
/>
```

## 必填与提示

`isRequired` 在标签后加星号，`hint` 渲染在触发器下方。与 `Input` 的对应属性完全一致，表单里能对齐。

```tsx
<DatePicker
  label="生效日期"
  hint="按自然日计算，节假日顺延"
  isRequired
/>
```

## 日期区间

区间用 `DateRangeCalendar`，不是给 `DatePicker` 传两个值。`visibleMonths` 为 1 时显示单月，默认 2 个月并排。

```tsx
import { DateRangeCalendar } from "@/components/base/date-picker/date-calendar";

const [range, setRange] = useState<{ start: DateValue; end: DateValue } | null>(null);

<DateRangeCalendar
  aria-label="统计区间"
  visibleMonths={1}
  value={range}
  onChange={setRange}
/>
```

## DatePicker

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `ReactNode` | — | 字段标签。 |
| `hint` | `ReactNode` | — | 下方提示。 |
| `defaultValue / value` | `CalendarDate \| null` | — | 受控与非受控二选一。 |
| `onChange` | `(value: CalendarDate \| null) => void` | — | 选择或清空时触发。 |
| `isRequired` | `boolean` | — | 标签加星号。 |
| `isDisabled` | `boolean` | — | 禁用态。 |
| `isOpen / onOpenChange` | `boolean / (v) => void` | — | 受控日历面板的开关。 |
