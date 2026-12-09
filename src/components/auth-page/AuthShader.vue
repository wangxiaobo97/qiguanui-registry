<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

/**
 * Hero 背景流体着色器（参考 BoardUI Getting Started 的 Canvas Shader 方案）。
 *
 * - WebGL1 域扭曲 fBm + 流动光带（silk wave ribbons），肉眼清晰可见丝滑流动；
 * - 底层自带流动 CSS 渐变 poster，首帧零闪烁，WebGL 不可用时同样有动态效果；
 * - 监听 html.dark 自动平滑切换深/浅两套色板；
 * - IntersectionObserver 滚出视口自动暂停渲染，不浪费 GPU。
 */
const props = withDefaults(
  defineProps<{
    /** 鼠标在品牌区滑动时，沿指针轨迹绽放并渐隐消失的光影花瓣效果。 */
    cursorBloom?: boolean;
  }>(),
  { cursorBloom: true },
);

const canvasRef = ref<HTMLCanvasElement | null>(null);
const bloomRef = ref<HTMLCanvasElement | null>(null);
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
`;

let raf = 0;
let cleanup: (() => void) | null = null;

onMounted(() => {
  const canvas = canvasRef.value;
  if (!canvas) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const isDarkMode = () => document.documentElement.classList.contains("dark");
  type Blossom = {
    x: number;
    y: number;
    vx: number;
    vy: number;
    born: number;
    life: number;
    radius: number;
    petals: number;
    rotation: number;
    spin: number;
    paletteIdx: number;
  };

  const LIGHT_PALETTES = [
    ["rgba(255,255,255,0.88)", "rgba(96,165,250,0.46)", "rgba(56,189,248,0.12)"],
    ["rgba(255,255,255,0.86)", "rgba(129,140,248,0.44)", "rgba(167,139,250,0.10)"],
    ["rgba(255,255,255,0.90)", "rgba(56,189,248,0.42)", "rgba(147,197,253,0.10)"],
    ["rgba(255,255,255,0.84)", "rgba(165,180,252,0.48)", "rgba(196,181,253,0.12)"],
  ];

  const DARK_PALETTES = [
    ["rgba(224,242,254,0.85)", "rgba(56,189,248,0.48)", "rgba(37,99,235,0.08)"],
    ["rgba(238,242,255,0.82)", "rgba(129,140,248,0.46)", "rgba(99,102,241,0.08)"],
    ["rgba(224,231,255,0.86)", "rgba(167,139,250,0.44)", "rgba(79,70,229,0.08)"],
    ["rgba(240,249,255,0.84)", "rgba(96,165,250,0.46)", "rgba(14,165,233,0.08)"],
  ];

  const bloomCanvas = bloomRef.value;
  const bCtx = bloomCanvas?.getContext("2d") ?? null;
  const blossoms: Blossom[] = [];
  let bloomRaf = 0;
  let lastSpawnX = -999;
  let lastSpawnY = -999;
  let lastPtrX = -999;
  let lastPtrY = -999;

  const resizeBloom = () => {
    if (!bloomCanvas || !bCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = bloomCanvas.getBoundingClientRect();
    bloomCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
    bloomCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
    bCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const drawBlossom = (ctx: CanvasRenderingContext2D, b: Blossom, now: number) => {
    const t = Math.min(1, (now - b.born) / b.life);
    if (t >= 1) return false;

    // 0 -> 0.30 绽放舒展；0.30 -> 1.0 轻盈漂移并渐隐消散
    let scale: number;
    let alpha: number;
    if (t < 0.3) {
      const p = t / 0.3;
      const c1 = 1.45;
      const c3 = c1 + 1;
      scale = 0.14 + 0.86 * (1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2));
      alpha = Math.min(1, p * 1.35);
    } else {
      const p = (t - 0.3) / 0.7;
      scale = 1 + p * 0.22;
      alpha = Math.pow(1 - p, 1.55);
    }

    const drift = t * 1.15;
    const cx = b.x + b.vx * drift;
    const cy = b.y + b.vy * drift - t * 6;
    const r = b.radius * scale;
    const rot = b.rotation + b.spin * t;
    const pal = (isDarkMode() ? DARK_PALETTES : LIGHT_PALETTES)[b.paletteIdx];

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha * (isDarkMode() ? 0.88 : 0.82);

    const step = (Math.PI * 2) / b.petals;
    for (let i = 0; i < b.petals; i++) {
      ctx.save();
      ctx.rotate(i * step);
      const grad = ctx.createLinearGradient(0, 0, 0, -r);
      grad.addColorStop(0, pal[0]);
      grad.addColorStop(0.58, pal[1]);
      grad.addColorStop(1, pal[2]);

      ctx.beginPath();
      ctx.moveTo(0, -r * 0.06);
      ctx.quadraticCurveTo(r * 0.44, -r * 0.46, 0, -r);
      ctx.quadraticCurveTo(-r * 0.44, -r * 0.46, 0, -r * 0.06);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    }

    // 柔和光晕花蕊
    const coreGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.28);
    coreGrad.addColorStop(0, "rgba(255,255,255,0.95)");
    coreGrad.addColorStop(0.6, pal[1]);
    coreGrad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    ctx.fillStyle = coreGrad;
    ctx.fill();

    ctx.restore();
    return true;
  };

  const renderBloom = (now: number) => {
    if (!bloomCanvas || !bCtx) {
      bloomRaf = 0;
      return;
    }
    const rect = bloomCanvas.getBoundingClientRect();
    bCtx.clearRect(0, 0, rect.width, rect.height);
    for (let i = blossoms.length - 1; i >= 0; i--) {
      if (!drawBlossom(bCtx, blossoms[i], now)) {
        blossoms.splice(i, 1);
      }
    }
    if (blossoms.length > 0) {
      bloomRaf = requestAnimationFrame(renderBloom);
    } else {
      bloomRaf = 0;
    }
  };

  const spawnBlossom = (x: number, y: number, vx: number, vy: number) => {
    if (!props.cursorBloom || !bCtx) return;
    if (blossoms.length >= 28) blossoms.shift();
    blossoms.push({
      x,
      y,
      vx: Math.max(-24, Math.min(24, vx * 0.45)),
      vy: Math.max(-24, Math.min(24, vy * 0.45)),
      born: performance.now(),
      life: 1150 + Math.random() * 420,
      radius: 17 + Math.random() * 15,
      petals: Math.random() > 0.45 ? 5 : 6,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() > 0.5 ? 1 : -1) * (0.28 + Math.random() * 0.35),
      paletteIdx: Math.floor(Math.random() * LIGHT_PALETTES.length),
    });
    if (!bloomRaf) bloomRaf = requestAnimationFrame(renderBloom);
  };

  resizeBloom();

  const onBloomPointerMove = (e: PointerEvent) => {
    if (!props.cursorBloom || !bloomCanvas) return;
    const rect = bloomCanvas.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
      lastSpawnX = -999;
      lastSpawnY = -999;
      return;
    }
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const dist = Math.hypot(x - lastSpawnX, y - lastSpawnY);
    if (dist >= 28 || lastSpawnX < 0) {
      const vx = lastPtrX >= 0 ? x - lastPtrX : 0;
      const vy = lastPtrY >= 0 ? y - lastPtrY : 0;
      spawnBlossom(x, y, vx, vy);
      lastSpawnX = x;
      lastSpawnY = y;
    }
    lastPtrX = x;
    lastPtrY = y;
  };
  window.addEventListener("pointermove", onBloomPointerMove, { passive: true });

  const bloomRo = new ResizeObserver(resizeBloom);
  if (bloomCanvas) bloomRo.observe(bloomCanvas);

  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) {
    cleanup = () => {
      cancelAnimationFrame(bloomRaf);
      bloomRo.disconnect();
      window.removeEventListener("pointermove", onBloomPointerMove);
    };
    return;
  }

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
    mouseX += (mouseTargetX - mouseX) * 0.06;
    mouseY += (mouseTargetY - mouseY) * 0.06;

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
    cancelAnimationFrame(bloomRaf);
    ro.disconnect();
    bloomRo.disconnect();
    mo.disconnect();
    io.disconnect();
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointermove", onBloomPointerMove);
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
    <canvas
      v-if="cursorBloom"
      ref="bloomRef"
      aria-hidden="true"
      class="absolute inset-0 size-full"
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
