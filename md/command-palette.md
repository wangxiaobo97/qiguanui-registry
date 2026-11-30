# 命令面板

⌘K 唤出的全局搜索与命令执行面板，支持分组与快捷键提示。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/command-palette/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/command-palette.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/command-palette.json`
- 分组：浮层与反馈

## 全局命令入口

默认 ⌘K / Ctrl+K 唤起。项按 Section 分组，输入过滤，方向键移动，回车执行。

```tsx
const [open, setOpen] = useState(false);

<Button onClick={() => setOpen(true)}>打开命令面板</Button>

<CommandPalette
  isOpen={open}
  onOpenChange={setOpen}
  aria-label="命令面板"
  placeholder="搜索命令或页面…"
  emptyState="没有匹配的命令"
  footer={<>↑ ↓ 移动　回车执行</>}
>
  <CommandPaletteSection title="前往">
    <CommandPaletteItem id="home" icon={QiChartBar} shortcut="G H">项目台账</CommandPaletteItem>
    <CommandPaletteItem id="customers" icon={QiUser} shortcut="G C">客户台账</CommandPaletteItem>
  </CommandPaletteSection>
  <CommandPaletteSection title="操作">
    <CommandPaletteItem id="export" icon={QiCircleDownload}>导出当前列表</CommandPaletteItem>
    <CommandPaletteItem id="invite" icon={QiUserPlus}>邀请成员</CommandPaletteItem>
  </CommandPaletteSection>
</CommandPalette>
```

## 执行动作

CommandPaletteItem 的 id 经 onAction(key) 回传。无结果时给 emptyState。

```tsx
<CommandPalette onAction={(key) => {
  if (key === "home") router.push("/home");
  if (key === "export") exportList();
}}>…</CommandPalette>
```

## CommandPalette

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `isOpen / onOpenChange` | `boolean / (v) => void` | — | 受控开关。 |
| `shortcut` | `string \| false` | "mod+k" | 唤起快捷键；false 关掉全局监听。 |
| `placeholder` | `string` | — | 输入框占位文本。 |
| `emptyState` | `ReactNode` | — | 无匹配结果时的提示。 |
| `onAction` | `(key: Key) => void` | — | 回车执行时回传选中项的 id。 |
| `footer` | `ReactNode \| false` | — | 底部提示区，通常放按键说明。 |
| `CommandPaletteItem.id` | `Key` | — | 动作标识，onAction 用它分辨。 |
| `CommandPaletteItem.description / shortcut` | `ReactNode / string` | — | 副标题与右侧快捷键提示。 |
