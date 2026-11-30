# 第三方登录

带品牌配色与标志的第三方账号登录按钮，内置常见服务商配置。

- 文档：https://wangxiaobo97.github.io/qiguanui-registry/docs/components/social-button/
- 安装：`npx shadcn@latest add https://wangxiaobo97.github.io/qiguanui-registry/r/social-button.json`
- 注册表：`https://wangxiaobo97.github.io/qiguanui-registry/r/social-button.json`
- 分组：其他

## 第三方登录

每个品牌自带官方配色与标志，不需要你提供图标或设置颜色。`brand` 是唯一必填项。

```tsx
<SocialButton brand="google" />
<SocialButton brand="github" appearance="white" />
```

## 图标模式

`iconOnly` 收成正方形图标，用于登录方式较多、一行放不下的场景。此时**必须**自己加 `aria-label`，否则读屏只念「按钮」。

```tsx
{/* 登录方式多时收成图标行 */}
<SocialButton brand="apple" iconOnly />
<SocialButton brand="gitlab" iconOnly appearance="white" />
```

## SocialButton

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `brand` | `SocialBrand` | — | 品牌标识，决定配色、标志与默认文案。 |
| `appearance` | `"default" \| "white"` | "default" | 品牌色填充 / 白底描边。 |
| `size` | `"medium" \| "small"` | "medium" | 与 Button 同档位。 |
| `iconOnly` | `boolean` | false | 只显示图标；此时必须配 aria-label。 |
| `href` | `string` | — | 传了渲染为链接（跳转 OAuth 授权页）。 |
