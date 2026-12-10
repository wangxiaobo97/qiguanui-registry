import{$t as e,An as t,Kn as n,Kt as r,Qt as i,c as a,h as o,hn as s,qt as c,tn as l,u,zn as d}from"./index-BFqYPe-q.js";import{h as f}from"./Tooltip-CuDEZIIu.js";import{t as p}from"./Input-DlLHVrhw.js";import{t as m}from"./DocSection-CRIl-MaN.js";import{t as h}from"./Preview-CqAQkZwW.js";import{m as g,p as _,t as v}from"./InstallBlock-CSeJQRim.js";import{t as y}from"./CodeBlock-BlH48_rT.js";var b=`把 src/components/popover/Popover.vue 与公共文件按路径复制进项目。`,x=`<Popover title="分享看板" description="拿到链接的人只能查看，不能改。">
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
</Popover>`,w=l({__name:`PopoverDoc`,setup(l){let w=o(`popover`),T=d(!1),E=d(!1),D=d(``);return(o,l)=>(s(),c(u,{slug:`popover`,title:n(w).title,description:n(w).description},{default:t(()=>[e(g,{code:x,"install-command":b},{default:t(()=>[e(f,{title:`分享看板`,description:`拿到链接的人只能查看，不能改。`},{trigger:t(()=>[e(a,{variant:`secondary`},{default:t(()=>[...l[5]||=[i(`分享`,-1)]]),_:1})]),footer:t(()=>[e(a,{size:`small`,onClick:l[0]||=e=>T.value=!1},{default:t(()=>[...l[6]||=[i(`复制链接`,-1)]]),_:1})]),default:t(()=>[e(p,{placeholder:`分享链接`,readonly:``})]),_:1})]),_:1}),e(v,{slug:`popover`,deps:[`reka-ui`]}),e(m,{title:`锚定浮层`,description:`位置自动计算，靠近视口边缘会翻转；箭头跟着方位走。宽度默认 320px，需要时用 width 改。`},{default:t(()=>[e(h,null,{default:t(()=>[e(f,{title:`分享看板`,description:`拿到链接的人只能查看，不能改。`},{trigger:t(()=>[e(a,{variant:`secondary`},{default:t(()=>[...l[7]||=[i(`分享`,-1)]]),_:1})]),footer:t(()=>[e(a,{size:`small`},{default:t(()=>[...l[8]||=[i(`复制链接`,-1)]]),_:1})]),default:t(()=>[e(p,{placeholder:`分享链接`,readonly:``})]),_:1})]),_:1}),e(y,{code:x})]),_:1}),e(m,{title:`受控打开`,description:`默认点外部就关。需要「点确定才关」时改成受控：自己在按钮回调里把 open 置 false。`},{default:t(()=>[e(h,null,{default:t(()=>[e(f,{open:E.value,"onUpdate:open":l[4]||=e=>E.value=e,title:`筛选条件`,description:`改动即时生效`,"close-on-outside":!1},{trigger:t(()=>[e(a,{variant:`secondary`},{default:t(()=>[...l[9]||=[i(`筛选`,-1)]]),_:1})]),footer:t(()=>[e(a,{size:`small`,variant:`secondary`,onClick:l[2]||=e=>E.value=!1},{default:t(()=>[...l[10]||=[i(`取消`,-1)]]),_:1}),e(a,{size:`small`,onClick:l[3]||=e=>E.value=!1},{default:t(()=>[...l[11]||=[i(`确定`,-1)]]),_:1})]),default:t(()=>[e(p,{modelValue:D.value,"onUpdate:modelValue":l[1]||=e=>D.value=e,label:`客户名称`},null,8,[`modelValue`])]),_:1},8,[`open`])]),_:1}),e(y,{code:S})]),_:1}),e(m,{title:`方位与箭头`,description:`side 换方位、align 调对齐；内容已经自带边界（比如一个完整的表单）时，把箭头关掉更干净。`},{default:t(()=>[e(h,null,{default:t(()=>[e(f,{"show-arrow":!1,side:`bottom`,align:`start`,width:`w-[280px]`,title:`批量操作`},{trigger:t(()=>[e(a,{variant:`secondary`},{default:t(()=>[...l[12]||=[i(`更多`,-1)]]),_:1})]),default:t(()=>[l[13]||=r(`p`,{class:`px-1 pb-1 text-body-regular text-text-secondary`},` 选中 3 条规则后可以批量停用或导出。 `,-1)]),_:1})]),_:1}),e(y,{code:C})]),_:1}),e(m,{title:`Popover`,description:`触发器与浮层一起给，浮层内容走默认插槽。`},{default:t(()=>[e(_,{slug:`popover`,component:`Popover`,rows:[{name:`open`,type:`boolean`,description:`受控开关，配 v-model:open；不传则内部自管。`},{name:`title`,type:`string`,description:`浮层标题。`},{name:`description`,type:`string`,description:`标题下方的一句说明。`},{name:`width`,type:`string`,default:`"w-80"`,description:`表面宽度类。`},{name:`showArrow`,type:`boolean`,default:`false`,description:`是否显示指向触发器的小箭头。`},{name:`side`,type:`"top" | "bottom" | "left" | "right"`,default:`"bottom"`,description:`优先方位，贴边时自动翻转。`},{name:`align`,type:`"start" | "center" | "end"`,default:`"center"`,description:`与触发器的对齐方式。`},{name:`closeOnOutside`,type:`boolean`,default:`true`,description:`点外部是否关闭；表单类浮层传 false，改由内部按钮决定。`},{name:`trigger 插槽`,type:`slot`,description:`触发器。`},{name:`footer 插槽`,type:`slot`,description:`操作条，靠右对齐。`}]})]),_:1})]),_:1},8,[`title`,`description`]))}});export{w as default};