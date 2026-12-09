import{Gn as e,Kt as t,Qt as n,Zt as r,c as i,en as a,kn as o,m as s,mn as c,u as l,x as u}from"./index-CQdZmLVx.js";import{r as d,t as f}from"./DropdownItem-98YcrdrJ.js";import{t as p}from"./DocSection-B8J_qrdP.js";import{t as m}from"./Preview-CqLzcQFA.js";import{m as h,p as g,t as _}from"./InstallBlock-ns4kqPoy.js";import{t as v}from"./CodeBlock-DEo0xAgQ.js";var y=`把 src/components/dropdown/ 下两个文件与公共文件按路径复制进项目。`,b=`<Dropdown>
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
</Dropdown>`,C=a({__name:`DropdownDoc`,setup(a){let C=s(`dropdown`);return(a,s)=>(c(),t(l,{slug:`dropdown`,title:e(C).title,description:e(C).description},{default:o(()=>[n(h,{code:b,"install-command":y},{default:o(()=>[n(d,null,{trigger:o(()=>[n(i,{variant:`secondary`},{default:o(()=>[...s[0]||=[r(`行操作`,-1)]]),_:1})]),default:o(()=>[n(f,{icon:`QiCharCheck`},{default:o(()=>[...s[1]||=[r(`标记为已闭环`,-1)]]),_:1}),n(f,{icon:`QiPencil`},{default:o(()=>[...s[2]||=[r(`编辑`,-1)]]),_:1}),n(f,{icon:`QiCopy`},{default:o(()=>[...s[3]||=[r(`复制编号`,-1)]]),_:1})]),_:1})]),_:1}),n(_,{slug:`dropdown`,deps:[`reka-ui`]}),n(p,{title:`动作菜单`,description:`触发器自己给，浮层由组件接管：定位、点击外部关闭、方向键移动、Esc 关闭都不用手写。`},{default:o(()=>[n(m,null,{default:o(()=>[n(d,null,{trigger:o(()=>[n(i,{variant:`secondary`},{default:o(()=>[...s[4]||=[r(`行操作`,-1)]]),_:1})]),default:o(()=>[n(f,{icon:`QiCharCheck`},{default:o(()=>[...s[5]||=[r(`标记为已闭环`,-1)]]),_:1}),n(f,{icon:`QiPencil`},{default:o(()=>[...s[6]||=[r(`编辑`,-1)]]),_:1}),n(f,{icon:`QiCopy`},{default:o(()=>[...s[7]||=[r(`复制编号`,-1)]]),_:1})]),_:1})]),_:1}),n(v,{code:b})]),_:1}),n(p,{title:`图标与危险项`,description:`带图标更容易扫读。危险项染红并固定放最后一项，不要和普通项穿插。`},{default:o(()=>[n(m,null,{default:o(()=>[n(d,null,{trigger:o(()=>[n(u,{icon:`QiMoreVert`,label:`更多`})]),default:o(()=>[n(f,null,{default:o(()=>[...s[8]||=[r(`标记为已闭环`,-1)]]),_:1}),n(f,{icon:`QiPencil`},{default:o(()=>[...s[9]||=[r(`编辑`,-1)]]),_:1}),n(f,{danger:``},{default:o(()=>[...s[10]||=[r(`删除`,-1)]]),_:1})]),_:1})]),_:1}),n(v,{code:S})]),_:1}),n(p,{title:`宽度与对齐`,description:`默认浮层 200px 宽、与触发器左对齐。窄的图标触发器配宽菜单时，改 width 与 align，让菜单往回收。`},{default:o(()=>[n(m,null,{default:o(()=>[n(d,{width:`w-[240px]`,align:`end`},{trigger:o(()=>[n(i,{variant:`secondary`},{default:o(()=>[...s[11]||=[r(`更多操作`,-1)]]),_:1})]),default:o(()=>[n(f,null,{default:o(()=>[...s[12]||=[r(`重新计算`,-1)]]),_:1}),n(f,null,{default:o(()=>[...s[13]||=[r(`导出`,-1)]]),_:1}),n(f,{disabled:``},{default:o(()=>[...s[14]||=[r(`归档（无权限）`,-1)]]),_:1})]),_:1})]),_:1}),n(v,{code:x})]),_:1}),n(p,{title:`Dropdown`,description:`浮层容器与触发器。`},{default:o(()=>[n(g,{slug:`dropdown`,component:`Dropdown`,rows:[{name:`width`,type:`string`,default:`"w-[200px]"`,description:`浮层宽度类，直接写 Tailwind 类名。`},{name:`align`,type:`"start" | "center" | "end"`,default:`"start"`,description:`相对触发器的对齐方式。`},{name:`trigger 插槽`,type:`slot`,description:`触发器，放 Button 或 IconButton。`},{name:`默认插槽`,type:`slot`,description:`放 DropdownItem。`}]})]),_:1}),n(p,{title:`DropdownItem`,description:`一项动作。`},{default:o(()=>[n(g,{slug:`dropdown`,component:`DropdownItem`,rows:[{name:`icon`,type:`string`,description:`左侧图标名，取自 icons.json。`},{name:`danger`,type:`boolean`,default:`false`,description:`破坏性动作，文字与图标转危险色。`},{name:`disabled`,type:`boolean`,default:`false`,description:`不可点，降到 50% 不透明度。`},{name:`默认插槽`,type:`slot`,description:`动作文字。`}]})]),_:1})]),_:1},8,[`title`,`description`]))}});export{C as default};