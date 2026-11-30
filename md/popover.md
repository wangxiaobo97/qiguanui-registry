# 气泡层

锚定在触发元素旁的浮层容器，是下拉、菜单与提示的底座。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/popover/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/popover.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/popover.json`
- 分组：浮层与反馈

## 锚定浮层

PopoverTrigger 包住触发器与浮层，位置自动计算，靠近边缘会翻转。showArrow 显示箭头。

```tsx
<PopoverTrigger>
  <Button variant="secondary">分享</Button>
  <Popover showArrow>
    <PopoverHeader title="分享看板" description="拿到链接的人只能查看，不能改。" />
    <div className="p-3 pt-1">
      <Input aria-label="分享链接" defaultValue="qiguan.app/s/9f2c" />
    </div>
  </Popover>
</PopoverTrigger>
```

## 受控打开

默认点外部就关。需要「点确定才关」时改受控：给 `isOpen` 与 `onOpenChange`，在浮层里的按钮回调中自己关。

```tsx
{/* 受控：自己做开关，用于「点确定后才关」的场景 */}
<PopoverTrigger isOpen={open} onOpenChange={setOpen}>
  <Button>筛选</Button>
  <Popover>…</Popover>
</PopoverTrigger>
```

## Popover / PopoverTrigger

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `PopoverTrigger.isOpen / onOpenChange` | `boolean / (v) => void` | — | 受控开关；不传则内部自管。 |
| `Popover.showArrow` | `boolean` | false | 是否显示指向触发器的小箭头。 |
| `PopoverHeader.title` | `ReactNode` | — | 浮层标题。 |
| `PopoverHeader.description` | `ReactNode` | — | 标题下方说明。 |
| `Popover.className / dialogClassName` | `string` | — | 分别作用于外层与浮层本体。 |
| `PopoverFooter` | `组件` | — | 操作条，靠右对齐。 |
