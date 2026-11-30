# 多行输入

可自适应高度的多行文本域，沿用输入框的标签与错误态规范。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/textarea/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/textarea.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/textarea.json`
- 分组：表单录入

## 基础用法

外观与 `Input` 完全一致（同圆角、同填充、同状态色），区别只在高度可撑开。`rows` 给初始行数，别用固定 height。

```tsx
<Textarea
  label="处置说明"
  placeholder="写清处置动作与依据…"
  rows={3}
/>
```

## 字数上限

给 `maxLength` 时同时开 `showCount`：用户能看见还剩多少字，而不是打到一半被拦。计数位置在右下角，不占布局空间。

```tsx
{/* 有字数上限时把计数显示出来，别等到超了才报错 */}
<Textarea
  label="处置说明"
  placeholder="写清处置动作与依据…"
  rows={3}
  maxLength={200}
  showCount
/>
```

## Textarea

继承 react-aria `TextField` 的文本域变体。

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `ReactNode` | — | 字段标签，自动关联。 |
| `hint` | `ReactNode` | — | 下方提示；isInvalid 时作为错误文案。 |
| `placeholder` | `string` | — | 占位文本。 |
| `rows` | `number` | 3 | 初始行数。 |
| `maxLength` | `number` | — | 字数上限。 |
| `showCount` | `boolean` | false | 右下角显示已用/上限字数。 |
| `autoResize` | `boolean` | false | 随内容自动增高。 |
| `maxRows` | `number` | — | autoResize 时的最大行数，超过改为内部滚动。 |
| `resize` | `"none" \| "vertical"` | "none" | 是否允许手动拖拽高度。 |
| `size` | `"medium" \| "small"` | "medium" | 与 Input 同一套档位。 |
