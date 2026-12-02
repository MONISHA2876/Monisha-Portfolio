// Pond scene: koi simulation, lily pads, lotus flowers and petals.
// Pure 2D-canvas drawing in CSS-pixel space. The WebGL water shader samples the
// result as a texture, so everything here gets refracted by ripples for free.

export interface PointerState { x: number; y: number; active: boolean }
export interface SceneOptions { fishCount: number; padCount: number; lotusCount: number; petalCount: number }
export interface PondScene {
  resize(w: number, h: number): void;
  update(dt: number, t: number, pointer: PointerState): void;
  draw(ctx: CanvasRenderingContext2D, t: number): void;
  /** Called on click: pushes pads/petals away and startles nearby koi. */
  disturb(x: number, y: number, strength: number): void;
}

interface V { x: number; y: number }
const TAU = Math.PI * 2;
const N = 16; // spine points per fish

function mulberry32(a: number) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
function angleDiff(a: number, b: number) {
  let d = b - a;
  while (d > Math.PI) d -= TAU;
  while (d < -Math.PI) d += TAU;
  return d;
}

/* ------------------------------ Koi ------------------------------ */

interface Patch { u: number; lat: number; ru: number; rw: number; color: string }
const PATCH_COLORS = ["#d9561f", "#c2381f", "#e8803a"];

class Koi {
  spine: V[] = [];
  pts: V[] = [];
  fwd: V[] = [];
  nrm: V[] = [];
  wd: number[] = [];
  heading: number;
  speed: number;
  target: V = { x: 0, y: 0 };
  targetAge = 99;
  phase: number;
  fear = 0;
  fx = 0;
  fy = 0;
  maxW: number;
  patches: Patch[] = [];

  constructor(
    public L: number,
    public baseSpeed: number,
    public turnRate: number,
    w: number,
    h: number,
    rnd: () => number,
    variant: number
  ) {
    this.maxW = L * 0.095;
    this.heading = rnd() * TAU;
    this.speed = baseSpeed;
    this.phase = rnd() * TAU;
    const hx = rnd() * w;
    const hy = rnd() * h;
    const seg = L / (N - 1);
    for (let i = 0; i < N; i++) {
      this.spine.push({ x: hx - Math.cos(this.heading) * seg * i, y: hy - Math.sin(this.heading) * seg * i });
      this.pts.push({ x: 0, y: 0 });
      this.fwd.push({ x: 1, y: 0 });
      this.nrm.push({ x: 0, y: 1 });
      this.wd.push(0);
    }
    // Colour patches (variant 0 = tancho-style head spot, others = irregular patches)
    if (variant % 3 === 0) {
      this.patches.push({ u: 0.07, lat: 0, ru: 0.13, rw: 0.75, color: PATCH_COLORS[1] });
      this.patches.push({ u: 0.55, lat: 0.25, ru: 0.1, rw: 0.35, color: PATCH_COLORS[0] });
    } else {
      const n = 3 + Math.floor(rnd() * 3);
      for (let i = 0; i < n; i++) {
        this.patches.push({
          u: 0.1 + (i / n) * 0.72 + rnd() * 0.06,
          lat: (rnd() - 0.5) * 0.7,
          ru: 0.12 + rnd() * 0.12,
          rw: 0.45 + rnd() * 0.4,
          color: PATCH_COLORS[Math.floor(rnd() * PATCH_COLORS.length)],
        });
      }
    }
    this.pose();
  }

  scaleBy(sx: number, sy: number) {
    for (const p of this.spine) { p.x *= sx; p.y *= sy; }
    this.target.x *= sx; this.target.y *= sy;
    this.pose();
  }

  private pickTarget(w: number, h: number, rnd: () => number) {
    const head = this.spine[0];
    for (let i = 0; i < 6; i++) {
      this.target.x = (-0.05 + 1.1 * rnd()) * w;
      this.target.y = (-0.05 + 1.1 * rnd()) * h;
      if (Math.hypot(this.target.x - head.x, this.target.y - head.y) > 0.3 * Math.max(w, h)) break;
    }
    this.targetAge = 0;
  }

  startle(x: number, y: number, amount: number) {
    this.fear = Math.max(this.fear, amount);
    this.fx = x; this.fy = y;
  }

  update(dt: number, t: number, w: number, h: number, ptr: PointerState, rnd: () => number) {
    const head = this.spine[0];
    this.targetAge += dt;
    let dxT = this.target.x - head.x;
    let dyT = this.target.y - head.y;
    let dT = Math.hypot(dxT, dyT);
    if (dT < this.L * 0.9 || this.targetAge > 14) {
      this.pickTarget(w, h, rnd);
      dxT = this.target.x - head.x; dyT = this.target.y - head.y; dT = Math.hypot(dxT, dyT);
    }
    let vx = dxT / (dT || 1);
    let vy = dyT / (dT || 1);
    // slow organic wobble so paths never look ruler-straight
    const wob = Math.sin(t * 0.45 + this.phase) * 0.35;
    const c = Math.cos(wob), s = Math.sin(wob);
    [vx, vy] = [vx * c - vy * s, vx * s + vy * c];

    let avoid = 0;
    if (ptr.active) {
      const dx = head.x - ptr.x, dy = head.y - ptr.y;
      const d = Math.hypot(dx, dy);
      const R = this.L * 1.1;
      if (d < R && d > 1) {
        avoid = Math.pow(1 - d / R, 1.5);
        vx += (dx / d) * avoid * 1.4;
        vy += (dy / d) * avoid * 1.4;
      }
    }
    if (this.fear > 0.02) {
      const dx = head.x - this.fx, dy = head.y - this.fy;
      const d = Math.hypot(dx, dy) || 1;
      vx += (dx / d) * Math.min(1, this.fear) * 2;
      vy += (dy / d) * Math.min(1, this.fear) * 2;
      this.fear *= Math.exp(-0.9 * dt);
    }

    const diff = angleDiff(this.heading, Math.atan2(vy, vx));
    const maxTurn = this.turnRate * (1 + avoid + this.fear) * dt;
    this.heading += clamp(diff, -maxTurn, maxTurn);
    const turnPenalty = 1 - 0.45 * Math.min(1, Math.abs(diff) / 1.5);
    const targetSpeed = this.baseSpeed * turnPenalty * (1 + this.fear * 1.6 + avoid * 0.6);
    this.speed += (targetSpeed - this.speed) * Math.min(1, dt * 2);

    head.x += Math.cos(this.heading) * this.speed * dt;
    head.y += Math.sin(this.heading) * this.speed * dt;

    const seg = this.L / (N - 1);
    for (let i = 1; i < N; i++) {
      const a = this.spine[i - 1], b = this.spine[i];
      const dx = a.x - b.x, dy = a.y - b.y;
      const d = Math.hypot(dx, dy) || 1;
      b.x = a.x - (dx / d) * seg;
      b.y = a.y - (dy / d) * seg;
    }
    this.phase += dt * (2.2 + (this.speed / this.L) * 5);
    this.pose();
  }

  private pose() {
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1);
      const a = this.spine[Math.max(i - 1, 0)], b = this.spine[Math.min(i + 1, N - 1)];
      let fx = a.x - b.x, fy = a.y - b.y;
      const l = Math.hypot(fx, fy) || 1;
      fx /= l; fy /= l;
      const nx = -fy, ny = fx;
      const wag = Math.sin(this.phase - u * 4.2) * this.L * 0.075 * Math.pow(u, 1.4);
      this.pts[i].x = this.spine[i].x + nx * wag;
      this.pts[i].y = this.spine[i].y + ny * wag;
      this.fwd[i].x = fx; this.fwd[i].y = fy;
      this.nrm[i].x = nx; this.nrm[i].y = ny;
      this.wd[i] = this.maxW * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.55)), 0.7) * (1 - 0.55 * u) + 0.4;
    }
  }

  bodyPath(): Path2D {
    const p = new Path2D();
    for (let i = 0; i < N; i++) {
      const x = this.pts[i].x + this.nrm[i].x * this.wd[i];
      const y = this.pts[i].y + this.nrm[i].y * this.wd[i];
      i === 0 ? p.moveTo(x, y) : p.lineTo(x, y);
    }
    for (let i = N - 1; i >= 0; i--) {
      p.lineTo(this.pts[i].x - this.nrm[i].x * this.wd[i], this.pts[i].y - this.nrm[i].y * this.wd[i]);
    }
    p.closePath();
    return p;
  }

  drawShadow(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.translate(this.L * 0.05, this.L * 0.09);
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.fill(this.bodyPath());
    ctx.restore();
  }

  private at(u: number) {
    const f = clamp(u, 0, 1) * (N - 1);
    const i = Math.min(N - 2, Math.floor(f)), k = f - i;
    const a = this.pts[i], b = this.pts[i + 1];
    const fa = this.fwd[i], fb = this.fwd[i + 1];
    return {
      x: a.x + (b.x - a.x) * k,
      y: a.y + (b.y - a.y) * k,
      ang: Math.atan2(fa.y + (fb.y - fa.y) * k, fa.x + (fb.x - fa.x) * k),
      w: this.wd[i] + (this.wd[i + 1] - this.wd[i]) * k,
    };
  }

  draw(ctx: CanvasRenderingContext2D) {
    const L = this.L;
    const dir = (a: number) => ({ x: Math.cos(a), y: Math.sin(a) });

    // Pectoral fins
    const fp = this.at(0.2);
    const back = fp.ang + Math.PI;
    for (const side of [-1, 1]) {
      const flap = 0.9 + 0.25 * Math.sin(this.phase * 0.8 + side);
      const ang = back + side * flap;
      const nx = -Math.sin(fp.ang) * side, ny = Math.cos(fp.ang) * side;
      const bx = fp.x + nx * fp.w * 0.9, by = fp.y + ny * fp.w * 0.9;
      const d = dir(ang), c1 = dir(ang - side * 0.55), c2 = dir(ang + side * 0.6);
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + c1.x * L * 0.12, by + c1.y * L * 0.12, bx + d.x * L * 0.17, by + d.y * L * 0.17);
      ctx.quadraticCurveTo(bx + c2.x * L * 0.1, by + c2.y * L * 0.1, bx, by);
      ctx.fillStyle = "rgba(240,235,225,0.4)";
      ctx.fill();
    }

    // Tail fin
    const tb = this.pts[N - 1];
    const tang = Math.atan2(-this.fwd[N - 1].y, -this.fwd[N - 1].x) + Math.sin(this.phase - 5) * 0.35;
    const tl = L * 0.3;
    const p1 = dir(tang + 0.45), p2 = dir(tang - 0.45), cm = dir(tang);
    const c1 = dir(tang + 0.6), c2 = dir(tang - 0.6);
    const tip = dir(tang);
    const g = ctx.createLinearGradient(tb.x, tb.y, tb.x + tip.x * tl, tb.y + tip.y * tl);
    g.addColorStop(0, "rgba(245,238,226,0.6)");
    g.addColorStop(1, "rgba(245,238,226,0.06)");
    ctx.beginPath();
    ctx.moveTo(tb.x, tb.y);
    ctx.quadraticCurveTo(tb.x + c1.x * tl * 0.55, tb.y + c1.y * tl * 0.55, tb.x + p1.x * tl, tb.y + p1.y * tl);
    ctx.quadraticCurveTo(tb.x + cm.x * tl * 0.5, tb.y + cm.y * tl * 0.5, tb.x + p2.x * tl, tb.y + p2.y * tl);
    ctx.quadraticCurveTo(tb.x + c2.x * tl * 0.55, tb.y + c2.y * tl * 0.55, tb.x, tb.y);
    ctx.fillStyle = g;
    ctx.fill();

    // Body
    const body = this.bodyPath();
    ctx.save();
    ctx.fillStyle = "#eee8da";
    ctx.fill(body);
    ctx.clip(body);
    for (const pt of this.patches) {
      const a = this.at(pt.u);
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(a.ang);
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = 0.35; // feathered edge
      ctx.beginPath(); ctx.ellipse(0, pt.lat * a.w, pt.ru * L * 0.62, pt.rw * this.maxW * 1.15, 0, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.92;
      ctx.beginPath(); ctx.ellipse(0, pt.lat * a.w, pt.ru * L * 0.5, pt.rw * this.maxW, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
    // soft dorsal highlight
    ctx.beginPath();
    ctx.moveTo(this.pts[0].x, this.pts[0].y);
    for (let i = 1; i < N; i++) ctx.lineTo(this.pts[i].x, this.pts[i].y);
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = this.maxW * 0.9;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = "rgba(15,25,22,0.28)";
    ctx.lineWidth = 1;
    ctx.stroke(body);

    // Eyes
    const e = this.at(0.075);
    ctx.fillStyle = "#101614";
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(e.x - Math.sin(e.ang) * e.w * 0.6 * side, e.y + Math.cos(e.ang) * e.w * 0.6 * side, L * 0.011, 0, TAU);
      ctx.fill();
    }
  }
}

/* ------------------------ Floating things ------------------------ */

class Floater {
  ox = 0; oy = 0; vx = 0; vy = 0;
  px: number; py: number;
  rot: number; rotSpd: number;
  constructor(
    public bx: number, public by: number, public ph: number, public ph2: number,
    public drift: number, rot: number, public baseRot: number
  ) {
    this.px = bx; this.py = by; this.rot = rot; this.rotSpd = baseRot;
  }
  update(dt: number, t: number) {
    this.vx -= this.ox * 2.2 * dt; this.vy -= this.oy * 2.2 * dt;
    const damp = Math.exp(-1.2 * dt);
    this.vx *= damp; this.vy *= damp;
    this.ox += this.vx * dt; this.oy += this.vy * dt;
    this.rotSpd += (this.baseRot - this.rotSpd) * dt * 0.8;
    this.rot += this.rotSpd * dt;
    this.px = this.bx + Math.sin(t * 0.13 + this.ph) * this.drift + Math.sin(t * 0.31 + this.ph2) * this.drift * 0.3 + this.ox;
    this.py = this.by + Math.cos(t * 0.11 + this.ph2) * this.drift + Math.cos(t * 0.27 + this.ph) * this.drift * 0.3 + this.oy;
  }
}
class Pad extends Floater { constructor(f: Floater, public r: number, public flower: number) { super(f.bx, f.by, f.ph, f.ph2, f.drift, f.rot, f.baseRot); } }

function padPath(r: number) {
  const p = new Path2D();
  p.moveTo(0, 0);
  p.arc(0, 0, r, 0.22, TAU - 0.22);
  p.closePath();
  return p;
}

function drawPad(ctx: CanvasRenderingContext2D, pad: Pad) {
  const path = padPath(pad.r);
  ctx.save();
  ctx.translate(pad.px + pad.r * 0.08, pad.py + pad.r * 0.12);
  ctx.rotate(pad.rot);
  ctx.scale(1, 0.94);
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.fill(path);
  ctx.restore();

  ctx.save();
  ctx.translate(pad.px, pad.py);
  ctx.rotate(pad.rot);
  ctx.scale(1, 0.94);
  const g = ctx.createRadialGradient(-pad.r * 0.2, -pad.r * 0.2, pad.r * 0.05, 0, 0, pad.r);
  g.addColorStop(0, "#245546");
  g.addColorStop(1, "#122e27");
  ctx.fillStyle = g;
  ctx.fill(path);
  ctx.lineWidth = 0.8;
  ctx.strokeStyle = "rgba(5,20,16,0.45)";
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = 0.5 + (i / 8) * (TAU - 1);
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * pad.r * 0.92, Math.sin(a) * pad.r * 0.92);
  }
  ctx.stroke();
  ctx.strokeStyle = "rgba(120,180,150,0.22)";
  ctx.lineWidth = 1;
  ctx.stroke(path);
  ctx.restore();
}

const LOTUS_RINGS = [
  { n: 9, len: 1.0, wid: 0.36, off: 0, c0: "#f3d3df", c1: "#d98aa9" },
  { n: 8, len: 0.82, wid: 0.34, off: TAU / 16, c0: "#f6dce6", c1: "#e7a0bc" },
  { n: 6, len: 0.56, wid: 0.34, off: 0.2, c0: "#f9e8ee", c1: "#eeb2c9" },
];

function drawLotus(ctx: CanvasRenderingContext2D, x: number, y: number, R: number, rot: number) {
  for (const ring of LOTUS_RINGS) {
    const len = R * ring.len, wd = len * ring.wid;
    for (let k = 0; k < ring.n; k++) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot + ring.off + (k * TAU) / ring.n);
      const g = ctx.createLinearGradient(0, 0, len, 0);
      g.addColorStop(0, ring.c0);
      g.addColorStop(1, ring.c1);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(len * 0.25, -wd, len * 0.8, -wd * 0.9, len, 0);
      ctx.bezierCurveTo(len * 0.8, wd * 0.9, len * 0.25, wd, 0, 0);
      ctx.fillStyle = g;
      ctx.globalAlpha = 0.95;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "rgba(120,50,80,0.25)";
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.fillStyle = "#d9b36a";
  ctx.beginPath(); ctx.arc(x, y, R * 0.13, 0, TAU); ctx.fill();
}

function drawPetal(ctx: CanvasRenderingContext2D, f: Floater, size: number) {
  ctx.save();
  ctx.translate(f.px, f.py);
  ctx.rotate(f.rot);
  ctx.beginPath();
  ctx.moveTo(-size, 0);
  ctx.quadraticCurveTo(0, -size * 0.7, size, 0);
  ctx.quadraticCurveTo(0, size * 0.7, -size, 0);
  ctx.fillStyle = "rgba(231,160,188,0.72)";
  ctx.fill();
  ctx.restore();
}

/* ------------------------------ Scene ------------------------------ */

export function createPondScene(opts: SceneOptions): PondScene {
  const rnd = mulberry32(7);
  let W = 0, H = 0;
  let fish: Koi[] = [];
  let pads: Pad[] = [];
  let petals: Floater[] = [];
  const petalSize: number[] = [];

  function edgePoint(r: () => number, pad: number): V | null {
    const rx = W * (W < 600 ? 0.48 : 0.32), ry = H * 0.27;
    for (let i = 0; i < 30; i++) {
      const x = (-0.03 + 1.06 * r()) * W, y = (-0.03 + 1.06 * r()) * H;
      const dx = (x - W / 2) / (rx + pad), dy = (y - H / 2) / (ry + pad);
      if (dx * dx + dy * dy > 1) return { x, y };
    }
    return null;
  }

  function buildFloaters() {
    const r = mulberry32(42);
    pads = []; petals = []; petalSize.length = 0;
    const base = clamp(Math.min(W, H) * 0.055, 16, 44);
    const placed: { x: number; y: number; r: number }[] = [];
    for (let i = 0; i < opts.padCount * 4 && pads.length < opts.padCount; i++) {
      const rad = base * (0.7 + r() * 0.8);
      const p = edgePoint(r, rad);
      if (!p || placed.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < (q.r + rad) * 0.95)) continue;
      placed.push({ ...p, r: rad });
      const f = new Floater(p.x, p.y, r() * TAU, r() * TAU, 4 + r() * 6, r() * TAU, (r() - 0.5) * 0.06);
      pads.push(new Pad(f, rad, 0));
    }
    [...pads].sort((a, b) => b.r - a.r).slice(0, opts.lotusCount).forEach((p) => (p.flower = 1));
    for (let i = 0; i < opts.petalCount; i++) {
      const p = edgePoint(r, 0);
      if (!p) continue;
      petals.push(new Floater(p.x, p.y, r() * TAU, r() * TAU, 10 + r() * 14, r() * TAU, (r() - 0.5) * 0.3));
      petalSize.push(clamp(base * 0.3, 5, 11) * (0.8 + r() * 0.5));
    }
  }

  return {
    resize(w, h) {
      const pw = W, ph = H;
      W = w; H = h;
      if (!fish.length) {
        const L0 = clamp(Math.min(w, h) * 0.17, 70, 175);
        for (let i = 0; i < opts.fishCount; i++) {
          const L = L0 * (0.85 + rnd() * 0.3);
          fish.push(new Koi(L, L * (0.28 + rnd() * 0.22), 0.7 + rnd() * 0.4, w, h, rnd, i));
        }
      } else if (pw > 0 && ph > 0) {
        fish.forEach((f) => f.scaleBy(w / pw, h / ph));
      }
      buildFloaters();
    },
    update(dt, t, ptr) {
      for (const f of fish) f.update(dt, t, W, H, ptr, rnd);
      for (const p of pads) p.update(dt, t);
      for (const p of petals) p.update(dt, t);
    },
    draw(ctx, t) {
      for (const f of fish) f.drawShadow(ctx);
      for (const f of fish) f.draw(ctx);
      for (const p of pads) drawPad(ctx, p);
      for (const p of pads) {
        if (p.flower) drawLotus(ctx, p.px - p.r * 0.08, p.py - p.r * 0.08, p.r * 0.75 * (1 + 0.015 * Math.sin(t * 0.8 + p.ph)), p.rot * 0.4);
      }
      petals.forEach((p, i) => drawPetal(ctx, p, petalSize[i]));
    },
    disturb(x, y, strength) {
      for (const f of [...pads, ...petals]) {
        const dx = f.px - x, dy = f.py - y, d = Math.hypot(dx, dy);
        if (d < 300 && d > 1) {
          const k = (1 - d / 300) * strength * 70;
          f.vx += (dx / d) * k; f.vy += (dy / d) * k;
          f.rotSpd += (rnd() - 0.5) * 0.25 * (1 - d / 300);
        }
      }
      for (const k of fish) {
        const d = Math.hypot(k.spine[0].x - x, k.spine[0].y - y);
        if (d < 260) k.startle(x, y, strength * (1 - d / 260));
      }
    },
  };
}