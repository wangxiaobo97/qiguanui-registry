import{En as e,Fn as t,Hn as n,Ut as r,Yt as i,Zt as a,dn as o,p as s,u as c}from"./index-m5rK8Rz3.js";import{t as l}from"./Segmented-BUVb6Ku2.js";import{t as u}from"./DocSection-NBrrFZ79.js";import{_ as d,g as f,t as p,v as m}from"./InstallBlock-DoT71A8p.js";import{t as h}from"./CodeBlock-DHlt_VJT.js";var g=`把 src/components/segmented/Segmented.vue 与公共文件按路径复制进项目。`,_=`<Segmented
  v-model="density"
  :items="[
    { value: 'standard', label: '标准' },
    { value: 'compact', label: '紧凑' },
  ]"
/>`,v=`<Segmented v-model="range" variant="plain" :items="rangeItems" />

// 在 <script setup> 里：
const rangeItems = [
  { value: 'day', label: '日' },
  { value: 'week', label: '周' },
  { value: 'month', label: '月' },
]`,y=`<Segmented
  v-model="density"
  :items="[
    { value: 'standard', label: '标准' },
    { value: 'compact', label: '紧凑', disabled: true },
  ]"
/>`,b=a({__name:`SegmentedDoc`,setup(a){let b=s(`segmented`),x=t(`standard`),S=t(`week`),C=t(`standard`),w=[{value:`standard`,label:`标准`},{value:`compact`,label:`紧凑`}],T=[{value:`day`,label:`日`},{value:`week`,label:`周`},{value:`month`,label:`月`}];return(t,a)=>(o(),r(c,{slug:`segmented`,title:n(b).title,description:n(b).description},{default:e(()=>[i(d,{code:_,"install-command":g},{default:e(()=>[i(l,{modelValue:x.value,"onUpdate:modelValue":a[0]||=e=>x.value=e,items:w},null,8,[`modelValue`])]),_:1}),i(p,{slug:`segmented`,deps:[`reka-ui`]}),i(u,{title:`有底块`,description:`默认形态：选中项由一块白色底块标出，底块会横向滑过去，而不是突然出现。用于页面级切换。`},{default:e(()=>[i(m,null,{default:e(()=>[i(l,{modelValue:C.value,"onUpdate:modelValue":a[1]||=e=>C.value=e,items:w},null,8,[`modelValue`])]),_:1}),i(h,{code:_})]),_:1}),i(u,{title:`只文字`,description:`variant 换成 plain 后只剩文字与分隔线，视觉更轻，适合放工具栏里挤在筛选器旁边。`},{default:e(()=>[i(m,null,{default:e(()=>[i(l,{modelValue:S.value,"onUpdate:modelValue":a[2]||=e=>S.value=e,variant:`plain`,items:T},null,8,[`modelValue`])]),_:1}),i(h,{code:v})]),_:1}),i(u,{title:`禁用单项`,description:`单项禁用后不参与切换，也不会被键盘走到；整块禁用请用外层容器控制。`},{default:e(()=>[i(m,null,{default:e(()=>[i(l,{modelValue:C.value,"onUpdate:modelValue":a[3]||=e=>C.value=e,items:[{value:`standard`,label:`标准`},{value:`compact`,label:`紧凑`,disabled:!0}]},null,8,[`modelValue`])]),_:1}),i(h,{code:y})]),_:1}),i(u,{title:`Segmented`,description:`纯切换，不带内容面板；需要配套内容时用标签页。`},{default:e(()=>[i(f,{slug:`segmented`,component:`Segmented`,rows:[{name:`modelValue`,type:`string`,description:`当前选中项的 value，配 v-model。`},{name:`items`,type:`{ value: string; label: string; disabled?: boolean }[]`,required:!0,description:`选项数组。`},{name:`variant`,type:`"solid" | "plain"`,default:`"solid"`,description:`有底块 / 仅文字与分隔线。`}]})]),_:1})]),_:1},8,[`title`,`description`]))}});export{b as default};