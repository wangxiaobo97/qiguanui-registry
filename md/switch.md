# 开关

二元状态的即时切换控件，用于设置项的开启与关闭。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/switch/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/switch.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/switch.json`
- 分组：表单录入

## 即时生效的二元开关

与 `Checkbox` 的分工：开关切换后**立即生效**、不需要提交；复选框是在表单里 攒着等提交。如果一个开关旁边需要「保存」按钮，说明它该是复选框。

```tsx
<Switch defaultSelected>开启自动派单</Switch>
<Switch>命中后冻结账户</Switch>
<Switch isDisabled>灰度通道（暂不可用）</Switch>
```

## 尺寸

三档 sm / md / lg。设置项列表里统一用 md，独立的一行设置项可以用 lg。

```tsx
<Switch size="sm" defaultSelected>小号（sm）</Switch>
<Switch size="md" defaultSelected>中号（md）</Switch>
<Switch size="lg" defaultSelected>大号（lg）</Switch>
```

## Switch

继承 react-aria `Switch`。

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` | `ReactNode` | — | 可见标签，点击文字也能切换。 |
| `size` | `"sm" \| "md" \| "lg"` | "md" | 轨道尺寸档位。 |
| `isSelected / defaultSelected` | `boolean` | — | 受控与非受控二选一。 |
| `onChange` | `(isSelected: boolean) => void` | — | 切换时触发；即时生效的写法就靠它。 |
| `isDisabled` | `boolean` | — | 禁用态。 |
