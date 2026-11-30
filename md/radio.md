# 单选框

一组互斥选项，支持横向与纵向排布以及禁用态。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/radio/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/radio.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/radio.json`
- 分组：表单录入

## 一组互斥选项

Radio 必须放在 RadioGroup 内。组上给 aria-label，选项用 value 区分。

```tsx
<RadioGroup aria-label="通知方式" defaultValue="email">
  <Radio value="email">邮件</Radio>
  <Radio value="sms">短信</Radio>
  <Radio value="none" isDisabled>站内信（未开放）</Radio>
</RadioGroup>
```

## 尺寸

两档：md 20px（默认）、sm 16px。与 `Checkbox` 的档位一致，混排时边框粗细看起来相同。

```tsx
<RadioGroup aria-label="尺寸示例">
  <Radio value="a" size="md">默认（md）</Radio>
  <Radio value="b" size="sm">紧凑（sm）</Radio>
</RadioGroup>
```

## RadioGroup / Radio

继承 react-aria 的 RadioGroup 与 Radio。

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `RadioGroup.aria-label` | `string` | — | 这组选项的名称，读屏会先念它。 |
| `RadioGroup.defaultValue / value` | `string` | — | 非受控与受控二选一。 |
| `RadioGroup.onChange` | `(value: string) => void` | — | 选中项变化时触发。 |
| `RadioGroup.orientation` | `"horizontal" \| "vertical"` | "vertical" | 内部布局方向。 |
| `Radio.value` | `string` | — | 组内唯一标识。 |
| `Radio.size` | `"sm" \| "md"` | "md" | 16 / 20 px。 |
| `Radio.isDisabled` | `boolean` | — | 禁用单个选项。 |
