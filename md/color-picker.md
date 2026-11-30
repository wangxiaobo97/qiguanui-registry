# 颜色选择

色板与自定义取色器，输出 hex 值。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/color-picker/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/color-picker.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/color-picker.json`
- 分组：表单录入

## 色块 + 预设

触发器是一个色块，点开浮层里是饱和面、色相轨道与预设色。`swatches` 决定预设行，给品牌色或常用色能显著减少取色时间。

```tsx
<ColorWell
  aria-label="主题色"
  defaultValue="#1677ff"
  swatches={["#1677ff", "#00b96b", "#fa8c16", "#eb2f96", "#722ed1"]}
/>
```

## 透明度

`showAlpha` 多出一条透明度轨道。输出值会带 alpha 通道（如 `#722ed180`），如果你的下游只接受 6 位色值，记得先裁掉。

```tsx
{/* showAlpha 打开透明度轨道，输出带 alpha 的色值 */}
<ColorWell aria-label="标签色" defaultValue="#722ed1" showAlpha />
```

## ColorWell

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `aria-label` | `string` | — | 色块没有可见文字，必须给名称说明它控制什么颜色。 |
| `defaultValue / value` | `string` | — | 十六进制色值；受控与非受控二选一。 |
| `onChange` | `(color: string) => void` | — | 取色变化时触发。 |
| `swatches` | `string[]` | — | 预设色数组。 |
| `showAlpha` | `boolean` | false | 是否显示透明度轨道。 |
| `placement` | `PopoverProps['placement']` | — | 浮层相对色块的位置。 |
