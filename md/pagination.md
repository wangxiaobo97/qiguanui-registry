# 分页

页码、上一页/下一页与每页条数选择。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/pagination/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/pagination.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/pagination.json`
- 分组：数据展示

## 页码导航

完全受控：`page` 是当前页（从 1 开始），`totalPages` 决定有没有下一页。中间的省略号是自动的，不需要你计算。

```tsx
const [page, setPage] = useState(1);

<Pagination page={page} totalPages={12} onChange={setPage} />
```

## 页数很多时

页数超过 10 页时默认会压缩成「首页 … 当前 … 末页」。`siblingCount` 调小 能让整体更窄，适合放在表格右下角这种空间有限的位置。

```tsx
{/* siblingCount 控制当前页两侧显示几个页码，页数多时收窄 */}
<Pagination page={page} totalPages={80} siblingCount={1} onChange={setPage} />
```

## Pagination

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `page` | `number` | — | 当前页，从 1 开始。 |
| `totalPages` | `number` | — | 总页数。 |
| `onChange` | `(page: number) => void` | — | 翻页回调。 |
| `siblingCount` | `number` | 1 | 当前页两侧保留的页码数量。 |
| `className` | `string` | — | 外层容器类名。 |
