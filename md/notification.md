# 通知条

页面内的横幅通知，含信息、成功、警告、错误四态。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/notification/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/notification.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/notification.json`
- 分组：浮层与反馈

## 页内通知卡

Notification 是留在页面上的记录，Toast 是一闪而过的操作反馈。

```tsx
<Notification
  status="information"
  title="规则命中率下降"
  description="「多头借贷」本周命中率环比下降 12%。"
  timestamp="10 分钟前"
/>
```

## 不可关闭的通知

需要留档的通知把 dismissible 设为 false。默认可关闭，onDismiss 负责从列表移除。

```tsx
{/* dismissible={false}：已经在系统里留档的通知，不需要关闭按钮 */}
<Notification
  status="neutral"
  title="已同步"
  description="台账数据在 2 分钟前同步完成。"
  timestamp="刚刚"
  dismissible={false}
/>
```

## Notification

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `status` | `"neutral" \| "information" \| "success" \| "error"` | — | 决定图标与配色；没有 warning 档，警告类用 error。 |
| `title` | `ReactNode` | — | 通知标题。 |
| `description` | `ReactNode` | — | 正文说明。 |
| `timestamp` | `ReactNode` | — | 时间戳，渲染在标题右侧。 |
| `dismissible` | `boolean` | true | 是否显示关闭按钮。 |
| `onDismiss` | `() => void` | — | 关闭回调，自己把数据从列表里去掉。 |
| `actions` | `NotificationAction[]` | — | 底部的操作按钮。 |
| `avatar` | `NotificationAvatar` | — | 用头像替代状态图标，适合「某人做了某事」。 |
