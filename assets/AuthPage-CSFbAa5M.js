import{$t as e,At as t,Bt as n,Ft as r,It as i,Jt as a,Lt as o,Nt as s,Pt as c,Qt as l,Ut as u,Vt as d,Xt as f,Yt as p,fn as m,gn as h,kt as g,pn as _,sn as v,tn as y,un as b}from"./vendor-reka-BeLN_CfF.js";import{f as x,l as S,o as C,u as w}from"./index-D3GEG6ZF.js";import{t as T}from"./Tabs-tHF1XMO3.js";import{t as E}from"./Input-ClnSiy_l.js";import{t as D}from"./InputOtp-Cil72Ew9.js";import{t as O}from"./Checkbox-BCACFSnH.js";import{t as k}from"./Divider-Cxfb8Vd0.js";import{t as A}from"./Chip-C9JWiAxY.js";import{t as j}from"./Modal-L62t54P8.js";var M={"aria-hidden":`true`,class:`pointer-events-none absolute inset-0 z-0 overflow-hidden select-none`},N=24,P=`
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
`,I=C(u({__name:`AuthShader`,props:{cursorWake:{type:Boolean,default:!0}},setup(e){let t=e,n=b(null),r=b(!1),i=0,s=null;return p(()=>{let e=n.value;if(!e||window.matchMedia(`(prefers-reduced-motion: reduce)`).matches)return;let a=e.getContext(`webgl`,{alpha:!1,antialias:!1,powerPreference:`low-power`});if(!a)return;let o=(e,t)=>{let n=a.createShader(e);return n?(a.shaderSource(n,t),a.compileShader(n),a.getShaderParameter(n,a.COMPILE_STATUS)?n:(a.deleteShader(n),null)):null},c=o(a.VERTEX_SHADER,P),l=o(a.FRAGMENT_SHADER,F);if(!c||!l)return;let u=a.createProgram();if(!u)return;if(a.attachShader(u,c),a.attachShader(u,l),a.linkProgram(u),!a.getProgramParameter(u,a.LINK_STATUS)){a.deleteProgram(u);return}let d=a.createBuffer();a.bindBuffer(a.ARRAY_BUFFER,d),a.bufferData(a.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),a.STATIC_DRAW);let f=a.getAttribLocation(u,`a_pos`);a.enableVertexAttribArray(f),a.vertexAttribPointer(f,2,a.FLOAT,!1,0,0);let p=a.getUniformLocation(u,`u_time`),m=a.getUniformLocation(u,`u_res`),h=a.getUniformLocation(u,`u_mouse`),g=a.getUniformLocation(u,`u_dark`),_=a.getUniformLocation(u,`u_trail`),v=+!!document.documentElement.classList.contains(`dark`),y=v,b=.5,x=.5,S=.5,C=.5,w=!0,T=[],E=new Float32Array(96),D=-1,O=-1,k=()=>{let t=Math.min(window.devicePixelRatio||1,1.5),n=e.getBoundingClientRect(),r=Math.max(1,Math.floor(n.width*t)),i=Math.max(1,Math.floor(n.height*t));(e.width!==r||e.height!==i)&&(e.width=r,e.height=i,a.viewport(0,0,r,i))};k();let A=new ResizeObserver(k);A.observe(e);let j=new MutationObserver(()=>{v=+!!document.documentElement.classList.contains(`dark`)});j.observe(document.documentElement,{attributes:!0,attributeFilter:[`class`]});let M=new IntersectionObserver(e=>{w=e[0]?.isIntersecting??!0},{threshold:0});M.observe(e);let I=n=>{let r=e.getBoundingClientRect();if(r.width<=0||r.height<=0)return;let i=(n.clientX-r.left)/r.width,a=1-(n.clientY-r.top)/r.height;if(b=Math.max(0,Math.min(1,i)),x=Math.max(0,Math.min(1,a)),!t.cursorWake)return;if(i<0||i>1||a<0||a>1){D=-1,O=-1;return}let o=D<0?.02:Math.hypot(i-D,a-O);if(o>=.008||D<0){let e=Math.min(1,Math.max(.55,o*22));T.unshift({x:i,y:a,born:performance.now(),strength:e}),T.length>N&&(T.length=N),D=i,O=a}};window.addEventListener(`pointermove`,I,{passive:!0});let L=performance.now();a.useProgram(u);let R=n=>{if(i=requestAnimationFrame(R),w){y+=(v-y)*.08,S+=(b-S)*.06,C+=(x-C)*.06;for(let e=0;e<N;e++){let r=e*4,i=T[e];if(i&&t.cursorWake){let e=(n-i.born)/1150,t=e>=0&&e<1?1-e:0;E[r]=i.x,E[r+1]=i.y,E[r+2]=t,E[r+3]=i.strength}else E[r]=.5,E[r+1]=.5,E[r+2]=0,E[r+3]=0}a.uniform1f(p,(n-L)*.001),a.uniform2f(m,e.width,e.height),a.uniform2f(h,S,C),a.uniform1f(g,y),_&&a.uniform4fv(_,E),a.drawArrays(a.TRIANGLES,0,6),r.value||=!0}};i=requestAnimationFrame(R),s=()=>{cancelAnimationFrame(i),A.disconnect(),j.disconnect(),M.disconnect(),window.removeEventListener(`pointermove`,I),a.deleteBuffer(d),a.deleteProgram(u),a.deleteShader(c),a.deleteShader(l)}}),a(()=>{s?.(),s=null}),(e,t)=>(f(),o(`div`,M,[t[0]||=c(`div`,{class:`qg-shader-poster absolute inset-0`},null,-1),c(`canvas`,{ref_key:`canvasRef`,ref:n,"aria-hidden":`true`,class:_([`absolute inset-0 size-full transition-opacity duration-500`,r.value?`opacity-100`:`opacity-0`])},null,2)]))}}),[[`__scopeId`,`data-v-3b52334c`]]),L={"data-slot":`auth-page`,class:`grid min-h-screen grid-cols-1 bg-background-primary-default lg:grid-cols-[minmax(0,1.08fr)_minmax(440px,0.92fr)]`},R={class:`hidden p-4 lg:flex`},ee={class:`relative isolate flex w-full flex-col justify-between overflow-hidden rounded-3xl border border-border-button-default bg-accent-50 p-10 dark:bg-accent-950/60`},te={class:`relative z-10 flex items-center justify-between gap-3`},ne={class:`flex size-9 items-center justify-center rounded-xl bg-accent-600 text-body-semibold text-white shadow-xs`},re={class:`flex flex-col`},ie={class:`text-body-semibold text-text-primary`},ae={key:0,class:`text-caption-2-regular text-text-secondary`},oe={class:`relative z-10 my-auto flex max-w-lg flex-col gap-6 py-8`},se={class:`flex flex-col gap-3`},ce={class:`text-title-1-semibold leading-tight text-text-primary`},le={key:0},ue={key:0,class:`text-body-regular text-text-secondary`},de={key:0,class:`flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default/85 p-5 shadow-xs backdrop-blur-md`},fe={class:`flex items-center justify-between`},pe={class:`text-body-2-medium text-text-primary`},me={class:`grid grid-cols-3 gap-3`},z={class:`text-caption-1-regular text-text-tertiary`},he={class:`text-headline-semibold tabular-nums text-text-primary`},ge={key:1,class:`relative z-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-caption-1-regular text-text-secondary`},_e={class:`flex flex-col justify-between px-6 py-6 sm:px-10`},ve={class:`flex items-center justify-between gap-3`},ye={class:`flex size-8 items-center justify-center rounded-lg bg-accent-600 text-body-2-semibold text-white`},be={class:`text-body-semibold text-text-primary`},xe={class:`flex items-center gap-2`},Se={class:`mx-auto flex w-full max-w-[384px] flex-col gap-6 py-8`},Ce={class:`flex flex-col gap-1.5`},we={class:`text-title-1-semibold text-text-primary`},Te={key:0,class:`text-body-2-regular text-text-secondary`},Ee={class:`relative`},De=[`aria-label`],B={class:`flex items-center justify-between gap-2`},Oe={class:`flex items-end gap-2`},ke={class:`min-w-0 flex-1`},Ae={class:`flex flex-col gap-1.5`},je={class:`grid grid-cols-2 gap-2.5`},Me={key:1,class:`text-center text-caption-1-regular text-text-tertiary`},Ne={class:`flex flex-wrap items-center justify-between gap-2 text-caption-1-regular text-text-tertiary`},Pe={class:`flex items-center gap-4`},V=u({__name:`AuthPage`,props:{brand:{default:()=>({mark:`Q`,name:`Qiguan UI`,sub:`Vue 3 + Tailwind v4 组件库`,badge:`源码级`})},headline:{default:`为开发与 AI 而生的
B 端 Vue 3 设计系统`},description:{default:`组件源码直接复制到你的项目，一套语义 Token 自动适配深浅主题，覆盖台账、审批、看板与表单全场景。`},highlightsTitle:{default:`Qiguan UI · 核心资产`},highlightsStatus:{default:`开箱即用`},highlights:{default:()=>[]},trustItems:{default:()=>[{icon:`QiArchive`,label:`源码归你所有 · 零运行时锁定`},{icon:`QiRectangleKeyboard`,label:`原生支持 llms.txt 智能体接入`},{icon:`QiCircleCheck`,label:`基于 Reka UI · 无障碍就绪`}]},title:{default:`欢迎登录`},subtitle:{default:`输入企业账号或手机号进入运营控制台`},modes:{default:()=>[`password`,`sms`,`sso`]},providers:{default:()=>[{id:`wecom`,label:`企业微信`,icon:`QiCircleUser`},{id:`feishu`,label:`飞书登录`,icon:`QiMail`}]},loading:{type:Boolean,default:!1},showShader:{type:Boolean,default:!0},cursorWake:{type:Boolean,default:!0},showForgotPassword:{type:Boolean,default:!0},showRegister:{type:Boolean,default:!0},defaultAccount:{default:``},defaultPassword:{default:``},defaultPhone:{default:``},defaultTenant:{default:``},copyright:{default:`© 2026 Qiguan UI`}},emits:[`submit`,`send-code`,`provider-login`,`forgot-password`,`register`],setup(u,{emit:p}){let C=u,M=p,N={password:`账号密码`,sms:`验证码登录`,sso:`企业 SSO`},P=s(()=>C.modes.map(e=>({value:e,label:N[e]}))),F=b(C.modes[0]??`password`),V=b(C.defaultAccount),H=b(C.defaultPassword),U=b(!1),W=b(!0),G=b(C.defaultPhone),K=b(``),q=b(0),J=null,Y=b(C.defaultTenant),X=b(!1),Z=b(C.defaultAccount),Q=s(()=>C.headline.split(`
`));function Fe(){q.value>0||(M(`send-code`,G.value),q.value=60,J=window.setInterval(()=>{--q.value,q.value<=0&&J!==null&&(window.clearInterval(J),J=null)},1e3))}a(()=>{J!==null&&window.clearInterval(J)});function $(){let e=F.value;e===`password`?M(`submit`,{mode:e,account:V.value,password:H.value,remember:W.value}):e===`sms`?M(`submit`,{mode:e,phone:G.value,otp:K.value}):M(`submit`,{mode:e,tenant:Y.value})}function Ie(){M(`forgot-password`,Z.value),X.value=!1}return(a,s)=>(f(),o(`div`,L,[c(`aside`,R,[c(`div`,ee,[u.showShader?(f(),r(I,{key:0,"cursor-wake":u.cursorWake},null,8,[`cursor-wake`])):i(``,!0),c(`div`,te,[(f(),r(y(u.brand.href?`a`:`div`),{href:u.brand.href,class:`flex items-center gap-2.5`},{default:v(()=>[c(`span`,ne,h(u.brand.mark??u.brand.name.slice(0,1)),1),c(`div`,re,[c(`span`,ie,h(u.brand.name),1),u.brand.sub?(f(),o(`span`,ae,h(u.brand.sub),1)):i(``,!0)])]),_:1},8,[`href`])),u.brand.badge?(f(),r(A,{key:0,size:`sm`,color:`blue`},{default:v(()=>[n(h(u.brand.badge),1)]),_:1})):i(``,!0)]),c(`div`,oe,[c(`div`,se,[c(`h2`,ce,[(f(!0),o(t,null,l(Q.value,(e,r)=>(f(),o(t,{key:r},[n(h(e),1),r<Q.value.length-1?(f(),o(`br`,le)):i(``,!0)],64))),128))]),u.description?(f(),o(`p`,ue,h(u.description),1)):i(``,!0)]),e(a.$slots,`brand-extra`,{},()=>[u.highlights.length>0?(f(),o(`div`,de,[c(`div`,fe,[c(`span`,pe,h(u.highlightsTitle),1),u.highlightsStatus?(f(),r(A,{key:0,size:`xs`,color:`lime`},{default:v(()=>[n(h(u.highlightsStatus),1)]),_:1})):i(``,!0)]),c(`div`,me,[(f(!0),o(t,null,l(u.highlights,e=>(f(),o(`div`,{key:e.label,class:`flex flex-col gap-1 rounded-xl border border-separator-border bg-background-primary-default/90 p-3`},[c(`span`,z,h(e.label),1),c(`span`,he,h(e.value),1),e.hint?(f(),o(`span`,{key:0,class:_(m(x)(`text-caption-2-medium`,e.tone===`lime`?`text-status-lime-text`:e.tone===`accent`?`text-accent-600 dark:text-accent-400`:`text-text-secondary`))},h(e.hint),3)):i(``,!0)]))),128))])])):i(``,!0)])]),u.trustItems.length>0?(f(),o(`div`,ge,[(f(!0),o(t,null,l(u.trustItems,e=>(f(),o(`span`,{key:e.label,class:`inline-flex items-center gap-1.5`},[d(w,{name:e.icon,cls:`size-3.5 text-accent-600 dark:text-accent-400`},null,8,[`name`]),n(` `+h(e.label),1)]))),128))])):i(``,!0)])]),c(`main`,_e,[c(`header`,ve,[(f(),r(y(u.brand.href?`a`:`div`),{href:u.brand.href,class:`flex items-center gap-2 lg:invisible`},{default:v(()=>[c(`span`,ye,h(u.brand.mark??u.brand.name.slice(0,1)),1),c(`span`,be,h(u.brand.name),1)]),_:1},8,[`href`])),c(`div`,xe,[e(a.$slots,`header-actions`)])]),c(`section`,Se,[c(`div`,Ce,[c(`h1`,we,h(u.title),1),u.subtitle?(f(),o(`p`,Te,h(u.subtitle),1)):i(``,!0)]),d(T,{modelValue:F.value,"onUpdate:modelValue":s[8]||=e=>F.value=e,tabs:P.value},{password:v(()=>[c(`form`,{class:`flex flex-col gap-4 pt-1`,onSubmit:g($,[`prevent`])},[d(E,{modelValue:V.value,"onUpdate:modelValue":s[0]||=e=>V.value=e,label:`企业邮箱 / 账号`,"leading-icon":`QiMail`,placeholder:`name@company.com`,autocomplete:`username`},null,8,[`modelValue`]),c(`div`,Ee,[d(E,{modelValue:H.value,"onUpdate:modelValue":s[1]||=e=>H.value=e,label:`登录密码`,type:U.value?`text`:`password`,"leading-icon":`QiLock`,placeholder:`请输入登录密码`,autocomplete:`current-password`},null,8,[`modelValue`,`type`]),c(`button`,{type:`button`,"aria-label":U.value?`隐藏密码`:`显示密码`,class:`absolute right-2.5 top-[30px] flex size-7 cursor-pointer items-center justify-center rounded-md text-foreground-icon-tertiary transition-colors hover:text-text-primary`,onClick:s[2]||=e=>U.value=!U.value},[d(w,{name:U.value?`QiEyeOff`:`QiEye`,cls:`size-4`},null,8,[`name`])],8,De)]),c(`div`,B,[d(O,{modelValue:W.value,"onUpdate:modelValue":s[3]||=e=>W.value=e},{default:v(()=>[...s[13]||=[n(`7 天内免登录`,-1)]]),_:1},8,[`modelValue`]),u.showForgotPassword?(f(),o(`button`,{key:0,type:`button`,class:`cursor-pointer text-body-2-medium text-accent-600 hover:underline dark:text-accent-400`,onClick:s[4]||=e=>X.value=!0},` 忘记密码？ `)):i(``,!0)]),d(S,{type:`submit`,class:`mt-1 w-full`,disabled:u.loading},{default:v(()=>[n(h(u.loading?`正在验证身份…`:`登录控制台`),1)]),_:1},8,[`disabled`])],32)]),sms:v(()=>[c(`form`,{class:`flex flex-col gap-4 pt-1`,onSubmit:g($,[`prevent`])},[c(`div`,Oe,[c(`div`,ke,[d(E,{modelValue:G.value,"onUpdate:modelValue":s[5]||=e=>G.value=e,label:`企业绑定手机号`,"leading-icon":`QiUser`,placeholder:`请输入 11 位手机号`},null,8,[`modelValue`])]),d(S,{variant:`secondary`,class:`shrink-0`,disabled:q.value>0,onClick:Fe},{default:v(()=>[n(h(q.value>0?`${q.value}s 后重发`:`获取验证码`),1)]),_:1},8,[`disabled`])]),c(`div`,Ae,[s[14]||=c(`span`,{class:`text-body-medium text-text-primary`},`6 位短信验证码`,-1),d(D,{modelValue:K.value,"onUpdate:modelValue":s[6]||=e=>K.value=e,length:6,"group-every":3,"aria-label":`短信验证码`,onComplete:$},null,8,[`modelValue`]),s[15]||=c(`span`,{class:`pt-1 text-caption-1-regular text-text-tertiary`},` 输入完整 6 位验证码后将自动提交校验 `,-1)]),d(S,{type:`submit`,class:`mt-1 w-full`,disabled:u.loading},{default:v(()=>[n(h(u.loading?`正在校验…`:`验证并登录`),1)]),_:1},8,[`disabled`])],32)]),sso:v(()=>[c(`form`,{class:`flex flex-col gap-4 pt-1`,onSubmit:g($,[`prevent`])},[d(E,{modelValue:Y.value,"onUpdate:modelValue":s[7]||=e=>Y.value=e,label:`企业租户编码`,"leading-icon":`QiArchive`,placeholder:`例如：qiguan-east`,hint:`将跳转至您所在企业的统一身份认证中心（IdP）完成登录`},null,8,[`modelValue`]),d(S,{type:`submit`,class:`mt-1 w-full`,"trailing-icon":`QiArrowRight`,disabled:u.loading},{default:v(()=>[n(h(u.loading?`正在跳转 IdP…`:`前往企业单点登录`),1)]),_:1},8,[`disabled`])],32)]),_:1},8,[`modelValue`,`tabs`]),u.providers.length>0?(f(),o(t,{key:0},[d(k,null,{default:v(()=>[...s[16]||=[n(`或使用企业协作账号`,-1)]]),_:1}),c(`div`,je,[(f(!0),o(t,null,l(u.providers,e=>(f(),r(S,{key:e.id,variant:`secondary`,"leading-icon":e.icon,onClick:t=>M(`provider-login`,e.id)},{default:v(()=>[n(h(e.label),1)]),_:2},1032,[`leading-icon`,`onClick`]))),128))])],64)):i(``,!0),u.showRegister?(f(),o(`p`,Me,[s[17]||=n(` 还没有企业空间？ `,-1),c(`button`,{type:`button`,class:`cursor-pointer font-medium text-accent-600 hover:underline dark:text-accent-400`,onClick:s[9]||=e=>M(`register`)},` 申请开通试用 `)])):i(``,!0)]),c(`footer`,Ne,[c(`span`,null,h(u.copyright),1),c(`div`,Pe,[e(a.$slots,`footer-links`)])])]),d(j,{open:X.value,"onUpdate:open":s[12]||=e=>X.value=e,title:`重置登录密码`,description:`输入绑定的企业邮箱，我们将发送一封 15 分钟内有效的密码重置链接。`,size:`sm`},{footer:v(()=>[d(S,{variant:`secondary`,onClick:s[11]||=e=>X.value=!1},{default:v(()=>[...s[18]||=[n(`取消`,-1)]]),_:1}),d(S,{variant:`primary`,onClick:Ie},{default:v(()=>[...s[19]||=[n(`发送重置链接`,-1)]]),_:1})]),default:v(()=>[d(E,{modelValue:Z.value,"onUpdate:modelValue":s[10]||=e=>Z.value=e,label:`企业邮箱`,"leading-icon":`QiMail`,placeholder:`name@company.com`},null,8,[`modelValue`])]),_:1},8,[`open`])]))}});export{V as t};