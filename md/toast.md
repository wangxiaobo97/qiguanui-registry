# 轻提示

短期出现后自动消失的操作反馈，支持多种状态与操作按钮。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/toast/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/toast.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/toast.json`
- 分组：浮层与反馈

## 一次调用即可

`toast()` 是命令式 API，任何地方都能调，不需要把它挂进组件的状态树。页面上**只挂一个** `<Toaster />`，多挂会出现重复提示。

```tsx
import { Toaster, toast } from "@/components/base/toast/toast";

// 任意位置调用，右上角固定挂一个 Toaster
<Button onClick={() => toast("已保存")}>保存</Button>
<Toaster />
```

## 状态与停留时长

默认 5 秒自动消失。需要用户确认的（失败、需要重试）把 `duration` 设为 `Infinity`，让它留着直到用户关掉。

```tsx
toast("规则已启用", { description: "10 秒后开始生效", status: "success" });
toast("同步失败", { description: "数据源超时，请重试", status: "error" });
toast("正在计算", { description: "预计 30 秒", duration: Infinity });
```

## 带操作按钮

传 `actions` 在消息下方加小按钮，点完提示自动关闭 ——「撤销」「查看详情」这类 一次性动作放这里，不要为它单开一个弹窗。

```tsx
toast("规则已删除", {
  description: "删除后不可恢复",
  actions: [{ label: "撤销", onClick: () => restore() }],
});
```

## toast / Toaster

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `toast(title, options)` | `(ReactNode, ToastOptions) => ToastId` | — | 命令式触发，返回 id 可用于替换同一条。 |
| `options.description` | `ReactNode` | — | 标题下的补充说明。 |
| `options.status` | `"neutral" \| "information" \| "success" \| "error"` | — | 决定图标与配色；没有 warning 档，警告类用 error。 |
| `options.duration` | `number` | 5000 | 自动消失毫秒数；Infinity 表示不自动消失。 |
| `options.actions` | `NotificationAction[]` | — | 消息下方的小按钮，点击后提示自动关闭。 |
| `options.id` | `string \| number` | — | 复用同一个 id 会替换仍在显示的那条。 |
| `Toaster.position` | `NotificationPosition` | "top-right" | 提示出现的位置。 |
| `Toaster.limit` | `number` | — | 同时最多显示几条，超出排队。 |
