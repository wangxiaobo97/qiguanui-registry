import{En as e,Hn as t,Ht as n,Ut as r,Yt as i,Zt as a,dn as o,p as s,u as c}from"./index-m5rK8Rz3.js";import{t as l}from"./Notification-BaKfgPBm.js";import{t as u}from"./DocSection-NBrrFZ79.js";import{_ as d,g as f,t as p,v as m}from"./InstallBlock-DoT71A8p.js";import{t as h}from"./CodeBlock-DHlt_VJT.js";var g={class:`w-full max-w-[420px]`},_={class:`flex w-full flex-col gap-3`},v={class:`w-full max-w-[420px]`},y={class:`w-full max-w-[420px]`},b=`把 src/components/notification/Notification.vue 与公共文件按路径复制进项目。`,x=`<Notification
  status="success"
  title="部署成功"
  description="v2.4.0 已在生产环境生效。"
  timestamp="3 分钟前"
  :actions="[{ label: '查看日志', variant: 'secondary' }]"
/>`,S=`<Notification status="neutral" title="有 3 条新消息" />
<Notification status="information" title="版本更新" description="今晚 22:00 起灰度。" />
<Notification status="success" title="导出完成" description="已生成 12 条记录。" />
<Notification status="error" title="上传失败" description="文件超过 20MB。" />`,C=`<Notification
  :avatar="{ initials: '李', color: 'blue' }"
  title="李雷 指派给你一个商机"
  description="中电鸿信 · 一期扩容"
  timestamp="10 分钟前"
/>`,w=`<Notification
  status="information"
  title="有新版本可用"
  description="刷新后生效，当前页面不会丢失。"
  :actions="[{ label: '稍后' }, { label: '立即刷新', variant: 'primary' }]"
  @action="onAction"
/>`,T=a({__name:`NotificationDoc`,setup(a){let T=s(`notification`);return(a,s)=>(o(),r(c,{slug:`notification`,title:t(T).title,description:t(T).description},{default:e(()=>[i(d,{code:x,"install-command":b},{default:e(()=>[n(`div`,g,[i(l,{status:`success`,title:`部署成功`,description:`v2.4.0 已在生产环境生效。`,timestamp:`3 分钟前`,actions:[{label:`查看日志`,variant:`secondary`}],reopenable:``})])]),_:1}),i(p,{slug:`notification`,deps:[]}),i(u,{title:`四种状态`,description:`中性用于普通消息，其余三种带颜色，只表达结果，不要用来表达紧急程度。`},{default:e(()=>[i(m,null,{default:e(()=>[n(`div`,_,[i(l,{status:`neutral`,title:`有 3 条新消息`,timestamp:`刚刚`,reopenable:``}),i(l,{status:`information`,title:`版本更新`,description:`今晚 22:00 起灰度，预计 30 分钟。`,reopenable:``}),i(l,{status:`success`,title:`导出完成`,description:`已生成 12 条记录。`,timestamp:`1 小时前`,reopenable:``}),i(l,{status:`error`,title:`上传失败`,description:`文件超过 20MB，请压缩后重试。`,timestamp:`昨天`,reopenable:``})])]),_:1}),i(h,{code:S})]),_:1}),i(u,{title:`带头像`,description:`消息来自某个人时，头像比状态图标更有信息量；两者同时给时头像优先。`},{default:e(()=>[i(m,null,{default:e(()=>[n(`div`,v,[i(l,{avatar:{initials:`李`,color:`blue`},title:`李雷 指派给你一个商机`,description:`中电鸿信 · 一期扩容`,timestamp:`10 分钟前`,reopenable:``})])]),_:1}),i(h,{code:C})]),_:1}),i(u,{title:`带动作`,description:`最多两个按钮：左边次要、右边主要。点完由调用方决定这条消息是留着还是删掉。`},{default:e(()=>[i(m,null,{default:e(()=>[n(`div`,y,[i(l,{status:`information`,title:`有新版本可用`,description:`刷新后生效，当前页面不会丢失。`,actions:[{label:`稍后`},{label:`立即刷新`,variant:`primary`}],reopenable:``})])]),_:1}),i(h,{code:w})]),_:1}),i(u,{title:`Notification 与 Toast`,description:`同一张卡，两种用途：Toast 是操作后立刻消失的一句反馈，Notification 是一直挂着、等你看或不看的消息。`},{default:e(()=>[i(f,{slug:`notification`,component:`Notification`,rows:[{name:`title`,type:`string`,required:!0,description:`标题，一句话说清发生了什么。`},{name:`description`,type:`string`,description:`补充说明，可为空。`},{name:`timestamp`,type:`string`,description:`右上角时间，如「3 分钟前」。`},{name:`status`,type:`"neutral" | "information" | "success" | "error"`,default:`"neutral"`,description:`决定图标与图标底色。`},{name:`avatar`,type:`object`,description:`头像配置，给了就替掉状态图标。`},{name:`actions`,type:`array`,description:`动作按钮，建议最多两个。`},{name:`icon`,type:`string`,description:`自定义状态图标名，默认按 status 取。`},{name:`dismissible`,type:`boolean`,default:`true`,description:`是否显示右上角关闭按钮。`},{name:`reopenable`,type:`boolean`,default:`false`,description:`关闭后是否留一个恢复入口，仅示例用。`},{name:`close / action 事件`,type:`event`,description:`关闭时与点击某个动作时触发。`}]})]),_:1})]),_:1},8,[`title`,`description`]))}});export{T as default};