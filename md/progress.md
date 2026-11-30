# 进度条

线形与环形进度，支持不确定态。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/progress/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/progress.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/progress.json`
- 分组：数据展示

## 进度条

`value` 是 0-100 的百分比。任务确实在推进但无法预估剩余时间时给 `isIndeterminate`，让它来回扫。

```tsx
<ProgressBar label="数据导入" value={62} className="w-full" />

{/* 不确定态：不知道要多久时用，不要给它一个假的百分比 */}
<ProgressBar label="校验中" isIndeterminate className="w-full" />
```

## 环形进度

环形占位更小，适合放在 KPI 卡里表达单个指标（命中率、完成度）。它不自带文字，必须给 `aria-label`，否则读屏拿不到任何信息。

```tsx
{/* 环形用于卡片内的单指标 */}
<ProgressCircle value={70} aria-label="规则命中率" />
<ProgressCircle value={42} isIndeterminate aria-label="计算中" />
```

## ProgressBar / ProgressCircle

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `number` | — | 0-100 百分比；isIndeterminate 时忽略。 |
| `isIndeterminate` | `boolean` | false | 不确定态，来回扫动。 |
| `label` | `ReactNode` | — | 进度条上方标签。 |
| `showValueLabel` | `boolean` | true | 是否显示右侧百分比数字。 |
| `description` | `ReactNode` | — | 标签下方的补充说明。 |
| `size` | `"sm" \| "md" \| "lg"` | "md" | 条的高度 / 环的直径。 |
| `aria-label` | `string` | — | 环形必填，因为没有任何可见文字。 |
