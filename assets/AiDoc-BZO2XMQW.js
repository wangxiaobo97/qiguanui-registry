import{$t as e,Ft as t,Ht as n,It as r,Rt as i,Wt as a,Zt as o,_n as s,cn as c,jt as l}from"./vendor-reka-CL2tt76H.js";import{t as u}from"./GuidePage-gx9ZqVJh.js";import{t as d}from"./DocSection-C-B3u4Un.js";import{t as f}from"./CodeBlock-DTr11CoX.js";import{n as p,r as m}from"./data-Bzs5T5AI.js";var h={class:`flex flex-col gap-2`},g={class:`flex flex-col gap-2`},_={class:`flex flex-col gap-2 pt-2`},v={class:`overflow-hidden rounded-2xl border border-border-button-default`},y={class:`w-full border-collapse text-left`},b={class:`w-[140px] px-4 py-2.5 align-top text-body-2-medium whitespace-nowrap text-text-primary`},x={class:`px-4 py-2.5 text-body-2-regular text-text-secondary`},S={class:`flex flex-col gap-2`},C={class:`text-pretty`},w=`https://wangxiaobo97.github.io/qiguanui-registry/llms.txt`,T=`https://wangxiaobo97.github.io/qiguanui-registry/r/registry.json`,E=`读下面两个地址，然后写一个「客户续约风险」列表页。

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
- 顶部两个数：待续约、已流失`,D=a({__name:`AiDoc`,setup(a){let D=m.length+p.length,O=[{tool:`Cursor`,how:`@ 上 public/llms.txt 与要改的组件目录；规则写进 .cursor/rules`},{tool:`Claude Code`,how:`CLAUDE.md 里 @public/llms.txt，需要实现细节时再让它读 public/r/<name>.json`},{tool:`任意对话`,how:`粘贴 llms.txt 全文，再附上要做的页面与字段`}],k=[`跑 vue-tsc --noEmit —— 类型过不了就是导入写错了，先看报错的路径。`,`对照组件页的 props 表核参数名，AI 最常错的是受控值的写法与事件名。`,`把生成的页面挂进 App.vue 的入口，再开 ?view=kit 看一眼有没有被样式带歪。`];return(a,p)=>(o(),r(u,{crumb:`快速入门`,title:`智能体接入`,description:`把规则与组件清单交给 AI，产出的页面直接能编译。`},{default:c(()=>[n(d,{title:`地址`},{default:c(()=>[t(`div`,h,[t(`div`,g,[p[0]||=t(`p`,{class:`text-body-medium text-text-primary`},`规则与签名`,-1),n(f,{code:w,variant:`inline`,prompt:!1,label:`/llms.txt`}),t(`p`,{class:`text-body-2-regular text-text-tertiary`},` 一份文件装完：十条铁律、`+s(D)+` 个组件的一句话说明、每个组件的 props / emits / slots。props 由构建脚本从 defineProps 抽取，与源码同源。 `)]),t(`div`,_,[p[1]||=t(`p`,{class:`text-body-medium text-text-primary`},`源码`,-1),n(f,{code:T,variant:`inline`,prompt:!1,label:`/r`}),p[2]||=t(`p`,{class:`text-body-2-regular text-text-tertiary`},` 每个组件族一条 JSON，含文件正文、外部依赖与兄弟依赖。AI 需要精确实现细节时读它，不用翻仓库。 `,-1)])])]),_:1}),n(d,{title:`提示词`},{default:c(()=>[n(f,{code:E,label:`prompt`})]),_:1}),n(d,{title:`放到工具里`},{default:c(()=>[t(`div`,v,[t(`table`,y,[p[3]||=t(`thead`,null,[t(`tr`,{class:`border-b border-separator-border`},[t(`th`,{class:`px-4 py-2.5 text-caption-1-medium font-normal text-text-tertiary`},`工具`),t(`th`,{class:`px-4 py-2.5 text-caption-1-medium font-normal text-text-tertiary`},`做法`)])],-1),t(`tbody`,null,[(o(),i(l,null,e(O,e=>t(`tr`,{key:e.tool,class:`border-b border-separator-border last:border-b-0`},[t(`td`,b,s(e.tool),1),t(`td`,x,s(e.how),1)])),64))])])])]),_:1}),n(d,{title:`产出后`},{default:c(()=>[t(`ul`,S,[(o(),i(l,null,e(k,e=>t(`li`,{key:e,class:`flex gap-2 text-body-2-regular text-text-secondary`},[p[4]||=t(`span`,{class:`mt-2 size-1 shrink-0 rounded-full bg-text-tertiary`,"aria-hidden":`true`},null,-1),t(`span`,C,s(e),1)])),64))])]),_:1})]),_:1}))}});export{D as default};