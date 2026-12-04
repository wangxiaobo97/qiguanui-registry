import{En as e,Fn as t,Hn as n,Ht as r,Jt as i,Ut as a,Yt as o,Zt as s,c,dn as l,p as u,u as d}from"./index-m5rK8Rz3.js";import{_ as f}from"./Tooltip-DwpvtBUr.js";import{t as p}from"./Input-P-SQ-kxj.js";import{t as m}from"./DocSection-NBrrFZ79.js";import{_ as h,g,t as _,v}from"./InstallBlock-DoT71A8p.js";import{t as y}from"./CodeBlock-DHlt_VJT.js";var b=`把 src/components/popover/Popover.vue 与公共文件按路径复制进项目。`,x=`<Popover title="分享看板" description="拿到链接的人只能查看，不能改。">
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
</Popover>`,w=s({__name:`PopoverDoc`,setup(s){let w=u(`popover`),T=t(!1),E=t(!1),D=t(``);return(t,s)=>(l(),a(d,{slug:`popover`,title:n(w).title,description:n(w).description},{default:e(()=>[o(h,{code:x,"install-command":b},{default:e(()=>[o(f,{title:`分享看板`,description:`拿到链接的人只能查看，不能改。`},{trigger:e(()=>[o(c,{variant:`secondary`},{default:e(()=>[...s[5]||=[i(`分享`,-1)]]),_:1})]),footer:e(()=>[o(c,{size:`small`,onClick:s[0]||=e=>T.value=!1},{default:e(()=>[...s[6]||=[i(`复制链接`,-1)]]),_:1})]),default:e(()=>[o(p,{placeholder:`分享链接`,readonly:``})]),_:1})]),_:1}),o(_,{slug:`popover`,deps:[`reka-ui`]}),o(m,{title:`锚定浮层`,description:`位置自动计算，靠近视口边缘会翻转；箭头跟着方位走。宽度默认 320px，需要时用 width 改。`},{default:e(()=>[o(v,null,{default:e(()=>[o(f,{title:`分享看板`,description:`拿到链接的人只能查看，不能改。`},{trigger:e(()=>[o(c,{variant:`secondary`},{default:e(()=>[...s[7]||=[i(`分享`,-1)]]),_:1})]),footer:e(()=>[o(c,{size:`small`},{default:e(()=>[...s[8]||=[i(`复制链接`,-1)]]),_:1})]),default:e(()=>[o(p,{placeholder:`分享链接`,readonly:``})]),_:1})]),_:1}),o(y,{code:x})]),_:1}),o(m,{title:`受控打开`,description:`默认点外部就关。需要「点确定才关」时改成受控：自己在按钮回调里把 open 置 false。`},{default:e(()=>[o(v,null,{default:e(()=>[o(f,{open:E.value,"onUpdate:open":s[4]||=e=>E.value=e,title:`筛选条件`,description:`改动即时生效`,"close-on-outside":!1},{trigger:e(()=>[o(c,{variant:`secondary`},{default:e(()=>[...s[9]||=[i(`筛选`,-1)]]),_:1})]),footer:e(()=>[o(c,{size:`small`,variant:`secondary`,onClick:s[2]||=e=>E.value=!1},{default:e(()=>[...s[10]||=[i(`取消`,-1)]]),_:1}),o(c,{size:`small`,onClick:s[3]||=e=>E.value=!1},{default:e(()=>[...s[11]||=[i(`确定`,-1)]]),_:1})]),default:e(()=>[o(p,{modelValue:D.value,"onUpdate:modelValue":s[1]||=e=>D.value=e,label:`客户名称`},null,8,[`modelValue`])]),_:1},8,[`open`])]),_:1}),o(y,{code:S})]),_:1}),o(m,{title:`方位与箭头`,description:`side 换方位、align 调对齐；内容已经自带边界（比如一个完整的表单）时，把箭头关掉更干净。`},{default:e(()=>[o(v,null,{default:e(()=>[o(f,{"show-arrow":!1,side:`bottom`,align:`start`,width:`w-[280px]`,title:`批量操作`},{trigger:e(()=>[o(c,{variant:`secondary`},{default:e(()=>[...s[12]||=[i(`更多`,-1)]]),_:1})]),default:e(()=>[s[13]||=r(`p`,{class:`px-1 pb-1 text-body-regular text-text-secondary`},` 选中 3 条规则后可以批量停用或导出。 `,-1)]),_:1})]),_:1}),o(y,{code:C})]),_:1}),o(m,{title:`Popover`,description:`触发器与浮层一起给，浮层内容走默认插槽。`},{default:e(()=>[o(g,{slug:`popover`,component:`Popover`,rows:[{name:`open`,type:`boolean`,description:`受控开关，配 v-model:open；不传则内部自管。`},{name:`title`,type:`string`,description:`浮层标题。`},{name:`description`,type:`string`,description:`标题下方的一句说明。`},{name:`width`,type:`string`,default:`"w-80"`,description:`表面宽度类。`},{name:`showArrow`,type:`boolean`,default:`false`,description:`是否显示指向触发器的小箭头。`},{name:`side`,type:`"top" | "bottom" | "left" | "right"`,default:`"bottom"`,description:`优先方位，贴边时自动翻转。`},{name:`align`,type:`"start" | "center" | "end"`,default:`"center"`,description:`与触发器的对齐方式。`},{name:`closeOnOutside`,type:`boolean`,default:`true`,description:`点外部是否关闭；表单类浮层传 false，改由内部按钮决定。`},{name:`trigger 插槽`,type:`slot`,description:`触发器。`},{name:`footer 插槽`,type:`slot`,description:`操作条，靠右对齐。`}]})]),_:1})]),_:1},8,[`title`,`description`]))}});export{w as default};