// Screens around the game: saved progress, level map, wardrobe, rewards and the HUD.
import { DEFAULT_LOOK, CATALOG, drawGirl } from './girl.js';
import { LEVELS, thumb } from './worlds.js';
import { drawStar, drawCandy, drawFlower, drawAnimal, drawBubble, drawGift } from './things.js';
import { FX } from './fx.js';
import { audio } from './audio.js';
import { TAU, glow, ease, clamp } from './util.js';

const $ = (id) => document.getElementById(id);
const KEY = 'fairy-flight-v1';

export const save = { name: '', look: { ...DEFAULT_LOOK }, best: [0, 0, 0, 0], sound: true };
export function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!d) return;
    save.name = typeof d.name === 'string' ? d.name.slice(0, 14) : '';
    save.sound = d.sound !== false;
    save.look = { ...DEFAULT_LOOK, ...(d.look || {}) };
    save.best = [0, 1, 2, 3].map((i) => +(d.best && d.best[i]) || 0);
  } catch { /* storage may be unavailable */ }
}
export function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* ignore */ }
}
export const unlocked = (o) => !o.lock || save.best[o.lock - 1] > 0;
export const levelOpen = (i) => i === 0 || save.best[i - 1] > 0;
export const giftsFor = (level) => Object.entries(CATALOG).flatMap(([tab, list]) => list.filter((o) => o.lock === level).map((o) => ({ tab, o })));

const STAR = (on) => `<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z" fill="${on ? '#ffd23c' : '#f3e3ee'}" stroke="${on ? '#f5a91c' : '#e7c9dc'}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
const LOCK = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 10V8a5 5 0 0 1 10 0v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V8a3 3 0 0 0-6 0z"/></svg>';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const state = { ward: false };

export function show(id) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('on', s.id === id));
  state.ward = id === 'scrWard';
  document.body.classList.toggle('ward', state.ward);
}

/* ---------------- HUD ---------------- */
function itemIcon(c, item) {
  const ctx = c.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, c.width, c.height);
  const k = c.width / 60;
  ctx.scale(k, k);
  if (item === 'candy') drawCandy(ctx, 30, 30, 15, 0, 0);
  else if (item === 'flower') drawFlower(ctx, 30, 30, 20, 0, 0);
  else drawStar(ctx, 30, 31, 21, 0, false);
}
function friendSlot(c, kind, got) {
  const ctx = c.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.globalAlpha = got ? 1 : 0.28;
  drawAnimal(ctx, kind, c.width / 2, c.height * 0.56, c.width / 50, 0, { joy: got });
  ctx.globalAlpha = 1;
  c.classList.toggle('got', got);
}

const hc = {};
export function hudReset(g) {
  itemIcon($('hudIcon'), g.L.item);
  $('friends').innerHTML = '<canvas width="100" height="100"></canvas>'.repeat(3);
  for (const c of $('friends').children) friendSlot(c, g.L.friend, false);
  hc.score = hc.p = hc.f = -1;
}
export function hud(g) {
  if (g.mode !== 'play') return;
  if (hc.score !== g.score) { hc.score = g.score; $('score').textContent = g.score; }
  const p = clamp(g.dist / g.L.len, 0, 1), pp = Math.round(p * 500);
  if (hc.p !== pp) { hc.p = pp; $('progFill').style.width = `${p * 100}%`; $('progDot').style.left = `${p * 100}%`; }
  if (hc.f !== g.saved.length) {
    hc.f = g.saved.length;
    [...$('friends').children].forEach((c, i) => friendSlot(c, g.L.friend, i < hc.f));
  }
}

let banTimer;
export function banner(t, s = '') {
  $('banT').textContent = t;
  $('banS').textContent = s;
  $('banS').hidden = !s;
  const b = $('banner');
  b.classList.remove('on');
  void b.offsetWidth;
  b.classList.add('on');
  clearTimeout(banTimer);
  banTimer = setTimeout(() => b.classList.remove('on'), 2300);
}

/* ---------------- level map ---------------- */
export function buildMap(onPick) {
  const el = $('levels');
  el.innerHTML = LEVELS.map((L, i) => `<button class="lv ${levelOpen(i) ? '' : 'locked'}" data-i="${i}" aria-label="Уровень ${i + 1}: ${L.name}">
    <canvas width="320" height="240"></canvas><span class="num">${i + 1}</span>
    ${levelOpen(i) ? '' : `<span class="lock">${LOCK}</span>`}
    <span class="nm">${L.name}</span><span class="st">${[0, 1, 2].map((k) => STAR(save.best[i] > k)).join('')}</span></button>`).join('');
  el.querySelectorAll('canvas').forEach((c, i) => {
    thumb(i, c);
    drawBubble(c.getContext('2d'), 190, 118, 54, 0.4, LEVELS[i].friend);
  });
  el.querySelectorAll('.lv').forEach((b) => {
    b.onclick = () => {
      const i = +b.dataset.i;
      audio.click();
      if (!levelOpen(i)) {
        b.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-10px)' }, { transform: 'translateX(10px)' }, { transform: 'translateX(0)' }], { duration: 320 });
        audio.say(`Сначала пройди уровень ${i}`);
        return;
      }
      onPick(i);
    };
  });
}

/* ---------------- wardrobe ---------------- */
const TABS = [['dress', 'Платье'], ['wings', 'Крылья'], ['hair', 'Волосы'], ['style', 'Причёска'], ['acc', 'Украшения'], ['skin', 'Кожа']];
const HEAD = new Set(['hair', 'style', 'acc']);
let tab = 'dress';
const stage = { mood: 'happy', moodT: 0, fx: new FX(), t: 0, w: 0, h: 0, k: 1 };

export function girlThumb(c, look, head) {
  const ctx = c.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, c.width, c.height);
  if (head) {
    const k = c.width / 104;
    ctx.translate(c.width / 2, c.height * 0.6);
    ctx.scale(k, k);
    ctx.translate(-3, 61);
  } else {
    const k = c.width / 205;
    ctx.translate(c.width / 2, c.height / 2);
    ctx.scale(k, k);
    ctx.translate(20, 16);
  }
  drawGirl(ctx, look, { t: 0.6, lean: 0.12, mood: 'happy' });
}

function renderTabs() {
  $('tabs').innerHTML = TABS.map(([id, nm]) => `<button data-t="${id}" aria-pressed="${id === tab}">${nm}</button>`).join('');
  $('tabs').querySelectorAll('button').forEach((b) => { b.onclick = () => { audio.click(); tab = b.dataset.t; renderTabs(); renderOpts(); }; });
}

function renderOpts() {
  const list = CATALOG[tab];
  $('opts').innerHTML = list.map((o) => `<button class="opt" data-id="${o.id}" aria-pressed="${save.look[tab] === o.id}" aria-label="${esc(o.name || 'Вариант')}">
    <canvas width="208" height="208"></canvas>${o.name ? `<span>${esc(o.name)}</span>` : ''}
    ${unlocked(o) ? '' : `<span class="lockv">${LOCK}<span>уровень ${o.lock}</span></span>`}</button>`).join('');
  $('opts').querySelectorAll('.opt').forEach((b, i) => {
    girlThumb(b.querySelector('canvas'), { ...save.look, [tab]: list[i].id }, HEAD.has(tab));
    b.onclick = () => {
      const o = list[i];
      if (!unlocked(o)) {
        audio.oops();
        b.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(0)' }], { duration: 300 });
        audio.say(`Это подарок за уровень ${o.lock}`);
        return;
      }
      save.look[tab] = o.id;
      persist();
      $('opts').querySelectorAll('.opt').forEach((x) => x.setAttribute('aria-pressed', x === b));
      stage.mood = 'joy'; stage.moodT = 1;
      stage.fx.burst(stage.w * 0.5, stage.h * 0.45, 18);
      audio.collect((Math.random() * 8) | 0);
      if (Math.random() < 0.45) audio.say(['Красиво!', 'Как красиво!', 'Ух ты!', 'Прелесть!'][(Math.random() * 4) | 0]);
    };
  });
}

function sizeCanvas(c) {
  const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  c.width = Math.max(1, Math.round(r.width * d));
  c.height = Math.max(1, Math.round(r.height * d));
  return { w: r.width, h: r.height, d };
}

let wardDone = null;
export function openWard(onDone) {
  wardDone = onDone;
  show('scrWard');
  renderTabs();
  renderOpts();
  const c = $('wardCv');
  const fit = () => { const s = sizeCanvas(c); stage.w = s.w; stage.h = s.h; stage.d = s.d; };
  fit();
  stage.ro?.disconnect();
  stage.ro = new ResizeObserver(fit);
  stage.ro.observe(c);
  let last = performance.now();
  const loop = (now) => {
    if (!state.ward) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    stage.t += dt;
    if (stage.moodT > 0 && (stage.moodT -= dt) <= 0) stage.mood = 'happy';
    const ctx = c.getContext('2d');
    ctx.setTransform(stage.d, 0, 0, stage.d, 0, 0);
    ctx.clearRect(0, 0, stage.w, stage.h);
    const k = Math.min(stage.w / 230, stage.h / 250);
    const cx = stage.w * 0.54, cy = stage.h * 0.53 + Math.sin(stage.t * 2) * 8 * k;
    ctx.fillStyle = 'rgba(216,56,127,.14)';
    ctx.beginPath(); ctx.ellipse(stage.w * 0.5, stage.h * 0.93, 70 * k, 12 * k, 0, 0, TAU); ctx.fill();
    glow(ctx, cx - 10 * k, cy - 20 * k, 150 * k, '#ffffff', 0.9);
    if (Math.random() < dt * 8) stage.fx.sparkle(cx + (Math.random() - 0.5) * 200 * k, cy + (Math.random() - 0.6) * 220 * k, 1, undefined, 30);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(k, k);
    ctx.translate(16, 12);
    drawGirl(ctx, save.look, { t: stage.t, lean: 0.1, mood: stage.mood, blink: stage.t % 3.5 < 0.12, flap: 9 });
    ctx.restore();
    stage.fx.update(dt, 0);
    stage.fx.draw(ctx);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
$('bWardDone').onclick = () => { audio.click(); stage.ro?.disconnect(); state.ward = false; wardDone?.(); };

/* ---------------- level complete ---------------- */
export function showDone(res, L, gifts) {
  $('doneTitle').textContent = `Ура, ${save.name || 'феечка'}!`;
  $('doneStars').innerHTML = [0, 1, 2].map((k) => STAR(k < res.stars)).join('');
  itemIcon($('doneIcon'), L.item);
  $('doneScore').textContent = res.score;
  $('doneFriends').innerHTML = '<canvas width="108" height="108"></canvas>'.repeat(3);
  [...$('doneFriends').children].forEach((c, i) => friendSlot(c, L.friend, i < res.friends.length));
  $('bGift').hidden = !gifts.length;
  $('bNext').classList.toggle('big', !gifts.length);
  show('scrDone');
  for (let k = 0; k < res.stars; k++) setTimeout(() => audio.collect(k * 3), 350 * k + 250);
}

/* ---------------- gift ---------------- */
const gift = { fx: new FX() };
export function openGift(items, onOpened) {
  show('scrGift');
  $('giftBtns').hidden = true;
  $('giftHint').hidden = false;
  $('giftTitle').textContent = 'Подарок!';
  const c = $('giftCv');
  const s = sizeCanvas(c);
  Object.assign(gift, { t: 0, open: -1, items, w: s.w, h: s.h, d: s.d });
  gift.pics = items.map(({ tab: tb, o }) => {
    const p = document.createElement('canvas');
    p.width = p.height = 220;
    const look = { ...save.look, [tb]: o.id };
    girlThumb(p, look, HEAD.has(tb));
    return p;
  });
  c.onclick = () => {
    if (gift.open >= 0) return;
    gift.open = 0;
    audio.gift();
    gift.fx.confetti(gift.w / 2, gift.h * 0.7, 120, 1.1);
    gift.fx.burst(gift.w / 2, gift.h * 0.6, 30);
    $('giftHint').hidden = true;
    $('giftTitle').textContent = items.length > 1 ? 'Новые наряды!' : 'Новый наряд!';
    audio.say(`Ура! ${items.map((x) => x.o.name).join(', ')}!`);
    setTimeout(() => { $('giftBtns').hidden = false; onOpened?.(); }, 1200);
  };
  let last = performance.now();
  const loop = (now) => {
    if (!$('scrGift').classList.contains('on')) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    gift.t += dt;
    if (gift.open >= 0) gift.open += dt;
    const ctx = c.getContext('2d'), W = gift.w, H = gift.h, m = Math.min(W, H);
    ctx.setTransform(gift.d, 0, 0, gift.d, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.translate(W / 2, H * 0.62);
    ctx.rotate(gift.t * 0.3);
    const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, m * 0.6);
    rg.addColorStop(0, 'rgba(255,255,255,.6)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rg;
    for (let i = 0; i < 12; i++) {
      ctx.rotate(TAU / 12);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-m * 0.06, -m * 0.6); ctx.lineTo(m * 0.06, -m * 0.6); ctx.fill();
    }
    ctx.restore();
    glow(ctx, W / 2, H * 0.62, m * 0.55, '#ffffff', 0.9);
    drawGift(ctx, W / 2, H * 0.72, m / 300, gift.t, gift.open >= 0 ? ease.outCubic(Math.min(1, gift.open / 0.6)) : 0);
    if (gift.open > 0.25) {
      const n = gift.pics.length;
      gift.pics.forEach((p, i) => {
        const k = ease.outBack(clamp((gift.open - 0.25 - i * 0.18) / 0.7, 0, 1));
        if (k <= 0) return;
        const tx = (W * (i + 1)) / (n + 1), ty = H * 0.34;
        const x = W / 2 + (tx - W / 2) * k, y = H * 0.68 + (ty - H * 0.68) * k;
        const r = Math.min(m * 0.2, (W / (n + 1)) * 0.46) * k;
        glow(ctx, x, y, r * 1.8, '#fff6b0', 0.9);
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
        ctx.lineWidth = 4; ctx.strokeStyle = '#ff8fc4'; ctx.stroke();
        ctx.save(); ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r - 2), 0, TAU); ctx.clip();
        ctx.drawImage(p, x - r * 0.95, y - r * 0.95, r * 1.9, r * 1.9);
        ctx.restore();
        ctx.font = `900 ${Math.max(14, m * 0.05)}px Nunito, sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 5; ctx.strokeStyle = '#fff';
        ctx.strokeText(gift.items[i].o.name, x, y + r + 24);
        ctx.fillStyle = '#d8387f';
        ctx.fillText(gift.items[i].o.name, x, y + r + 24);
      });
    }
    gift.fx.update(dt, 0);
    gift.fx.draw(ctx);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
