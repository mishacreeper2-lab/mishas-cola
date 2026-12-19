// Sparkles, hearts, confetti, fireworks and words written in stars.
import { TAU, rand, pick, twinkle, heartPath, starPath, glow, ease } from './util.js';
import { RAINBOW } from './girl.js';

const MAX = 1400;
export const PASTEL = ['#ffffff', '#fff1a0', '#ffb3d9', '#c9b3ff', '#a8e6ff'];

export class FX {
  constructor() { this.p = []; }

  add(o) {
    if (this.p.length > MAX) this.p.shift();
    this.p.push({ x: 0, y: 0, vx: 0, vy: 0, life: 1, t: 0, size: 6, g: 0, drag: 0, kind: 'spark', color: '#fff', rot: rand(TAU), vr: 0, scroll: 0, ...o });
  }

  sparkle(x, y, n = 8, cols = PASTEL, speed = 180, scroll = 0) {
    for (let i = 0; i < n; i++) {
      const a = rand(TAU), v = rand(0.3, 1) * speed;
      this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.4, 0.9), size: rand(4, 10), color: pick(cols), drag: 3, scroll });
    }
  }

  burst(x, y, n = 14, scroll = 0) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rand(0.3), v = rand(160, 320);
      this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.6, 1.1), size: rand(7, 13), color: pick(RAINBOW), kind: i % 3 ? 'star' : 'heart', drag: 2.5, vr: rand(-6, 6), scroll });
    }
    this.add({ x, y, kind: 'ring', life: 0.5, size: 10, color: '#ffffff', scroll });
  }

  confetti(x, y, n = 80, spread = 1) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + rand(-1.2, 1.2) * spread, v = rand(300, 760);
      this.add({ x: x + rand(-20, 20), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(1.8, 3), size: rand(7, 12), color: pick(RAINBOW.concat(['#ffffff', '#ffe680'])), kind: 'confetti', g: 520, drag: 1.6, vr: rand(-10, 10) });
    }
  }

  ring(x, y, color = '#fff', size = 10, scroll = 0) { this.add({ x, y, kind: 'ring', life: 0.6, size, color, scroll }); }

  text(x, y, str, color = '#ff4f9a', size = 30, scroll = 0) {
    this.add({ x, y, vy: -70, kind: 'text', str, life: 0.9, size, color, scroll, rot: 0 });
  }

  trail(x, y, color, size = 12) { this.add({ x, y, vx: -40, kind: 'dot', life: 0.6, size, color, scroll: 1 }); }

  rain(x, y) { this.add({ x: x + rand(-30, 30), y, vy: rand(380, 480), kind: 'rain', life: 0.5, size: 10, color: '#7fb6ff' }); }

  firework(x, y, cols) {
    const c = cols || [pick(RAINBOW), '#ffffff', pick(RAINBOW)];
    const n = 46;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, v = rand(200, 330);
      this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(1.1, 1.6), size: rand(3, 5), color: c[i % c.length], kind: 'dot', g: 90, drag: 1.4 });
    }
    for (let i = 0; i < 10; i++) this.add({ x, y, vx: rand(-90, 90), vy: rand(-90, 90), life: rand(0.8, 1.4), size: rand(6, 11), color: '#fff', kind: 'spark', drag: 2 });
    this.add({ x, y, kind: 'ring', life: 0.45, size: 30, color: c[0] });
  }

  // Lights the given word up in the sky out of small stars.
  formText(str, cx, cy, width, hold = 3.5, from) {
    const W = 900, H = 200;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d');
    let fs = 150;
    x.font = `900 ${fs}px Nunito, sans-serif`;
    while (x.measureText(str).width > W - 40 && fs > 40) { fs -= 6; x.font = `900 ${fs}px Nunito, sans-serif`; }
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#000';
    x.fillText(str, W / 2, H / 2);
    const d = x.getImageData(0, 0, W, H).data;
    const k = width / W, step = 7;
    let n = 0;
    for (let yy = 0; yy < H; yy += step) {
      for (let xx = 0; xx < W; xx += step) {
        if (d[(yy * W + xx) * 4 + 3] < 128) continue;
        const sx = from ? from.x : cx + rand(-60, 60), sy = from ? from.y : 720;
        this.add({ x: sx, y: sy, sx, sy, tx: cx + (xx - W / 2) * k, ty: cy + (yy - H / 2) * k, kind: 'target', life: 1.4 + hold + rand(0.4), size: rand(4.5, 7), color: pick(['#fff6b0', '#ffffff', '#ffc7e4', '#ffe066']), delay: rand(0.35) + n * 0.0009 });
        n++;
      }
    }
  }

  update(dt, scroll) {
    const out = [];
    for (const p of this.p) {
      p.t += dt;
      if (p.t >= p.life) continue;
      if (p.kind === 'target') {
        const k = ease.outCubic(Math.min(1, Math.max(0, (p.t - p.delay) / 1.2)));
        p.x = p.sx + (p.tx - p.sx) * k;
        p.y = p.sy + (p.ty - p.sy) * k;
        out.push(p);
        continue;
      }
      if (p.drag) { const f = Math.exp(-p.drag * dt); p.vx *= f; p.vy *= f; }
      p.vy += p.g * dt;
      p.x += (p.vx - scroll * p.scroll) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      out.push(p);
    }
    this.p = out;
  }

  draw(ctx) {
    for (const p of this.p) {
      const k = p.t / p.life, a = 1 - k;
      switch (p.kind) {
        case 'spark':
          twinkle(ctx, p.x, p.y, p.size * (1 - k * 0.7), p.color);
          break;
        case 'dot':
          ctx.globalAlpha = a;
          glow(ctx, p.x, p.y, p.size * 3, p.color, 0.8);
          ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 - k * 0.5), 0, TAU); ctx.fill();
          ctx.globalAlpha = 1;
          break;
        case 'star':
          ctx.globalAlpha = a;
          ctx.fillStyle = p.color;
          starPath(ctx, p.x, p.y, p.size, p.size * 0.45, 5, p.rot);
          ctx.fill();
          ctx.globalAlpha = 1;
          break;
        case 'heart':
          ctx.globalAlpha = a;
          ctx.fillStyle = p.color;
          heartPath(ctx, p.x, p.y, p.size * 0.8);
          ctx.fill();
          ctx.globalAlpha = 1;
          break;
        case 'confetti':
          ctx.save();
          ctx.globalAlpha = Math.min(1, a * 2);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, Math.cos(p.t * 9 + p.rot));
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
          ctx.restore();
          break;
        case 'ring':
          ctx.globalAlpha = a;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 5 * a + 1;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size + k * 90, 0, TAU); ctx.stroke();
          ctx.globalAlpha = 1;
          break;
        case 'text':
          ctx.globalAlpha = Math.min(1, a * 2.5);
          ctx.font = `900 ${p.size}px Nunito, sans-serif`;
          ctx.textAlign = 'center';
          ctx.lineWidth = 6;
          ctx.strokeStyle = '#fff';
          ctx.strokeText(p.str, p.x, p.y);
          ctx.fillStyle = p.color;
          ctx.fillText(p.str, p.x, p.y);
          ctx.globalAlpha = 1;
          break;
        case 'rain':
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 3;
          ctx.globalAlpha = a;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 2, p.y + p.size); ctx.stroke();
          ctx.globalAlpha = 1;
          break;
        case 'target': {
          const end = p.life - p.t;
          ctx.globalAlpha = Math.min(1, end * 1.5, p.t * 3);
          const tw = 0.75 + 0.25 * Math.sin(p.t * 8 + p.tx);
          glow(ctx, p.x, p.y, p.size * 2.6, p.color, 0.55);
          twinkle(ctx, p.x, p.y, p.size * tw * 1.2, p.color);
          ctx.globalAlpha = 1;
          break;
        }
      }
    }
  }
}
