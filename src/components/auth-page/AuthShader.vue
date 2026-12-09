<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

/**
 * AuthShader —— 企业登录页品牌区 WebGL 流体着色器背景。
 *
 * - WebGL1 域扭曲 fBm + 流动丝绸光带（silk wave ribbons）；
 * - 鼠标在左侧品牌区滑动时，沿指针轨迹实时「划开」流体波纹（径向排开域扭曲 + 透出底层微光），
 *   随指针离开约 1.1s 内自然合拢消失；
 * - 底层自带流动 CSS 渐变 poster，首帧零闪烁；
 * - 监听 html.dark 自动平滑切换深/浅两套色板；
 * - IntersectionObserver 滚出视口自动暂停渲染，不浪费 GPU。
 */
const props = withDefaults(
  defineProps<{
    /** 鼠标在品牌区滑动时是否划开流体背景并随指针离开渐隐合拢。 */
    cursorWake?: boolean;
  }>(),
  { cursorWake: true },
);

const canvasRef = ref<HTMLCanvasElement | null>(null);
const ready = ref(false);

const TRAIL_COUNT = 16;

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_res;
uniform vec2 u_mouse;
uniform float u_dark;
// xy = 指针归一化位置 (0..1), z = 剩余生命 (0..1), w = 划开强度 (0..1)
uniform vec4 u_trail[16];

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

  // 计算鼠标滑动轨迹对流体域的「划开」位移与边缘光晕
  vec2 partOffset = vec2(0.0);
  float wakeCore = 0.0;
  float wakeRim = 0.0;

  for (int i = 0; i < 16; i++) {
    vec4 pt = u_trail[i];
    if (pt.z > 0.001) {
      vec2 diff = (uv - pt.xy) * aspect;
      float d2 = dot(diff, diff);
      float life = pt.z * pt.z; // 随指针离开平滑合拢
      float radius = 0.095 + (1.0 - pt.z) * 0.085;
      float falloff = exp(-d2 / (radius * radius)) * life * pt.w;

      // 沿法向向外推开背景流体，形成清晰的「划开」感
      float d = sqrt(d2 + 0.0004);
      partOffset += (diff / d) * falloff * 0.48;

      // 划开中心透出柔和底光 + 两侧水波高光脊
      wakeCore += exp(-d2 / (radius * radius * 0.42)) * life * pt.w;
      float rim = exp(-pow((d - radius * 0.72) / (radius * 0.34), 2.0));
      wakeRim += rim * life * pt.w;
    }
  }

  wakeCore = clamp(wakeCore, 0.0, 1.0);
  wakeRim = clamp(wakeRim, 0.0, 1.0);

  vec2 p = (uv - 0.5) * aspect * 1.45;
  p += (u_mouse - 0.5) * 0.14;
  // 把鼠标划开产生的排开向量叠加到域坐标上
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

  // 划开处：推开云雾露出清澈珠光白 + 边缘青蓝水波折射
  lightCol = mix(lightCol, vec3(0.996, 0.999, 1.000), wakeCore * 0.62);
  lightCol = mix(lightCol, vec3(0.280, 0.720, 0.985), wakeRim * 0.30);

  float titleHalo = smoothstep(0.46, 0.0, length((uv - vec2(0.5, 0.68)) * vec2(1.0, 2.2)));
  lightCol = mix(lightCol, vec3(0.985, 0.992, 1.0), titleHalo * 0.26);

  // 暗色色板：深海夜蓝 + 流动电光蓝/青/紫光带
  vec3 d_base  = vec3(0.043, 0.067, 0.125);
  vec3 d_blue  = vec3(0.145, 0.388, 0.922);
  vec3 d_cyan  = vec3(0.024, 0.714, 0.831);
  vec3 d_indig = vec3(0.388, 0.400, 0.945);

  vec3 darkCol = mix(d_base, d_blue, smoothstep(0.20, 0.78, f) * 0.58);
  darkCol = mix(darkCol, d_cyan, smoothstep(0.32, 0.86, wave1) * 0.38);
  darkCol = mix(darkCol, d_indig, smoothstep(0.35, 0.88, wave2) * 0.36);
  darkCol += vec3(0.12, 0.22, 0.38) * pow(ribbon, 2.6) * 0.45;

  // 暗色划开处：拨开夜幕露出清透深空底色 + 两侧电光青/紫液态边缘
  darkCol = mix(darkCol, vec3(0.032, 0.055, 0.115), wakeCore * 0.55);
  darkCol += vec3(0.16, 0.52, 0.82) * wakeRim * 0.38;

  vec3 col = mix(lightCol, darkCol, u_dark);

  float bottomFade = smoothstep(0.0, 0.16, uv.y);
  vec3 edgeCol = mix(vec3(0.937, 0.965, 1.0), vec3(0.055, 0.082, 0.145), u_dark);
  col = mix(edgeCol, col, 0.65 + 0.35 * bottomFade);

  gl_FragColor = vec4(col, 1.0);
}
`;

let raf = 0;
let cleanup: (() => void) | null = null;

onMounted(() => {
  const canvas = canvasRef.value;
  if (!canvas) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) return;

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;

  const prog = gl.createProgram();
  if (!prog) return;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return;
  }

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );
  const aPos = gl.getAttribLocation(prog, "a_pos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uTime = gl.getUniformLocation(prog, "u_time");
  const uRes = gl.getUniformLocation(prog, "u_res");
  const uMouse = gl.getUniformLocation(prog, "u_mouse");
  const uDark = gl.getUniformLocation(prog, "u_dark");
  const uTrail = gl.getUniformLocation(prog, "u_trail");

  let darkTarget = document.documentElement.classList.contains("dark") ? 1 : 0;
  let darkCurrent = darkTarget;
  let mouseTargetX = 0.5;
  let mouseTargetY = 0.5;
  let mouseX = 0.5;
  let mouseY = 0.5;
  let visible = true;

  // 16 点环形轨迹缓冲（划开流体背景，约 1.1s 自然合拢）
  type TrailPoint = { x: number; y: number; born: number; strength: number };
  const trail: TrailPoint[] = Array.from({ length: TRAIL_COUNT }, () => ({ x: 0.5, y: 0.5, born: -99999, strength: 0 }));
  const trailUniform = new Float32Array(TRAIL_COUNT * 4);
  let trailCursor = 0;
  let lastU = -1;
  let lastV = -1;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width * dpr));
    const h = Math.max(1, Math.floor(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  };
  resize();

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const mo = new MutationObserver(() => {
    darkTarget = document.documentElement.classList.contains("dark") ? 1 : 0;
  });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0 },
  );
  io.observe(canvas);

  const onPointerMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = 1 - (e.clientY - rect.top) / rect.height;
    mouseTargetX = Math.max(0, Math.min(1, nx));
    mouseTargetY = Math.max(0, Math.min(1, ny));

    if (!props.cursorWake) return;
    if (nx < 0 || nx > 1 || ny < 0 || ny > 1) {
      lastU = -1;
      lastV = -1;
      return;
    }

    const dist = lastU < 0 ? 0.05 : Math.hypot(nx - lastU, ny - lastV);
    if (dist >= 0.018 || lastU < 0) {
      const strength = Math.min(1, Math.max(0.45, dist * 16));
      trail[trailCursor] = { x: nx, y: ny, born: performance.now(), strength };
      trailCursor = (trailCursor + 1) % TRAIL_COUNT;
      lastU = nx;
      lastV = ny;
    }
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });

  const start = performance.now();
  const WAKE_LIFE_MS = 1100;
  gl.useProgram(prog);

  const draw = (now: number) => {
    raf = requestAnimationFrame(draw);
    if (!visible) return;

    darkCurrent += (darkTarget - darkCurrent) * 0.08;
    mouseX += (mouseTargetX - mouseX) * 0.06;
    mouseY += (mouseTargetY - mouseY) * 0.06;

    for (let i = 0; i < TRAIL_COUNT; i++) {
      const pt = trail[i];
      const age = (now - pt.born) / WAKE_LIFE_MS;
      const life = props.cursorWake && age >= 0 && age < 1 ? 1 - age : 0;
      const base = i * 4;
      trailUniform[base] = pt.x;
      trailUniform[base + 1] = pt.y;
      trailUniform[base + 2] = life;
      trailUniform[base + 3] = pt.strength;
    }

    gl.uniform1f(uTime, (now - start) * 0.001);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform2f(uMouse, mouseX, mouseY);
    gl.uniform1f(uDark, darkCurrent);
    if (uTrail) gl.uniform4fv(uTrail, trailUniform);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    if (!ready.value) ready.value = true;
  };

  raf = requestAnimationFrame(draw);

  cleanup = () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    mo.disconnect();
    io.disconnect();
    window.removeEventListener("pointermove", onPointerMove);
    gl.deleteBuffer(buf);
    gl.deleteProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
  };
});

onBeforeUnmount(() => {
  cleanup?.();
  cleanup = null;
});
</script>

<template>
  <div aria-hidden="true" class="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none">
    <div class="qg-shader-poster absolute inset-0" />
    <canvas
      ref="canvasRef"
      aria-hidden="true"
      class="absolute inset-0 size-full transition-opacity duration-500"
      :class="ready ? 'opacity-100' : 'opacity-0'"
    />
  </div>
</template>

<style scoped>
.qg-shader-poster {
  background:
    radial-gradient(62% 72% at 18% 12%, color-mix(in srgb, var(--color-accent-400) 42%, transparent), transparent 70%),
    radial-gradient(58% 68% at 84% 18%, color-mix(in srgb, var(--color-status-cyan-text) 34%, transparent), transparent 70%),
    radial-gradient(64% 62% at 52% 96%, color-mix(in srgb, var(--color-status-purple-text) 28%, transparent), transparent 72%),
    var(--color-accent-50);
  background-size: 160% 160%;
  animation: qg-poster-flow 10s ease-in-out infinite alternate;
}

:global(.dark) .qg-shader-poster {
  background:
    radial-gradient(62% 72% at 18% 12%, color-mix(in srgb, var(--color-accent-500) 44%, transparent), transparent 70%),
    radial-gradient(58% 68% at 84% 18%, color-mix(in srgb, var(--color-status-cyan-text) 34%, transparent), transparent 70%),
    radial-gradient(64% 62% at 52% 96%, color-mix(in srgb, var(--color-status-purple-text) 30%, transparent), transparent 72%),
    #0b1120;
  background-size: 160% 160%;
}

@keyframes qg-poster-flow {
  0% {
    background-position: 0% 0%;
  }
  100% {
    background-position: 100% 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .qg-shader-poster {
    animation: none;
  }
}
</style>
