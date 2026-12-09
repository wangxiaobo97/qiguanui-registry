import{C as e,D as t,Gn as n,Gt as r,Ht as i,Jt as a,Kt as o,Qt as s,Rn as c,Vt as l,Wt as u,Xn as d,Zn as f,Zt as p,_n as m,c as h,dn as g,en as _,gn as v,kn as y,ln as b,mn as x,n as S,qn as C,qt as w,yn as T}from"./index-OyN8xZy8.js";import{t as E}from"./Tabs-DClO1x-d.js";import{t as D}from"./Input-CdzbBcRk.js";import{r as O,t as k}from"./Divider-D_02FCi4.js";import{t as A}from"./Checkbox-D9JZkmut.js";import{t as j}from"./Chip-D7QnaGZk.js";import{t as ee}from"./Modal-DZjGIxrM.js";var te={"aria-hidden":`true`,class:`pointer-events-none absolute inset-0 z-0 overflow-hidden select-none`},ne=`
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`,M=`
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
`,N=_({__name:`AuthShader`,props:{cursorBloom:{type:Boolean,default:!0}},setup(e){let t=e,n=c(null),i=c(null),o=c(!1),s=0,l=null;return g(()=>{let e=n.value;if(!e||window.matchMedia(`(prefers-reduced-motion: reduce)`).matches)return;let r=()=>document.documentElement.classList.contains(`dark`),a=[[`rgba(255,255,255,0.88)`,`rgba(96,165,250,0.46)`,`rgba(56,189,248,0.12)`],[`rgba(255,255,255,0.86)`,`rgba(129,140,248,0.44)`,`rgba(167,139,250,0.10)`],[`rgba(255,255,255,0.90)`,`rgba(56,189,248,0.42)`,`rgba(147,197,253,0.10)`],[`rgba(255,255,255,0.84)`,`rgba(165,180,252,0.48)`,`rgba(196,181,253,0.12)`]],c=[[`rgba(224,242,254,0.85)`,`rgba(56,189,248,0.48)`,`rgba(37,99,235,0.08)`],[`rgba(238,242,255,0.82)`,`rgba(129,140,248,0.46)`,`rgba(99,102,241,0.08)`],[`rgba(224,231,255,0.86)`,`rgba(167,139,250,0.44)`,`rgba(79,70,229,0.08)`],[`rgba(240,249,255,0.84)`,`rgba(96,165,250,0.46)`,`rgba(14,165,233,0.08)`]],u=i.value,d=u?.getContext(`2d`)??null,f=[],p=0,m=-999,h=-999,g=-999,_=-999,v=()=>{if(!u||!d)return;let e=Math.min(window.devicePixelRatio||1,2),t=u.getBoundingClientRect();u.width=Math.max(1,Math.floor(t.width*e)),u.height=Math.max(1,Math.floor(t.height*e)),d.setTransform(e,0,0,e,0,0)},y=(e,t,n)=>{let i=Math.min(1,(n-t.born)/t.life);if(i>=1)return!1;let o,s;if(i<.3){let e=i/.3;o=.14+.86*(1+2.45*(e-1)**3+1.45*(e-1)**2),s=Math.min(1,e*1.35)}else{let e=(i-.3)/.7;o=1+e*.22,s=(1-e)**1.55}let l=i*1.15,u=t.x+t.vx*l,d=t.y+t.vy*l-i*6,f=t.radius*o,p=t.rotation+t.spin*i,m=(r()?c:a)[t.paletteIdx];e.save(),e.translate(u,d),e.rotate(p),e.globalAlpha=s*(r()?.88:.82);let h=Math.PI*2/t.petals;for(let n=0;n<t.petals;n++){e.save(),e.rotate(n*h);let t=e.createLinearGradient(0,0,0,-f);t.addColorStop(0,m[0]),t.addColorStop(.58,m[1]),t.addColorStop(1,m[2]),e.beginPath(),e.moveTo(0,-f*.06),e.quadraticCurveTo(f*.44,-f*.46,0,-f),e.quadraticCurveTo(-f*.44,-f*.46,0,-f*.06),e.closePath(),e.fillStyle=t,e.fill(),e.restore()}let g=e.createRadialGradient(0,0,0,0,0,f*.28);return g.addColorStop(0,`rgba(255,255,255,0.95)`),g.addColorStop(.6,m[1]),g.addColorStop(1,`rgba(255,255,255,0)`),e.beginPath(),e.arc(0,0,f*.28,0,Math.PI*2),e.fillStyle=g,e.fill(),e.restore(),!0},b=e=>{if(!u||!d){p=0;return}let t=u.getBoundingClientRect();d.clearRect(0,0,t.width,t.height);for(let t=f.length-1;t>=0;t--)y(d,f[t],e)||f.splice(t,1);p=f.length>0?requestAnimationFrame(b):0},x=(e,n,r,i)=>{t.cursorBloom&&d&&(f.length>=28&&f.shift(),f.push({x:e,y:n,vx:Math.max(-24,Math.min(24,r*.45)),vy:Math.max(-24,Math.min(24,i*.45)),born:performance.now(),life:1150+Math.random()*420,radius:17+Math.random()*15,petals:Math.random()>.45?5:6,rotation:Math.random()*Math.PI*2,spin:(Math.random()>.5?1:-1)*(.28+Math.random()*.35),paletteIdx:Math.floor(Math.random()*a.length)}),p||=requestAnimationFrame(b))};v();let S=e=>{if(!t.cursorBloom||!u)return;let n=u.getBoundingClientRect();if(e.clientX<n.left||e.clientX>n.right||e.clientY<n.top||e.clientY>n.bottom){m=-999,h=-999;return}let r=e.clientX-n.left,i=e.clientY-n.top;if(Math.hypot(r-m,i-h)>=28||m<0){let e=g>=0?r-g:0,t=_>=0?i-_:0;x(r,i,e,t),m=r,h=i}g=r,_=i};window.addEventListener(`pointermove`,S,{passive:!0});let C=new ResizeObserver(v);u&&C.observe(u);let w=e.getContext(`webgl`,{alpha:!1,antialias:!1,powerPreference:`low-power`});if(!w){l=()=>{cancelAnimationFrame(p),C.disconnect(),window.removeEventListener(`pointermove`,S)};return}let T=(e,t)=>{let n=w.createShader(e);return n?(w.shaderSource(n,t),w.compileShader(n),w.getShaderParameter(n,w.COMPILE_STATUS)?n:(w.deleteShader(n),null)):null},E=T(w.VERTEX_SHADER,ne),D=T(w.FRAGMENT_SHADER,M);if(!E||!D)return;let O=w.createProgram();if(!O)return;if(w.attachShader(O,E),w.attachShader(O,D),w.linkProgram(O),!w.getProgramParameter(O,w.LINK_STATUS)){w.deleteProgram(O);return}let k=w.createBuffer();w.bindBuffer(w.ARRAY_BUFFER,k),w.bufferData(w.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),w.STATIC_DRAW);let A=w.getAttribLocation(O,`a_pos`);w.enableVertexAttribArray(A),w.vertexAttribPointer(A,2,w.FLOAT,!1,0,0);let j=w.getUniformLocation(O,`u_time`),ee=w.getUniformLocation(O,`u_res`),te=w.getUniformLocation(O,`u_mouse`),N=w.getUniformLocation(O,`u_dark`),P=+!!document.documentElement.classList.contains(`dark`),F=P,I=.5,L=.5,R=.5,z=.5,re=!0,B=()=>{let t=e.getBoundingClientRect(),n=Math.min(window.devicePixelRatio||1,1.5),r=Math.max(1,Math.round(t.width*n)),i=Math.max(1,Math.round(t.height*n));(e.width!==r||e.height!==i)&&(e.width=r,e.height=i,w.viewport(0,0,r,i))},V=new ResizeObserver(B);V.observe(e),B();let H=new MutationObserver(()=>{P=+!!document.documentElement.classList.contains(`dark`)});H.observe(document.documentElement,{attributes:!0,attributeFilter:[`class`]});let U=new IntersectionObserver(e=>{re=e[0]?.isIntersecting??!0},{threshold:0});U.observe(e);let W=t=>{let n=e.getBoundingClientRect();n.width&&n.height&&(I=Math.min(1,Math.max(0,(t.clientX-n.left)/n.width)),L=Math.min(1,Math.max(0,1-(t.clientY-n.top)/n.height)))};window.addEventListener(`pointermove`,W,{passive:!0});let ie=performance.now();w.useProgram(O);let G=t=>{s=requestAnimationFrame(G),re&&(F+=(P-F)*.08,R+=(I-R)*.06,z+=(L-z)*.06,w.uniform1f(j,(t-ie)*.001),w.uniform2f(ee,e.width,e.height),w.uniform2f(te,R,z),w.uniform1f(N,F),w.drawArrays(w.TRIANGLES,0,6),o.value||=!0)};s=requestAnimationFrame(G),l=()=>{cancelAnimationFrame(s),cancelAnimationFrame(p),V.disconnect(),C.disconnect(),H.disconnect(),U.disconnect(),window.removeEventListener(`pointermove`,W),window.removeEventListener(`pointermove`,S),w.deleteBuffer(k),w.deleteProgram(O),w.deleteShader(E),w.deleteShader(D)}}),b(()=>{l?.(),l=null}),(t,s)=>(x(),a(`div`,te,[s[0]||=r(`div`,{class:`qg-shader-poster absolute inset-0`},null,-1),r(`canvas`,{ref_key:`canvasRef`,ref:n,"aria-hidden":`true`,class:C([`absolute inset-0 size-full transition-opacity duration-500`,o.value?`opacity-100`:`opacity-0`])},null,2),e.cursorBloom?(x(),a(`canvas`,{key:0,ref_key:`bloomRef`,ref:i,"aria-hidden":`true`,class:`absolute inset-0 size-full`},null,512)):w(``,!0)]))}}),P=f({default:()=>F}),F=S(N,[[`__scopeId`,`data-v-9fee1715`]]),I={"data-slot":`auth-page`,class:`grid min-h-screen grid-cols-1 bg-background-primary-default lg:grid-cols-[minmax(0,1.08fr)_minmax(440px,0.92fr)]`},L={class:`hidden p-4 lg:flex`},R={class:`relative isolate flex w-full flex-col justify-between overflow-hidden rounded-3xl border border-border-button-default bg-accent-50 p-10 dark:bg-accent-950/60`},z={class:`relative z-10 flex items-center justify-between gap-3`},re={class:`flex size-9 items-center justify-center rounded-xl bg-accent-600 text-body-semibold text-white shadow-xs`},B={class:`flex flex-col`},V={class:`text-body-semibold text-text-primary`},H={key:0,class:`text-caption-2-regular text-text-secondary`},U={class:`relative z-10 my-auto flex max-w-lg flex-col gap-6 py-8`},W={class:`flex flex-col gap-3`},ie={class:`text-title-1-semibold leading-tight text-text-primary`},G={key:0},ae={key:0,class:`text-body-regular text-text-secondary`},oe={key:0,class:`flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default/85 p-5 shadow-xs backdrop-blur-md`},se={class:`flex items-center justify-between`},ce={class:`text-body-2-medium text-text-primary`},le={class:`grid grid-cols-3 gap-3`},ue={class:`text-caption-1-regular text-text-tertiary`},de={class:`text-headline-semibold tabular-nums text-text-primary`},fe={key:1,class:`relative z-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-caption-1-regular text-text-secondary`},pe={class:`flex flex-col justify-between px-6 py-6 sm:px-10`},me={class:`flex items-center justify-between gap-3`},he={class:`flex size-8 items-center justify-center rounded-lg bg-accent-600 text-body-2-semibold text-white`},ge={class:`text-body-semibold text-text-primary`},_e={class:`flex items-center gap-2`},ve={class:`mx-auto flex w-full max-w-[384px] flex-col gap-6 py-8`},ye={class:`flex flex-col gap-1.5`},be={class:`text-title-1-semibold text-text-primary`},xe={key:0,class:`text-body-2-regular text-text-secondary`},Se={class:`relative`},Ce=[`aria-label`],we={class:`flex items-center justify-between gap-2`},Te={class:`flex items-end gap-2`},Ee={class:`min-w-0 flex-1`},De={class:`flex flex-col gap-1.5`},Oe={class:`grid grid-cols-2 gap-2.5`},ke={key:1,class:`text-center text-caption-1-regular text-text-tertiary`},Ae={class:`flex flex-wrap items-center justify-between gap-2 text-caption-1-regular text-text-tertiary`},je={class:`flex items-center gap-4`},K=_({__name:`AuthPage`,props:{brand:{default:()=>({mark:`Q`,name:`Qiguan UI`,sub:`企业级运营控制台`,badge:`企业版`})},headline:{default:`让商机、合同与财务对账，
在同一个工作台顺畅流转`},description:{default:`覆盖客户台账、漏斗看板、合同审批与应收核销全链路，一套语义化设计规范开箱即用。`},highlightsTitle:{default:`实时运营概览`},highlightsStatus:{default:`系统运行正常`},highlights:{default:()=>[]},trustItems:{default:()=>[{icon:`QiLock`,label:`ISO 27001 / 等保三级`},{icon:`QiCircleCheck`,label:`支持 SAML / OIDC 单点登录`},{icon:`QiArchive`,label:`支持私有化部署`}]},title:{default:`欢迎登录`},subtitle:{default:`输入企业账号或手机号进入运营控制台`},modes:{default:()=>[`password`,`sms`,`sso`]},providers:{default:()=>[{id:`wecom`,label:`企业微信`,icon:`QiCircleUser`},{id:`feishu`,label:`飞书登录`,icon:`QiMail`}]},loading:{type:Boolean,default:!1},showShader:{type:Boolean,default:!0},cursorBloom:{type:Boolean,default:!0},showForgotPassword:{type:Boolean,default:!0},showRegister:{type:Boolean,default:!0},defaultAccount:{default:``},defaultPassword:{default:``},defaultPhone:{default:``},defaultTenant:{default:``},copyright:{default:`© 2026 Qiguan UI`}},emits:[`submit`,`send-code`,`provider-login`,`forgot-password`,`register`],setup(f,{emit:g}){let _=f,S=g,te={password:`账号密码`,sms:`验证码登录`,sso:`企业 SSO`},ne=u(()=>_.modes.map(e=>({value:e,label:te[e]}))),M=c(_.modes[0]??`password`),N=c(_.defaultAccount),P=c(_.defaultPassword),K=c(!1),q=c(!0),J=c(_.defaultPhone),Y=c(``),X=c(0),Z=null,Me=c(_.defaultTenant),Q=c(!1),Ne=c(_.defaultAccount),Pe=u(()=>_.headline.split(`
`));function Fe(){X.value>0||(S(`send-code`,J.value),X.value=60,Z=window.setInterval(()=>{--X.value,X.value<=0&&Z!==null&&(window.clearInterval(Z),Z=null)},1e3))}b(()=>{Z!==null&&window.clearInterval(Z)});function $(){let e=M.value;e===`password`?S(`submit`,{mode:e,account:N.value,password:P.value,remember:q.value}):e===`sms`?S(`submit`,{mode:e,phone:J.value,otp:Y.value}):S(`submit`,{mode:e,tenant:Me.value})}function Ie(){S(`forgot-password`,Ne.value),Q.value=!1}return(c,u)=>(x(),a(`div`,I,[r(`aside`,L,[r(`div`,R,[f.showShader?(x(),o(F,{key:0,"cursor-bloom":f.cursorBloom},null,8,[`cursor-bloom`])):w(``,!0),r(`div`,z,[(x(),o(T(f.brand.href?`a`:`div`),{href:f.brand.href,class:`flex items-center gap-2.5`},{default:y(()=>[r(`span`,re,d(f.brand.mark??f.brand.name.slice(0,1)),1),r(`div`,B,[r(`span`,V,d(f.brand.name),1),f.brand.sub?(x(),a(`span`,H,d(f.brand.sub),1)):w(``,!0)])]),_:1},8,[`href`])),f.brand.badge?(x(),o(j,{key:0,size:`sm`,color:`blue`},{default:y(()=>[p(d(f.brand.badge),1)]),_:1})):w(``,!0)]),r(`div`,U,[r(`div`,W,[r(`h2`,ie,[(x(!0),a(i,null,v(Pe.value,(e,t)=>(x(),a(i,{key:t},[p(d(e),1),t<Pe.value.length-1?(x(),a(`br`,G)):w(``,!0)],64))),128))]),f.description?(x(),a(`p`,ae,d(f.description),1)):w(``,!0)]),m(c.$slots,`brand-extra`,{},()=>[f.highlights.length>0?(x(),a(`div`,oe,[r(`div`,se,[r(`span`,ce,d(f.highlightsTitle),1),f.highlightsStatus?(x(),o(j,{key:0,size:`xs`,color:`lime`},{default:y(()=>[p(d(f.highlightsStatus),1)]),_:1})):w(``,!0)]),r(`div`,le,[(x(!0),a(i,null,v(f.highlights,e=>(x(),a(`div`,{key:e.label,class:`flex flex-col gap-1 rounded-xl border border-separator-border bg-background-primary-default/90 p-3`},[r(`span`,ue,d(e.label),1),r(`span`,de,d(e.value),1),e.hint?(x(),a(`span`,{key:0,class:C(n(t)(`text-caption-2-medium`,e.tone===`lime`?`text-status-lime-text`:e.tone===`accent`?`text-accent-600 dark:text-accent-400`:`text-text-secondary`))},d(e.hint),3)):w(``,!0)]))),128))])])):w(``,!0)])]),f.trustItems.length>0?(x(),a(`div`,fe,[(x(!0),a(i,null,v(f.trustItems,t=>(x(),a(`span`,{key:t.label,class:`inline-flex items-center gap-1.5`},[s(e,{name:t.icon,cls:`size-3.5 text-accent-600 dark:text-accent-400`},null,8,[`name`]),p(` `+d(t.label),1)]))),128))])):w(``,!0)])]),r(`main`,pe,[r(`header`,me,[(x(),o(T(f.brand.href?`a`:`div`),{href:f.brand.href,class:`flex items-center gap-2 lg:invisible`},{default:y(()=>[r(`span`,he,d(f.brand.mark??f.brand.name.slice(0,1)),1),r(`span`,ge,d(f.brand.name),1)]),_:1},8,[`href`])),r(`div`,_e,[m(c.$slots,`header-actions`)])]),r(`section`,ve,[r(`div`,ye,[r(`h1`,be,d(f.title),1),f.subtitle?(x(),a(`p`,xe,d(f.subtitle),1)):w(``,!0)]),s(E,{modelValue:M.value,"onUpdate:modelValue":u[8]||=e=>M.value=e,tabs:ne.value},{password:y(()=>[r(`form`,{class:`flex flex-col gap-4 pt-1`,onSubmit:l($,[`prevent`])},[s(D,{modelValue:N.value,"onUpdate:modelValue":u[0]||=e=>N.value=e,label:`企业邮箱 / 账号`,"leading-icon":`QiMail`,placeholder:`name@company.com`,autocomplete:`username`},null,8,[`modelValue`]),r(`div`,Se,[s(D,{modelValue:P.value,"onUpdate:modelValue":u[1]||=e=>P.value=e,label:`登录密码`,type:K.value?`text`:`password`,"leading-icon":`QiLock`,placeholder:`请输入登录密码`,autocomplete:`current-password`},null,8,[`modelValue`,`type`]),r(`button`,{type:`button`,"aria-label":K.value?`隐藏密码`:`显示密码`,class:`absolute right-2.5 top-[30px] flex size-7 cursor-pointer items-center justify-center rounded-md text-foreground-icon-tertiary transition-colors hover:text-text-primary`,onClick:u[2]||=e=>K.value=!K.value},[s(e,{name:K.value?`QiEyeOff`:`QiEye`,cls:`size-4`},null,8,[`name`])],8,Ce)]),r(`div`,we,[s(A,{modelValue:q.value,"onUpdate:modelValue":u[3]||=e=>q.value=e},{default:y(()=>[...u[13]||=[p(`7 天内免登录`,-1)]]),_:1},8,[`modelValue`]),f.showForgotPassword?(x(),a(`button`,{key:0,type:`button`,class:`cursor-pointer text-body-2-medium text-accent-600 hover:underline dark:text-accent-400`,onClick:u[4]||=e=>Q.value=!0},` 忘记密码？ `)):w(``,!0)]),s(h,{type:`submit`,class:`mt-1 w-full`,disabled:f.loading},{default:y(()=>[p(d(f.loading?`正在验证身份…`:`登录控制台`),1)]),_:1},8,[`disabled`])],32)]),sms:y(()=>[r(`form`,{class:`flex flex-col gap-4 pt-1`,onSubmit:l($,[`prevent`])},[r(`div`,Te,[r(`div`,Ee,[s(D,{modelValue:J.value,"onUpdate:modelValue":u[5]||=e=>J.value=e,label:`企业绑定手机号`,"leading-icon":`QiUser`,placeholder:`请输入 11 位手机号`},null,8,[`modelValue`])]),s(h,{variant:`secondary`,class:`shrink-0`,disabled:X.value>0,onClick:Fe},{default:y(()=>[p(d(X.value>0?`${X.value}s 后重发`:`获取验证码`),1)]),_:1},8,[`disabled`])]),r(`div`,De,[u[14]||=r(`span`,{class:`text-body-medium text-text-primary`},`6 位短信验证码`,-1),s(O,{modelValue:Y.value,"onUpdate:modelValue":u[6]||=e=>Y.value=e,length:6,"group-every":3,"aria-label":`短信验证码`,onComplete:$},null,8,[`modelValue`]),u[15]||=r(`span`,{class:`pt-1 text-caption-1-regular text-text-tertiary`},` 输入完整 6 位验证码后将自动提交校验 `,-1)]),s(h,{type:`submit`,class:`mt-1 w-full`,disabled:f.loading},{default:y(()=>[p(d(f.loading?`正在校验…`:`验证并登录`),1)]),_:1},8,[`disabled`])],32)]),sso:y(()=>[r(`form`,{class:`flex flex-col gap-4 pt-1`,onSubmit:l($,[`prevent`])},[s(D,{modelValue:Me.value,"onUpdate:modelValue":u[7]||=e=>Me.value=e,label:`企业租户编码`,"leading-icon":`QiArchive`,placeholder:`例如：qiguan-east`,hint:`将跳转至您所在企业的统一身份认证中心（IdP）完成登录`},null,8,[`modelValue`]),s(h,{type:`submit`,class:`mt-1 w-full`,"trailing-icon":`QiArrowRight`,disabled:f.loading},{default:y(()=>[p(d(f.loading?`正在跳转 IdP…`:`前往企业单点登录`),1)]),_:1},8,[`disabled`])],32)]),_:1},8,[`modelValue`,`tabs`]),f.providers.length>0?(x(),a(i,{key:0},[s(k,null,{default:y(()=>[...u[16]||=[p(`或使用企业协作账号`,-1)]]),_:1}),r(`div`,Oe,[(x(!0),a(i,null,v(f.providers,e=>(x(),o(h,{key:e.id,variant:`secondary`,"leading-icon":e.icon,onClick:t=>S(`provider-login`,e.id)},{default:y(()=>[p(d(e.label),1)]),_:2},1032,[`leading-icon`,`onClick`]))),128))])],64)):w(``,!0),f.showRegister?(x(),a(`p`,ke,[u[17]||=p(` 还没有企业空间？ `,-1),r(`button`,{type:`button`,class:`cursor-pointer font-medium text-accent-600 hover:underline dark:text-accent-400`,onClick:u[9]||=e=>S(`register`)},` 申请开通试用 `)])):w(``,!0)]),r(`footer`,Ae,[r(`span`,null,d(f.copyright),1),r(`div`,je,[m(c.$slots,`footer-links`)])])]),s(ee,{open:Q.value,"onUpdate:open":u[12]||=e=>Q.value=e,title:`重置登录密码`,description:`输入绑定的企业邮箱，我们将发送一封 15 分钟内有效的密码重置链接。`,size:`sm`},{footer:y(()=>[s(h,{variant:`secondary`,onClick:u[11]||=e=>Q.value=!1},{default:y(()=>[...u[18]||=[p(`取消`,-1)]]),_:1}),s(h,{variant:`primary`,onClick:Ie},{default:y(()=>[...u[19]||=[p(`发送重置链接`,-1)]]),_:1})]),default:y(()=>[s(D,{modelValue:Ne.value,"onUpdate:modelValue":u[10]||=e=>Ne.value=e,label:`企业邮箱`,"leading-icon":`QiMail`,placeholder:`name@company.com`},null,8,[`modelValue`])]),_:1},8,[`open`])]))}}),q=f({default:()=>J}),J=K;export{q as n,P as r,J as t};