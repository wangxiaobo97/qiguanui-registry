import{C as e,D as t,Gn as n,Gt as r,Ht as i,Jt as a,Kt as o,Qt as s,Rn as c,Vt as l,Wt as u,Xn as d,Zn as f,Zt as p,_n as m,c as h,dn as g,en as _,gn as v,kn as y,ln as b,mn as x,n as S,qn as C,qt as w,yn as T}from"./index-BfEIfFJl.js";import{t as E}from"./Tabs-DJUL_74W.js";import{t as D}from"./Input-BT9opWSj.js";import{r as O,t as k}from"./Divider-hqv5TPtZ.js";import{t as ee}from"./Checkbox-DQNijHXp.js";import{t as A}from"./Chip-BBFD7s7D.js";import{t as j}from"./Modal-3B54pwTT.js";var M={"aria-hidden":`true`,class:`pointer-events-none absolute inset-0 z-0 overflow-hidden select-none`},N=`
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`,P=`
precision highp float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_res;
uniform vec2 u_mouse;
uniform float u_dark;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 1.92;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 aspect = vec2(u_res.x / max(u_res.y, 1.0), 1.0);
  vec2 uv = v_uv;
  vec2 p = (uv - 0.5) * aspect * 1.45;
  p += (u_mouse - 0.5) * 0.18;

  // 清晰可感的流动速度
  float t = u_time * 0.52;

  // 两层域扭曲，形成丝绸波浪结构
  vec2 q = vec2(
    fbm(p + vec2(t * 0.42, -t * 0.28)),
    fbm(p + vec2(4.2, 1.7) + vec2(-t * 0.34, t * 0.26))
  );

  vec2 r = vec2(
    fbm(p + 2.2 * q + vec2(1.7, 9.2) + vec2(t * 0.38, t * 0.22)),
    fbm(p + 2.2 * q + vec2(8.3, 2.8) + vec2(-t * 0.30, -t * 0.34))
  );

  float f = fbm(p + 1.8 * r);

  // 叠加流动丝带波纹（让动态方向与波峰非常直观）
  float wave1 = sin(p.x * 2.6 + p.y * 1.8 + f * 4.5 - t * 1.35) * 0.5 + 0.5;
  float wave2 = sin(p.x * 1.9 - p.y * 2.4 + q.x * 4.0 + t * 1.05) * 0.5 + 0.5;
  float ribbon = smoothstep(0.32, 0.88, wave1 * 0.62 + wave2 * 0.38);

  // 浅色色板：干净白蓝基底 + 鲜明品牌蓝/青/靛丝绸波浪
  vec3 l_base  = vec3(0.955, 0.976, 1.000);
  vec3 l_blue  = vec3(0.376, 0.647, 0.980); // #60A5FA
  vec3 l_cyan  = vec3(0.220, 0.741, 0.973); // #38BDF8
  vec3 l_indig = vec3(0.506, 0.549, 0.973); // #818CF8
  vec3 l_crest = vec3(0.992, 0.996, 1.000);

  vec3 lightCol = mix(l_base, l_blue, smoothstep(0.22, 0.78, f) * 0.46);
  lightCol = mix(lightCol, l_cyan, smoothstep(0.30, 0.85, wave1) * 0.34);
  lightCol = mix(lightCol, l_indig, smoothstep(0.35, 0.88, wave2) * 0.28);
  lightCol = mix(lightCol, l_crest, pow(ribbon, 2.4) * 0.45);

  // 仅在标题文字小区域保留轻微可读性柔光，不冲淡周围动效
  float titleHalo = smoothstep(0.46, 0.0, length((uv - vec2(0.5, 0.68)) * vec2(1.0, 2.2)));
  lightCol = mix(lightCol, vec3(0.985, 0.992, 1.0), titleHalo * 0.28);

  // 暗色色板：深海夜蓝 + 流动电光蓝/青/紫光带
  vec3 d_base  = vec3(0.043, 0.067, 0.125);
  vec3 d_blue  = vec3(0.145, 0.388, 0.922); // #2563EB
  vec3 d_cyan  = vec3(0.024, 0.714, 0.831); // #06B6D4
  vec3 d_indig = vec3(0.388, 0.400, 0.945); // #6366F1

  vec3 darkCol = mix(d_base, d_blue, smoothstep(0.20, 0.78, f) * 0.58);
  darkCol = mix(darkCol, d_cyan, smoothstep(0.32, 0.86, wave1) * 0.38);
  darkCol = mix(darkCol, d_indig, smoothstep(0.35, 0.88, wave2) * 0.36);
  darkCol += vec3(0.12, 0.22, 0.38) * pow(ribbon, 2.6) * 0.45;

  vec3 col = mix(lightCol, darkCol, u_dark);

  // 底部轻微向卡片底色衔接
  float bottomFade = smoothstep(0.0, 0.16, uv.y);
  vec3 edgeCol = mix(vec3(0.937, 0.965, 1.0), vec3(0.055, 0.082, 0.145), u_dark);
  col = mix(edgeCol, col, 0.65 + 0.35 * bottomFade);

  gl_FragColor = vec4(col, 1.0);
}
`,F=_({__name:`AuthShader`,setup(e){let t=c(null),n=c(!1),i=0,o=null;return g(()=>{let e=t.value;if(!e||window.matchMedia(`(prefers-reduced-motion: reduce)`).matches)return;let r=e.getContext(`webgl`,{alpha:!1,antialias:!1,powerPreference:`low-power`});if(!r)return;let a=(e,t)=>{let n=r.createShader(e);return n?(r.shaderSource(n,t),r.compileShader(n),r.getShaderParameter(n,r.COMPILE_STATUS)?n:(r.deleteShader(n),null)):null},s=a(r.VERTEX_SHADER,N),c=a(r.FRAGMENT_SHADER,P);if(!s||!c)return;let l=r.createProgram();if(!l)return;if(r.attachShader(l,s),r.attachShader(l,c),r.linkProgram(l),!r.getProgramParameter(l,r.LINK_STATUS)){r.deleteProgram(l);return}let u=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,u),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),r.STATIC_DRAW);let d=r.getAttribLocation(l,`a_pos`);r.enableVertexAttribArray(d),r.vertexAttribPointer(d,2,r.FLOAT,!1,0,0);let f=r.getUniformLocation(l,`u_time`),p=r.getUniformLocation(l,`u_res`),m=r.getUniformLocation(l,`u_mouse`),h=r.getUniformLocation(l,`u_dark`),g=+!!document.documentElement.classList.contains(`dark`),_=g,v=.5,y=.5,b=.5,x=.5,S=!0,C=()=>{let t=e.getBoundingClientRect(),n=Math.min(window.devicePixelRatio||1,1.5),i=Math.max(1,Math.round(t.width*n)),a=Math.max(1,Math.round(t.height*n));(e.width!==i||e.height!==a)&&(e.width=i,e.height=a,r.viewport(0,0,i,a))},w=new ResizeObserver(C);w.observe(e),C();let T=new MutationObserver(()=>{g=+!!document.documentElement.classList.contains(`dark`)});T.observe(document.documentElement,{attributes:!0,attributeFilter:[`class`]});let E=new IntersectionObserver(e=>{S=e[0]?.isIntersecting??!0},{threshold:0});E.observe(e);let D=t=>{let n=e.getBoundingClientRect();n.width&&n.height&&(v=Math.min(1,Math.max(0,(t.clientX-n.left)/n.width)),y=Math.min(1,Math.max(0,1-(t.clientY-n.top)/n.height)))};window.addEventListener(`pointermove`,D,{passive:!0});let O=performance.now();r.useProgram(l);let k=t=>{i=requestAnimationFrame(k),S&&(_+=(g-_)*.08,b+=(v-b)*.06,x+=(y-x)*.06,r.uniform1f(f,(t-O)*.001),r.uniform2f(p,e.width,e.height),r.uniform2f(m,b,x),r.uniform1f(h,_),r.drawArrays(r.TRIANGLES,0,6),n.value||=!0)};i=requestAnimationFrame(k),o=()=>{cancelAnimationFrame(i),w.disconnect(),T.disconnect(),E.disconnect(),window.removeEventListener(`pointermove`,D),r.deleteBuffer(u),r.deleteProgram(l),r.deleteShader(s),r.deleteShader(c)}}),b(()=>{o?.(),o=null}),(e,i)=>(x(),a(`div`,M,[i[0]||=r(`div`,{class:`qg-shader-poster absolute inset-0`},null,-1),r(`canvas`,{ref_key:`canvasRef`,ref:t,"aria-hidden":`true`,class:C([`absolute inset-0 size-full transition-opacity duration-500`,n.value?`opacity-100`:`opacity-0`])},null,2)]))}}),I=f({default:()=>L}),L=S(F,[[`__scopeId`,`data-v-3db5cca7`]]),te={"data-slot":`auth-page`,class:`grid min-h-screen grid-cols-1 bg-background-primary-default lg:grid-cols-[minmax(0,1.08fr)_minmax(440px,0.92fr)]`},ne={class:`hidden p-4 lg:flex`},re={class:`relative isolate flex w-full flex-col justify-between overflow-hidden rounded-3xl border border-border-button-default bg-accent-50 p-10 dark:bg-accent-950/60`},ie={class:`relative z-10 flex items-center justify-between gap-3`},ae={class:`flex size-9 items-center justify-center rounded-xl bg-accent-600 text-body-semibold text-white shadow-xs`},oe={class:`flex flex-col`},se={class:`text-body-semibold text-text-primary`},ce={key:0,class:`text-caption-2-regular text-text-secondary`},le={class:`relative z-10 my-auto flex max-w-lg flex-col gap-6 py-8`},ue={class:`flex flex-col gap-3`},de={class:`text-title-1-semibold leading-tight text-text-primary`},R={key:0},z={key:0,class:`text-body-regular text-text-secondary`},B={key:0,class:`flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default/85 p-5 shadow-xs backdrop-blur-md`},V={class:`flex items-center justify-between`},H={class:`text-body-2-medium text-text-primary`},fe={class:`grid grid-cols-3 gap-3`},pe={class:`text-caption-1-regular text-text-tertiary`},me={class:`text-headline-semibold tabular-nums text-text-primary`},he={key:1,class:`relative z-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-caption-1-regular text-text-secondary`},ge={class:`flex flex-col justify-between px-6 py-6 sm:px-10`},_e={class:`flex items-center justify-between gap-3`},ve={class:`flex size-8 items-center justify-center rounded-lg bg-accent-600 text-body-2-semibold text-white`},ye={class:`text-body-semibold text-text-primary`},be={class:`flex items-center gap-2`},xe={class:`mx-auto flex w-full max-w-[384px] flex-col gap-6 py-8`},Se={class:`flex flex-col gap-1.5`},Ce={class:`text-title-1-semibold text-text-primary`},we={key:0,class:`text-body-2-regular text-text-secondary`},Te={class:`relative`},Ee=[`aria-label`],De={class:`flex items-center justify-between gap-2`},Oe={class:`flex items-end gap-2`},ke={class:`min-w-0 flex-1`},Ae={class:`flex flex-col gap-1.5`},je={class:`grid grid-cols-2 gap-2.5`},Me={key:1,class:`text-center text-caption-1-regular text-text-tertiary`},Ne={class:`flex flex-wrap items-center justify-between gap-2 text-caption-1-regular text-text-tertiary`},Pe={class:`flex items-center gap-4`},U=_({__name:`AuthPage`,props:{brand:{default:()=>({mark:`Q`,name:`Qiguan UI`,sub:`企业级运营控制台`,badge:`企业版`})},headline:{default:`让商机、合同与财务对账，
在同一个工作台顺畅流转`},description:{default:`覆盖客户台账、漏斗看板、合同审批与应收核销全链路，一套语义化设计规范开箱即用。`},highlightsTitle:{default:`实时运营概览`},highlightsStatus:{default:`系统运行正常`},highlights:{default:()=>[]},trustItems:{default:()=>[{icon:`QiLock`,label:`ISO 27001 / 等保三级`},{icon:`QiCircleCheck`,label:`支持 SAML / OIDC 单点登录`},{icon:`QiArchive`,label:`支持私有化部署`}]},title:{default:`欢迎登录`},subtitle:{default:`输入企业账号或手机号进入运营控制台`},modes:{default:()=>[`password`,`sms`,`sso`]},providers:{default:()=>[{id:`wecom`,label:`企业微信`,icon:`QiCircleUser`},{id:`feishu`,label:`飞书登录`,icon:`QiMail`}]},loading:{type:Boolean,default:!1},showShader:{type:Boolean,default:!0},showForgotPassword:{type:Boolean,default:!0},showRegister:{type:Boolean,default:!0},defaultAccount:{default:``},defaultPassword:{default:``},defaultPhone:{default:``},defaultTenant:{default:``},copyright:{default:`© 2026 Qiguan UI`}},emits:[`submit`,`send-code`,`provider-login`,`forgot-password`,`register`],setup(f,{emit:g}){let _=f,S=g,M={password:`账号密码`,sms:`验证码登录`,sso:`企业 SSO`},N=u(()=>_.modes.map(e=>({value:e,label:M[e]}))),P=c(_.modes[0]??`password`),F=c(_.defaultAccount),I=c(_.defaultPassword),U=c(!1),W=c(!0),G=c(_.defaultPhone),K=c(``),q=c(0),J=null,Y=c(_.defaultTenant),X=c(!1),Z=c(_.defaultAccount),Q=u(()=>_.headline.split(`
`));function Fe(){q.value>0||(S(`send-code`,G.value),q.value=60,J=window.setInterval(()=>{--q.value,q.value<=0&&J!==null&&(window.clearInterval(J),J=null)},1e3))}b(()=>{J!==null&&window.clearInterval(J)});function $(){let e=P.value;e===`password`?S(`submit`,{mode:e,account:F.value,password:I.value,remember:W.value}):e===`sms`?S(`submit`,{mode:e,phone:G.value,otp:K.value}):S(`submit`,{mode:e,tenant:Y.value})}function Ie(){S(`forgot-password`,Z.value),X.value=!1}return(c,u)=>(x(),a(`div`,te,[r(`aside`,ne,[r(`div`,re,[f.showShader?(x(),o(L,{key:0})):w(``,!0),r(`div`,ie,[(x(),o(T(f.brand.href?`a`:`div`),{href:f.brand.href,class:`flex items-center gap-2.5`},{default:y(()=>[r(`span`,ae,d(f.brand.mark??f.brand.name.slice(0,1)),1),r(`div`,oe,[r(`span`,se,d(f.brand.name),1),f.brand.sub?(x(),a(`span`,ce,d(f.brand.sub),1)):w(``,!0)])]),_:1},8,[`href`])),f.brand.badge?(x(),o(A,{key:0,size:`sm`,color:`blue`},{default:y(()=>[p(d(f.brand.badge),1)]),_:1})):w(``,!0)]),r(`div`,le,[r(`div`,ue,[r(`h2`,de,[(x(!0),a(i,null,v(Q.value,(e,t)=>(x(),a(i,{key:t},[p(d(e),1),t<Q.value.length-1?(x(),a(`br`,R)):w(``,!0)],64))),128))]),f.description?(x(),a(`p`,z,d(f.description),1)):w(``,!0)]),m(c.$slots,`brand-extra`,{},()=>[f.highlights.length>0?(x(),a(`div`,B,[r(`div`,V,[r(`span`,H,d(f.highlightsTitle),1),f.highlightsStatus?(x(),o(A,{key:0,size:`xs`,color:`lime`},{default:y(()=>[p(d(f.highlightsStatus),1)]),_:1})):w(``,!0)]),r(`div`,fe,[(x(!0),a(i,null,v(f.highlights,e=>(x(),a(`div`,{key:e.label,class:`flex flex-col gap-1 rounded-xl border border-separator-border bg-background-primary-default/90 p-3`},[r(`span`,pe,d(e.label),1),r(`span`,me,d(e.value),1),e.hint?(x(),a(`span`,{key:0,class:C(n(t)(`text-caption-2-medium`,e.tone===`lime`?`text-status-lime-text`:e.tone===`accent`?`text-accent-600 dark:text-accent-400`:`text-text-secondary`))},d(e.hint),3)):w(``,!0)]))),128))])])):w(``,!0)])]),f.trustItems.length>0?(x(),a(`div`,he,[(x(!0),a(i,null,v(f.trustItems,t=>(x(),a(`span`,{key:t.label,class:`inline-flex items-center gap-1.5`},[s(e,{name:t.icon,cls:`size-3.5 text-accent-600 dark:text-accent-400`},null,8,[`name`]),p(` `+d(t.label),1)]))),128))])):w(``,!0)])]),r(`main`,ge,[r(`header`,_e,[(x(),o(T(f.brand.href?`a`:`div`),{href:f.brand.href,class:`flex items-center gap-2 lg:invisible`},{default:y(()=>[r(`span`,ve,d(f.brand.mark??f.brand.name.slice(0,1)),1),r(`span`,ye,d(f.brand.name),1)]),_:1},8,[`href`])),r(`div`,be,[m(c.$slots,`header-actions`)])]),r(`section`,xe,[r(`div`,Se,[r(`h1`,Ce,d(f.title),1),f.subtitle?(x(),a(`p`,we,d(f.subtitle),1)):w(``,!0)]),s(E,{modelValue:P.value,"onUpdate:modelValue":u[8]||=e=>P.value=e,tabs:N.value},{password:y(()=>[r(`form`,{class:`flex flex-col gap-4 pt-1`,onSubmit:l($,[`prevent`])},[s(D,{modelValue:F.value,"onUpdate:modelValue":u[0]||=e=>F.value=e,label:`企业邮箱 / 账号`,"leading-icon":`QiMail`,placeholder:`name@company.com`,autocomplete:`username`},null,8,[`modelValue`]),r(`div`,Te,[s(D,{modelValue:I.value,"onUpdate:modelValue":u[1]||=e=>I.value=e,label:`登录密码`,type:U.value?`text`:`password`,"leading-icon":`QiLock`,placeholder:`请输入登录密码`,autocomplete:`current-password`},null,8,[`modelValue`,`type`]),r(`button`,{type:`button`,"aria-label":U.value?`隐藏密码`:`显示密码`,class:`absolute right-2.5 top-[30px] flex size-7 cursor-pointer items-center justify-center rounded-md text-foreground-icon-tertiary transition-colors hover:text-text-primary`,onClick:u[2]||=e=>U.value=!U.value},[s(e,{name:U.value?`QiEyeOff`:`QiEye`,cls:`size-4`},null,8,[`name`])],8,Ee)]),r(`div`,De,[s(ee,{modelValue:W.value,"onUpdate:modelValue":u[3]||=e=>W.value=e},{default:y(()=>[...u[13]||=[p(`7 天内免登录`,-1)]]),_:1},8,[`modelValue`]),f.showForgotPassword?(x(),a(`button`,{key:0,type:`button`,class:`cursor-pointer text-body-2-medium text-accent-600 hover:underline dark:text-accent-400`,onClick:u[4]||=e=>X.value=!0},` 忘记密码？ `)):w(``,!0)]),s(h,{type:`submit`,class:`mt-1 w-full`,disabled:f.loading},{default:y(()=>[p(d(f.loading?`正在验证身份…`:`登录控制台`),1)]),_:1},8,[`disabled`])],32)]),sms:y(()=>[r(`form`,{class:`flex flex-col gap-4 pt-1`,onSubmit:l($,[`prevent`])},[r(`div`,Oe,[r(`div`,ke,[s(D,{modelValue:G.value,"onUpdate:modelValue":u[5]||=e=>G.value=e,label:`企业绑定手机号`,"leading-icon":`QiUser`,placeholder:`请输入 11 位手机号`},null,8,[`modelValue`])]),s(h,{variant:`secondary`,class:`shrink-0`,disabled:q.value>0,onClick:Fe},{default:y(()=>[p(d(q.value>0?`${q.value}s 后重发`:`获取验证码`),1)]),_:1},8,[`disabled`])]),r(`div`,Ae,[u[14]||=r(`span`,{class:`text-body-medium text-text-primary`},`6 位短信验证码`,-1),s(O,{modelValue:K.value,"onUpdate:modelValue":u[6]||=e=>K.value=e,length:6,"group-every":3,"aria-label":`短信验证码`,onComplete:$},null,8,[`modelValue`]),u[15]||=r(`span`,{class:`pt-1 text-caption-1-regular text-text-tertiary`},` 输入完整 6 位验证码后将自动提交校验 `,-1)]),s(h,{type:`submit`,class:`mt-1 w-full`,disabled:f.loading},{default:y(()=>[p(d(f.loading?`正在校验…`:`验证并登录`),1)]),_:1},8,[`disabled`])],32)]),sso:y(()=>[r(`form`,{class:`flex flex-col gap-4 pt-1`,onSubmit:l($,[`prevent`])},[s(D,{modelValue:Y.value,"onUpdate:modelValue":u[7]||=e=>Y.value=e,label:`企业租户编码`,"leading-icon":`QiArchive`,placeholder:`例如：qiguan-east`,hint:`将跳转至您所在企业的统一身份认证中心（IdP）完成登录`},null,8,[`modelValue`]),s(h,{type:`submit`,class:`mt-1 w-full`,"trailing-icon":`QiArrowRight`,disabled:f.loading},{default:y(()=>[p(d(f.loading?`正在跳转 IdP…`:`前往企业单点登录`),1)]),_:1},8,[`disabled`])],32)]),_:1},8,[`modelValue`,`tabs`]),f.providers.length>0?(x(),a(i,{key:0},[s(k,null,{default:y(()=>[...u[16]||=[p(`或使用企业协作账号`,-1)]]),_:1}),r(`div`,je,[(x(!0),a(i,null,v(f.providers,e=>(x(),o(h,{key:e.id,variant:`secondary`,"leading-icon":e.icon,onClick:t=>S(`provider-login`,e.id)},{default:y(()=>[p(d(e.label),1)]),_:2},1032,[`leading-icon`,`onClick`]))),128))])],64)):w(``,!0),f.showRegister?(x(),a(`p`,Me,[u[17]||=p(` 还没有企业空间？ `,-1),r(`button`,{type:`button`,class:`cursor-pointer font-medium text-accent-600 hover:underline dark:text-accent-400`,onClick:u[9]||=e=>S(`register`)},` 申请开通试用 `)])):w(``,!0)]),r(`footer`,Ne,[r(`span`,null,d(f.copyright),1),r(`div`,Pe,[m(c.$slots,`footer-links`)])])]),s(j,{open:X.value,"onUpdate:open":u[12]||=e=>X.value=e,title:`重置登录密码`,description:`输入绑定的企业邮箱，我们将发送一封 15 分钟内有效的密码重置链接。`,size:`sm`},{footer:y(()=>[s(h,{variant:`secondary`,onClick:u[11]||=e=>X.value=!1},{default:y(()=>[...u[18]||=[p(`取消`,-1)]]),_:1}),s(h,{variant:`primary`,onClick:Ie},{default:y(()=>[...u[19]||=[p(`发送重置链接`,-1)]]),_:1})]),default:y(()=>[s(D,{modelValue:Z.value,"onUpdate:modelValue":u[10]||=e=>Z.value=e,label:`企业邮箱`,"leading-icon":`QiMail`,placeholder:`name@company.com`},null,8,[`modelValue`])]),_:1},8,[`open`])]))}}),W=f({default:()=>G}),G=U;export{W as n,I as r,G as t};