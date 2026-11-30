# 树形视图

可展开折叠的层级列表，支持多选与拖拽排序。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/tree-view/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/tree-view.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/tree-view.json`
- 分组：数据展示

## 层级列表

嵌套结构直接靠 `TreeViewItem` 的 children 表达，不需要扁平化成数组。每项必须有 `id` 与 `label`，展开状态按 id 记录。

```tsx
<TreeView
  aria-label="数据结构"
  showGuides
  defaultExpandedKeys={["root", "customer"]}
  className="w-full"
>
  <TreeViewItem label="风险数据集" id="root">
    <TreeViewItem label="客户" id="customer">
      <TreeViewItem label="基础信息" id="customer-basic" />
      <TreeViewItem label="授信记录" id="customer-credit" />
    </TreeViewItem>
    <TreeViewItem label="交易" id="trade" />
  </TreeViewItem>
</TreeView>
```

## 层级引导线

`showGuides` 打开左侧竖线与缩进指示，深层结构更容易数清层级。层级浅（两层以内）时关掉更干净。

```tsx
<TreeView aria-label="结构" showGuides={false}>…</TreeView>
```

## 多选

selectionMode="multiple" 给每个节点渲染复选框，选中集合由 react-aria 管理。

```tsx
{/* 多选会为每个节点渲染复选框 */}
<TreeView aria-label="选择数据表" selectionMode="multiple" defaultExpandedKeys={["root"]}>
  <TreeViewItem label="风险数据集" id="root">
    <TreeViewItem label="客户" id="customer" />
    <TreeViewItem label="交易" id="trade" />
  </TreeViewItem>
</TreeView>
```

## 尺寸

sm 行高 32px、md 36px。目录树这类节点多的场景用 sm。

```tsx
{/* sm 行高 32px，md 36px；密集的目录树用 sm */}
<TreeView aria-label="目录" size="sm">…</TreeView>
```

## TreeView / TreeViewItem

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `TreeView.aria-label` | `string` | — | 树的名称。 |
| `TreeView.size` | `"sm" \| "md"` | "md" | 行高与字号档位。 |
| `TreeView.showGuides` | `boolean` | true | 层级引导线，默认开启。 |
| `TreeView.defaultExpandedKeys` | `Iterable<Key>` | — | 初始展开的节点 id。 |
| `TreeView.selectionMode` | `"none" \| "single" \| "multiple"` | "single" | 选中语义；multiple 会渲染复选框。 |
| `TreeViewItem.id` | `string` | — | 唯一标识。 |
| `TreeViewItem.label` | `string` | — | 节点文字。 |
| `TreeViewItem.icon / expandedIcon` | `ComponentType` | — | 收起 / 展开时分别显示的图标。 |
| `TreeViewItem.trailingContent` | `ReactNode` | — | 行尾附加内容，如计数或操作按钮。 |
