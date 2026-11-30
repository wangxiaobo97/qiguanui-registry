# 标签组

可增删的标签集合，支持输入创建与键盘删除。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/tag-group/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/tag-group.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/tag-group.json`
- 分组：表单录入

## 可多选的标签集合

Chip 是只读状态标记，Tag 是可选中项。颜色沿用 Chip 的 9 种语义色。

```tsx
<TagGroup label="风险标签" selectionMode="multiple" defaultSelectedKeys={["fraud"]} className="w-full">
  <Tag id="fraud" color="rose">欺诈</Tag>
  <Tag id="aml" color="yellow">反洗钱</Tag>
  <Tag id="credit" color="blue">征信异常</Tag>
  <Tag id="note" color="soft">备注</Tag>
</TagGroup>
```

## 单选

selectionMode=single 为一组互斥标签，方向键组内移动。

```tsx
<TagGroup label="分类" selectionMode="single" className="w-full">
  <Tag id="a" color="lime">正常</Tag>
  <Tag id="b" color="rose">异常</Tag>
</TagGroup>
```

## TagGroup / Tag

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `TagGroup.label` | `ReactNode` | — | 组标签，读屏会关联到这组标签。 |
| `TagGroup.selectionMode` | `"none" \| "single" \| "multiple"` | "none" | none 时只展示不可选。 |
| `TagGroup.defaultSelectedKeys` | `Iterable<Key>` | — | 非受控初始选中。 |
| `TagGroup.onSelectionChange` | `(keys) => void` | — | 选中变化回调。 |
| `TagGroup.emptyState` | `ReactNode` | — | 没有标签时显示的内容。 |
| `Tag.id` | `Key` | — | 唯一标识。 |
| `Tag.color` | `ChipColor` | — | 与 Chip 同一套 9 种语义色。 |
| `Tag.icon` | `ComponentType` | — | 标签内前置图标。 |
