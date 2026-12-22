# Qiguan UI Vue

Vue 3 组件库，71 个组件族（54 个基础组件 + 17 个应用层构件）/ 89 个组件类 / 71 个图标。组件源码是**复制进项目**的，不是装成依赖：
你拿到的是可以改的 `.vue` 文件，不是一个只能换主题的黑盒。

- 文档站：`https://wangxiaobo97.github.io/qiguanui-registry/`
- 给 AI 读的索引：`https://wangxiaobo97.github.io/qiguanui-registry/llms.txt`
- 组件 Registry：`https://wangxiaobo97.github.io/qiguanui-registry/r/registry.json`
- 技术栈：Vue 3.5 · TypeScript · Tailwind CSS v4 · Reka UI 2.12

## 快速开始

### 方式一：一行命令直接装（推荐，无需克隆仓库）

在你的 Vue 项目根目录执行（CLI 零依赖，只要 node ≥ 18）：

```bash
npx github:wangxiaobo97/qiguanui-registry add button table toast --src ./src
npx github:wangxiaobo97/qiguanui-registry add record-table app-shell --src ./src   # 应用层，依赖自动带上
```

前置依赖：

```bash
npm i tailwindcss @tailwindcss/vite reka-ui tailwind-merge
```

工具会按依赖闭包把文件写进去（装 `button` 会带 `cx`、图标、样式入口），写完自检三件事：
`@` 别名、样式文件入口、缺的 npm 依赖，有问题直接非零退出。

```bash
npx github:wangxiaobo97/qiguanui-registry list                    # 71 个组件的名字与一句话
npx github:wangxiaobo97/qiguanui-registry info table              # 文件清单 + 依赖 + props 签名
npx github:wangxiaobo97/qiguanui-registry list-icons 搜索         # 图标名（71 个，Qi 前缀）
npx github:wangxiaobo97/qiguanui-registry outdated --src ./src    # 本地与 registry 的差异
npx github:wangxiaobo97/qiguanui-registry add table --dry-run     # 只看会写哪些文件
```

也可以指定线上 registry（默认找不到本地 `public/r` 时自动回退到 GitHub Pages）：
`--registry https://wangxiaobo97.github.io/qiguanui-registry/r`，或用环境变量 `QIGUANUI_REGISTRY` 设一次。

**不会覆盖你改过的文件。** 默认跳过已存在的文件并列出，只有 `--overwrite` 才重写。
这一点是刻意的：组件一旦落到你的仓库，就是你的代码。

### 两层组件：应用层与基础组件

- **应用层**（17 个）：`record-table`、`filter-bar`、`app-shell`、`detail-page`、`form-page`、
  `editable-table`、`auth-page`、`notification-center`、`panel`、`stat-card`、`empty-state`，
  图表卡 `contributions-card`、`bar-list-card`、`funnel-chart-card`，
  以及 AI 组件 `ai-composer`、`ai-thinking-card`、`ai-tool-call-card`。装一个就带上一整块行为
  （工具栏、多选、分页、吸底保存条），依赖的基础组件会自动带上。
- **基础组件**（54 个）：零件，自己拼。

两层的选用标准不同：前者看**契约**（props / 插槽能不能对上你的数据），后者看**视觉**。
判断信号很简单 —— 页面里第三次重写同一段工具栏时，就该换成应用层了。

### 方式二：从 npm（`npm publish` 之后可用）

包已经按可发布形态准备好（`files` 只带 CLI 与 registry，143 kB，不把 vue / reka-ui 塞进别人的依赖树）。
发布后把上面的 `node bin/qiguanui.mjs` 换成：

```bash
npx @qiguan/qiguanui-vue add button table toast --src ./src
```

`npx` 走包内自带的 registry，不需要网络访问文档站，也没有分享码门槛。

### 方式三：手动复制

`public/r/` 里每个组件一份 JSON（`<组件名>.json`），含全部文件正文与依赖关系。
文档站每个组件页的「安装」区也列了该装的公共文件清单，照着路径复制同样可以。

## 目录

```
src/components/<组件族>/    组件源码，一个族一个目录
src/styles/                 tokens / typography / table / motion 等样式入口
src/lib/cx.ts               class 合并（Tailwind v4 + tailwind-merge）
public/r/                   registry 产物：57 条 JSON，供 CLI 与 AI 读取
public/llms.txt             给 AI 的紧凑索引：10 条铁律 + 组件清单 + 361 条 props
scripts/build-registry.mjs  从源码重新抽取 props 与文件，生成上面两份产物
bin/qiguanui.mjs            零依赖 CLI（只用 node 内置模块）
src/docs/                   文档站（本站）；src/pages/ 是整页模板
tests/                      vitest + jsdom，144 条
```

## 本地开发

```bash
npm install
npm run dev      # 先构建 registry，再起 vite（http://localhost:5175）
npm run build    # registry + vue-tsc + vite build，产物在 dist/
npm test         # 144 条：冒烟 89（组件逐个挂载）+ 交互 55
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
