# 下拉选择

单选下拉，支持分组、搜索与虚拟滚动，基于 react-aria 的完整键盘交互。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/select/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/select.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/select.json`
- 分组：表单录入

## 基础用法

触发器与 Input 同高同圆角。值用 selectedKey，回调参数是 Key，通常要 String()。

```tsx
const [level, setLevel] = useState("medium");

<Select
  label="风险等级"
  selectedKey={level}
  onSelectionChange={(key) => setLevel(String(key))}
>
  <SelectItem id="high">高</SelectItem>
  <SelectItem id="medium">中</SelectItem>
  <SelectItem id="low">低</SelectItem>
</Select>
```

## 尺寸

两档：md 36px（默认，表单主体）、sm 32px（表格行内、紧凑工具栏）。与 `Input` / `Button` 的档位一一对应。

```tsx
{/* md 36px（默认），与 Input、Button 同高 */}
<Select label="状态" size="md">…</Select>

{/* sm 32px，用于表格行内与紧凑工具栏 */}
<Select label="状态" size="sm">…</Select>
```

## 长选项的精简显示

选项里带编号时，下拉列表需要完整信息，但触发器只需要简称。用 `renderValue` 单独控制触发器的显示，不影响列表项。

```tsx
{/* 选项内容较长时，触发器可以只显示精简形态 */}
<Select
  label="客户"
  selectedKey={key}
  onSelectionChange={setKey}
  renderValue={(v) => v.selectedText?.split(" · ")[0]}
>
  <SelectItem id="c1">中电鸿信 · 91320…001</SelectItem>
  <SelectItem id="c2">国网江苏 · 91320…087</SelectItem>
</Select>
```

## 必填与校验

`isRequired` 在标签后加星号；`isInvalid` 把边框转成危险色，并把 `hint` 当错误文案。两者都来自 react-aria 的状态机。

```tsx
<Select label="风险等级" isRequired hint="用于自动分派审核人">…</Select>

<Select label="风险等级" isInvalid hint="必须选择一项">…</Select>
```

## Select

继承 react-aria `Select` 的属性，以下只列本组件新增或需要注意的。

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `ReactNode` | — | 字段标签。传了自动 wire aria-labelledby，不用再给 aria-label。 |
| `hint` | `ReactNode` | — | 触发器下方说明；isInvalid 时被当作错误文案。 |
| `size` | `"md" \| "sm"` | "md" | 36 / 32 px。 |
| `selectedKey / defaultSelectedKey` | `Key` | — | 受控与非受控二选一。 |
| `onSelectionChange` | `(key: Key) => void` | — | 参数是 Key，可能与项 id 的类型不同，通常要 String()。 |
| `isRequired` | `boolean` | — | 标签加星号 + required 语义。 |
| `isInvalid` | `boolean` | — | 校验失败态。 |
| `isDisabled` | `boolean` | — | 禁用态。 |
| `triggerClassName` | `string` | — | 单独改触发器宽度；className 影响的是外层。 |
| `renderValue` | `ReactNode \| (values) => ReactNode` | — | 自定义触发器里显示的内容，例如国旗 + 区号。 |
