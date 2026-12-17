import{At as e,Ft as t,Lt as n,Pt as r,Qt as i,Ut as a,Vt as o,Xt as s,gn as c,sn as l}from"./vendor-reka-BeLN_CfF.js";import{t as u}from"./GuidePage-DgV5u2wb.js";import{t as d}from"./DocSection-CX3LxmC8.js";import{t as f}from"./CodeBlock-pzCiLfzi.js";import{n as p,r as m}from"./data-mb4io1dt.js";var h={class:`flex flex-col gap-2`},g={class:`text-pretty`},_=`npm create vite@latest my-app -- --template vue-ts
cd my-app
npm i tailwindcss @tailwindcss/vite reka-ui tailwind-merge`,v=`# 在你的项目根目录直接执行，无需克隆组件库仓库
npx github:wangxiaobo97/qiguanui-registry add button table toast --src ./src`,y=`npx github:wangxiaobo97/qiguanui-registry list                  # 54 个组件的名字与一句话
npx github:wangxiaobo97/qiguanui-registry info table            # 文件、依赖、props 签名
npx github:wangxiaobo97/qiguanui-registry list-icons 搜索       # 图标名（55 个）
npx github:wangxiaobo97/qiguanui-registry outdated --src ./src  # 本地与 registry 的差异
npx github:wangxiaobo97/qiguanui-registry add button --dry-run  # 只看会写哪些文件`,b=`# 先看差异，再决定覆盖哪些
npx github:wangxiaobo97/qiguanui-registry outdated --src ./src

# 更新（只会重写已存在且内容变了的文件）
npx github:wangxiaobo97/qiguanui-registry add button --overwrite --src ./src`,x=`@import "tailwindcss";
@import "./styles/tokens.css";
@import "./styles/utilities.css";
@import "./styles/table.css";
@import "./styles/motion.css";`,S=`cp -r src/components/button src/components/icon 你的项目/src/components/
cp src/lib/cx.ts 你的项目/src/lib/`,C=`<!-- 组件页的「安装」区会把该组件族的文件清单列全，照着复制最稳 -->

// 页面脚本里：
import Button from "@/components/button/Button.vue";

<!-- 模板里： -->
<Button leading-icon="QiPlus">新建客户</Button>`,w=`npx github:wangxiaobo97/qiguanui-registry add --all --src ./src`,T=`# 组件索引：名字、标题、一句话、类型
curl -s https://wangxiaobo97.github.io/qiguanui-registry/r/registry.json

# 单个组件族的全部文件（path / content / dependencies）
curl -s https://wangxiaobo97.github.io/qiguanui-registry/r/button.json`,E=a({__name:`InstallDoc`,setup(a){let E=m.length+p.length,D=[`漏掉 tokens.css 那行 @import 不会报错，但所有颜色与字号失效 —— 页面会变成浏览器默认样式。`,`reka-ui 对版本敏感，装的是精确版本；升到下一个 minor 前先跑一遍组件自检页。`,`cx.ts 只有十几行，但每个组件的类名合并都靠它，漏拷会在运行时抛错而不是编译期。`,`组件内部用 @/ 互相引用。项目没配这个别名时 CLI 会报出来，别忽略那条提示。`,`.qiguanui.json 要提交进仓库：团队里谁跑升级都靠它对差异，删了就只剩「全都算本地已改」。`];return(a,p)=>(s(),t(u,{crumb:`快速入门`,title:`安装`,description:`组件以源码形式写进项目，不是 npm 包。装完可直接改。`},{default:l(()=>[o(d,{title:`前置`,description:`Vue 3.5 + Tailwind v4 + Vite，且项目已经能跑 Tailwind —— 样式变量是挂在 Tailwind v4 的 @theme 上的。`},{default:l(()=>[o(f,{code:_,label:`从零开始`,prompt:!1})]),_:1}),o(d,{title:`装组件`,description:`一条命令。依赖闭包自己带上：styles、cx、icon，外加你点名的组件。`},{default:l(()=>[o(f,{code:v,label:`terminal`,prompt:!1}),p[0]||=r(`p`,{class:`text-body-2-regular text-pretty text-text-tertiary`},` 它会做四件事：拉齐依赖闭包 → 跳过已存在的文件（加 --overwrite 才覆盖，保护你改过的代码）→ 生成 src/styles/main.css → 检查 @ 别名与缺的 npm 依赖。 `,-1),o(f,{code:y,label:`其他命令`,prompt:!1})]),_:1}),o(d,{title:`样式入口`,description:`CLI 会在首次安装时生成 main.css；项目已有自己的入口就手动补这几行。`},{default:l(()=>[p[1]||=r(`p`,{class:`text-body-2-regular text-pretty text-text-tertiary`},` 顺序不能换 —— tokens 必须早于 utilities，否则 utilities 里的 var() 解析不到值。 `,-1),o(f,{code:x,label:`main.css`})]),_:1}),o(d,{title:`使用`},{default:l(()=>[o(f,{code:C,label:`CustomersPage.vue`})]),_:1}),o(d,{title:`升级`,description:`组件是复制进项目的源码，所以没有「锁版本」这回事 —— 靠 .qiguanui.json 记录装过什么、当时长什么样。`},{default:l(()=>[o(f,{code:b,label:`terminal`,prompt:!1}),p[2]||=r(`p`,{class:`text-body-2-regular text-pretty text-text-tertiary`},` 比对分四类：有新版本（你没动过，可安全覆盖）、本地已改（覆盖会丢你的改动）、文件缺失、registry 里已没有。 记录里只存指纹不存全文，改过哪一行它不猜。 `,-1)]),_:1}),o(d,{title:`手动拷贝`,description:`不想让脚本碰磁盘时走这条。一个组件族是一个目录，兄弟组件与图标库要一并带上。`},{default:l(()=>[o(f,{code:S,label:`terminal`,prompt:!1})]),_:1}),o(d,{title:`取 registry`,description:`每个组件族一条 JSON：文件路径、正文、外部依赖、兄弟依赖。给脚本和 AI 用。`},{default:l(()=>[o(f,{code:T,label:`terminal`,prompt:!1}),p[3]||=r(`p`,{class:`text-body-2-regular text-pretty text-text-tertiary`},` 索引在 /r/registry.json，单条是 /r/<组件名>.json。CLI 读的就是这两个地址，缺文件时用它反查最准。 `,-1)]),_:1}),o(d,{title:`整套搬走`,description:`全量 ${E} 个组件一次写入，适合做对照或 fork 一套自己维护。`},{default:l(()=>[o(f,{code:w,label:`terminal`,prompt:!1})]),_:1},8,[`description`]),o(d,{title:`注意`},{default:l(()=>[r(`ul`,h,[(s(),n(e,null,i(D,e=>r(`li`,{key:e,class:`flex gap-2 text-body-2-regular text-text-secondary`},[p[4]||=r(`span`,{class:`mt-2 size-1 shrink-0 rounded-full bg-text-tertiary`,"aria-hidden":`true`},null,-1),r(`span`,g,c(e),1)])),64))])]),_:1})]),_:1}))}});export{E as default};