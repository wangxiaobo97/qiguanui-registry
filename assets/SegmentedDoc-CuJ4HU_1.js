import{Ft as e,Ut as t,Vt as n,Xt as r,fn as i,sn as a,un as o}from"./vendor-reka-BeLN_CfF.js";import{t as s}from"./Segmented-CEuJyJTH.js";import{n as c}from"./DocsView-CJYdIcF6.js";import{t as l}from"./DocSection-CX3LxmC8.js";import{t as u}from"./Preview-CCvCzcCH.js";import{n as d,r as f,t as p}from"./InstallBlock-CAdofCFP.js";import{t as m}from"./CodeBlock-pzCiLfzi.js";import{a as h}from"./data-mb4io1dt.js";var g=`把 src/components/segmented/Segmented.vue 与公共文件按路径复制进项目。`,_=`<Segmented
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
/>`,b=t({__name:`SegmentedDoc`,setup(t){let b=h(`segmented`),x=o(`standard`),S=o(`week`),C=o(`standard`),w=[{value:`standard`,label:`标准`},{value:`compact`,label:`紧凑`}],T=[{value:`day`,label:`日`},{value:`week`,label:`周`},{value:`month`,label:`月`}];return(t,o)=>(r(),e(c,{slug:`segmented`,title:i(b).title,description:i(b).description},{default:a(()=>[n(f,{code:_,"install-command":g},{default:a(()=>[n(s,{modelValue:x.value,"onUpdate:modelValue":o[0]||=e=>x.value=e,items:w},null,8,[`modelValue`])]),_:1}),n(p,{slug:`segmented`,deps:[`reka-ui`]}),n(l,{title:`有底块`,description:`默认形态：选中项由一块白色底块标出，底块会横向滑过去，而不是突然出现。用于页面级切换。`},{default:a(()=>[n(u,null,{default:a(()=>[n(s,{modelValue:C.value,"onUpdate:modelValue":o[1]||=e=>C.value=e,items:w},null,8,[`modelValue`])]),_:1}),n(m,{code:_})]),_:1}),n(l,{title:`只文字`,description:`variant 换成 plain 后只剩文字与分隔线，视觉更轻，适合放工具栏里挤在筛选器旁边。`},{default:a(()=>[n(u,null,{default:a(()=>[n(s,{modelValue:S.value,"onUpdate:modelValue":o[2]||=e=>S.value=e,variant:`plain`,items:T},null,8,[`modelValue`])]),_:1}),n(m,{code:v})]),_:1}),n(l,{title:`禁用单项`,description:`单项禁用后不参与切换，也不会被键盘走到；整块禁用请用外层容器控制。`},{default:a(()=>[n(u,null,{default:a(()=>[n(s,{modelValue:C.value,"onUpdate:modelValue":o[3]||=e=>C.value=e,items:[{value:`standard`,label:`标准`},{value:`compact`,label:`紧凑`,disabled:!0}]},null,8,[`modelValue`])]),_:1}),n(m,{code:y})]),_:1}),n(l,{title:`Segmented`,description:`纯切换，不带内容面板；需要配套内容时用标签页。`},{default:a(()=>[n(d,{slug:`segmented`,component:`Segmented`,rows:[{name:`modelValue`,type:`string`,description:`当前选中项的 value，配 v-model。`},{name:`items`,type:`{ value: string; label: string; disabled?: boolean }[]`,required:!0,description:`选项数组。`},{name:`variant`,type:`"solid" | "plain"`,default:`"solid"`,description:`有底块 / 仅文字与分隔线。`}]})]),_:1})]),_:1},8,[`title`,`description`]))}});export{b as default};