# 轮播

横向滑动的内容区，支持拖拽、分页点与前后按钮。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/carousel/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/carousel.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/carousel.json`
- 分组：导航与折叠

## 横向滑动的卡片流

支持拖拽、滚轮与键盘。每个子项必须包 `CarouselItem`，否则滑动计算的宽度会不对。卡片内容由你决定，组件只管轨道与吸附。

```tsx
<Carousel aria-label="能力概览" className="w-full">
  {cards.map((card) => (
    <CarouselItem key={card.title}>
      <div className="flex items-center gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-background-secondary-default">
          <card.icon className="size-5 text-foreground-icon-secondary" aria-hidden />
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="text-body-medium text-text-primary">{card.title}</span>
          <span className="text-caption-1-medium text-text-tertiary">{card.text}</span>
        </div>
      </div>
    </CarouselItem>
  ))}
</Carousel>
```

## 对齐与间距

`align` 决定吸附方式：`start` 让每张卡左缘对齐（读列表更顺），`center` 让卡片居中（单张卡时更像画廊）。`gap` 是毫秒级之外的像素间距。

```tsx
<Carousel aria-label="示例" align="center" gap={16} className="w-full">
  <CarouselItem>…</CarouselItem>
</Carousel>
```

## Carousel / CarouselItem

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `aria-label` | `string` | — | 轨道区名称。 |
| `showArrows` | `boolean` | true | 左右翻页按钮。 |
| `showDots` | `boolean` | true | 底部分页点。 |
| `align` | `"start" \| "center"` | "start" | 吸附对齐方式。 |
| `gap` | `number` | 12 | 卡片之间的像素间距。 |
| `CarouselItem` | `组件` | — | 每个子项都要包一层，不能直接放裸节点。 |
