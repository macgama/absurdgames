"use strict";
/* ============ Progression : niveaux, records, étoiles, défi du jour, défis entre potes, ligue de soirée ============ */

/* --- hasard reproductible : chaque partie a une graine, partagée dans les liens de défi --- */
const NATIVE_RANDOM = Math.random;
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function seedRandom(seed) { Math.random = mulberry(seed); }
function unseedRandom() { Math.random = NATIVE_RANDOM; }
const newSeed = () => 1 + Math.floor(NATIVE_RANDOM() * 899999);

/* arrête les minuteries en cours sans quitter le jeu */
function cleanupTimers() { S.timers.forEach(f => f()); S.timers = []; }

/* --- état de la partie en cours --- */
S.level = 1; S.len = 1; S.seed = 0; S.ch = null; S.daily = false; S.res = null;
const starsOf = g => typeof g.stars === "function" ? g.stars() : g.stars;
const LVMAX = g => g.mp ? 0 : (g.lv || 5);
/* valeur selon le niveau (1 à 5) : L(facile, …, infernal) */
const L = (...v) => v[Math.min(v.length, S.level) - 1];
const lvl = () => S.level;
/* valeur selon la durée choisie en multijoueur : LEN(courte, normale, longue) */
const LEN = (...v) => v[Math.min(v.length - 1, S.len)];
const LV_NAMES = [["Tranquille", "Chill"], ["Normal", "Normal"], ["Costaud", "Tough"], ["Absurde", "Absurd"], ["Infernal", "Infernal"]];
const LEN_NAMES = [["Rapide", "Quick"], ["Normale", "Normal"], ["Marathon", "Marathon"]];

/* --- sauvegarde par jeu : {max: niveau débloqué, lv: {niveau: {best, stars}}, plays} --- */
const prog = n => store.get("p" + n, { max: 1, lv: {}, plays: 0 });
const saveProg = (n, p) => store.set("p" + n, p);
const gameStars = g => { const p = prog(g.n); return g.mp ? mpStars(p.plays) : Object.values(p.lv).reduce((s, x) => s + (x.stars || 0), 0); };
const gameStarsMax = g => g.mp ? 3 : LVMAX(g) * 3;
const mpStars = plays => plays >= 6 ? 3 : plays >= 3 ? 2 : plays >= 1 ? 1 : 0;
const totalStars = () => GAMES.reduce((s, g) => s + gameStars(g), 0);
const RANKS = [[0, "Stagiaire du N'importe Quoi", "Intern of Nonsense"], [8, "Apprenti·e Absurde", "Absurd Apprentice"], [25, "Technicien·ne du Chaos", "Chaos Technician"],
  [60, "Ingénieur·e en Bêtise", "Silliness Engineer"], [120, "Directeur·rice de l'Absurde", "Director of Absurdity"], [200, "Ministre du N'importe Quoi", "Minister of Nonsense"],
  [320, "Grand·e Maître de la Fabrique", "Grand Master of the Factory"]];
function rankOf(st) { let i = 0; RANKS.forEach((r, k) => { if (st >= r[0]) i = k; }); const next = RANKS[i + 1]; return { i, name: T(RANKS[i][1], RANKS[i][2]), next: next ? next[0] : null, from: RANKS[i][0], nextName: next ? T(next[1], next[2]) : "" }; }
const starsHtml = (n, max = 3) => `<span class="stars" aria-label="${n}/${max}">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? "on" : ""}">★</i>`).join("")}</span>`;

/* --- dates, défi du jour, série --- */
const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const yesterday = () => { const d = new Date(Date.now() - 864e5); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const SOLO = () => GAMES.filter(g => !g.mp && !g.noDaily);
function dailyGame() { const k = today(); const s = SOLO(); return s[(k * 7919 + 13) % s.length]; }
const DAILY_LV = 3;
function streak() { const s = store.get("streak", { last: 0, n: 0 }); return s.last === today() || s.last === yesterday() ? s : { last: 0, n: 0 }; }
function markDaily(score) {
  const d = store.get("daily", {}); const k = today();
  const prev = d.date === k ? d.best : null; const g = dailyGame();
  const better = prev == null || (g.low ? score < prev : score > prev);
  store.set("daily", { date: k, best: better ? score : prev, n: g.n, tries: (d.date === k ? d.tries || 0 : 0) + 1 });
  const s = store.get("streak", { last: 0, n: 0 });
  if (s.last !== k) store.set("streak", { last: k, n: s.last === yesterday() ? s.n + 1 : 1 });
  return { prev, better };
}

/* --- pseudo (pour les défis) --- */
const nick = () => store.get("nick", "");
const asciiName = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]/g, "").slice(0, 14);

/* --- liens de défi : #jeu-12-l3-s48213-b37-nGael --- */
function parseHash(h) {
  const m = /^#jeu-(\d+)(?:-l(\d))?(?:-s(\d+))?(?:-b(m?\d+))?(?:-n([A-Za-z0-9]{1,14}))?$/.exec(h);
  if (!m) return null;
  const b = m[4] == null ? null : (m[4][0] === "m" ? -(+m[4].slice(1)) : +m[4]);
  return { n: +m[1], l: m[2] ? +m[2] : null, s: m[3] ? +m[3] : null, b, name: m[5] || "" };
}
function challengeUrl(g, score) {
  const sc = score == null ? "" : "-b" + (score < 0 ? "m" + (-score) : Math.round(score));
  const nm = asciiName(nick()); return SITE_URL() + `#jeu-${g.n}-l${S.level}-s${S.seed}${sc}${nm ? "-n" + nm : ""}`;
}

/* --- ligue de soirée : points cumulés entre jeux multijoueur --- */
const league = () => store.get("league", { since: Date.now(), games: 0, p: {} });
function addLeague(ps) {
  const lg = league(); const ord = [...ps].sort((a, b) => b.score - a.score);
  const pts = [5, 3, 2, 1];
  ord.forEach((p, i) => {
    const tie = i > 0 && p.score === ord[i - 1].score; const rk = tie ? ord.findIndex(q => q.score === p.score) : i;
    const e = lg.p[p.name] || { pts: 0, wins: 0, em: p.em, games: 0 };
    e.pts += pts[rk] ?? 0; if (rk === 0) e.wins++; e.games++; e.em = p.em; lg.p[p.name] = e;
  });
  lg.games++; store.set("league", lg); return lg;
}
function leagueHtml(lg, small) {
  const rows = Object.entries(lg.p).sort((a, b) => b[1].pts - a[1].pts);
  if (!rows.length) return "";
  return `<div class="league ${small ? "small" : ""}"><div class="league-h"><span>🏆 ${T("Ligue de la soirée", "Party league")}</span><span class="muted">${lg.games} ${T(lg.games > 1 ? "parties" : "partie", lg.games > 1 ? "games" : "game")}</span></div>
    ${rows.slice(0, small ? 4 : 12).map(([n, e], i) => `<div class="kv"><span>${["🥇", "🥈", "🥉"][i] || "▫️"} ${e.em} ${esc(n)}</span><b>${e.pts} pts${e.wins ? ` · ${e.wins}👑` : ""}</b></div>`).join("")}</div>`;
}

/* --- enregistre un résultat ; renvoie ce qu'il faut afficher --- */
function record(g, o) {
  const p = prog(g.n); p.plays = (p.plays || 0) + 1;
  const out = { plays: p.plays };
  if (g.mp) {
    const before = mpStars(p.plays - 1); out.stars = mpStars(p.plays); out.newStars = out.stars > before;
    if (o.ps && o.ps.length) out.league = addLeague(o.ps);
    saveProg(g.n, p); return out;
  }
  if (o.score == null) { saveProg(g.n, p); return out; }
  const lvK = S.level, cur = p.lv[lvK] || { best: null, stars: 0 }, sc = o.score, low = !!(o.low ?? g.low);
  const th = o.stars || [1, 2, 3];
  const st = th.reduce((s, t) => s + ((low ? sc <= t : sc >= t) ? 1 : 0), 0);
  out.stars = st; out.prevBest = cur.best; out.prevStars = cur.stars || 0;
  out.record = cur.best == null || (low ? sc < cur.best : sc > cur.best);
  if (out.record) cur.best = sc;
  if (st > (cur.stars || 0)) cur.stars = st;
  out.best = cur.best; p.lv[lvK] = cur;
  if (st >= 1 && lvK < LVMAX(g) && (p.max || 1) <= lvK) { p.max = lvK + 1; out.unlocked = lvK + 1; }
  out.maxLv = p.max || 1;
  if (S.daily) out.daily = markDaily(sc);
  if (S.ch && S.ch.b != null && S.ch.n === g.n) out.beat = low ? sc < S.ch.b : sc > S.ch.b, out.tie = sc === S.ch.b;
  saveProg(g.n, p); return out;
}
