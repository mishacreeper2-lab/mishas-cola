// Levels and their painted, parallax scenery.
import { TAU, rng, cloud, glow, starPath, twinkle, ellipse, lerp } from './util.js';

export const LEVELS = [
  { name: 'Розовое небо', theme: 'sky', sky: ['#74c2ff', '#b8e1ff', '#ffd3ea'], len: 12500, speed: 250, grumpy: 0.3, item: 'star', friend: 'kitten', rain: 'Звездопад!', key: 0, bpm: 104 },
  { name: 'Конфетная страна', theme: 'candy', sky: ['#ff98ca', '#ffc6e2', '#fff1c6'], len: 13500, speed: 265, grumpy: 0.45, item: 'candy', friend: 'bunny', rain: 'Конфетный дождь!', key: 2, bpm: 110 },
  { name: 'Цветочная поляна', theme: 'flowers', sky: ['#5fc6ff', '#ade7ff', '#effde2'], len: 14500, speed: 280, grumpy: 0.55, item: 'flower', friend: 'puppy', rain: 'Цветочный дождь!', key: 5, bpm: 108 },
  { name: 'Звёздная ночь', theme: 'night', sky: ['#130c38', '#37257c', '#b3579e'], len: 15500, speed: 290, grumpy: 0.65, item: 'star', friend: 'unicorn', rain: 'Звездопад!', key: -3, bpm: 96, night: true },
];

const TW = 1600;
const wrap = (x, w, fn) => { fn(x); if (x - w < 0) fn(x + TW); if (x + w > TW) fn(x - TW); };

function hills(ctx, base, amp, f1, f2, p, top, bottom) {
  const g = ctx.createLinearGradient(0, base - amp, 0, 720);
  g.addColorStop(0, top); g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 720);
  for (let x = 0; x <= TW; x += 8) {
    const y = base - amp * (0.6 * Math.abs(Math.sin((Math.PI * f1 * x) / TW + p)) ** 0.9 + 0.3 * (0.5 + 0.5 * Math.sin((TAU * f2 * x) / TW + p * 2)));
    ctx.lineTo(x, y);
  }
  ctx.lineTo(TW, 720);
  ctx.fill();
}
function softHills(ctx, base, amp, f, p, col) {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(0, 720);
  for (let x = 0; x <= TW; x += 8) ctx.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin((TAU * f * x) / TW + p)) - amp * 0.3 * Math.sin((TAU * (f + 2) * x) / TW));
  ctx.lineTo(TW, 720);
  ctx.fill();
}

function castle(ctx, x, base, s, col, win, roof) {
  ctx.save();
  ctx.translate(x, base);
  ctx.scale(s, s);
  const tower = (tx, w, h) => {
    ctx.fillStyle = col;
    ctx.fillRect(tx - w / 2, -h, w, h);
    ctx.fillStyle = roof || col;
    ctx.beginPath(); ctx.moveTo(tx - w / 2 - 6, -h); ctx.lineTo(tx, -h - w * 1.4); ctx.lineTo(tx + w / 2 + 6, -h); ctx.fill();
    ctx.strokeStyle = roof || col; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(tx, -h - w * 1.4); ctx.lineTo(tx, -h - w * 1.4 - 16); ctx.stroke();
    ctx.fillStyle = win === 'flag' ? '#ff7eb6' : roof || col;
    ctx.beginPath(); ctx.moveTo(tx, -h - w * 1.4 - 16); ctx.lineTo(tx + 14, -h - w * 1.4 - 11); ctx.lineTo(tx, -h - w * 1.4 - 6); ctx.fill();
    if (win && win !== 'flag') {
      ctx.fillStyle = win;
      for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.roundRect(tx - 4, -h + 18 + i * 30, 8, 13, [4, 4, 0, 0]); ctx.fill(); }
    }
  };
  ctx.fillStyle = col;
  ctx.fillRect(-60, -70, 120, 70);
  tower(-58, 26, 120); tower(58, 26, 120); tower(-24, 30, 150); tower(24, 30, 150); tower(0, 36, 190);
  ctx.fillStyle = win && win !== 'flag' ? win : 'rgba(255,255,255,.35)';
  ctx.beginPath(); ctx.roundRect(-12, -36, 24, 36, [12, 12, 0, 0]); ctx.fill();
  ctx.restore();
}

function lollipop(ctx, x, base, h, r, col) {
  ctx.fillStyle = '#fff';
  ctx.fillRect(x - 3, base - h, 6, h);
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.arc(x, base - h, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.9)';
  ctx.lineWidth = r * 0.18;
  ctx.beginPath();
  for (let a = 0; a < TAU * 2.6; a += 0.2) { const rr = (a / (TAU * 2.6)) * r * 0.9; ctx.lineTo(x + Math.cos(a) * rr, base - h + Math.sin(a) * rr); }
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.5)';
  ellipse(ctx, x - r * 0.4, base - h - r * 0.45, r * 0.25, r * 0.15, -0.6); ctx.fill();
}
function cane(ctx, x, base, h) {
  ctx.lineCap = 'round';
  ctx.lineWidth = 12;
  const path = () => { ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, base - h); ctx.arc(x + 18, base - h, 18, Math.PI, 0); };
  ctx.strokeStyle = '#fff'; path(); ctx.stroke();
  ctx.setLineDash([10, 10]); ctx.strokeStyle = '#ff4f7e'; path(); ctx.stroke(); ctx.setLineDash([]);
}
function cupcake(ctx, x, base, s, col) {
  ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
  ctx.fillStyle = '#ffd36b';
  ctx.beginPath(); ctx.moveTo(-34, -40); ctx.lineTo(34, -40); ctx.lineTo(26, 0); ctx.lineTo(-26, 0); ctx.fill();
  ctx.strokeStyle = '#f0a83a'; ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 10, -40); ctx.lineTo(i * 7.6, 0); ctx.stroke(); }
  ctx.fillStyle = col;
  for (const [y, w] of [[-46, 40], [-62, 32], [-76, 20]]) { ellipse(ctx, 0, y, w, 14); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,.45)';
  ellipse(ctx, -12, -66, 10, 5, -0.3); ctx.fill();
  ctx.fillStyle = '#ff3d6e'; ctx.beginPath(); ctx.arc(0, -92, 9, 0, TAU); ctx.fill();
  const cols = ['#fff', '#7fd0ff', '#ffe066', '#9be8b5'];
  for (let i = 0; i < 10; i++) { ctx.fillStyle = cols[i % 4]; ctx.fillRect(-28 + i * 6, -50 + (i % 3) * 8 - (i % 2) * 12, 5, 2.5); }
  ctx.restore();
}
function daisy(ctx, x, base, h, r, petal, center) {
  ctx.strokeStyle = '#4fb85a'; ctx.lineWidth = r * 0.18;
  ctx.beginPath(); ctx.moveTo(x, base); ctx.quadraticCurveTo(x - r * 0.4, base - h * 0.5, x, base - h); ctx.stroke();
  ctx.fillStyle = '#5fc966';
  ellipse(ctx, x - r * 0.55, base - h * 0.45, r * 0.5, r * 0.2, 0.5); ctx.fill();
  ctx.fillStyle = petal;
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; ellipse(ctx, x + Math.cos(a) * r * 0.62, base - h + Math.sin(a) * r * 0.62, r * 0.42, r * 0.2, a); ctx.fill(); }
  ctx.fillStyle = center; ctx.beginPath(); ctx.arc(x, base - h, r * 0.34, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.arc(x - r * 0.1, base - h - r * 0.1, r * 0.12, 0, TAU); ctx.fill();
}
function tulip(ctx, x, base, h, r, col) {
  ctx.strokeStyle = '#4fb85a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, base - h); ctx.stroke();
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x - r, base - h - r * 1.2);
  ctx.lineTo(x - r * 0.5, base - h - r * 0.6); ctx.lineTo(x, base - h - r * 1.3); ctx.lineTo(x + r * 0.5, base - h - r * 0.6); ctx.lineTo(x + r, base - h - r * 1.2);
  ctx.quadraticCurveTo(x + r * 1.05, base - h, x, base - h);
  ctx.quadraticCurveTo(x - r * 1.05, base - h, x - r, base - h - r * 1.2);
  ctx.fill();
}
function mushroom(ctx, x, base, s, cap, dots) {
  ctx.fillStyle = '#fff3e0';
  ctx.beginPath(); ctx.roundRect(x - 9 * s, base - 34 * s, 18 * s, 34 * s, 6 * s); ctx.fill();
  ctx.fillStyle = cap;
  ctx.beginPath(); ctx.ellipse(x, base - 32 * s, 30 * s, 24 * s, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = dots;
  for (const [dx, dy, r] of [[-14, -40, 5], [4, -48, 6], [16, -38, 4], [-2, -38, 3]]) { ctx.beginPath(); ctx.arc(x + dx * s, base + dy * s, r * s, 0, TAU); ctx.fill(); }
}
function tree(ctx, x, base, s, col, dark) {
  ctx.fillStyle = '#a8724a';
  ctx.fillRect(x - 6 * s, base - 50 * s, 12 * s, 50 * s);
  ctx.fillStyle = dark;
  for (const [dx, dy, r] of [[-22, -60, 26], [22, -62, 26], [0, -84, 32]]) { ctx.beginPath(); ctx.arc(x + dx * s, base + dy * s + 4 * s, r * s, 0, TAU); ctx.fill(); }
  ctx.fillStyle = col;
  for (const [dx, dy, r] of [[-22, -60, 24], [22, -62, 24], [0, -84, 30]]) { ctx.beginPath(); ctx.arc(x + dx * s, base + dy * s, r * s, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,.25)';
  ctx.beginPath(); ctx.arc(x - 8 * s, base - 96 * s, 10 * s, 0, TAU); ctx.fill();
}
function crystal(ctx, x, base, s, col) {
  glow(ctx, x, base - 30 * s, 60 * s, col, 0.5);
  ctx.fillStyle = col;
  for (const [dx, h, w, a] of [[0, 60, 14, 0], [-14, 40, 10, -0.35], [14, 44, 10, 0.35]]) {
    ctx.save(); ctx.translate(x + dx * s, base); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(-w * s, 0); ctx.lineTo(-w * s, -h * s * 0.75); ctx.lineTo(0, -h * s); ctx.lineTo(w * s, -h * s * 0.75); ctx.lineTo(w * s, 0); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(-w * s * 0.6, -h * s * 0.7, w * s * 0.35, h * s * 0.6); ctx.fillStyle = col;
    ctx.restore();
  }
}

// Each layer: f = parallax factor, y0..y1 = band it covers, draw(ctx, r)
const PAINT = {
  sky: [
    { f: 0.06, y0: 200, y1: 720, draw(ctx, r) {
      ctx.globalAlpha = 0.45;
      const cols = ['#ff8fb8', '#ffb27a', '#ffe27a', '#8ee6a8', '#8fd3ff', '#b9a0ff'];
      cols.forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(1050, 760, 470 - i * 16, Math.PI, 0); ctx.stroke(); });
      ctx.globalAlpha = 1;
      hills(ctx, 520, 190, 3, 5, 0.4, '#e9dcff', '#f7ecff');
      castle(ctx, 380, 470, 0.7, '#d7c4fb', 'flag', '#c7aef7');
    } },
    { f: 0.22, y0: 0, y1: 720, draw(ctx, r) {
      for (let i = 0; i < 9; i++) {
        const x = (i / 9) * TW + r() * 120, y = 120 + r() * 400, w = 160 + r() * 200;
        wrap(x, w, (xx) => cloud(ctx, xx, y, w, w * 0.4, '#ffffff', '#ffd3ea', 'rgba(255,255,255,.6)', r));
      }
    } },
    { f: 0.55, y0: 560, y1: 720, draw(ctx, r) {
      for (let i = 0; i < 12; i++) {
        const x = (i / 12) * TW, w = 220 + r() * 120;
        wrap(x, w, (xx) => cloud(ctx, xx, 690, w, 150, '#ffffff', '#f6c3e2', null, r));
      }
    } },
  ],
  candy: [
    { f: 0.06, y0: 260, y1: 720, draw(ctx, r) {
      hills(ctx, 560, 200, 2, 4, 1.2, '#c4f1e0', '#e8fbf4');
      castle(ctx, 1100, 520, 0.8, '#ffd8ea', 'flag', '#ff9fcb');
      hills(ctx, 610, 120, 3, 6, 2.1, '#ffd0e6', '#fff0f6');
    } },
    { f: 0.22, y0: 0, y1: 720, draw(ctx, r) {
      for (let i = 0; i < 8; i++) {
        const x = (i / 8) * TW + r() * 100, y = 110 + r() * 360, w = 150 + r() * 160;
        const blue = i % 2;
        wrap(x, w, (xx) => cloud(ctx, xx, y, w, w * 0.45, blue ? '#d4efff' : '#ffd6ec', blue ? '#a9d8f7' : '#f7a9cf', 'rgba(255,255,255,.55)', r));
      }
    } },
    { f: 0.55, y0: 380, y1: 720, draw(ctx, r) {
      const cols = ['#ff6fae', '#7fd0ff', '#ffc23c', '#a77bff', '#3dd3a7'];
      for (let i = 0; i < 10; i++) {
        const x = (i / 10) * TW + r() * 60, k = r();
        if (k < 0.45) wrap(x, 60, (xx) => lollipop(ctx, xx, 640, 120 + r() * 70, 36 + r() * 16, cols[i % 5]));
        else if (k < 0.7) wrap(x, 40, (xx) => cane(ctx, xx, 650, 110 + r() * 40));
        else wrap(x, 50, (xx) => cupcake(ctx, xx, 650, 0.9 + r() * 0.4, cols[(i + 2) % 5]));
      }
      softHills(ctx, 650, 40, 4, 0.5, '#fff5fa');
      ctx.fillStyle = '#ff9fcb';
      ctx.beginPath(); ctx.moveTo(0, 720);
      for (let x = 0; x <= TW; x += 20) ctx.lineTo(x, 680 + Math.sin(x * 0.05) * 6 + (x % 80 === 0 ? 14 : 0));
      ctx.lineTo(TW, 720); ctx.fill();
      for (let i = 0; i < 26; i++) {
        const x = r() * TW, c = cols[i % 5];
        wrap(x, 20, (xx) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(xx, 700, 16, 14, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(xx - 5, 694, 3, 0, TAU); ctx.fill(); });
      }
    } },
  ],
  flowers: [
    { f: 0.06, y0: 300, y1: 720, draw(ctx, r) {
      hills(ctx, 560, 160, 2, 5, 0.8, '#a9e3e8', '#d6f6ef');
      softHills(ctx, 610, 60, 3, 1.4, '#bdeccb');
    } },
    { f: 0.22, y0: 0, y1: 720, draw(ctx, r) {
      for (let i = 0; i < 6; i++) {
        const x = (i / 6) * TW + r() * 150, y = 90 + r() * 220, w = 160 + r() * 160;
        wrap(x, w, (xx) => cloud(ctx, xx, y, w, w * 0.4, '#ffffff', '#d9f0ff', 'rgba(255,255,255,.6)', r));
      }
      softHills(ctx, 640, 50, 3, 0.2, '#98df8c');
      for (let i = 0; i < 7; i++) { const x = r() * TW, s = 0.6 + r() * 0.4; wrap(x, 50, (xx) => tree(ctx, xx, 630 - r() * 10, s, '#79d27a', '#5cb860')); }
    } },
    { f: 0.55, y0: 400, y1: 720, draw(ctx, r) {
      const petals = ['#ffffff', '#ffd1e6', '#fff3a6', '#e6d6ff'];
      for (let i = 0; i < 11; i++) {
        const x = (i / 11) * TW + r() * 60, k = r();
        if (k < 0.5) wrap(x, 60, (xx) => daisy(ctx, xx, 680, 120 + r() * 110, 34 + r() * 18, petals[i % 4], '#ffc23c'));
        else if (k < 0.8) wrap(x, 40, (xx) => tulip(ctx, xx, 680, 90 + r() * 70, 22, ['#ff6fae', '#ff9a4d', '#a77bff'][i % 3]));
        else wrap(x, 40, (xx) => mushroom(ctx, xx, 690, 1 + r() * 0.5, '#ff5d7a', '#fff'));
      }
      softHills(ctx, 690, 26, 5, 0.9, '#6fd165');
      ctx.fillStyle = '#5ec257';
      for (let x = 0; x < TW; x += 14) { ctx.beginPath(); ctx.moveTo(x, 720); ctx.lineTo(x + 6, 676 + (x * 7) % 18); ctx.lineTo(x + 12, 720); ctx.fill(); }
    } },
  ],
  night: [
    { f: 0.05, y0: 250, y1: 720, draw(ctx, r) {
      hills(ctx, 560, 210, 3, 5, 0.3, '#4a3592', '#2b1f63');
      castle(ctx, 820, 500, 1.05, '#251a55', '#ffd76a', '#251a55');
      for (let i = 0; i < 4; i++) glow(ctx, 820 + (i - 1.5) * 34, 420 - (i % 2) * 40, 40, '#ffd76a', 0.25);
    } },
    { f: 0.22, y0: 0, y1: 720, draw(ctx, r) {
      for (let i = 0; i < 7; i++) {
        const x = (i / 7) * TW + r() * 140, y = 150 + r() * 330, w = 170 + r() * 170;
        wrap(x, w, (xx) => cloud(ctx, xx, y, w, w * 0.4, '#4b3b98', '#30256f', 'rgba(255,170,225,.28)', r));
      }
    } },
    { f: 0.55, y0: 500, y1: 720, draw(ctx, r) {
      const cols = ['#9fe7ff', '#ff9be0', '#c8a6ff'];
      for (let i = 0; i < 8; i++) { const x = (i / 8) * TW + r() * 100; wrap(x, 60, (xx) => crystal(ctx, xx, 680, 0.8 + r() * 0.6, cols[i % 3])); }
      for (let i = 0; i < 12; i++) {
        const x = (i / 12) * TW, w = 220 + r() * 120;
        wrap(x, w, (xx) => cloud(ctx, xx, 700, w, 140, '#3f3292', '#2a206c', 'rgba(170,200,255,.18)', r));
      }
    } },
  ],
};

export class World {
  constructor() { this.layers = []; this.t = 0; this.dist = 0; }

  build(idx, scale) {
    const L = LEVELS[idx];
    this.L = L; this.idx = idx; this.scale = scale;
    const r = rng(1234 + idx * 77);
    this.layers = PAINT[L.theme].map((def, i) => {
      const c = document.createElement('canvas');
      const h = def.y1 - def.y0;
      c.width = Math.ceil(TW * scale);
      c.height = Math.ceil(h * scale);
      const ctx = c.getContext('2d');
      ctx.scale(scale, scale);
      ctx.translate(0, -def.y0);
      def.draw(ctx, rng(99 + idx * 31 + i * 7));
      return { c, f: def.f, y0: def.y0, h };
    });
    this.stars = Array.from({ length: 130 }, () => [r() * 2400, r() * 520, 0.6 + r() * 1.8, r() * TAU]);
    this.deco = Array.from({ length: L.theme === 'night' ? 26 : 5 }, (_, i) => ({ x: r() * 2400, y: 80 + r() * 380, s: 0.6 + r() * 0.5, p: r() * TAU, c: i % 4 }));
    this.front = [0, 1, 2].map(() => {
      const c = document.createElement('canvas');
      c.width = Math.ceil(420 * scale); c.height = Math.ceil(170 * scale);
      const x = c.getContext('2d');
      x.scale(scale, scale);
      const night = L.theme === 'night';
      cloud(x, 210, 120, 380, 130, night ? '#4b3e9e' : '#ffffff', night ? '#2f2575' : '#f8d2e8', null, r);
      return c;
    });
    this.shoot = null;
  }

  sky(ctx, VW, t) {
    const L = this.L;
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, L.sky[0]); g.addColorStop(0.55, L.sky[1]); g.addColorStop(1, L.sky[2]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VW, 720);
    if (L.night) {
      for (const [x, y, s, p] of this.stars) {
        const xx = ((x - this.dist * 0.02) % 2400 + 2400) % 2400;
        if (xx > VW) continue;
        const a = 0.45 + 0.55 * Math.sin(t * 2 + p);
        ctx.globalAlpha = a;
        if (s > 2) twinkle(ctx, xx, y, s * 2.4, '#fff7d6');
        else { ctx.fillStyle = '#fff'; ctx.fillRect(xx, y, s, s); }
      }
      ctx.globalAlpha = 1;
      this.moon(ctx, VW * 0.8, 130, t);
      this.shooting(ctx, VW, t);
    } else {
      this.sun(ctx, VW * 0.82, 120, t, L.theme === 'candy');
    }
  }

  sun(ctx, x, y, t, pink) {
    glow(ctx, x, y, 170, pink ? '#fff3c8' : '#fff7cf', 0.9);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * 0.15);
    ctx.fillStyle = pink ? '#ffd27a' : '#ffe27a';
    for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); ctx.beginPath(); ctx.moveTo(-9, -52); ctx.lineTo(0, -76); ctx.lineTo(9, -52); ctx.fill(); }
    ctx.restore();
    const g = ctx.createRadialGradient(x - 14, y - 14, 4, x, y, 48);
    g.addColorStop(0, '#fff8c4'); g.addColorStop(1, '#ffc93c');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, 46, 0, TAU); ctx.fill();
    this.faceOn(ctx, x, y, 1, Math.sin(t * 0.7) > 0.96);
  }

  moon(ctx, x, y, t) {
    glow(ctx, x, y, 160, '#fff1c2', 0.6);
    const g = ctx.createRadialGradient(x - 14, y - 14, 4, x, y, 50);
    g.addColorStop(0, '#fffbe6'); g.addColorStop(1, '#ffe08a');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, 48, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(230,190,110,.35)';
    for (const [dx, dy, r] of [[-20, 18, 7], [22, -18, 5], [16, 24, 4]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, TAU); ctx.fill(); }
    this.faceOn(ctx, x, y, 1, true);
    // a little nightcap
    ctx.fillStyle = '#8f7ae6';
    ctx.beginPath(); ctx.moveTo(x - 40, y - 26); ctx.quadraticCurveTo(x - 10, y - 90, x + 50, y - 70); ctx.quadraticCurveTo(x + 20, y - 50, x + 34, y - 34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(x + 52, y - 70, 8, 0, TAU); ctx.fill();
    const zz = (t * 0.5) % 1;
    ctx.globalAlpha = 1 - zz;
    ctx.fillStyle = '#fff';
    ctx.font = `900 ${18 + zz * 10}px Nunito, sans-serif`;
    ctx.fillText('z', x - 70 - zz * 20, y - 30 - zz * 40);
    ctx.globalAlpha = 1;
  }

  faceOn(ctx, x, y, s, sleepy) {
    ctx.strokeStyle = '#a0521c'; ctx.fillStyle = '#a0521c'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    if (sleepy) {
      ctx.beginPath(); ctx.arc(x - 15, y - 4, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + 15, y - 4, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    } else {
      ellipse(ctx, x - 15, y - 6, 4.5, 6); ctx.fill();
      ellipse(ctx, x + 15, y - 6, 4.5, 6); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(x - 16.5, y - 8, 1.8, 0, TAU); ctx.arc(x + 13.5, y - 8, 1.8, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,120,120,.4)';
    ellipse(ctx, x - 26, y + 8, 7, 4); ctx.fill();
    ellipse(ctx, x + 26, y + 8, 7, 4); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y + 6, 10, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }

  shooting(ctx, VW, t) {
    if (!this.shoot && Math.random() < 0.006) this.shoot = { x: Math.random() * VW, y: Math.random() * 200, life: 0 };
    const s = this.shoot;
    if (!s) return;
    s.life += 1 / 60;
    const x = s.x + s.life * 700, y = s.y + s.life * 260;
    const g = ctx.createLinearGradient(x, y, x - 140, y - 52);
    g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = g; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 140, y - 52); ctx.stroke();
    twinkle(ctx, x, y, 8, '#fff');
    if (s.life > 1.2) this.shoot = null;
  }

  layer(ctx, i, VW) {
    const l = this.layers[i];
    if (!l) return;
    const off = (this.dist * l.f) % TW;
    let x = Math.round(-off * this.scale) / this.scale;
    for (; x < VW; x += TW) ctx.drawImage(l.c, x, l.y0, TW, l.h);
  }

  decor(ctx, VW, t) {
    const th = this.L.theme;
    for (const d of this.deco) {
      const x = ((d.x - this.dist * (th === 'night' ? 0.4 : 0.15)) % 2400 + 2400) % 2400 - 100;
      if (x > VW + 100) continue;
      const y = d.y + Math.sin(t + d.p) * 12;
      if (th === 'night') { glow(ctx, x, y, 18 * d.s, d.c % 2 ? '#fff59a' : '#b6f7ff', 0.5 + 0.5 * Math.sin(t * 3 + d.p)); continue; }
      if (th === 'flowers') { butterfly(ctx, x, y, d.s, t + d.p, ['#ff8fc8', '#ffd23c', '#8fd3ff', '#b994ff'][d.c]); continue; }
      balloon(ctx, x, y, d.s * 0.9, ['#ff7eb6', '#ffd23c', '#7fd0ff', '#b994ff'][d.c]);
    }
  }

  frontClouds(ctx, VW) {
    const span = VW + 900;
    for (let i = 0; i < 3; i++) {
      const x = ((i * 700 - this.dist * 1.3) % span + span) % span - 450;
      ctx.drawImage(this.front[i], x, 610 + i * 18, 420, 170);
    }
  }
}

export function balloon(ctx, x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = 'rgba(120,80,60,.6)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-18, 30); ctx.lineTo(-9, 60); ctx.moveTo(18, 30); ctx.lineTo(9, 60); ctx.stroke();
  ctx.fillStyle = '#c98a55'; ctx.beginPath(); ctx.roundRect(-11, 58, 22, 16, 3); ctx.fill();
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(0, 44); ctx.bezierCurveTo(-60, 0, -40, -62, 0, -62); ctx.bezierCurveTo(40, -62, 60, 0, 0, 44); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.6)';
  ctx.beginPath(); ctx.moveTo(0, 44); ctx.bezierCurveTo(-16, 0, -14, -60, 0, -62); ctx.bezierCurveTo(14, -60, 16, 0, 0, 44); ctx.fill();
  ctx.restore();
}

export function butterfly(ctx, x, y, s, t, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const f = 0.35 + 0.65 * Math.abs(Math.sin(t * 9));
  ctx.fillStyle = col;
  for (const k of [-1, 1]) {
    ctx.save(); ctx.scale(k * f, 1);
    ellipse(ctx, 12, -8, 13, 10, -0.5); ctx.fill();
    ellipse(ctx, 9, 8, 8, 7, 0.4); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#5a3a5a'; ellipse(ctx, 0, 0, 2.5, 11); ctx.fill();
  ctx.restore();
}

export function thumb(idx, canvas) {
  const w = new World();
  const ctx = canvas.getContext('2d');
  const s = canvas.height / 720;
  w.build(idx, s);
  w.dist = 300;
  ctx.save();
  ctx.scale(s, s);
  const VW = canvas.width / s;
  w.sky(ctx, VW, 0);
  for (let i = 0; i < w.layers.length; i++) w.layer(ctx, i, VW);
  ctx.restore();
}

export { lerp };
