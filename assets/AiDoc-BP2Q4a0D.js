import{At as e,Ft as t,Lt as n,Pt as r,Qt as i,Ut as a,Vt as o,Xt as s,gn as c,sn as l}from"./vendor-reka-BeLN_CfF.js";import{t as u}from"./GuidePage-B91m_Dkd.js";import{t as d}from"./DocSection-CX3LxmC8.js";import{t as f}from"./CodeBlock-BacTBm8D.js";import{n as p,r as m}from"./data-COyLtlYI.js";var h={class:`flex flex-col gap-2`},g={class:`flex flex-col gap-2`},_={class:`flex flex-col gap-2 pt-2`},v={class:`overflow-hidden rounded-2xl border border-border-button-default`},y={class:`w-full border-collapse text-left`},b={class:`w-[140px] px-4 py-2.5 align-top text-body-2-medium whitespace-nowrap text-text-primary`},x={class:`px-4 py-2.5 text-body-2-regular text-text-secondary`},S={class:`flex flex-col gap-2`},C={class:`text-pretty`},w=`https://wangxiaobo97.github.io/qiguanui-registry/llms.txt`,T=`https://wangxiaobo97.github.io/qiguanui-registry/r/registry.json`,E=`读下面两个地址，然后写一个「客户续约风险」列表页。

- https://wangxiaobo97.github.io/qiguanui-registry/llms.txt
  铁律与全部组件的 props 签名，先读这一份，不要猜 API
- https://wangxiaobo97.github.io/qiguanui-registry/r/registry.json
  组件索引。找到要用的组件后，再读 https://wangxiaobo97.github.io/qiguanui-registry/r/<name>.json 拿它的完整源码
  （如需自动安装到项目，运行 npx github:wangxiaobo97/qiguanui-registry add <name> --src ./src）

要求：
1. 只用清单里有的组件
2. 默认导入并指到具体文件：import Button from "@/components/button/Button.vue"（不要加花括号，也没有桶文件）
3. 图标只传 icons.json 里有的名字，不确定就只写文字
4. 颜色、字号只用语义 token，不写 hex 与 px
5. 台账页用 Table + Pagination，不要自己拼 <table>
6. 字段只取下面给的，不要带组件示例里的字段
7. 输出完整文件，不省略

页面字段：
- 客户名称 / 负责人 / 到期日 / 续约金额
- 顶部两个数：待续约、已流失`,D=a({__name:`AiDoc`,setup(a){let D=m.length+p.length,O=[{tool:`Cursor`,how:`@ 上 public/llms.txt 与要改的组件目录；规则写进 .cursor/rules`},{tool:`Claude Code`,how:`CLAUDE.md 里 @public/llms.txt，需要实现细节时再让它读 public/r/<name>.json`},{tool:`任意对话`,how:`粘贴 llms.txt 全文，再附上要做的页面与字段`}],k=[`跑 vue-tsc --noEmit —— 类型过不了就是导入写错了，先看报错的路径。`,`对照组件页的 props 表核参数名，AI 最常错的是受控值的写法与事件名。`,`把生成的页面挂进 App.vue 的入口，再开 ?view=kit 看一眼有没有被样式带歪。`];return(a,p)=>(s(),t(u,{crumb:`快速入门`,title:`智能体接入`,description:`把规则与组件清单交给 AI，产出的页面直接能编译。`},{default:l(()=>[o(d,{title:`地址`},{default:l(()=>[r(`div`,h,[r(`div`,g,[p[0]||=r(`p`,{class:`text-body-medium text-text-primary`},`规则与签名`,-1),o(f,{code:w,variant:`inline`,prompt:!1,label:`/llms.txt`}),r(`p`,{class:`text-body-2-regular text-text-tertiary`},` 一份文件装完：十条铁律、`+c(D)+` 个组件的一句话说明、每个组件的 props / emits / slots。props 由构建脚本从 defineProps 抽取，与源码同源。 `)]),r(`div`,_,[p[1]||=r(`p`,{class:`text-body-medium text-text-primary`},`源码`,-1),o(f,{code:T,variant:`inline`,prompt:!1,label:`/r`}),p[2]||=r(`p`,{class:`text-body-2-regular text-text-tertiary`},` 每个组件族一条 JSON，含文件正文、外部依赖与兄弟依赖。AI 需要精确实现细节时读它，不用翻仓库。 `,-1)])])]),_:1}),o(d,{title:`提示词`},{default:l(()=>[o(f,{code:E,label:`prompt`})]),_:1}),o(d,{title:`放到工具里`},{default:l(()=>[r(`div`,v,[r(`table`,y,[p[3]||=r(`thead`,null,[r(`tr`,{class:`border-b border-separator-border`},[r(`th`,{class:`px-4 py-2.5 text-caption-1-medium font-normal text-text-tertiary`},`工具`),r(`th`,{class:`px-4 py-2.5 text-caption-1-medium font-normal text-text-tertiary`},`做法`)])],-1),r(`tbody`,null,[(s(),n(e,null,i(O,e=>r(`tr`,{key:e.tool,class:`border-b border-separator-border last:border-b-0`},[r(`td`,b,c(e.tool),1),r(`td`,x,c(e.how),1)])),64))])])])]),_:1}),o(d,{title:`产出后`},{default:l(()=>[r(`ul`,S,[(s(),n(e,null,i(k,e=>r(`li`,{key:e,class:`flex gap-2 text-body-2-regular text-text-secondary`},[p[4]||=r(`span`,{class:`mt-2 size-1 shrink-0 rounded-full bg-text-tertiary`,"aria-hidden":`true`},null,-1),r(`span`,C,c(e),1)])),64))])]),_:1})]),_:1}))}});export{D as default};