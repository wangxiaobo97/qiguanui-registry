# 表格

基础表格与排序、选择、空状态配合使用；功能全开的台账见 data-table 的完整示例。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/table/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/table.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/table.json`
- 分组：数据展示

## 基础表格

六个部件：Table、TableHeader / TableBody、TableColumn / TableRow、TableCell。行首列给 isRowHeader。

```tsx
<Table aria-label="规则列表">
  <TableHeader>
    <TableColumn isRowHeader>规则名称</TableColumn>
    <TableColumn>等级</TableColumn>
    <TableColumn>更新时间</TableColumn>
  </TableHeader>
  <TableBody>
    <TableRow id="1">
      <TableCell>大额转账二次核验</TableCell>
      <TableCell><Chip color="rose">高</Chip></TableCell>
      <TableCell>2026-11-12 14:30</TableCell>
    </TableRow>
    <TableRow id="2">
      <TableCell>异地登录提醒</TableCell>
      <TableCell><Chip color="yellow">中</Chip></TableCell>
      <TableCell>2026-11-10 09:15</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

## 尺寸

两档：md 48px 行高（默认）、sm 40px。选择依据是**信息密度**，不是页面位置。

```tsx
{/* md 48px 行高（默认） */}
<Table aria-label="规则列表" size="md">…</Table>

{/* sm 40px 行高，用于信息密度高的场景 */}
<Table aria-label="规则列表" size="sm">…</Table>
```

## 多选

给 `Table` 加 `selectionMode="multiple"`，行首与表头各放一个 `Checkbox slot="selection"`。选中状态读 `onSelectionChange`。

```tsx
<Table aria-label="规则列表" selectionMode="multiple">
  <TableHeader>
    <TableColumn><Checkbox slot="selection" /></TableColumn>
    <TableColumn isRowHeader>规则名称</TableColumn>
  </TableHeader>
  <TableBody>
    <TableRow id="1">
      <TableCell><Checkbox slot="selection" /></TableCell>
      <TableCell>大额转账二次核验</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

## 空状态

给 `TableBody` 传 `renderEmptyState`，数据为空时渲染它，而不是留一片空白。

```tsx
<TableBody
  renderEmptyState={() => (
    <div className="flex h-40 items-center justify-center text-body-medium text-text-tertiary">
      没有匹配的规则
    </div>
  )}
>
  {rows.map(…)}
</TableBody>
```

## 功能全开的完整示例

行选择、采购状态 / 产品 / 地区三维筛选、按列排序、分页与行操作全部打开。这不是另一个组件，而是用上面这些原子件拼出来的一份参考实现 —— 抄它比从零试参数快。

```tsx
npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/data-table.json
```

## 它和 RecordTable 不是一回事

Table 是纯展示组件，无排序筛选分页。台账页直接用 RecordTable。

## Table

继承 react-aria `Table` 的属性。

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `size` | `"md" \| "sm"` | "md" | 48 / 40 px 行高。 |
| `aria-label` | `string` | — | 表格的可访问名称；没有可见标题时必须给。 |
| `containerClassName` | `string` | — | 外层滚动容器的类名，例如限制最大高度。 |
| `TableColumn.isRowHeader` | `boolean` | — | 标记行首列，读屏会把它读作该行标题。 |
| `TableRow.id` | `Key` | — | 动态数据必须给唯一 key，选择与展开都依赖它。 |
| `selectionMode / onSelectionChange` | `react-aria 属性` | — | 需要多选时传给 Table，行会渲染复选框。 |
