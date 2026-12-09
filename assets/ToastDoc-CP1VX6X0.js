import{Gn as e,Gt as t,Kt as n,Qt as r,Zt as i,a,c as o,en as s,kn as c,m as l,mn as u,u as d}from"./index-C4xZz9ow.js";import{t as f}from"./DocSection--OFhebHk.js";import{t as p}from"./Preview-BxjPkd9T.js";import{h as m,m as h,t as g}from"./InstallBlock-CAU-6gRX.js";import{t as _}from"./CodeBlock--KFkbjuc.js";var v={class:`flex flex-wrap items-center gap-2`},y={class:`flex flex-wrap items-center gap-2`},b=`把 src/components/toast/ 整个目录与公共文件按路径复制进项目，并在应用根部挂一次 Toaster。`,x=`<!-- 应用根部挂一次 -->
<Toaster position="bottom-end" />

<!-- 任何地方都能调用 -->
toast.success("已保存");
toast.error("上传失败", { description: "文件超过 20MB，请压缩后重试。" });
toast.info("已复制到剪贴板");`,S=`// 默认 5 秒后自动关
toast("已提交审核");

// 不自动关：等任务结果回来再更新同一条
const id = toast("正在导出报表…", { duration: Infinity });
toast.update(id, { title: "导出完成", status: "success", duration: 4000 });

// 主动关掉一条（不传 id 就全关）
toast.dismiss(id);`,C=`toast("有新版本可用", {
  actions: [
    { label: "稍后" },
    { label: "立即刷新", variant: "primary" },
  ],
});

// 悬浮读的时候不该被抢走，所以鼠标或焦点进入整摞时全部倒计时暂停
toast.error("同步失败", { description: "下次重试在 30 秒后。", dismissible: false });`,w=s({__name:`ToastDoc`,setup(s){let w=l(`toast`);function T(){let e=a(`正在导出报表…`,{duration:1/0,description:`完成后会在这里提示。`});window.setTimeout(()=>{a.update(e,{title:`导出完成`,status:`success`,description:`已生成 12 条记录。`,duration:4e3})},1600)}return(s,l)=>(u(),n(d,{slug:`toast`,title:e(w).title,description:e(w).description},{default:c(()=>[r(m,{code:x,"install-command":b},{default:c(()=>[t(`div`,v,[r(o,{size:`small`,variant:`secondary`,onClick:l[0]||=t=>e(a).success(`已保存`)},{default:c(()=>[...l[7]||=[i(`成功`,-1)]]),_:1}),r(o,{size:`small`,variant:`secondary`,onClick:l[1]||=t=>e(a).error(`上传失败`,{description:`文件超过 20MB，请压缩后重试。`})},{default:c(()=>[...l[8]||=[i(` 错误 `,-1)]]),_:1}),r(o,{size:`small`,variant:`secondary`,onClick:l[2]||=t=>e(a).info(`已复制到剪贴板`)},{default:c(()=>[...l[9]||=[i(`信息`,-1)]]),_:1})])]),_:1}),r(g,{slug:`toast`,deps:[]}),r(f,{title:`三种状态`,description:`状态只改变左侧的图标与圆底颜色，卡片本身不变 —— 这是刻意的：一条提示长什么样，不应该取决于是不是坏消息。`},{default:c(()=>[r(p,null,{default:c(()=>[t(`div`,y,[r(o,{size:`small`,variant:`secondary`,onClick:l[3]||=t=>e(a).success(`已保存`)},{default:c(()=>[...l[10]||=[i(`成功`,-1)]]),_:1}),r(o,{size:`small`,variant:`secondary`,onClick:l[4]||=t=>e(a).error(`上传失败`,{description:`文件超过 20MB，请压缩后重试。`})},{default:c(()=>[...l[11]||=[i(` 错误 `,-1)]]),_:1}),r(o,{size:`small`,variant:`secondary`,onClick:l[5]||=t=>e(a).info(`已复制到剪贴板`)},{default:c(()=>[...l[12]||=[i(`信息`,-1)]]),_:1})])]),_:1}),r(_,{code:S})]),_:1}),r(f,{title:`更新同一条`,description:`duration 传 Infinity 就一直在；拿到返回的 id 后可以原地改成结果。适合「先占位、后台跑完再落定」的流程 —— 用户看到的是同一条提示变了内容，而不是消失又冒出一条新的。`},{default:c(()=>[r(p,null,{default:c(()=>[r(o,{size:`small`,variant:`secondary`,onClick:T},{default:c(()=>[...l[13]||=[i(` 导出报表 `,-1)]]),_:1})]),_:1}),r(_,{code:S})]),_:1}),r(f,{title:`带操作与暂停`,description:`点任一动作都会关掉这条。鼠标或键盘焦点进入这一摞时，全部倒计时暂停 —— 正在读、或正伸手点按钮的人，不该被抢走提示。`},{default:c(()=>[r(p,null,{default:c(()=>[r(o,{size:`small`,variant:`secondary`,onClick:l[6]||=t=>e(a)(`有新版本可用`,{actions:[{label:`稍后`},{label:`立即刷新`,variant:`primary`}]})},{default:c(()=>[...l[14]||=[i(` 带两个动作 `,-1)]]),_:1})]),_:1}),r(_,{code:C})]),_:1}),r(f,{title:`Toaster`,description:`一个应用只需要一个，多挂的会自动让位。`},{default:c(()=>[r(h,{slug:`toast`,component:`Toaster`,rows:[{name:`position`,type:`Position`,default:`"bottom-end"`,description:`四个角、两条边中点，或 start/end 的书写方向版。`},{name:`limit`,type:`number`,default:`3`,description:`同时最多显示几条，超出的最旧那条让位。`},{name:`duration`,type:`number`,default:`5000`,description:`默认倒计时毫秒数。`},{name:`label`,type:`string`,default:`"通知"`,description:`区域的无障碍名。`}]})]),_:1}),r(f,{title:`toast()`,description:`函数式调用，返回 id 供 update / dismiss 使用。`},{default:c(()=>[r(h,{rows:[{name:`title`,type:`string`,description:`一句话结论。`},{name:`description`,type:`string`,description:`第二行补充。`},{name:`status`,type:`"neutral" | "information" | "success" | "error"`,default:`"neutral"`,description:`决定图标与圆底色。`},{name:`duration`,type:`number`,default:`5000`,description:`毫秒；Infinity 表示不自动关。`},{name:`actions`,type:`ToastAction[]`,description:`下方小按钮，点任一个都会关掉这条。`},{name:`dismissible`,type:`boolean`,default:`true`,description:`是否显示右上角关闭按钮。`},{name:`onDismiss`,type:`() => void`,description:`离场动画播完后调用。`}]})]),_:1})]),_:1},8,[`title`,`description`]))}});export{w as default};