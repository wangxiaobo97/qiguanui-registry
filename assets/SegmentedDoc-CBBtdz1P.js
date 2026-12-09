import{Gn as e,Kt as t,Qt as n,Rn as r,en as i,kn as a,m as o,mn as s,u as c}from"./index-Bd3d7WG3.js";import{t as l}from"./Segmented-dyeXv0C4.js";import{t as u}from"./DocSection-BeMbdA09.js";import{t as d}from"./Preview-DUI_ev8G.js";import{h as f,m as p,t as m}from"./InstallBlock-Yx1Zhyg1.js";import{t as h}from"./CodeBlock-Co1esNOy.js";var g=`把 src/components/segmented/Segmented.vue 与公共文件按路径复制进项目。`,_=`<Segmented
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
/>`,b=i({__name:`SegmentedDoc`,setup(i){let b=o(`segmented`),x=r(`standard`),S=r(`week`),C=r(`standard`),w=[{value:`standard`,label:`标准`},{value:`compact`,label:`紧凑`}],T=[{value:`day`,label:`日`},{value:`week`,label:`周`},{value:`month`,label:`月`}];return(r,i)=>(s(),t(c,{slug:`segmented`,title:e(b).title,description:e(b).description},{default:a(()=>[n(f,{code:_,"install-command":g},{default:a(()=>[n(l,{modelValue:x.value,"onUpdate:modelValue":i[0]||=e=>x.value=e,items:w},null,8,[`modelValue`])]),_:1}),n(m,{slug:`segmented`,deps:[`reka-ui`]}),n(u,{title:`有底块`,description:`默认形态：选中项由一块白色底块标出，底块会横向滑过去，而不是突然出现。用于页面级切换。`},{default:a(()=>[n(d,null,{default:a(()=>[n(l,{modelValue:C.value,"onUpdate:modelValue":i[1]||=e=>C.value=e,items:w},null,8,[`modelValue`])]),_:1}),n(h,{code:_})]),_:1}),n(u,{title:`只文字`,description:`variant 换成 plain 后只剩文字与分隔线，视觉更轻，适合放工具栏里挤在筛选器旁边。`},{default:a(()=>[n(d,null,{default:a(()=>[n(l,{modelValue:S.value,"onUpdate:modelValue":i[2]||=e=>S.value=e,variant:`plain`,items:T},null,8,[`modelValue`])]),_:1}),n(h,{code:v})]),_:1}),n(u,{title:`禁用单项`,description:`单项禁用后不参与切换，也不会被键盘走到；整块禁用请用外层容器控制。`},{default:a(()=>[n(d,null,{default:a(()=>[n(l,{modelValue:C.value,"onUpdate:modelValue":i[3]||=e=>C.value=e,items:[{value:`standard`,label:`标准`},{value:`compact`,label:`紧凑`,disabled:!0}]},null,8,[`modelValue`])]),_:1}),n(h,{code:y})]),_:1}),n(u,{title:`Segmented`,description:`纯切换，不带内容面板；需要配套内容时用标签页。`},{default:a(()=>[n(p,{slug:`segmented`,component:`Segmented`,rows:[{name:`modelValue`,type:`string`,description:`当前选中项的 value，配 v-model。`},{name:`items`,type:`{ value: string; label: string; disabled?: boolean }[]`,required:!0,description:`选项数组。`},{name:`variant`,type:`"solid" | "plain"`,default:`"solid"`,description:`有底块 / 仅文字与分隔线。`}]})]),_:1})]),_:1},8,[`title`,`description`]))}});export{b as default};