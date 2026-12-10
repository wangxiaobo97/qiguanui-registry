import{$t as e,An as t,Kn as n,h as r,hn as i,qt as a,tn as o,u as s,zn as c}from"./index-BFqYPe-q.js";import{t as l}from"./Segmented-m7l1fYev.js";import{t as u}from"./DocSection-CRIl-MaN.js";import{t as d}from"./Preview-CqAQkZwW.js";import{m as f,p,t as m}from"./InstallBlock-CSeJQRim.js";import{t as h}from"./CodeBlock-BlH48_rT.js";var g=`把 src/components/segmented/Segmented.vue 与公共文件按路径复制进项目。`,_=`<Segmented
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
/>`,b=o({__name:`SegmentedDoc`,setup(o){let b=r(`segmented`),x=c(`standard`),S=c(`week`),C=c(`standard`),w=[{value:`standard`,label:`标准`},{value:`compact`,label:`紧凑`}],T=[{value:`day`,label:`日`},{value:`week`,label:`周`},{value:`month`,label:`月`}];return(r,o)=>(i(),a(s,{slug:`segmented`,title:n(b).title,description:n(b).description},{default:t(()=>[e(f,{code:_,"install-command":g},{default:t(()=>[e(l,{modelValue:x.value,"onUpdate:modelValue":o[0]||=e=>x.value=e,items:w},null,8,[`modelValue`])]),_:1}),e(m,{slug:`segmented`,deps:[`reka-ui`]}),e(u,{title:`有底块`,description:`默认形态：选中项由一块白色底块标出，底块会横向滑过去，而不是突然出现。用于页面级切换。`},{default:t(()=>[e(d,null,{default:t(()=>[e(l,{modelValue:C.value,"onUpdate:modelValue":o[1]||=e=>C.value=e,items:w},null,8,[`modelValue`])]),_:1}),e(h,{code:_})]),_:1}),e(u,{title:`只文字`,description:`variant 换成 plain 后只剩文字与分隔线，视觉更轻，适合放工具栏里挤在筛选器旁边。`},{default:t(()=>[e(d,null,{default:t(()=>[e(l,{modelValue:S.value,"onUpdate:modelValue":o[2]||=e=>S.value=e,variant:`plain`,items:T},null,8,[`modelValue`])]),_:1}),e(h,{code:v})]),_:1}),e(u,{title:`禁用单项`,description:`单项禁用后不参与切换，也不会被键盘走到；整块禁用请用外层容器控制。`},{default:t(()=>[e(d,null,{default:t(()=>[e(l,{modelValue:C.value,"onUpdate:modelValue":o[3]||=e=>C.value=e,items:[{value:`standard`,label:`标准`},{value:`compact`,label:`紧凑`,disabled:!0}]},null,8,[`modelValue`])]),_:1}),e(h,{code:y})]),_:1}),e(u,{title:`Segmented`,description:`纯切换，不带内容面板；需要配套内容时用标签页。`},{default:t(()=>[e(p,{slug:`segmented`,component:`Segmented`,rows:[{name:`modelValue`,type:`string`,description:`当前选中项的 value，配 v-model。`},{name:`items`,type:`{ value: string; label: string; disabled?: boolean }[]`,required:!0,description:`选项数组。`},{name:`variant`,type:`"solid" | "plain"`,default:`"solid"`,description:`有底块 / 仅文字与分隔线。`}]})]),_:1})]),_:1},8,[`title`,`description`]))}});export{b as default};