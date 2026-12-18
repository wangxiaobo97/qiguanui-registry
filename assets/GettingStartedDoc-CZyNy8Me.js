import{$t as e,Ft as t,Ht as n,It as r,Rt as i,Vt as a,Wt as o,Xt as s,Yt as c,Zt as l,_n as u,cn as d,dn as f,jt as p,mn as m,pn as h}from"./vendor-reka-CL2tt76H.js";import{t as g}from"./GuidePage-CY5hyoFQ.js";import{t as _}from"./DocSection-C-B3u4Un.js";import{t as v}from"./CodeBlock-CB98XuxU.js";import{c as y,f as b}from"./index-DIeE3G62.js";import{t as x}from"./data-BDnbGUCs.js";var S={"aria-hidden":`true`,class:`pointer-events-none absolute inset-0 z-0 overflow-hidden select-none`},C=`
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`,w=`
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
`,T=y(o({__name:`HeroShader`,setup(e){let n=f(null),r=f(!1),a=0,o=null;return s(()=>{let e=n.value;if(!e||window.matchMedia(`(prefers-reduced-motion: reduce)`).matches)return;let t=e.getContext(`webgl`,{alpha:!1,antialias:!1,powerPreference:`low-power`});if(!t)return;let i=(e,n)=>{let r=t.createShader(e);return r?(t.shaderSource(r,n),t.compileShader(r),t.getShaderParameter(r,t.COMPILE_STATUS)?r:(t.deleteShader(r),null)):null},s=i(t.VERTEX_SHADER,C),c=i(t.FRAGMENT_SHADER,w);if(!s||!c)return;let l=t.createProgram();if(!l)return;if(t.attachShader(l,s),t.attachShader(l,c),t.linkProgram(l),!t.getProgramParameter(l,t.LINK_STATUS)){t.deleteProgram(l);return}let u=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,u),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),t.STATIC_DRAW);let d=t.getAttribLocation(l,`a_pos`);t.enableVertexAttribArray(d),t.vertexAttribPointer(d,2,t.FLOAT,!1,0,0);let f=t.getUniformLocation(l,`u_time`),p=t.getUniformLocation(l,`u_res`),m=t.getUniformLocation(l,`u_mouse`),h=t.getUniformLocation(l,`u_dark`),g=+!!document.documentElement.classList.contains(`dark`),_=g,v=.5,y=.5,b=.5,x=.5,S=!0,T=()=>{let n=e.getBoundingClientRect(),r=Math.min(window.devicePixelRatio||1,1.5),i=Math.max(1,Math.round(n.width*r)),a=Math.max(1,Math.round(n.height*r));(e.width!==i||e.height!==a)&&(e.width=i,e.height=a,t.viewport(0,0,i,a))},E=new ResizeObserver(T);E.observe(e),T();let D=new MutationObserver(()=>{g=+!!document.documentElement.classList.contains(`dark`)});D.observe(document.documentElement,{attributes:!0,attributeFilter:[`class`]});let O=new IntersectionObserver(e=>{S=e[0]?.isIntersecting??!0},{threshold:0});O.observe(e);let k=t=>{let n=e.getBoundingClientRect();n.width&&n.height&&(v=Math.min(1,Math.max(0,(t.clientX-n.left)/n.width)),y=Math.min(1,Math.max(0,1-(t.clientY-n.top)/n.height)))};window.addEventListener(`pointermove`,k,{passive:!0});let A=performance.now();t.useProgram(l);let j=n=>{a=requestAnimationFrame(j),S&&(_+=(g-_)*.08,b+=(v-b)*.06,x+=(y-x)*.06,t.uniform1f(f,(n-A)*.001),t.uniform2f(p,e.width,e.height),t.uniform2f(m,b,x),t.uniform1f(h,_),t.drawArrays(t.TRIANGLES,0,6),r.value||=!0)};a=requestAnimationFrame(j),o=()=>{cancelAnimationFrame(a),E.disconnect(),D.disconnect(),O.disconnect(),window.removeEventListener(`pointermove`,k),t.deleteBuffer(u),t.deleteProgram(l),t.deleteShader(s),t.deleteShader(c)}}),c(()=>{o?.(),o=null}),(e,a)=>(l(),i(`div`,S,[a[0]||=t(`div`,{class:`qg-shader-poster absolute inset-0`},null,-1),t(`canvas`,{ref_key:`canvasRef`,ref:n,"aria-hidden":`true`,class:m([`absolute inset-0 size-full transition-opacity duration-500`,r.value?`opacity-100`:`opacity-0`])},null,2)]))}}),[[`__scopeId`,`data-v-9b996d81`]]),E={class:`relative isolate mt-1 flex flex-col items-center gap-2 overflow-hidden rounded-3xl border border-border-button-default bg-accent-50 px-6 pt-9 dark:bg-accent-950/60`},D={class:`relative z-10 text-center text-headline-medium text-text-secondary`},O={class:`relative z-10 mt-6 h-[170px] w-full overflow-hidden`},k={class:`grid w-full grid-cols-3 items-start gap-1.5`},A=[`src`,`alt`],j={class:`grid grid-cols-1 gap-3 pt-4 sm:grid-cols-3`},M={class:`flex size-8 items-center justify-center rounded-lg bg-background-tertiary-default`},N={class:`flex flex-col gap-1`},P={class:`text-body-medium text-text-primary`},F={class:`text-body-2-regular text-text-secondary`},I=[`href`],L={class:`grid grid-cols-1 gap-3 sm:grid-cols-2`},R={class:`text-body-medium text-text-primary`},z={class:`text-body-2-regular text-pretty text-text-secondary`},B={class:`flex flex-col gap-2`},V={class:`flex flex-col gap-2`},H={class:`flex flex-col gap-2`},U=`https://github.com/wangxiaobo97/qiguanui-registry`,W=`cp src/styles/tokens.css src/styles/utilities.css 你的项目/src/styles/`,G=`cp -r src/components/button src/components/icon 你的项目/src/components/`,K=o({__name:`GettingStartedDoc`,setup(o){let s=x.length,c=[{icon:`QiArchive`,title:`项目里已有 Qiguan UI`,copy:`组件已在源码里，直接具名导入。`,action:`看组件`,href:`?view=docs&p=index`},{icon:`QiCircleDownload`,title:`新项目要用`,copy:`把 tokens 与组件源码复制进去。`,action:`安装`,href:`?view=docs&p=install`},{icon:`QiInformation`,title:`让 AI 写页面`,copy:`把规则与组件清单交给智能体。`,action:`接入`,href:`?view=docs&p=ai`}],f=[{icon:`QiArchive`,title:`源码归你所有`,copy:`组件以源码复制进项目，没有运行时包、没有 lock-in，改哪一行都行。`},{icon:`QiRectangleKeyboard`,title:`为智能体而设计`,copy:`导入约定与硬禁止写在同一份清单里，组件页的 props 表就是签名，AI 读一遍就能产出可编译的代码。`},{icon:`QiCircleCheck`,title:`无障碍默认就绪`,copy:`表单与弹层基于 Reka UI，标签、焦点管理、键盘行为与 ARIA 都由组件带上。`},{icon:`QiTagVert`,title:`一套语义令牌`,copy:`颜色与字号只写语义名，不写 hex 与 px。换主题时改一处，全站跟着变。`},{icon:`QiEye`,title:`内置深浅两套`,copy:`语义色随 .dark 自动翻转，组件里不需要出现任何 dark: 覆盖。`},{icon:`QiChartColumn`,title:`为数据密集界面而生`,copy:`台账、筛选、分页、详情卡与状态标签，都是按「一屏多条」的场景做的。`}],m=`/qiguanui-registry/`,y=[{src:`${m}previews/tpl-customers.webp`,alt:`客户台账页`},{src:`${m}previews/tpl-kit.webp`,alt:`组件自检页`},{src:`${m}previews/tpl-docs.webp`,alt:`组件文档页`}];return(o,m)=>(l(),r(g,{crumb:`快速入门`,title:`开始使用`,description:`Qiguan UI 是源码资产，不是 npm 包。按你的处境选一条。`},{default:d(()=>[t(`section`,E,[n(T),m[2]||=t(`span`,{class:`relative z-10 text-[11px] leading-4 tracking-[0.22em] text-accent-600 dark:text-accent-400`},`DESIGN SYSTEM`,-1),m[3]||=t(`h2`,{class:`relative z-10 text-title-1-semibold text-text-primary`},`后台管理系统的设计系统`,-1),t(`p`,D,u(h(s))+` 个组件 · 23 个页面模板 · 一套语义 token，源码直接复制进项目。 `,1),t(`div`,{class:`relative z-10 mt-2 flex flex-wrap items-center justify-center gap-2`},[m[1]||=t(`a`,{href:`?view=docs&p=install`,class:`inline-flex h-8 items-center gap-1.5 rounded-full bg-accent-600 px-3.5 text-body-2-medium text-white shadow-xs transition-colors hover:bg-accent-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring`},` 快速安装 `,-1),t(`a`,{href:U,target:`_blank`,rel:`noopener noreferrer`,class:`inline-flex h-8 items-center gap-1.5 rounded-full border border-border-button-default bg-background-primary-default/90 px-3.5 text-body-2-medium text-text-primary shadow-xs backdrop-blur-sm transition-colors hover:bg-background-primary-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring`},[...m[0]||=[t(`svg`,{viewBox:`0 0 16 16`,fill:`currentColor`,"aria-hidden":`true`,class:`size-3.5 shrink-0`},[t(`path`,{d:`M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z`})],-1),t(`span`,null,`GitHub 仓库`,-1),t(`span`,{"aria-hidden":`true`,class:`text-[11px] opacity-60`},`↗`,-1)]])]),t(`div`,O,[t(`div`,k,[(l(),i(p,null,e(y,e=>t(`img`,{key:e.src,src:e.src,alt:e.alt,class:`w-full rounded-t-xl border border-border-button-default bg-background-primary-default shadow-sm transition-transform duration-300 ease-out hover:-translate-y-1`},null,8,A)),64))])])]),t(`div`,j,[(l(),i(p,null,e(c,e=>t(`div`,{key:e.title,class:`flex flex-col gap-3 rounded-2xl border border-border-button-default p-4`},[t(`span`,M,[n(b,{name:e.icon,cls:`size-4 text-text-secondary`},null,8,[`name`])]),t(`div`,N,[t(`p`,P,u(e.title),1),t(`p`,F,u(e.copy),1)]),t(`a`,{href:e.href,class:`mt-auto rounded-md text-body-2-medium text-accent-600 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring`},u(e.action),9,I)])),64))]),n(_,{title:`为什么选 Qiguan UI`},{default:d(()=>[t(`div`,L,[(l(),i(p,null,e(f,e=>t(`div`,{key:e.title,class:`flex flex-col gap-2 rounded-2xl border border-border-button-default p-4`},[n(b,{name:e.icon,cls:`size-4 text-text-secondary`},null,8,[`name`]),t(`p`,R,u(e.title),1),t(`p`,z,u(e.copy),1)])),64))])]),_:1}),n(_,{title:`安装`,description:`两件事：一套样式变量，一批组件源码。内部依赖已经处理过，不用逐个装。`},{default:d(()=>[t(`div`,B,[t(`div`,V,[m[4]||=t(`p`,{class:`text-body-medium text-text-primary`},`基础样式`,-1),n(v,{code:W,variant:`inline`,prompt:!1,label:`bash`})]),t(`div`,H,[m[5]||=t(`p`,{class:`text-body-medium text-text-primary`},`组件`,-1),n(v,{code:G,variant:`inline`,prompt:!1,label:`bash`})])]),m[6]||=t(`p`,{class:`text-body-2-regular text-text-tertiary`},[a(` 前置：Vue 3.5 + Tailwind v4。 `),t(`a`,{href:`?view=docs&p=install`,class:`text-accent-600 hover:underline`},`完整安装步骤 →`)],-1)]),_:1})]),_:1}))}});export{K as default};