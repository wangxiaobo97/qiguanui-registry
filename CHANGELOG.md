# 变更记录

版本号跟随组件源码的**对外契约**：props / emits / 插槽改名、组件删除、安装方式变化，进 minor。
样式微调与内部重构不改版本号 —— 但那意味着 `add --overwrite` 之后视觉可能有细微差别，
所以要更新用 `qiguanui outdated` 看清单，而不是无脑覆盖。

## 0.4.4 — 2026-12-04

### 修复

- **文档站底部的外观图标改左对齐**：上一版把它靠右放，260 宽的侧栏里单独一个图标
  贴在右下角，像漏排了一格。现在落在 `px-1 + size-8` 内居中的位置上，与搜索框的
  放大镜、品牌文字共享同一条左基线。

## 0.4.3 — 2026-12-04

文档站侧栏取消收起 —— 上一版刚加的 260 → 72，实测不好看也不好用，撤掉。

### 变更

- **文档站侧栏固定 260 宽，不再有收起按钮**。理由：组件文档是「按名字找条目」的场景，
  条目名本身就是索引；收成 72 的图标栏后要逐个 hover 才认得出，查找反而变慢。
  真正需要腾横向空间的是产品里的台账页，所以收起只在模板站的 `AppShell` 上提供。
- 文档站底部条只剩外观开关一个图标（右对齐），品牌行回到「Qiguan UI + Vue」。
  窄屏顶栏不变，仍是外观 + 目录两个入口。

### 说明

- `AppShell` 的 `collapsible` / `collapsed` / `#sidebar-actions` 全部保留，模板站继续用：
  底部条是「头像 + 用户名/角色 …… 外观 + 收起」，收起后 64 宽内竖排一列图标。
- `DocNav` 的 `compact` 能力保留（默认关），当前没有任何页面传它；将来若要做窄栏
  图标导航可以直接用。

## 0.4.2 — 2026-12-04

外观开关从「文字按钮」变成图标，并把两个外壳的收起 / 换肤入口摆到该在的位置。

### 新增

- **`AppShell` 的 `#sidebar-actions` 插槽**：底部条右侧、收起按钮左边，用来放外观开关
  之类的小工具。插槽带 `collapsed` 参数，收起后自己决定缩成多大。
- **暗色在模板页生效**：亮/暗偏好整站共用一份（`qiguanui-theme`），从文档切到模板
  不再换一身皮。`src/docs/theme.ts` 提到 `src/lib/theme.ts`，`main.ts` 在挂载前统一
  上色（原来只对 `view=docs` 生效，模板页固定亮色）。
- 图标补 `QiSun` / `QiMoonWaningCrescent`（53 → 55），取自上游 qingicon。

### 变更

- **`AppShell` 的收起按钮从品牌行挪到底部条**：240 宽时品牌行右侧确实是唯一空位，
  但收到 64 之后，品牌只剩一个标，按钮挤在旁边会把标挤歪；底部这行本来就是工具区，
  收起后正好变成「头像 + 一列图标」。
- 文档站侧栏可收起（260 → 72，只留图标）：按钮在品牌行右侧，状态存
  `qiguanui.docs.nav-collapsed`。紧凑态隐藏搜索框、分组标题换成一条分隔线、条目居中并
  带 `title`；⌘K 会先把侧栏展开再聚焦输入框。
- 文档站底部「外观 + 暗色」改成单个图标按钮（太阳 / 月牙），窄屏顶栏同步改图标。
- 模板页底部条：用户块只留人，右边是「外观 + 收起」两个图标；窄屏没有侧栏，
  顶栏补一个外观开关（`lg:hidden`）。

### 兼容

- `AppShell` 的 props / 事件没变，只有按钮位置变了；`collapsible` 关闭时行为完全不变。
- 如果自己实现了 `#sidebar-footer` 并把工具按钮塞在里面，可以挪到 `#sidebar-actions`，
  不挪也能用（就是收起态下宽度会紧）。

## 0.4.1 — 2026-12-04

三处「看代码是对的、上屏不对」的修正，加一个侧栏收起。

### 新增

- **`AppShell` 可收起**：`collapsible` + `collapsed`（配合 `v-model:collapsed`），240 → 64。
  收起后品牌只留标记、分组标题换成一条分隔线、条目居中并用 `title` 兜住名字、
  未读数退化成红点、底部只剩头像。收起状态归使用方 —— 组件不碰 localStorage，
  也不自己记，否则同一个壳在两个页面里会各记一份。
- 模板站外壳把偏好写进 `localStorage`（`qiguanui.shell.collapsed`）：模板页之间是
  整页跳转，不记的话每点一次菜单侧栏就自己弹回来。

### 修复

- **`Pagination` 只有一页时整块不渲染** → 一页也画，两个箭头置灰。
  分页器在页脚回答的是「一共几页、现在第几页」，不是「能不能翻」；
  只有一页就消失，页脚高度会跟着数据量跳一下。
- **`RecordTable` 一页时分页器也消失** → 只要传了 `pageSize` 就一直有。
- 风险事件、策略台账的表格底部补上分页（原先只有一行「共 N 条」）。
- **操作列表头右对齐**：事件 / 策略 / 规则 / 客户四个台账的操作列，表头与按钮统一
  改左对齐。原先 `align: "right"` 只落在操作列上，它是整张表里唯一一条不跟左基线的
  表头；数值列（金额、命中数、占比）仍保留右对齐 —— 数字右对齐才看得清位数。

### 变更（模板站）

- 品牌名统一为 **Qiguan UI**（侧栏、错误页、文档站标题、页面 title）
- 商机详情：标签栏从「左栏内部」提到两栏之上、占满整宽；右栏固定 320，左栏自适应；
  基本信息改成 label 定宽 + 值左对齐，并去掉每行的下边框（原来值被顶到右边，
  和下一列的 label 只隔十几像素，两段字连成一片，读不出哪半截属于谁）
- props 359 → 361，交互用例 39 → 42（总数 108 → 111）

## 0.4.0 — 2026-12-04

把 `src/pages/` 里那几段「每个台账页都要重写一遍」的结构，抽成 9 个可安装的**应用层组件**。
这是 0.3.0 之后唯一一次「装完能少写代码」的版本，不是补文档。

### 新增（应用层，`qiguanui add <name>` 可直接装）

| 条目 | 收编了什么 |
| --- | --- |
| `record-table` | 卡片 + 工具栏 + 多选（全选三态）+ 分页 + 窄屏卡片列表 |
| `filter-bar` | 搜索 / 筛选 / 选中计数 / 批量动作 / 页面级动作的一行布局 |
| `app-shell` | 侧栏 + 顶栏 + 底栏三处导航读同一份 `nav` 数组 |
| `detail-page` | 详情头卡：标题、徽标、关键数字、主操作 |
| `form-page` | 整页表单骨架：带序号的 `FormSection`、可选右栏、吸底保存条 |
| `notification-center` | 搜索 + 全部/未读 + 列表；已读状态受控 |
| `panel` | 内容卡（原先只在 `pages/_shared` 里） |
| `stat-card` | KPI 卡（同上） |
| `empty-state` | 空状态：说清是没建过还是筛选没命中 |

装应用层条目会自动带上基础组件依赖，例如 `record-table` 会拉
`table / checkbox / pagination / panel`，不需要手写 `registryDependencies`。

### 变更

- 组件族 45 → 54，组件类 58 → 68，props 297 → 359，registry 49 → 57 条 JSON
- 文档站新增「应用组件」分组（9 页）与总览页 `?view=docs&p=app-index`；
  组件页的上下页把两层连成一条，面包屑按层分开
- `llms.txt` 第 3 / 4 节拆成「应用层 / 基础组件」两段，并说明两层的选用差别
- 模板页改成消费抽出来的组件：客户台账与规则台账用 `RecordTable + FilterBar`，
  商机详情用 `DetailPage`，通知中心用 `NotificationCenter`；`pages/_shared` 里
  的 `Panel` / `StatCard` / `FormSection` 三个副本已删除
- `AppShell` 新增 `contained`：外层已给定高度时（预览框、内嵌）不再撑满视口

### 修复

- `RecordTable` 页脚的分页会占满剩余宽度，把「上一页」挤到计数文字右边；
  改为按内容宽排，落到 `Pagination` 的紧凑档
- `scripts/check-pages.py` / `cdp-shot.py` 支持 `CHECK_WIDTH` / `SHOT_WIDTH`，
  窄屏复扫不再需要临时改脚本
- `scripts/cdp-verify.py` 固定连 `127.0.0.1`：Chrome 只监听 IPv4，
  写 `localhost` 时 Python 可能先解析到 `::1`，表现为 connection refused

### 兼容

- 全部为新增文件，0.3.0 装过的组件不需要改任何代码
- `Panel`、`StatCard`、`FormSection` 从 `pages/_shared` 搬到 `components/`：
  只影响本仓库的模板页，不影响使用方（他们原本也拿不到这三个文件）

## 0.3.0 — 2026-12-03

补齐 React 版有、Vue 版缺的两处**能力**（不是文档缺口，是要动源码的那种）。

### 新增

- **`StatusDot`**（在 badge 族里：`src/components/badge/StatusDot.vue`）
  12×12 光晕 + 6px 实心点，`green` / `yellow` / `indigo` 三档；暗色只把光晕降到 40% 透明度，
  中心点保持实心。固定 `aria-hidden`，语义由相邻文本承担
- **`TreeView` 多选**
  - `multiple` 开关：点一行是加上 / 去掉，不是替换
  - `modelValue: string | string[]`：单选传字符串、多选传数组；新增 `update:modelValue`
  - `role=tree` 带 `aria-multiselectable`，选中行右侧出对勾 —— 只靠背景色分不清「键盘焦点」与「已勾选」

### 变更

- 组件类 57 → 58，props 294 → 297；`badge.json` 现在包含两个文件
- 测试 71 → 80：新增 TreeView 的受控 / 非受控多选、disabled、aria，StatusDot 的三档配色与 `aria-hidden`

### 兼容

- `TreeView` 不传 `modelValue` 时行为与 0.2.0 完全一致（点一行替换选中），`select` 事件参数不变
- 老的 `:items` + `@select` 用法不需要改任何代码

## 0.2.0 — 2026-12-03

这一版的重点不是加组件，是让它能被别人接手、被 AI 正确使用。

### 新增

- **安装 CLI**（`bin/qiguanui.mjs`）
  - `add <组件...>` 按 registry 依赖闭包装文件；`--all` 装 45 个
  - 默认跳过已存在的文件，`--overwrite` 才覆盖；`--dry-run` 只列清单
  - 装完检查 `@` 别名、样式入口、npm 依赖，有问题 exit 1
  - `list` / `info <组件>` / `list-icons [关键字]` 三个查询命令
  - 写入 `<项目根>/.qiguanui.json` 记录已装文件与指纹，供 `outdated` 比对
- **registry 产物**：`public/r/` 49 条 JSON（文件正文、外部依赖、兄弟依赖、按组件分组的 props），`registry.json` 索引带版本号
- **`public/llms.txt`**：给 AI 的紧凑索引 —— 9 条铁律 + 45 个组件清单 + 294 条 props 摘要
- **测试**：vitest + jsdom，71 条
  - 冒烟 58 条：57 个组件逐个挂载（子零件用真实父容器包起来）
  - 交互 13 条：Button 点击与 disabled、Input 回写与 aria-invalid、Checkbox 勾选、Table 渲染/排序/空态、Toast 队列、图标兜底

### 变更

- 文档页的 props 表改为**读源码**：属性名 / 类型 / 默认值 / 必填来自 `src/docs/api.json`，
  手写部分只留说明文案与插槽、事件行。表与实现不会再各自漂移。
- 组件页安装区改为「一条命令 + 可照着复制的文件清单」两条路，命令在前
- 安装页重写：CLI 为主路径，手动拷贝降为备用
- 首屏「复制安装命令」复制的是一条可执行命令，不再是文件清单
- **不带参数打开站点落在「开始使用」**：这个站点的对外入口就是文档，分享链接点开不该先看到一张 CRM 台账截图。台账页仍在 `?view=tpl&t=customers`
- `--registry` 可以指向线上分享链接：地址里的 `?sharecode=xxx` 会跟到每个文件名后面。
  以前拼成 `.../r?sharecode=xxx/button.json`，取回来是 403
- `add` 打印的路径：目标在 cwd 外面时显示绝对路径，不再是 `../../../../tmp/...`
- 文档补三处此前只在 React 版有的内容：`Table` 的「多选」「功能全开的完整示例（排序 + 分页 + 多选 + 批量删除）」
  「它和台账页不是一回事」，`Select` 的「长选项在窄容器里」。`llms.txt` 第 5 条同步写明
  **没有 `selectable` / 分页 / 筛选 props**，避免模型编参数

### 文档站

- **窄屏补导航**：侧栏是 `hidden lg:flex`，1024px 以下此前没有任何入口，分享链接在手机上只能看不能走。
  现在 lg 以下有 52px 顶栏（logo + 外观开关 + 目录按钮），抽屉里装的是同一份 `DocNav`
- **图标与分享信息**：新增 `public/favicon.svg`、`apple-touch-icon.png`、`og.png`（`scripts/make-brand-assets.py` 可重生成）；
  `index.html` 补 description、`theme-color`、`og:title/description`。
  图标写成 data URI —— 站点所有路径都在分享码后面，冷启动请求 `/favicon.svg` 会 403
- `TreeView` 的「不带连接线与紧凑行」两列并排改竖排：624px 的两列在 390 屏上会撑出横向滚动

### 修复

- **图标名拼错不再静默**：以前 `v-if` 为假、什么都不渲染、控制台也不响；现在渲染虚线空框占位并打开发态警告
- 组件页安装区的手抄清单漏 `table.css` 与 `motion.css`（照它复制，Table 会变形）；样式入口从 2 行 `@import` 补到 5 行
- `Input` 文档写「leading-icon / trailing-icon」，但 `Input` 没有 `trailingIcon`，右侧是 `#trailing` 插槽
- `Table` 的 `sort` 是事件，之前和属性混在一张表里
- 图标库共 53 个，没有设置/齿轮一类 —— 这条写进了 llms.txt，避免模型凭印象写 `QiSettings`

## 0.1.0 — 2026-11-26

初始版本。

- 45 个组件族（57 个 SFC）：表单、浮层、导航、数据展示、反馈
- 文档站：45 个组件页 + 6 个说明页 + 18 个整页模板
- 设计变量：`tokens.css` 语义色 / 字号档位 / 圆角，`utilities.css` 自定义工具类，`table.css` 表格骨架，`motion.css` 动效
- 图标出口 `QiIcon.vue` + `icons.json`（24 网格、线宽 2、53 个）
