// The flying game: level layout, controls, collisions and drawing of each frame.
import { TAU, clamp, rand, pick, damp, rng, glow, twinkle } from './util.js';
import { drawGirl, RAINBOW } from './girl.js';
import { LEVELS, World } from './worlds.js';
import { drawStar, drawCandy, drawFlower, drawHeart, drawGem, drawOrb, drawBubble, drawAnimal, drawGrumpy, drawUnicorn, FRIEND_NAMES } from './things.js';
import { FX } from './fx.js';
import { audio } from './audio.js';

const GS = 0.8;          // girl scale
const VAL = { item: 1, heart: 3, gem: 10 };

export class Game {
  constructor(cv, hooks) {
    this.cv = cv;
    this.ctx = cv.getContext('2d');
    this.hooks = hooks;
    this.world = new World();
    this.fx = new FX();
    this.mode = 'title';
    this.t = 0;
    this.idx = 0;
    this.worldIdx = 0;
    this.look = null;
    this.name = '';
    this.inp = { tx: null, ty: null, keys: new Set() };
    this.girl = { x: 300, y: 380, vx: 0, vy: 0, lean: 0.2, mood: 'happy', moodT: 0, wet: 0, inv: 0, power: 0, blink: 0, nextBlink: 2 };
    this.friends = [];
    this.hist = [];
    this.ents = [];
    this.shots = [];
    this.q = [];
    this.dist = 0;
    this.speed = 120;
    this.resize();
  }

  get L() { return LEVELS[this.worldIdx]; }
  get who() { return this.name || 'феечка'; }

  resize() {
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = this.cv.clientWidth || innerWidth, h = this.cv.clientHeight || innerHeight;
    while (dpr > 1 && w * h * dpr * dpr > 4.2e6) dpr -= 0.25;
    this.cv.width = Math.round(w * dpr);
    this.cv.height = Math.round(h * dpr);
    this.scale = this.cv.height / 720;
    this.VW = this.cv.width / this.scale;
    this.cssK = 720 / h;
    this.world.build(this.worldIdx, Math.min(this.scale, 1.6));
  }

  setWorld(i) {
    if (i !== this.worldIdx || !this.world.layers.length) { this.worldIdx = i; this.world.build(i, Math.min(this.scale, 1.6)); }
  }

  /* ---------------- modes ---------------- */
  title(i) {
    this.mode = 'title';
    this.setWorld(i);
    this.ents = []; this.shots = [];
    this.speed = 110;
    this.friends = ['kitten', 'bunny'].map((kind) => ({ kind, x: 0, y: 0 }));
    this.hist = [];
    audio.music(this.L.key, this.L.bpm);
  }

  start(i) {
    this.idx = i;
    this.setWorld(i);
    this.mode = 'play';
    this.dist = 0;
    this.speed = this.L.speed * 0.6;
    this.score = 0;
    this.friends = [];
    this.saved = [];
    this.hist = [];
    this.ents = [];
    this.shots = [];
    this.combo = 0;
    this.lastGet = -9;
    this.shine = false;
    this.rainT = 0;
    this.praiseT = 0;
    this.saidCloud = false;
    this.endT = 0;
    Object.assign(this.girl, { x: this.VW * 0.25, y: 360, vx: 0, vy: 0, wet: 0, inv: 0, power: 0, mood: 'happy' });
    this.inp.tx = null; this.inp.ty = null;
    this.gen();
    audio.music(this.L.key, this.L.bpm);
    const first = i === 0;
    this.hooks.banner(this.L.name, first ? 'Веди феечку пальчиком или мышкой' : 'Полетели!');
    setTimeout(() => audio.say(first ? `${this.L.name}! Веди феечку, собирай звёздочки и нажимай, чтобы наколдовать!` : `${this.L.name}! Полетели!`), 300);
  }

  finale() {
    this.mode = 'finale';
    this.setWorld(3);
    this.ents = []; this.shots = [];
    this.speed = 140;
    this.ft = 0;
    this.fwT = 0;
    this.friends = ['kitten', 'bunny', 'puppy', 'unicorn'].map((kind) => ({ kind, x: 0, y: 0 }));
    this.hist = [];
    this.step = 0;
    audio.music(this.L.key + 3, 100);
  }

  /* ---------------- level layout ---------------- */
  gen() {
    const L = this.L, r = rng(500 + this.idx * 13), q = [];
    const yr = () => 150 + r() * 400;
    const friendX = [0.22, 0.52, 0.8].map((f) => f * L.len);
    const powerX = [0.36, 0.72].map((f) => f * L.len);
    this.rainX = 0.6 * L.len;
    friendX.forEach((x, i) => q.push({ x, type: 'bubble', y: 220 + i * 90, kind: L.friend, r: 46, bob: 40 }));
    powerX.forEach((x) => q.push({ x, type: 'orb', y: 300, r: 26, bob: 90 }));
    const item = (x, y) => q.push({ x, y, type: 'item', item: L.item, r: 19, k: (x / 50) | 0 });
    const busy = (x) => friendX.concat(powerX, [this.rainX]).some((f) => Math.abs(f - x) < 340);
    let x = 900, base = 0;
    this.possible = 0;
    while (x < L.len - 200) {
      if (busy(x)) { x += 260; continue; }
      const k = r();
      const c = yr();
      if (k < L.grumpy * 0.45 && x > 2300) {
        q.push({ x: x + 120, type: 'grumpy', y: 160 + r() * 360, s: 0.9 + r() * 0.3, bob: 50, chase: this.idx * 12 });
        item(x + 40, c > 360 ? c - 150 : c + 150);
        item(x + 200, c > 360 ? c - 150 : c + 150);
        base += 2;
        x += 420;
        continue;
      }
      const pat = Math.floor(r() * 7);
      if (pat === 0) { for (let i = 0; i < 6; i++) item(x + i * 58, c); base += 6; x += 6 * 58; }
      else if (pat === 1) { for (let i = 0; i < 9; i++) item(x + i * 52, c + Math.sin(i * 0.75) * 85); base += 9; x += 9 * 52; }
      else if (pat === 2) { const cy = Math.max(c, 330); for (let i = 0; i < 7; i++) item(x + i * 58, cy - Math.sin((Math.PI * i) / 6) * 150); base += 7; x += 7 * 58; }
      else if (pat === 3) {
        const cy = clamp(c, 220, 470);
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * TAU;
          const hx = 16 * Math.sin(a) ** 3, hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
          item(x + 110 + hx * 7, cy + hy * 7);
        }
        q.push({ x: x + 110, y: cy - 10, type: 'heart', r: 22 });
        base += 19; x += 240;
      } else if (pat === 4) {
        const cy = clamp(c, 200, 500);
        for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; item(x + 95 + Math.cos(a) * 88, cy + Math.sin(a) * 88); }
        q.push({ x: x + 95, y: cy, type: 'gem', r: 22 });
        base += 20; x += 200;
      } else if (pat === 5) { const up = c > 360 ? -1 : 1; for (let i = 0; i < 7; i++) item(x + i * 56, c + up * i * 40); base += 7; x += 7 * 56; }
      else { for (let i = 0; i < 3; i++) q.push({ x: x + i * 90, y: c + (i % 2) * 40, type: 'heart', r: 22 }); base += 9; x += 270; }
      x += 160 + r() * 200;
    }
    q.push({ x: L.len + 650, type: 'gate', y: 360, r: 0 });
    q.sort((a, b) => a.x - b.x);
    this.q = q;
    this.qi = 0;
    this.possible = base + 30;
  }

  /* ---------------- input ---------------- */
  point(cx, cy, touch) {
    this.inp.tx = cx * this.cssK;
    this.inp.ty = cy * this.cssK - (touch ? 95 : 0);
  }

  magic() {
    if (this.mode !== 'play' || this.endT) return;
    if (this.t - (this.lastShot || 0) < 0.28) return;
    this.lastShot = this.t;
    const g = this.girl;
    this.shots.push({ x: g.x + 40 * GS, y: g.y - 58 * GS, vx: 950, vy: 0, life: 1.1 });
    this.fx.sparkle(g.x + 40 * GS, g.y - 58 * GS, 8, ['#fff', '#ffe680', '#ffb3d9'], 140);
    audio.magic();
  }

  /* ---------------- update ---------------- */
  frame(dt) {
    this.t += dt;
    const m = this.mode;
    if (m === 'paused') { this.draw(); return; }
    if (m === 'play') this.play(dt);
    else if (m === 'finale') this.finaleUpdate(dt);
    else this.idle(dt);
    this.dist += this.speed * dt;
    this.world.dist = this.dist;
    this.follow();
    this.fx.update(dt, this.speed);
    this.draw();
  }

  idle(dt) {
    const g = this.girl;
    g.x = damp(g.x, this.VW * (this.VW > 900 ? 0.36 : 0.5), 2, dt);
    g.y = damp(g.y, 330 + Math.sin(this.t * 1.3) * 40, 3, dt);
    g.vx = 30; g.vy = Math.cos(this.t * 1.3) * 50;
    this.girlAnim(dt);
    if (Math.random() < dt * 6) this.fx.sparkle(g.x - 30 + rand(-20, 20), g.y + rand(-30, 30), 1, undefined, 60, 1);
  }

  girlAnim(dt) {
    const g = this.girl;
    g.lean = damp(g.lean, clamp(0.18 + g.vx * 0.0004 + g.vy * 0.00025, -0.15, 0.55), 6, dt);
    if (g.moodT > 0 && (g.moodT -= dt) <= 0) g.mood = 'happy';
    g.nextBlink -= dt;
    g.blink = g.nextBlink < 0.12 && g.nextBlink > 0;
    if (g.nextBlink < 0) g.nextBlink = rand(2, 4.5);
  }

  mood(m, t = 1) { this.girl.mood = m; this.girl.moodT = t; }

  follow() {
    const g = this.girl, wx = g.x + this.dist;
    const last = this.hist[this.hist.length - 1];
    if (!last || Math.hypot(wx - last[0], g.y - last[1]) > 6) {
      this.hist.push([wx, g.y]);
      if (this.hist.length > 300) this.hist.shift();
    }
    this.friends.forEach((f, i) => {
      const h = this.hist[Math.max(0, this.hist.length - 1 - (i + 1) * 13)];
      if (!h) { f.x = g.x - 80 * (i + 1); f.y = g.y; return; }
      f.x = h[0] - this.dist - 30;
      f.y = h[1] - 10;
    });
  }

  play(dt) {
    const L = this.L, g = this.girl;
    const keys = this.inp.keys;
    // speed and progress
    const prog = this.dist / L.len;
    this.speed = this.endT ? damp(this.speed, 0, 1.2, dt) : damp(this.speed, L.speed * (0.92 + 0.13 * Math.min(1, prog)), 1.5, dt);
    // controls
    let kx = 0, ky = 0;
    if (keys.has('ArrowLeft') || keys.has('KeyA')) kx -= 1;
    if (keys.has('ArrowRight') || keys.has('KeyD')) kx += 1;
    if (keys.has('ArrowUp') || keys.has('KeyW')) ky -= 1;
    if (keys.has('ArrowDown') || keys.has('KeyS')) ky += 1;
    if (kx || ky) {
      this.inp.tx = (this.inp.tx ?? g.x) + kx * 560 * dt;
      this.inp.ty = (this.inp.ty ?? g.y) + ky * 560 * dt;
      this.inp.tx = clamp(this.inp.tx, 60, this.VW * 0.66);
      this.inp.ty = clamp(this.inp.ty, 80, 660);
    }
    let tx = this.inp.tx ?? g.x, ty = this.inp.ty ?? g.y;
    if (this.endT) { const gate = this.ents.find((e) => e.type === 'gate'); tx = gate ? gate.x - this.dist + 220 : this.VW + 200; ty = 420; }
    else { tx = clamp(tx, 70, this.VW * 0.66); ty = clamp(ty, 90, 650); }
    const px = g.x, py = g.y;
    const k = this.endT ? 2.2 : 7;
    g.x = damp(g.x, tx, k, dt);
    g.y = damp(g.y, ty, k, dt);
    g.vx = (g.x - px) / dt; g.vy = (g.y - py) / dt;
    this.girlAnim(dt);
    if (g.wet > 0) { g.wet -= dt; if (Math.random() < dt * 30) this.fx.rain(g.x, g.y - 105); }
    if (g.inv > 0) g.inv -= dt;
    if (g.power > 0) {
      g.power -= dt;
      RAINBOW.forEach((c, i) => this.fx.trail(g.x - 14, g.y - 50 + i * 7, c, 5));
    }
    if (this.shine && Math.random() < dt * 14) this.fx.sparkle(g.x + rand(-40, 40), g.y - 30 + rand(-60, 50), 1, ['#fff', '#ffe680'], 40, 1);
    // spawn from the layout
    while (this.qi < this.q.length && this.q[this.qi].x - this.dist < this.VW + 140) {
      const e = { ...this.q[this.qi++], t: 0, ph: rand(TAU) };
      e.y0 = e.y;
      this.ents.push(e);
    }
    // star rain
    if (!this.rainT && this.dist > this.rainX && this.dist < this.rainX + 100) {
      this.rainT = 5.5;
      this.hooks.banner(L.rain);
      audio.say(L.rain);
    }
    if (this.rainT > 0) {
      this.rainT -= dt;
      if (Math.random() < dt * 9) this.ents.push({ type: 'item', item: L.item, r: 19, x: this.dist + rand(this.VW * 0.25, this.VW * 0.95), y: -30, vy: rand(150, 230), t: 0, ph: rand(TAU), k: (rand(9)) | 0 });
      if (this.rainT <= 0) this.rainT = -1;
    }
    this.updateShots(dt);
    this.updateEnts(dt);
    if (this.score >= 60 && !this.shine) {
      this.shine = true;
      this.fx.burst(g.x, g.y - 30, 24, 1);
      this.fx.ring(g.x, g.y - 30, '#ffe680', 30, 1);
      this.mood('joy', 1.5);
      this.hooks.banner('Ты сияешь!', 'как настоящая принцесса');
      audio.power();
      audio.say(`${this.who}, ты сияешь как принцесса!`);
    }
    // end of the level
    if (!this.endT && this.dist >= L.len) { this.endT = 0.001; }
    if (this.endT) {
      this.endT += dt;
      const gate = this.ents.find((e) => e.type === 'gate');
      if (gate && !gate.done && g.x > gate.x - this.dist) {
        gate.done = true;
        this.fx.confetti(g.x, 720, 120);
        this.fx.burst(g.x, g.y, 30, 0);
        audio.fanfare();
        this.mood('joy', 9);
        setTimeout(() => this.complete(), 1600);
      }
    }
  }

  complete() {
    if (this.mode !== 'play') return;
    const n = this.saved.length;
    const ratio = this.score / this.possible;
    const stars = 1 + (n >= 2 || ratio >= 0.4 ? 1 : 0) + (n === 3 && ratio >= 0.55 ? 1 : 0);
    this.mode = 'done';
    this.speed = 60;
    this.hooks.complete({ level: this.idx, score: this.score, friends: this.saved.slice(), stars });
  }

  collect(e, sx) {
    const v = VAL[e.type] || 1;
    this.score += v;
    if (this.t - this.lastGet < 0.7) this.combo++; else this.combo = 0;
    this.lastGet = this.t;
    audio.collect(this.combo, this.L.key);
    this.fx.sparkle(sx, e.y, e.type === 'item' ? 6 : 16, undefined, 200);
    if (v > 1) { this.fx.text(sx, e.y - 20, `+${v}`, '#ff4f9a', 34); this.fx.ring(sx, e.y, '#ffffff', 14); }
    if (this.combo > 0 && this.combo % 10 === 0 && this.t - this.praiseT > 5) {
      this.praiseT = this.t;
      const w = pick(['Супер!', 'Ура!', 'Здорово!', 'Умница!', 'Волшебно!']);
      this.fx.text(this.girl.x, this.girl.y - 140, w, '#ff4f9a', 46);
      audio.say(w);
      this.mood('joy', 0.8);
    }
  }

  updateShots(dt) {
    for (const s of this.shots) {
      s.life -= dt;
      let best = null, bd = 520;
      for (const e of this.ents) {
        if (!((e.type === 'grumpy' && !e.happy) || e.type === 'bubble')) continue;
        const ex = e.x - this.dist, d = ex - s.x;
        if (d < -10 || d > bd) continue;
        best = e; bd = d;
      }
      if (best) s.vy = damp(s.vy, (best.y - s.y) * 5, 6, dt);
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (Math.random() < 0.8) this.fx.add({ x: s.x, y: s.y, vx: rand(-40, 40) - 200, vy: rand(-40, 40), life: 0.4, size: rand(3, 7), color: pick(['#fff', '#ffe680', '#ffb3d9', '#b3e1ff']) });
      for (const e of this.ents) {
        const ex = e.x - this.dist;
        if (e.type === 'grumpy' && !e.happy && Math.hypot(ex - s.x, e.y - s.y) < 75 * e.s) { this.cheer(e, ex); s.life = 0; break; }
        if (e.type === 'bubble' && !e.dead && Math.hypot(ex - s.x, e.y - s.y) < e.r + 10) { this.rescue(e, ex); s.life = 0; break; }
      }
    }
    this.shots = this.shots.filter((s) => s.life > 0 && s.x < this.VW + 60);
  }

  cheer(e, ex) {
    e.happy = true;
    this.fx.burst(ex, e.y, 18);
    this.fx.sparkle(ex, e.y, 20, ['#fff', '#ffe680'], 260);
    audio.poof();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.5;
      this.ents.push({ type: 'item', item: this.L.item, r: 17, x: e.x, y: e.y, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, home: 0.35, t: 0, ph: rand(TAU), k: i });
    }
    this.fx.text(ex, e.y - 70, '+5', '#ff4f9a', 36);
    if (!this.saidCloud) { this.saidCloud = true; audio.say('Тучка улыбнулась!'); }
  }

  rescue(e, ex) {
    e.dead = true;
    this.saved.push(e.kind);
    this.friends.push({ kind: e.kind, x: ex, y: e.y });
    this.fx.burst(ex, e.y, 26);
    this.fx.sparkle(ex, e.y, 24, ['#fff', '#cfefff', '#ffd1ea'], 300);
    audio.pop();
    setTimeout(() => audio.friend(), 120);
    this.mood('joy', 1.6);
    const nm = FRIEND_NAMES[e.kind];
    this.hooks.banner(`${nm} с тобой!`, `друзей: ${this.saved.length} из 3`);
    audio.say(`Ура! ${nm} с тобой!`);
  }

  updateEnts(dt) {
    const g = this.girl, gx = g.x + 4, gy = g.y - 22;
    const magnet = g.power > 0 ? 270 : 70;
    const night = !!this.L.night;
    for (const e of this.ents) {
      e.t += dt;
      if (e.vx) { e.x += e.vx * dt; e.vx *= Math.exp(-2.4 * dt); }
      if (e.vy) e.y += e.vy * dt;
      if (e.home !== undefined) {
        e.home -= dt;
        if (e.home < 0) {
          const ex = e.x - this.dist;
          const dx = gx - ex, dy = gy - e.y, d = Math.hypot(dx, dy) || 1;
          const sp = 600 + e.t * 400;
          e.x += (dx / d) * sp * dt + this.speed * dt;
          e.y += (dy / d) * sp * dt;
          e.vy = 0;
        }
      }
      if (e.bob) e.y = e.y0 + Math.sin(e.t * 1.6 + e.ph) * e.bob;
      if (e.type === 'grumpy' && e.chase && !e.happy) e.y0 += clamp(gy - e.y0, -1, 1) * e.chase * dt;
      if (e.type === 'grumpy' && e.happy) { e.y0 -= 60 * dt; e.x += 80 * dt; }
      const sx = e.x - this.dist;
      const d = Math.hypot(sx - gx, e.y - gy);
      if ((e.type === 'item' || e.type === 'heart' || e.type === 'gem') && !e.dead) {
        if (d < magnet && d > 1) {
          const pull = (g.power > 0 ? 700 : 260) * dt;
          e.x += ((gx - sx) / d) * pull;
          e.y += ((gy - e.y) / d) * pull;
          if (e.bob) e.y0 += ((gy - e.y) / d) * pull;
        }
        if (d < 50 + e.r) { e.dead = true; this.collect(e, sx); }
      } else if (e.type === 'bubble' && !e.dead && d < e.r + 40) {
        this.rescue(e, sx);
      } else if (e.type === 'orb' && !e.dead && d < e.r + 46) {
        e.dead = true;
        g.power = 7;
        this.fx.burst(sx, e.y, 30);
        audio.power();
        this.mood('wow', 1.2);
        this.hooks.banner('Радужная сила!', 'всё летит к тебе');
        audio.say('Радужная сила!');
      } else if (e.type === 'grumpy' && !e.happy && d < 60 * e.s + 26) {
        if (g.power > 0) this.cheer(e, sx);
        else if (g.inv <= 0) this.oops(e);
      }
    }
    this.ents = this.ents.filter((e) => !e.dead && e.x - this.dist > -260 && e.y < 820 && e.y > -400);
  }

  oops(e) {
    const g = this.girl;
    g.wet = 1.6;
    g.inv = 2.4;
    this.mood('oops', 1.4);
    audio.oops();
    if (Math.random() < 0.4) audio.say('Ой!');
    const lose = Math.min(3, this.score);
    this.score -= lose;
    for (let i = 0; i < lose; i++) {
      const a = -Math.PI / 2 + (i - 1) * 0.8;
      this.ents.push({ type: 'item', item: this.L.item, r: 17, x: g.x + this.dist, y: g.y - 30, vx: Math.cos(a) * 340 + 200, vy: Math.sin(a) * 300, home: 1.1, t: 0, ph: 0, k: i });
    }
  }

  finaleUpdate(dt) {
    this.ft += dt;
    const g = this.girl, t = this.ft;
    const k = Math.min(1, t / 3);
    g.x = -250 + (this.VW * 0.4 + 250) * (1 - (1 - k) ** 3);
    g.y = 400 - Math.sin(k * Math.PI) * 90 + Math.sin(this.t * 1.5) * 16;
    g.vx = 0; g.vy = 0;
    g.mood = 'joy';
    this.girlAnim(dt);
    this.fwT -= dt;
    if (t > 1.2 && this.fwT <= 0) {
      this.fwT = rand(0.35, 0.8);
      this.fx.firework(rand(this.VW * 0.1, this.VW * 0.9), rand(80, 300));
      audio.boom();
    }
    if (this.step === 0 && t > 2.6) {
      this.step = 1;
      this.fx.formText(this.name || 'Феечка', this.VW / 2, 150, Math.min(this.VW * 0.75, 820), 60);
      audio.fanfare();
      audio.say(`${this.who}, ты настоящая принцесса неба!`);
    }
    if (this.step === 1 && t > 4.2) {
      this.step = 2;
      this.fx.formText('ты лучшая!', this.VW / 2, 265, Math.min(this.VW * 0.55, 600), 60);
    }
    if (this.step === 2 && t > 6) { this.step = 3; this.hooks.finale(); }
    if (Math.random() < dt * 20) this.fx.sparkle(g.x - 60, g.y - 20 + rand(-30, 30), 1, ['#fff', '#ffe680', '#ffb3d9'], 60, 1);
  }

  /* ---------------- drawing ---------------- */
  draw() {
    const ctx = this.ctx, VW = this.VW, w = this.world, t = this.t;
    ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    w.sky(ctx, VW, t);
    w.layer(ctx, 0, VW);
    w.decor(ctx, VW, t);
    w.layer(ctx, 1, VW);
    w.layer(ctx, 2, VW);
    for (const e of this.ents) this.drawEnt(ctx, e, e.x - this.dist);
    this.friends.forEach((f, i) => drawAnimal(ctx, f.kind, f.x, f.y + Math.sin(t * 3 + i) * 6, 0.85, t + i, { wings: true, joy: this.girl.mood === 'joy' }));
    for (const s of this.shots) {
      glow(ctx, s.x, s.y, 36, '#fff3b0', 0.9);
      twinkle(ctx, s.x, s.y, 13, '#fff');
      twinkle(ctx, s.x, s.y, 7, '#ffd84a');
    }
    this.drawGirl(ctx);
    this.fx.draw(ctx);
    if (this.mode !== 'finale') w.frontClouds(ctx, VW);
  }

  drawGirl(ctx) {
    const g = this.girl, t = this.t;
    if (!this.look) return;
    if (this.mode === 'finale') {
      const s = Math.min(1, this.VW / 1100) * 0.95 + 0.25;
      drawUnicorn(ctx, g.x, g.y, s, t);
      ctx.save();
      ctx.translate(g.x - 2 * s, g.y - 58 * s);
      ctx.scale(0.62 * s, 0.62 * s);
      drawGirl(ctx, this.look, { t, lean: 0.06, mood: 'joy', flap: 9 });
      ctx.restore();
      return;
    }
    const bob = Math.sin(t * 3) * 5;
    if (this.shine || g.power > 0) glow(ctx, g.x, g.y - 30 + bob, 120, g.power > 0 ? '#ffffff' : '#ffe9a8', 0.55);
    ctx.save();
    ctx.translate(g.x, g.y + bob);
    ctx.scale(GS, GS);
    if (g.inv > 0) ctx.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(t * 14));
    drawGirl(ctx, this.look, { t, lean: g.lean, mood: g.mood, blink: g.blink, flap: g.power > 0 ? 26 : 16 });
    ctx.restore();
    if (g.wet > 0) drawGrumpy(ctx, g.x + 4, g.y - 125 + bob, 0.36, t, false, this.L.night);
  }

  drawEnt(ctx, e, sx) {
    if (sx < -200 || sx > this.VW + 200) return;
    const t = this.t + e.ph;
    switch (e.type) {
      case 'item':
        if (e.item === 'candy') drawCandy(ctx, sx, e.y, e.r, t, e.k || 0);
        else if (e.item === 'flower') drawFlower(ctx, sx, e.y, e.r, t, e.k || 0);
        else drawStar(ctx, sx, e.y, e.r, t);
        break;
      case 'heart': drawHeart(ctx, sx, e.y, e.r, t); break;
      case 'gem': drawGem(ctx, sx, e.y, e.r, t); break;
      case 'orb': drawOrb(ctx, sx, e.y, e.r, t); break;
      case 'bubble': drawBubble(ctx, sx, e.y, e.r, t, e.kind); break;
      case 'grumpy': drawGrumpy(ctx, sx, e.y, e.s, t, e.happy, this.L.night); break;
      case 'gate': this.drawGate(ctx, sx); break;
    }
  }

  drawGate(ctx, sx) {
    const t = this.t;
    glow(ctx, sx, 420, 380, '#ffffff', 0.5);
    RAINBOW.forEach((c, i) => {
      ctx.strokeStyle = c;
      ctx.lineWidth = 22;
      ctx.beginPath(); ctx.arc(sx, 720, 400 - i * 22, Math.PI, 0); ctx.stroke();
    });
    for (let i = 0; i < 10; i++) {
      const a = Math.PI + (i / 9) * Math.PI;
      const tw = 0.5 + 0.5 * Math.sin(t * 4 + i);
      twinkle(ctx, sx + Math.cos(a) * 430, 720 + Math.sin(a) * 430, 6 + tw * 8, '#fff');
    }
  }
}
