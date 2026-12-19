// Everything the fairy meets: treats, friends in bubbles, grumpy clouds, the unicorn.
import { TAU, starPath, heartPath, ellipse, glow, twinkle, cloud, lock } from './util.js';
import { RAINBOW } from './girl.js';

const CANDY = ['#ff6fae', '#55c8ff', '#ffc23c', '#a77bff', '#3dd3a7'];

export function drawStar(ctx, x, y, r, t, halo = true) {
  const gold = '#ffd84a';
  if (halo) glow(ctx, x, y, r * 2.4, '#fff4a8', 0.7);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 2) * 0.18);
  ctx.lineJoin = 'round';
  ctx.lineWidth = r * 0.28;
  ctx.strokeStyle = '#f5a91c';
  starPath(ctx, 0, 0, r, r * 0.52);
  ctx.stroke();
  const g = ctx.createLinearGradient(0, -r, 0, r);
  g.addColorStop(0, '#fff6b0'); g.addColorStop(1, gold);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.fillStyle = '#8a4b12';
  ellipse(ctx, -r * 0.2, -r * 0.05, r * 0.08, r * 0.12); ctx.fill();
  ellipse(ctx, r * 0.2, -r * 0.05, r * 0.08, r * 0.12); ctx.fill();
  ctx.fillStyle = 'rgba(255,110,130,.5)';
  ellipse(ctx, -r * 0.36, r * 0.14, r * 0.1, r * 0.06); ctx.fill();
  ellipse(ctx, r * 0.36, r * 0.14, r * 0.1, r * 0.06); ctx.fill();
  ctx.strokeStyle = '#8a4b12'; ctx.lineWidth = r * 0.07; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, r * 0.08, r * 0.14, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.restore();
}

export function drawCandy(ctx, x, y, r, t, k) {
  const c = CANDY[k % CANDY.length];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 2 + k) * 0.35);
  ctx.fillStyle = c;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(s * r * 0.7, 0); ctx.lineTo(s * r * 1.5, -r * 0.6); ctx.quadraticCurveTo(s * r * 1.25, 0, s * r * 1.5, r * 0.6); ctx.closePath(); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, TAU); ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = r * 0.22;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * r * 0.5 - r, -r); ctx.lineTo(i * r * 0.5 + r, r); ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,.7)';
  ellipse(ctx, -r * 0.3, -r * 0.35, r * 0.22, r * 0.12, -0.6); ctx.fill();
  ctx.restore();
}

export function drawFlower(ctx, x, y, r, t, k) {
  const c = ['#ff7eb6', '#ffd23c', '#b994ff', '#ff9a4d', '#ffffff'][k % 5];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(t * 1.2 + k);
  ctx.fillStyle = c;
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.5, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = 'rgba(0,0,0,.08)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffb02e';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.38, 0, TAU); ctx.fill();
  ctx.fillStyle = '#8a4b12';
  ctx.beginPath(); ctx.arc(-r * 0.12, -r * 0.05, r * 0.05, 0, TAU); ctx.arc(r * 0.12, -r * 0.05, r * 0.05, 0, TAU); ctx.fill();
  ctx.restore();
}

export function drawHeart(ctx, x, y, r, t) {
  const s = r * (1 + 0.12 * Math.sin(t * 6));
  glow(ctx, x, y, r * 2.2, '#ffb3d4', 0.6);
  const g = ctx.createLinearGradient(x, y - s, x, y + s);
  g.addColorStop(0, '#ff9cc8'); g.addColorStop(1, '#ff3d86');
  ctx.fillStyle = g;
  heartPath(ctx, x, y, s);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.7)';
  ellipse(ctx, x - s * 0.45, y - s * 0.45, s * 0.2, s * 0.12, -0.7); ctx.fill();
}

export function drawGem(ctx, x, y, r, t) {
  glow(ctx, x, y, r * 3, '#c7f3ff', 0.8);
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 3) * 3);
  const top = -r * 0.45;
  const faces = [
    [[-r, top], [-r * 0.45, -r], [-r * 0.2, top], '#ffc3e6'],
    [[-r * 0.2, top], [-r * 0.45, -r], [r * 0.45, -r], [r * 0.2, top], '#ffe3f3'],
    [[r * 0.2, top], [r * 0.45, -r], [r, top], '#ff9fd2'],
    [[-r, top], [0, r], [-r * 0.2, top], '#ff7ec0'],
    [[-r * 0.2, top], [0, r], [r * 0.2, top], '#ffb0da'],
    [[r * 0.2, top], [0, r], [r, top], '#f062ac'],
  ];
  for (const f of faces) {
    ctx.fillStyle = f[f.length - 1];
    ctx.beginPath();
    for (let i = 0; i < f.length - 1; i++) ctx.lineTo(f[i][0], f[i][1]);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-r, top); ctx.lineTo(-r * 0.45, -r); ctx.lineTo(r * 0.45, -r); ctx.lineTo(r, top); ctx.lineTo(0, r); ctx.closePath(); ctx.stroke();
  ctx.restore();
  const p = (t * 1.5) % 1;
  twinkle(ctx, x + r * 0.6, y - r * 0.7, 6 * Math.sin(p * Math.PI), '#fff');
}

export function drawOrb(ctx, x, y, r, t) {
  glow(ctx, x, y, r * 3, '#ffffff', 0.9);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(t * 2);
  RAINBOW.forEach((c, i) => {
    ctx.strokeStyle = c; ctx.lineWidth = r * 0.22;
    ctx.beginPath(); ctx.arc(0, 0, r, (i / 6) * TAU, ((i + 1) / 6) * TAU + 0.05); ctx.stroke();
  });
  ctx.restore();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x, y, r * 0.78, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffd84a'; ctx.strokeStyle = '#f5a91c'; ctx.lineWidth = 2; ctx.lineJoin = 'round';
  starPath(ctx, x, y, r * 0.55, r * 0.26, 5, -Math.PI / 2 + Math.sin(t * 3) * 0.3);
  ctx.fill(); ctx.stroke();
}

/* ---------------- friends ---------------- */
const ANIMALS = {
  kitten: { body: '#ffd6a8', dark: '#f2a35e', inner: '#ffb3c8' },
  bunny: { body: '#ffffff', dark: '#eadff5', inner: '#ffb3cf' },
  puppy: { body: '#efc392', dark: '#a8693c', inner: '#ff8fa8' },
  unicorn: { body: '#ffffff', dark: '#efe2ff', inner: '#ffb3cf' },
};
export const FRIEND_NAMES = { kitten: 'Котёнок', bunny: 'Зайчик', puppy: 'Щенок', unicorn: 'Единорожка' };

function miniWing(ctx, x, y, t, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5 + Math.sin(t * 16) * 0.4);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#cfdcf5'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-8 * s, -18 * s, -26 * s, -16 * s, -24 * s, -4 * s); ctx.bezierCurveTo(-22 * s, 4 * s, -8 * s, 6 * s, 0, 0); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawAnimal(ctx, kind, x, y, s, t, opts = {}) {
  const a = ANIMALS[kind];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const bob = Math.sin(t * 4) * 1.5;
  if (opts.wings) miniWing(ctx, -10, 12, t, 1);
  // body
  ctx.fillStyle = a.body;
  ellipse(ctx, -6, 20 + bob * 0.5, 16, 12); ctx.fill();
  ctx.fillStyle = a.dark;
  ellipse(ctx, -14, 26, 5, 4); ctx.fill();
  ellipse(ctx, 4, 28, 5, 4); ctx.fill();
  // tails
  if (kind === 'kitten') {
    ctx.strokeStyle = a.dark; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-20, 18); ctx.quadraticCurveTo(-36, 10 + Math.sin(t * 5) * 6, -30, -2); ctx.stroke();
  } else if (kind === 'bunny') {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-22, 18, 6, 0, TAU); ctx.fill();
  } else if (kind === 'puppy') {
    ctx.strokeStyle = a.body; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-20, 16); ctx.lineTo(-30, 8 + Math.sin(t * 14) * 5); ctx.stroke();
  } else if (kind === 'unicorn') {
    RAINBOW.forEach((c, i) => { ctx.fillStyle = c; lock(ctx, -18, 16, -38, 14 + i * 3 + Math.sin(t * 5 + i) * 3, 6, -4, 0); ctx.fill(); });
  }
  if (opts.wave) {
    ctx.fillStyle = a.body;
    ctx.save(); ctx.translate(10, 14); ctx.rotate(-1 + Math.sin(t * 10) * 0.5);
    ellipse(ctx, 0, -8, 4.5, 9); ctx.fill(); ctx.restore();
  }
  ctx.translate(0, bob);
  // ears
  if (kind === 'bunny') {
    for (const k of [-1, 1]) {
      ctx.save(); ctx.translate(k * 8, -14); ctx.rotate(k * 0.18 + Math.sin(t * 3 + k) * 0.06);
      ctx.fillStyle = a.body; ellipse(ctx, 0, -16, 7, 18); ctx.fill();
      ctx.fillStyle = a.inner; ellipse(ctx, 0, -15, 3.5, 13); ctx.fill();
      ctx.restore();
    }
  } else if (kind === 'kitten' || kind === 'unicorn') {
    for (const k of [-1, 1]) {
      ctx.fillStyle = a.body;
      ctx.beginPath(); ctx.moveTo(k * 18, -6); ctx.lineTo(k * 15, -26); ctx.lineTo(k * 4, -16); ctx.fill();
      ctx.fillStyle = a.inner;
      ctx.beginPath(); ctx.moveTo(k * 15, -9); ctx.lineTo(k * 14, -21); ctx.lineTo(k * 8, -15); ctx.fill();
    }
  }
  // head
  ctx.fillStyle = a.body;
  ctx.beginPath(); ctx.arc(0, 0, 19, 0, TAU); ctx.fill();
  ctx.fillStyle = a.dark;
  ctx.beginPath(); ctx.arc(-3, 2, 17, Math.PI * 0.55, Math.PI * 1.2); ctx.fill();
  if (kind === 'kitten') {
    ctx.strokeStyle = a.dark; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const dx of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(dx, -18); ctx.lineTo(dx, -12); ctx.stroke(); }
  }
  if (kind === 'puppy') {
    ctx.fillStyle = '#fff3e4'; ellipse(ctx, 0, 6, 11, 8); ctx.fill();
    ctx.fillStyle = a.dark; ellipse(ctx, 8, -5, 6, 6); ctx.fill();
    for (const k of [-1, 1]) {
      ctx.save(); ctx.translate(k * 16, -10); ctx.rotate(k * (0.3 + Math.sin(t * 6) * 0.1));
      ctx.fillStyle = a.dark; ellipse(ctx, 0, 8, 6, 12); ctx.fill(); ctx.restore();
    }
  }
  if (kind === 'unicorn') {
    ctx.fillStyle = '#ffd84a'; ctx.strokeStyle = '#f0a81c'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-5, -16); ctx.lineTo(2, -38); ctx.lineTo(5, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
    RAINBOW.slice(0, 4).forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-14 + i * 4, -14 + i * 1.5, 6, 0, TAU); ctx.fill(); });
  }
  // eyes
  const joy = opts.joy;
  ctx.fillStyle = '#3a1f3d'; ctx.strokeStyle = '#3a1f3d'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  for (const ex of [-7, 7]) {
    if (joy) { ctx.beginPath(); ctx.arc(ex, 0, 4, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); continue; }
    ellipse(ctx, ex, -1, 4, 5); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(ex - 1.3, -3, 1.6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3a1f3d';
  }
  ctx.fillStyle = 'rgba(255,110,150,.45)';
  ellipse(ctx, -12, 6, 4, 2.5); ctx.fill();
  ellipse(ctx, 12, 6, 4, 2.5); ctx.fill();
  ctx.fillStyle = kind === 'puppy' ? '#3a1f3d' : '#ff7fa6';
  ellipse(ctx, 0, 4, 2.8, 2); ctx.fill();
  ctx.strokeStyle = '#3a1f3d'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(-2.5, 6.5, 2.5, 0, Math.PI); ctx.arc(2.5, 6.5, 2.5, 0, Math.PI); ctx.stroke();
  if (kind === 'puppy') { ctx.fillStyle = '#ff7f9c'; ellipse(ctx, 0, 11, 2.6, 3.4); ctx.fill(); }
  if (kind === 'kitten') {
    ctx.strokeStyle = 'rgba(90,60,60,.5)'; ctx.lineWidth = 1;
    for (const k of [-1, 1]) for (const dy of [-1, 2]) { ctx.beginPath(); ctx.moveTo(k * 10, 5 + dy); ctx.lineTo(k * 22, 3 + dy * 2); ctx.stroke(); }
  }
  ctx.restore();
}

export function drawBubble(ctx, x, y, r, t, kind) {
  const w = 1 + Math.sin(t * 3) * 0.04;
  drawAnimal(ctx, kind, x, y + 4, r / 40, t, { wave: true });
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w, 2 - w);
  const g = ctx.createRadialGradient(0, 0, r * 0.55, 0, 0, r);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.8, 'rgba(200,235,255,.25)');
  g.addColorStop(1, 'rgba(255,200,240,.6)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(255,255,255,.85)';
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(255,140,210,.35)';
  ctx.beginPath(); ctx.arc(0, 0, r - 5, 0.1 + t, 1.3 + t); ctx.stroke();
  ctx.strokeStyle = 'rgba(110,200,255,.35)';
  ctx.beginPath(); ctx.arc(0, 0, r - 5, 2.2 + t, 3.4 + t); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  ellipse(ctx, -r * 0.45, -r * 0.5, r * 0.22, r * 0.12, -0.7); ctx.fill();
  ctx.beginPath(); ctx.arc(-r * 0.2, -r * 0.68, r * 0.05, 0, TAU); ctx.fill();
  ctx.restore();
}

/* ---------------- clouds ---------------- */
export function drawGrumpy(ctx, x, y, s, t, happy, night) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const r = () => 0.5;
  if (!happy) {
    ctx.strokeStyle = 'rgba(120,170,255,.8)';
    ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const p = (t * 1.6 + i / 6) % 1;
      const dx = -50 + i * 20;
      ctx.globalAlpha = 1 - p;
      ctx.beginPath(); ctx.moveTo(dx - p * 6, 20 + p * 70); ctx.lineTo(dx - p * 6 - 3, 30 + p * 70); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    cloud(ctx, 0, 0, 150, 80, night ? '#77729c' : '#a3abc9', night ? '#5a5580' : '#7f88aa', 'rgba(255,255,255,.22)', r);
  } else {
    RAINBOW.forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 26, 104 - i * 9, Math.PI, 0); ctx.stroke(); });
    cloud(ctx, 0, 0, 150, 80, '#ffffff', '#ffd3ea', 'rgba(255,255,255,.7)', r);
  }
  // face
  ctx.fillStyle = '#3a2a4a'; ctx.strokeStyle = '#3a2a4a'; ctx.lineCap = 'round'; ctx.lineWidth = 3.5;
  if (happy) {
    ctx.beginPath(); ctx.arc(-16, -6, 7, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(16, -6, 7, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 4, 10, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.fillStyle = 'rgba(255,110,150,.5)';
    ellipse(ctx, -30, 6, 7, 4); ctx.fill(); ellipse(ctx, 30, 6, 7, 4); ctx.fill();
  } else {
    ellipse(ctx, -16, -4, 5, 6); ctx.fill();
    ellipse(ctx, 16, -4, 5, 6); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-26, -18); ctx.lineTo(-8, -12); ctx.moveTo(26, -18); ctx.lineTo(8, -12); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 18, 9, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
    const puff = Math.sin(t * 4);
    if (puff > 0.6) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(-44, 6, 4 * puff, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
}

/* ---------------- the big unicorn ---------------- */
export function drawUnicorn(ctx, x, y, s, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const gal = Math.sin(t * 6);
  const leg = (bx, by, a1, a2, len) => {
    ctx.save(); ctx.translate(bx, by); ctx.rotate(a1);
    ctx.strokeStyle = '#f3eaff'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, len); ctx.stroke();
    ctx.translate(0, len); ctx.rotate(a2);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, len * 0.8); ctx.stroke();
    ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.roundRect(-7, len * 0.8 - 2, 14, 9, 3); ctx.fill();
    ctx.restore();
  };
  leg(-48, 18, 0.9 + gal * 0.2, -0.3, 30);
  leg(44, 18, -0.9 - gal * 0.2, 1.2, 28);
  // tail
  RAINBOW.forEach((c, i) => { ctx.fillStyle = c; lock(ctx, -66, -8 + i * 3, -150, 0 + i * 9 + Math.sin(t * 5 + i * 0.5) * 10, 14, -20, -14); ctx.fill(); });
  // body
  const g = ctx.createLinearGradient(0, -40, 0, 44);
  g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#eadcff');
  ctx.fillStyle = g;
  ellipse(ctx, 0, 0, 72, 40); ctx.fill();
  // neck and head
  ctx.beginPath(); ctx.moveTo(34, -24); ctx.quadraticCurveTo(66, -70, 88, -92); ctx.lineTo(112, -70); ctx.quadraticCurveTo(84, -30, 66, 6); ctx.closePath(); ctx.fill();
  ellipse(ctx, 106, -86, 30, 21, 0.45); ctx.fill();
  ctx.fillStyle = '#ffd7ea';
  ellipse(ctx, 128, -70, 13, 11, 0.45); ctx.fill();
  ctx.fillStyle = '#c9709a';
  ctx.beginPath(); ctx.arc(132, -70, 2, 0, TAU); ctx.fill();
  leg(-38, 20, 0.4 - gal * 0.3, 0.2, 30);
  leg(52, 16, -0.3 + gal * 0.4, 1.4, 28);
  // ear and horn
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.moveTo(86, -100); ctx.lineTo(84, -124); ctx.lineTo(98, -106); ctx.fill();
  ctx.fillStyle = '#ffb3cf';
  ctx.beginPath(); ctx.moveTo(88, -104); ctx.lineTo(87, -118); ctx.lineTo(94, -107); ctx.fill();
  glow(ctx, 112, -132, 30, '#fff3a0', 0.8);
  ctx.fillStyle = '#ffd84a'; ctx.strokeStyle = '#f0a81c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(98, -104); ctx.lineTo(118, -150); ctx.lineTo(110, -100); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(101, -112); ctx.lineTo(112, -114); ctx.moveTo(105, -124); ctx.lineTo(114, -126); ctx.stroke();
  // eye
  ctx.fillStyle = '#3a1f3d';
  ellipse(ctx, 108, -90, 5.5, 7, 0.2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(106, -93, 2.2, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#3a1f3d'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(103, -96); ctx.lineTo(99, -100); ctx.stroke();
  ctx.fillStyle = 'rgba(255,110,150,.45)'; ellipse(ctx, 116, -78, 6, 4, 0.4); ctx.fill();
  // mane
  RAINBOW.forEach((c, i) => {
    ctx.fillStyle = c;
    const ax = 92 - i * 10, ay = -104 + i * 13;
    lock(ctx, ax, ay, ax - 46, ay + 8 + Math.sin(t * 6 + i) * 6, 16, -6, -10); ctx.fill();
  });
  // wing
  ctx.save();
  ctx.translate(-4, -30);
  ctx.rotate(-0.25 + Math.sin(t * 7) * 0.35);
  for (let i = 0; i < 6; i++) {
    ctx.save(); ctx.rotate(-1.9 + i * 0.22);
    ctx.fillStyle = i % 2 ? '#ffffff' : '#f6f0ff'; ctx.strokeStyle = '#d8c8f5'; ctx.lineWidth = 1.5;
    ellipse(ctx, 0, -46 + i * 3, 12, 48 - i * 4); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  ctx.restore();
}

/* ---------------- gift box ---------------- */
export function drawGift(ctx, x, y, s, t, open) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (!open) ctx.rotate(Math.sin(t * 18) * 0.06 * (Math.sin(t * 2) > 0 ? 1 : 0.2));
  ctx.fillStyle = '#ff6fae';
  ctx.beginPath(); ctx.roundRect(-60, -40, 120, 90, 10); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.1)';
  ctx.fillRect(-60, -40, 30, 90);
  ctx.fillStyle = '#ffd84a';
  ctx.fillRect(-10, -40, 20, 90);
  const lid = open ? Math.min(1, open) : 0;
  ctx.save();
  ctx.translate(lid * 130, -lid * 50);
  ctx.rotate(lid * 0.9);
  ctx.globalAlpha = 1 - lid * 0.35;
  ctx.fillStyle = '#ff85bd';
  ctx.beginPath(); ctx.roundRect(-68, -62, 136, 26, 8); ctx.fill();
  ctx.fillStyle = '#ffd84a';
  ctx.fillRect(-10, -62, 20, 26);
  ctx.fillStyle = '#ffd84a'; ctx.strokeStyle = '#f0a81c'; ctx.lineWidth = 3;
  for (const k of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(0, -62); ctx.bezierCurveTo(k * 20, -100, k * 52, -90, k * 34, -64); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(0, -64, 9, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#fff';
  for (const [dx, dy] of [[-40, -10], [30, 20], [-30, 30], [42, -20]]) twinkle(ctx, dx, dy, 6, 'rgba(255,255,255,.8)');
  ctx.restore();
}
