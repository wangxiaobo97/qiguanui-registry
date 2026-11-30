# 分段控件

多个互斥视图的切换开关，带滑动指示块。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/segmented-control/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/segmented-control.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/segmented-control.json`
- 分组：表单录入

## 视图切换

选中项用一个滑动的底块表示，比 `Tabs` 更轻、不承载内容面板。适合「同一份数据的两种呈现」（标准/紧凑、列表/卡片）。

```tsx
const [density, setDensity] = useState("md");

<SegmentedControl
  aria-label="表格密度"
  selectedKeys={new Set([density])}
  onSelectionChange={(keys) => {
    const next = [...keys][0];
    if (next) setDensity(String(next));
  }}
>
  <SegmentedControlItem id="md">标准</SegmentedControlItem>
  <SegmentedControlItem id="sm">紧凑</SegmentedControlItem>
</SegmentedControl>
```

## 两种形态

`solid` 有独立底块，视觉重量更足，用于页面级切换；`plain` 只有文字与分隔线，更轻，用于工具栏内。

```tsx
{/* solid 有底块，plain 只有文字与分隔线 */}
<SegmentedControl aria-label="视图" variant="solid" defaultSelectedKeys={["list"]}>
  <SegmentedControlItem id="list">列表</SegmentedControlItem>
  <SegmentedControlItem id="grid">卡片</SegmentedControlItem>
</SegmentedControl>
```

## SegmentedControl

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `aria-label` | `string` | — | 这组切换的名称。 |
| `variant` | `"solid" \| "plain"` | "solid" | 有底块 / 仅文字与分隔线。 |
| `selectedKeys` | `Set<Key>` | — | 受控选中项，Set 类型。 |
| `onSelectionChange` | `(keys: Set<Key>) => void` | — | 取 [...keys][0] 得到当前项。 |
| `defaultSelectedKeys` | `Iterable<Key>` | — | 非受控初始值。 |
| `SegmentedControlItem.id` | `Key` | — | 每项的唯一标识。 |
