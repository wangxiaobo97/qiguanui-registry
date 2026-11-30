# 骨架屏

内容加载前的占位块，保持布局不跳动。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/skeleton/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/skeleton.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/skeleton.json`
- 分组：数据展示

## 占位形状

占位形状与真实内容一致。头像用 shape=circle，文本用 SkeletonText，图表给固定高度。

```tsx
{/* 按真实内容的形状量出占位，不要统一用一个灰条 */}
<div className="flex w-full items-center gap-3">
  <Skeleton shape="circle" className="size-10 shrink-0" />
  <div className="w-full">
    <SkeletonText lines={2} />
  </div>
</div>
<Skeleton className="h-16 w-full" />
```

## 加载完成时切换

给 `isLoaded` 传 `true` 时，骨架淡出、children 淡入，在原地完成替换。它不会改变外层尺寸，所以不要用条件渲染整块替换。

```tsx
{/* isLoaded 到位后原地淡入，不换节点、不跳布局 */}
<Skeleton isLoaded={!isLoading}>
  <div>真实内容</div>
</Skeleton>
```

## Skeleton / SkeletonText

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `Skeleton.shape` | `"rect" \| "circle"` | "rect" | 占位形状；圆形要与方形尺寸一致。 |
| `Skeleton.isLoaded` | `boolean` | false | 置 true 后淡入 children。 |
| `Skeleton.className` | `string` | — | 尺寸由它给定（h-16 w-full 这类），组件本身不预设。 |
| `SkeletonText.lines` | `number` | 3 | 生成几行占位。 |
| `SkeletonText.lineClassName` | `string` | — | 每行的单行样式覆盖。 |
