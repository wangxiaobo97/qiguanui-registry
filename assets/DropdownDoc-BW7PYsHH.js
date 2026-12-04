import{En as e,Hn as t,Jt as n,Ut as r,Yt as i,Zt as a,c as o,dn as s,p as c,u as l,v as u}from"./index-m5rK8Rz3.js";import{a as d,r as f}from"./Modal-D6NEVb2M.js";import{t as p}from"./DocSection-NBrrFZ79.js";import{_ as m,g as h,t as g,v as _}from"./InstallBlock-DoT71A8p.js";import{t as v}from"./CodeBlock-DHlt_VJT.js";var y=`把 src/components/dropdown/ 下两个文件与公共文件按路径复制进项目。`,b=`<Dropdown>
  <template #trigger>
    <Button variant="secondary">行操作</Button>
  </template>

  <DropdownItem icon="QiCharCheck">标记为已闭环</DropdownItem>
  <DropdownItem icon="QiPencil">编辑</DropdownItem>
  <DropdownItem icon="QiCopy">复制编号</DropdownItem>
</Dropdown>`,x=`<Dropdown width="w-[240px]" align="end">
  <template #trigger>
    <IconButton icon="QiMoreVert" label="更多" />
  </template>
  <DropdownItem>重新计算</DropdownItem>
  <DropdownItem>导出</DropdownItem>
</Dropdown>`,S=`<Dropdown>
  <template #trigger>
    <IconButton icon="QiMoreVert" size="small" label="更多" />
  </template>
  <DropdownItem>标记为已闭环</DropdownItem>
  <DropdownItem danger>删除</DropdownItem>
</Dropdown>`,C=a({__name:`DropdownDoc`,setup(a){let C=c(`dropdown`);return(a,c)=>(s(),r(l,{slug:`dropdown`,title:t(C).title,description:t(C).description},{default:e(()=>[i(m,{code:b,"install-command":y},{default:e(()=>[i(d,null,{trigger:e(()=>[i(o,{variant:`secondary`},{default:e(()=>[...c[0]||=[n(`行操作`,-1)]]),_:1})]),default:e(()=>[i(f,{icon:`QiCharCheck`},{default:e(()=>[...c[1]||=[n(`标记为已闭环`,-1)]]),_:1}),i(f,{icon:`QiPencil`},{default:e(()=>[...c[2]||=[n(`编辑`,-1)]]),_:1}),i(f,{icon:`QiCopy`},{default:e(()=>[...c[3]||=[n(`复制编号`,-1)]]),_:1})]),_:1})]),_:1}),i(g,{slug:`dropdown`,deps:[`reka-ui`]}),i(p,{title:`动作菜单`,description:`触发器自己给，浮层由组件接管：定位、点击外部关闭、方向键移动、Esc 关闭都不用手写。`},{default:e(()=>[i(_,null,{default:e(()=>[i(d,null,{trigger:e(()=>[i(o,{variant:`secondary`},{default:e(()=>[...c[4]||=[n(`行操作`,-1)]]),_:1})]),default:e(()=>[i(f,{icon:`QiCharCheck`},{default:e(()=>[...c[5]||=[n(`标记为已闭环`,-1)]]),_:1}),i(f,{icon:`QiPencil`},{default:e(()=>[...c[6]||=[n(`编辑`,-1)]]),_:1}),i(f,{icon:`QiCopy`},{default:e(()=>[...c[7]||=[n(`复制编号`,-1)]]),_:1})]),_:1})]),_:1}),i(v,{code:b})]),_:1}),i(p,{title:`图标与危险项`,description:`带图标更容易扫读。危险项染红并固定放最后一项，不要和普通项穿插。`},{default:e(()=>[i(_,null,{default:e(()=>[i(d,null,{trigger:e(()=>[i(u,{icon:`QiMoreVert`,label:`更多`})]),default:e(()=>[i(f,null,{default:e(()=>[...c[8]||=[n(`标记为已闭环`,-1)]]),_:1}),i(f,{icon:`QiPencil`},{default:e(()=>[...c[9]||=[n(`编辑`,-1)]]),_:1}),i(f,{danger:``},{default:e(()=>[...c[10]||=[n(`删除`,-1)]]),_:1})]),_:1})]),_:1}),i(v,{code:S})]),_:1}),i(p,{title:`宽度与对齐`,description:`默认浮层 200px 宽、与触发器左对齐。窄的图标触发器配宽菜单时，改 width 与 align，让菜单往回收。`},{default:e(()=>[i(_,null,{default:e(()=>[i(d,{width:`w-[240px]`,align:`end`},{trigger:e(()=>[i(o,{variant:`secondary`},{default:e(()=>[...c[11]||=[n(`更多操作`,-1)]]),_:1})]),default:e(()=>[i(f,null,{default:e(()=>[...c[12]||=[n(`重新计算`,-1)]]),_:1}),i(f,null,{default:e(()=>[...c[13]||=[n(`导出`,-1)]]),_:1}),i(f,{disabled:``},{default:e(()=>[...c[14]||=[n(`归档（无权限）`,-1)]]),_:1})]),_:1})]),_:1}),i(v,{code:x})]),_:1}),i(p,{title:`Dropdown`,description:`浮层容器与触发器。`},{default:e(()=>[i(h,{slug:`dropdown`,component:`Dropdown`,rows:[{name:`width`,type:`string`,default:`"w-[200px]"`,description:`浮层宽度类，直接写 Tailwind 类名。`},{name:`align`,type:`"start" | "center" | "end"`,default:`"start"`,description:`相对触发器的对齐方式。`},{name:`trigger 插槽`,type:`slot`,description:`触发器，放 Button 或 IconButton。`},{name:`默认插槽`,type:`slot`,description:`放 DropdownItem。`}]})]),_:1}),i(p,{title:`DropdownItem`,description:`一项动作。`},{default:e(()=>[i(h,{slug:`dropdown`,component:`DropdownItem`,rows:[{name:`icon`,type:`string`,description:`左侧图标名，取自 icons.json。`},{name:`danger`,type:`boolean`,default:`false`,description:`破坏性动作，文字与图标转危险色。`},{name:`disabled`,type:`boolean`,default:`false`,description:`不可点，降到 50% 不透明度。`},{name:`默认插槽`,type:`slot`,description:`动作文字。`}]})]),_:1})]),_:1},8,[`title`,`description`]))}});export{C as default};