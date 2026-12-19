// The fairy girl: every part is drawn in code, so the wardrobe can change anything.
// Local frame: origin at her waist, head centre at (0,-60), feet near y=68.
import { TAU, lock, ellipse, starPath, heartPath, glow, twinkle } from './util.js';

// lock: 0 = from the start, N = a gift for finishing level N
export const SKIN = [
  { id: 's1', c: '#ffe4d6', d: '#f2bea6' },
  { id: 's2', c: '#f7cba8', d: '#e0a07a' },
  { id: 's3', c: '#d49a6c', d: '#b07548' },
  { id: 's4', c: '#8f5c3f', d: '#6b402a' },
];
export const HAIR = [
  { id: 'gold', name: 'Золотые', c: '#ffd36a', d: '#e5a236', l: '#fff3bd' },
  { id: 'brown', name: 'Каштановые', c: '#9b5832', d: '#6c3618', l: '#cf8b58' },
  { id: 'black', name: 'Чёрные', c: '#3f2c40', d: '#22152b', l: '#78607e' },
  { id: 'ginger', name: 'Рыжие', c: '#f3883a', d: '#c45d18', l: '#ffbd85' },
  { id: 'pink', name: 'Розовые', c: '#ff93cb', d: '#df5f9e', l: '#ffd4ea' },
  { id: 'lilac', name: 'Сиреневые', c: '#b893ff', d: '#875de4', l: '#e6d8ff' },
  { id: 'blue', name: 'Голубые', c: '#7fd0ff', d: '#4699dd', l: '#d6f2ff' },
];
export const STYLE = [
  { id: 'long', name: 'Длинные', lock: 0 },
  { id: 'tails', name: 'Хвостики', lock: 0 },
  { id: 'bun', name: 'Пучок', lock: 1 },
  { id: 'curls', name: 'Кудряшки', lock: 3 },
];
export const DRESS = [
  { id: 'pink', name: 'Розовое', c: '#ff6fae', l: '#ffc3de', d: '#d9468a', lock: 0 },
  { id: 'lilac', name: 'Сиреневое', c: '#a77bff', l: '#ddccff', d: '#7a50d6', lock: 0 },
  { id: 'mint', name: 'Мятное', c: '#3dd3a7', l: '#c2f4e5', d: '#1fa57f', lock: 0 },
  { id: 'sky', name: 'Небесное', c: '#55b8ff', l: '#cbeaff', d: '#2c86d4', lock: 1 },
  { id: 'gold', name: 'Золотое', c: '#ffc23c', l: '#fff1b3', d: '#dc9410', lock: 2 },
  { id: 'night', name: 'Звёздное', c: '#3c2b8c', l: '#9580ea', d: '#22175c', lock: 3, stars: true },
  { id: 'rainbow', name: 'Радужное', c: '#ff7eb3', l: '#fff', d: '#d9468a', lock: 4, rainbow: true },
];
export const WINGS = [
  { id: 'butterfly', name: 'Бабочка', lock: 0 },
  { id: 'fairy', name: 'Стрекоза', lock: 0 },
  { id: 'hearts', name: 'Сердечки', lock: 1 },
  { id: 'angel', name: 'Ангел', lock: 2 },
  { id: 'rainbow', name: 'Радуга', lock: 4 },
];
export const ACC = [
  { id: 'none', name: 'Ничего', lock: 0 },
  { id: 'bow', name: 'Бантик', lock: 0 },
  { id: 'flowers', name: 'Веночек', lock: 0 },
  { id: 'crown', name: 'Корона', lock: 2 },
  { id: 'cat', name: 'Ушки', lock: 3 },
  { id: 'tiara', name: 'Диадема', lock: 4 },
];
export const CATALOG = { dress: DRESS, wings: WINGS, hair: HAIR, style: STYLE, acc: ACC, skin: SKIN };
export const DEFAULT_LOOK = { dress: 'pink', wings: 'butterfly', hair: 'gold', style: 'long', acc: 'bow', skin: 's1' };
export const RAINBOW = ['#ff5d8f', '#ff9a4d', '#ffd84d', '#5fdc8a', '#4cc3ff', '#9b7bff'];

const find = (list, id) => list.find((o) => o.id === id) || list[0];

/* ---------------- wings ---------------- */
function wingShape(ctx, kind) {
  if (kind === 'fairy') {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-18, -30, -70, -92, -92, -78);
    ctx.bezierCurveTo(-104, -64, -46, -16, 0, 0);
    ctx.moveTo(0, 2);
    ctx.bezierCurveTo(-30, 8, -78, 30, -74, 46);
    ctx.bezierCurveTo(-66, 60, -22, 26, 0, 2);
    return;
  }
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-18, -54, -82, -84, -86, -44);
  ctx.bezierCurveTo(-88, -16, -44, -6, 0, 0);
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-32, 4, -66, 22, -58, 46);
  ctx.bezierCurveTo(-48, 62, -12, 32, 0, 0);
}

function oneWing(ctx, kind, look, t, back) {
  const dr = find(DRESS, look.dress);
  if (kind === 'hearts') {
    for (const [x, y, s, r] of [[-38, -34, 34, -0.5], [-30, 24, 22, 0.6]]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(r);
      const g = ctx.createLinearGradient(0, -s, 0, s);
      g.addColorStop(0, '#fff');
      g.addColorStop(1, back ? '#ff7fb8' : '#ffa3cc');
      ctx.fillStyle = g;
      heartPath(ctx, 0, 0, s);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ff5fa2';
      ctx.stroke();
      ctx.restore();
    }
    return;
  }
  if (kind === 'angel') {
    const rows = [[1, '#ffffff'], [0.78, '#f1f6ff'], [0.55, '#ffffff']];
    for (const [k, col] of rows) {
      for (let i = 0; i < 7; i++) {
        const a = -2.2 + i * 0.36;
        const len = (70 - i * 5) * k;
        ctx.save();
        ctx.rotate(a + Math.PI / 2 + 0.25);
        ellipse(ctx, 0, -len * 0.55, 9 * (0.6 + k * 0.5), len * 0.55);
        ctx.fillStyle = back ? '#dfe9fb' : col;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#bcd0f2';
        ctx.stroke();
        ctx.restore();
      }
    }
    return;
  }
  wingShape(ctx, kind);
  if (kind === 'fairy') {
    const g = ctx.createLinearGradient(0, 0, -90, -60);
    g.addColorStop(0, 'rgba(255,255,255,.85)');
    g.addColorStop(1, back ? 'rgba(150,215,255,.55)' : 'rgba(190,235,255,.65)');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(120,190,255,.9)';
    ctx.stroke();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(255,255,255,.9)';
    ctx.beginPath();
    ctx.moveTo(-6, -4); ctx.quadraticCurveTo(-44, -40, -86, -74);
    ctx.moveTo(-6, 4); ctx.quadraticCurveTo(-40, 20, -66, 42);
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.7 + i / 3) % 1;
      twinkle(ctx, -20 - p * 60, -18 - p * 46 + i * 10, 3 + 3 * Math.sin(p * Math.PI), '#fff');
    }
    return;
  }
  const g = ctx.createRadialGradient(0, 0, 4, -30, -10, 92);
  if (kind === 'rainbow') {
    ctx.save();
    ctx.clip();
    for (let i = 0; i < RAINBOW.length; i++) {
      ctx.fillStyle = RAINBOW[RAINBOW.length - 1 - i];
      ctx.beginPath();
      ctx.arc(0, 0, 100 - i * 15, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    if (back) { ctx.fillStyle = 'rgba(80,40,120,.18)'; ctx.fill(); }
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
    return;
  }
  // butterfly: takes the dress colour
  g.addColorStop(0, '#fff');
  g.addColorStop(0.45, dr.l);
  g.addColorStop(1, back ? dr.d : dr.c);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = dr.d;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  for (const [x, y, r] of [[-62, -48, 8], [-44, -58, 5], [-70, -30, 4], [-40, 30, 6], [-50, 16, 3.5]]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
}

function drawWings(ctx, look, t, flap) {
  const s = 0.62 + 0.38 * (0.5 + 0.5 * Math.sin(t * flap));
  ctx.save();
  ctx.translate(-6, -24);
  ctx.save();
  ctx.rotate(-0.32);
  ctx.scale(s * 0.85, 0.92);
  oneWing(ctx, look.wings, look, t, true);
  ctx.restore();
  ctx.save();
  ctx.rotate(0.05);
  ctx.scale(s, 1);
  oneWing(ctx, look.wings, look, t, false);
  ctx.restore();
  ctx.restore();
}

/* ---------------- hair ---------------- */
function hairBack(ctx, look, hr, t) {
  const w = (k) => Math.sin(t * 5 + k) * 4;
  ctx.fillStyle = hr.c;
  ctx.beginPath();
  ctx.arc(0, -61, 31, 0, TAU);
  ctx.fill();
  const st = look.style;
  if (st === 'long') {
    ctx.fillStyle = hr.d;
    lock(ctx, 4, -84, -70, -22 + w(0), 26, 4, -18); ctx.fill();
    lock(ctx, 16, -64, -56, 0 + w(1), 24, 6, -8); ctx.fill();
    ctx.fillStyle = hr.c;
    lock(ctx, -6, -88, -66, -40 + w(2), 26, 4, -20); ctx.fill();
    lock(ctx, 20, -56, -40, 10 + w(3), 22, 8, -4); ctx.fill();
    lock(ctx, 24, -58, 22, -26 + w(4) * 0.4, 14, 6, 0); ctx.fill();
    for (const [x, y, k] of [[-70, -22, 0], [-56, 0, 1], [-66, -40, 2], [-40, 10, 3]]) {
      ctx.fillStyle = k < 2 ? hr.d : hr.c;
      ctx.beginPath(); ctx.arc(x + 3, y + w(k) - 2, 7, 0, TAU); ctx.fill();
    }
  } else if (st === 'tails') {
    ctx.fillStyle = hr.c;
    lock(ctx, -26, -72, -58, -30 + w(0), 24, -10, 0); ctx.fill();
    lock(ctx, 26, -72, 34, -28 + w(1) * 0.6, 22, 12, 0); ctx.fill();
    ctx.fillStyle = hr.d;
    lock(ctx, -26, -70, -50, -36 + w(0), 10, -6, 0); ctx.fill();
  } else if (st === 'bun') {
    ctx.fillStyle = hr.c;
    lock(ctx, -24, -58, -26, -34 + w(0) * 0.3, 14, -4, 0); ctx.fill();
    lock(ctx, 24, -58, 24, -34 + w(1) * 0.3, 14, 4, 0); ctx.fill();
  } else if (st === 'curls') {
    for (let i = 0; i < 4; i++) {
      const ax = 18 - i * 14, ay = -70 + i * 4;
      const tx = -40 - i * 12, ty = -24 + i * 6 + w(i);
      ctx.fillStyle = i % 2 ? hr.d : hr.c;
      lock(ctx, ax, ay, tx, ty, 22, -6, 6); ctx.fill();
      ctx.beginPath(); ctx.arc(tx, ty, 9, 0, TAU); ctx.fill();
      ctx.fillStyle = hr.l;
      ctx.beginPath(); ctx.arc(tx - 2, ty - 3, 3, 0, TAU); ctx.fill();
    }
  }
}

function hairFront(ctx, look, hr) {
  ctx.fillStyle = hr.c;
  ctx.beginPath();
  ctx.arc(0, -61, 30.5, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(31, -46, 25, -36);
  ctx.quadraticCurveTo(21, -48, 19, -58);
  ctx.quadraticCurveTo(15, -60, 13, -66);
  ctx.quadraticCurveTo(11, -58, 8, -54);
  ctx.quadraticCurveTo(5, -62, 3, -67);
  ctx.quadraticCurveTo(0, -58, -3, -54);
  ctx.quadraticCurveTo(-6, -62, -8, -66);
  ctx.quadraticCurveTo(-11, -58, -14, -55);
  ctx.quadraticCurveTo(-17, -60, -19, -62);
  ctx.quadraticCurveTo(-21, -50, -25, -36);
  ctx.quadraticCurveTo(-31, -46, -30, -55);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = hr.l;
  ctx.globalAlpha = 0.8;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -61, 23, Math.PI * 1.18, Math.PI * 1.42);
  ctx.stroke();
  ctx.globalAlpha = 1;
  if (look.style === 'bun') {
    ctx.fillStyle = hr.c;
    ctx.beginPath(); ctx.arc(-2, -95, 14, 0, TAU); ctx.fill();
    ctx.fillStyle = hr.l;
    ctx.beginPath(); ctx.arc(-6, -99, 4, 0, TAU); ctx.fill();
    const dr = find(DRESS, look.dress);
    ctx.fillStyle = dr.c;
    ctx.beginPath(); ctx.roundRect(-14, -86, 24, 6, 3); ctx.fill();
  }
  if (look.style === 'tails') {
    const dr = find(DRESS, look.dress);
    for (const x of [-26, 26]) bow(ctx, x, -72, 0.55, dr);
  }
}

function bow(ctx, x, y, s, dr) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = dr.c;
  ctx.strokeStyle = dr.d;
  ctx.lineWidth = 2.5;
  for (const k of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(14 * k, -16, 26 * k, -10, 24 * k, 2);
    ctx.bezierCurveTo(22 * k, 14, 10 * k, 10, 0, 0);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2 * k, 2); ctx.lineTo(10 * k, 20); ctx.lineTo(4 * k, 18);
    ctx.fill();
  }
  ctx.fillStyle = dr.d;
  ctx.beginPath(); ctx.arc(0, 0, 5, 0, TAU); ctx.fill();
  ctx.restore();
}

/* ---------------- accessories ---------------- */
function accessory(ctx, look, hr, t) {
  const dr = find(DRESS, look.dress);
  switch (look.acc) {
    case 'bow': bow(ctx, -16, -88, 0.95, dr); break;
    case 'flowers': {
      const cols = ['#fff', '#ff9fcb', '#ffe27a', '#c8a6ff', '#fff'];
      for (let i = 0; i < 5; i++) {
        const a = Math.PI * (1.12 + i * 0.19);
        const x = Math.cos(a) * 30, y = -61 + Math.sin(a) * 30;
        ctx.fillStyle = '#6fcf8a';
        ellipse(ctx, x + 6, y + 2, 6, 3, a); ctx.fill();
        ctx.fillStyle = cols[i];
        for (let p = 0; p < 5; p++) {
          const pa = (p / 5) * TAU;
          ctx.beginPath(); ctx.arc(x + Math.cos(pa) * 4.5, y + Math.sin(pa) * 4.5, 3.6, 0, TAU); ctx.fill();
        }
        ctx.fillStyle = '#ffb347';
        ctx.beginPath(); ctx.arc(x, y, 2.6, 0, TAU); ctx.fill();
      }
      break;
    }
    case 'crown': {
      ctx.save();
      ctx.translate(2, -92);
      ctx.rotate(0.12);
      const g = ctx.createLinearGradient(0, -20, 0, 8);
      g.addColorStop(0, '#fff3a8'); g.addColorStop(1, '#f0a81c');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#c97f06';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-18, 6); ctx.lineTo(-20, -14); ctx.lineTo(-9, -4); ctx.lineTo(0, -20);
      ctx.lineTo(9, -4); ctx.lineTo(20, -14); ctx.lineTo(18, 6); ctx.closePath();
      ctx.fill(); ctx.stroke();
      for (const [x, y, c] of [[-20, -15, '#ff6fae'], [0, -21, '#55c8ff'], [20, -15, '#ff6fae']]) {
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, TAU); ctx.fill();
      }
      ctx.fillStyle = '#ff4f8e'; ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, TAU); ctx.fill();
      ctx.restore();
      break;
    }
    case 'cat': {
      for (const k of [-1, 1]) {
        ctx.save();
        ctx.translate(18 * k, -84);
        ctx.rotate(0.35 * k);
        ctx.fillStyle = hr.c;
        ctx.beginPath(); ctx.moveTo(-10, 6); ctx.quadraticCurveTo(-2, -22, 0, -22); ctx.quadraticCurveTo(4, -20, 10, 6); ctx.fill();
        ctx.fillStyle = '#ffb3cf';
        ctx.beginPath(); ctx.moveTo(-5, 4); ctx.quadraticCurveTo(-1, -14, 0, -14); ctx.quadraticCurveTo(2, -12, 5, 4); ctx.fill();
        ctx.restore();
      }
      break;
    }
    case 'tiara': {
      ctx.strokeStyle = '#ffd35a';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(0, -61, 30, Math.PI * 1.22, Math.PI * 1.78); ctx.stroke();
      const tw = 0.8 + 0.2 * Math.sin(t * 6);
      glow(ctx, 0, -94, 26 * tw, '#fff1a6', 0.9);
      ctx.fillStyle = '#ffe066';
      ctx.strokeStyle = '#f0a81c';
      ctx.lineWidth = 2;
      starPath(ctx, 0, -94, 11 * tw, 5 * tw);
      ctx.fill(); ctx.stroke();
      break;
    }
  }
}

/* ---------------- face ---------------- */
function eye(ctx, x, y, side, mood, blink) {
  ctx.strokeStyle = '#3a1f3d';
  ctx.fillStyle = '#3a1f3d';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  if (mood === 'joy') {
    ctx.beginPath(); ctx.arc(x, y + 2, 5.5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    return;
  }
  if (mood === 'oops') {
    ctx.beginPath(); ctx.moveTo(x - 5 * side, y - 4); ctx.lineTo(x + 4 * side, y); ctx.lineTo(x - 5 * side, y + 4); ctx.stroke();
    return;
  }
  if (blink) {
    ctx.beginPath(); ctx.arc(x, y - 1, 5.5, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    return;
  }
  const big = mood === 'wow' ? 1.15 : 1;
  ellipse(ctx, x, y, 6 * big, 7.8 * big); ctx.fill();
  ctx.fillStyle = '#8a4fd8';
  ellipse(ctx, x, y + 2.2, 4.6 * big, 4.8 * big); ctx.fill();
  ctx.fillStyle = '#c9a3ff';
  ellipse(ctx, x, y + 4.2, 2.8 * big, 2.2 * big); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x - 2, y - 3, 2.6 * big, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 2.2, y + 2.6, 1.2, 0, TAU); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 5 * side, y - 5); ctx.lineTo(x + 8.5 * side, y - 8);
  ctx.moveTo(x + 6 * side, y - 2); ctx.lineTo(x + 9.5 * side, y - 3.5);
  ctx.stroke();
}

function face(ctx, sk, hr, mood, blink) {
  eye(ctx, -6, -56, -1, mood, blink);
  eye(ctx, 14, -56, 1, mood, blink);
  ctx.strokeStyle = hr.d;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(-6, -62, 6, Math.PI * 1.25, Math.PI * 1.75); ctx.stroke();
  ctx.beginPath(); ctx.arc(14, -62, 6, Math.PI * 1.25, Math.PI * 1.75); ctx.stroke();
  ctx.fillStyle = 'rgba(255,110,150,.42)';
  ellipse(ctx, -13, -46, 5.5, 3.4); ctx.fill();
  ellipse(ctx, 22, -46, 5.5, 3.4); ctx.fill();
  ctx.strokeStyle = sk.d;
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(5, -50, 1.8, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
  ctx.strokeStyle = '#a8355c';
  ctx.fillStyle = '#c8406b';
  ctx.lineWidth = 2.2;
  if (mood === 'joy') {
    ctx.beginPath(); ctx.moveTo(-1, -45); ctx.quadraticCurveTo(5, -35, 11, -45); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff9db8';
    ellipse(ctx, 5, -40.5, 3, 1.8); ctx.fill();
  } else if (mood === 'wow') {
    ellipse(ctx, 5, -42, 3.4, 4.2); ctx.fill();
  } else if (mood === 'oops') {
    ctx.beginPath(); ctx.moveTo(0, -42); ctx.quadraticCurveTo(2.5, -45, 5, -42); ctx.quadraticCurveTo(7.5, -39, 10, -42); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(5, -46.5, 5, Math.PI * 0.18, Math.PI * 0.82); ctx.stroke();
  }
}

/* ---------------- body ---------------- */
function skirtPath(ctx, t) {
  const n = 6, hem = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    hem.push([-44 + k * 76 - 4, 34 - (1 - k) * 8 + Math.sin(t * 9 + i * 1.4) * 2.6]);
  }
  ctx.beginPath();
  ctx.moveTo(-10, -4);
  ctx.quadraticCurveTo(-30, 8, hem[0][0], hem[0][1]);
  for (let i = 0; i < n; i++) {
    const [x1, y1] = hem[i], [x2, y2] = hem[i + 1];
    ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 8, x2, y2);
  }
  ctx.quadraticCurveTo(24, 10, 10, -4);
  ctx.closePath();
}

function drawDress(ctx, dr, t) {
  // lace petticoat
  ctx.save();
  ctx.translate(-1, 5);
  skirtPath(ctx, t + 0.3);
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.restore();
  skirtPath(ctx, t);
  if (dr.rainbow) {
    ctx.save();
    ctx.clip();
    RAINBOW.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-60, -6 + i * 8, 120, 9); });
    ctx.restore();
  } else {
    const g = ctx.createLinearGradient(0, -4, 0, 44);
    g.addColorStop(0, dr.c);
    g.addColorStop(1, dr.l);
    ctx.fillStyle = g;
    ctx.fill();
  }
  ctx.save();
  skirtPath(ctx, t);
  ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,.08)';
  ctx.beginPath(); ctx.moveTo(-8, -4); ctx.quadraticCurveTo(-40, 20, -50, 50); ctx.lineTo(-60, 50); ctx.lineTo(-60, -10); ctx.fill();
  for (let i = 0; i < 9; i++) {
    const x = -34 + (i % 5) * 15 + (i > 4 ? 7 : 0), y = 10 + (i > 4 ? 14 : 0) + (i % 2) * 4;
    if (dr.stars) { ctx.fillStyle = '#ffe680'; starPath(ctx, x, y, 3.6, 1.6); ctx.fill(); }
    else twinkle(ctx, x, y, 3.2, 'rgba(255,255,255,.85)');
  }
  ctx.restore();
  // bodice
  ctx.fillStyle = dr.rainbow ? '#ff7eb3' : dr.c;
  ctx.beginPath();
  ctx.moveTo(-10, -31); ctx.lineTo(10, -31); ctx.quadraticCurveTo(12, -14, 9, -2); ctx.lineTo(-9, -2); ctx.quadraticCurveTo(-12, -14, -10, -31);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.08)';
  ctx.fillRect(-10, -31, 5, 29);
  ctx.fillStyle = dr.rainbow ? '#ffd84d' : dr.l;
  ctx.beginPath(); ctx.roundRect(-11, -6, 22, 6, 3); ctx.fill();
  ctx.beginPath(); ctx.arc(-11, -3, 4, 0, TAU); ctx.fill();
  // puff sleeves
  ctx.fillStyle = dr.rainbow ? '#fff' : dr.l;
  ctx.beginPath(); ctx.arc(-9, -27, 6.5, 0, TAU); ctx.arc(10, -27, 6.5, 0, TAU); ctx.fill();
}

function limb(ctx, pts, w, col) {
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  ctx.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]);
  ctx.stroke();
}

/**
 * st = { t, lean, mood ('happy'|'joy'|'wow'|'oops'), blink, flap, wand }
 */
export function drawGirl(ctx, look, st) {
  const sk = find(SKIN, look.skin), hr = find(HAIR, look.hair), dr = find(DRESS, look.dress);
  const t = st.t || 0, lean = st.lean || 0;
  ctx.save();
  ctx.rotate(lean);
  drawWings(ctx, look, t, st.flap || 16);
  ctx.save();
  ctx.translate(0, -34); ctx.rotate(-lean * 0.55); ctx.translate(0, 34);
  hairBack(ctx, look, hr, t);
  ctx.restore();
  // legs and shoes
  const k1 = Math.sin(t * 5) * 5, k2 = Math.sin(t * 5 + 2) * 5;
  limb(ctx, [-5, 30, -12, 48, -24 + k1, 62], 7, sk.c);
  limb(ctx, [4, 30, 2, 50, -8 + k2, 68], 7, sk.c);
  ctx.fillStyle = dr.rainbow ? '#9b7bff' : dr.d;
  ellipse(ctx, -27 + k1, 64, 7, 4.5, 0.6); ctx.fill();
  ellipse(ctx, -11 + k2, 71, 7, 4.5, 0.5); ctx.fill();
  // back arm
  limb(ctx, [-9, -26, -20, -18, -31, -14], 6, sk.d);
  drawDress(ctx, dr, t);
  // front arm with wand
  limb(ctx, [9, -26, 22, -30, 31, -42], 6, sk.c);
  ctx.fillStyle = sk.c;
  ctx.beginPath(); ctx.arc(32, -43, 4.2, 0, TAU); ctx.fill();
  if (st.wand !== false) {
    ctx.strokeStyle = '#f2b632';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(30, -40); ctx.lineTo(44, -62); ctx.stroke();
    const tw = 1 + 0.15 * Math.sin(t * 8);
    glow(ctx, 46, -65, 24 * tw, '#fff3a0', 0.85);
    ctx.save();
    ctx.translate(46, -65);
    ctx.rotate(Math.sin(t * 2) * 0.3);
    ctx.fillStyle = '#ffe066';
    ctx.strokeStyle = '#f0a81c';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    starPath(ctx, 0, 0, 10 * tw, 4.6 * tw);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  // head
  ctx.translate(0, -34); ctx.rotate(-lean * 0.55); ctx.translate(0, 34);
  ctx.fillStyle = sk.c;
  ctx.fillRect(-4, -38, 8, 9);
  ctx.beginPath(); ctx.arc(0, -61, 28, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.05)';
  ctx.beginPath(); ctx.arc(-4, -59, 25, Math.PI * 0.5, Math.PI * 1.3); ctx.fill();
  face(ctx, sk, hr, st.mood || 'happy', st.blink);
  hairFront(ctx, look, hr);
  accessory(ctx, look, hr, t);
  ctx.restore();
}
