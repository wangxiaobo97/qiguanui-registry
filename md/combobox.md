# 组合框

可输入过滤的下拉选择，适合选项较多且需要检索的场景。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/combobox/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/combobox.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/combobox.json`
- 分组：表单录入

## 可输入的下拉

选项多到需要检索时用它替代 `Select`：输入即过滤，键盘上下键选，回车确认。触发器外观与 `Input` 一致，所以两者能并排出现在同一个表单里。

```tsx
<ComboBox label="归属部门" placeholder="选择或输入" className="w-full">
  <ComboBoxItem id="risk">风险管理部</ComboBoxItem>
  <ComboBoxItem id="data">数据分析组</ComboBoxItem>
  <ComboBoxItem id="ops">运营支持组</ComboBoxItem>
</ComboBox>
```

## 空结果提示

`emptyMessage` 在过滤后没有匹配项时显示。不写的话会是一个空浮层，用户会以为组件卡住了。

```tsx
<ComboBox
  label="客户名称"
  placeholder="输入后筛选"
  emptyMessage="没有匹配的客户"
  className="w-full"
>
  <ComboBoxItem id="a">示例客户 A</ComboBoxItem>
  <ComboBoxItem id="b">示例客户 B</ComboBoxItem>
</ComboBox>
```

## ComboBox

继承 react-aria `ComboBox`。

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `ReactNode` | — | 字段标签，与 Input 的 label 同义。 |
| `hint` | `ReactNode` | — | 下方提示。 |
| `placeholder` | `string` | — | 未选择时的占位文本。 |
| `emptyMessage` | `ReactNode` | — | 过滤无结果时的提示。 |
| `size` | `"medium" \| "small"` | "medium" | 与 Input 同档位。 |
| `leadingIcon` | `ComponentType` | — | 前置图标组件引用。 |
| `items / children` | `Iterable<T> / (item) => ReactNode` | — | 数据驱动时用 items + 渲染函数。 |
| `popoverClassName` | `string` | — | 浮层类名，例如约束宽度。 |
