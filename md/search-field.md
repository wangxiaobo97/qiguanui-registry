# 搜索框

带搜索图标与清除按钮的查询输入，用于列表页顶部筛选。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/search-field/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/search-field.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/search-field.json`
- 分组：表单录入

## 带清除的搜索框

比 `Input` 多两个行为：左侧固定搜索图标、有内容时右侧出现清除按钮。按 ESC 也会清空。

```tsx
<SearchField aria-label="搜索" placeholder="搜索客户…" className="w-full" />
```

## 形状

`pill` 是全圆角，用于顶部全局搜索；`rounded` 是常规圆角，用于列表工具栏，与旁边的 Select 对齐。

```tsx
{/* 胶囊形用于顶部全局搜索，圆角形用于列表工具栏 */}
<SearchField aria-label="搜索" placeholder="搜索客户…" shape="pill" className="w-full" />
<SearchField aria-label="搜索" placeholder="搜索客户…" shape="rounded" className="w-full" />
```

## 搜索中

请求在飞时给 `isLoading`，右侧图标变成加载态。不要禁用输入框。

```tsx
{/* isLoading 时右侧图标转成加载态，输入不阻塞 */}
<SearchField aria-label="搜索" placeholder="搜索中…" isLoading className="w-full" />
```

## SearchField

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `aria-label` | `string` | — | 没有可见标签时必须给。 |
| `label / hint` | `ReactNode` | — | 需要可见标签时用，行为同 Input。 |
| `placeholder` | `string` | — | 占位文本。 |
| `shape` | `"pill" \| "rounded"` | "pill" | 全圆角 / 常规圆角。 |
| `isLoading` | `boolean` | false | 右侧图标转为加载态。 |
| `size` | `"medium" \| "small"` | "medium" | 与 Input 同档位。 |
| `icon` | `ComponentType` | — | 替换左侧默认的搜索图标。 |
| `clearLabel` | `string` | — | 清除按钮的无障碍名称。 |
