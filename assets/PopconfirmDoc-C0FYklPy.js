import{Ft as e,Ht as t,It as n,Vt as r,Wt as i,Zt as a,cn as o,pn as s}from"./vendor-reka-CL2tt76H.js";import{t as c}from"./Popconfirm-wMeN9GJv.js";import{d as l,l as u,o as d}from"./index-S81cMfp4.js";import{n as f}from"./DocsView-DqZ1ws4g.js";import{t as p}from"./DocSection-C-B3u4Un.js";import{t as m}from"./Preview-DLNIyVh_.js";import{n as h,r as g,t as _}from"./InstallBlock-CsBcH6Zw.js";import{t as v}from"./CodeBlock-D-I7D_nV.js";import{a as y}from"./data-B9c0ChnJ.js";var b={class:`flex flex-wrap items-center gap-3`},x=`把 src/components/popconfirm/ 下的文件按路径复制进项目，并在根组件挂载 <ConfirmDialog />。`,S=`<Popconfirm
  title="确认删除这条风控规则？"
  description="删除后 5 分钟内全网失效，无法撤销。"
  confirm-variant="danger"
  confirm-text="确认删除"
  @confirm="onDelete"
>
  <Button variant="danger" size="small">删除规则</Button>
</Popconfirm>`,C=`import { confirm } from "@/components/popconfirm/confirm";

async function handleDisable() {
  const ok = await confirm.danger(
    "确认批量停用所选规则？",
    "停用后可在操作审计日志中一键回滚。",
    "确认停用",
  );
  if (ok) toast.success("已停用所选规则");
}`,w=i({__name:`PopconfirmDoc`,setup(i){let w=y(`popconfirm`);async function T(){await d.danger(`确认批量停用所选规则？`,`停用后可在操作审计日志中一键回滚。`,`确认停用`)?u.success(`已确认执行停用操作`):u.info(`已取消操作`)}return(i,d)=>(a(),n(f,{slug:`popconfirm`,title:s(w).title,description:s(w).description},{default:o(()=>[t(g,{code:S,"install-command":x},{default:o(()=>[e(`div`,b,[t(c,{title:`确认删除这条风控规则？`,description:`删除后 5 分钟内全网失效，无法撤销。`,"confirm-variant":`danger`,"confirm-text":`确认删除`,onConfirm:d[0]||=e=>s(u).success(`已删除规则`)},{default:o(()=>[t(l,{variant:`danger`,size:`small`},{default:o(()=>[...d[2]||=[r(`气泡确认删除`,-1)]]),_:1})]),_:1}),t(l,{variant:`secondary`,size:`small`,onClick:T},{default:o(()=>[...d[3]||=[r(` 命令式 confirm() `,-1)]]),_:1})])]),_:1}),t(_,{slug:`popconfirm`,deps:[`reka-ui`]}),t(p,{title:`行内气泡确认`,description:`挂在删除、停用等行内操作按钮旁，无需弹窗打断当前视线。`},{default:o(()=>[t(m,null,{default:o(()=>[t(c,{title:`确认重置当前筛选条件？`,description:`将恢复为默认展示列与排序。`,onConfirm:d[1]||=e=>s(u).info(`已重置筛选`)},{default:o(()=>[t(l,{variant:`secondary`,size:`small`},{default:o(()=>[...d[4]||=[r(`重置筛选`,-1)]]),_:1})]),_:1})]),_:1}),t(v,{code:S})]),_:1}),t(p,{title:`命令式 confirm()`,description:`在应用根部挂一次 ConfirmDialog，业务代码直接 await confirm.danger(...) 即可。`},{default:o(()=>[t(m,null,{default:o(()=>[t(l,{variant:`danger`,size:`small`,onClick:T},{default:o(()=>[...d[5]||=[r(`批量停用所选规则`,-1)]]),_:1})]),_:1}),t(v,{code:C})]),_:1}),t(h,{slug:`popconfirm`})]),_:1},8,[`title`,`description`]))}});export{w as default};