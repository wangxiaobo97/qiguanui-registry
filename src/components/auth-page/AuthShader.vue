<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

/**
 * AuthShader —— 企业登录页品牌区 WebGL 流体着色器背景。
 *
 * - WebGL1 域扭曲 fBm + 流动丝绸光带（silk wave ribbons）；
 * - 鼠标滑动时呈「针尖划开」效果：连续轨迹线段 + 垂直于划痕方向向两侧排开，
 *   针尖处极细锐利，后方顺势张开成 V 形液态裂口，随后约 1.15s 自然合拢；
 * - 底层自带流动 CSS 渐变 poster，首帧零闪烁；
 * - 监听 html.dark 自动平滑切换深/浅两套色板；
 * - IntersectionObserver 滚出视口自动暂停渲染，不浪费 GPU。
 */
const props = withDefaults(
  defineProps<{
    /** 鼠标在品牌区滑动时是否以针尖 V 形划开流体背景并随指针离开渐隐合拢。 */
    cursorWake?: boolean;
  }>(),
  { cursorWake: true },
);

const canvasRef = ref<HTMLCanvasElement | null>(null);
const ready = ref(false);

const TRAIL_COUNT = 24;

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

  // 有序轨迹队列：index 0 永远是最新针尖位置，往后递增为旧轨迹点
  type TrailPoint = { x: number; y: number; born: number; strength: number };
  const trail: TrailPoint[] = [];
  const trailUniform = new Float32Array(TRAIL_COUNT * 4);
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

    const dist = lastU < 0 ? 0.02 : Math.hypot(nx - lastU, ny - lastV);
    // 高密度采样（~0.008 归一化距离），保证快滑也是顺滑连续的针尖曲线
    if (dist >= 0.008 || lastU < 0) {
      const strength = Math.min(1, Math.max(0.55, dist * 22));
      trail.unshift({ x: nx, y: ny, born: performance.now(), strength });
      if (trail.length > TRAIL_COUNT) trail.length = TRAIL_COUNT;
      lastU = nx;
      lastV = ny;
    }
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });

  const start = performance.now();
  const WAKE_LIFE_MS = 1150;
  gl.useProgram(prog);

  const draw = (now: number) => {
    raf = requestAnimationFrame(draw);
    if (!visible) return;

    darkCurrent += (darkTarget - darkCurrent) * 0.08;
    mouseX += (mouseTargetX - mouseX) * 0.06;
    mouseY += (mouseTargetY - mouseY) * 0.06;

    for (let i = 0; i < TRAIL_COUNT; i++) {
      const base = i * 4;
      const pt = trail[i];
      if (pt && props.cursorWake) {
        const age = (now - pt.born) / WAKE_LIFE_MS;
        const life = age >= 0 && age < 1 ? 1 - age : 0;
        trailUniform[base] = pt.x;
        trailUniform[base + 1] = pt.y;
        trailUniform[base + 2] = life;
        trailUniform[base + 3] = pt.strength;
      } else {
        trailUniform[base] = 0.5;
        trailUniform[base + 1] = 0.5;
        trailUniform[base + 2] = 0;
        trailUniform[base + 3] = 0;
      }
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
