import{Gn as e,Kt as t,Qt as n,Zt as r,c as i,en as a,kn as o,m as s,mn as c,o as l,u,x as d}from"./index-Bd3d7WG3.js";import{t as f}from"./DocSection-BeMbdA09.js";import{t as p}from"./Preview-DUI_ev8G.js";import{h as m,m as h,t as g}from"./InstallBlock-Yx1Zhyg1.js";import{t as _}from"./CodeBlock-Co1esNOy.js";var v=`<Button>主要操作</Button>                     <!-- 默认 primary -->
<Button variant="secondary">次要操作</Button>  <!-- 白底描边 -->
<Button variant="ghost">幽灵按钮</Button>      <!-- 浅蓝底 + 主色字 -->
<Button variant="danger">危险操作</Button>     <!-- 破坏性动作 -->`,y=`<Button size="medium" leading-icon="QiPlus">中</Button>   <!-- 36px，默认 -->
<Button size="small" leading-icon="QiPlus">小</Button>    <!-- 32px -->
<Button size="xs" leading-icon="QiPlus">Xs</Button>       <!-- 24px -->
<Button trailing-icon="QiArrowRight">继续</Button>
<Button icon-only leading-icon="QiMoreVert" aria-label="更多" />`,b=`<Button leading-icon="QiPlus">新建项目</Button>   <!-- 传图标名 -->
<Button trailing-icon="QiArrowRight">继续</Button>
<IconButton icon="QiPlus" label="添加" />        <!-- 纯图标必须给 label -->`,x=`<Button disabled>不可用</Button>
<Button variant="secondary" disabled>不可用</Button>
<Button variant="ghost" disabled>不可用</Button>
<Button variant="danger" disabled>不可用</Button>`,S=`<!-- 方形图标按钮：两档尺寸都保持 10px 圆角 -->
<IconButton icon="QiSearch" label="搜索" />
<IconButton icon="QiFilterFunnel" size="small" label="筛选" />

<!-- 自带 X 图形，每档笔画是真实像素，不是缩放近似 -->
<CloseButton size="md" />
<CloseButton size="sm" />`,C=a({__name:`ButtonDoc`,setup(a){let C=s(`button`);return(a,s)=>(c(),t(u,{slug:`button`,title:e(C).title,description:e(C).description},{default:o(()=>[n(m,{code:v,"install-command":e(`把下列文件按相同路径复制进项目：
src/components/button/Button.vue
src/components/button/IconButton.vue
src/components/button/CloseButton.vue
src/components/icon/QiIcon.vue
src/components/icon/icons.json
src/lib/cx.ts
src/styles/tokens.css
src/styles/utilities.css

本组件族不引入额外运行时依赖；项目需 Vue 3.5 + Tailwind v4。

最后在全局样式里引入一次变量：
@import "tailwindcss";
@import "../styles/tokens.css";`)},{default:o(()=>[n(i,null,{default:o(()=>[...s[0]||=[r(`主要操作`,-1)]]),_:1}),n(i,{variant:`secondary`},{default:o(()=>[...s[1]||=[r(`次要操作`,-1)]]),_:1}),n(i,{variant:`ghost`},{default:o(()=>[...s[2]||=[r(`幽灵按钮`,-1)]]),_:1}),n(i,{variant:`danger`},{default:o(()=>[...s[3]||=[r(`危险操作`,-1)]]),_:1})]),_:1},8,[`install-command`]),n(g,{slug:`button`,deps:[]}),n(f,{title:`变体`,description:`四种变体由 variant 控制。主要与危险使用实心填充，次要带 1px 描边，幽灵用浅蓝底配主色字。`},{default:o(()=>[n(p,null,{default:o(()=>[n(i,null,{default:o(()=>[...s[4]||=[r(`主要操作`,-1)]]),_:1}),n(i,{variant:`secondary`},{default:o(()=>[...s[5]||=[r(`次要操作`,-1)]]),_:1}),n(i,{variant:`ghost`},{default:o(()=>[...s[6]||=[r(`幽灵按钮`,-1)]]),_:1}),n(i,{variant:`danger`},{default:o(()=>[...s[7]||=[r(`危险操作`,-1)]]),_:1})]),_:1}),n(_,{code:v})]),_:1}),n(f,{title:`尺寸`,description:`三档尺寸：中号 36px（默认）、小号 32px、xs 24px。仅图标按钮在每档下都是正方形，图标分别为 20 / 18 / 14 px。`},{default:o(()=>[n(p,null,{default:o(()=>[n(i,{size:`medium`,"leading-icon":`QiPlus`},{default:o(()=>[...s[8]||=[r(`中`,-1)]]),_:1}),n(i,{size:`small`,"leading-icon":`QiPlus`},{default:o(()=>[...s[9]||=[r(`小`,-1)]]),_:1}),n(i,{size:`xs`,"leading-icon":`QiPlus`},{default:o(()=>[...s[10]||=[r(`Xs`,-1)]]),_:1}),n(i,{"trailing-icon":`QiArrowRight`},{default:o(()=>[...s[11]||=[r(`继续`,-1)]]),_:1}),n(i,{"icon-only":``,"leading-icon":`QiMoreVert`,"aria-label":`更多`})]),_:1}),n(_,{code:y})]),_:1}),n(f,{title:`图标`,description:`leading-icon / trailing-icon 收到的是图标名（icons.json 的键），不是组件引用。尺寸由组件按 size 注入，不要在外部再给宽高。`},{default:o(()=>[n(p,null,{default:o(()=>[n(i,{"leading-icon":`QiPlus`},{default:o(()=>[...s[12]||=[r(`新建项目`,-1)]]),_:1}),n(i,{"trailing-icon":`QiArrowRight`},{default:o(()=>[...s[13]||=[r(`继续`,-1)]]),_:1}),n(i,{"icon-only":``,"leading-icon":`QiPlus`,"aria-label":`添加`})]),_:1}),n(_,{code:b})]),_:1}),n(f,{title:`禁用`,description:`原生 disabled 属性会把每种变体切换到静音态。描边类按钮在禁用时保留轮廓、只让文字变浅，以便仍被读作「一个关着的按钮」，而不是一行普通文字。`},{default:o(()=>[n(p,null,{default:o(()=>[n(i,{disabled:``},{default:o(()=>[...s[14]||=[r(`不可用`,-1)]]),_:1}),n(i,{variant:`secondary`,disabled:``},{default:o(()=>[...s[15]||=[r(`不可用`,-1)]]),_:1}),n(i,{variant:`ghost`,disabled:``},{default:o(()=>[...s[16]||=[r(`不可用`,-1)]]),_:1}),n(i,{variant:`danger`,disabled:``},{default:o(()=>[...s[17]||=[r(`不可用`,-1)]]),_:1})]),_:1}),n(_,{code:x})]),_:1}),n(f,{title:`同族组件`,description:`有容器用 Button，只有图标用 IconButton，浮层右上角用 CloseButton。链接型与按钮组仍在迁移中，未随这一版落地。`},{default:o(()=>[n(p,null,{default:o(()=>[n(d,{icon:`QiSearch`,label:`搜索`}),n(d,{icon:`QiFilterFunnel`,size:`small`,label:`筛选`}),n(l,{size:`md`}),n(l,{size:`sm`}),n(l,{size:`xs`})]),_:1}),n(_,{code:S})]),_:1}),n(f,{title:`Button`,description:`继承原生 button 的全部属性与事件，以下只列本组件新增的。`},{default:o(()=>[n(h,{slug:`button`,component:`Button`,rows:[{name:`variant`,type:`"primary" | "secondary" | "ghost" | "danger"`,default:`"primary"`,description:`视觉层级。`},{name:`size`,type:`"medium" | "small" | "xs"`,default:`"medium"`,description:`36 / 32 / 24 px。`},{name:`iconOnly`,type:`boolean`,default:`false`,description:`只渲染图标并强制为正方形。必须同时提供 aria-label。`},{name:`leadingIcon`,type:`string`,description:`前置图标名（QiPlus），取自 icons.json，不是组件引用。尺寸按 size 注入。`},{name:`trailingIcon`,type:`string`,description:`后置图标名。iconOnly 为 true 时不渲染。`},{name:`type`,type:`"button" | "submit" | "reset"`,default:`"button"`,description:`默认 button。`},{name:`disabled`,type:`boolean`,default:`false`,description:`原生属性，切换到静音态。`},{name:`默认插槽`,type:`slot`,description:`按钮文字。iconOnly 为 true 时忽略。`}]})]),_:1}),n(f,{title:`族内其余组件`,description:`各自独立文件，props 差异如下。`},{default:o(()=>[n(h,{slug:`button`,rows:[{name:`IconButton.icon`,type:`string`,required:!0,description:`必填图标名；size 仅 medium（36）/ small（32），两者圆角都是 10px。`},{name:`IconButton.label`,type:`string`,required:!0,description:`无可见文字，必须有可访问名称，落到 aria-label。`},{name:`IconButton.size`,type:`"medium" | "small"`,default:`"medium"`,description:`图标 20 / 16 px。`},{name:`CloseButton.size`,type:`"2xs" | "xs" | "sm" | "md"`,default:`"xs"`,description:`自带 X 图形，每档笔画宽度是真实像素值而非缩放近似。`},{name:`CloseButton.label`,type:`string`,default:`"关闭"`,description:`落到 aria-label，默认中文「关闭」。`}]})]),_:1})]),_:1},8,[`title`,`description`]))}});export{C as default};