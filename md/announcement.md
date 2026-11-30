# 公告

带图标与关闭按钮的公告条，用于版本更新与重要提示。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/announcement/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/announcement.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/announcement.json`
- 分组：浮层与反馈

## 页面级公告条

放在页面顶部，用于整页范围的信息。actionLabel 给文字入口，onAction 接动作。

```tsx
<Announcement
  title="尚未接入真实数据源"
  description="当前台账为固定种子的示例数据，接入后请保留头像配色映射函数。"
  actionLabel="查看接入说明"
/>
```

## 可关闭与图标

`dismissible` 决定右上角有没有关闭按钮。给了 `icon` 会把默认图标 换掉，用于「版本发布」「安全通告」这类有明确语义的场景。

```tsx
{/* dismissible 给关闭按钮；用于一次性公告 */}
<Announcement
  icon={QiMedal}
  title="私有化部署"
  description="本仓库已断开官方 MCP，不再依赖上游组件库。"
  dismissible
/>
```

## Announcement

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` | `ReactNode` | — | 公告标题。 |
| `description` | `ReactNode` | — | 正文。 |
| `icon` | `ComponentType` | — | 替换默认图标。 |
| `actionLabel` | `ReactNode` | — | 右侧文字入口；不给则不渲染。 |
| `onAction` | `() => void` | — | 入口点击回调。 |
| `dismissible` | `boolean` | false | 是否显示关闭按钮。 |
| `onClose` | `() => void` | — | 关闭回调。 |
| `introDelay` | `number` | — | 入场动画延迟毫秒数。 |
