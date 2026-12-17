import{Bt as e,Ft as t,Pt as n,Ut as r,Vt as i,Xt as a,fn as o,sn as s}from"./vendor-reka-BeLN_CfF.js";import{t as c}from"./Popconfirm-BaRYkHUG.js";import{d as l,l as u,o as d}from"./index-BsBfY31d.js";import{n as f}from"./DocsView-BZWgCa1D.js";import{t as p}from"./DocSection-CX3LxmC8.js";import{t as m}from"./Preview-CCvCzcCH.js";import{n as h,r as g,t as _}from"./InstallBlock-C8tkbCTw.js";import{t as v}from"./CodeBlock-Ds219An7.js";import{a as y}from"./data-Bzs5T5AI.js";var b={class:`flex flex-wrap items-center gap-3`},x=`把 src/components/popconfirm/ 下的文件按路径复制进项目，并在根组件挂载 <ConfirmDialog />。`,S=`<Popconfirm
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
}`,w=r({__name:`PopconfirmDoc`,setup(r){let w=y(`popconfirm`);async function T(){await d.danger(`确认批量停用所选规则？`,`停用后可在操作审计日志中一键回滚。`,`确认停用`)?u.success(`已确认执行停用操作`):u.info(`已取消操作`)}return(r,d)=>(a(),t(f,{slug:`popconfirm`,title:o(w).title,description:o(w).description},{default:s(()=>[i(g,{code:S,"install-command":x},{default:s(()=>[n(`div`,b,[i(c,{title:`确认删除这条风控规则？`,description:`删除后 5 分钟内全网失效，无法撤销。`,"confirm-variant":`danger`,"confirm-text":`确认删除`,onConfirm:d[0]||=e=>o(u).success(`已删除规则`)},{default:s(()=>[i(l,{variant:`danger`,size:`small`},{default:s(()=>[...d[2]||=[e(`气泡确认删除`,-1)]]),_:1})]),_:1}),i(l,{variant:`secondary`,size:`small`,onClick:T},{default:s(()=>[...d[3]||=[e(` 命令式 confirm() `,-1)]]),_:1})])]),_:1}),i(_,{slug:`popconfirm`,deps:[`reka-ui`]}),i(p,{title:`行内气泡确认`,description:`挂在删除、停用等行内操作按钮旁，无需弹窗打断当前视线。`},{default:s(()=>[i(m,null,{default:s(()=>[i(c,{title:`确认重置当前筛选条件？`,description:`将恢复为默认展示列与排序。`,onConfirm:d[1]||=e=>o(u).info(`已重置筛选`)},{default:s(()=>[i(l,{variant:`secondary`,size:`small`},{default:s(()=>[...d[4]||=[e(`重置筛选`,-1)]]),_:1})]),_:1})]),_:1}),i(v,{code:S})]),_:1}),i(p,{title:`命令式 confirm()`,description:`在应用根部挂一次 ConfirmDialog，业务代码直接 await confirm.danger(...) 即可。`},{default:s(()=>[i(m,null,{default:s(()=>[i(l,{variant:`danger`,size:`small`,onClick:T},{default:s(()=>[...d[5]||=[e(`批量停用所选规则`,-1)]]),_:1})]),_:1}),i(v,{code:C})]),_:1}),i(h,{slug:`popconfirm`})]),_:1},8,[`title`,`description`]))}});export{w as default};