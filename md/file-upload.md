# 文件上传

拖拽或点击选择文件，带上传进度与文件列表。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/file-upload/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/file-upload.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/file-upload.json`
- 分组：表单录入

## 拖拽或点击选择

整块区域可拖拽，点击也打开文件选择框。allowedExtensions / maxBytes 在选择前约束。

```tsx
<FileUpload
  allowedExtensions={["xlsx", "csv"]}
  maxBytes={10 * 1024 * 1024}
/>
```

## 拿到文件之后

onUploadComplete 每个文件就绪时回调一次，参数是原生 File。上传逻辑自己接。

```tsx
<FileUpload
  allowedExtensions={["csv"]}
  maxBytes={5 * 1024 * 1024}
  onUploadComplete={(file) => console.log(file.name)}
/>
```

## FileUpload

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `allowedExtensions` | `readonly string[]` | — | 允许的扩展名，不带点（xlsx、csv）。 |
| `maxBytes` | `number` | — | 单文件体积上限，单位字节。 |
| `onUploadComplete` | `(file: File) => void` | — | 文件就绪回调；上传逻辑自己接。 |
| `renderFileIcon` | `(file: File) => ReactNode` | — | 自定义文件图标。 |
| `className` | `string` | — | 外层类名。 |
