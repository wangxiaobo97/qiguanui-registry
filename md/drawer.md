# 抽屉

从侧边滑入的面板，适合承载表单与详情。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/drawer/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/drawer.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/drawer.json`
- 分组：浮层与反馈

## 从侧边滑入的面板

三段结构与 Modal 一致。内容用 render prop 拿到 close 函数。

```tsx
<DrawerTrigger>
  <Button variant="secondary">打开抽屉</Button>
  <Drawer placement="end">
    {({ close }) => (
      <>
        <DrawerHeader title="筛选条件" description="改动即时生效。" />
        <DrawerBody>
          <div className="flex flex-col gap-3 py-2">
            <Input aria-label="客户名称" placeholder="客户名称" />
            <Select aria-label="风险等级" placeholder="风险等级">
              <SelectItem id="high">高风险</SelectItem>
              <SelectItem id="mid">关注</SelectItem>
            </Select>
          </div>
        </DrawerBody>
        <DrawerFooter>
          <Button variant="secondary" onClick={close}>取消</Button>
          <Button onClick={close}>应用</Button>
        </DrawerFooter>
      </>
    )}
  </Drawer>
</DrawerTrigger>
```

## 方向与宽度

placement 四向：start / end / top / bottom。size 三档：sm / md / lg。

```tsx
<Drawer placement="bottom" size="md">
  {({ close }) => (…)}
</Drawer>
```

## Drawer 族

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `placement` | `"start" \| "end" \| "top" \| "bottom"` | "end" | 滑入方向。 |
| `size` | `"sm" \| "md" \| "lg"` | "md" | 面板宽度 / 高度档位。 |
| `children` | `ReactNode \| (props: { close }) => ReactNode` | — | 用 render prop 才能拿到 close。 |
| `DrawerHeader.title` | `ReactNode` | — | 标题，同时作为无障碍名称。 |
| `DrawerHeader.description` | `ReactNode` | — | 标题下的说明。 |
| `isDismissable` | `boolean` | true | 点遮罩是否关闭。 |
