import{$t as e,Ft as t,Ht as n,It as r,Lt as i,Pt as a,Rt as o,Vt as s,Wt as c,Zt as l,_n as u,cn as d,dn as f,jt as p,pn as m}from"./vendor-reka-CL2tt76H.js";import{t as h}from"./Table-DpI1cSmj.js";import{t as g}from"./IconButton-Up9rGC0H.js";import{d as _}from"./index-C75cJ-oG.js";import{t as v}from"./Checkbox-D0VHclZ7.js";import{t as y}from"./Pagination-BRSDaZDU.js";import{n as ee}from"./DocsView-CM_qbMj_.js";import{t as b}from"./DocSection-C-B3u4Un.js";import{t as x}from"./Preview-DLNIyVh_.js";import{n as S,r as te,t as ne}from"./InstallBlock-CfiXEmpe.js";import{t as C}from"./CodeBlock-DTr11CoX.js";import{a as re}from"./data-Bzs5T5AI.js";var ie={class:`w-full`},ae={class:`flex items-center gap-1.5`},oe={class:`w-full`},se={class:`w-full`},ce={class:`w-full`},le={class:`flex items-center gap-1.5`},ue={class:`w-full`},de={class:`flex w-full flex-col gap-6`},fe={class:`w-full`},pe={class:`pt-2 text-caption-1-medium text-text-tertiary`},me={class:`flex w-full flex-col gap-3`},he={class:`flex items-center justify-between gap-3`},ge={class:`text-body-2-medium text-text-secondary`},w={class:`overflow-hidden rounded-2xl border border-border-button-default`},T={class:`w-full border-collapse text-left text-body-2-medium`},E={class:`px-4 py-2.5 text-text-primary`},D={class:`px-4 py-2.5 text-text-secondary`},O=4,k=`把 src/components/table/ 下两个文件与公共文件按路径复制进项目。`,A=`<Table :columns="columns" :rows="rows" row-key="id">
  <!-- 需要自定义单元格时用 #cell-<key> -->
  <template #cell-actions="{ row }">
    <IconButton icon="QiPencil" size="small" label="编辑" />
    <IconButton icon="QiDeleteTrash" size="small" label="删除" />
  </template>
</Table>

// 在 <script setup> 里：
const columns = [
  { key: 'name', label: '规则名称', width: '240px' },
  { key: 'hits', label: '命中次数', width: '120px', align: 'right', sortable: true },
  { key: 'actions', label: '操作', width: '110px', sticky: true },
]`,j=`<Table
  :columns="columns"
  :rows="rows"
  :sort-key="sortKey"
  :sort-direction="sortDirection"
  @sort="onSort"
/>

// 在 <script setup> 里：
const sortKey = ref('hits')
const sortDirection = ref('desc')
function onSort(key) {
  if (sortKey.value === key) sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  else { sortKey.value = key; sortDirection.value = 'asc' }
}`,M=`<Table :columns="columns" :rows="[]" empty-text="没有匹配的规则" />`,N=`<Table :columns="columns" :rows="rows" />                <!-- 默认行高 -->
<Table :columns="columns" :rows="rows" size="sm" />        <!-- 紧凑，信息密度高的场景 -->`,P=`<Table :columns="columns" :rows="rows" hoverable />
<!-- 只读表不要开：hover 会暗示这一行可以点 -->`,F=`const columns = [{ key: 'select', label: '', width: '44px' }, ...rest]
const picked = ref(new Set())

<Table :columns="columns" :rows="rows" row-key="id">
  <template #head-select>
    <Checkbox
      :model-value="allPicked ? true : somePicked ? 'indeterminate' : false"
      @update:model-value="pickAll"
    />
  </template>
  <template #cell-select="{ row }">
    <Checkbox
      :model-value="picked.has(String(row.id))"
      @update:model-value="(v) => pickOne(String(row.id), v)"
    />
  </template>
</Table>

// 全选只作用于当前页；跨页选择靠 picked 这个 Set 自己记
function pickAll(v) {
  const next = new Set(picked.value)
  if (v === true) pageIds.value.forEach((id) => next.add(id))
  else pageIds.value.forEach((id) => next.delete(id))
  picked.value = next
}`,I=`const page = ref(1)
const pageRows = computed(() => {
  const start = (page.value - 1) * PAGE_SIZE
  return [...rows.value].sort(byHits).slice(start, start + PAGE_SIZE)
})

<Table :columns="columns" :rows="pageRows" row-key="id" :sort-key="sortKey" @sort="onSort">
  <template #head-select>…</template>
  <template #cell-select="{ row }">…</template>
</Table>

<Pagination v-model:page="page" :total-pages="totalPages" />

<!-- 批量操作条：没有选中时按钮就是 disabled，不要乐观地让它可点 -->
<Button variant="danger" :disabled="checked.size === 0" @click="removeChecked">
  删除所选（{{ checked.size }}）
</Button>`,L=c({__name:`TableDoc`,setup(c){let L=re(`table`),R=[{id:`r1`,name:`大额转账二次核验`,hits:128,updated:`2026-11-28 14:02`},{id:`r2`,name:`异地登录提醒`,hits:96,updated:`2026-11-27 09:31`},{id:`r3`,name:`高频交易拦截`,hits:74,updated:`2026-11-26 18:20`},{id:`r4`,name:`对公账户夜间限额`,hits:41,updated:`2026-11-25 11:07`}],z=[{key:`name`,label:`规则名称`,width:`240px`},{key:`hits`,label:`命中次数`,width:`120px`,align:`right`,sortable:!0},{key:`updated`,label:`更新时间`,width:`180px`}],B=[...z,{key:`actions`,label:`操作`,width:`110px`,sticky:!0}],V=f(`hits`),H=f(`desc`);function _e(e){V.value===e?H.value=H.value===`asc`?`desc`:`asc`:(V.value=e,H.value=`asc`)}let ve=a(()=>{let e=[...R];return V.value&&e.sort((e,t)=>{let n=e[V.value],r=t[V.value],i=String(n).localeCompare(String(r),`zh`);return H.value===`asc`?i:-i}),e}),U=[{key:`select`,label:``,width:`44px`},...z],W=f(new Set),G=a(()=>R.map(e=>e.id)),ye=a(()=>G.value.length>0&&G.value.every(e=>W.value.has(e))),be=a(()=>G.value.some(e=>W.value.has(e)));function xe(e){let t=new Set(W.value);e===!0?G.value.forEach(e=>t.add(e)):G.value.forEach(e=>t.delete(e)),W.value=t}function Se(e,t){let n=new Set(W.value);t===!0?n.add(e):n.delete(e),W.value=n}let K=f([`大额转账二次核验`,`异地登录提醒`,`高频交易拦截`,`对公账户夜间限额`,`新设备首次登录`,`夜间批量代付审核`,`跨境汇款额度校验`,`同一 IP 多账户登录`,`理财赎回异常频次`,`商户进件资质复核`].map((e,t)=>({id:`f${t+1}`,name:e,hits:[128,96,74,41,63,22,87,55,12,39][t],updated:`2026-11-${String(28-t%9).padStart(2,`0`)} 09:${String(10+t*3).padStart(2,`0`)}`}))),q=f(1),J=a(()=>Math.max(1,Math.ceil(K.value.length/O))),Y=a(()=>{let e=[...K.value].sort((e,t)=>X.value===`asc`?e.hits-t.hits:t.hits-e.hits),t=(q.value-1)*O;return e.slice(t,t+O)}),X=f(`desc`);function Ce(e){e===`hits`&&(X.value=X.value===`asc`?`desc`:`asc`,q.value=1)}let Z=f(new Set),Q=a(()=>Y.value.map(e=>e.id)),$=a(()=>Q.value.length>0&&Q.value.every(e=>Z.value.has(e))),we=a(()=>Q.value.some(e=>Z.value.has(e)));function Te(e){let t=new Set(Z.value);e===!0?Q.value.forEach(e=>t.add(e)):Q.value.forEach(e=>t.delete(e)),Z.value=t}function Ee(e,t){let n=new Set(Z.value);t===!0?n.add(e):n.delete(e),Z.value=n}function De(){K.value=K.value.filter(e=>!Z.value.has(e.id)),Z.value=new Set,q.value>J.value&&(q.value=J.value)}let Oe=[{need:`画一张表：表头、对齐、排序指示、空态`,use:`Table`},{need:`翻页`,use:`Pagination + 自己在 computed 里切片`},{need:`行选择、批量操作`,use:`Checkbox 放进 #cell-select，选中态自己用 Set 管`},{need:`筛选条、KPI 卡、工具栏、右侧详情`,use:`抄模板「客户台账」「规则台账」整页，不是装组件`},{need:`一个组件把上面全包了`,use:`没有。Vue 版没有 RecordTable / DataTable 这类应用级组件，这是和 React 版最大的差别`}];return(a,c)=>(l(),r(ee,{slug:`table`,title:m(L).title,description:m(L).description},{default:d(()=>[n(te,{code:A,"install-command":k},{default:d(()=>[t(`div`,ie,[n(h,{columns:B,rows:R,"row-key":`id`,hoverable:``},{"cell-actions":d(()=>[t(`div`,ae,[n(g,{icon:`QiPencil`,size:`small`,label:`编辑`}),n(g,{icon:`QiDeleteTrash`,size:`small`,label:`删除`})])]),_:1})])]),_:1}),n(ne,{slug:`table`,deps:[]}),n(b,{title:`基础表格`,description:`列由数组描述：key 对应行对象的字段，label 是表头，width 给固定宽度，align 控对齐。不写单元格模板时直接渲染该字段的值。`},{default:d(()=>[n(x,null,{default:d(()=>[t(`div`,oe,[n(h,{columns:z,rows:R,"row-key":`id`})])]),_:1}),n(C,{code:A})]),_:1}),n(b,{title:`排序`,description:`给列加 sortable，表头出现指示图标并整格可点。排序本身由你实现：组件只发 sort 事件，把新的 key 与方向传回去。`},{default:d(()=>[n(x,null,{default:d(()=>[t(`div`,se,[n(h,{columns:z,rows:ve.value,"row-key":`id`,"sort-key":V.value,"sort-direction":H.value,onSort:_e},null,8,[`rows`,`sort-key`,`sort-direction`])])]),_:1}),n(C,{code:j})]),_:1}),n(b,{title:`操作列`,description:`给最后一列 sticky，横向滚动时它固定在右侧，背景与边框跟着走，不会透出下面的内容。`},{default:d(()=>[n(x,null,{default:d(()=>[t(`div`,ce,[n(h,{columns:B,rows:R,"row-key":`id`,hoverable:``},{"cell-actions":d(()=>[t(`div`,le,[n(g,{icon:`QiPencil`,size:`small`,label:`编辑`}),n(g,{icon:`QiDeleteTrash`,size:`small`,label:`删除`})])]),_:1})])]),_:1}),n(C,{code:A})]),_:1}),n(b,{title:`空状态`,description:`没有数据时占一整行居中显示一句人话，而不是留一片白。文案要说清楚为什么空，例如「没有匹配的规则」。`},{default:d(()=>[n(x,null,{default:d(()=>[t(`div`,ue,[n(h,{columns:z,rows:[],"empty-text":`没有匹配的规则`})])]),_:1}),n(C,{code:M})]),_:1}),n(b,{title:`行高与悬停`,description:`size 两档：默认行高与 sm 紧凑。hoverable 只给可点的表开，只读表开了会误导读。`},{default:d(()=>[n(x,null,{default:d(()=>[t(`div`,de,[n(h,{columns:z,rows:R.slice(0,2),"row-key":`id`,hoverable:``},null,8,[`rows`]),n(h,{columns:z,rows:R.slice(0,2),"row-key":`id`,size:`sm`},null,8,[`rows`])])]),_:1}),n(C,{code:N+`

`+P},null,8,[`code`])]),_:1}),n(b,{title:`多选`,description:`Table 没有 selection props，也不打算有：把复选框当成一列内容，用 #head-select 与 #cell-select 自己画，选中态用一个 Set 记。这样单选、多选、只能选一行、禁选某些行，都是你自己的规则，组件不用替你想。`},{default:d(()=>[n(x,null,{default:d(()=>[t(`div`,fe,[n(h,{columns:U,rows:R,"row-key":`id`},{"head-select":d(()=>[n(v,{"model-value":ye.value?!0:be.value?`indeterminate`:!1,"onUpdate:modelValue":xe},null,8,[`model-value`])]),"cell-select":d(({row:e})=>[n(v,{"model-value":W.value.has(String(e.id)),"onUpdate:modelValue":t=>Se(String(e.id),t)},null,8,[`model-value`,`onUpdate:modelValue`])]),_:1}),t(`p`,pe,`已选 `+u(W.value.size)+` 项`,1)])]),_:1}),n(C,{code:F})]),_:1}),n(b,{title:`功能全开的完整示例`,description:`排序、分页、多选、批量删除同屏。四件事由四个零件各管一段：Table 只管画，Pagination 只管页码，选中状态与删除动作在页面里。这不是「一个全能组件」，是「一套能拼起来的零件」—— 下面这段可以直接抄进台账页。`},{default:d(()=>[n(x,null,{default:d(()=>[t(`div`,me,[t(`div`,he,[t(`p`,ge,[s(` 共 `+u(K.value.length)+` 条`,1),Z.value.size?(l(),o(p,{key:0},[s(` · 已选 `+u(Z.value.size)+` 项`,1)],64)):i(``,!0)]),n(_,{variant:`danger`,size:`small`,disabled:Z.value.size===0,onClick:De},{default:d(()=>[...c[1]||=[s(` 删除所选 `,-1)]]),_:1},8,[`disabled`])]),n(h,{columns:U,rows:Y.value,"row-key":`id`,"sort-key":`hits`,"sort-direction":X.value,onSort:Ce},{"head-select":d(()=>[n(v,{"model-value":$.value?!0:we.value?`indeterminate`:!1,"onUpdate:modelValue":Te},null,8,[`model-value`])]),"cell-select":d(({row:e})=>[n(v,{"model-value":Z.value.has(String(e.id)),"onUpdate:modelValue":t=>Ee(String(e.id),t)},null,8,[`model-value`,`onUpdate:modelValue`])]),_:1},8,[`rows`,`sort-direction`]),n(y,{page:q.value,"onUpdate:page":c[0]||=e=>q.value=e,"total-pages":J.value},null,8,[`page`,`total-pages`])])]),_:1}),n(C,{code:I})]),_:1}),n(b,{title:`它和台账页不是一回事`,description:`Table 是表格本身，不含筛选条、分页、批量操作与列显示设置。想连这些一起要，抄模板里的整页，而不是等一个「大而全的 Table」。`},{default:d(()=>[t(`div`,w,[t(`table`,T,[c[2]||=t(`thead`,null,[t(`tr`,{class:`border-b border-separator-border bg-background-muted`},[t(`th`,{class:`px-4 py-2.5 font-normal text-text-tertiary`},`你要的东西`),t(`th`,{class:`px-4 py-2.5 font-normal text-text-tertiary`},`用哪一层`)])],-1),t(`tbody`,null,[(l(),o(p,null,e(Oe,e=>t(`tr`,{key:e.need,class:`border-b border-separator-border last:border-b-0`},[t(`td`,E,u(e.need),1),t(`td`,D,u(e.use),1)])),64))])])])]),_:1}),n(b,{title:`Table`,description:`纯展示表；筛选、分页与行选择由使用方组合。`},{default:d(()=>[n(S,{slug:`table`,component:`Table`,rows:[{name:`columns`,type:`TableColumn[]`,required:!0,description:`{ key, label, width?, align?, sortable?, sticky? }。`},{name:`rows`,type:`Record<string, unknown>[]`,required:!0,description:`行数据。`},{name:`rowKey`,type:`string`,default:`"id"`,description:`行主键字段名。`},{name:`size`,type:`"sm" | "md"`,default:`"md"`,description:`行高档位。`},{name:`hoverable`,type:`boolean`,default:`false`,description:`行悬停变色。`},{name:`emptyText`,type:`string`,default:`"暂无数据"`,description:`空表文案。`},{name:`sortKey / sortDirection`,type:`string / "asc" | "desc"`,description:`当前排序列与方向，只影响表头指示。`},{name:`cell-<key> 插槽`,type:`slot(row)`,description:`自定义某一列；row 是当前行数据。`},{name:`sort`,type:`emit(key: string)`,description:`点可排序的表头时触发，排序由调用方完成。`}]})]),_:1})]),_:1},8,[`title`,`description`]))}});export{L as default};