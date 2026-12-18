import{$t as e,At as t,Ft as n,Ht as r,It as i,Lt as a,Pt as o,Rt as s,Vt as c,Wt as l,Xt as u,Yt as d,Zt as f,_n as p,cn as m,dn as h,en as g,jt as _,mn as v,nn as y,pn as b}from"./vendor-reka-CL2tt76H.js";import{c as x,d as S,f as C,m as w,s as T}from"./index-C75cJ-oG.js";import{t as E}from"./Tabs-9q4-1vrF.js";import{t as D}from"./Input-D89MMmqX.js";import{t as O}from"./InputOtp-BTM4jDIc.js";import{t as k}from"./Checkbox-D0VHclZ7.js";import{t as A}from"./Divider-Dx8IBY_B.js";import{t as j}from"./Chip-KXX_wHoi.js";var M={"aria-hidden":`true`,class:`pointer-events-none absolute inset-0 z-0 overflow-hidden select-none`},N=24,P=`
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`,F=`
precision highp float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_res;
uniform vec2 u_mouse;
uniform float u_dark;
// 按时间从新到旧排序：u_trail[0] 为针尖（最新位置），u_trail[23] 为尾部
// xy = 归一化位置 (0..1), z = 剩余生命 (1=刚划过针尖 -> 0=已合拢), w = 划动强度 (0..1)
uniform vec4 u_trail[24];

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
  vec2 uvA = uv * aspect;

  // 连续轨迹线段：指针处极细（0.008），拖动的尾巴慢慢向两侧放开成流动波纹（无纯白遮罩、无圆圈）
  vec2 partOffset = vec2(0.0);
  float rippleCrest = 0.0;

  for (int i = 0; i < 23; i++) {
    vec4 a = u_trail[i];
    vec4 b = u_trail[i + 1];
    if (a.z > 0.001 && b.z > 0.001) {
      vec2 pa = a.xy * aspect;
      vec2 pb = b.xy * aspect;
      vec2 ab = pb - pa;
      float ab2 = dot(ab, ab);
      if (ab2 > 0.000004 && ab2 < 0.08) {
        float h = clamp(dot(uvA - pa, ab) / ab2, 0.0, 1.0);
        vec2 closest = pa + ab * h;
        vec2 toP = uvA - closest;
        float dist = length(toP);

        float life = mix(a.z, b.z, h);
        float age = 1.0 - life;
        float strength = mix(a.w, b.w, h);

        float spread = mix(0.008, 0.145, pow(age, 0.78));
        float env = smoothstep(0.0, 0.04, life) * pow(life, 1.45) * strength;

        vec2 dir = toP / max(dist, 0.0008);

        float gauss = exp(-pow(dist / max(spread, 0.006), 2.0));
        float ripple = sin(dist * 32.0 - age * 11.0) * 0.28 + 1.0;

        float amp = mix(0.28, 0.92, pow(age, 0.65));
        partOffset += dir * gauss * ripple * env * amp;

        float waveHighlight = exp(-pow((dist - spread * 0.65) / max(spread * 0.45, 0.008), 2.0)) * env;
        rippleCrest = max(rippleCrest, waveHighlight);
      }
    }
  }

  vec2 p = (uv - 0.5) * aspect * 1.45;
  p += (u_mouse - 0.5) * 0.12;
  // 叠加垂直于划痕的排开位移，形成真实「划开」扭曲
  p -= partOffset;

  float t = u_time * 0.52;

  vec2 q = vec2(
    fbm(p + vec2(t * 0.42, -t * 0.28)),
    fbm(p + vec2(4.2, 1.7) + vec2(-t * 0.34, t * 0.26))
  );

  vec2 r = vec2(
    fbm(p + 2.2 * q + vec2(1.7, 9.2) + vec2(t * 0.38, t * 0.22)),
    fbm(p + 2.2 * q + vec2(8.3, 2.8) + vec2(-t * 0.30, -t * 0.34))
  );

  float f = fbm(p + 1.8 * r);

  float wave1 = sin(p.x * 2.6 + p.y * 1.8 + f * 4.5 - t * 1.35) * 0.5 + 0.5;
  float wave2 = sin(p.x * 1.9 - p.y * 2.4 + q.x * 4.0 + t * 1.05) * 0.5 + 0.5;
  float ribbon = smoothstep(0.32, 0.88, wave1 * 0.62 + wave2 * 0.38);

  // 浅色色板：干净白蓝基底 + 品牌蓝/青/靛丝绸波浪
  vec3 l_base  = vec3(0.955, 0.976, 1.000);
  vec3 l_blue  = vec3(0.376, 0.647, 0.980);
  vec3 l_cyan  = vec3(0.220, 0.741, 0.973);
  vec3 l_indig = vec3(0.506, 0.549, 0.973);
  vec3 l_crest = vec3(0.992, 0.996, 1.000);

  vec3 lightCol = mix(l_base, l_blue, smoothstep(0.22, 0.78, f) * 0.46);
  lightCol = mix(lightCol, l_cyan, smoothstep(0.30, 0.85, wave1) * 0.34);
  lightCol = mix(lightCol, l_indig, smoothstep(0.35, 0.88, wave2) * 0.28);
  lightCol = mix(lightCol, l_crest, pow(ribbon, 2.4) * 0.45);

  float titleHalo = smoothstep(0.46, 0.0, length((uv - vec2(0.5, 0.68)) * vec2(1.0, 2.2)));
  lightCol = mix(lightCol, vec3(0.985, 0.992, 1.0), titleHalo * 0.24);

  // 暗色色板：深海夜蓝 + 流动电光蓝/青/紫光带
  vec3 d_base  = vec3(0.043, 0.067, 0.125);
  vec3 d_blue  = vec3(0.145, 0.388, 0.922);
  vec3 d_cyan  = vec3(0.024, 0.714, 0.831);
  vec3 d_indig = vec3(0.388, 0.400, 0.945);

  vec3 darkCol = mix(d_base, d_blue, smoothstep(0.20, 0.78, f) * 0.58);
  darkCol = mix(darkCol, d_cyan, smoothstep(0.32, 0.86, wave1) * 0.38);
  darkCol = mix(darkCol, d_indig, smoothstep(0.35, 0.88, wave2) * 0.36);
  darkCol += vec3(0.12, 0.22, 0.38) * pow(ribbon, 2.6) * 0.45;

  vec3 col = mix(lightCol, darkCol, u_dark);

  float bottomFade = smoothstep(0.0, 0.16, uv.y);
  vec3 edgeCol = mix(vec3(0.937, 0.965, 1.0), vec3(0.055, 0.082, 0.145), u_dark);
  col = mix(edgeCol, col, 0.65 + 0.35 * bottomFade);

  // 不做纯白遮罩，仅在被拨开的波纹脊线上增加轻微丝绸反光层次
  vec3 sheenCol = mix(vec3(0.92, 0.97, 1.00), vec3(0.28, 0.62, 0.96), u_dark);
  col = mix(col, sheenCol, rippleCrest * (u_dark > 0.5 ? 0.24 : 0.28));

  gl_FragColor = vec4(col, 1.0);
}
`,I=x(l({__name:`AuthShader`,props:{cursorWake:{type:Boolean,default:!0}},setup(e){let t=e,r=h(null),i=h(!1),a=0,o=null;return u(()=>{let e=r.value;if(!e||window.matchMedia(`(prefers-reduced-motion: reduce)`).matches)return;let n=e.getContext(`webgl`,{alpha:!1,antialias:!1,powerPreference:`low-power`});if(!n)return;let s=(e,t)=>{let r=n.createShader(e);return r?(n.shaderSource(r,t),n.compileShader(r),n.getShaderParameter(r,n.COMPILE_STATUS)?r:(n.deleteShader(r),null)):null},c=s(n.VERTEX_SHADER,P),l=s(n.FRAGMENT_SHADER,F);if(!c||!l)return;let u=n.createProgram();if(!u)return;if(n.attachShader(u,c),n.attachShader(u,l),n.linkProgram(u),!n.getProgramParameter(u,n.LINK_STATUS)){n.deleteProgram(u);return}let d=n.createBuffer();n.bindBuffer(n.ARRAY_BUFFER,d),n.bufferData(n.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),n.STATIC_DRAW);let f=n.getAttribLocation(u,`a_pos`);n.enableVertexAttribArray(f),n.vertexAttribPointer(f,2,n.FLOAT,!1,0,0);let p=n.getUniformLocation(u,`u_time`),m=n.getUniformLocation(u,`u_res`),h=n.getUniformLocation(u,`u_mouse`),g=n.getUniformLocation(u,`u_dark`),_=n.getUniformLocation(u,`u_trail`),v=+!!document.documentElement.classList.contains(`dark`),y=v,b=.5,x=.5,S=.5,C=.5,w=!0,T=[],E=new Float32Array(96),D=-1,O=-1,k=()=>{let t=Math.min(window.devicePixelRatio||1,1.5),r=e.getBoundingClientRect(),i=Math.max(1,Math.floor(r.width*t)),a=Math.max(1,Math.floor(r.height*t));(e.width!==i||e.height!==a)&&(e.width=i,e.height=a,n.viewport(0,0,i,a))};k();let A=new ResizeObserver(k);A.observe(e);let j=new MutationObserver(()=>{v=+!!document.documentElement.classList.contains(`dark`)});j.observe(document.documentElement,{attributes:!0,attributeFilter:[`class`]});let M=new IntersectionObserver(e=>{w=e[0]?.isIntersecting??!0},{threshold:0});M.observe(e);let I=n=>{let r=e.getBoundingClientRect();if(r.width<=0||r.height<=0)return;let i=(n.clientX-r.left)/r.width,a=1-(n.clientY-r.top)/r.height;if(b=Math.max(0,Math.min(1,i)),x=Math.max(0,Math.min(1,a)),!t.cursorWake)return;if(i<0||i>1||a<0||a>1){D=-1,O=-1;return}let o=D<0?.02:Math.hypot(i-D,a-O);if(o>=.008||D<0){let e=Math.min(1,Math.max(.55,o*22));T.unshift({x:i,y:a,born:performance.now(),strength:e}),T.length>N&&(T.length=N),D=i,O=a}};window.addEventListener(`pointermove`,I,{passive:!0});let L=performance.now();n.useProgram(u);let R=r=>{if(a=requestAnimationFrame(R),w){y+=(v-y)*.08,S+=(b-S)*.06,C+=(x-C)*.06;for(let e=0;e<N;e++){let n=e*4,i=T[e];if(i&&t.cursorWake){let e=(r-i.born)/1150,t=e>=0&&e<1?1-e:0;E[n]=i.x,E[n+1]=i.y,E[n+2]=t,E[n+3]=i.strength}else E[n]=.5,E[n+1]=.5,E[n+2]=0,E[n+3]=0}n.uniform1f(p,(r-L)*.001),n.uniform2f(m,e.width,e.height),n.uniform2f(h,S,C),n.uniform1f(g,y),_&&n.uniform4fv(_,E),n.drawArrays(n.TRIANGLES,0,6),i.value||=!0}};a=requestAnimationFrame(R),o=()=>{cancelAnimationFrame(a),A.disconnect(),j.disconnect(),M.disconnect(),window.removeEventListener(`pointermove`,I),n.deleteBuffer(d),n.deleteProgram(u),n.deleteShader(c),n.deleteShader(l)}}),d(()=>{o?.(),o=null}),(e,t)=>(f(),s(`div`,M,[t[0]||=n(`div`,{class:`qg-shader-poster absolute inset-0`},null,-1),n(`canvas`,{ref_key:`canvasRef`,ref:r,"aria-hidden":`true`,class:v([`absolute inset-0 size-full transition-opacity duration-500`,i.value?`opacity-100`:`opacity-0`])},null,2)]))}}),[[`__scopeId`,`data-v-3b52334c`]]),L={"data-slot":`auth-page`,class:`grid min-h-screen grid-cols-1 bg-background-primary-default lg:grid-cols-[minmax(0,1.08fr)_minmax(440px,0.92fr)]`},R={class:`hidden p-4 lg:flex`},ee={class:`relative isolate flex w-full flex-col justify-between overflow-hidden rounded-3xl border border-border-button-default bg-accent-50 p-10 dark:bg-accent-950/60`},te={class:`relative z-10 flex items-center justify-between gap-3`},ne={class:`flex size-9 items-center justify-center rounded-xl bg-accent-600 text-body-semibold text-white shadow-xs`},re={class:`flex flex-col`},ie={class:`text-body-semibold text-text-primary`},ae={key:0,class:`text-caption-2-regular text-text-secondary`},oe={class:`relative z-10 my-auto flex max-w-lg flex-col gap-6 py-8`},se={class:`flex flex-col gap-3`},ce={class:`text-title-1-semibold leading-tight text-text-primary`},le={key:0},ue={key:0,class:`text-body-regular text-text-secondary`},de={key:0,class:`flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default/85 p-5 shadow-xs backdrop-blur-md`},fe={class:`flex items-center justify-between`},pe={class:`text-body-2-medium text-text-primary`},me={class:`grid grid-cols-3 gap-3`},z={class:`text-caption-1-regular text-text-tertiary`},he={class:`text-headline-semibold tabular-nums text-text-primary`},ge={key:1,class:`relative z-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-caption-1-regular text-text-secondary`},_e={class:`flex flex-col justify-between px-6 py-6 sm:px-10`},ve={class:`flex items-center justify-between gap-3`},ye={class:`flex size-8 items-center justify-center rounded-lg bg-accent-600 text-body-2-semibold text-white`},be={class:`text-body-semibold text-text-primary`},xe={class:`flex items-center gap-2`},Se={class:`mx-auto flex w-full max-w-[384px] flex-col gap-6 py-8`},B={class:`flex flex-col gap-1.5`},Ce={class:`text-title-1-semibold text-text-primary`},we={key:0,class:`text-body-2-regular text-text-secondary`},Te={class:`relative`},Ee=[`aria-label`],De={class:`flex items-center justify-between gap-2`},Oe={class:`flex items-end gap-2`},ke={class:`min-w-0 flex-1`},Ae={class:`flex flex-col gap-1.5`},je={class:`grid grid-cols-2 gap-2.5`},Me={key:1,class:`text-center text-caption-1-regular text-text-tertiary`},Ne={class:`flex flex-wrap items-center justify-between gap-2 text-caption-1-regular text-text-tertiary`},Pe={class:`flex items-center gap-4`},V=l({__name:`AuthPage`,props:{brand:{default:()=>({mark:`Q`,name:`Qiguan UI`,sub:`Vue 3 + Tailwind v4 组件库`,badge:`源码级`})},headline:{default:`为开发与 AI 而生的
B 端 Vue 3 设计系统`},description:{default:`组件源码直接复制到你的项目，一套语义 Token 自动适配深浅主题，覆盖台账、审批、看板与表单全场景。`},highlightsTitle:{default:`Qiguan UI · 核心资产`},highlightsStatus:{default:`开箱即用`},highlights:{default:()=>[]},trustItems:{default:()=>[{icon:`QiArchive`,label:`源码归你所有 · 零运行时锁定`},{icon:`QiRectangleKeyboard`,label:`原生支持 llms.txt 智能体接入`},{icon:`QiCircleCheck`,label:`基于 Reka UI · 无障碍就绪`}]},title:{default:`欢迎登录`},subtitle:{default:`输入企业账号或手机号进入运营控制台`},modes:{default:()=>[`password`,`sms`,`sso`]},providers:{default:()=>[{id:`wecom`,label:`企业微信`,icon:`QiCircleUser`},{id:`feishu`,label:`飞书登录`,icon:`QiMail`}]},loading:{type:Boolean,default:!1},showShader:{type:Boolean,default:!0},cursorWake:{type:Boolean,default:!0},showForgotPassword:{type:Boolean,default:!0},showRegister:{type:Boolean,default:!0},defaultAccount:{default:``},defaultPassword:{default:``},defaultPhone:{default:``},defaultTenant:{default:``},copyright:{default:`© 2026 Qiguan UI`}},emits:[`submit`,`send-code`,`provider-login`,`forgot-password`,`register`],setup(l,{emit:u}){let x=l,M=u,N={password:`账号密码`,sms:`验证码登录`,sso:`企业 SSO`},P=o(()=>x.modes.map(e=>({value:e,label:N[e]}))),F=h(x.modes[0]??`password`),V=h(x.defaultAccount),H=h(x.defaultPassword),U=h(!1),W=h(!0),G=h(x.defaultPhone),K=h(``),q=h(0),J=null,Y=h(x.defaultTenant),X=h(!1),Z=h(x.defaultAccount),Q=o(()=>x.headline.split(`
`));function Fe(){q.value>0||(M(`send-code`,G.value),q.value=60,J=window.setInterval(()=>{--q.value,q.value<=0&&J!==null&&(window.clearInterval(J),J=null)},1e3))}d(()=>{J!==null&&window.clearInterval(J)});function $(){let e=F.value;e===`password`?M(`submit`,{mode:e,account:V.value,password:H.value,remember:W.value}):e===`sms`?M(`submit`,{mode:e,phone:G.value,otp:K.value}):M(`submit`,{mode:e,tenant:Y.value})}function Ie(){M(`forgot-password`,Z.value),X.value=!1}return(o,u)=>(f(),s(`div`,L,[n(`aside`,R,[n(`div`,ee,[l.showShader?(f(),i(I,{key:0,"cursor-wake":l.cursorWake},null,8,[`cursor-wake`])):a(``,!0),n(`div`,te,[(f(),i(y(l.brand.href?`a`:`div`),{href:l.brand.href,class:`flex items-center gap-2.5`},{default:m(()=>[n(`span`,ne,p(l.brand.mark??l.brand.name.slice(0,1)),1),n(`div`,re,[n(`span`,ie,p(l.brand.name),1),l.brand.sub?(f(),s(`span`,ae,p(l.brand.sub),1)):a(``,!0)])]),_:1},8,[`href`])),l.brand.badge?(f(),i(j,{key:0,size:`sm`,color:`blue`},{default:m(()=>[c(p(l.brand.badge),1)]),_:1})):a(``,!0)]),n(`div`,oe,[n(`div`,se,[n(`h2`,ce,[(f(!0),s(_,null,e(Q.value,(e,t)=>(f(),s(_,{key:t},[c(p(e),1),t<Q.value.length-1?(f(),s(`br`,le)):a(``,!0)],64))),128))]),l.description?(f(),s(`p`,ue,p(l.description),1)):a(``,!0)]),g(o.$slots,`brand-extra`,{},()=>[l.highlights.length>0?(f(),s(`div`,de,[n(`div`,fe,[n(`span`,pe,p(l.highlightsTitle),1),l.highlightsStatus?(f(),i(j,{key:0,size:`xs`,color:`lime`},{default:m(()=>[c(p(l.highlightsStatus),1)]),_:1})):a(``,!0)]),n(`div`,me,[(f(!0),s(_,null,e(l.highlights,e=>(f(),s(`div`,{key:e.label,class:`flex flex-col gap-1 rounded-xl border border-separator-border bg-background-primary-default/90 p-3`},[n(`span`,z,p(e.label),1),n(`span`,he,p(e.value),1),e.hint?(f(),s(`span`,{key:0,class:v(b(w)(`text-caption-2-medium`,e.tone===`lime`?`text-status-lime-text`:e.tone===`accent`?`text-accent-600 dark:text-accent-400`:`text-text-secondary`))},p(e.hint),3)):a(``,!0)]))),128))])])):a(``,!0)])]),l.trustItems.length>0?(f(),s(`div`,ge,[(f(!0),s(_,null,e(l.trustItems,e=>(f(),s(`span`,{key:e.label,class:`inline-flex items-center gap-1.5`},[r(C,{name:e.icon,cls:`size-3.5 text-accent-600 dark:text-accent-400`},null,8,[`name`]),c(` `+p(e.label),1)]))),128))])):a(``,!0)])]),n(`main`,_e,[n(`header`,ve,[(f(),i(y(l.brand.href?`a`:`div`),{href:l.brand.href,class:`flex items-center gap-2 lg:invisible`},{default:m(()=>[n(`span`,ye,p(l.brand.mark??l.brand.name.slice(0,1)),1),n(`span`,be,p(l.brand.name),1)]),_:1},8,[`href`])),n(`div`,xe,[g(o.$slots,`header-actions`)])]),n(`section`,Se,[n(`div`,B,[n(`h1`,Ce,p(l.title),1),l.subtitle?(f(),s(`p`,we,p(l.subtitle),1)):a(``,!0)]),r(E,{modelValue:F.value,"onUpdate:modelValue":u[8]||=e=>F.value=e,tabs:P.value},{password:m(()=>[n(`form`,{class:`flex flex-col gap-4 pt-1`,onSubmit:t($,[`prevent`])},[r(D,{modelValue:V.value,"onUpdate:modelValue":u[0]||=e=>V.value=e,label:`企业邮箱 / 账号`,"leading-icon":`QiMail`,placeholder:`name@company.com`,autocomplete:`username`},null,8,[`modelValue`]),n(`div`,Te,[r(D,{modelValue:H.value,"onUpdate:modelValue":u[1]||=e=>H.value=e,label:`登录密码`,type:U.value?`text`:`password`,"leading-icon":`QiLock`,placeholder:`请输入登录密码`,autocomplete:`current-password`},null,8,[`modelValue`,`type`]),n(`button`,{type:`button`,"aria-label":U.value?`隐藏密码`:`显示密码`,class:`absolute right-2.5 top-[30px] flex size-7 cursor-pointer items-center justify-center rounded-md text-foreground-icon-tertiary transition-colors hover:text-text-primary`,onClick:u[2]||=e=>U.value=!U.value},[r(C,{name:U.value?`QiEyeOff`:`QiEye`,cls:`size-4`},null,8,[`name`])],8,Ee)]),n(`div`,De,[r(k,{modelValue:W.value,"onUpdate:modelValue":u[3]||=e=>W.value=e},{default:m(()=>[...u[13]||=[c(`7 天内免登录`,-1)]]),_:1},8,[`modelValue`]),l.showForgotPassword?(f(),s(`button`,{key:0,type:`button`,class:`cursor-pointer text-body-2-medium text-accent-600 hover:underline dark:text-accent-400`,onClick:u[4]||=e=>X.value=!0},` 忘记密码？ `)):a(``,!0)]),r(S,{type:`submit`,class:`mt-1 w-full`,disabled:l.loading},{default:m(()=>[c(p(l.loading?`正在验证身份…`:`登录控制台`),1)]),_:1},8,[`disabled`])],32)]),sms:m(()=>[n(`form`,{class:`flex flex-col gap-4 pt-1`,onSubmit:t($,[`prevent`])},[n(`div`,Oe,[n(`div`,ke,[r(D,{modelValue:G.value,"onUpdate:modelValue":u[5]||=e=>G.value=e,label:`企业绑定手机号`,"leading-icon":`QiUser`,placeholder:`请输入 11 位手机号`},null,8,[`modelValue`])]),r(S,{variant:`secondary`,class:`shrink-0`,disabled:q.value>0,onClick:Fe},{default:m(()=>[c(p(q.value>0?`${q.value}s 后重发`:`获取验证码`),1)]),_:1},8,[`disabled`])]),n(`div`,Ae,[u[14]||=n(`span`,{class:`text-body-medium text-text-primary`},`6 位短信验证码`,-1),r(O,{modelValue:K.value,"onUpdate:modelValue":u[6]||=e=>K.value=e,length:6,"group-every":3,"aria-label":`短信验证码`,onComplete:$},null,8,[`modelValue`]),u[15]||=n(`span`,{class:`pt-1 text-caption-1-regular text-text-tertiary`},` 输入完整 6 位验证码后将自动提交校验 `,-1)]),r(S,{type:`submit`,class:`mt-1 w-full`,disabled:l.loading},{default:m(()=>[c(p(l.loading?`正在校验…`:`验证并登录`),1)]),_:1},8,[`disabled`])],32)]),sso:m(()=>[n(`form`,{class:`flex flex-col gap-4 pt-1`,onSubmit:t($,[`prevent`])},[r(D,{modelValue:Y.value,"onUpdate:modelValue":u[7]||=e=>Y.value=e,label:`企业租户编码`,"leading-icon":`QiArchive`,placeholder:`例如：qiguan-east`,hint:`将跳转至您所在企业的统一身份认证中心（IdP）完成登录`},null,8,[`modelValue`]),r(S,{type:`submit`,class:`mt-1 w-full`,"trailing-icon":`QiArrowRight`,disabled:l.loading},{default:m(()=>[c(p(l.loading?`正在跳转 IdP…`:`前往企业单点登录`),1)]),_:1},8,[`disabled`])],32)]),_:1},8,[`modelValue`,`tabs`]),l.providers.length>0?(f(),s(_,{key:0},[r(A,null,{default:m(()=>[...u[16]||=[c(`或使用企业协作账号`,-1)]]),_:1}),n(`div`,je,[(f(!0),s(_,null,e(l.providers,e=>(f(),i(S,{key:e.id,variant:`secondary`,"leading-icon":e.icon,onClick:t=>M(`provider-login`,e.id)},{default:m(()=>[c(p(e.label),1)]),_:2},1032,[`leading-icon`,`onClick`]))),128))])],64)):a(``,!0),l.showRegister?(f(),s(`p`,Me,[u[17]||=c(` 还没有企业空间？ `,-1),n(`button`,{type:`button`,class:`cursor-pointer font-medium text-accent-600 hover:underline dark:text-accent-400`,onClick:u[9]||=e=>M(`register`)},` 申请开通试用 `)])):a(``,!0)]),n(`footer`,Ne,[n(`span`,null,p(l.copyright),1),n(`div`,Pe,[g(o.$slots,`footer-links`)])])]),r(T,{open:X.value,"onUpdate:open":u[12]||=e=>X.value=e,title:`重置登录密码`,description:`输入绑定的企业邮箱，我们将发送一封 15 分钟内有效的密码重置链接。`,size:`sm`},{footer:m(()=>[r(S,{variant:`secondary`,onClick:u[11]||=e=>X.value=!1},{default:m(()=>[...u[18]||=[c(`取消`,-1)]]),_:1}),r(S,{variant:`primary`,onClick:Ie},{default:m(()=>[...u[19]||=[c(`发送重置链接`,-1)]]),_:1})]),default:m(()=>[r(D,{modelValue:Z.value,"onUpdate:modelValue":u[10]||=e=>Z.value=e,label:`企业邮箱`,"leading-icon":`QiMail`,placeholder:`name@company.com`},null,8,[`modelValue`])]),_:1},8,[`open`])]))}});export{V as t};