import{C as e,Gn as t,Gt as n,Ht as r,Jt as i,Kt as a,Qt as o,Rn as s,Xn as c,Zt as l,d as u,dn as d,en as f,gn as p,kn as m,ln as h,mn as g,n as _,qn as v}from"./index-CigvNU0B.js";import{t as y}from"./GuidePage-2oH4VfMS.js";import{t as b}from"./DocSection-Cv64GJGf.js";import{t as x}from"./CodeBlock-Di0kbn9I.js";var S={"aria-hidden":`true`,class:`pointer-events-none absolute inset-0 z-0 overflow-hidden select-none`},C=`
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`,w=`
precision mediump float;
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
    p = rot * p * 1.95;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 aspect = vec2(u_res.x / max(u_res.y, 1.0), 1.0);
  vec2 p = (v_uv - 0.5) * aspect * 1.65;
  p += (u_mouse - 0.5) * 0.14;

  float t = u_time * 0.14;

  vec2 q = vec2(
    fbm(p + vec2(0.0, 0.0) + vec2(t * 0.6, -t * 0.4)),
    fbm(p + vec2(5.2, 1.3) + vec2(-t * 0.5, t * 0.35))
  );

  vec2 r = vec2(
    fbm(p + 2.4 * q + vec2(1.7, 9.2) + vec2(t * 0.45, t * 0.25)),
    fbm(p + 2.4 * q + vec2(8.3, 2.8) + vec2(-t * 0.35, -t * 0.4))
  );

  float f = fbm(p + 2.0 * r);

  // 浅色色板：冰蓝底 + 天蓝丝带 + 轻青/淡紫高光
  vec3 l_base = vec3(0.953, 0.973, 1.000);
  vec3 l_c1   = vec3(0.835, 0.910, 0.996);
  vec3 l_c2   = vec3(0.640, 0.805, 0.995);
  vec3 l_c3   = vec3(0.765, 0.935, 0.990);
  vec3 l_c4   = vec3(0.830, 0.815, 0.995);

  vec3 lightCol = mix(l_base, l_c1, smoothstep(0.18, 0.68, f));
  lightCol = mix(lightCol, l_c2, smoothstep(0.35, 0.85, q.x) * 0.55);
  lightCol = mix(lightCol, l_c3, smoothstep(0.30, 0.82, r.y) * 0.48);
  lightCol = mix(lightCol, l_c4, smoothstep(0.45, 0.92, r.x) * 0.36);

  // 顶部与中心柔和提亮，保证标题高对比度
  float centerVeil = smoothstep(0.95, 0.05, length((v_uv - vec2(0.5, 0.32)) * vec2(1.1, 1.4)));
  lightCol = mix(lightCol, vec3(0.985, 0.992, 1.0), centerVeil * 0.42);

  // 暗色色板：深海蓝底 + 品牌蓝光带 + 青/靛微光
  vec3 d_base = vec3(0.055, 0.082, 0.145);
  vec3 d_c1   = vec3(0.095, 0.165, 0.335);
  vec3 d_c2   = vec3(0.145, 0.388, 0.922);
  vec3 d_c3   = vec3(0.055, 0.460, 0.620);
  vec3 d_c4   = vec3(0.290, 0.245, 0.680);

  vec3 darkCol = mix(d_base, d_c1, smoothstep(0.18, 0.72, f));
  darkCol = mix(darkCol, d_c2, smoothstep(0.38, 0.88, q.x) * 0.42);
  darkCol = mix(darkCol, d_c3, smoothstep(0.32, 0.84, r.y) * 0.34);
  darkCol = mix(darkCol, d_c4, smoothstep(0.48, 0.92, r.x) * 0.28);

  vec3 col = mix(lightCol, darkCol, u_dark);

  // 底部向容器底色柔和过渡
  float bottomFade = smoothstep(0.0, 0.28, v_uv.y);
  vec3 edgeCol = mix(vec3(0.937, 0.965, 1.0), vec3(0.067, 0.094, 0.153), u_dark);
  col = mix(edgeCol, col, 0.45 + 0.55 * bottomFade);

  gl_FragColor = vec4(col, 1.0);
}
`,T=_(f({__name:`HeroShader`,setup(e){let t=s(null),r=s(!1),a=0,o=null;return d(()=>{let e=t.value;if(!e||window.matchMedia(`(prefers-reduced-motion: reduce)`).matches)return;let n=e.getContext(`webgl`,{alpha:!1,antialias:!1,powerPreference:`low-power`});if(!n)return;let i=(e,t)=>{let r=n.createShader(e);return r?(n.shaderSource(r,t),n.compileShader(r),n.getShaderParameter(r,n.COMPILE_STATUS)?r:(n.deleteShader(r),null)):null},s=i(n.VERTEX_SHADER,C),c=i(n.FRAGMENT_SHADER,w);if(!s||!c)return;let l=n.createProgram();if(!l)return;if(n.attachShader(l,s),n.attachShader(l,c),n.linkProgram(l),!n.getProgramParameter(l,n.LINK_STATUS)){n.deleteProgram(l);return}let u=n.createBuffer();n.bindBuffer(n.ARRAY_BUFFER,u),n.bufferData(n.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),n.STATIC_DRAW);let d=n.getAttribLocation(l,`a_pos`);n.enableVertexAttribArray(d),n.vertexAttribPointer(d,2,n.FLOAT,!1,0,0);let f=n.getUniformLocation(l,`u_time`),p=n.getUniformLocation(l,`u_res`),m=n.getUniformLocation(l,`u_mouse`),h=n.getUniformLocation(l,`u_dark`),g=+!!document.documentElement.classList.contains(`dark`),_=g,v=.5,y=.5,b=.5,x=.5,S=!0,T=()=>{let t=e.getBoundingClientRect(),r=Math.min(window.devicePixelRatio||1,1.5),i=Math.max(1,Math.round(t.width*r)),a=Math.max(1,Math.round(t.height*r));(e.width!==i||e.height!==a)&&(e.width=i,e.height=a,n.viewport(0,0,i,a))},E=new ResizeObserver(T);E.observe(e),T();let D=new MutationObserver(()=>{g=+!!document.documentElement.classList.contains(`dark`)});D.observe(document.documentElement,{attributes:!0,attributeFilter:[`class`]});let O=new IntersectionObserver(e=>{S=e[0]?.isIntersecting??!0},{threshold:0});O.observe(e);let k=t=>{let n=e.getBoundingClientRect();n.width&&n.height&&(v=Math.min(1,Math.max(0,(t.clientX-n.left)/n.width)),y=Math.min(1,Math.max(0,1-(t.clientY-n.top)/n.height)))};window.addEventListener(`pointermove`,k,{passive:!0});let A=performance.now();n.useProgram(l);let j=t=>{a=requestAnimationFrame(j),S&&(_+=(g-_)*.08,b+=(v-b)*.05,x+=(y-x)*.05,n.uniform1f(f,(t-A)*.001),n.uniform2f(p,e.width,e.height),n.uniform2f(m,b,x),n.uniform1f(h,_),n.drawArrays(n.TRIANGLES,0,6),r.value||=!0)};a=requestAnimationFrame(j),o=()=>{cancelAnimationFrame(a),E.disconnect(),D.disconnect(),O.disconnect(),window.removeEventListener(`pointermove`,k),n.deleteBuffer(u),n.deleteProgram(l),n.deleteShader(s),n.deleteShader(c)}}),h(()=>{o?.(),o=null}),(e,a)=>(g(),i(`div`,S,[a[0]||=n(`div`,{class:`qg-shader-poster absolute inset-0`},null,-1),n(`canvas`,{ref_key:`canvasRef`,ref:t,"aria-hidden":`true`,class:v([`absolute inset-0 size-full transition-opacity duration-500`,r.value?`opacity-100`:`opacity-0`])},null,2)]))}}),[[`__scopeId`,`data-v-a81110e4`]]),E={class:`relative isolate mt-1 flex flex-col items-center gap-2 overflow-hidden rounded-3xl border border-border-button-default bg-accent-50 px-6 pt-9 dark:bg-accent-950/60`},D={class:`relative z-10 text-center text-headline-medium text-text-secondary`},O={class:`relative z-10 mt-6 h-[170px] w-full overflow-hidden`},k={class:`grid w-full grid-cols-3 items-start gap-1.5`},A=[`src`,`alt`],j={class:`grid grid-cols-1 gap-3 pt-4 sm:grid-cols-3`},M={class:`flex size-8 items-center justify-center rounded-lg bg-background-tertiary-default`},N={class:`flex flex-col gap-1`},P={class:`text-body-medium text-text-primary`},F={class:`text-body-2-regular text-text-secondary`},I=[`href`],L={class:`grid grid-cols-1 gap-3 sm:grid-cols-2`},R={class:`text-body-medium text-text-primary`},z={class:`text-body-2-regular text-pretty text-text-secondary`},B={class:`flex flex-col gap-2`},V={class:`flex flex-col gap-2`},H={class:`flex flex-col gap-2`},U=`cp src/styles/tokens.css src/styles/utilities.css 你的项目/src/styles/`,W=`cp -r src/components/button src/components/icon 你的项目/src/components/`,G=f({__name:`GettingStartedDoc`,setup(s){let d=u.length,f=[{icon:`QiArchive`,title:`项目里已有 Qiguan UI`,copy:`组件已在源码里，直接具名导入。`,action:`看组件`,href:`?view=docs&p=index`},{icon:`QiCircleDownload`,title:`新项目要用`,copy:`把 tokens 与组件源码复制进去。`,action:`安装`,href:`?view=docs&p=install`},{icon:`QiInformation`,title:`让 AI 写页面`,copy:`把规则与组件清单交给智能体。`,action:`接入`,href:`?view=docs&p=ai`}],h=[{icon:`QiArchive`,title:`源码归你所有`,copy:`组件以源码复制进项目，没有运行时包、没有 lock-in，改哪一行都行。`},{icon:`QiRectangleKeyboard`,title:`为智能体而设计`,copy:`导入约定与硬禁止写在同一份清单里，组件页的 props 表就是签名，AI 读一遍就能产出可编译的代码。`},{icon:`QiCircleCheck`,title:`无障碍默认就绪`,copy:`表单与弹层基于 Reka UI，标签、焦点管理、键盘行为与 ARIA 都由组件带上。`},{icon:`QiTagVert`,title:`一套语义令牌`,copy:`颜色与字号只写语义名，不写 hex 与 px。换主题时改一处，全站跟着变。`},{icon:`QiEye`,title:`内置深浅两套`,copy:`语义色随 .dark 自动翻转，组件里不需要出现任何 dark: 覆盖。`},{icon:`QiChartColumn`,title:`为数据密集界面而生`,copy:`台账、筛选、分页、详情卡与状态标签，都是按「一屏多条」的场景做的。`}],_=`/qiguanui-registry/`,v=[{src:`${_}previews/tpl-customers.webp`,alt:`客户台账页`},{src:`${_}previews/tpl-kit.webp`,alt:`组件自检页`},{src:`${_}previews/tpl-docs.webp`,alt:`组件文档页`}];return(s,u)=>(g(),a(y,{crumb:`快速入门`,title:`开始使用`,description:`Qiguan UI 是源码资产，不是 npm 包。按你的处境选一条。`},{default:m(()=>[n(`section`,E,[o(T),u[0]||=n(`span`,{class:`relative z-10 text-[11px] leading-4 tracking-[0.22em] text-accent-600 dark:text-accent-400`},`DESIGN SYSTEM`,-1),u[1]||=n(`h2`,{class:`relative z-10 text-title-1-semibold text-text-primary`},`后台管理系统的设计系统`,-1),n(`p`,D,c(t(d))+` 个组件 · 18 个页面模板 · 一套语义 token，源码直接复制进项目。 `,1),n(`div`,O,[n(`div`,k,[(g(),i(r,null,p(v,e=>n(`img`,{key:e.src,src:e.src,alt:e.alt,class:`w-full rounded-t-xl border border-border-button-default bg-background-primary-default shadow-sm transition-transform duration-300 ease-out hover:-translate-y-1`},null,8,A)),64))])])]),n(`div`,j,[(g(),i(r,null,p(f,t=>n(`div`,{key:t.title,class:`flex flex-col gap-3 rounded-2xl border border-border-button-default p-4`},[n(`span`,M,[o(e,{name:t.icon,cls:`size-4 text-text-secondary`},null,8,[`name`])]),n(`div`,N,[n(`p`,P,c(t.title),1),n(`p`,F,c(t.copy),1)]),n(`a`,{href:t.href,class:`mt-auto rounded-md text-body-2-medium text-accent-600 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring`},c(t.action),9,I)])),64))]),o(b,{title:`为什么选 Qiguan UI`},{default:m(()=>[n(`div`,L,[(g(),i(r,null,p(h,t=>n(`div`,{key:t.title,class:`flex flex-col gap-2 rounded-2xl border border-border-button-default p-4`},[o(e,{name:t.icon,cls:`size-4 text-text-secondary`},null,8,[`name`]),n(`p`,R,c(t.title),1),n(`p`,z,c(t.copy),1)])),64))])]),_:1}),o(b,{title:`安装`,description:`两件事：一套样式变量，一批组件源码。内部依赖已经处理过，不用逐个装。`},{default:m(()=>[n(`div`,B,[n(`div`,V,[u[2]||=n(`p`,{class:`text-body-medium text-text-primary`},`基础样式`,-1),o(x,{code:U,variant:`inline`,prompt:!1,label:`bash`})]),n(`div`,H,[u[3]||=n(`p`,{class:`text-body-medium text-text-primary`},`组件`,-1),o(x,{code:W,variant:`inline`,prompt:!1,label:`bash`})])]),u[4]||=n(`p`,{class:`text-body-2-regular text-text-tertiary`},[l(` 前置：Vue 3.5 + Tailwind v4。 `),n(`a`,{href:`?view=docs&p=install`,class:`text-accent-600 hover:underline`},`完整安装步骤 →`)],-1)]),_:1})]),_:1}))}});export{G as default};