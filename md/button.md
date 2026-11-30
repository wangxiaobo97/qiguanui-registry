# 按钮

三种尺寸的主要、次要、幽灵与危险变体，支持前后图标槽、仅图标方形模式，以及原生的悬停、按下与禁用状态。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/button/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/button.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/button.json`
- 分组：按钮与操作

## 变体

四种变体由 `variant` 控制。主要与危险使用实心填充，次要带 1px 描边，幽灵无底色。

```tsx
<Button variant="primary">主要操作</Button>   {/* 默认，主行动 */}
<Button variant="secondary">次要操作</Button> {/* 白底描边 */}
<Button variant="ghost">幽灵按钮</Button>     {/* 无底色 */}
<Button variant="danger">危险操作</Button>    {/* 破坏性动作 */}
```

## 尺寸

三档尺寸：中号 36px（默认）、小号 32px、xs 24px。仅图标按钮在每档下都是正方形，图标分别为 20 / 18 / 14 px。

```tsx
<Button size="medium" leadingIcon={QiAdd}>新建</Button>  {/* 36px，默认 */}
<Button size="small" leadingIcon={QiAdd}>新建</Button>   {/* 32px */}
<Button size="xs" leadingIcon={QiAdd}>新建</Button>      {/* 24px */}
<Button size="medium" trailingIcon={QiArrowRight}>继续</Button>
<Button iconOnly size="medium" leadingIcon={QiMoreVert} aria-label="更多" />
```

## 图标

通过 leadingIcon / trailingIcon 传入组件引用（QiAdd），不是元素。尺寸由组件按 size 注入。

```tsx
<Button leadingIcon={QiAdd}>新建项目</Button>        {/* 传组件引用 */}
<Button trailingIcon={QiArrowRight}>继续</Button>
<Button iconOnly leadingIcon={QiAdd} aria-label="添加" /> {/* 必须配 aria-label */}
```

## 禁用

原生 `disabled` 属性会把每种变体切换到静音态。描边类按钮在禁用时保留 轮廓、只让文字变浅，以便仍被读作「一个关着的按钮」，而不是一行普通文字。

```tsx
<Button variant="primary" disabled>不可用</Button>
<Button variant="secondary" disabled>不可用</Button>
<Button variant="ghost" disabled>不可用</Button>
<Button variant="danger" disabled>不可用</Button>
```

## 同族组件

有容器用 Button，只有图标用 IconButton，只有文字用 LinkButton，多个动作贴在一起用 ButtonGroup。

```tsx
{/* 链接型：有 href 渲染 <a> */}
<ButtonLink href="/customers">查看客户</ButtonLink>
<LinkButton href="/docs" trailingIcon={QiArrowRight}>了解详情</LinkButton>

{/* 方形图标按钮 */}
<IconButton icon={QiSearch} size="medium" aria-label="搜索" />
<IconButton icon={QiFilterFunnel} size="small" aria-label="筛选" />

{/* 自带 X 图形 */}
<CloseButton size="md" aria-label="关闭" />

{/* 外框合并 + 分隔线 */}
<ButtonGroup aria-label="时间范围">
  <ButtonGroupItem selected>日</ButtonGroupItem>
  <ButtonGroupItem>周</ButtonGroupItem>
  <ButtonGroupItem>月</ButtonGroupItem>
</ButtonGroup>
```

## Button

继承原生 `button` 的全部属性，以下只列本组件新增的。

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `"primary" \| "secondary" \| "ghost" \| "danger"` | "primary" | 视觉层级。 |
| `size` | `"medium" \| "small" \| "xs"` | "medium" | 36 / 32 / 24 px。 |
| `iconOnly` | `boolean` | false | 只渲染图标并强制为正方形。必须同时提供 aria-label。 |
| `leadingIcon` | `ComponentType` | — | 前置图标组件引用（QiAdd，非 <QiAdd />）。尺寸由组件按 size 注入。 |
| `trailingIcon` | `ComponentType` | — | 后置图标组件引用。iconOnly 为 true 时不渲染。 |
| `children` | `ReactNode` | — | 按钮文字。iconOnly 为 true 时忽略。 |
| `type` | `"button" \| "submit" \| "reset"` | "button" | 默认 button。 |
| `disabled` | `boolean` | — | 原生属性，切换到静音态。 |

## 族内其余组件

各自独立导出，props 差异如下。

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `IconButton.icon` | `ComponentType` | — | 必填图标；size 仅 medium（36）/ small（32），两者圆角都是 10px。 |
| `IconButton.aria-label` | `string` | — | 无可见文字，必须有可访问名称。 |
| `LinkButton.variant` | `"primary" \| "secondary"` | "primary" | 只有文字、没有容器；悬停出现下划线。 |
| `LinkButton.href` | `string` | — | 传了渲染 <a>，不传渲染 <button>，同一套视觉两种语义。 |
| `CloseButton.size` | `"2xs" \| "xs" \| "sm" \| "md"` | "sm" | 自带 X 图形，每档笔画宽度是真实像素值而非缩放近似。 |
| `ButtonGroupItem.selected` | `boolean` | false | 选中态保留悬停底色；单选或多选都由调用方用状态驱动。 |
| `ButtonGroup.size` | `"medium" \| "small"` | "medium" | 组内所有子项统一继承，单项不单独设置。 |
| `ButtonLink.href` | `string` | — | Button 的锚点版本，用于导航型动作。 |
