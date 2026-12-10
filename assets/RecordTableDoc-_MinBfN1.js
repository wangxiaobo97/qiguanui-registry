import{Gn as e,Gt as t,Kt as n,Qt as r,Rn as i,Wt as a,Xn as o,Zt as s,c,en as l,kn as u,m as d,mn as f,u as p}from"./index-S4gAqV7b.js";import{r as m,t as h}from"./RecordTable-pnOhMCdK.js";import{t as g}from"./Input-_qvBkkuY.js";import{t as _}from"./Chip-CVnMLCxy.js";import{t as v}from"./DocSection-gy2jc-_I.js";import{t as y}from"./Preview-FxXJpvwj.js";import{m as b,p as x,t as S}from"./InstallBlock-CtzqwYEM.js";import{t as C}from"./CodeBlock-DP_g_-oT.js";var w={class:`flex flex-col gap-0.5`},T={class:`text-body-2-medium text-text-primary`},E={class:`text-caption-1-regular text-text-tertiary`},D={class:`text-body-2-regular tabular-nums text-text-secondary`},O={class:`w-full max-w-[640px]`},k=`把 src/components/record-table/RecordTable.vue 与依赖一起装进项目。`,A=`<script setup lang="ts">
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
/>`,N=l({__name:`RecordTableDoc`,setup(l){let N=d(`record-table`),P=i([{id:`R-2087`,name:`同一设备 10 分钟内多账号登录`,scene:`账号安全`,hit:1204,enabled:!0},{id:`R-2051`,name:`大额转账二次核验`,scene:`资金风险`,hit:886,enabled:!0},{id:`R-2044`,name:`夜间批量注册`,scene:`团伙识别`,hit:612,enabled:!1},{id:`R-2038`,name:`异地登录提醒`,scene:`账号安全`,hit:431,enabled:!0},{id:`R-2029`,name:`高频提现拦截`,scene:`资金风险`,hit:318,enabled:!0},{id:`R-2011`,name:`同 IP 多账号下单`,scene:`团伙识别`,hit:205,enabled:!0},{id:`R-1998`,name:`退款金额异常`,scene:`交易风险`,hit:149,enabled:!1},{id:`R-1986`,name:`设备指纹突变`,scene:`账号安全`,hit:96,enabled:!0},{id:`R-1974`,name:`优惠券叠加套利`,scene:`交易风险`,hit:74,enabled:!0},{id:`R-1962`,name:`收货地址高并发`,scene:`交易风险`,hit:51,enabled:!1},{id:`R-1950`,name:`夜间大额提现`,scene:`资金风险`,hit:38,enabled:!0},{id:`R-1941`,name:`同一身份多设备`,scene:`账号安全`,hit:22,enabled:!0}].map(e=>({...e}))),F=i(``),I=i([]),L=i(1),R=i(``),z=i(`asc`),B=a(()=>{let e=F.value.trim(),t=P.value.filter(t=>!e||t.name.includes(e)||t.id.includes(e));return R.value===`hit`&&(t=[...t].sort((e,t)=>z.value===`asc`?e.hit-t.hit:t.hit-e.hit)),t});function V(e){e===`hit`&&(z.value=R.value===e&&z.value===`asc`?`desc`:`asc`,R.value=e)}function H(){P.value=P.value.filter(e=>!I.value.includes(e.id)),I.value=[],L.value=1}let U=[{key:`name`,label:`规则`},{key:`scene`,label:`场景`,width:`120px`},{key:`hit`,label:`命中数`,align:`right`,width:`110px`,sortable:!0},{key:`enabled`,label:`状态`,width:`96px`}];return(i,a)=>(f(),n(p,{slug:`record-table`,title:e(N).title,description:e(N).description},{default:u(()=>[r(b,{code:A,"install-command":k},{default:u(()=>[r(h,{modelValue:I.value,"onUpdate:modelValue":a[1]||=e=>I.value=e,page:L.value,"onUpdate:page":a[2]||=e=>L.value=e,class:`w-full`,columns:U,rows:B.value,selectable:``,"page-size":5,"sort-key":R.value,"sort-direction":z.value,onSort:V},{toolbar:u(()=>[r(m,{"selected-count":I.value.length},{bulk:u(()=>[r(c,{size:`small`,variant:`danger`,onClick:H},{default:u(()=>[...a[3]||=[s(`删除`,-1)]]),_:1})]),actions:u(()=>[r(c,{size:`small`,variant:`secondary`,"leading-icon":`QiCircleDownload`},{default:u(()=>[...a[4]||=[s(`导出`,-1)]]),_:1})]),default:u(()=>[r(g,{modelValue:F.value,"onUpdate:modelValue":a[0]||=e=>F.value=e,placeholder:`搜索规则名或编号`,"leading-icon":`QiSearch`,class:`w-[240px]`},null,8,[`modelValue`])]),_:1},8,[`selected-count`])]),"cell-name":u(({row:e})=>[t(`div`,w,[t(`span`,T,o(e.name),1),t(`span`,E,o(e.id),1)])]),"cell-scene":u(({row:e})=>[r(_,{color:`neutral`,variant:`caption`},{default:u(()=>[s(o(e.scene),1)]),_:2},1024)]),"cell-hit":u(({row:e})=>[t(`span`,D,o(Number(e.hit).toLocaleString(`en-US`)),1)]),"cell-enabled":u(({row:e})=>[r(_,{color:e.enabled?`lime`:`gray`,variant:`caption`},{default:u(()=>[s(o(e.enabled?`启用`:`停用`),1)]),_:2},1032,[`color`])]),_:1},8,[`modelValue`,`page`,`rows`,`sort-key`,`sort-direction`])]),_:1}),r(S,{slug:`record-table`,deps:[]}),r(v,{title:`它把五件重复的事收成一处`,description:`工具栏、全选、批量动作、分页、窄屏换卡。这五件事在 6 个台账页里各写过一遍，行高和内边距已经开始分叉 —— 这才是抽组件的原因，不是为了少写几行。`},{default:u(()=>[r(y,null,{default:u(()=>[t(`div`,O,[r(h,{columns:U,rows:B.value.slice(0,4),"page-size":2,selectable:``},null,8,[`rows`])])]),_:1}),r(C,{code:A})]),_:1}),r(v,{title:`窄屏换成卡片`,description:`8 列表格在 390 宽下只能横滑，扫不了。但哪些字段值得留、怎么排，只有页面自己知道 —— 所以给插槽，不猜字段。不给 #card 就保留横滑表格，不会突然什么都没有。`},{default:u(()=>[a[5]||=t(`p`,{class:`text-body-2-regular text-text-secondary`},` 断点跟视口走（与模板页一致），所以要看实际效果请把窗口缩到 1024 以下 —— 上面那个示例会自己变成卡片列表。 在宽屏里塞一个 380 宽的框是看不到的，这类「假移动端预览」比不给预览更容易误判。 `,-1),r(C,{code:j})]),_:1}),r(v,{title:`服务端分页`,description:`传了 total 就认为 rows 只是当前页，组件不再切片；翻页只发 update:page，取数由页面做。本地分页和它共用同一个 page，切过去不用改模板。`},{default:u(()=>[r(C,{code:M})]),_:1}),r(v,{title:`它和 Table 不是一回事`,description:`Table 只认列与行，不做选择也不做分页 —— 这些在 Table 里没有对应 props，别编。需要自己拼时用 Table；要一整块台账，用 RecordTable。`},{default:u(()=>[a[6]||=t(`p`,{class:`text-body-2-regular text-text-secondary`},[s(` 多选列是 RecordTable 插进去的第一列（key 为 `),t(`code`,{class:`font-mono text-[12px]`},`__select`),s(`）， 全选只作用于当前页可见的行；选中集合归页面所有，跨页选中不会丢。 `)],-1),r(x,{slug:`record-table`,component:`RecordTable`})]),_:1})]),_:1},8,[`title`,`description`]))}});export{N as default};