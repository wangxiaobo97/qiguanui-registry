import{C as e,D as t,Gn as n,Gt as r,Ht as i,Jt as a,Kt as o,Qt as s,Rn as c,Vt as l,Wt as u,Xn as d,Zn as f,Zt as p,_n as m,c as h,dn as g,en as _,gn as v,kn as y,ln as b,mn as x,n as S,qn as C,qt as w,yn as T}from"./index-S4gAqV7b.js";import{t as E}from"./Tabs-DQVXRvWI.js";import{t as D}from"./Input-_qvBkkuY.js";import{r as O,t as k}from"./Divider-BQT42HbF.js";import{t as A}from"./Checkbox-nUAcmNcc.js";import{t as j}from"./Chip-CVnMLCxy.js";import{t as M}from"./Modal-CoyEvZ7d.js";var N={"aria-hidden":`true`,class:`pointer-events-none absolute inset-0 z-0 overflow-hidden select-none`},P=24,F=`
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`,I=`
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

  // 连续轨迹线段：针尖处极细（0.005），往后逐渐张开成 V 形裂口（~0.088），再自然合拢
  vec2 partOffset = vec2(0.0);
  float cutOpen = 0.0;
  float cutLip = 0.0;
  float needleGlint = 0.0;

  for (int i = 0; i < 23; i++) {
    vec4 a = u_trail[i];
    vec4 b = u_trail[i + 1];
    if (a.z > 0.001 && b.z > 0.001) {
      vec2 pa = a.xy * aspect;
      vec2 pb = b.xy * aspect;
      vec2 ab = pb - pa;
      float ab2 = dot(ab, ab);
      // 跳过跨区域瞬移的断线段
      if (ab2 > 0.000004 && ab2 < 0.08) {
        float h = clamp(dot(uvA - pa, ab) / ab2, 0.0, 1.0);
        vec2 closest = pa + ab * h;
        vec2 toP = uvA - closest;
        float dist = length(toP);

        // 段上插值的生命与强度
        float life = mix(a.z, b.z, h);
        float age = 1.0 - life; // 0 = 针尖最前端，1 = 尾部完全消散
        float strength = mix(a.w, b.w, h);

        // 前细后开：针尖 0.005 -> 中后段张开到 0.088
        float openCurve = pow(clamp(age / 0.68, 0.0, 1.0), 0.72);
        float halfWidth = mix(0.005, 0.088, openCurve) * (0.75 + 0.35 * strength);

        // 能量包络：针尖立刻锋利起效，尾部平滑衰减合拢
        float fade = smoothstep(0.0, 0.04, life) * pow(life, 1.35);

        // 垂直于划痕方向的法向（把流体向划痕左右两侧推开）
        vec2 dir = toP / max(dist, 0.0008);

        // 排开场：裂口内部和边缘把流体向两侧推开
        float push = exp(-pow(dist / max(halfWidth * 1.45, 0.004), 2.0)) * fade * strength;
        // 针尖附近排开更集中锐利，后方排开更宽阔
        float pushAmp = mix(0.18, 0.62, openCurve);
        partOffset += dir * push * pushAmp;

        // 裂口内部（被划开的清澈缝隙）
        float inside = (1.0 - smoothstep(halfWidth * 0.32, halfWidth * 1.05, dist)) * fade * strength;
        cutOpen = max(cutOpen, inside);

        // 裂口两侧的水波隆起高光脊（V 形双唇）
        float lipWidth = max(halfWidth * 0.36, 0.005);
        float lip = exp(-pow((dist - halfWidth * 0.92) / lipWidth, 2.0)) * fade * strength;
        cutLip = max(cutLip, lip);

        // 针尖极细高光点
        if (i == 0) {
          float tip = exp(-dot(uvA - pa, uvA - pa) / (0.014 * 0.014)) * a.z * a.w;
          needleGlint = max(needleGlint, tip);
        }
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

  // 针尖划开的 V 形裂口：内部清透珠光白 + 两侧青蓝水波脊 + 针尖微光
  lightCol = mix(lightCol, vec3(0.998, 1.000, 1.000), cutOpen * 0.78);
  lightCol = mix(lightCol, vec3(0.220, 0.675, 0.985), cutLip * 0.42);
  lightCol = mix(lightCol, vec3(1.000, 1.000, 1.000), needleGlint * 0.65);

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

  // 暗色 V 形裂口：内部深邃清透 + 两侧电光青蓝水波脊 + 针尖亮锋
  darkCol = mix(darkCol, vec3(0.020, 0.040, 0.095), cutOpen * 0.72);
  darkCol += vec3(0.22, 0.68, 0.96) * cutLip * 0.52;
  darkCol += vec3(0.55, 0.85, 1.00) * needleGlint * 0.55;

  vec3 col = mix(lightCol, darkCol, u_dark);

  float bottomFade = smoothstep(0.0, 0.16, uv.y);
  vec3 edgeCol = mix(vec3(0.937, 0.965, 1.0), vec3(0.055, 0.082, 0.145), u_dark);
  col = mix(edgeCol, col, 0.65 + 0.35 * bottomFade);

  gl_FragColor = vec4(col, 1.0);
}
`,L=_({__name:`AuthShader`,props:{cursorWake:{type:Boolean,default:!0}},setup(e){let t=e,n=c(null),i=c(!1),o=0,s=null;return g(()=>{let e=n.value;if(!e||window.matchMedia(`(prefers-reduced-motion: reduce)`).matches)return;let r=e.getContext(`webgl`,{alpha:!1,antialias:!1,powerPreference:`low-power`});if(!r)return;let a=(e,t)=>{let n=r.createShader(e);return n?(r.shaderSource(n,t),r.compileShader(n),r.getShaderParameter(n,r.COMPILE_STATUS)?n:(r.deleteShader(n),null)):null},c=a(r.VERTEX_SHADER,F),l=a(r.FRAGMENT_SHADER,I);if(!c||!l)return;let u=r.createProgram();if(!u)return;if(r.attachShader(u,c),r.attachShader(u,l),r.linkProgram(u),!r.getProgramParameter(u,r.LINK_STATUS)){r.deleteProgram(u);return}let d=r.createBuffer();r.bindBuffer(r.ARRAY_BUFFER,d),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),r.STATIC_DRAW);let f=r.getAttribLocation(u,`a_pos`);r.enableVertexAttribArray(f),r.vertexAttribPointer(f,2,r.FLOAT,!1,0,0);let p=r.getUniformLocation(u,`u_time`),m=r.getUniformLocation(u,`u_res`),h=r.getUniformLocation(u,`u_mouse`),g=r.getUniformLocation(u,`u_dark`),_=r.getUniformLocation(u,`u_trail`),v=+!!document.documentElement.classList.contains(`dark`),y=v,b=.5,x=.5,S=.5,C=.5,w=!0,T=[],E=new Float32Array(96),D=-1,O=-1,k=()=>{let t=Math.min(window.devicePixelRatio||1,1.5),n=e.getBoundingClientRect(),i=Math.max(1,Math.floor(n.width*t)),a=Math.max(1,Math.floor(n.height*t));(e.width!==i||e.height!==a)&&(e.width=i,e.height=a,r.viewport(0,0,i,a))};k();let A=new ResizeObserver(k);A.observe(e);let j=new MutationObserver(()=>{v=+!!document.documentElement.classList.contains(`dark`)});j.observe(document.documentElement,{attributes:!0,attributeFilter:[`class`]});let M=new IntersectionObserver(e=>{w=e[0]?.isIntersecting??!0},{threshold:0});M.observe(e);let N=n=>{let r=e.getBoundingClientRect();if(r.width<=0||r.height<=0)return;let i=(n.clientX-r.left)/r.width,a=1-(n.clientY-r.top)/r.height;if(b=Math.max(0,Math.min(1,i)),x=Math.max(0,Math.min(1,a)),!t.cursorWake)return;if(i<0||i>1||a<0||a>1){D=-1,O=-1;return}let o=D<0?.02:Math.hypot(i-D,a-O);if(o>=.008||D<0){let e=Math.min(1,Math.max(.55,o*22));T.unshift({x:i,y:a,born:performance.now(),strength:e}),T.length>P&&(T.length=P),D=i,O=a}};window.addEventListener(`pointermove`,N,{passive:!0});let L=performance.now();r.useProgram(u);let R=n=>{if(o=requestAnimationFrame(R),w){y+=(v-y)*.08,S+=(b-S)*.06,C+=(x-C)*.06;for(let e=0;e<P;e++){let r=e*4,i=T[e];if(i&&t.cursorWake){let e=(n-i.born)/1150,t=e>=0&&e<1?1-e:0;E[r]=i.x,E[r+1]=i.y,E[r+2]=t,E[r+3]=i.strength}else E[r]=.5,E[r+1]=.5,E[r+2]=0,E[r+3]=0}r.uniform1f(p,(n-L)*.001),r.uniform2f(m,e.width,e.height),r.uniform2f(h,S,C),r.uniform1f(g,y),_&&r.uniform4fv(_,E),r.drawArrays(r.TRIANGLES,0,6),i.value||=!0}};o=requestAnimationFrame(R),s=()=>{cancelAnimationFrame(o),A.disconnect(),j.disconnect(),M.disconnect(),window.removeEventListener(`pointermove`,N),r.deleteBuffer(d),r.deleteProgram(u),r.deleteShader(c),r.deleteShader(l)}}),b(()=>{s?.(),s=null}),(e,t)=>(x(),a(`div`,N,[t[0]||=r(`div`,{class:`qg-shader-poster absolute inset-0`},null,-1),r(`canvas`,{ref_key:`canvasRef`,ref:n,"aria-hidden":`true`,class:C([`absolute inset-0 size-full transition-opacity duration-500`,i.value?`opacity-100`:`opacity-0`])},null,2)]))}}),R=f({default:()=>z}),z=S(L,[[`__scopeId`,`data-v-57cdc09e`]]),ee={"data-slot":`auth-page`,class:`grid min-h-screen grid-cols-1 bg-background-primary-default lg:grid-cols-[minmax(0,1.08fr)_minmax(440px,0.92fr)]`},te={class:`hidden p-4 lg:flex`},ne={class:`relative isolate flex w-full flex-col justify-between overflow-hidden rounded-3xl border border-border-button-default bg-accent-50 p-10 dark:bg-accent-950/60`},re={class:`relative z-10 flex items-center justify-between gap-3`},ie={class:`flex size-9 items-center justify-center rounded-xl bg-accent-600 text-body-semibold text-white shadow-xs`},ae={class:`flex flex-col`},oe={class:`text-body-semibold text-text-primary`},se={key:0,class:`text-caption-2-regular text-text-secondary`},ce={class:`relative z-10 my-auto flex max-w-lg flex-col gap-6 py-8`},le={class:`flex flex-col gap-3`},ue={class:`text-title-1-semibold leading-tight text-text-primary`},de={key:0},B={key:0,class:`text-body-regular text-text-secondary`},V={key:0,class:`flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default/85 p-5 shadow-xs backdrop-blur-md`},H={class:`flex items-center justify-between`},fe={class:`text-body-2-medium text-text-primary`},pe={class:`grid grid-cols-3 gap-3`},me={class:`text-caption-1-regular text-text-tertiary`},he={class:`text-headline-semibold tabular-nums text-text-primary`},ge={key:1,class:`relative z-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-caption-1-regular text-text-secondary`},_e={class:`flex flex-col justify-between px-6 py-6 sm:px-10`},ve={class:`flex items-center justify-between gap-3`},ye={class:`flex size-8 items-center justify-center rounded-lg bg-accent-600 text-body-2-semibold text-white`},be={class:`text-body-semibold text-text-primary`},xe={class:`flex items-center gap-2`},Se={class:`mx-auto flex w-full max-w-[384px] flex-col gap-6 py-8`},Ce={class:`flex flex-col gap-1.5`},U={class:`text-title-1-semibold text-text-primary`},we={key:0,class:`text-body-2-regular text-text-secondary`},Te={class:`relative`},Ee=[`aria-label`],De={class:`flex items-center justify-between gap-2`},Oe={class:`flex items-end gap-2`},ke={class:`min-w-0 flex-1`},Ae={class:`flex flex-col gap-1.5`},je={class:`grid grid-cols-2 gap-2.5`},Me={key:1,class:`text-center text-caption-1-regular text-text-tertiary`},Ne={class:`flex flex-wrap items-center justify-between gap-2 text-caption-1-regular text-text-tertiary`},Pe={class:`flex items-center gap-4`},W=_({__name:`AuthPage`,props:{brand:{default:()=>({mark:`Q`,name:`Qiguan UI`,sub:`Vue 3 + Tailwind v4 组件库`,badge:`源码级`})},headline:{default:`为开发与 AI 而生的
B 端 Vue 3 设计系统`},description:{default:`组件源码直接复制到你的项目，一套语义 Token 自动适配深浅主题，覆盖台账、审批、看板与表单全场景。`},highlightsTitle:{default:`Qiguan UI · 核心资产`},highlightsStatus:{default:`开箱即用`},highlights:{default:()=>[]},trustItems:{default:()=>[{icon:`QiArchive`,label:`源码归你所有 · 零运行时锁定`},{icon:`QiRectangleKeyboard`,label:`原生支持 llms.txt 智能体接入`},{icon:`QiCircleCheck`,label:`基于 Reka UI · 无障碍就绪`}]},title:{default:`欢迎登录`},subtitle:{default:`输入企业账号或手机号进入运营控制台`},modes:{default:()=>[`password`,`sms`,`sso`]},providers:{default:()=>[{id:`wecom`,label:`企业微信`,icon:`QiCircleUser`},{id:`feishu`,label:`飞书登录`,icon:`QiMail`}]},loading:{type:Boolean,default:!1},showShader:{type:Boolean,default:!0},cursorWake:{type:Boolean,default:!0},showForgotPassword:{type:Boolean,default:!0},showRegister:{type:Boolean,default:!0},defaultAccount:{default:``},defaultPassword:{default:``},defaultPhone:{default:``},defaultTenant:{default:``},copyright:{default:`© 2026 Qiguan UI`}},emits:[`submit`,`send-code`,`provider-login`,`forgot-password`,`register`],setup(f,{emit:g}){let _=f,S=g,N={password:`账号密码`,sms:`验证码登录`,sso:`企业 SSO`},P=u(()=>_.modes.map(e=>({value:e,label:N[e]}))),F=c(_.modes[0]??`password`),I=c(_.defaultAccount),L=c(_.defaultPassword),R=c(!1),W=c(!0),G=c(_.defaultPhone),K=c(``),q=c(0),J=null,Y=c(_.defaultTenant),X=c(!1),Z=c(_.defaultAccount),Q=u(()=>_.headline.split(`
`));function Fe(){q.value>0||(S(`send-code`,G.value),q.value=60,J=window.setInterval(()=>{--q.value,q.value<=0&&J!==null&&(window.clearInterval(J),J=null)},1e3))}b(()=>{J!==null&&window.clearInterval(J)});function $(){let e=F.value;e===`password`?S(`submit`,{mode:e,account:I.value,password:L.value,remember:W.value}):e===`sms`?S(`submit`,{mode:e,phone:G.value,otp:K.value}):S(`submit`,{mode:e,tenant:Y.value})}function Ie(){S(`forgot-password`,Z.value),X.value=!1}return(c,u)=>(x(),a(`div`,ee,[r(`aside`,te,[r(`div`,ne,[f.showShader?(x(),o(z,{key:0,"cursor-wake":f.cursorWake},null,8,[`cursor-wake`])):w(``,!0),r(`div`,re,[(x(),o(T(f.brand.href?`a`:`div`),{href:f.brand.href,class:`flex items-center gap-2.5`},{default:y(()=>[r(`span`,ie,d(f.brand.mark??f.brand.name.slice(0,1)),1),r(`div`,ae,[r(`span`,oe,d(f.brand.name),1),f.brand.sub?(x(),a(`span`,se,d(f.brand.sub),1)):w(``,!0)])]),_:1},8,[`href`])),f.brand.badge?(x(),o(j,{key:0,size:`sm`,color:`blue`},{default:y(()=>[p(d(f.brand.badge),1)]),_:1})):w(``,!0)]),r(`div`,ce,[r(`div`,le,[r(`h2`,ue,[(x(!0),a(i,null,v(Q.value,(e,t)=>(x(),a(i,{key:t},[p(d(e),1),t<Q.value.length-1?(x(),a(`br`,de)):w(``,!0)],64))),128))]),f.description?(x(),a(`p`,B,d(f.description),1)):w(``,!0)]),m(c.$slots,`brand-extra`,{},()=>[f.highlights.length>0?(x(),a(`div`,V,[r(`div`,H,[r(`span`,fe,d(f.highlightsTitle),1),f.highlightsStatus?(x(),o(j,{key:0,size:`xs`,color:`lime`},{default:y(()=>[p(d(f.highlightsStatus),1)]),_:1})):w(``,!0)]),r(`div`,pe,[(x(!0),a(i,null,v(f.highlights,e=>(x(),a(`div`,{key:e.label,class:`flex flex-col gap-1 rounded-xl border border-separator-border bg-background-primary-default/90 p-3`},[r(`span`,me,d(e.label),1),r(`span`,he,d(e.value),1),e.hint?(x(),a(`span`,{key:0,class:C(n(t)(`text-caption-2-medium`,e.tone===`lime`?`text-status-lime-text`:e.tone===`accent`?`text-accent-600 dark:text-accent-400`:`text-text-secondary`))},d(e.hint),3)):w(``,!0)]))),128))])])):w(``,!0)])]),f.trustItems.length>0?(x(),a(`div`,ge,[(x(!0),a(i,null,v(f.trustItems,t=>(x(),a(`span`,{key:t.label,class:`inline-flex items-center gap-1.5`},[s(e,{name:t.icon,cls:`size-3.5 text-accent-600 dark:text-accent-400`},null,8,[`name`]),p(` `+d(t.label),1)]))),128))])):w(``,!0)])]),r(`main`,_e,[r(`header`,ve,[(x(),o(T(f.brand.href?`a`:`div`),{href:f.brand.href,class:`flex items-center gap-2 lg:invisible`},{default:y(()=>[r(`span`,ye,d(f.brand.mark??f.brand.name.slice(0,1)),1),r(`span`,be,d(f.brand.name),1)]),_:1},8,[`href`])),r(`div`,xe,[m(c.$slots,`header-actions`)])]),r(`section`,Se,[r(`div`,Ce,[r(`h1`,U,d(f.title),1),f.subtitle?(x(),a(`p`,we,d(f.subtitle),1)):w(``,!0)]),s(E,{modelValue:F.value,"onUpdate:modelValue":u[8]||=e=>F.value=e,tabs:P.value},{password:y(()=>[r(`form`,{class:`flex flex-col gap-4 pt-1`,onSubmit:l($,[`prevent`])},[s(D,{modelValue:I.value,"onUpdate:modelValue":u[0]||=e=>I.value=e,label:`企业邮箱 / 账号`,"leading-icon":`QiMail`,placeholder:`name@company.com`,autocomplete:`username`},null,8,[`modelValue`]),r(`div`,Te,[s(D,{modelValue:L.value,"onUpdate:modelValue":u[1]||=e=>L.value=e,label:`登录密码`,type:R.value?`text`:`password`,"leading-icon":`QiLock`,placeholder:`请输入登录密码`,autocomplete:`current-password`},null,8,[`modelValue`,`type`]),r(`button`,{type:`button`,"aria-label":R.value?`隐藏密码`:`显示密码`,class:`absolute right-2.5 top-[30px] flex size-7 cursor-pointer items-center justify-center rounded-md text-foreground-icon-tertiary transition-colors hover:text-text-primary`,onClick:u[2]||=e=>R.value=!R.value},[s(e,{name:R.value?`QiEyeOff`:`QiEye`,cls:`size-4`},null,8,[`name`])],8,Ee)]),r(`div`,De,[s(A,{modelValue:W.value,"onUpdate:modelValue":u[3]||=e=>W.value=e},{default:y(()=>[...u[13]||=[p(`7 天内免登录`,-1)]]),_:1},8,[`modelValue`]),f.showForgotPassword?(x(),a(`button`,{key:0,type:`button`,class:`cursor-pointer text-body-2-medium text-accent-600 hover:underline dark:text-accent-400`,onClick:u[4]||=e=>X.value=!0},` 忘记密码？ `)):w(``,!0)]),s(h,{type:`submit`,class:`mt-1 w-full`,disabled:f.loading},{default:y(()=>[p(d(f.loading?`正在验证身份…`:`登录控制台`),1)]),_:1},8,[`disabled`])],32)]),sms:y(()=>[r(`form`,{class:`flex flex-col gap-4 pt-1`,onSubmit:l($,[`prevent`])},[r(`div`,Oe,[r(`div`,ke,[s(D,{modelValue:G.value,"onUpdate:modelValue":u[5]||=e=>G.value=e,label:`企业绑定手机号`,"leading-icon":`QiUser`,placeholder:`请输入 11 位手机号`},null,8,[`modelValue`])]),s(h,{variant:`secondary`,class:`shrink-0`,disabled:q.value>0,onClick:Fe},{default:y(()=>[p(d(q.value>0?`${q.value}s 后重发`:`获取验证码`),1)]),_:1},8,[`disabled`])]),r(`div`,Ae,[u[14]||=r(`span`,{class:`text-body-medium text-text-primary`},`6 位短信验证码`,-1),s(O,{modelValue:K.value,"onUpdate:modelValue":u[6]||=e=>K.value=e,length:6,"group-every":3,"aria-label":`短信验证码`,onComplete:$},null,8,[`modelValue`]),u[15]||=r(`span`,{class:`pt-1 text-caption-1-regular text-text-tertiary`},` 输入完整 6 位验证码后将自动提交校验 `,-1)]),s(h,{type:`submit`,class:`mt-1 w-full`,disabled:f.loading},{default:y(()=>[p(d(f.loading?`正在校验…`:`验证并登录`),1)]),_:1},8,[`disabled`])],32)]),sso:y(()=>[r(`form`,{class:`flex flex-col gap-4 pt-1`,onSubmit:l($,[`prevent`])},[s(D,{modelValue:Y.value,"onUpdate:modelValue":u[7]||=e=>Y.value=e,label:`企业租户编码`,"leading-icon":`QiArchive`,placeholder:`例如：qiguan-east`,hint:`将跳转至您所在企业的统一身份认证中心（IdP）完成登录`},null,8,[`modelValue`]),s(h,{type:`submit`,class:`mt-1 w-full`,"trailing-icon":`QiArrowRight`,disabled:f.loading},{default:y(()=>[p(d(f.loading?`正在跳转 IdP…`:`前往企业单点登录`),1)]),_:1},8,[`disabled`])],32)]),_:1},8,[`modelValue`,`tabs`]),f.providers.length>0?(x(),a(i,{key:0},[s(k,null,{default:y(()=>[...u[16]||=[p(`或使用企业协作账号`,-1)]]),_:1}),r(`div`,je,[(x(!0),a(i,null,v(f.providers,e=>(x(),o(h,{key:e.id,variant:`secondary`,"leading-icon":e.icon,onClick:t=>S(`provider-login`,e.id)},{default:y(()=>[p(d(e.label),1)]),_:2},1032,[`leading-icon`,`onClick`]))),128))])],64)):w(``,!0),f.showRegister?(x(),a(`p`,Me,[u[17]||=p(` 还没有企业空间？ `,-1),r(`button`,{type:`button`,class:`cursor-pointer font-medium text-accent-600 hover:underline dark:text-accent-400`,onClick:u[9]||=e=>S(`register`)},` 申请开通试用 `)])):w(``,!0)]),r(`footer`,Ne,[r(`span`,null,d(f.copyright),1),r(`div`,Pe,[m(c.$slots,`footer-links`)])])]),s(M,{open:X.value,"onUpdate:open":u[12]||=e=>X.value=e,title:`重置登录密码`,description:`输入绑定的企业邮箱，我们将发送一封 15 分钟内有效的密码重置链接。`,size:`sm`},{footer:y(()=>[s(h,{variant:`secondary`,onClick:u[11]||=e=>X.value=!1},{default:y(()=>[...u[18]||=[p(`取消`,-1)]]),_:1}),s(h,{variant:`primary`,onClick:Ie},{default:y(()=>[...u[19]||=[p(`发送重置链接`,-1)]]),_:1})]),default:y(()=>[s(D,{modelValue:Z.value,"onUpdate:modelValue":u[10]||=e=>Z.value=e,label:`企业邮箱`,"leading-icon":`QiMail`,placeholder:`name@company.com`},null,8,[`modelValue`])]),_:1},8,[`open`])]))}}),G=f({default:()=>K}),K=W;export{G as n,R as r,K as t};