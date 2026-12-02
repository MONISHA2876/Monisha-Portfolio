"use client";

import { useEffect, useRef, useState } from "react";
import { createPondScene, type PointerState } from "./pond/scene";

const VERT = `attribute vec2 aPos; void main(){ gl_Position = vec4(aPos,0.,1.); }`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uScene;
uniform vec2 uRes;
uniform float uTime;
uniform vec4 uRipples[8]; // x, y (uv), start time, amplitude
uniform vec3 uMouse;      // x, y (uv), strength

float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }

// Tileable water caustics (after Dave Hoskins)
float caustics(vec2 uv, float time){
  vec2 p = mod(uv * 6.28318, 6.28318) - 250.0;
  vec2 i = p; float c = 1.0; float inten = 0.005;
  for (int n = 0; n < 4; n++){
    float t = time * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + t) / inten), p.y / (cos(i.y + t) / inten)));
  }
  c /= 4.0;
  c = 1.17 - pow(c, 1.4);
  return pow(abs(c), 8.0);
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  float t = uTime;

  // Ambient surface slope (always moving)
  vec2 g = vec2(
    sin(p.y*7.0 + t*0.55 + sin(p.x*4.0 - t*0.35)*1.5),
    cos(p.x*6.0 - t*0.45 + sin(p.y*5.0 + t*0.3)*1.5)
  ) * 0.09;
  g += vec2(sin(p.x*17.0 + t*0.9), cos(p.y*19.0 - t*0.8)) * 0.035;

  // Click ripples
  for (int i = 0; i < 8; i++){
    vec4 r = uRipples[i];
    float age = t - r.z;
    if (age > 0.0 && age < 5.0){
      vec2 d = p - vec2(r.x * aspect, r.y);
      float len = length(d);
      float x = len - age * 0.32;
      float env = exp(-x * x * 70.0);
      float fade = exp(-age * 0.75) / (1.0 + len * 3.0) * smoothstep(0.0, 0.15, age);
      g += (d / max(len, 1e-4)) * cos(x * 60.0) * env * fade * r.w * 0.9;
    }
  }

  // Cursor disturbance
  vec2 dm = p - vec2(uMouse.x * aspect, uMouse.y);
  float lm = length(dm);
  g += dm / max(lm, 1e-4) * sin(lm * 55.0 - t * 5.0) * exp(-lm * lm * 90.0) * uMouse.z * 0.45;

  // Water colour
  vec3 cDeep  = vec3(0.0196, 0.0314, 0.0353);
  vec3 cWater = vec3(0.0275, 0.0902, 0.0824);
  vec3 cGreen = vec3(0.0902, 0.2314, 0.1961);
  vec2 q1 = uv - vec2(0.22, 0.88), q2 = uv - vec2(0.85, 0.15);
  float glow = exp(-dot(q1, q1) * 3.2);
  float glow2 = exp(-dot(q2, q2) * 4.0);
  vec3 col = mix(cDeep, cWater, smoothstep(0.0, 1.0, 0.35 + 0.5 * uv.y + 0.2 * sin(p.x * 2.0 + t * 0.05)));
  col += cGreen * glow * 0.55 + cGreen * glow2 * 0.25;

  float c = caustics((p + g * 0.02) * 0.9, t * 0.45);
  col += vec3(0.10, 0.30, 0.26) * min(c, 1.2) * 0.5 * (0.5 + glow);

  // Moonlit glints
  vec3 n = normalize(vec3(-g * 1.5, 1.0));
  vec3 H = normalize(normalize(vec3(-0.35, 0.45, 0.8)) + vec3(0.0, 0.0, 1.0));
  col += vec3(0.62, 0.82, 0.76) * pow(max(dot(n, H), 0.0), 140.0) * 0.35;
  col += vec3(0.04, 0.10, 0.09) * length(g) * 0.6;

  // Vignette
  float v = smoothstep(0.95, 0.25, length((uv - 0.5) * vec2(1.1, 1.0)));
  col *= mix(0.45, 1.0, v);

  // Koi, pads and flowers, refracted by the surface
  vec2 duv = g * 0.010; duv.x /= aspect;
  vec4 s = texture2D(uScene, clamp(uv + duv, 0.0, 1.0));
  col = col * (1.0 - s.a) + s.rgb * 0.96;

  col += (hash(gl_FragCoord.xy + fract(t)) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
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

export default function PondBackground({ className = "" }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const host = wrap?.parentElement;
    if (!wrap || !canvas || !host) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;

    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl) { setFallback(true); return; }

    let prog: WebGLProgram, vs: WebGLShader, fs: WebGLShader;
    try {
      vs = compile(gl, gl.VERTEX_SHADER, VERT);
      fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
      prog = gl.createProgram()!;
      gl.attachShader(prog, vs); gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("Link failed");
    } catch {
      setFallback(true);
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uRipples = gl.getUniformLocation(prog, "uRipples");
    const uMouse = gl.getUniformLocation(prog, "uMouse");
    gl.uniform1i(gl.getUniformLocation(prog, "uScene"), 0);

    const scene = createPondScene({
      fishCount: mobile ? 3 : 4,
      padCount: mobile ? 6 : 10,
      lotusCount: mobile ? 2 : 3,
      petalCount: mobile ? 4 : 8,
    });
    const sceneCanvas = document.createElement("canvas");
    const sctx = sceneCanvas.getContext("2d");
    if (!sctx) { setFallback(true); return; }
    const sceneScale = mobile ? 0.5 : 0.7;

    const ripples = new Float32Array(32);
    for (let i = 0; i < 8; i++) ripples[i * 4 + 2] = -1000;
    let rippleIdx = 0;
    const ptr: PointerState = { x: 0, y: 0, active: false };
    const mouse = { x: 0.5, y: 0.5, strength: 0 };
    let cssW = 1, cssH = 1, quality = 1;
    const t0 = performance.now();
    const now = () => (performance.now() - t0) / 1000;

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      cssW = Math.max(1, r.width); cssH = Math.max(1, r.height);
      const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.75) * quality;
      canvas.width = Math.max(1, Math.round(cssW * dpr));
      canvas.height = Math.max(1, Math.round(cssH * dpr));
      sceneCanvas.width = Math.max(1, Math.round(cssW * sceneScale));
      sceneCanvas.height = Math.max(1, Math.round(cssH * sceneScale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      scene.resize(cssW, cssH);
      if (reduced) render(6);
    };

    const render = (t: number) => {
      sctx.setTransform(1, 0, 0, 1, 0, 0);
      sctx.clearRect(0, 0, sceneCanvas.width, sceneCanvas.height);
      sctx.setTransform(sceneScale, 0, 0, sceneScale, 0, 0);
      scene.draw(sctx, t);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sceneCanvas);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, t);
      gl.uniform4fv(uRipples, ripples);
      gl.uniform3f(uMouse, mouse.x, mouse.y, mouse.strength);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const addRipple = (x: number, y: number, amp: number) => {
      const i = rippleIdx++ % 8;
      ripples[i * 4] = x / cssW;
      ripples[i * 4 + 1] = 1 - y / cssH;
      ripples[i * 4 + 2] = now();
      ripples[i * 4 + 3] = amp;
    };

    // ---- pointer (CSS px relative to the pond; independent of canvas scaling) ----
    let lastSpawn = { x: 0, y: 0, t: 0 };
    const local = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onMove = (e: PointerEvent) => {
      const { x, y } = local(e);
      const moved = ptr.active ? Math.hypot(x - ptr.x, y - ptr.y) : 0;
      ptr.x = x; ptr.y = y; ptr.active = true;
      mouse.x = x / cssW; mouse.y = 1 - y / cssH;
      mouse.strength = Math.min(1, mouse.strength + moved * 0.012);
      const t = performance.now();
      if (Math.hypot(x - lastSpawn.x, y - lastSpawn.y) > 60 && t - lastSpawn.t > 260) {
        addRipple(x, y, 0.22);
        lastSpawn = { x, y, t };
      }
    };
    const onDown = (e: PointerEvent) => {
      const { x, y } = local(e);
      addRipple(x, y, 1);
      scene.disturb(x, y, 1);
    };
    const onLeave = () => { ptr.active = false; };

    // ---- loop ----
    let raf = 0, last = performance.now(), acc = 0, frames = 0, inView = true;
    const frame = (ts: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (ts - last) / 1000);
      last = ts;
      mouse.strength *= Math.exp(-2.5 * dt);
      const t = now();
      scene.update(dt, t, ptr);
      render(t);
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

    const onLost = (e: Event) => { e.preventDefault(); setFallback(true); };
    canvas.addEventListener("webglcontextlost", onLost);

    resize();
    if (reduced) {
      for (let k = 0; k < 80; k++) scene.update(0.05, k * 0.05, ptr);
      render(6);
    } else {
      host.addEventListener("pointermove", onMove, { passive: true });
      host.addEventListener("pointerdown", onDown, { passive: true });
      host.addEventListener("pointerleave", onLeave, { passive: true });
    }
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
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerdown", onDown);
      host.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.deleteTexture(tex); gl.deleteBuffer(buf);
      gl.deleteProgram(prog); gl.deleteShader(vs); gl.deleteShader(fs);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return (
    <div ref={wrapRef} aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {/* Static fallback / first-paint backdrop */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_10%,#173B32_0%,#071715_45%,#050809_100%)]" />
      {!fallback && <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />}
    </div>
  );
}