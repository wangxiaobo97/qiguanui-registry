# 下拉菜单

带分组、分隔线与图标槽的动作菜单，支持多级与危险项。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/dropdown/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/dropdown.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/dropdown.json`
- 分组：浮层与反馈

## 动作菜单

触发器自定义，DropdownPopover 负责浮层。DropdownGroup 分组，DropdownDivider 分隔。

```tsx
<Dropdown>
  <DropdownTrigger className="flex items-center gap-2 rounded-2lg bg-background-secondary-default px-3 py-2 text-body-medium text-text-primary">
    <QiMoreVert className="size-4" aria-hidden />
    行操作
  </DropdownTrigger>

  <DropdownPopover aria-label="行操作">
    <DropdownGroup label="编辑">
      <DropdownItem>
        <QiPencil className="size-4 shrink-0" aria-hidden />
        编辑
      </DropdownItem>
      <DropdownItem>
        <QiShare className="size-4 shrink-0" aria-hidden />
        分享
      </DropdownItem>
    </DropdownGroup>

    <DropdownDivider />

    <DropdownItem selected>
      <QiSelect className="size-4 shrink-0" aria-hidden />
      标记为已闭环
    </DropdownItem>
    <DropdownItem>
      <QiDeleteTrash className="size-4 shrink-0 text-danger-main" aria-hidden />
      <span className="text-danger-main">删除</span>
    </DropdownItem>
  </DropdownPopover>
</Dropdown>
```

## 危险项与选中态

危险项把文字与图标染成 text-danger-main。selected 表示当前已处于该状态，项前显示勾。

```tsx
<DropdownItem selected>已选中的项</DropdownItem>

<DropdownItem>
  <QiDeleteTrash className="size-4 shrink-0 text-danger-main" aria-hidden />
  <span className="text-danger-main">删除</span>
</DropdownItem>
```

## Dropdown 族

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `Dropdown.isOpen / onOpenChange` | `boolean / (v) => void` | — | 受控开关，不传则内部自管。 |
| `DropdownTrigger` | `组件` | — | 触发器容器，内部放你自己的按钮或图标。 |
| `DropdownPopover.aria-label` | `string` | — | 菜单名称，读屏进入菜单时先念它。 |
| `DropdownGroup.label` | `string` | — | 分组标题，渲染为不可点的说明行。 |
| `DropdownItem.selected` | `boolean` | false | 显示勾选标记，表示当前已处于该状态。 |
| `DropdownItem.onSelect` | `() => void` | — | 选中回调。 |
| `DropdownDivider` | `组件` | — | 分组之间的分隔线。 |
