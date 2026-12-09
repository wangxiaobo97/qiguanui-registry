import{C as e,Gn as t,Gt as n,Ht as r,Jt as i,Kt as a,Qt as o,Rn as s,Wt as c,Xn as l,en as u,gn as d,kn as f,m as p,mn as m,qn as h,u as g}from"./index-BBJvY1Z-.js";import{a as _,m as v,p as y,t as b}from"./InstallBlock-CMByLdAp.js";import{t as x}from"./FormSection-B3rcFu8l.js";import{t as S}from"./Input-ClMb3wCi.js";import{t as C}from"./Select-D41BvzwX.js";import{t as w}from"./Textarea-INboHa6H.js";import{t as T}from"./Switch-BdzzkFkV.js";import{t as E}from"./Panel-B2XtTyVK.js";import{t as D}from"./DocSection-BqPXCfu0.js";import{t as O}from"./Preview-DakC8UCR.js";import{t as k}from"./CodeBlock-BYlzwAGg.js";var A={class:`grid grid-cols-1 gap-4 md:grid-cols-2`},j={class:`flex flex-col gap-2`},M={class:`flex items-center justify-between gap-3`},N=`把 src/components/form-page/ 下的 FormPage.vue、FormSection.vue 一起装进项目。`,P=`<FormPage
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
</FormPage>`,I=u({__name:`FormPageDoc`,setup(u){let I=p(`form-page`),L=s(`同一设备 10 分钟内多账号登录`),R=s(`账号安全`),z=s(``),B=s(!0),V=s(!1),H=[{value:`账号安全`,label:`账号安全`},{value:`资金风险`,label:`资金风险`},{value:`团伙识别`,label:`团伙识别`}],U=c(()=>[{label:`规则名称已填写`,done:L.value.trim().length>0},{label:`已选择场景`,done:R.value!==``}]),W=c(()=>U.value.every(e=>e.done));return(s,c)=>(m(),a(g,{slug:`form-page`,title:t(I).title,description:t(I).description},{default:f(()=>[o(v,{code:P,"install-command":N},{default:f(()=>[o(_,{class:`w-full`,title:`新建规则`,description:`规则决定哪些行为会被拦下来。填完在右侧看预计影响，再决定阈值。`,"back-href":`?view=docs&p=record-table`,"back-label":`规则台账`,"submit-label":`创建并启用`,"cancel-label":`取消`,"submit-disabled":!W.value,onSubmit:c[4]||=e=>V.value=!0},{aside:f(()=>[o(E,{title:`提交前检查`},{default:f(()=>[n(`ul`,j,[(m(!0),i(r,null,d(U.value,t=>(m(),i(`li`,{key:t.label,class:`flex items-center gap-2`},[o(e,{name:t.done?`QiCharCheck`:`QiCharMultiply`,cls:t.done?`size-3.5 text-status-lime-text`:`size-3.5 text-text-tertiary`},null,8,[`name`,`cls`]),n(`span`,{class:h(t.done?`text-body-2-regular text-text-secondary`:`text-body-2-regular text-text-tertiary`)},l(t.label),3)]))),128))])]),_:1}),o(E,{title:`通知`},{default:f(()=>[n(`div`,M,[c[5]||=n(`span`,{class:`text-body-2-regular text-text-secondary`},`命中后推送到飞书`,-1),o(T,{modelValue:B.value,"onUpdate:modelValue":c[3]||=e=>B.value=e,size:`sm`,"aria-label":`命中后推送到飞书`},null,8,[`modelValue`])])]),_:1})]),note:f(()=>[n(`span`,{class:h([`text-caption-1-regular`,V.value?`text-status-lime-text`:`text-text-tertiary`])},l(V.value?`已提交审核，等待复核。`:`带 * 的为必填项`),3)]),default:f(()=>[o(x,{index:1,title:`基本信息`,description:`名称会出现在事件详情和通知里`},{default:f(()=>[n(`div`,A,[o(S,{modelValue:L.value,"onUpdate:modelValue":c[0]||=e=>L.value=e,label:`规则名称`,required:``},null,8,[`modelValue`]),o(C,{modelValue:R.value,"onUpdate:modelValue":c[1]||=e=>R.value=e,label:`所属场景`,items:H},null,8,[`modelValue`])])]),_:1}),o(x,{index:2,title:`备注`,description:`给下一个接手的人看`},{default:f(()=>[o(w,{modelValue:z.value,"onUpdate:modelValue":c[2]||=e=>z.value=e,label:`说明`,rows:3,placeholder:`与哪条规则互斥、为什么要调整阈值`},null,8,[`modelValue`])]),_:1})]),_:1},8,[`submit-disabled`])]),_:1}),o(b,{slug:`form-page`,deps:[]}),o(D,{title:`分组要带序号`,description:`长表单从上往下滚时，序号是唯一能让人知道自己填到第几段的东西。内边距给 20 而不是 16 —— 控件比表格矮，留窄了会挤成一团。`},{default:f(()=>[o(O,null,{default:f(()=>[o(x,{class:`w-full max-w-[560px]`,index:1,title:`基本信息`,description:`名称会出现在事件详情里`},{default:f(()=>[o(S,{label:`规则名称`,placeholder:`同一设备 10 分钟内多账号登录`})]),_:1})]),_:1}),o(k,{code:`<FormSection :index="1" title="基本信息" description="名称会出现在事件详情里">
  <Input label="规则名称" />
</FormSection>`})]),_:1}),o(D,{title:`右栏：改一个数会怎样`,description:`整页表单相对抽屉的唯一优势，就是能常驻一块联动结果。没有右栏就用抽屉，别为了「页面大」而用整页。窄于 1024 时两栏回落成一栏，右栏排到表单后面。`},{default:f(()=>[o(k,{code:F})]),_:1}),o(D,{title:`保存条吸底`,description:`5 段以上的表单，提交按钮离最后一个输入框太远的时候，每次都要回头找。左侧留了 #note 放校验状态或错误提示。`},{default:f(()=>[o(k,{code:`<template #note>
  <span class="text-caption-1-regular text-text-tertiary">带 * 的为必填项</span>
</template>`})]),_:1}),o(D,{title:`FormPage`,description:`只负责骨架；字段、校验、提交都由页面持有。`},{default:f(()=>[o(y,{slug:`form-page`,component:`FormPage`})]),_:1}),o(D,{title:`FormSection`,description:`与 Panel 的差别只有标题行：多了序号，内边距 20。`},{default:f(()=>[o(y,{slug:`form-page`,component:`FormSection`})]),_:1})]),_:1},8,[`title`,`description`]))}});export{I as default};