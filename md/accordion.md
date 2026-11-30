# 折叠面板

可展开收起的若干区块，支持单开与多开模式。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/accordion/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/accordion.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/accordion.json`
- 分组：导航与折叠

## 多开模式

allowsMultipleExpanded 允许多个同时展开。title 与 description 组成标题区，收起时 description 仍可见。

```tsx
<Accordion className="w-full" allowsMultipleExpanded defaultExpandedKeys={["a"]}>
  <AccordionItem id="a" title="风控规则" description="共 12 条，6 条启用">
    规则按命中次数排序，灰度中的规则单独标出。
  </AccordionItem>
  <AccordionItem id="b" title="名单库" description="3 个名单同步中">
    黑名单即时生效，白名单每小时同步一次。
  </AccordionItem>
</Accordion>
```

## 手风琴模式

不给 `allowsMultipleExpanded` 时同时只展开一个：展开新的会自动收起旧的。适合内容较长、用户一次只关心一个区块的情况。

```tsx
{/* 不给 allowsMultipleExpanded 就是手风琴：同时只展开一个 */}
<Accordion className="w-full">
  <AccordionItem id="a" title="区块一">内容</AccordionItem>
  <AccordionItem id="b" title="区块二">内容</AccordionItem>
</Accordion>
```

## 三种分隔样式

`divided` 条目间一条线（默认）；`contained` 整体一个描边容器；`separated` 每条独立成块、间距更大。

```tsx
{/* divided 默认：条目之间一条分隔线 */}
<Accordion variant="divided">…</Accordion>

{/* contained：整体一个描边容器，适合嵌在卡片里 */}
<Accordion variant="contained">…</Accordion>

{/* separated：每条独立成块，间距更多 */}
<Accordion variant="separated">…</Accordion>
```

## 加号指示器

indicator="plus" 把箭头换成加号，用于「展开更多」语境的列表。

```tsx
{/* 指示器换成加号，适合「添加 / 展开更多」语境的列表 */}
<Accordion indicator="plus">…</Accordion>
```

## Accordion / AccordionItem

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `Accordion.allowsMultipleExpanded` | `boolean` | false | 是否允许多个同时展开。 |
| `Accordion.defaultExpandedKeys` | `Iterable<Key>` | — | 初始展开项。 |
| `Accordion.variant` | `"divided" \| "contained" \| "separated"` | "divided" | 分隔样式。 |
| `Accordion.indicator` | `"chevron" \| "plus"` | "chevron" | 展开指示器形态。 |
| `AccordionItem.id` | `Key` | — | 唯一标识，展开状态靠它记录。 |
| `AccordionItem.title` | `ReactNode` | — | 标题行。 |
| `AccordionItem.description` | `ReactNode` | — | 标题下的摘要，收起时也可见。 |
| `AccordionItem.headingLevel` | `2 \| 3 \| 4 \| 5 \| 6` | 3 | 标题的语义层级，影响读屏大纲。 |
