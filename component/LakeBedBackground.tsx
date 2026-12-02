"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Underwater lake-bed background. Drop it as the first child of a `relative`
 * (ideally overflow-hidden) footer: <footer className="relative ..."><LakeBedBackground /> ...content (relative z-10)</footer>
 *
 * Click/tap anywhere inside the footer to dig a crater. Pointer events are listened for on the
 * parent element (the canvas itself never captures them), so footer links keep working.
 */

const SLOTS = 8;

const BED_VERT = `attribute vec2 aPos; void main(){ gl_Position = vec4(aPos,0.,1.); }`;

const BED_FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform vec4 uC[${SLOTS}]; // crater: x, y (css px), radius, strength 0..1

float hash21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.,0.)), f.x), mix(hash21(i + vec2(0.,1.)), hash21(i + vec2(1.,1.)), f.x), f.y);
}

// Stones and pebbles: each lives entirely inside its own grid cell, so one lookup per grid is enough.
vec2 stones(vec2 q){
  float h = 0.0, m = 0.0;
  vec2 g = q / 120.0, id = floor(g), f = fract(g);
  if (hash21(id + 7.1) < 0.26){
    vec2 c = 0.3 + 0.4 * vec2(hash21(id + 1.3), hash21(id + 5.7));
    float rad = 0.05 + 0.07 * hash21(id + 3.3);
    float d = length(f - c) / rad;
    h += pow(max(1.0 - d * d, 0.0), 0.6) * rad * 60.0;
    m = max(m, 1.0 - smoothstep(0.8, 1.05, d));
  }
  g = q / 37.0; id = floor(g); f = fract(g);
  if (hash21(id + 11.7) < 0.3){
    vec2 c = 0.3 + 0.4 * vec2(hash21(id + 2.9), hash21(id + 8.1));
    float rad = 0.05 + 0.04 * hash21(id + 4.4);
    float d = length(f - c) / rad;
    h += pow(max(1.0 - d * d, 0.0), 0.6) * rad * 22.0;
    m = max(m, 1.0 - smoothstep(0.8, 1.05, d));
  }
  return vec2(h, m);
}

float sandHeight(vec2 q){
  float w = vnoise(q * 0.012) * 6.0 + vnoise(q * 0.03) * 2.0;
  float h = sin((q.x * 0.35 + q.y * 0.95) * 0.11 + w) * 1.6;      // wind ripples
  h += sin((q.x * 0.9 - q.y * 0.4) * 0.28 + w * 1.7) * 0.5;       // finer ripples
  h += vnoise(q * 0.9) * 0.5 + vnoise(q * 2.5) * 0.25;            // grain
  return h;
}

float caustics(vec2 uv, float time){
  vec2 p = mod(uv * 6.28318, 6.28318) - 250.0;
  vec2 i = p; float c = 1.0; float inten = 0.005;
  for (int n = 0; n < 4; n++){
    float t = time * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + t) / inten), p.y / (cos(i.y + t) / inten)));
  }
  c /= 4.0; c = 1.17 - pow(c, 1.4);
  return pow(abs(c), 8.0);
}

// Slanted shafts of emerald light, strongest near the top
float shafts(vec2 p, vec2 css, float t){
  float u = p.x * 0.0035 + p.y * 0.0011;
  float s = vnoise(vec2(u * 6.0 + t * 0.08, 1.7)) * 0.6 + vnoise(vec2(u * 13.0 - t * 0.11, 3.1)) * 0.4;
  s = smoothstep(0.38, 0.85, s);
  s *= 0.6 + 0.4 * vnoise(vec2(u * 3.0, p.y * 0.002 - t * 0.03));
  return s * mix(1.0, 0.45, clamp(p.y / css.y, 0.0, 1.0));
}

void main(){
  vec2 css = uRes / uDpr;
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  float t = uTime;

  // One pass over the craters: outward sand push (pw), crater slope (gc), height and shading terms
  vec2 pw = p, gc = vec2(0.0);
  float hc = 0.0, bowl = 0.0, glow = 0.0, wet = 0.0;
  for (int i = 0; i < ${SLOTS}; i++){
    vec4 c = uC[i];
    if (c.w > 0.001){
      vec2 d = p - c.xy; float l = length(d);
      if (l < c.z * 2.8){
        float r = l / c.z;
        vec2 dir = d / max(l, 1e-3);
        float rr = r * (1.0 + 0.07 * sin(d.x * 0.21 + c.y * 0.13) * sin(d.y * 0.19 + c.x * 0.11));
        float q = max(1.0 - rr * rr, 0.0);
        float rim = 0.38 * exp(-pow((rr - 1.2) / 0.35, 2.0));
        float amp = c.w * c.z * 0.3;
        hc += amp * (-q * q + rim);
        gc += dir * c.w * 0.3 * (4.0 * rr * q + rim * (-2.0 * (rr - 1.2) / 0.1225));
        pw -= dir * c.w * c.z * 0.35 * exp(-pow((r - 0.9) / 0.9, 2.0));
        bowl += c.w * q * q;
        glow += c.w * exp(-pow(r / 1.5, 2.0));
        wet += c.w * exp(-pow((r - 1.0) / 0.6, 2.0));
      }
    }
  }
  bowl = min(bowl, 1.0); glow = min(glow, 1.0); wet = min(wet, 1.0);

  vec2 st = stones(pw);
  float h0 = sandHeight(pw) + st.x;
  float hx = sandHeight(pw + vec2(1.5, 0.0)) + stones(pw + vec2(1.5, 0.0)).x;
  float hy = sandHeight(pw + vec2(0.0, 1.5)) + stones(pw + vec2(0.0, 1.5)).x;
  vec2 g = vec2(hx - h0, hy - h0) / 1.5 + gc;
  vec3 n = normalize(vec3(-g * 1.25, 1.0));
  vec3 L = normalize(vec3(-0.45, -0.55, 0.7));

  // Albedo: dark olive sand with teal patches, grey-green stones
  float nLow = vnoise(pw * 0.018), nMid = vnoise(pw * 0.5), nHi = hash21(floor(pw * 1.2));
  float tone = clamp(0.5 * nLow + 0.35 * nMid + 0.15 * nHi, 0.0, 1.0);
  vec3 sand = mix(vec3(0.075, 0.09, 0.07), vec3(0.28, 0.285, 0.19), tone);
  sand = mix(sand, vec3(0.035, 0.10, 0.09), 0.35 * (1.0 - smoothstep(0.2, 0.55, nLow)));
  vec3 stone = vec3(0.085, 0.105, 0.10) * (0.6 + 0.8 * nMid);
  vec3 alb = mix(sand, stone, st.y);
  alb *= 1.0 - 0.25 * wet;

  float ray = shafts(p, css, t);
  float diff = max(dot(n, L), 0.0);
  vec3 lc = mix(vec3(0.45, 0.70, 0.60), vec3(0.20, 0.85, 0.55), ray);
  vec3 col = alb * (0.22 + diff * (0.30 + 0.85 * ray) * lc * 1.4);

  float cs = min(caustics(pw / 420.0, t * 0.4), 1.2);
  col += vec3(0.10, 0.42, 0.30) * cs * (0.2 + 0.8 * ray) * 0.5 * (0.5 + alb.g * 3.0);
  col += vec3(0.02, 0.14, 0.09) * ray * 0.5 * (1.0 - 0.5 * p.y / css.y);   // volumetric haze

  col *= 1.0 - 0.4 * bowl;                                   // shadowed bowl
  col += vec3(0.04, 0.38, 0.24) * glow * 0.30;               // dark emerald glow

  float v = 1.0 - smoothstep(0.3, 1.0, length((p / css - 0.5) * vec2(1.0, 1.1)));
  col *= mix(0.5, 1.0, v) * vec3(0.9, 1.0, 0.95);
  col += (hash21(gl_FragCoord.xy + fract(t)) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}`;

// Particles: ejected sand grains (per crater slot) + ambient floating dust. All motion is computed on the GPU.
const PART_VERT = `
attribute vec4 aP;   // x: slot (-1 = ambient dust), yzw: random
uniform vec4 uC[${SLOTS}];
uniform vec4 uB[${SLOTS}]; // age, seed, duration, -
uniform vec2 uCss; uniform float uTime; uniform float uDpr;
varying float vAlpha; varying float vKind;
void main(){
  vec2 pos; float size; float alpha; vec3 r = aP.yzw;
  if (aP.x < -0.5){
    pos = vec2(fract(r.x + sin(uTime * 0.15 + r.y * 20.0) * 0.015 + uTime * 0.002 * (r.z - 0.4)),
               fract(r.y - uTime * (0.003 + 0.005 * r.z))) * uCss;
    size = 1.0 + r.z * 1.8;
    alpha = (0.12 + 0.3 * r.z) * (0.6 + 0.4 * sin(uTime * 0.7 + r.x * 40.0));
    vKind = 1.0;
  } else {
    vec4 c = vec4(0.0), b = vec4(-1.0);
    for (int i = 0; i < ${SLOTS}; i++){ if (abs(aP.x - float(i)) < 0.5){ c = uC[i]; b = uB[i]; } }
    float a = b.x;
    if (a < 0.0 || a > b.z){ gl_Position = vec4(2.0, 2.0, 0.0, 1.0); gl_PointSize = 0.0; vAlpha = 0.0; vKind = 0.0; return; }
    float ang = fract(r.x + b.y) * 6.2831853;
    float travel = 1.0 - exp(-a * 4.5);
    pos = c.xy + vec2(cos(ang), sin(ang)) * (c.z * 0.35 + c.z * (0.7 + 1.5 * r.y) * travel);
    float z = max((50.0 + 70.0 * r.z) * a - 110.0 * a * a, 0.0);
    pos.y -= z * 0.35;
    size = 1.2 + r.z * 1.6 + z * 0.03;
    alpha = smoothstep(0.0, 0.05, a) * (1.0 - smoothstep(b.z * 0.45, b.z * 0.95, a));
    vKind = 0.0;
  }
  gl_Position = vec4(pos.x / uCss.x * 2.0 - 1.0, 1.0 - pos.y / uCss.y * 2.0, 0.0, 1.0);
  gl_PointSize = size * uDpr;
  vAlpha = alpha;
}`;

const PART_FRAG = `
precision mediump float;
varying float vAlpha; varying float vKind;
void main(){
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float m = 1.0 - smoothstep(0.6, 1.0, r);
  vec3 col = mix(vec3(0.50, 0.47, 0.33), vec3(0.45, 0.80, 0.65), vKind);
  gl_FragColor = vec4(col, m * vAlpha);
}`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const msg = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(msg || "Shader compile failed");
  }
  return sh;
}

function link(gl: WebGLRenderingContext, vsSrc: string, fsSrc: string) {
  const vs = compile(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.bindAttribLocation(prog, 0, vsSrc.includes("aPos") ? "aPos" : "aP");
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("Link failed");
  return { prog, vs, fs };
}

/** Dig fast, hold briefly, then heal with smoothstep. */
function envelope(age: number, dur: number) {
  if (age < 0) return 0;
  const dig = 0.22, hold = 0.9;
  if (age < dig) { const x = age / dig; return 1 - Math.pow(1 - x, 3); }
  if (age < dig + hold) return 1;
  const x = (age - dig - hold) / (dur - dig - hold);
  if (x >= 1) return 0;
  return 1 - x * x * (3 - 2 * x);
}

export default function LakeBedBackground({ className = "" }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current, canvas = canvasRef.current, host = wrap?.parentElement;
    if (!wrap || !canvas || !host) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;

    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl) { console.error("[LakeBed] WebGL unavailable"); setFallback(true); return; }

    let bed: ReturnType<typeof link>, part: ReturnType<typeof link>;
    try {
      bed = link(gl, BED_VERT, BED_FRAG);
      part = link(gl, PART_VERT, PART_FRAG);
    } catch (err) { console.error("[LakeBed] shader setup failed:", err); setFallback(true); return; }

    // Buffers
    const triBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, triBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    const perSlot = mobile ? 28 : 44;
    const dustCount = mobile ? 40 : 80;
    const total = dustCount + perSlot * SLOTS;
    const pdata = new Float32Array(total * 4);
    for (let i = 0; i < total; i++) {
      pdata[i * 4] = i < dustCount ? -1 : Math.floor((i - dustCount) / perSlot);
      pdata[i * 4 + 1] = Math.random();
      pdata[i * 4 + 2] = Math.random();
      pdata[i * 4 + 3] = Math.random();
    }
    const partBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, partBuf);
    gl.bufferData(gl.ARRAY_BUFFER, pdata, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);

    const loc = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n);
    const bu = { res: loc(bed.prog, "uRes"), dpr: loc(bed.prog, "uDpr"), time: loc(bed.prog, "uTime"), c: loc(bed.prog, "uC") };
    const pu = {
      c: loc(part.prog, "uC"), b: loc(part.prog, "uB"), css: loc(part.prog, "uCss"),
      time: loc(part.prog, "uTime"), dpr: loc(part.prog, "uDpr"),
    };

    // Crater slots: each has an independent lifecycle
    const uC = new Float32Array(SLOTS * 4);
    const uB = new Float32Array(SLOTS * 4);
    const t0s = new Array<number>(SLOTS).fill(-1);
    const durs = new Array<number>(SLOTS).fill(3.4);
    for (let i = 0; i < SLOTS; i++) uB[i * 4] = -1;
    let slot = 0;

    let cssW = 1, cssH = 1, quality = 1;
    const start = performance.now();
    const now = () => (performance.now() - start) / 1000;

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      cssW = Math.max(1, r.width); cssH = Math.max(1, r.height);
      const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.5) * quality;
      canvas.width = Math.max(1, Math.round(cssW * dpr));
      canvas.height = Math.max(1, Math.round(cssH * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (reduced) render(3);
    };

    const updateCraters = (t: number) => {
      for (let i = 0; i < SLOTS; i++) {
        if (t0s[i] < 0) { uC[i * 4 + 3] = 0; uB[i * 4] = -1; continue; }
        const age = t - t0s[i];
        if (age > durs[i]) { t0s[i] = -1; uC[i * 4 + 3] = 0; uB[i * 4] = -1; continue; }
        uC[i * 4 + 3] = envelope(age, durs[i]);
        uB[i * 4] = age;
        uB[i * 4 + 2] = durs[i];
      }
    };

    const render = (t: number) => {
      if (!reduced) updateCraters(t);
      const dpr = canvas.width / cssW;

      gl.disable(gl.BLEND);
      gl.useProgram(bed.prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, triBuf);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(bu.res, canvas.width, canvas.height);
      gl.uniform1f(bu.dpr, dpr);
      gl.uniform1f(bu.time, t);
      gl.uniform4fv(bu.c, uC);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(part.prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, partBuf);
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
      gl.uniform4fv(pu.c, uC);
      gl.uniform4fv(pu.b, uB);
      gl.uniform2f(pu.css, cssW, cssH);
      gl.uniform1f(pu.time, t);
      gl.uniform1f(pu.dpr, dpr);
      gl.drawArrays(gl.POINTS, 0, total);
    };

    // Pointer -> CSS px relative to the bed (independent of canvas resolution)
    const onDown = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) return;
      const i = slot++ % SLOTS;
      const R = (mobile ? 34 : 46) * (0.9 + Math.random() * 0.2);
      uC[i * 4] = x; uC[i * 4 + 1] = y; uC[i * 4 + 2] = R;
      uB[i * 4 + 1] = Math.random();
      durs[i] = 2.6 + Math.random() * 1.2; // heals in roughly 2.6–3.8s
      t0s[i] = now();
    };

    let raf = 0, last = performance.now(), acc = 0, frames = 0, inView = true;
    const frame = (ts: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (ts - last) / 1000);
      last = ts;
      render(now());
      acc += dt; frames++;
      if (frames >= 90) {
        if (acc / frames > 0.026 && quality > 0.6) { quality -= 0.15; resize(); }
        acc = 0; frames = 0;
      }
    };
    const sync = () => {
      const run = inView && !document.hidden && !reduced;
      if (run && !raf) { last = performance.now(); acc = 0; frames = 0; raf = requestAnimationFrame(frame); }
      else if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    const onLost = (e: Event) => { e.preventDefault(); console.error("[LakeBed] WebGL context lost"); setFallback(true); };
    canvas.addEventListener("webglcontextlost", onLost);

    resize();
    if (reduced) render(3);
    else host.addEventListener("pointerdown", onDown, { passive: true });
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    const io = new IntersectionObserver(([en]) => { inView = en.isIntersecting; sync(); });
    io.observe(wrap);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      host.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.deleteBuffer(triBuf); gl.deleteBuffer(partBuf);
      for (const p of [bed, part]) { gl.deleteProgram(p.prog); gl.deleteShader(p.vs); gl.deleteShader(p.fs); }
    };
  }, []);

  return (
    <div ref={wrapRef} aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#050809,#14241d_45%,#2a2d1c)]" />
      {!fallback && <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />}
      {/* Blends into the koi-pond hero above */}
      <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-[#050809] to-transparent" />
    </div>
  );
}