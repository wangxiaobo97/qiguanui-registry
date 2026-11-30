# 右键菜单

在指定区域内右键唤出的上下文动作菜单。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/context-menu/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/context-menu.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/context-menu.json`
- 分组：浮层与反馈

## 右键菜单

右键、长按、Shift+F10 均可打开。后两种是键盘与触屏的唯一入口。

```tsx
<ContextMenuTrigger>
  <div className="flex w-full items-center justify-between rounded-xl border border-dashed border-border-button-default px-3 py-2.5">
    <span className="text-body-regular text-text-secondary">在框内点右键</span>
    <Chip variant="subtle" color="gray">Shift+F10</Chip>
  </div>

  <ContextMenu aria-label="文件操作">
    <ContextMenuItem id="rename" icon={QiPencil} shortcut="⌘R">重命名</ContextMenuItem>
    <ContextMenuItem id="copy" icon={QiCopy} shortcut="⌘C">复制</ContextMenuItem>
    <ContextMenuSeparator />
    <ContextMenuItem id="delete" icon={QiDeleteTrash} variant="danger">删除</ContextMenuItem>
  </ContextMenu>
</ContextMenuTrigger>
```

## 危险项

variant=danger 把文字与图标转成危险色，通常配 ContextMenuSeparator 与上方隔开。

```tsx
<ContextMenuSeparator />
<ContextMenuItem id="delete" icon={QiDeleteTrash} variant="danger">删除</ContextMenuItem>
```

## ContextMenu 族

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `ContextMenuTrigger.children` | `ReactNode` | — | 热区内容；菜单作为第二个子节点放在同一层。 |
| `ContextMenu.aria-label` | `string` | — | 菜单名称。 |
| `ContextMenuItem.id` | `Key` | — | 唯一标识，用于 onAction 分辨点了哪项。 |
| `ContextMenuItem.icon` | `ComponentType` | — | 前置图标组件引用。 |
| `ContextMenuItem.shortcut` | `string` | — | 右侧快捷键提示，纯展示。 |
| `ContextMenuItem.variant` | `"default" \| "danger"` | "default" | 危险项用 danger。 |
| `ContextMenuSubmenu` | `组件` | — | 二级菜单，label 为父项文字。 |
