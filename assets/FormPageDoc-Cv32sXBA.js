import{En as e,Fn as t,Gt as n,Hn as r,Ht as i,Ut as a,Vt as o,Wn as s,Yt as c,Zt as l,b as u,dn as d,p as f,pn as p,qn as m,u as h,zt as g}from"./index-m5rK8Rz3.js";import{_,a as v,g as y,t as b,v as x}from"./InstallBlock-DoT71A8p.js";import{t as S}from"./FormSection-D61u3Qhr.js";import{t as C}from"./Input-P-SQ-kxj.js";import{t as w}from"./Select-Bj-j8euo.js";import{t as T}from"./Textarea-FC5QDrQi.js";import{t as E}from"./Switch-Cw9K7Y5p.js";import{t as D}from"./Panel-D8VYGgvM.js";import{t as O}from"./DocSection-NBrrFZ79.js";import{t as k}from"./CodeBlock-DHlt_VJT.js";var A={class:`grid grid-cols-1 gap-4 md:grid-cols-2`},j={class:`flex flex-col gap-2`},M={class:`flex items-center justify-between gap-3`},N=`把 src/components/form-page/ 下的 FormPage.vue、FormSection.vue 一起装进项目。`,P=`<FormPage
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
</FormPage>`,I=l({__name:`FormPageDoc`,setup(l){let I=f(`form-page`),L=t(`同一设备 10 分钟内多账号登录`),R=t(`账号安全`),z=t(``),B=t(!0),V=t(!1),H=[{value:`账号安全`,label:`账号安全`},{value:`资金风险`,label:`资金风险`},{value:`团伙识别`,label:`团伙识别`}],U=o(()=>[{label:`规则名称已填写`,done:L.value.trim().length>0},{label:`已选择场景`,done:R.value!==``}]),W=o(()=>U.value.every(e=>e.done));return(t,o)=>(d(),a(h,{slug:`form-page`,title:r(I).title,description:r(I).description},{default:e(()=>[c(_,{code:P,"install-command":N},{default:e(()=>[c(v,{class:`w-full`,title:`新建规则`,description:`规则决定哪些行为会被拦下来。填完在右侧看预计影响，再决定阈值。`,"back-href":`?view=docs&p=record-table`,"back-label":`规则台账`,"submit-label":`创建并启用`,"cancel-label":`取消`,"submit-disabled":!W.value,onSubmit:o[4]||=e=>V.value=!0},{aside:e(()=>[c(D,{title:`提交前检查`},{default:e(()=>[i(`ul`,j,[(d(!0),n(g,null,p(U.value,e=>(d(),n(`li`,{key:e.label,class:`flex items-center gap-2`},[c(u,{name:e.done?`QiCharCheck`:`QiCharMultiply`,cls:e.done?`size-3.5 text-status-lime-text`:`size-3.5 text-text-tertiary`},null,8,[`name`,`cls`]),i(`span`,{class:s(e.done?`text-body-2-regular text-text-secondary`:`text-body-2-regular text-text-tertiary`)},m(e.label),3)]))),128))])]),_:1}),c(D,{title:`通知`},{default:e(()=>[i(`div`,M,[o[5]||=i(`span`,{class:`text-body-2-regular text-text-secondary`},`命中后推送到飞书`,-1),c(E,{modelValue:B.value,"onUpdate:modelValue":o[3]||=e=>B.value=e,size:`sm`,"aria-label":`命中后推送到飞书`},null,8,[`modelValue`])])]),_:1})]),note:e(()=>[i(`span`,{class:s([`text-caption-1-regular`,V.value?`text-status-lime-text`:`text-text-tertiary`])},m(V.value?`已提交审核，等待复核。`:`带 * 的为必填项`),3)]),default:e(()=>[c(S,{index:1,title:`基本信息`,description:`名称会出现在事件详情和通知里`},{default:e(()=>[i(`div`,A,[c(C,{modelValue:L.value,"onUpdate:modelValue":o[0]||=e=>L.value=e,label:`规则名称`,required:``},null,8,[`modelValue`]),c(w,{modelValue:R.value,"onUpdate:modelValue":o[1]||=e=>R.value=e,label:`所属场景`,items:H},null,8,[`modelValue`])])]),_:1}),c(S,{index:2,title:`备注`,description:`给下一个接手的人看`},{default:e(()=>[c(T,{modelValue:z.value,"onUpdate:modelValue":o[2]||=e=>z.value=e,label:`说明`,rows:3,placeholder:`与哪条规则互斥、为什么要调整阈值`},null,8,[`modelValue`])]),_:1})]),_:1},8,[`submit-disabled`])]),_:1}),c(b,{slug:`form-page`,deps:[]}),c(O,{title:`分组要带序号`,description:`长表单从上往下滚时，序号是唯一能让人知道自己填到第几段的东西。内边距给 20 而不是 16 —— 控件比表格矮，留窄了会挤成一团。`},{default:e(()=>[c(x,null,{default:e(()=>[c(S,{class:`w-full max-w-[560px]`,index:1,title:`基本信息`,description:`名称会出现在事件详情里`},{default:e(()=>[c(C,{label:`规则名称`,placeholder:`同一设备 10 分钟内多账号登录`})]),_:1})]),_:1}),c(k,{code:`<FormSection :index="1" title="基本信息" description="名称会出现在事件详情里">
  <Input label="规则名称" />
</FormSection>`})]),_:1}),c(O,{title:`右栏：改一个数会怎样`,description:`整页表单相对抽屉的唯一优势，就是能常驻一块联动结果。没有右栏就用抽屉，别为了「页面大」而用整页。窄于 1024 时两栏回落成一栏，右栏排到表单后面。`},{default:e(()=>[c(k,{code:F})]),_:1}),c(O,{title:`保存条吸底`,description:`5 段以上的表单，提交按钮离最后一个输入框太远的时候，每次都要回头找。左侧留了 #note 放校验状态或错误提示。`},{default:e(()=>[c(k,{code:`<template #note>
  <span class="text-caption-1-regular text-text-tertiary">带 * 的为必填项</span>
</template>`})]),_:1}),c(O,{title:`FormPage`,description:`只负责骨架；字段、校验、提交都由页面持有。`},{default:e(()=>[c(y,{slug:`form-page`,component:`FormPage`})]),_:1}),c(O,{title:`FormSection`,description:`与 Panel 的差别只有标题行：多了序号，内边距 20。`},{default:e(()=>[c(y,{slug:`form-page`,component:`FormSection`})]),_:1})]),_:1},8,[`title`,`description`]))}});export{I as default};