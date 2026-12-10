import{$t as e,An as t,Gt as n,Jn as r,Kn as i,Kt as a,Ut as o,Yt as s,Zn as c,_n as l,h as u,hn as d,qt as f,tn as p,u as m,w as h,zn as g}from"./index-BFqYPe-q.js";import{a as _,m as v,p as y,t as b}from"./InstallBlock-CSeJQRim.js";import{t as x}from"./FormSection-96L3GvSP.js";import{t as S}from"./Input-DlLHVrhw.js";import{t as C}from"./Select-CRnUUytH.js";import{t as w}from"./Textarea-CZ7wFcxr.js";import{t as T}from"./Switch-CAIYrJBU.js";import{t as E}from"./Panel-Cy1fpnPl.js";import{t as D}from"./DocSection-CRIl-MaN.js";import{t as O}from"./Preview-CqAQkZwW.js";import{t as k}from"./CodeBlock-BlH48_rT.js";var A={class:`grid grid-cols-1 gap-4 md:grid-cols-2`},j={class:`flex flex-col gap-2`},M={class:`flex items-center justify-between gap-3`},N=`把 src/components/form-page/ 下的 FormPage.vue、FormSection.vue 一起装进项目。`,P=`<FormPage
  title="新建规则"
  description="规则决定哪些行为会被拦下来。"
  back-href="?view=tpl&t=rules"
  back-label="规则台账"
  submit-label="创建并启用"
  :submit-disabled="!ready"
  @submit="submit"
  @cancel="back"
>
  <FormSection :index="1" title="基本信息" description="名称会出现在事件详情里">
    <Input v-model="name" label="规则名称" required />
    <Select v-model="scene" label="所属场景" :items="sceneItems" />
  </FormSection>

  <FormSection :index="2" title="判定条件">
    …
  </FormSection>

  <template #aside>
    <Panel title="提交前检查">…</Panel>
  </template>
</FormPage>`,F=`<!-- #aside 出现时自动变成两栏，窄屏回落成一栏 -->
<FormPage title="…">
  <FormSection …>…</FormSection>
  <template #aside>
    <Panel title="预计影响">…</Panel>
  </template>
</FormPage>`,I=p({__name:`FormPageDoc`,setup(p){let I=u(`form-page`),L=g(`同一设备 10 分钟内多账号登录`),R=g(`账号安全`),z=g(``),B=g(!0),V=g(!1),H=[{value:`账号安全`,label:`账号安全`},{value:`资金风险`,label:`资金风险`},{value:`团伙识别`,label:`团伙识别`}],U=n(()=>[{label:`规则名称已填写`,done:L.value.trim().length>0},{label:`已选择场景`,done:R.value!==``}]),W=n(()=>U.value.every(e=>e.done));return(n,u)=>(d(),f(m,{slug:`form-page`,title:i(I).title,description:i(I).description},{default:t(()=>[e(v,{code:P,"install-command":N},{default:t(()=>[e(_,{class:`w-full`,title:`新建规则`,description:`规则决定哪些行为会被拦下来。填完在右侧看预计影响，再决定阈值。`,"back-href":`?view=docs&p=record-table`,"back-label":`规则台账`,"submit-label":`创建并启用`,"cancel-label":`取消`,"submit-disabled":!W.value,onSubmit:u[4]||=e=>V.value=!0},{aside:t(()=>[e(E,{title:`提交前检查`},{default:t(()=>[a(`ul`,j,[(d(!0),s(o,null,l(U.value,t=>(d(),s(`li`,{key:t.label,class:`flex items-center gap-2`},[e(h,{name:t.done?`QiCharCheck`:`QiCharMultiply`,cls:t.done?`size-3.5 text-status-lime-text`:`size-3.5 text-text-tertiary`},null,8,[`name`,`cls`]),a(`span`,{class:r(t.done?`text-body-2-regular text-text-secondary`:`text-body-2-regular text-text-tertiary`)},c(t.label),3)]))),128))])]),_:1}),e(E,{title:`通知`},{default:t(()=>[a(`div`,M,[u[5]||=a(`span`,{class:`text-body-2-regular text-text-secondary`},`命中后推送到飞书`,-1),e(T,{modelValue:B.value,"onUpdate:modelValue":u[3]||=e=>B.value=e,size:`sm`,"aria-label":`命中后推送到飞书`},null,8,[`modelValue`])])]),_:1})]),note:t(()=>[a(`span`,{class:r([`text-caption-1-regular`,V.value?`text-status-lime-text`:`text-text-tertiary`])},c(V.value?`已提交审核，等待复核。`:`带 * 的为必填项`),3)]),default:t(()=>[e(x,{index:1,title:`基本信息`,description:`名称会出现在事件详情和通知里`},{default:t(()=>[a(`div`,A,[e(S,{modelValue:L.value,"onUpdate:modelValue":u[0]||=e=>L.value=e,label:`规则名称`,required:``},null,8,[`modelValue`]),e(C,{modelValue:R.value,"onUpdate:modelValue":u[1]||=e=>R.value=e,label:`所属场景`,items:H},null,8,[`modelValue`])])]),_:1}),e(x,{index:2,title:`备注`,description:`给下一个接手的人看`},{default:t(()=>[e(w,{modelValue:z.value,"onUpdate:modelValue":u[2]||=e=>z.value=e,label:`说明`,rows:3,placeholder:`与哪条规则互斥、为什么要调整阈值`},null,8,[`modelValue`])]),_:1})]),_:1},8,[`submit-disabled`])]),_:1}),e(b,{slug:`form-page`,deps:[]}),e(D,{title:`分组要带序号`,description:`长表单从上往下滚时，序号是唯一能让人知道自己填到第几段的东西。内边距给 20 而不是 16 —— 控件比表格矮，留窄了会挤成一团。`},{default:t(()=>[e(O,null,{default:t(()=>[e(x,{class:`w-full max-w-[560px]`,index:1,title:`基本信息`,description:`名称会出现在事件详情里`},{default:t(()=>[e(S,{label:`规则名称`,placeholder:`同一设备 10 分钟内多账号登录`})]),_:1})]),_:1}),e(k,{code:`<FormSection :index="1" title="基本信息" description="名称会出现在事件详情里">
  <Input label="规则名称" />
</FormSection>`})]),_:1}),e(D,{title:`右栏：改一个数会怎样`,description:`整页表单相对抽屉的唯一优势，就是能常驻一块联动结果。没有右栏就用抽屉，别为了「页面大」而用整页。窄于 1024 时两栏回落成一栏，右栏排到表单后面。`},{default:t(()=>[e(k,{code:F})]),_:1}),e(D,{title:`保存条吸底`,description:`5 段以上的表单，提交按钮离最后一个输入框太远的时候，每次都要回头找。左侧留了 #note 放校验状态或错误提示。`},{default:t(()=>[e(k,{code:`<template #note>
  <span class="text-caption-1-regular text-text-tertiary">带 * 的为必填项</span>
</template>`})]),_:1}),e(D,{title:`FormPage`,description:`只负责骨架；字段、校验、提交都由页面持有。`},{default:t(()=>[e(y,{slug:`form-page`,component:`FormPage`})]),_:1}),e(D,{title:`FormSection`,description:`与 Panel 的差别只有标题行：多了序号，内边距 20。`},{default:t(()=>[e(y,{slug:`form-page`,component:`FormSection`})]),_:1})]),_:1},8,[`title`,`description`]))}});export{I as default};