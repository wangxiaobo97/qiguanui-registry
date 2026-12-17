import{Bt as e,Ft as t,Pt as n,Ut as r,Vt as i,Xt as a,fn as o,sn as s,un as c}from"./vendor-reka-BeLN_CfF.js";import{t as l}from"./Popover-BjGwkqxl.js";import{l as u}from"./index-B3M_iBfH.js";import{t as d}from"./Input-C4rdleeC.js";import{n as f}from"./DocsView-Bj9yGE_g.js";import{t as p}from"./DocSection-CX3LxmC8.js";import{t as m}from"./Preview-CCvCzcCH.js";import{n as h,r as g,t as _}from"./InstallBlock-B-nX_zNH.js";import{t as v}from"./CodeBlock-C7hfI0xU.js";import{a as y}from"./data-BU6ijc6k.js";var b=`把 src/components/popover/Popover.vue 与公共文件按路径复制进项目。`,x=`<Popover title="分享看板" description="拿到链接的人只能查看，不能改。">
  <template #trigger>
    <Button variant="secondary">分享</Button>
  </template>

  <Input placeholder="分享链接" readonly />

  <template #footer>
    <Button size="small" @click="open = false">复制链接</Button>
  </template>
</Popover>`,S=`<!-- 受控：点确定才关，点外部不关 -->
<Popover v-model:open="open" title="筛选条件" description="改动即时生效">
  <template #trigger>
    <Button variant="secondary">筛选</Button>
  </template>

  <Input v-model="customer" label="客户名称" />

  <template #footer>
    <Button size="small" variant="secondary" @click="open = false">取消</Button>
    <Button size="small" @click="open = false">确定</Button>
  </template>
</Popover>`,C=`<Popover :show-arrow="false" side="bottom" align="end" width="w-[280px]" title="标题">
  <template #trigger><IconButton icon="QiMoreVert" label="更多" /></template>
  浮层内容
</Popover>`,w=r({__name:`PopoverDoc`,setup(r){let w=y(`popover`),T=c(!1),E=c(!1),D=c(``);return(r,c)=>(a(),t(f,{slug:`popover`,title:o(w).title,description:o(w).description},{default:s(()=>[i(g,{code:x,"install-command":b},{default:s(()=>[i(l,{title:`分享看板`,description:`拿到链接的人只能查看，不能改。`},{trigger:s(()=>[i(u,{variant:`secondary`},{default:s(()=>[...c[5]||=[e(`分享`,-1)]]),_:1})]),footer:s(()=>[i(u,{size:`small`,onClick:c[0]||=e=>T.value=!1},{default:s(()=>[...c[6]||=[e(`复制链接`,-1)]]),_:1})]),default:s(()=>[i(d,{placeholder:`分享链接`,readonly:``})]),_:1})]),_:1}),i(_,{slug:`popover`,deps:[`reka-ui`]}),i(p,{title:`锚定浮层`,description:`位置自动计算，靠近视口边缘会翻转；箭头跟着方位走。宽度默认 320px，需要时用 width 改。`},{default:s(()=>[i(m,null,{default:s(()=>[i(l,{title:`分享看板`,description:`拿到链接的人只能查看，不能改。`},{trigger:s(()=>[i(u,{variant:`secondary`},{default:s(()=>[...c[7]||=[e(`分享`,-1)]]),_:1})]),footer:s(()=>[i(u,{size:`small`},{default:s(()=>[...c[8]||=[e(`复制链接`,-1)]]),_:1})]),default:s(()=>[i(d,{placeholder:`分享链接`,readonly:``})]),_:1})]),_:1}),i(v,{code:x})]),_:1}),i(p,{title:`受控打开`,description:`默认点外部就关。需要「点确定才关」时改成受控：自己在按钮回调里把 open 置 false。`},{default:s(()=>[i(m,null,{default:s(()=>[i(l,{open:E.value,"onUpdate:open":c[4]||=e=>E.value=e,title:`筛选条件`,description:`改动即时生效`,"close-on-outside":!1},{trigger:s(()=>[i(u,{variant:`secondary`},{default:s(()=>[...c[9]||=[e(`筛选`,-1)]]),_:1})]),footer:s(()=>[i(u,{size:`small`,variant:`secondary`,onClick:c[2]||=e=>E.value=!1},{default:s(()=>[...c[10]||=[e(`取消`,-1)]]),_:1}),i(u,{size:`small`,onClick:c[3]||=e=>E.value=!1},{default:s(()=>[...c[11]||=[e(`确定`,-1)]]),_:1})]),default:s(()=>[i(d,{modelValue:D.value,"onUpdate:modelValue":c[1]||=e=>D.value=e,label:`客户名称`},null,8,[`modelValue`])]),_:1},8,[`open`])]),_:1}),i(v,{code:S})]),_:1}),i(p,{title:`方位与箭头`,description:`side 换方位、align 调对齐；内容已经自带边界（比如一个完整的表单）时，把箭头关掉更干净。`},{default:s(()=>[i(m,null,{default:s(()=>[i(l,{"show-arrow":!1,side:`bottom`,align:`start`,width:`w-[280px]`,title:`批量操作`},{trigger:s(()=>[i(u,{variant:`secondary`},{default:s(()=>[...c[12]||=[e(`更多`,-1)]]),_:1})]),default:s(()=>[c[13]||=n(`p`,{class:`px-1 pb-1 text-body-regular text-text-secondary`},` 选中 3 条规则后可以批量停用或导出。 `,-1)]),_:1})]),_:1}),i(v,{code:C})]),_:1}),i(p,{title:`Popover`,description:`触发器与浮层一起给，浮层内容走默认插槽。`},{default:s(()=>[i(h,{slug:`popover`,component:`Popover`,rows:[{name:`open`,type:`boolean`,description:`受控开关，配 v-model:open；不传则内部自管。`},{name:`title`,type:`string`,description:`浮层标题。`},{name:`description`,type:`string`,description:`标题下方的一句说明。`},{name:`width`,type:`string`,default:`"w-80"`,description:`表面宽度类。`},{name:`showArrow`,type:`boolean`,default:`false`,description:`是否显示指向触发器的小箭头。`},{name:`side`,type:`"top" | "bottom" | "left" | "right"`,default:`"bottom"`,description:`优先方位，贴边时自动翻转。`},{name:`align`,type:`"start" | "center" | "end"`,default:`"center"`,description:`与触发器的对齐方式。`},{name:`closeOnOutside`,type:`boolean`,default:`true`,description:`点外部是否关闭；表单类浮层传 false，改由内部按钮决定。`},{name:`trigger 插槽`,type:`slot`,description:`触发器。`},{name:`footer 插槽`,type:`slot`,description:`操作条，靠右对齐。`}]})]),_:1})]),_:1},8,[`title`,`description`]))}});export{w as default};