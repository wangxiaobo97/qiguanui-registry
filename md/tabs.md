# 标签页

页内视图切换，含下划线式与胶囊式（PillTab）两种形态。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/tabs/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/tabs.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/tabs.json`
- 分组：导航与折叠

## 标签页 Tabs

Tabs → TabList → Tab / TabPanel 成套使用，Tab 与 TabPanel 的 id 要对应。

```tsx
<Tabs defaultSelectedKey="detail">
  <TabList aria-label="规则详情">
    <Tab id="detail" icon={QiFileText}>详情</Tab>
    <Tab id="timeline" icon={QiTimer} count={6}>时间线</Tab>
    <Tab id="files" icon={QiFolderOpen} count={3}>附件</Tab>
  </TabList>

  <TabPanel id="detail">详情内容</TabPanel>
  <TabPanel id="timeline">时间线内容</TabPanel>
  <TabPanel id="files">附件列表</TabPanel>
</Tabs>
```

## 胶囊切换 PillTab

外壳是 role=group，按钮用 aria-pressed 表达选中。用于筛选视图，没有 TabPanel。

```tsx
const [view, setView] = useState("all");

<PillTabList aria-label="视图切换">
  <PillTab isSelected={view === "all"} onSelect={() => setView("all")}>全部</PillTab>
  <PillTab isSelected={view === "mine"} onSelect={() => setView("mine")}>我的</PillTab>
  <PillTab isSelected={view === "todo"} onSelect={() => setView("todo")}>待办</PillTab>
</PillTabList>
```

## Props

Tabs 继承 react-aria 的 Tabs；PillTab 是受控按钮，没有内部状态。

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `Tab.id` | `Key` | — | 与对应 TabPanel 的 id 一致，否则内容不显示。 |
| `Tab.icon` | `ComponentType` | — | 标签左侧图标组件引用。 |
| `Tab.count` | `number` | — | 标签右侧的数量徽标，0 时不显示。 |
| `Tabs.defaultSelectedKey` | `Key` | — | 非受控时的初始选中项。 |
| `Tabs.selectedKey / onSelectionChange` | `Key / (key) => void` | — | 受控用法，二选一。 |
| `PillTab.isSelected` | `boolean` | — | 受控选中态；组件没有内部状态。 |
| `PillTab.onSelect` | `() => void` | — | 点击回调，自己更新状态。 |
| `PillTab.variant` | `"blue" \| "gray"` | "blue" | 指示块配色。 |
