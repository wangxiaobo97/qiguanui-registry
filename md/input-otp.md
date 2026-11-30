# 验证码输入

分格的一次性验证码输入，支持粘贴整串与自动跳格。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/input-otp/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/input-otp.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/input-otp.json`
- 分组：表单录入

## 分格验证码

每位一个格子，输入后自动跳到下一格，退格回到上一格。粘贴整串会被自动拆开填入。

```tsx
<InputOtp aria-label="验证码" length={6} />
```

## 分组

`groupEvery` 每 N 位插一个间隔，6 位验证码通常设 3，读起来是「3+3」而不是一串。只影响视觉，值本身不带分隔符。

```tsx
{/* groupEvery 每 N 位插入一段间隔，短信验证码常用 3 */}
<InputOtp aria-label="验证码" length={6} groupEvery={3} />
```

## InputOtp

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `length` | `number` | 6 | 格子数量。 |
| `aria-label` | `string` | — | 没有可见标签，必须给名称。 |
| `value / defaultValue` | `string` | — | 受控与非受控二选一。 |
| `onChange` | `(value: string) => void` | — | 每次变化都触发。 |
| `onComplete` | `(value: string) => void` | — | 填满时触发，适合在这里发起校验。 |
| `groupEvery` | `number` | — | 每 N 位插入一个间隔。 |
| `isInvalid` | `boolean` | — | 校验失败态。 |
| `isDisabled` | `boolean` | — | 禁用态。 |
