"use strict";
/* ============ La Fabrique d'Absurdités : sons et musique ============
   Chargé après compte.js, avant boot(). Tout est synthétisé en Web Audio : aucun fichier son.
   - Un bus commun : effets (beep, boing, fail, yay, voix) + musique, avec un compresseur.
   - Musique de fanfare en boucle : un thème pour l'accueil, trois thèmes de jeu (choisis par numéro de jeu).
   - Bouton haut-parleur dans la barre du haut : musique et bruitages se coupent séparément, choix mémorisé.
   - Musique coupée pendant le micro, baissée pendant la voix et les jingles, en pause quand l'onglet est caché. */

const SOUND = Object.assign({ sfx: true, music: true }, store.get("snd", {}));
let SG = null;
function audio() {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
  if (!SG || SG.ac !== AC) {
    const comp = AC.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 4; comp.connect(AC.destination);
    const master = AC.createGain(); master.gain.value = .9; master.connect(comp);
    const sfx = AC.createGain(); sfx.gain.value = 1.4; sfx.connect(master);
    const mus = AC.createGain(); mus.gain.value = 0; mus.connect(master);
    const nb = AC.createBuffer(1, AC.sampleRate, AC.sampleRate), d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    SG = { ac: AC, comp, master, sfx, mus, noise: nb };
  }
  if (AC.state === "suspended" && !document.hidden && audio.unlocked) AC.resume().catch(() => {});
  return AC;
}
audio.unlocked = false;

/* --- effets : beep (et donc boing/fail/yay) passe par le bus et respecte le bouton --- */
beep = function (f = 440, d = .12, type = "square", vol = .08) {
  if (!SOUND.sfx) return; const ac = audio(); if (!ac) return;
  tone(f, ac.currentTime, d, type, vol);
};
function tone(f, t, d, type = "triangle", vol = .08, dest) {
  try {
    const ac = AC, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(dest || SG.sfx); o.start(t); o.stop(t + d + .03);
    return o;
  } catch (e) { return null; }
}
function noiseHit(t, d, vol, ftype, freq, dest) {
  try {
    const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = SG.noise; f.type = ftype; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(f); f.connect(g); g.connect(dest || SG.sfx); s.start(t, Math.random() * .5); s.stop(t + d + .02);
  } catch (e) {}
}
/* petit « toc » de bouton */
function sfxClick() {
  if (!SOUND.sfx) return; const ac = audio(); if (!ac || ac.state !== "running") return;
  const t = ac.currentTime; tone(1250, t, .04, "sine", .05); noiseHit(t, .025, .025, "highpass", 3000);
}
/* jingles de fin de partie */
const SFX = {
  ding(t, f) { tone(f, t, .5, "sine", .09); tone(f * 2, t, .25, "sine", .03); },
  stars(n, t0) { for (let i = 0; i < n; i++) SFX.ding(t0 + i * .22, [1047, 1319, 1568][i]); },
  sad(t0) { // trombone triste : wah wah wah waaah
    [[311, .32], [294, .32], [277, .32], [262, .9]].forEach(([f, d], i) => {
      const t = t0 + i * .36, o = tone(f, t, d, "sawtooth", .05);
      if (o && i === 3) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = 6; lg.gain.value = 7; l.connect(lg); lg.connect(o.frequency); l.start(t + .15); l.stop(t + d); }
    });
  },
  fanfare(t0) { [[523, 0], [659, .12], [784, .24], [1047, .36]].forEach(([f, dt]) => tone(f, t0 + dt, dt === .36 ? .7 : .16, "square", .045)); noiseHit(t0 + .36, .6, .05, "highpass", 5000); },
  tada(t0) { [523, 659, 784].forEach(f => tone(f, t0, .6, "triangle", .05)); noiseHit(t0, .5, .04, "highpass", 6000); }
};

/* --- voix de synthèse : coupée avec les bruitages, la musique se baisse pendant qu'elle parle --- */
speak = function (txt) {
  if (!SOUND.sfx) return;
  try {
    const u = new SpeechSynthesisUtterance(txt); u.lang = S.lang === "fr" ? "fr-FR" : "en-US"; u.rate = 1.1;
    Music.duck(true); u.onend = u.onerror = () => Music.duck(false);
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (e) {}
};

/* ============ musique ============ */
/* notation : « Note/durée » en doubles-croches, « . » = silence, « C4+E4+G4 » = accord */
const midiOf = n => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); return { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (+m[3] + 1) * 12; };
const hz = n => 440 * Math.pow(2, (midiOf(n) - 69) / 12);
function compileSong(s) {
  const ev = []; let base = 0;
  for (const sec of s.order) {
    const part = s.sections[sec]; let len = 0;
    for (const inst of ["lead", "bass", "pah"]) {
      if (!part[inst]) continue; let st = 0;
      for (const tok of part[inst].trim().split(/\s+/)) {
        if (tok === "|") continue;
        const [n, l] = tok.split("/"); const L = +l || 1;
        if (n !== ".") ev.push({ step: base + st, inst: part[inst + "I"] || s[inst + "I"] || inst, f: n.split("+").map(hz), len: L });
        st += L;
      }
      len = Math.max(len, st);
    }
    const dr = part.drums || s.drums;
    if (dr) for (let k = 0; k < len; k++) { const c = dr[k % dr.length]; if (c !== ".") ev.push({ step: base + k, inst: c, f: [], len: 1 }); }
    base += len;
  }
  const at = Array.from({ length: base }, () => []); ev.forEach(e => at[e.step].push(e));
  return { ...s, total: base, at };
}
const SONGS = {
  /* accueil : fanfare de fête foraine en do, oum-pa */
  hub: { bpm: 116, level: .32, leadI: "kazoo", bassI: "tuba", pahI: "pah", drums: "..h...h...h...h.", order: ["A", "A", "B", "A"], sections: {
    A: { lead: "G4/2 C5/2 E5/2 G5/2 E5/4 C5/4 | F5/2 E5/2 D5/2 C5/2 A4/4 ./4 | B4/2 C5/2 D5/2 G5/2 F5/2 E5/2 D5/4 | C5/3 E5/1 G4/4 C5/4 ./4",
      bass: "C3/4 ./4 G2/4 ./4 | F2/4 ./4 C3/4 ./4 | G2/4 ./4 D3/4 ./4 | C3/4 ./4 G2/4 ./4",
      pah: "./4 G3+C4+E4/4 ./4 G3+C4+E4/4 | ./4 A3+C4+F4/4 ./4 A3+C4+F4/4 | ./4 G3+B3+D4/4 ./4 G3+B3+D4/4 | ./4 G3+C4+E4/4 ./4 G3+C4+E4/4" },
    B: { lead: "A4/2 A4/2 C5/2 A4/2 E5/4 D5/4 | C5/2 C5/2 F5/2 C5/2 A4/8 | D5/2 F5/2 A5/2 F5/2 D5/2 F5/2 E5/4 | G5/2 F5/2 E5/2 D5/2 B4/2 G4/2 ./4",
      bass: "A2/4 ./4 E3/4 ./4 | F2/4 ./4 C3/4 ./4 | D3/4 ./4 A2/4 ./4 | G2/4 ./4 B2/4 D3/4",
      pah: "./4 A3+C4+E4/4 ./4 A3+C4+E4/4 | ./4 A3+C4+F4/4 ./4 A3+C4+F4/4 | ./4 A3+D4+F4/4 ./4 A3+D4+F4/4 | ./4 G3+B3+D4/4 ./4 G3+B3+D4/4" } } },
  /* jeu 1 : pizzicato de cambrioleur, en ré mineur */
  sneaky: { bpm: 104, level: .3, leadI: "pluck", bassI: "pluckBass", drums: "k.......s.......", order: ["A", "A", "B", "A"], sections: {
    A: { lead: "D5/2 ./2 F5/2 ./2 E5/2 D5/2 ./4 | A4/2 ./2 D5/2 ./2 C#5/2 D5/2 ./4 | Bb4/2 ./2 D5/2 ./2 F5/2 E5/2 D5/2 ./2 | C#5/2 ./2 E5/2 ./2 A4/4 ./4",
      bass: "D3/2 ./2 A2/2 ./2 D3/2 ./2 A2/2 ./2 | D3/2 ./2 A2/2 ./2 D3/2 ./2 A2/2 ./2 | Bb2/2 ./2 F2/2 ./2 Bb2/2 ./2 F2/2 ./2 | A2/2 ./2 E2/2 ./2 A2/2 ./2 C#3/2 ./2" },
    B: { lead: "G4/2 ./2 Bb4/2 ./2 D5/2 ./2 G5/4 | F5/2 E5/2 D5/2 ./2 A4/4 ./4 | Bb4/2 D5/2 F5/2 D5/2 Bb4/4 ./4 | A4/2 C#5/2 E5/2 G5/2 A5/4 ./4",
      bass: "G2/2 ./2 D3/2 ./2 G2/2 ./2 D3/2 ./2 | D3/2 ./2 A2/2 ./2 D3/2 ./2 A2/2 ./2 | Bb2/2 ./2 F2/2 ./2 Bb2/2 ./2 F2/2 ./2 | A2/2 ./2 E2/2 ./2 A2/2 ./2 E2/2 ./2" } } },
  /* jeu 2 : galop de cirque, en sol */
  circus: { bpm: 140, level: .26, leadI: "kazoo", bassI: "tuba", pahI: "pah", drums: "k.h.s.h.k.h.s.h.", order: ["A", "A", "B", "A"], sections: {
    A: { lead: "D5/1 ./1 B4/1 ./1 G4/2 B4/2 D5/2 G5/2 D5/4 | C5/1 ./1 A4/1 ./1 F#4/2 A4/2 C5/2 E5/2 D5/4 | B4/2 D5/2 G5/2 B5/2 A5/2 G5/2 F#5/2 E5/2 | D5/2 F#5/2 A5/2 F#5/2 G5/4 ./4",
      bass: "G2/4 ./4 D3/4 ./4 | D3/4 ./4 A2/4 ./4 | G2/4 ./4 D3/4 ./4 | D3/4 ./4 G2/4 ./4",
      pah: "./4 G3+B3+D4/4 ./4 G3+B3+D4/4 | ./4 F#3+A3+D4/4 ./4 F#3+A3+C4/4 | ./4 G3+B3+D4/4 ./4 G3+B3+D4/4 | ./4 F#3+A3+D4/4 ./4 G3+B3+D4/4" },
    B: { lead: "E5/2 E5/2 E5/2 C5/2 G5/4 E5/4 | D5/2 D5/2 D5/2 B4/2 G5/4 D5/4 | C#5/2 E5/2 A5/2 G5/2 F#5/2 E5/2 D5/2 C5/2 | B4/2 A4/2 G4/2 F#4/2 G4/4 ./4",
      bass: "C3/4 ./4 G2/4 ./4 | G2/4 ./4 D3/4 ./4 | A2/4 ./4 E3/4 ./4 | D3/4 ./4 G2/4 ./4",
      pah: "./4 G3+C4+E4/4 ./4 G3+C4+E4/4 | ./4 G3+B3+D4/4 ./4 G3+B3+D4/4 | ./4 G3+C#4+E4/4 ./4 G3+C#4+E4/4 | ./4 F#3+A3+C4/4 ./4 G3+B3+D4/4" } } },
  /* jeu 3 : valse paresseuse un peu éméchée, 3 temps */
  waltz: { bpm: 100, level: .28, leadI: "kazoo", bassI: "tuba", pahI: "pah", drums: "k...h...h...", order: ["A", "B"], sections: {
    A: { lead: "E5/6 D5/2 C5/2 D5/2 | E5/4 A4/8 | F5/6 E5/2 D5/2 C5/2 | D5/8 G4/4 | E5/6 D5/2 C5/2 D5/2 | E5/4 A5/8 | G5/4 F5/4 D5/4 | C5/12",
      bass: "C3/4 ./8 | A2/4 ./8 | F2/4 ./8 | G2/4 ./8 | C3/4 ./8 | A2/4 ./8 | G2/4 ./8 | C3/4 ./8",
      pah: "./4 G3+C4+E4/4 G3+C4+E4/4 | ./4 A3+C4+E4/4 A3+C4+E4/4 | ./4 A3+C4+F4/4 A3+C4+F4/4 | ./4 G3+B3+D4/4 G3+B3+D4/4 | ./4 G3+C4+E4/4 G3+C4+E4/4 | ./4 A3+C4+E4/4 A3+C4+E4/4 | ./4 G3+B3+F4/4 G3+B3+F4/4 | ./4 G3+C4+E4/4 G3+C4+E4/4" },
    B: { lead: "A5/6 G5/2 F5/2 E5/2 | G5/4 E5/8 | F5/4 D5/4 B4/4 | C5/8 ./4",
      bass: "F2/4 ./8 | C3/4 ./8 | G2/4 ./8 | C3/4 ./8",
      pah: "./4 A3+C4+F4/4 A3+C4+F4/4 | ./4 G3+C4+E4/4 G3+C4+E4/4 | ./4 G3+B3+D4/4 G3+B3+D4/4 | ./4 G3+C4+E4/4 G3+C4+E4/4" } } }
};
const SONG_C = {};
const songOf = name => SONG_C[name] || (SONG_C[name] = compileSong(SONGS[name]));
const GAME_SONGS = ["sneaky", "circus", "waltz"];

/* instruments */
const INST = {
  kazoo(t, f, d, out) { // dent-de-scie filtrée, petite glissade d'attaque et vibrato : un kazoo de fanfare
    const o = AC.createOscillator(), fl = AC.createBiquadFilter(), g = AC.createGain(), l = AC.createOscillator(), lg = AC.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(f * .95, t); o.frequency.linearRampToValueAtTime(f, t + .04);
    l.frequency.value = 5.5; lg.gain.value = f * .012; l.connect(lg); lg.connect(o.frequency);
    fl.type = "lowpass"; fl.frequency.value = 1700; fl.Q.value = 3;
    const e = t + Math.max(.08, d - .03);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.07, t + .02); g.gain.setValueAtTime(.06, e); g.gain.exponentialRampToValueAtTime(.0001, e + .08);
    o.connect(fl); fl.connect(g); g.connect(out); o.start(t); l.start(t); o.stop(e + .1); l.stop(e + .1);
  },
  tuba(t, f, d, out) { tone(f, t, Math.min(.38, d), "triangle", .2, out); tone(f * 2, t, Math.min(.2, d), "sine", .05, out); },
  pah(t, fs, d, out) { fs.forEach(f => tone(f, t, .13, "triangle", .045, out)); },
  pluck(t, f, d, out) { tone(f, t, .28, "triangle", .13, out); tone(f * 2, t, .08, "sine", .03, out); },
  pluckBass(t, f, d, out) { tone(f, t, .22, "triangle", .2, out); },
  k(t, f, d, out) { try { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + .12); g.gain.setValueAtTime(.2, t); g.gain.exponentialRampToValueAtTime(.0001, t + .15); o.connect(g); g.connect(out); o.start(t); o.stop(t + .17); } catch (e) {} },
  s(t, f, d, out) { noiseHit(t, .1, .08, "bandpass", 1800, out); },
  h(t, f, d, out) { noiseHit(t, .035, .035, "highpass", 7000, out); }
};

const Music = {
  want: null, cur: null, step: 0, next: 0, timer: null, hold: 0, ducked: false, holdOn: false,
  level() { const s = this.cur && songOf(this.cur); return !SOUND.music || this.holdOn || !s ? 0 : s.level * (this.ducked ? .35 : 1); },
  ramp(v, time = .25) { if (!SG) return; const g = SG.mus.gain, t = AC.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + time); },
  play(name) { this.want = name; this.sync(); },
  sync() {
    if (!audio.unlocked || !SOUND.music || !this.want || this.holdOn) { this.stop(); return; }
    const ac = audio(); if (!ac) return;
    if (this.cur === this.want && this.timer) { this.ramp(this.level()); return; }
    const start = () => { this.cur = this.want; this.step = 0; this.next = AC.currentTime + .08; this.ramp(this.level(), .4); if (!this.timer) this.timer = setInterval(() => this.tick(), 25); };
    if (this.timer && this.cur) { this.ramp(0, .25); clearInterval(this.timer); this.timer = null; setTimeout(() => { if (this.want && SOUND.music && !this.holdOn) start(); }, 280); }
    else start();
  },
  stop() { if (this.timer) { clearInterval(this.timer); this.timer = null; } this.ramp(0, .2); this.cur = null; },
  tick() {
    if (!SG || AC.state !== "running") return;
    const s = songOf(this.cur), dt = 60 / s.bpm / 4;
    if (this.next < AC.currentTime - .2) this.next = AC.currentTime + .05; // rattrapage après une pause
    while (this.next < AC.currentTime + .15) {
      for (const e of s.at[this.step % s.total]) { const fn = INST[e.inst]; if (fn) fn(this.next, e.inst === "pah" ? e.f : e.f[0], e.len * dt, SG.mus); }
      this.step++; this.next += dt;
    }
  },
  duck(on) { this.ducked = on; if (this.timer) this.ramp(this.level(), on ? .15 : .6); },
  setHold(on) { this.holdOn = on; this.sync(); }
};

/* déblocage audio au premier geste (règle des navigateurs) */
function unlockAudio() {
  if (audio.unlocked) return; audio.unlocked = true;
  const ac = audio(); if (ac && ac.state === "suspended") ac.resume().then(() => Music.sync()).catch(() => {});
  Music.sync();
}
["pointerdown", "keydown", "touchend"].forEach(ev => window.addEventListener(ev, unlockAudio, { capture: true, passive: true }));
document.addEventListener("visibilitychange", () => {
  if (!AC) return;
  if (document.hidden) AC.suspend().catch(() => {});
  else if (audio.unlocked) AC.resume().catch(() => {});
});
/* « toc » discret sur les boutons de menu (pas dans les zones de jeu : les jeux ont leurs propres sons) */
document.addEventListener("pointerdown", e => {
  const b = e.target.closest && e.target.closest(".btn,.lvb,.tile,.linkbtn,.today,.lang button,.sndp button");
  if (!b || b.closest(".arena,.pad") || b.disabled) return;
  setTimeout(sfxClick, 0); // après le déblocage audio
}, true);

/* micro : la musique se tait pour ne pas être captée */
const rawMic = micStart;
micStart = async function () {
  Music.setHold(true); onLeave(() => Music.setHold(false));
  const m = await rawMic.apply(this, arguments);
  if (!m) Music.setHold(false);
  return m;
};

/* fin de partie : étoiles qui tintent, fanfare de record, trombone triste à zéro étoile */
const rawEnd = end;
end = function () {
  const before = S.ended; rawEnd.apply(this, arguments);
  if (S.ended === before || !SOUND.sfx || !audio() || !S.res) return;
  const g = S.cur, o = arguments[3] || {}, t0 = AC.currentTime + .45, r = S.res;
  Music.duck(true); after(2600, () => Music.duck(false));
  if (!g.mp && o.score != null) {
    if (!r.stars) SFX.sad(t0);
    else { SFX.stars(r.stars, t0); if (r.record && r.prevBest != null) SFX.fanfare(t0 + r.stars * .22 + .15); }
  } else SFX.tada(t0);
};

/* --- bouton haut-parleur + petit panneau --- */
const SPK = on => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${on === 2 ? '<path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19.5 5.5a9 9 0 0 1 0 13"/>' : on === 1 ? '<path d="M16.5 8.5a5 5 0 0 1 0 7"/>' : '<path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>'}</svg>`;
const sndLevel = () => (SOUND.sfx ? 1 : 0) + (SOUND.music ? 1 : 0);
function sndLabel() { return T(`Son : musique ${SOUND.music ? "activée" : "coupée"}, bruitages ${SOUND.sfx ? "activés" : "coupés"}`, `Sound: music ${SOUND.music ? "on" : "off"}, effects ${SOUND.sfx ? "on" : "off"}`); }
function sndSave() {
  store.set("snd", { sfx: SOUND.sfx, music: SOUND.music });
  $$(".sndbtn").forEach(b => { b.innerHTML = SPK(sndLevel()); b.setAttribute("aria-label", sndLabel()); b.title = sndLabel(); b.classList.toggle("off", !sndLevel()); });
  $$(".sndp [data-snd]").forEach(b => { const k = b.dataset.snd; b.setAttribute("aria-checked", SOUND[k]); b.querySelector(".sw-st").textContent = SOUND[k] ? T("Oui", "On") : T("Non", "Off"); });
  Music.sync();
}
function sndPanel(btnEl) {
  closeSndPanel();
  const p = document.createElement("div"); p.className = "sndp card"; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", T("Son", "Sound"));
  p.innerHTML = enFix(`<p class="label">${T("Son", "Sound")}</p>
    <button type="button" role="switch" data-snd="music"><span>🎵 ${T("Musique", "Music")}</span><span class="sw"><i></i></span><span class="sw-st"></span></button>
    <button type="button" role="switch" data-snd="sfx"><span>🔊 ${T("Bruitages et voix", "Sound effects & voice")}</span><span class="sw"><i></i></span><span class="sw-st"></span></button>`);
  document.body.appendChild(p);
  const r = btnEl.getBoundingClientRect(), w = p.offsetWidth;
  p.style.top = (r.bottom + 10) + "px"; p.style.left = clamp(r.right - w, 8, innerWidth - w - 8) + "px";
  p.querySelectorAll("[data-snd]").forEach(b => b.addEventListener("click", () => {
    const k = b.dataset.snd; SOUND[k] = !SOUND[k]; sndSave(); if (k === "sfx" && SOUND.sfx) beep(880, .08, "sine", .08);
    if (k === "sfx" && !SOUND.sfx) try { speechSynthesis.cancel(); } catch (e) {}
  }));
  btnEl.setAttribute("aria-expanded", "true"); sndSave();
  const first = p.querySelector("[data-snd]"); if (first) first.focus({ preventScroll: true });
  setTimeout(() => {
    const away = e => { if (!p.contains(e.target) && !btnEl.contains(e.target)) closeSndPanel(); };
    const key = e => { if (e.key === "Escape") { closeSndPanel(); btnEl.focus(); } };
    document.addEventListener("pointerdown", away, true); document.addEventListener("keydown", key);
    window.addEventListener("scroll", closeSndPanel, { passive: true }); window.addEventListener("resize", closeSndPanel);
    p._off = () => { document.removeEventListener("pointerdown", away, true); document.removeEventListener("keydown", key); window.removeEventListener("scroll", closeSndPanel); window.removeEventListener("resize", closeSndPanel); };
  }, 0);
}
function closeSndPanel() { $$(".sndp").forEach(p => { if (p._off) p._off(); p.remove(); }); $$(".sndbtn").forEach(b => b.setAttribute("aria-expanded", "false")); }
function sndUi() {
  const lang = document.querySelector("#app header .lang"); if (!lang || lang.parentNode.querySelector(".sndbtn")) return;
  const b = document.createElement("button"); b.type = "button"; b.className = "btn small alt round sndbtn"; b.setAttribute("aria-haspopup", "dialog"); b.setAttribute("aria-expanded", "false"); b.dataset.noemo = "";
  b.addEventListener("click", () => document.querySelector(".sndp") ? closeSndPanel() : sndPanel(b));
  lang.parentNode.insertBefore(b, lang); sndSave();
}

/* --- accrochage aux écrans : thème d'accueil ou de jeu, et bouton dans la barre --- */
const rawHubS = hub, rawRunS = run;
hub = function () { closeSndPanel(); rawHubS.apply(this, arguments); sndUi(); Music.play("hub"); };
run = function (g) { closeSndPanel(); rawRunS.apply(this, arguments); sndUi(); Music.play(GAME_SONGS[(g.n - 1) % GAME_SONGS.length]); };

(() => {
  const st = document.createElement("style");
  st.textContent = `
.sndbtn{flex:none;color:var(--ink)} .sndbtn svg{display:block} .sndbtn.off{color:var(--muted)}
.bar .sndbtn{width:42px;height:42px}
.gbar .sndbtn{box-shadow:none;width:40px;height:40px;border-width:2px}
.sndp{position:fixed;z-index:60;padding:12px;display:flex;flex-direction:column;gap:8px;width:min(300px,calc(100vw - 16px));box-sizing:border-box;animation:enter .2s cubic-bezier(.2,1.2,.4,1)}
.sndp [data-snd]{display:flex;align-items:center;gap:10px;width:100%;font:inherit;font-weight:800;color:var(--ink);background:#fff;border:2px solid var(--ink);border-radius:14px;padding:10px 12px;cursor:pointer;text-align:left;touch-action:manipulation}
.sndp [data-snd] > span:first-child{flex:1}
.sndp .sw{width:42px;height:24px;border-radius:999px;background:#d8cfc6;border:2px solid var(--ink);position:relative;flex:none;transition:background .15s}
.sndp .sw i{position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;border:2px solid var(--ink);box-sizing:border-box;transition:transform .15s}
.sndp [aria-checked="true"] .sw{background:var(--mint)} .sndp [aria-checked="true"] .sw i{transform:translateX(18px)}
.sndp .sw-st{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.sndp [data-snd]:focus-visible{outline:4px solid var(--sky);outline-offset:2px}
@media (max-width:420px){.gbar-ic{display:none}.gbar .lang button{padding:6px 9px}}`;
  document.head.appendChild(st);
})();
