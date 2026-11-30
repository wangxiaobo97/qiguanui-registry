# 快捷键

键帽样式的快捷键提示，用于命令面板与提示文案。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/kbd/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/kbd.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/kbd.json`
- 分组：数据展示

## 键帽

一个键一个 `Kbd`，组合键就并排几个。它渲染的是 `<kbd>` 元素，语义上就是「键盘输入」，不要拿它当普通标签用。

```tsx
快速搜索 <Kbd>⌘</Kbd> <Kbd>K</Kbd>
保存 <Kbd>⌘</Kbd> <Kbd>S</Kbd>
取消 <Kbd>Esc</Kbd>
```

## 组合键

组合键之间用 gap-1 排开，一个 Kbd 一个键。

```tsx
{/* 组合键按顺序并排，不要用一个 Kbd 塞整串 */}
<span className="flex items-center gap-1">
  <Kbd>Ctrl</Kbd>
  <Kbd>Shift</Kbd>
  <Kbd>P</Kbd>
</span>
```

## Kbd

继承原生 span 属性，没有自定义 props。

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` | `ReactNode` | — | 单个按键的字面文本，例如 ⌘、K、Esc。 |
| `className` | `string` | — | 继承自原生 span，用于微调间距。 |
