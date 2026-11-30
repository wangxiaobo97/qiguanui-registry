# 面包屑

层级路径导航，支持折叠与首页图标。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/breadcrumb/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/breadcrumb.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/breadcrumb.json`
- 分组：数据展示

## 层级路径

最后一项标 current：不可点，带 aria-current=page。其余项给 href 或 onClick，二选一。

```tsx
<Breadcrumb aria-label="面包屑">
  <BreadcrumbItem href="/team">团队</BreadcrumbItem>
  <BreadcrumbItem href="/team/admin">管理员</BreadcrumbItem>
  <BreadcrumbItem current icon={QiLayoutGrid}>组件与模块</BreadcrumbItem>
</Breadcrumb>
```

## 图标

通常只给最后一项。每一项都带图标会抢走层级感，也很难扫读。

```tsx
{/* 只有最后一项给图标，其余项保持纯文字 */}
<BreadcrumbItem current icon={QiLayoutGrid}>组件与模块</BreadcrumbItem>
```

## 层级过深

超过四级时把中间段折叠成一个省略项，首尾保持可点。

```tsx
{/* 层级过深时只保留首尾，中间折叠 */}
<Breadcrumb aria-label="面包屑">
  <BreadcrumbItem href="/">首页</BreadcrumbItem>
  <BreadcrumbItem>…</BreadcrumbItem>
  <BreadcrumbItem current>组件与模块</BreadcrumbItem>
</Breadcrumb>
```

## Breadcrumb / BreadcrumbItem

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `Breadcrumb.aria-label` | `string` | — | 导航区名称，读屏靠它区分页面上的多个 nav。 |
| `BreadcrumbItem.href` | `string` | — | 渲染成链接；与 onClick 二选一。 |
| `BreadcrumbItem.onClick` | `() => void` | — | 渲染成按钮，用于前端路由外的动作。 |
| `BreadcrumbItem.current` | `boolean` | false | 标记当前页，不可点且带 aria-current。 |
| `BreadcrumbItem.icon` | `ComponentType` | — | 前置图标组件引用；一般只给最后一项。 |
