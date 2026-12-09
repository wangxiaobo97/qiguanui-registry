import{Gt as e,Jt as t,Rn as n,dn as r,en as i,ln as a,mn as o,n as s,qn as c}from"./index-CQdZmLVx.js";var l={"aria-hidden":`true`,class:`pointer-events-none absolute inset-0 z-0 overflow-hidden select-none`},u=`
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`,d=`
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
`,f=s(i({__name:`HeroShader`,setup(i){let s=n(null),f=n(!1),p=0,m=null;return r(()=>{let e=s.value;if(!e||window.matchMedia(`(prefers-reduced-motion: reduce)`).matches)return;let t=e.getContext(`webgl`,{alpha:!1,antialias:!1,powerPreference:`low-power`});if(!t)return;let n=(e,n)=>{let r=t.createShader(e);return r?(t.shaderSource(r,n),t.compileShader(r),t.getShaderParameter(r,t.COMPILE_STATUS)?r:(t.deleteShader(r),null)):null},r=n(t.VERTEX_SHADER,u),i=n(t.FRAGMENT_SHADER,d);if(!r||!i)return;let a=t.createProgram();if(!a)return;if(t.attachShader(a,r),t.attachShader(a,i),t.linkProgram(a),!t.getProgramParameter(a,t.LINK_STATUS)){t.deleteProgram(a);return}let o=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,o),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),t.STATIC_DRAW);let c=t.getAttribLocation(a,`a_pos`);t.enableVertexAttribArray(c),t.vertexAttribPointer(c,2,t.FLOAT,!1,0,0);let l=t.getUniformLocation(a,`u_time`),h=t.getUniformLocation(a,`u_res`),g=t.getUniformLocation(a,`u_mouse`),_=t.getUniformLocation(a,`u_dark`),v=+!!document.documentElement.classList.contains(`dark`),y=v,b=.5,x=.5,S=.5,C=.5,w=!0,T=()=>{let n=e.getBoundingClientRect(),r=Math.min(window.devicePixelRatio||1,1.5),i=Math.max(1,Math.round(n.width*r)),a=Math.max(1,Math.round(n.height*r));(e.width!==i||e.height!==a)&&(e.width=i,e.height=a,t.viewport(0,0,i,a))},E=new ResizeObserver(T);E.observe(e),T();let D=new MutationObserver(()=>{v=+!!document.documentElement.classList.contains(`dark`)});D.observe(document.documentElement,{attributes:!0,attributeFilter:[`class`]});let O=new IntersectionObserver(e=>{w=e[0]?.isIntersecting??!0},{threshold:0});O.observe(e);let k=t=>{let n=e.getBoundingClientRect();n.width&&n.height&&(b=Math.min(1,Math.max(0,(t.clientX-n.left)/n.width)),x=Math.min(1,Math.max(0,1-(t.clientY-n.top)/n.height)))};window.addEventListener(`pointermove`,k,{passive:!0});let A=performance.now();t.useProgram(a);let j=n=>{p=requestAnimationFrame(j),w&&(y+=(v-y)*.08,S+=(b-S)*.06,C+=(x-C)*.06,t.uniform1f(l,(n-A)*.001),t.uniform2f(h,e.width,e.height),t.uniform2f(g,S,C),t.uniform1f(_,y),t.drawArrays(t.TRIANGLES,0,6),f.value||=!0)};p=requestAnimationFrame(j),m=()=>{cancelAnimationFrame(p),E.disconnect(),D.disconnect(),O.disconnect(),window.removeEventListener(`pointermove`,k),t.deleteBuffer(o),t.deleteProgram(a),t.deleteShader(r),t.deleteShader(i)}}),a(()=>{m?.(),m=null}),(n,r)=>(o(),t(`div`,l,[r[0]||=e(`div`,{class:`qg-shader-poster absolute inset-0`},null,-1),e(`canvas`,{ref_key:`canvasRef`,ref:s,"aria-hidden":`true`,class:c([`absolute inset-0 size-full transition-opacity duration-500`,f.value?`opacity-100`:`opacity-0`])},null,2)]))}}),[[`__scopeId`,`data-v-9b996d81`]]);export{f as t};