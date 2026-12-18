import{Ft as e,Ht as t,It as n,Pt as r,Vt as i,Wt as a,Zt as o,_n as s,cn as c,dn as l,pn as u}from"./vendor-reka-CL2tt76H.js";import{t as d}from"./RecordTable-DyQF3Pq0.js";import{t as f}from"./FilterBar-BvBAzRm1.js";import{d as p}from"./index-Dj3tJQpa.js";import{t as m}from"./Input-BPtN4Ih6.js";import{t as h}from"./Chip-BfQisTMn.js";import{n as g}from"./DocsView-UkCpxc1B.js";import{t as _}from"./DocSection-C-B3u4Un.js";import{t as v}from"./Preview-DLNIyVh_.js";import{n as y,r as b,t as x}from"./InstallBlock-C7mIa01u.js";import{t as S}from"./CodeBlock-DxkhX5Qt.js";import{a as C}from"./data-B9c0ChnJ.js";var w={class:`flex flex-col gap-0.5`},T={class:`text-body-2-medium text-text-primary`},E={class:`text-caption-1-regular text-text-tertiary`},D={class:`text-body-2-regular tabular-nums text-text-secondary`},O={class:`w-full max-w-[640px]`},k=`把 src/components/record-table/RecordTable.vue 与依赖一起装进项目。`,A=`<script setup lang="ts">
const rows = ref(rules);
const selected = ref<string[]>([]);
const page = ref(1);
const columns: TableColumn[] = [
  { key: "name", label: "规则" },
  { key: "scene", label: "场景", width: "120px" },
  { key: "hit", label: "命中数", align: "right", width: "110px", sortable: true },
];
<\/script>

<template>
  <RecordTable
    v-model="selected"
    v-model:page="page"
    :columns="columns"
    :rows="filtered"
    selectable
    :page-size="5"
    @sort="onSort"
  >
    <template #toolbar>
      <FilterBar :selected-count="selected.length">
        <Input v-model="keyword" placeholder="搜索规则名或编号" leading-icon="QiSearch" class="w-[260px]" />
        <template #bulk>
          <Button size="small" variant="danger" @click="removeSelected">删除</Button>
        </template>
      </FilterBar>
    </template>

    <template #cell-name="{ row }">
      <div class="flex flex-col gap-0.5">
        <span class="text-body-2-medium text-text-primary">{{ row.name }}</span>
        <span class="text-caption-1-regular text-text-tertiary">{{ row.id }}</span>
      </div>
    </template>
  </RecordTable>
</template>`,j=`<!-- 窄屏换卡片：给 #card 就用卡片，不给就保留横滑表格 -->
<RecordTable …>
  <template #card="{ row, toggle, selected }">
    <div class="flex items-start gap-3 p-4">
      <Checkbox :model-value="selected" @update:model-value="toggle" />
      <div class="flex min-w-0 flex-1 flex-col gap-0.5">
        <span class="truncate text-body-2-medium text-text-primary">{{ row.name }}</span>
        <span class="text-caption-1-regular text-text-tertiary">{{ row.id }} · {{ row.scene }}</span>
      </div>
      <span class="text-body-2-medium tabular-nums">{{ row.hit }}</span>
    </div>
  </template>
</RecordTable>`,M=`<!-- 服务端分页：rows 只放当前页，total 给总数 -->
<RecordTable
  :columns="columns"
  :rows="pageRows"
  :total="total"
  :page-size="20"
  v-model:page="page"
  @update:page="loadPage"
/>`,N=a({__name:`RecordTableDoc`,setup(a){let N=C(`record-table`),P=l([{id:`R-2087`,name:`同一设备 10 分钟内多账号登录`,scene:`账号安全`,hit:1204,enabled:!0},{id:`R-2051`,name:`大额转账二次核验`,scene:`资金风险`,hit:886,enabled:!0},{id:`R-2044`,name:`夜间批量注册`,scene:`团伙识别`,hit:612,enabled:!1},{id:`R-2038`,name:`异地登录提醒`,scene:`账号安全`,hit:431,enabled:!0},{id:`R-2029`,name:`高频提现拦截`,scene:`资金风险`,hit:318,enabled:!0},{id:`R-2011`,name:`同 IP 多账号下单`,scene:`团伙识别`,hit:205,enabled:!0},{id:`R-1998`,name:`退款金额异常`,scene:`交易风险`,hit:149,enabled:!1},{id:`R-1986`,name:`设备指纹突变`,scene:`账号安全`,hit:96,enabled:!0},{id:`R-1974`,name:`优惠券叠加套利`,scene:`交易风险`,hit:74,enabled:!0},{id:`R-1962`,name:`收货地址高并发`,scene:`交易风险`,hit:51,enabled:!1},{id:`R-1950`,name:`夜间大额提现`,scene:`资金风险`,hit:38,enabled:!0},{id:`R-1941`,name:`同一身份多设备`,scene:`账号安全`,hit:22,enabled:!0}].map(e=>({...e}))),F=l(``),I=l([]),L=l(1),R=l(``),z=l(`asc`),B=r(()=>{let e=F.value.trim(),t=P.value.filter(t=>!e||t.name.includes(e)||t.id.includes(e));return R.value===`hit`&&(t=[...t].sort((e,t)=>z.value===`asc`?e.hit-t.hit:t.hit-e.hit)),t});function V(e){e===`hit`&&(z.value=R.value===e&&z.value===`asc`?`desc`:`asc`,R.value=e)}function H(){P.value=P.value.filter(e=>!I.value.includes(e.id)),I.value=[],L.value=1}let U=[{key:`name`,label:`规则`},{key:`scene`,label:`场景`,width:`120px`},{key:`hit`,label:`命中数`,align:`right`,width:`110px`,sortable:!0},{key:`enabled`,label:`状态`,width:`96px`}];return(r,a)=>(o(),n(g,{slug:`record-table`,title:u(N).title,description:u(N).description},{default:c(()=>[t(b,{code:A,"install-command":k},{default:c(()=>[t(d,{modelValue:I.value,"onUpdate:modelValue":a[1]||=e=>I.value=e,page:L.value,"onUpdate:page":a[2]||=e=>L.value=e,class:`w-full`,columns:U,rows:B.value,selectable:``,"page-size":5,"sort-key":R.value,"sort-direction":z.value,onSort:V},{toolbar:c(()=>[t(f,{"selected-count":I.value.length},{bulk:c(()=>[t(p,{size:`small`,variant:`danger`,onClick:H},{default:c(()=>[...a[3]||=[i(`删除`,-1)]]),_:1})]),actions:c(()=>[t(p,{size:`small`,variant:`secondary`,"leading-icon":`QiCircleDownload`},{default:c(()=>[...a[4]||=[i(`导出`,-1)]]),_:1})]),default:c(()=>[t(m,{modelValue:F.value,"onUpdate:modelValue":a[0]||=e=>F.value=e,placeholder:`搜索规则名或编号`,"leading-icon":`QiSearch`,class:`w-[240px]`},null,8,[`modelValue`])]),_:1},8,[`selected-count`])]),"cell-name":c(({row:t})=>[e(`div`,w,[e(`span`,T,s(t.name),1),e(`span`,E,s(t.id),1)])]),"cell-scene":c(({row:e})=>[t(h,{color:`neutral`,variant:`caption`},{default:c(()=>[i(s(e.scene),1)]),_:2},1024)]),"cell-hit":c(({row:t})=>[e(`span`,D,s(Number(t.hit).toLocaleString(`en-US`)),1)]),"cell-enabled":c(({row:e})=>[t(h,{color:e.enabled?`lime`:`gray`,variant:`caption`},{default:c(()=>[i(s(e.enabled?`启用`:`停用`),1)]),_:2},1032,[`color`])]),_:1},8,[`modelValue`,`page`,`rows`,`sort-key`,`sort-direction`])]),_:1}),t(x,{slug:`record-table`,deps:[]}),t(_,{title:`它把五件重复的事收成一处`,description:`工具栏、全选、批量动作、分页、窄屏换卡。这五件事在 6 个台账页里各写过一遍，行高和内边距已经开始分叉 —— 这才是抽组件的原因，不是为了少写几行。`},{default:c(()=>[t(v,null,{default:c(()=>[e(`div`,O,[t(d,{columns:U,rows:B.value.slice(0,4),"page-size":2,selectable:``},null,8,[`rows`])])]),_:1}),t(S,{code:A})]),_:1}),t(_,{title:`窄屏换成卡片`,description:`8 列表格在 390 宽下只能横滑，扫不了。但哪些字段值得留、怎么排，只有页面自己知道 —— 所以给插槽，不猜字段。不给 #card 就保留横滑表格，不会突然什么都没有。`},{default:c(()=>[a[5]||=e(`p`,{class:`text-body-2-regular text-text-secondary`},` 断点跟视口走（与模板页一致），所以要看实际效果请把窗口缩到 1024 以下 —— 上面那个示例会自己变成卡片列表。 在宽屏里塞一个 380 宽的框是看不到的，这类「假移动端预览」比不给预览更容易误判。 `,-1),t(S,{code:j})]),_:1}),t(_,{title:`服务端分页`,description:`传了 total 就认为 rows 只是当前页，组件不再切片；翻页只发 update:page，取数由页面做。本地分页和它共用同一个 page，切过去不用改模板。`},{default:c(()=>[t(S,{code:M})]),_:1}),t(_,{title:`它和 Table 不是一回事`,description:`Table 只认列与行，不做选择也不做分页 —— 这些在 Table 里没有对应 props，别编。需要自己拼时用 Table；要一整块台账，用 RecordTable。`},{default:c(()=>[a[6]||=e(`p`,{class:`text-body-2-regular text-text-secondary`},[i(` 多选列是 RecordTable 插进去的第一列（key 为 `),e(`code`,{class:`font-mono text-[12px]`},`__select`),i(`）， 全选只作用于当前页可见的行；选中集合归页面所有，跨页选中不会丢。 `)],-1),t(y,{slug:`record-table`,component:`RecordTable`})]),_:1})]),_:1},8,[`title`,`description`]))}});export{N as default};