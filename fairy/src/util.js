// Small shared helpers: math, random, colours and reusable paths.
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const pick = (arr) => arr[(Math.random() * arr.length) | 0];
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));

export const ease = {
  outBack(t) { const c = 1.70158; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; },
  outCubic: (t) => 1 - (1 - t) ** 3,
  inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2),
  outElastic(t) { return t === 0 || t === 1 ? t : 2 ** (-10 * t) * Math.sin((t * 10 - 0.75) * (TAU / 3)) + 1; },
};

// Seeded random, so every level's scenery and layout is the same each time.
export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

function hex(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function mix(a, b, t) {
  const x = hex(a), y = hex(b);
  const c = x.map((v, i) => Math.round(lerp(v, y[i], t)));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
export function alpha(h, a) {
  const c = hex(h);
  return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
}

export function starPath(ctx, x, y, r1, r2, n = 5, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? r2 : r1;
    const a = rot + (i * Math.PI) / n;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath();
}

export function heartPath(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + 0.75 * s);
  ctx.bezierCurveTo(x - 0.2 * s, y + 0.55 * s, x - s, y + 0.15 * s, x - s, y - 0.3 * s);
  ctx.bezierCurveTo(x - s, y - 0.85 * s, x - 0.3 * s, y - s, x, y - 0.45 * s);
  ctx.bezierCurveTo(x + 0.3 * s, y - s, x + s, y - 0.85 * s, x + s, y - 0.3 * s);
  ctx.bezierCurveTo(x + s, y + 0.15 * s, x + 0.2 * s, y + 0.55 * s, x, y + 0.75 * s);
  ctx.closePath();
}

// A tapered, curved lock (hair strands, tails, manes, petals).
export function lock(ctx, ax, ay, tx, ty, w, bx = 0, by = 0) {
  const dx = tx - ax, dy = ty - ay, L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L;
  const mx = (ax + tx) / 2 + bx, my = (ay + ty) / 2 + by;
  ctx.beginPath();
  ctx.moveTo(ax + nx * w * 0.5, ay + ny * w * 0.5);
  ctx.quadraticCurveTo(mx + nx * w, my + ny * w, tx, ty);
  ctx.quadraticCurveTo(mx - nx * w, my - ny * w, ax - nx * w * 0.5, ay - ny * w * 0.5);
  ctx.closePath();
}

export function ellipse(ctx, x, y, rx, ry, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU);
}

// Soft round glow sprite, cached per colour.
const glowCache = new Map();
export function glow(ctx, x, y, r, color, a = 1) {
  let g = glowCache.get(color);
  if (!g) {
    g = document.createElement('canvas');
    g.width = g.height = 128;
    const c = g.getContext('2d');
    const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, alpha(color, 1));
    gr.addColorStop(0.35, alpha(color, 0.45));
    gr.addColorStop(1, alpha(color, 0));
    c.fillStyle = gr;
    c.fillRect(0, 0, 128, 128);
    glowCache.set(color, g);
  }
  const pa = ctx.globalAlpha;
  ctx.globalAlpha = pa * a;
  ctx.drawImage(g, x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = pa;
}

// Four-point twinkle.
export function twinkle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

// Fluffy cloud made of bumps, with a shadow and a light edge.
export function cloud(ctx, x, y, w, h, base, shade, hi, r = Math.random) {
  const n = Math.max(3, Math.round(w / (h * 0.62)));
  const b = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const bh = h * (0.5 + 0.5 * Math.sin(t * Math.PI)) * (0.85 + r() * 0.3);
    b.push([x - w / 2 + t * w, y - bh * 0.32, bh * 0.56]);
  }
  const body = (dy, col) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    for (const [bx, by, br] of b) { ctx.moveTo(bx + br, by + dy); ctx.arc(bx, by + dy, br, 0, TAU); }
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h * 0.18 + dy, w, h * 0.42, h * 0.21);
    ctx.fill();
  };
  body(h * 0.12, shade);
  body(0, base);
  if (hi) {
    ctx.fillStyle = hi;
    ctx.beginPath();
    for (const [bx, by, br] of b) { ctx.moveTo(bx - br * 0.2 + br * 0.5, by - br * 0.28); ctx.arc(bx - br * 0.2, by - br * 0.28, br * 0.5, 0, TAU); }
    ctx.fill();
  }
}
