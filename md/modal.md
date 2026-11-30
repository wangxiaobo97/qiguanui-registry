# 模态框

居中弹窗，含标题、描述与操作区，支持尺寸档位与关闭方式控制。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/modal/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/modal.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/modal.json`
- 分组：浮层与反馈

## 基础弹窗

三段：ModalHeader、ModalBody（自带滚动）、ModalFooter。开关由 isOpen / onOpenChange 控制。

```tsx
const [open, setOpen] = useState(false);

<Button onClick={() => setOpen(true)}>打开弹窗</Button>

<Modal isOpen={open} onOpenChange={setOpen}>
  <ModalHeader title="新建规则" description="填写后立即生效" />
  <ModalBody>
    {/* 表单内容 */}
  </ModalBody>
  <ModalFooter>
    <Button variant="secondary" onClick={() => setOpen(false)}>取消</Button>
    <Button onClick={() => setOpen(false)}>保存</Button>
  </ModalFooter>
</Modal>
```

## 尺寸

四档：sm 400 / md 480（默认）/ lg 640 / xl 800。窄屏下都会退化为视口宽减边距，不需要额外写响应式。

```tsx
{/* sm 400 · md 480（默认）· lg 640 · xl 800 */}
<Modal isOpen={open} onOpenChange={setOpen} size="lg">…</Modal>
```

## 危险确认

不可逆动作用 AlertDialog：role=alertdialog，读屏先念标题与描述，点遮罩不关闭。

```tsx
{/* 打断式确认：role=alertdialog，读屏会先念标题与描述 */}
<AlertDialog
  isOpen={open}
  onOpenChange={setOpen}
  title="删除这条规则？"
  description="删除后不可恢复，关联的历史记录仍会保留。"
  confirmLabel="删除"
  onConfirm={() => { /* 执行删除 */ }}
/>
```

## Modal

继承 react-aria ModalOverlay 的属性，以下只列新增的。

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `size` | `"sm" \| "md" \| "lg" \| "xl"` | "md" | 400 / 480 / 640 / 800 px。 |
| `role` | `"dialog" \| "alertdialog"` | "dialog" | 打断式确认用 alertdialog，普通弹窗用 dialog。 |
| `isDismissable` | `boolean` | true | 点遮罩是否关闭。危险操作设为 false。 |
| `aria-label` | `string` | — | 内容里没有 ModalHeader 标题时必须给。 |
| `overlayClassName` | `string` | — | 遮罩层类名，例如让面板靠上对齐。 |
| `ModalHeader.title` | `ReactNode` | — | 标题，同时作为无障碍名称。 |
| `ModalHeader.description` | `ReactNode` | — | 标题下方说明，会被读屏关联为描述。 |
| `ModalHeader.icon` | `ComponentType` | — | 标题左侧图标组件引用。 |
| `ModalHeader.showCloseButton` | `boolean` | true | 右上角关闭按钮。 |
