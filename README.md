# QiguanUI Vue

Vue 3 组件库，45 个组件族 / 57 个组件类 / 53 个图标。组件源码是**复制进项目**的，不是装成依赖：
你拿到的是可以改的 `.vue` 文件，不是一个只能换主题的黑盒。

- 文档站：`https://qiguanui-docs.app.workbuddy.host/?sharecode=KCOIDV5VFF`（必须带分享码，裸域名会 403）
- 给 AI 读的索引：同一地址下的 `/llms.txt?sharecode=KCOIDV5VFF`
- 技术栈：Vue 3.5 · TypeScript · Tailwind CSS v4 · Reka UI 2.12

## 快速开始

### 方式一：CLI（推荐）

```bash
npx @qiguan/qiguanui-vue add button table toast --src ./src
```

工具会按依赖闭包把文件写进去（装 `button` 会带 `cx`、图标、样式入口），写完自检三件事：
`@` 别名、样式文件入口、缺的 npm 依赖，有问题直接非零退出。

```bash
npx @qiguan/qiguanui-vue list                    # 45 个组件的名字与一句话
npx @qiguan/qiguanui-vue info table              # 文件清单 + 依赖 + props 签名
npx @qiguan/qiguanui-vue list-icons 搜索         # 图标名（53 个，Qi 前缀）
npx @qiguan/qiguanui-vue outdated --src ./src    # 本地与 registry 的差异
npx @qiguan/qiguanui-vue add table --dry-run     # 只看会写哪些文件
```

> 包尚未发布到 npm 时，`npx` 不可用。此时在仓库里跑 `node bin/qiguanui.mjs <同样的参数>`，
> 或把 `--registry` 指向线上：`--registry "https://qiguanui-docs.app.workbuddy.host/r?sharecode=KCOIDV5VFF"`。
> 也可以用环境变量 `QIGUANUI_REGISTRY` 一次性设好。

**不会覆盖你改过的文件。** 默认跳过已存在的文件并列出，只有 `--overwrite` 才重写。
这一点是刻意的：组件一旦落到你的仓库，就是你的代码。

### 方式二：手动复制

`registry/` 目录里每个组件一份 JSON（`public/r/<组件名>.json`），含全部文件正文与依赖关系。
文档站每个组件页的「安装」区也列了该装的公共文件清单，照着路径复制同样可以。

## 目录

```
src/components/<组件族>/    组件源码，一个族一个目录
src/styles/                 tokens / typography / table / motion 等样式入口
src/lib/cx.ts               class 合并（Tailwind v4 + tailwind-merge）
public/r/                   registry 产物：49 条 JSON，供 CLI 与 AI 读取
public/llms.txt             给 AI 的紧凑索引：10 条铁律 + 组件清单 + 294 条 props
scripts/build-registry.mjs  从源码重新抽取 props 与文件，生成上面两份产物
bin/qiguanui.mjs            零依赖 CLI（只用 node 内置模块）
src/docs/                   文档站（本站）；src/pages/ 是整页模板
tests/                      vitest + jsdom，71 条
```

## 本地开发

```bash
npm install
npm run dev      # 先构建 registry，再起 vite（http://localhost:5175）
npm run build    # registry + vue-tsc + vite build，产物在 dist/
npm test         # 71 条：冒烟 58（57 个组件逐个挂载）+ 交互 13
```

改组件后必须重新 `npm run build`：`api.json` / `llms.txt` / `public/r/*.json` 都从源码抽出来，
不重建的话文档里的 props 表和 registry 会停在旧版本。

文档站路由是查询参数，不用路由器：

| 地址 | 页面 |
| --- | --- |
| `?view=docs&p=<组件名>` | 组件文档 |
| `?view=tpl&t=<模板名>` | 整页模板 |
| `?view=kit` | 组件自检页 |
| 不带参数 | 落在「开始使用」 |

## 版本与更新

版本号跟**对外契约**走：props / emits / 插槽改名、组件删除、安装方式变化进 minor；
样式微调不改号，但 `--overwrite` 之后视觉可能有细微差别 —— 所以用 `outdated` 看清单，别无脑覆盖。
完整记录见 [CHANGELOG.md](./CHANGELOG.md)。

## 许可

内部资产，保留所有权利。允许在内部项目与经授权的交付项目中使用、修改、随项目交付；
不允许作为独立组件库对外发布、出售或开源。详见 [LICENSE](./LICENSE)。
