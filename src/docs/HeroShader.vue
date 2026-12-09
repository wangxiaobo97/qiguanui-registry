<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

/**
 * Hero 背景流体着色器（参考 BoardUI Getting Started 的 Canvas Shader 方案）。
 *
 * - WebGL1 域扭曲（domain-warped fBm）流动丝绸光场，60fps 极低开销；
 * - 底层自带 CSS 渐变 poster，首帧零闪烁，不支持 WebGL 或开启减少动效时自动回落；
 * - 监听 html.dark 自动切换深/浅两套色板；
 * - IntersectionObserver 滚出视口自动暂停渲染，不浪费 GPU。
 */
const canvasRef = ref<HTMLCanvasElement | null>(null);
const ready = ref(false);

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG = `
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
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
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
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);

  const aPos = gl.getAttribLocation(prog, "a_pos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uTime = gl.getUniformLocation(prog, "u_time");
  const uRes = gl.getUniformLocation(prog, "u_res");
  const uMouse = gl.getUniformLocation(prog, "u_mouse");
  const uDark = gl.getUniformLocation(prog, "u_dark");

  let darkTarget = document.documentElement.classList.contains("dark") ? 1 : 0;
  let darkCurrent = darkTarget;
  let mouseTargetX = 0.5;
  let mouseTargetY = 0.5;
  let mouseX = 0.5;
  let mouseY = 0.5;
  let visible = true;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  };

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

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
    if (!rect.width || !rect.height) return;
    mouseTargetX = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    mouseTargetY = Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height));
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });

  const start = performance.now();
  gl.useProgram(prog);

  const draw = (now: number) => {
    raf = requestAnimationFrame(draw);
    if (!visible) return;

    darkCurrent += (darkTarget - darkCurrent) * 0.08;
    mouseX += (mouseTargetX - mouseX) * 0.05;
    mouseY += (mouseTargetY - mouseY) * 0.05;

    gl.uniform1f(uTime, (now - start) * 0.001);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform2f(uMouse, mouseX, mouseY);
    gl.uniform1f(uDark, darkCurrent);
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
    radial-gradient(62% 70% at 18% 12%, color-mix(in srgb, var(--color-accent-400) 28%, transparent), transparent 72%),
    radial-gradient(58% 66% at 84% 18%, color-mix(in srgb, var(--color-status-cyan-text) 22%, transparent), transparent 72%),
    radial-gradient(64% 60% at 52% 96%, color-mix(in srgb, var(--color-status-purple-text) 18%, transparent), transparent 74%),
    var(--color-accent-50);
}

:global(.dark) .qg-shader-poster {
  background:
    radial-gradient(62% 70% at 18% 12%, color-mix(in srgb, var(--color-accent-500) 30%, transparent), transparent 72%),
    radial-gradient(58% 66% at 84% 18%, color-mix(in srgb, var(--color-status-cyan-text) 22%, transparent), transparent 72%),
    radial-gradient(64% 60% at 52% 96%, color-mix(in srgb, var(--color-status-purple-text) 20%, transparent), transparent 74%),
    #0e1525;
}
</style>
