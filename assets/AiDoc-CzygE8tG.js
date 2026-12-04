import{En as e,Gt as t,Ht as n,Ut as r,Yt as i,Zt as a,d as o,dn as s,f as c,pn as l,qn as u,zt as d}from"./index-m5rK8Rz3.js";import{t as f}from"./GuidePage-CTM2El_b.js";import{t as p}from"./DocSection-NBrrFZ79.js";import{t as m}from"./CodeBlock-DHlt_VJT.js";var h={class:`flex flex-col gap-2`},g={class:`flex flex-col gap-2`},_={class:`flex flex-col gap-2 pt-2`},v={class:`overflow-hidden rounded-2xl border border-border-button-default`},y={class:`w-full border-collapse text-left`},b={class:`w-[140px] px-4 py-2.5 align-top text-body-2-medium whitespace-nowrap text-text-primary`},x={class:`px-4 py-2.5 text-body-2-regular text-text-secondary`},S={class:`flex flex-col gap-2`},C={class:`text-pretty`},w=`/llms.txt —— 铁律、组件清单与每个组件的 props（源码抽取）`,T=`/r/registry.json —— 组件索引；/r/<name>.json 是该组件的全部源码`,E=`读下面两个地址，然后写一个「客户续约风险」列表页。

- /llms.txt
  铁律与全部组件的 props 签名，先读这一份，不要猜 API
- /r/registry.json
  组件索引。找到要用的组件后，再读 /r/<name>.json 拿它的完整源码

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
- 顶部两个数：待续约、已流失`,D=a({__name:`AiDoc`,setup(a){let D=c.length+o.length,O=[{tool:`Cursor`,how:`@ 上 public/llms.txt 与要改的组件目录；规则写进 .cursor/rules`},{tool:`Claude Code`,how:`CLAUDE.md 里 @public/llms.txt，需要实现细节时再让它读 public/r/<name>.json`},{tool:`任意对话`,how:`粘贴 llms.txt 全文，再附上要做的页面与字段`}],k=[`跑 vue-tsc --noEmit —— 类型过不了就是导入写错了，先看报错的路径。`,`对照组件页的 props 表核参数名，AI 最常错的是受控值的写法与事件名。`,`把生成的页面挂进 App.vue 的入口，再开 ?view=kit 看一眼有没有被样式带歪。`];return(a,o)=>(s(),r(f,{crumb:`快速入门`,title:`智能体接入`,description:`把规则与组件清单交给 AI，产出的页面直接能编译。`},{default:e(()=>[i(p,{title:`地址`},{default:e(()=>[n(`div`,h,[n(`div`,g,[o[0]||=n(`p`,{class:`text-body-medium text-text-primary`},`规则与签名`,-1),i(m,{code:w,variant:`inline`,prompt:!1,label:`/llms.txt`}),n(`p`,{class:`text-body-2-regular text-text-tertiary`},` 一份文件装完：十条铁律、`+u(D)+` 个组件的一句话说明、每个组件的 props / emits / slots。props 由构建脚本从 defineProps 抽取，与源码同源。 `)]),n(`div`,_,[o[1]||=n(`p`,{class:`text-body-medium text-text-primary`},`源码`,-1),i(m,{code:T,variant:`inline`,prompt:!1,label:`/r`}),o[2]||=n(`p`,{class:`text-body-2-regular text-text-tertiary`},` 每个组件族一条 JSON，含文件正文、外部依赖与兄弟依赖。AI 需要精确实现细节时读它，不用翻仓库。 `,-1)])])]),_:1}),i(p,{title:`提示词`},{default:e(()=>[i(m,{code:E,label:`prompt`})]),_:1}),i(p,{title:`放到工具里`},{default:e(()=>[n(`div`,v,[n(`table`,y,[o[3]||=n(`thead`,null,[n(`tr`,{class:`border-b border-separator-border`},[n(`th`,{class:`px-4 py-2.5 text-caption-1-medium font-normal text-text-tertiary`},`工具`),n(`th`,{class:`px-4 py-2.5 text-caption-1-medium font-normal text-text-tertiary`},`做法`)])],-1),n(`tbody`,null,[(s(),t(d,null,l(O,e=>n(`tr`,{key:e.tool,class:`border-b border-separator-border last:border-b-0`},[n(`td`,b,u(e.tool),1),n(`td`,x,u(e.how),1)])),64))])])])]),_:1}),i(p,{title:`产出后`},{default:e(()=>[n(`ul`,S,[(s(),t(d,null,l(k,e=>n(`li`,{key:e,class:`flex gap-2 text-body-2-regular text-text-secondary`},[o[4]||=n(`span`,{class:`mt-2 size-1 shrink-0 rounded-full bg-text-tertiary`,"aria-hidden":`true`},null,-1),n(`span`,C,u(e),1)])),64))])]),_:1})]),_:1}))}});export{D as default};