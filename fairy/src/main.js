// Starts everything and connects buttons, touch, mouse and keyboard to the game.
import { Game } from './game.js';
import { audio } from './audio.js';
import { LEVELS } from './worlds.js';
import * as ui from './ui.js';

const $ = (id) => document.getElementById(id);
ui.load();

const cv = $('cv');
let lastRes = null, pendingGifts = [], rotOk = false;

const game = new Game(cv, {
  banner: ui.banner,
  complete: onComplete,
  finale: () => ui.show('scrFinale'),
});
game.look = ui.save.look;
game.name = ui.save.name;
const reached = () => Math.min(3, ui.save.best.filter((b) => b > 0).length);
game.title(reached());

/* ---------------- loop ---------------- */
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!ui.state.ward) {
    game.frame(dt);
    ui.hud(game);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
window.claude?.hot?.snapshot?.(() => ({ name: ui.save.name }));
window.claude?.hot?.ready?.((d) => {
  if (d && typeof d.name === 'string' && !ui.save.name) { ui.save.name = d.name.slice(0, 14); game.name = ui.save.name; $('name').value = ui.save.name; }
});

let rt;
addEventListener('resize', () => {
  clearTimeout(rt);
  rt = setTimeout(() => { game.resize(); checkRotate(); }, 120);
});

/* ---------------- sound ---------------- */
function soundIcon() {
  $('waves').style.display = audio.on ? '' : 'none';
  $('mute').style.display = audio.on ? 'none' : '';
}
audio.setOn(ui.save.sound);
soundIcon();
$('bSound').onclick = () => {
  audio.init();
  audio.setOn(!audio.on);
  ui.save.sound = audio.on;
  ui.persist();
  soundIcon();
  audio.click();
};
const wake = () => { audio.init(); audio.music(game.L.key, game.L.bpm); };
addEventListener('pointerdown', wake, { once: true });
addEventListener('keydown', wake, { once: true });

/* ---------------- flow ---------------- */
function playing(on) {
  document.body.classList.toggle('playing', on);
  $('hud').classList.toggle('on', on);
}

function startLevel(i) {
  ui.show(null);
  game.look = ui.save.look;
  game.name = ui.save.name;
  game.start(i);
  ui.hudReset(game);
  playing(true);
  checkRotate();
}

function goTitle() {
  playing(false);
  game.title(reached());
  ui.show('scrTitle');
}

function goMap() {
  playing(false);
  if (game.mode !== 'title') game.title(reached());
  ui.buildMap(startLevel);
  ui.show('scrMap');
}

function openWard(back) {
  ui.openWard(() => { game.look = ui.save.look; back(); });
}

function onComplete(res) {
  playing(false);
  lastRes = res;
  const first = !ui.save.best[res.level];
  ui.save.best[res.level] = Math.max(ui.save.best[res.level], res.stars);
  ui.persist();
  pendingGifts = first ? ui.giftsFor(res.level + 1) : [];
  ui.showDone(res, LEVELS[res.level], pendingGifts);
  audio.say(`Ура, ${game.who}! Молодец!`);
}

function next() {
  if (!lastRes) return goMap();
  if (lastRes.level === LEVELS.length - 1) {
    ui.show(null);
    game.look = ui.save.look;
    game.finale();
    return;
  }
  startLevel(lastRes.level + 1);
}

function pause(on) {
  if (on && game.mode === 'play') { game.mode = 'paused'; ui.show('scrPause'); }
  else if (!on && game.mode === 'paused') { game.mode = 'play'; ui.show(null); }
}

function checkRotate() {
  const portrait = innerHeight > innerWidth * 1.05;
  const shown = $('scrRotate').classList.contains('on');
  if (game.mode === 'play' && portrait && !rotOk) { game.mode = 'paused'; ui.show('scrRotate'); }
  else if (shown && (!portrait || rotOk)) { ui.show(null); if (game.mode === 'paused') game.mode = 'play'; }
}

/* ---------------- buttons ---------------- */
const nameEl = $('name');
nameEl.value = ui.save.name;
nameEl.addEventListener('input', () => {
  ui.save.name = nameEl.value.trim().slice(0, 14);
  game.name = ui.save.name;
  ui.persist();
});
nameEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') { nameEl.blur(); $('bPlay').click(); } });

const on = (id, fn) => { $(id).onclick = () => { audio.init(); audio.click(); fn(); }; };
on('bPlay', () => {
  if (ui.save.name) audio.say(`Привет, ${ui.save.name}!`);
  if (!ui.save.best[0]) startLevel(0); else goMap();
});
on('bWard', () => openWard(() => ui.show('scrTitle')));
on('bMapBack', goTitle);
on('bMapWard', () => openWard(goMap));
on('bPause', () => pause(true));
on('bResume', () => pause(false));
on('bHome', goTitle);
on('bAgain', () => startLevel(lastRes ? lastRes.level : 0));
on('bNext', next);
on('bGift', () => ui.openGift(pendingGifts, () => { pendingGifts.done = true; }));
on('bTry', () => {
  for (const { tab, o } of pendingGifts) ui.save.look[tab] = o.id;
  ui.persist();
  openWard(() => { ui.showDone(lastRes, LEVELS[lastRes.level], []); });
});
on('bGiftNext', next);
on('bFinAgain', goMap);
on('bFinWard', () => openWard(goMap));
on('bRotOk', () => { rotOk = true; checkRotate(); });

/* ---------------- controls ---------------- */
let down = null;
cv.addEventListener('pointerdown', (e) => {
  audio.init();
  const touch = e.pointerType !== 'mouse';
  document.body.classList.toggle('touch', touch);
  down = { x: e.clientX, y: e.clientY, t: performance.now(), touch };
  game.point(e.clientX, e.clientY, touch);
  if (!touch) game.magic();
  try { cv.setPointerCapture(e.pointerId); } catch { /* ignore */ }
});
cv.addEventListener('pointermove', (e) => {
  const touch = e.pointerType !== 'mouse';
  if (touch && !down) return;
  game.point(e.clientX, e.clientY, touch);
});
const up = (e) => {
  if (down && down.touch && performance.now() - down.t < 260 && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 24) game.magic();
  down = null;
};
cv.addEventListener('pointerup', up);
cv.addEventListener('pointercancel', () => { down = null; });
$('magicBtn').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); audio.init(); game.magic(); });

addEventListener('keydown', (e) => {
  if (e.target === nameEl) return;
  game.inp.keys.add(e.code);
  if ((e.code === 'Space' || e.code === 'Enter') && game.mode === 'play') { e.preventDefault(); game.magic(); }
  if (e.code === 'Escape' || e.code === 'KeyP') pause(game.mode === 'play');
  if (e.code.startsWith('Arrow') && game.mode === 'play') e.preventDefault();
});
addEventListener('keyup', (e) => game.inp.keys.delete(e.code));
addEventListener('blur', () => game.inp.keys.clear());
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });
