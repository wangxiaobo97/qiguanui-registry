import{En as e,Gt as t,Ht as n,Ut as r,Yt as i,Zt as a,d as o,dn as s,f as c,pn as l,qn as u,zt as d}from"./index-m5rK8Rz3.js";import{t as f}from"./GuidePage-CTM2El_b.js";import{t as p}from"./DocSection-NBrrFZ79.js";import{t as m}from"./CodeBlock-DHlt_VJT.js";var h={class:`flex flex-col gap-2`},g={class:`text-pretty`},_=`npm create vite@latest my-app -- --template vue-ts
cd my-app
npm i tailwindcss @tailwindcss/vite reka-ui`,v=`# 在本仓库目录下执行，--src 指向你的项目
node bin/qiguanui.mjs add button table toast --src ../my-app/src`,y=`node bin/qiguanui.mjs list                  # 组件名与一句话
node bin/qiguanui.mjs info table            # 文件、依赖、props 签名
node bin/qiguanui.mjs list-icons 搜索       # 图标名（53 个）
node bin/qiguanui.mjs outdated              # 本地与 registry 的差异
node bin/qiguanui.mjs add button --dry-run  # 只看会写哪些文件`,b=`# 先看差异，再决定覆盖哪些
node bin/qiguanui.mjs outdated --src ../my-app/src

# 更新（只会重写已存在且内容变了的文件）
node bin/qiguanui.mjs add button --overwrite --src ../my-app/src`,x=`@import "tailwindcss";
@import "./styles/tokens.css";
@import "./styles/utilities.css";
@import "./styles/table.css";
@import "./styles/motion.css";`,S=`cp -r src/components/button src/components/icon 你的项目/src/components/
cp src/lib/cx.ts 你的项目/src/lib/`,C=`<!-- 组件页的「安装」区会把该组件族的文件清单列全，照着复制最稳 -->

// 页面脚本里：
import Button from "@/components/button/Button.vue";

<!-- 模板里： -->
<Button leading-icon="QiPlus">新建客户</Button>`,w=`node bin/qiguanui.mjs add --all --src ../my-app/src`,T=`# 组件索引：名字、标题、一句话、类型
curl -s localhost:5175/r/registry.json

# 单个组件族的全部文件（path / content / dependencies）
curl -s localhost:5175/r/button.json`,E=a({__name:`InstallDoc`,setup(a){let E=c.length+o.length,D=[`漏掉 tokens.css 那行 @import 不会报错，但所有颜色与字号失效 —— 页面会变成浏览器默认样式。`,`reka-ui 对版本敏感，装的是精确版本；升到下一个 minor 前先跑一遍组件自检页。`,`cx.ts 只有十几行，但每个组件的类名合并都靠它，漏拷会在运行时抛错而不是编译期。`,`组件内部用 @/ 互相引用。项目没配这个别名时 CLI 会报出来，别忽略那条提示。`,`.qiguanui.json 要提交进仓库：团队里谁跑升级都靠它对差异，删了就只剩「全都算本地已改」。`];return(a,o)=>(s(),r(f,{crumb:`快速入门`,title:`安装`,description:`组件以源码形式写进项目，不是 npm 包。装完可直接改。`},{default:e(()=>[i(p,{title:`前置`,description:`Vue 3.5 + Tailwind v4 + Vite，且项目已经能跑 Tailwind —— 样式变量是挂在 Tailwind v4 的 @theme 上的。`},{default:e(()=>[i(m,{code:_,label:`从零开始`,prompt:!1})]),_:1}),i(p,{title:`装组件`,description:`一条命令。依赖闭包自己带上：styles、cx、icon，外加你点名的组件。`},{default:e(()=>[i(m,{code:v,label:`terminal`,prompt:!1}),o[0]||=n(`p`,{class:`text-body-2-regular text-pretty text-text-tertiary`},` 它会做四件事：拉齐依赖闭包 → 跳过已存在的文件（加 --overwrite 才覆盖，保护你改过的代码）→ 生成 src/styles/main.css → 检查 @ 别名与缺的 npm 依赖。 `,-1),i(m,{code:y,label:`其他命令`,prompt:!1})]),_:1}),i(p,{title:`样式入口`,description:`CLI 会在首次安装时生成 main.css；项目已有自己的入口就手动补这几行。`},{default:e(()=>[o[1]||=n(`p`,{class:`text-body-2-regular text-pretty text-text-tertiary`},` 顺序不能换 —— tokens 必须早于 utilities，否则 utilities 里的 var() 解析不到值。 `,-1),i(m,{code:x,label:`main.css`})]),_:1}),i(p,{title:`使用`},{default:e(()=>[i(m,{code:C,label:`CustomersPage.vue`})]),_:1}),i(p,{title:`升级`,description:`组件是复制进项目的源码，所以没有「锁版本」这回事 —— 靠 .qiguanui.json 记录装过什么、当时长什么样。`},{default:e(()=>[i(m,{code:b,label:`terminal`,prompt:!1}),o[2]||=n(`p`,{class:`text-body-2-regular text-pretty text-text-tertiary`},` 比对分四类：有新版本（你没动过，可安全覆盖）、本地已改（覆盖会丢你的改动）、文件缺失、registry 里已没有。 记录里只存指纹不存全文，改过哪一行它不猜。 `,-1)]),_:1}),i(p,{title:`手动拷贝`,description:`不想让脚本碰磁盘时走这条。一个组件族是一个目录，兄弟组件与图标库要一并带上。`},{default:e(()=>[i(m,{code:S,label:`terminal`,prompt:!1})]),_:1}),i(p,{title:`取 registry`,description:`每个组件族一条 JSON：文件路径、正文、外部依赖、兄弟依赖。给脚本和 AI 用。`},{default:e(()=>[i(m,{code:T,label:`terminal`,prompt:!1}),o[3]||=n(`p`,{class:`text-body-2-regular text-pretty text-text-tertiary`},` 索引在 /r/registry.json，单条是 /r/<组件名>.json。CLI 读的就是这两个地址，缺文件时用它反查最准。 `,-1)]),_:1}),i(p,{title:`整套搬走`,description:`全量 ${E} 个组件一次写入，适合做对照或 fork 一套自己维护。`},{default:e(()=>[i(m,{code:w,label:`terminal`,prompt:!1})]),_:1},8,[`description`]),i(p,{title:`注意`},{default:e(()=>[n(`ul`,h,[(s(),t(d,null,l(D,e=>n(`li`,{key:e,class:`flex gap-2 text-body-2-regular text-text-secondary`},[o[4]||=n(`span`,{class:`mt-2 size-1 shrink-0 rounded-full bg-text-tertiary`,"aria-hidden":`true`},null,-1),n(`span`,g,u(e),1)])),64))])]),_:1})]),_:1}))}});export{E as default};