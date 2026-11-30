# 复选框

支持单选、多选与半选（indeterminate）状态，含独立的分组用法。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/checkbox/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/checkbox.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/checkbox.json`
- 分组：表单录入

## 基础用法

children 为可见标签，点击文字可切换。受控用 isSelected + onChange，非受控用 defaultSelected。

```tsx
<Checkbox defaultSelected>自动派单</Checkbox>
<Checkbox>命中后通知责任人</Checkbox>
<Checkbox isDisabled>灰度规则（暂不支持）</Checkbox>
```

## 半选

`isIndeterminate` 用于「全选」父项：子项有的选有的没选时，父项显示一条横线而不是勾。它只是视觉状态，实际值仍由你自己的状态决定。

```tsx
{/* 部分选中：父项用它表达「子项有的选有的没选」 */}
<Checkbox isIndeterminate>部分规则已启用</Checkbox>
```

## 尺寸

两档：md 20px 方框（默认）、sm 16px。表格行内与紧凑列表用 sm，表单里用 md。

```tsx
<Checkbox size="md">默认（md，20px 方框）</Checkbox>
<Checkbox size="sm">紧凑（sm，16px 方框）</Checkbox>
```

## Checkbox

继承 react-aria `Checkbox` 的属性。

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` | `ReactNode` | — | 可见标签，点击文字同样切换。 |
| `size` | `"sm" \| "md"` | "md" | 16 / 20 px 方框。 |
| `isSelected / defaultSelected` | `boolean` | — | 受控与非受控二选一。 |
| `onChange` | `(isSelected: boolean) => void` | — | 参数是布尔值。 |
| `isIndeterminate` | `boolean` | — | 半选状态，只影响视觉。 |
| `isDisabled` | `boolean` | — | 禁用态。 |
