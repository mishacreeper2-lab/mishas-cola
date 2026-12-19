// Music-box music, chimes and a friendly voice, all made in the browser.
let ac = null, master, musicBus, sfxBus, noiseBuf;
let on = true;
let seq = null;
let voice = null;

const mf = (m) => 440 * 2 ** ((m - 69) / 12);

function impulse(sec) {
  const len = ac.sampleRate * sec, b = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6;
  }
  return b;
}

function env(g, t, vol, a, d) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
}

function tone(freq, t, dur, type, vol, dest = sfxBus, a = 0.005, slide) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  env(g, t, vol, a, dur);
  o.connect(g).connect(dest);
  o.start(t);
  o.stop(t + a + dur + 0.05);
}

function bell(m, t, vol, dest = sfxBus, dur = 1.1) {
  const f = mf(m);
  tone(f, t, dur, 'sine', vol, dest);
  tone(f * 2.005, t, dur * 0.5, 'sine', vol * 0.35, dest);
  tone(f * 3.01, t, dur * 0.25, 'sine', vol * 0.12, dest);
}

function noise(t, dur, vol, type, f1, f2) {
  const s = ac.createBufferSource(), flt = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf;
  flt.type = type;
  flt.frequency.setValueAtTime(f1, t);
  if (f2) flt.frequency.exponentialRampToValueAtTime(f2, t + dur);
  env(g, t, vol, 0.005, dur);
  s.connect(flt).connect(g).connect(sfxBus);
  s.start(t, Math.random() * 0.5);
  s.stop(t + dur + 0.1);
}

// I vi IV V I vi IV I, in C; transposed per level
const CH = [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67], [60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [60, 64, 67, 72]];
const MEL = [[76, 79, 84, 83], [81, null, 76, null], [77, 81, 84, 81], [79, null, 74, null], [76, 79, 84, 86], [88, 86, 84, 81], [77, 81, 79, 74], [72, null, 79, null]];
const ARP = [0, 1, 2, 3, 2, 1, 2, 1];
const PENTA = [0, 2, 4, 7, 9];

function schedule(step, t) {
  const k = seq.key, bar = Math.floor(step / 8) % 8, e = step % 8, ch = CH[bar];
  const eighth = 30 / seq.bpm;
  bell(ch[ARP[e]] + 12 + k, t, 0.05, musicBus, 0.6);
  if (e % 2 === 0) {
    const m = MEL[bar][e / 2];
    if (m && (Math.floor(step / 64) % 2 === 0 || bar % 2 === 1 || e === 0)) bell(m + k, t, 0.12, musicBus, 1.3);
  }
  if (e === 0) {
    tone(mf(ch[0] - 12 + k), t, eighth * 3.5, 'triangle', 0.13, musicBus, 0.01);
    for (const n of ch.slice(0, 3)) tone(mf(n + k), t, eighth * 7.5, 'sine', 0.025, musicBus, 0.4);
  }
  if (e === 4) tone(mf(ch[2] - 12 + k), t, eighth * 3, 'triangle', 0.09, musicBus, 0.01);
}

function tick() {
  if (!seq || !ac) return;
  while (seq.next < ac.currentTime + 0.2) {
    schedule(seq.step, seq.next);
    seq.next += 30 / seq.bpm;
    seq.step++;
  }
}

function findVoice() {
  if (!('speechSynthesis' in window)) return null;
  const vs = speechSynthesis.getVoices().filter((v) => /^ru/i.test(v.lang));
  if (!vs.length) return null;
  const fav = vs.find((v) => /milena|alena|irina|svetlana|katya|female|жен/i.test(v.name));
  return fav || vs.find((v) => /google/i.test(v.name)) || vs[0];
}
if ('speechSynthesis' in window) {
  voice = findVoice();
  speechSynthesis.addEventListener?.('voiceschanged', () => { voice = findVoice(); });
}

export const audio = {
  get on() { return on; },

  init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { ac = null; return; }
    master = ac.createGain();
    master.gain.value = on ? 0.9 : 0;
    master.connect(ac.destination);
    const verb = ac.createConvolver();
    verb.buffer = impulse(2.6);
    const wet = ac.createGain();
    wet.gain.value = 0.32;
    verb.connect(wet).connect(master);
    musicBus = ac.createGain(); musicBus.gain.value = 0.55;
    sfxBus = ac.createGain(); sfxBus.gain.value = 0.7;
    for (const b of [musicBus, sfxBus]) { b.connect(master); b.connect(verb); }
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    setInterval(tick, 25);
  },

  setOn(v) {
    on = v;
    if (master) master.gain.setTargetAtTime(v ? 0.9 : 0, ac.currentTime, 0.05);
    if (!v && 'speechSynthesis' in window) speechSynthesis.cancel();
  },

  music(key = 0, bpm = 104) {
    if (!ac) return;
    if (seq && seq.key === key && seq.bpm === bpm) return;
    seq = { key, bpm, step: 0, next: ac.currentTime + 0.15 };
  },
  stopMusic() { seq = null; },

  collect(combo = 0, key = 0) {
    if (!ac) return;
    const i = Math.min(combo, 14);
    bell(79 + key + PENTA[i % 5] + 12 * Math.floor(i / 5) - 12, ac.currentTime, 0.2, sfxBus, 0.7);
  },
  magic() {
    if (!ac) return;
    const t = ac.currentTime;
    [0, 4, 7, 12].forEach((n, i) => tone(mf(88 + n), t + i * 0.03, 0.18, 'sine', 0.07));
    noise(t, 0.25, 0.05, 'highpass', 6000);
  },
  pop() {
    if (!ac) return;
    const t = ac.currentTime;
    tone(900, t, 0.09, 'sine', 0.3, sfxBus, 0.002, 180);
    noise(t, 0.06, 0.15, 'bandpass', 2400);
  },
  friend() {
    if (!ac) return;
    const t = ac.currentTime;
    [72, 76, 79, 84, 88, 91].forEach((m, i) => bell(m, t + i * 0.08, 0.17));
  },
  oops() {
    if (!ac) return;
    const t = ac.currentTime;
    tone(520, t, 0.35, 'triangle', 0.2, sfxBus, 0.01, 210);
    noise(t, 0.4, 0.06, 'lowpass', 1200, 300);
  },
  poof() {
    if (!ac) return;
    const t = ac.currentTime;
    noise(t, 0.45, 0.2, 'lowpass', 3000, 250);
    bell(84, t + 0.12, 0.12); bell(91, t + 0.2, 0.1);
  },
  power() {
    if (!ac) return;
    const t = ac.currentTime;
    for (let i = 0; i < 12; i++) bell(72 + PENTA[i % 5] + 12 * Math.floor(i / 5), t + i * 0.045, 0.1, sfxBus, 0.5);
  },
  fanfare() {
    if (!ac) return;
    const t = ac.currentTime;
    [72, 76, 79].forEach((m, i) => bell(m, t + i * 0.16, 0.18));
    [72, 76, 79, 84].forEach((m) => { bell(m, t + 0.55, 0.14, sfxBus, 2); tone(mf(m - 12), t + 0.55, 1.6, 'triangle', 0.05, sfxBus, 0.05); });
  },
  boom() {
    if (!ac) return;
    const t = ac.currentTime;
    noise(t, 0.9, 0.22, 'lowpass', 600, 80);
    for (let i = 0; i < 8; i++) noise(t + 0.25 + Math.random() * 0.6, 0.03, 0.06, 'highpass', 5000);
  },
  gift() {
    if (!ac) return;
    const t = ac.currentTime;
    for (let i = 0; i < 16; i++) bell(84 + PENTA[(Math.random() * 5) | 0] + (Math.random() < 0.5 ? 12 : 0), t + i * 0.06, 0.07, sfxBus, 0.8);
    tone(mf(60), t, 1.5, 'sine', 0.08, sfxBus, 0.2);
  },
  click() {
    if (!ac) return;
    tone(1200, ac.currentTime, 0.06, 'sine', 0.12, sfxBus, 0.002, 1800);
  },

  hasVoice() { return !!voice; },
  say(text, pitch = 1.5) {
    if (!on || !voice) return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice;
      u.lang = voice.lang;
      u.pitch = pitch;
      u.rate = 0.95;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    } catch { /* speech is optional */ }
  },
};
