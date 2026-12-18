import{Bt as e,Ft as t,Pt as n,Ut as r,Vt as i,Xt as a,fn as o,sn as s}from"./vendor-reka-BeLN_CfF.js";import{t as c}from"./Result-jxsoKm9X.js";import{d as l}from"./index-BQRVrwPS.js";import{n as u}from"./DocsView-BHYFPedt.js";import{t as d}from"./DocSection-CX3LxmC8.js";import{t as f}from"./Preview-CCvCzcCH.js";import{n as p,r as m,t as h}from"./InstallBlock-B06R2ECT.js";import{t as g}from"./CodeBlock-BZecMq3H.js";import{a as _}from"./data-Bzs5T5AI.js";var v={class:`grid w-full grid-cols-1 gap-4 sm:grid-cols-2`},y=`<Result
  status="success"
  title="批量导入完成"
  description="成功写入 124 条客户记录，2 条格式异常已归档为错误清单。"
>
  <template #extra>
    <Button size="small">查看客户台账</Button>
    <Button variant="secondary" size="small">继续导入</Button>
  </template>
</Result>`,b=r({__name:`ResultDoc`,setup(r){let b=_(`result`);return(r,_)=>(a(),t(u,{slug:`result`,title:o(b).title,description:o(b).description},{default:s(()=>[i(m,{code:y,"install-command":`把 src/components/result/Result.vue 复制进项目。`},{default:s(()=>[i(c,{status:`success`,title:`批量导入完成`,description:`成功写入 124 条客户记录，2 条格式异常已归档为错误清单。`},{extra:s(()=>[i(l,{size:`small`},{default:s(()=>[..._[0]||=[e(`查看客户台账`,-1)]]),_:1}),i(l,{variant:`secondary`,size:`small`},{default:s(()=>[..._[1]||=[e(`继续导入`,-1)]]),_:1})]),_:1})]),_:1}),i(h,{slug:`result`}),i(d,{title:`四种语义状态`,description:`通过 status 切换 success / info / warning / error 图标与柔和语义底色。`},{default:s(()=>[i(f,null,{default:s(()=>[n(`div`,v,[i(c,{status:`warning`,title:`部分数据未通过校验`,description:`请修正手机号格式后重新提交。`}),i(c,{status:`error`,title:`同步任务执行失败`,description:`目标接口返回 503，可稍后重试。`})])]),_:1}),i(g,{code:y})]),_:1}),i(p,{slug:`result`})]),_:1},8,[`title`,`description`]))}});export{b as default};