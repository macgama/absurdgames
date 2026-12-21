"use strict";
/* ============ La Fabrique d'Absurdités : moteur commun ============ */
const S = { lang: "fr", cur: null, timers: [], leave: [], filter: "all" };
const store = {
  get(k, d) { try { const v = localStorage.getItem("fab_" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("fab_" + k, JSON.stringify(v)); } catch (e) {} }
};
S.lang = store.get("lang", (navigator.language || "fr").toLowerCase().startsWith("fr") ? "fr" : "en");
/* ?lang=en ou ?lang=fr (liens partagés depuis la version anglaise, page en/) : impose la langue de la visite,
   et ne devient la préférence que si le visiteur n'en avait pas encore choisi une */
try {
  const ql = new URLSearchParams(location.search).get("lang");
  if (ql === "fr" || ql === "en") {
    if (store.get("lang", null) == null) store.set("lang", ql);
    S.lang = ql;
    /* on retire le paramètre de l'adresse : un rechargement garde ensuite le choix fait avec le bouton FR/EN */
    const u = new URL(location.href); u.searchParams.delete("lang"); history.replaceState(history.state, "", u.pathname + u.search + u.hash);
  }
} catch (e) {}

/* --- texte --- */
const T = (fr, en) => Array.isArray(fr) ? fr[S.lang === "fr" ? 0 : 1] : (S.lang === "fr" ? fr : en);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pick = a => a[Math.floor(Math.random() * a.length)];
const R = list => T(pick(list));
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, n) => shuffle(a).slice(0, n);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const clean = (s, max = 140) => String(s ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

/* --- minuteries nettoyées à la sortie d'un jeu --- */
function every(ms, fn) { const id = setInterval(fn, ms); S.timers.push(() => clearInterval(id)); return () => clearInterval(id); }
function after(ms, fn) { const id = setTimeout(fn, ms); S.timers.push(() => clearTimeout(id)); return () => clearTimeout(id); }
function loop(fn) {
  let on = true, last = performance.now();
  const f = t => { if (!on) return; const dt = Math.min(0.05, (t - last) / 1000); last = t; if (fn(dt, t) === false) on = false; else requestAnimationFrame(f); };
  requestAnimationFrame(f);
  const stop = () => { on = false; }; S.timers.push(stop); return stop;
}
function onLeave(fn) { S.leave.push(fn); }
function cleanup() { S.timers.forEach(f => f()); S.timers = []; S.leave.forEach(f => { try { f(); } catch (e) {} }); S.leave = []; try { speechSynthesis.cancel(); } catch (e) {} }

/* --- son --- */
let AC = null;
function beep(f = 440, d = 0.12, type = "square", vol = 0.08) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.value = f; g.gain.value = vol;
    o.connect(g); g.connect(AC.destination); const t = AC.currentTime;
    g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.start(t); o.stop(t + d + 0.02);
  } catch (e) {}
}
const boing = () => { beep(300, .08, "sine", .1); after(70, () => beep(520, .12, "sine", .1)); };
const fail = () => { beep(220, .2, "sawtooth", .06); after(180, () => beep(150, .3, "sawtooth", .06)); };
const yay = () => [523, 659, 784, 1046].forEach((f, i) => after(i * 90, () => beep(f, .12, "triangle", .08)));
function speak(txt) {
  try { const u = new SpeechSynthesisUtterance(txt); u.lang = S.lang === "fr" ? "fr-FR" : "en-US"; u.rate = 1.1; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
}

/* --- micro (facultatif, repli sur bouton) --- */
async function micStart() {
  try {
    const st = await navigator.mediaDevices.getUserMedia({ audio: true });
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const src = AC.createMediaStreamSource(st), an = AC.createAnalyser(); an.fftSize = 1024; src.connect(an);
    const buf = new Uint8Array(an.fftSize), fbuf = new Uint8Array(an.frequencyBinCount);
    const m = {
      level() { an.getByteTimeDomainData(buf); let s = 0; for (const v of buf) { const x = (v - 128) / 128; s += x * x; } return Math.min(1, Math.sqrt(s / buf.length) * 4); },
      pitch() { an.getByteFrequencyData(fbuf); let mi = 0; for (let i = 2; i < fbuf.length; i++) if (fbuf[i] > fbuf[mi]) mi = i; return mi * AC.sampleRate / an.fftSize; },
      stop() { st.getTracks().forEach(t => t.stop()); }
    };
    onLeave(() => m.stop()); return m;
  } catch (e) { return null; }
}

/* --- écran --- */
function toast(msg, ms = 2200) {
  const d = document.createElement("div"); d.className = "toast"; d.textContent = enFix(msg); document.body.appendChild(d);
  setTimeout(() => d.remove(), ms);
}
function enFix(h) { return S.lang === "en" ? String(h).replace(/ : /g, ": ").replace(/« /g, "“").replace(/ »/g, "”").replace(/ ([!?;])/g, "$1") : h; }
function screen(html) { const st = $("#stage"); st.innerHTML = enFix(html); st.scrollTop = 0; window.scrollTo(0, S.cur ? fitArena(st) : 0); return st; }
// Écrans peu hauts (téléphone en paysage, petit téléphone, tablette en paysage) : la zone de jeu et les boutons placés juste dessous
// doivent tenir à l'écran. On réduit un peu la zone si ça suffit, sinon on la réduit davantage et on défile jusqu'à elle.
// Renvoie la position de défilement voulue.
function fitArena(st) {
  // offsetTop/offsetHeight plutôt que getBoundingClientRect : la carte est encore en pleine animation d'entrée (transform).
  const absTop = el => { let y = 0; for (; el; el = el.offsetParent) y += el.offsetTop; return y; };
  const ar = st.querySelector(".arena,.pad"); if (!ar) return innerHeight < 560 ? Math.max(0, absTop(st) - 6) : 0;
  let below = 0, n = ar.nextElementSibling;
  while (n && below < innerHeight / 2 && (n.matches("button,.opts,.row") || n.querySelector("button"))) { below += n.offsetHeight + 12; n = n.nextElementSibling; }
  const H = innerHeight, h0 = ar.offsetHeight, at = absTop(ar);
  const shrink = room => {
    ar.style.maxHeight = room + "px"; ar.style.boxSizing = "border-box";
    if (ar.classList.contains("pad")) ar.style.maxWidth = Math.floor(room * 4 / 3) + "px";
    else if (/aspect-ratio/.test(ar.getAttribute("style") || "")) { ar.style.maxWidth = room + "px"; ar.style.marginInline = "auto"; }
  };
  const room0 = Math.floor(H - at - below - 12);
  if (h0 <= room0) return 0;                                   // tout tient déjà
  if (room0 >= Math.max(160, h0 * .75)) { shrink(room0); return 0; } // un peu plus petit, sans défiler
  const bar = document.querySelector(".gbar"), fixed = bar && getComputedStyle(bar).position === "sticky" ? bar.offsetHeight + 10 : 0;
  const room = Math.floor(H - fixed - below - 20);
  if (room >= 140 && h0 > room) shrink(room);
  const top = absTop(st) - 6 - fixed, a2 = absTop(ar) - 6 - fixed;
  return Math.max(0, Math.min(a2, Math.max(top, absTop(ar) + ar.offsetHeight + below + 8 - H)));
}
function on(id, fn, ev = "click") { const el = document.getElementById(id); if (el) el.addEventListener(ev, fn); return el; }
function onAll(sel, fn) { $$(sel).forEach((el, i) => el.addEventListener("click", e => fn(el, i, e))); }
const btn = (id, label, cls = "") => `<button class="btn ${cls}" id="${id}">${label}</button>`;
function intro(g, extra = "", label) {
  screen(`<div class="card stack center">
    <div class="huge bob">${g.icon}</div>
    <p class="big-t">${esc(T(g.pitch))}</p>
    <p class="muted" style="max-width:52ch">${T(g.how)}</p>
    ${extra}
    ${btn("go", label || T("C'est parti", "Let's go"), "big")}
  </div>`);
  return new Promise(r => on("go", () => { boing(); r(); }));
}
function end(title, msg = "", emoji = "🏁") {
  yay();
  screen(`<div class="card stack center pop">
    <div class="huge">${emoji}</div><h2 class="big-t">${title}</h2>
    ${msg ? `<div style="max-width:60ch">${msg}</div>` : ""}
    <div class="row center">${btn("again", T("Rejouer", "Play again"))}${btn("menu", T("Autre jeu", "Another game"), "alt")}</div>
  </div>`);
  on("again", () => run(S.cur)); on("menu", () => { location.hash = ""; });
}
function countdown(sec, elId, onEnd, onTick) {
  let t = sec; const el = () => document.getElementById(elId);
  const draw = () => { const e = el(); if (e) { e.textContent = t; e.classList.toggle("hot", t <= 5); } };
  draw();
  const stop = every(1000, () => { t--; draw(); if (onTick) onTick(t); if (t <= 3 && t > 0) beep(880, .05); if (t <= 0) { stop(); onEnd(); } });
  return { stop, add(n) { t += n; draw(); }, get left() { return t; } };
}

/* --- joueurs (un seul appareil qu'on se passe) --- */
const EMOJIS = ["🦆", "🐙", "🥔", "🦔", "🐌", "🦩", "🧀", "🦖", "🦦", "🐸", "🦄", "🥐"];
function askPlayers(min = 2, max = 8) {
  return new Promise(res => {
    let names = store.get("players", []).slice(0, max);
    if (names.length < min) names = names.concat(Array(min - names.length).fill(""));
    const draw = () => {
      screen(`<div class="card stack">
        <h2 class="big-t">${T("Qui joue ?", "Who's playing?")}</h2>
        <p class="muted">${T(`De ${min} à ${max} joueurs, sur un seul appareil qu'on se passe.`, `${min} to ${max} players, on one device you pass around.`)}</p>
        <div class="list">${names.map((n, i) => `<div class="row" style="flex-wrap:nowrap"><span class="chip"><span class="em">${EMOJIS[i % 12]}</span></span>
          <input id="pn${i}" maxlength="16" value="${esc(n)}" placeholder="${T("Joueur", "Player")} ${i + 1}" autocomplete="off">
          ${names.length > min ? `<button class="btn small alt" data-rm="${i}" aria-label="${T("Retirer", "Remove")}">✕</button>` : ""}</div>`).join("")}</div>
        <div class="row">${names.length < max ? btn("addp", T("+ Joueur", "+ Player"), "alt small") : ""}${btn("okp", T("Valider", "Done"), "mint")}</div>
      </div>`);
      const read = () => names = names.map((_, i) => document.getElementById("pn" + i).value);
      on("addp", () => { read(); names.push(""); draw(); });
      onAll("[data-rm]", el => { read(); names.splice(+el.dataset.rm, 1); draw(); });
      on("okp", () => {
        read(); const list = names.map((n, i) => clean(n, 16) || `${T("Joueur", "Player")} ${i + 1}`);
        store.set("players", list);
        res(list.map((n, i) => ({ name: n, em: EMOJIS[i % 12], score: 0, i })));
      });
    };
    draw();
  });
}
const pname = p => `${p.em} ${esc(p.name)}`;
function pass(p, sub = "") {
  return new Promise(r => {
    beep(660, .06);
    screen(`<div class="card stack center">
      <div class="huge shake">📱</div>
      <p class="big-t">${T("Passe l'appareil à", "Hand the device to")}<br>${pname(p)}</p>
      ${sub ? `<p class="muted">${sub}</p>` : ""}
      <p class="muted">${T("Les autres, on regarde ailleurs.", "Everyone else, look away.")}</p>
      ${btn("me", T(`Je suis ${esc(p.name)}`, `I'm ${esc(p.name)}`), "big mint")}
    </div>`);
    on("me", () => r());
  });
}
function scoreHtml(ps, hl) {
  return `<div class="scores">${[...ps].sort((a, b) => b.score - a.score).map(p => `<span class="chip ${p === hl ? "on" : ""}"><span class="em">${p.em}</span>${esc(p.name)} <span class="sc">${p.score}</span></span>`).join("")}</div>`;
}
function podium(ps, unit = "") {
  const s = [...ps].sort((a, b) => b.score - a.score);
  return `<div class="list">${s.map((p, i) => `<div class="kv"><span>${["🥇", "🥈", "🥉"][i] || "🥔"} ${pname(p)}</span><b>${p.score} ${unit}</b></div>`).join("")}</div>`;
}
/* choix simple sur l'écran courant */
function choose(title, opts, extra = "") {
  return new Promise(r => {
    screen(`<div class="card stack"><p class="big-t">${title}</p>${extra}
      <div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join("")}</div></div>`);
    onAll(".opt", (el, i) => { beep(500 + i * 60, .06); r(i); });
  });
}
/* saisie de texte */
function ask(title, ph = "", sec = 0, extra = "") {
  return new Promise(r => {
    screen(`<div class="card stack">
      <div class="row" style="justify-content:space-between;flex-wrap:nowrap"><p class="big-t">${title}</p>${sec ? `<div class="timer" id="tm">${sec}</div>` : ""}</div>
      ${extra}<textarea id="tx" maxlength="160" placeholder="${esc(ph)}"></textarea>
      ${btn("ok", T("Valider", "Submit"), "mint")}</div>`);
    let done = false; const fin = () => { if (done) return; done = true; if (cd) cd.stop(); r(clean($("#tx").value, 160) || T("(silence gêné)", "(awkward silence)")); };
    const cd = sec ? countdown(sec, "tm", fin) : null;
    on("ok", fin); setTimeout(() => { const t = $("#tx"); if (t) t.focus(); }, 50);
  });
}
/* vote secret : chaque joueur vote à son tour, pas pour lui-même */
async function secretVote(ps, entries, title, ownerOf = () => null) {
  const votes = entries.map(() => 0);
  for (const p of ps) {
    await pass(p, T("C'est l'heure de voter.", "Time to vote."));
    const allowed = entries.map((e, i) => i).filter(i => ownerOf(i) !== p);
    if (!allowed.length) continue;
    const k = await choose(title, allowed.map(i => entries[i]));
    votes[allowed[k]]++;
  }
  return votes;
}
/* tour de mots : récupère une réponse par joueur */
async function collect(ps, titleFn, ph, sec = 45) {
  const out = [];
  for (const p of ps) { await pass(p); out.push({ p, text: await ask(titleFn(p), ph, sec) }); }
  return out;
}
/* révélation des réponses + vote + points */
async function answerRound(ps, answers, voteTitle, pts = 1) {
  const votes = await secretVote(ps, answers.map(a => esc(a.text)), voteTitle, i => answers[i].p);
  answers.forEach((a, i) => a.p.score += votes[i] * pts);
  const best = Math.max(...votes);
  return { votes, best, winners: answers.filter((a, i) => votes[i] === best && best > 0) };
}
function resultsList(answers, votes) {
  const ord = answers.map((a, i) => [a, votes[i]]).sort((x, y) => y[1] - x[1]);
  return `<div class="list">${ord.map(([a, v]) => `<div class="card" style="padding:12px;box-shadow:3px 3px 0 var(--ink)"><b>${pname(a.p)}</b> · ${"⭐".repeat(v) || "—"}<p>${esc(a.text)}</p></div>`).join("")}</div>`;
}
function wait(title, body = "", label) {
  return new Promise(r => {
    screen(`<div class="card stack center"><p class="big-t">${title}</p>${body}${btn("nx", label || T("Suite", "Next"), "big")}</div>`);
    on("nx", () => r());
  });
}

/* --- dessin --- */
function makePad(canvas, color = "#2a1a1f") {
  const ctx = canvas.getContext("2d"); const r = canvas.getBoundingClientRect();
  canvas.width = Math.max(300, r.width * 2); canvas.height = canvas.width * 0.75;
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = canvas.width / 90; ctx.strokeStyle = color;
  let down = false;
  const pos = e => { const b = canvas.getBoundingClientRect(); return [(e.clientX - b.left) * canvas.width / b.width, (e.clientY - b.top) * canvas.height / b.height]; };
  canvas.addEventListener("pointerdown", e => { down = true; canvas.setPointerCapture(e.pointerId); const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + .1, y); ctx.stroke(); });
  canvas.addEventListener("pointermove", e => { if (!down) return; const [x, y] = pos(e); ctx.lineTo(x, y); ctx.stroke(); });
  canvas.addEventListener("pointerup", () => down = false);
  return { ctx, url: () => canvas.toDataURL("image/png"), setColor: c => ctx.strokeStyle = c };
}
async function draw(title, sec = 60) {
  return new Promise(r => {
    screen(`<div class="card stack">
      <div class="row" style="justify-content:space-between;flex-wrap:nowrap"><p class="big-t">${title}</p><div class="timer" id="tm">${sec}</div></div>
      <canvas class="pad" id="pad"></canvas>
      <div class="row">${["#2a1a1f", "#ef4b3f", "#43b9f5", "#2ed3a0", "#ffd23f"].map(c => `<button class="btn small" data-c="${c}" style="background:${c};width:44px;height:40px" aria-label="${c}"></button>`).join("")}
      ${btn("ok", T("Terminé", "Done"), "mint")}</div></div>`);
    const pad = makePad($("#pad")); onAll("[data-c]", el => pad.setColor(el.dataset.c));
    let done = false; const fin = () => { if (done) return; done = true; cd.stop(); r(pad.url()); };
    const cd = countdown(sec, "tm", fin); on("ok", fin);
  });
}

/* --- registre --- */
const GAMES = [];
function G(def) { GAMES.push(def); }
function head(g) {
  return `<header class="bar">
    <div class="row">${btn("back", "← " + T("Menu", "Menu"), "small alt")}<div class="gtitle"><span class="ic">${g ? g.icon : ""}</span><h1>${g ? `${g.n}. ${esc(T(g.name))}` : ""}</h1></div></div>
    ${langHtml()}</header>`;
}
function langHtml() { return `<div class="lang" role="group" aria-label="Langue / Language"><button data-l="fr" aria-pressed="${S.lang === "fr"}">FR</button><button data-l="en" aria-pressed="${S.lang === "en"}">EN</button></div>`; }
function bindLang() {
  onAll("[data-l]", el => { if (S.lang === el.dataset.l) return; S.lang = el.dataset.l; store.set("lang", S.lang); document.documentElement.lang = S.lang; route(); });
}
function run(g) {
  cleanup(); S.cur = g;
  $("#app").innerHTML = head(g) + `<main id="stage"></main><p class="foot">${T("Prototype · un seul appareil qu'on se passe · changer de langue relance la partie", "Prototype · one device passed around · switching language restarts the game")}</p>`;
  on("back", () => { location.hash = ""; }); bindLang();
  Promise.resolve().then(() => g.start(g)).catch(e => { console.error(e); screen(`<div class="card">${T("Oups, le jeu a trébuché.", "Oops, the game tripped.")} ${esc(e.message)}</div>`); });
}
function hub() {
  cleanup(); S.cur = null;
  const list = GAMES.filter(g => S.filter === "all" || (S.filter === "mp" ? g.mp : !g.mp));
  $("#app").innerHTML = `
  <header class="bar"><span class="tag">${GAMES.length} ${T("prototypes jouables", "playable prototypes")}</span>${langHtml()}</header>
  <section class="intro">
    <h1 class="logo">${T("La Fabrique<small>d'Absurdités</small>", "The Absurdity<small>Factory</small>")}</h1>
    <div class="stack"><p>${T(`${GAMES.length} petits jeux idiots, sur téléphone ou ordi. Les jeux multijoueur se jouent sur un seul appareil qu'on se passe, sans compte ni installation.`, `${GAMES.length} silly little games for phone or computer. Multiplayer games run on one device you pass around: no account, nothing to install.`)}</p>
    <div class="row">${btn("rnd", "🎲 " + T("Un jeu au hasard", "Random game"), "big")}</div></div>
  </section>
  <div class="filters" role="group">${[["all", T("Tous", "All")], ["solo", T("Solo", "Solo")], ["mp", T("Multijoueur", "Multiplayer")]].map(([k, l]) => `<button class="btn small alt" data-f="${k}" aria-pressed="${S.filter === k}">${l}</button>`).join("")}</div>
  <main class="grid">${list.map(g => `<a class="tile" href="#jeu-${g.n}">
    <span class="num">${g.n}</span><span class="ic">${g.icon}</span><b>${esc(T(g.name))}</b><span class="p">${esc(T(g.pitch))}</span>
    <span class="tags">${g.mp ? `<span class="tag">👥 ${g.players || "2-8"}</span>` : `<span class="tag solo">${T("Solo", "Solo")}</span>`}${g.tag ? `<span class="tag" style="background:var(--plum);color:#fff">${T(g.tag)}</span>` : ""}</span></a>`).join("")}</main>
  <p class="foot">${T(`Idées 1 à ${GAMES.length} · prototypes, pas des jeux finis`, `Ideas 1 to ${GAMES.length} · prototypes, not finished games`)}</p>`;
  bindLang();
  on("rnd", () => { location.hash = "jeu-" + pick(GAMES).n; });
  onAll("[data-f]", el => { S.filter = el.dataset.f; hub(); });
}
function route() {
  document.documentElement.lang = S.lang;
  const m = /^#jeu-(\d+)$/.exec(location.hash); const g = m && GAMES.find(x => x.n === +m[1]);
  g ? run(g) : hub();
}
function boot() { GAMES.sort((a, b) => a.n - b.n); window.addEventListener("hashchange", route); route(); }
