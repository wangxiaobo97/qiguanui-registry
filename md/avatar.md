# 头像

单人或多人的头像，支持图片、首字母回退与堆叠。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/avatar/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/avatar.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/avatar.json`
- 分组：数据展示

## 尺寸与配色

四档尺寸 xs 24 / sm 28 / md 32 / lg 40 px。配色由 `color` 指定，用于让同一个人在不同位置保持同色。

```tsx
<Avatar size="xs" color="blue" initials="陈" />
<Avatar size="sm" color="lime" initials="苏" />
<Avatar size="md" color="pink" initials="林" />
<Avatar size="lg" color="neutral" initials="赵" />
```

## 用图还是用首字母

传 `src` 就渲染图片，并且必须同时给 `alt`；不传或加载失败时 回落到 `initials`。两个都不给会渲染一个空圆。

```tsx
{/* 有图用图，加载失败或无图时回落到 initials */}
<Avatar size="md" src="/avatars/zhang.png" alt="张明" initials="张" />
```

## Avatar

纯展示组件，没有交互状态。

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `size` | `"xs" \| "sm" \| "md" \| "lg"` | "md" | 24 / 28 / 32 / 40 px。 |
| `color` | `"neutral" \| "blue" \| "lime" \| "pink"` | "neutral" | 首字母底色。 |
| `src` | `string` | — | 头像图片地址；给了就必须配 alt。 |
| `alt` | `string` | — | 图片替代文本，通常是人名。 |
| `initials` | `string` | — | 无图或加载失败时显示的 1-2 个字符。 |
