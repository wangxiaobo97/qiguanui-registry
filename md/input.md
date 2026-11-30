# 输入框

带标签与提示文本的单行输入，覆盖默认、聚焦、错误、禁用四态，可配前后图标。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/input/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/input.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/input.json`
- 分组：表单录入

## 基础用法

label / placeholder / hint 三件套。标签与提示的间距在组件内固定。

```tsx
<Input
  label="客户名称"
  placeholder="请输入客户名称"
  hint="支持模糊匹配，回车即搜索"
/>
```

## 尺寸

两档：中号 36px（默认，表单主体用）、小号 32px（工具栏、表格内联用）。与 `Button` 的高度档位对齐，并排放不会一高一低。

```tsx
{/* 中号 36px（默认），用于表单主体 */}
<Input label="客户名称" placeholder="请输入" />

{/* 小号 32px，用于工具栏与表格内的紧凑场景 */}
<Input label="关键字" placeholder="搜索" size="small" />
```

## 图标

与按钮同样传**组件引用**，不是已渲染的元素。图标的尺寸与左右内缩由组件按 size 自动决定。

```tsx
<Input label="搜索" placeholder="客户、订单、规则" leadingIcon={QiSearch} />
<Input label="邮箱" placeholder="name@company.com" leadingIcon={QiMail} />
```

## 状态

isRequired 加星号，isInvalid 转危险色并把 hint 当错误文案，isDisabled 走静音态。

```tsx
{/* 必填：标签后有星号 */}
<Input label="规则名称" isRequired placeholder="请输入规则名称" />

{/* 校验失败：边框转危险色，hint 可换成错误文案 */}
<Input label="对公账号" isInvalid hint="账号格式不正确，应为 12-19 位数字" defaultValue="6222" />

{/* 禁用 */}
<Input label="规则编号" defaultValue="R-2026-0114" isDisabled />
```

## Input

继承 react-aria `TextField` 的全部属性，以下只列本组件新增或需要特别注意的。

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `ReactNode` | — | 标签。传了自动渲染 Label 并关联。 |
| `hint` | `ReactNode` | — | 标签下方的提示；isInvalid 时它会被当作错误文案。 |
| `placeholder` | `string` | — | 占位文本。 |
| `size` | `"medium" \| "small"` | "medium" | 36 / 32 px。 |
| `leadingIcon` | `ComponentType` | — | 前置图标组件引用（QiSearch，非 <QiSearch />）。 |
| `trailingIcon` | `ComponentType` | — | 后置图标组件引用。 |
| `leadingAddon` | `ReactNode` | — | 输入框左侧的附加区（如货币符号），与 leadingIcon 二选一。 |
| `value / defaultValue` | `string` | — | 受控与非受控两种用法，二选一。 |
| `onChange` | `(value: string) => void` | — | 参数是字符串本身，不是 event |
| `isRequired` | `boolean` | — | 标签后加星号并给读屏 required 语义。 |
| `isInvalid` | `boolean` | — | 校验失败态，边框转危险色。 |
| `isDisabled` | `boolean` | — | 禁用态。 |
