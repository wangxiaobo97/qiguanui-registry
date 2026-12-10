import{Gn as e,Gt as t,Kt as n,Qt as r,Rn as i,Zt as a,c as o,en as s,kn as c,m as l,mn as u,u as d}from"./index-S4gAqV7b.js";import{h as f}from"./Tooltip-Ny8Z501_.js";import{t as p}from"./Input-_qvBkkuY.js";import{t as m}from"./DocSection-gy2jc-_I.js";import{t as h}from"./Preview-FxXJpvwj.js";import{m as g,p as _,t as v}from"./InstallBlock-CtzqwYEM.js";import{t as y}from"./CodeBlock-DP_g_-oT.js";var b=`把 src/components/popover/Popover.vue 与公共文件按路径复制进项目。`,x=`<Popover title="分享看板" description="拿到链接的人只能查看，不能改。">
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
</Popover>`,w=s({__name:`PopoverDoc`,setup(s){let w=l(`popover`),T=i(!1),E=i(!1),D=i(``);return(i,s)=>(u(),n(d,{slug:`popover`,title:e(w).title,description:e(w).description},{default:c(()=>[r(g,{code:x,"install-command":b},{default:c(()=>[r(f,{title:`分享看板`,description:`拿到链接的人只能查看，不能改。`},{trigger:c(()=>[r(o,{variant:`secondary`},{default:c(()=>[...s[5]||=[a(`分享`,-1)]]),_:1})]),footer:c(()=>[r(o,{size:`small`,onClick:s[0]||=e=>T.value=!1},{default:c(()=>[...s[6]||=[a(`复制链接`,-1)]]),_:1})]),default:c(()=>[r(p,{placeholder:`分享链接`,readonly:``})]),_:1})]),_:1}),r(v,{slug:`popover`,deps:[`reka-ui`]}),r(m,{title:`锚定浮层`,description:`位置自动计算，靠近视口边缘会翻转；箭头跟着方位走。宽度默认 320px，需要时用 width 改。`},{default:c(()=>[r(h,null,{default:c(()=>[r(f,{title:`分享看板`,description:`拿到链接的人只能查看，不能改。`},{trigger:c(()=>[r(o,{variant:`secondary`},{default:c(()=>[...s[7]||=[a(`分享`,-1)]]),_:1})]),footer:c(()=>[r(o,{size:`small`},{default:c(()=>[...s[8]||=[a(`复制链接`,-1)]]),_:1})]),default:c(()=>[r(p,{placeholder:`分享链接`,readonly:``})]),_:1})]),_:1}),r(y,{code:x})]),_:1}),r(m,{title:`受控打开`,description:`默认点外部就关。需要「点确定才关」时改成受控：自己在按钮回调里把 open 置 false。`},{default:c(()=>[r(h,null,{default:c(()=>[r(f,{open:E.value,"onUpdate:open":s[4]||=e=>E.value=e,title:`筛选条件`,description:`改动即时生效`,"close-on-outside":!1},{trigger:c(()=>[r(o,{variant:`secondary`},{default:c(()=>[...s[9]||=[a(`筛选`,-1)]]),_:1})]),footer:c(()=>[r(o,{size:`small`,variant:`secondary`,onClick:s[2]||=e=>E.value=!1},{default:c(()=>[...s[10]||=[a(`取消`,-1)]]),_:1}),r(o,{size:`small`,onClick:s[3]||=e=>E.value=!1},{default:c(()=>[...s[11]||=[a(`确定`,-1)]]),_:1})]),default:c(()=>[r(p,{modelValue:D.value,"onUpdate:modelValue":s[1]||=e=>D.value=e,label:`客户名称`},null,8,[`modelValue`])]),_:1},8,[`open`])]),_:1}),r(y,{code:S})]),_:1}),r(m,{title:`方位与箭头`,description:`side 换方位、align 调对齐；内容已经自带边界（比如一个完整的表单）时，把箭头关掉更干净。`},{default:c(()=>[r(h,null,{default:c(()=>[r(f,{"show-arrow":!1,side:`bottom`,align:`start`,width:`w-[280px]`,title:`批量操作`},{trigger:c(()=>[r(o,{variant:`secondary`},{default:c(()=>[...s[12]||=[a(`更多`,-1)]]),_:1})]),default:c(()=>[s[13]||=t(`p`,{class:`px-1 pb-1 text-body-regular text-text-secondary`},` 选中 3 条规则后可以批量停用或导出。 `,-1)]),_:1})]),_:1}),r(y,{code:C})]),_:1}),r(m,{title:`Popover`,description:`触发器与浮层一起给，浮层内容走默认插槽。`},{default:c(()=>[r(_,{slug:`popover`,component:`Popover`,rows:[{name:`open`,type:`boolean`,description:`受控开关，配 v-model:open；不传则内部自管。`},{name:`title`,type:`string`,description:`浮层标题。`},{name:`description`,type:`string`,description:`标题下方的一句说明。`},{name:`width`,type:`string`,default:`"w-80"`,description:`表面宽度类。`},{name:`showArrow`,type:`boolean`,default:`false`,description:`是否显示指向触发器的小箭头。`},{name:`side`,type:`"top" | "bottom" | "left" | "right"`,default:`"bottom"`,description:`优先方位，贴边时自动翻转。`},{name:`align`,type:`"start" | "center" | "end"`,default:`"center"`,description:`与触发器的对齐方式。`},{name:`closeOnOutside`,type:`boolean`,default:`true`,description:`点外部是否关闭；表单类浮层传 false，改由内部按钮决定。`},{name:`trigger 插槽`,type:`slot`,description:`触发器。`},{name:`footer 插槽`,type:`slot`,description:`操作条，靠右对齐。`}]})]),_:1})]),_:1},8,[`title`,`description`]))}});export{w as default};