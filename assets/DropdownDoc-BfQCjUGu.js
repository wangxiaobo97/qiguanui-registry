import{$t as e,An as t,Kn as n,Qt as r,S as i,c as a,h as o,hn as s,qt as c,tn as l,u}from"./index-Dn-9gRP2.js";import{r as d,t as f}from"./DropdownItem-nj1J4Ayg.js";import{t as p}from"./DocSection-DIUOe6Vt.js";import{t as m}from"./Preview-Cd92iG-3.js";import{m as h,p as g,t as _}from"./InstallBlock-Q1uZ6f4E.js";import{t as v}from"./CodeBlock-CNqYL0QI.js";var y=`把 src/components/dropdown/ 下两个文件与公共文件按路径复制进项目。`,b=`<Dropdown>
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
</Dropdown>`,C=l({__name:`DropdownDoc`,setup(l){let C=o(`dropdown`);return(o,l)=>(s(),c(u,{slug:`dropdown`,title:n(C).title,description:n(C).description},{default:t(()=>[e(h,{code:b,"install-command":y},{default:t(()=>[e(d,null,{trigger:t(()=>[e(a,{variant:`secondary`},{default:t(()=>[...l[0]||=[r(`行操作`,-1)]]),_:1})]),default:t(()=>[e(f,{icon:`QiCharCheck`},{default:t(()=>[...l[1]||=[r(`标记为已闭环`,-1)]]),_:1}),e(f,{icon:`QiPencil`},{default:t(()=>[...l[2]||=[r(`编辑`,-1)]]),_:1}),e(f,{icon:`QiCopy`},{default:t(()=>[...l[3]||=[r(`复制编号`,-1)]]),_:1})]),_:1})]),_:1}),e(_,{slug:`dropdown`,deps:[`reka-ui`]}),e(p,{title:`动作菜单`,description:`触发器自己给，浮层由组件接管：定位、点击外部关闭、方向键移动、Esc 关闭都不用手写。`},{default:t(()=>[e(m,null,{default:t(()=>[e(d,null,{trigger:t(()=>[e(a,{variant:`secondary`},{default:t(()=>[...l[4]||=[r(`行操作`,-1)]]),_:1})]),default:t(()=>[e(f,{icon:`QiCharCheck`},{default:t(()=>[...l[5]||=[r(`标记为已闭环`,-1)]]),_:1}),e(f,{icon:`QiPencil`},{default:t(()=>[...l[6]||=[r(`编辑`,-1)]]),_:1}),e(f,{icon:`QiCopy`},{default:t(()=>[...l[7]||=[r(`复制编号`,-1)]]),_:1})]),_:1})]),_:1}),e(v,{code:b})]),_:1}),e(p,{title:`图标与危险项`,description:`带图标更容易扫读。危险项染红并固定放最后一项，不要和普通项穿插。`},{default:t(()=>[e(m,null,{default:t(()=>[e(d,null,{trigger:t(()=>[e(i,{icon:`QiMoreVert`,label:`更多`})]),default:t(()=>[e(f,null,{default:t(()=>[...l[8]||=[r(`标记为已闭环`,-1)]]),_:1}),e(f,{icon:`QiPencil`},{default:t(()=>[...l[9]||=[r(`编辑`,-1)]]),_:1}),e(f,{danger:``},{default:t(()=>[...l[10]||=[r(`删除`,-1)]]),_:1})]),_:1})]),_:1}),e(v,{code:S})]),_:1}),e(p,{title:`宽度与对齐`,description:`默认浮层 200px 宽、与触发器左对齐。窄的图标触发器配宽菜单时，改 width 与 align，让菜单往回收。`},{default:t(()=>[e(m,null,{default:t(()=>[e(d,{width:`w-[240px]`,align:`end`},{trigger:t(()=>[e(a,{variant:`secondary`},{default:t(()=>[...l[11]||=[r(`更多操作`,-1)]]),_:1})]),default:t(()=>[e(f,null,{default:t(()=>[...l[12]||=[r(`重新计算`,-1)]]),_:1}),e(f,null,{default:t(()=>[...l[13]||=[r(`导出`,-1)]]),_:1}),e(f,{disabled:``},{default:t(()=>[...l[14]||=[r(`归档（无权限）`,-1)]]),_:1})]),_:1})]),_:1}),e(v,{code:x})]),_:1}),e(p,{title:`Dropdown`,description:`浮层容器与触发器。`},{default:t(()=>[e(g,{slug:`dropdown`,component:`Dropdown`,rows:[{name:`width`,type:`string`,default:`"w-[200px]"`,description:`浮层宽度类，直接写 Tailwind 类名。`},{name:`align`,type:`"start" | "center" | "end"`,default:`"start"`,description:`相对触发器的对齐方式。`},{name:`trigger 插槽`,type:`slot`,description:`触发器，放 Button 或 IconButton。`},{name:`默认插槽`,type:`slot`,description:`放 DropdownItem。`}]})]),_:1}),e(p,{title:`DropdownItem`,description:`一项动作。`},{default:t(()=>[e(g,{slug:`dropdown`,component:`DropdownItem`,rows:[{name:`icon`,type:`string`,description:`左侧图标名，取自 icons.json。`},{name:`danger`,type:`boolean`,default:`false`,description:`破坏性动作，文字与图标转危险色。`},{name:`disabled`,type:`boolean`,default:`false`,description:`不可点，降到 50% 不透明度。`},{name:`默认插槽`,type:`slot`,description:`动作文字。`}]})]),_:1})]),_:1},8,[`title`,`description`]))}});export{C as default};