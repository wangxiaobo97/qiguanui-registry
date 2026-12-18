import{Ft as e,Ht as t,It as n,Vt as r,Wt as i,Zt as a,cn as o,pn as s}from"./vendor-reka-CL2tt76H.js";import{t as c}from"./Result-tZJV3t_1.js";import{d as l}from"./index-C75cJ-oG.js";import{n as u}from"./DocsView-CM_qbMj_.js";import{t as d}from"./DocSection-C-B3u4Un.js";import{t as f}from"./Preview-DLNIyVh_.js";import{n as p,r as m,t as h}from"./InstallBlock-CfiXEmpe.js";import{t as g}from"./CodeBlock-DTr11CoX.js";import{a as _}from"./data-Bzs5T5AI.js";var v={class:`grid w-full grid-cols-1 gap-4 sm:grid-cols-2`},y=`<Result
  status="success"
  title="批量导入完成"
  description="成功写入 124 条客户记录，2 条格式异常已归档为错误清单。"
>
  <template #extra>
    <Button size="small">查看客户台账</Button>
    <Button variant="secondary" size="small">继续导入</Button>
  </template>
</Result>`,b=i({__name:`ResultDoc`,setup(i){let b=_(`result`);return(i,_)=>(a(),n(u,{slug:`result`,title:s(b).title,description:s(b).description},{default:o(()=>[t(m,{code:y,"install-command":`把 src/components/result/Result.vue 复制进项目。`},{default:o(()=>[t(c,{status:`success`,title:`批量导入完成`,description:`成功写入 124 条客户记录，2 条格式异常已归档为错误清单。`},{extra:o(()=>[t(l,{size:`small`},{default:o(()=>[..._[0]||=[r(`查看客户台账`,-1)]]),_:1}),t(l,{variant:`secondary`,size:`small`},{default:o(()=>[..._[1]||=[r(`继续导入`,-1)]]),_:1})]),_:1})]),_:1}),t(h,{slug:`result`}),t(d,{title:`四种语义状态`,description:`通过 status 切换 success / info / warning / error 图标与柔和语义底色。`},{default:o(()=>[t(f,null,{default:o(()=>[e(`div`,v,[t(c,{status:`warning`,title:`部分数据未通过校验`,description:`请修正手机号格式后重新提交。`}),t(c,{status:`error`,title:`同步任务执行失败`,description:`目标接口返回 503，可稍后重试。`})])]),_:1}),t(g,{code:y})]),_:1}),t(p,{slug:`result`})]),_:1},8,[`title`,`description`]))}});export{b as default};