"use strict";
/* ============ La Fabrique d'Absurdités : habillage « pro » ============
   Chargé après core.js et avant les jeux. Remplace l'accueil, l'intro, la fin,
   ajoute les émojis 3D, les jaquettes, le partage et les confettis. */

const ARTIFACT_URL = "https://claude.ai/artifact/2CrXFDs5NLRdqeaAEiJFWb";
const IN_ARTIFACT = !!(window.claude) || /claudeusercontent|claude\.ai|claude\.site/.test(location.hostname) || location.protocol === "file:";
/* en anglais, les liens partagés passent par en/ : aperçu de lien en anglais, puis retour sur le site en anglais */
const SITE_URL = () => IN_ARTIFACT ? ARTIFACT_URL : location.origin + location.pathname.replace(/(index\.html)?$/, "") + (S.lang === "en" ? "en/" : "");

/* --- jaquettes : couleur + deux émojis d'accompagnement par jeu --- */
const META = { 1: ["#8fd16a", "🧾", "📮"], 2: ["#ff6b8b", "🐐", "🐹"], 3: ["#ffb347", "🧊", "💡"], 4: ["#a98bff", "❓", "🎙️"], 5: ["#ffd23f", "🪨", "✂️"], 6: ["#7cc8ff", "🧦", "🌈"], 7: ["#d9b38c", "🚪", "😤"], 8: ["#6fd3c1", "🎹", "🧍"], 9: ["#9ad85c", "🍆", "💘"], 10: ["#7d8cf0", "🛏️", "💤"],
  11: ["#ff8a5c", "🍓", "🕊️"], 12: ["#ff6a6a", "🏟️", "🍪"], 13: ["#a9b6c8", "🍟", "🏠"], 14: ["#ffd166", "🛒", "🧓"], 15: ["#c9bfae", "📉", "🍽️"], 16: ["#64c4ff", "🍝", "❄️"], 17: ["#5cc0ef", "🩲", "🌀"], 18: ["#eab36d", "👁️", "⏱️"], 19: ["#cfc3b2", "📄", "🧑‍💼"], 20: ["#b48cf0", "👵", "🐧"],
  21: ["#55d6a0", "🤔", "🚧"], 22: ["#a597ff", "🛏️", "🐈"], 23: ["#ff6b6b", "🪧", "🐐"], 24: ["#d58cff", "👋", "🎻"], 25: ["#4ec3e0", "📶", "🐟"], 26: ["#ffc94d", "🍌", "🚩"], 27: ["#d29a68", "🔨", "😈"], 28: ["#ff9ad5", "🖼️", "🦛"], 29: ["#ff8a4d", "💥", "🔥"], 30: ["#ffd23f", "☂️", "🧀"],
  31: ["#8fb2ff", "📜", "🧦"], 32: ["#ff6f88", "🗣️", "🔊"], 33: ["#f5a8c8", "☕", "🧶"], 34: ["#7ed6c0", "⚙️", "🦖"], 35: ["#c4d96b", "🪙", "🧦"], 36: ["#ffa66b", "🎤", "🧛"], 37: ["#a8e0ff", "🥄", "🕵️"], 38: ["#bba3ff", "🤪", "✍️"], 39: ["#ff8fb8", "⏰", "💍"], 40: ["#ffb3c7", "🍷", "🥂"],
  41: ["#463a78", "👻", "🌙"], 42: ["#ffcf5c", "🦆", "📯"], 43: ["#9ec5ff", "🤐", "👑"], 44: ["#7de3a6", "🔍", "🗝️"], 45: ["#8fd3ff", "🌧️", "☀️"], 46: ["#d4a5ff", "🎧", "🕵️"], 47: ["#f4c27a", "⚖️", "🌀"], 48: ["#5fd68b", "🛋️", "📰"], 49: ["#ff9f6b", "🍳", "🙈"], 50: ["#ff7b7b", "⚡", "🗳️"],
  51: ["#8ab4ff", "⁉️", "🎙️"], 52: ["#ffb86b", "🎭", "⏱️"], 53: ["#5ecfd1", "🏝️", "🧊"],
  54: ["#ff9f6b", "👵", "🥄"], 55: ["#ffd23f", "🏆", "🐭"], 56: ["#ffb3c7", "🥒", "🏺"], 57: ["#8fd3ff", "👨‍🍳", "🐦"], 58: ["#a98bff", "✅", "❌"], 59: ["#ff8a5c", "🦆", "🌈"], 60: ["#7de3a6", "🔮", "🥇"],
  61: ["#9aa5b1", "🚚", "🥬"], 62: ["#6fd3c1", "🎵", "🪷"], 63: ["#ffb347", "🔥", "🧈"], 64: ["#c9bfae", "🧦", "🔑"], 65: ["#463a78", "🐐", "🌙"], 66: ["#cfc3b2", "📄", "🖋️"], 67: ["#8fd3ff", "🍷", "🧊"], 68: ["#7cc8ff", "⛈️", "🐟"], 69: ["#ffd23f", "🔎", "🐤"], 70: ["#ff8a5c", "⬅️", "➡️"],
  71: ["#a98bff", "🥁", "🤘"], 72: ["#f4c27a", "🧺", "🌬️"], 73: ["#5a2d6b", "🥐", "👻"], 74: ["#ffb3c7", "🕯️", "💨"], 75: ["#ff9f6b", "🍝", "🤔"], 76: ["#d9b38c", "🍎", "🪨"], 77: ["#ffe27a", "🧆", "🧱"], 78: ["#9ad85c", "🚗", "🤔"], 79: ["#463a78", "💡", "👻"], 80: ["#d58cff", "🎩", "🧔"],
  81: ["#ff6b8b", "🕶️", "🥦"], 82: ["#ff6a6a", "🔪", "🍄"], 83: ["#1d2a55", "🅿️", "👽"], 84: ["#ffcf5c", "🤡", "🤹"], 85: ["#d9b38c", "🍟", "🌍"], 86: ["#55d6a0", "🚗", "🏁"], 87: ["#eab36d", "🥓", "🌵"], 88: ["#ffd166", "🧆", "💪"], 89: ["#c9a26b", "🏺", "🪙"], 90: ["#7cc8ff", "🫘", "🍬"],
  91: ["#5fd68b", "🍆", "📈"], 92: ["#ffd23f", "🦆", "🧊"], 93: ["#cfc3b2", "✍️", "🌀"], 94: ["#ff8fb8", "🚫", "🗣️"], 95: ["#a597ff", "🦄", "❓"], 96: ["#7ed6c0", "🎲", "🐇"], 97: ["#8fb2ff", "🏅", "🐦"], 98: ["#d29a68", "🧸", "🕰️"], 99: ["#ff7b7b", "🧁", "🥵"], 100: ["#ffd23f", "🎉", "👑"] };
const meta = g => { const m = META[g.n] || ["#ffd23f", "✨", "🎲"]; return { c: m[0], a: m[1], b: m[2] }; };
const isDark = hex => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114) < 120; };
const dur = g => g.mp ? T("10-15 min", "10-15 min") : T("2-4 min", "2-4 min");

/* --- émojis 3D : remplace automatiquement les émojis du texte par des images --- */
const EMO_RE = /(?:\p{Regional_Indicator}{2}|[#*0-9]️?⃣|\p{Extended_Pictographic}️?\p{Emoji_Modifier}?(?:‍\p{Extended_Pictographic}️?\p{Emoji_Modifier}?)*)/gu;
const emoKey = e => [...e].map(c => c.codePointAt(0).toString(16)).filter(c => c !== "fe0f").join("-");
const emoSrc = e => { if (typeof EMO_HAVE === "undefined") return null; const k = emoKey(e); return EMO_HAVE.has(k) ? `img/e/${k}.webp` : null; };
const emoImg = (e, cls = "e3d") => { const s = emoSrc(e); return s ? `<img class="${cls}" src="${s}" alt="${e}" draggable="false">` : e; };
const SKIP = new Set(["TEXTAREA", "INPUT", "SCRIPT", "STYLE", "OPTION", "TITLE", "CANVAS"]);
function emojify(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.parentNode && !SKIP.has(n.parentNode.nodeName) && !n.parentNode.closest("[data-noemo]") && /\p{Extended_Pictographic}/u.test(n.nodeValue)) ? 1 : 2 });
  const list = []; while (w.nextNode()) list.push(w.currentNode);
  for (const n of list) {
    const s = n.nodeValue; EMO_RE.lastIndex = 0; let m, last = 0, frag = null;
    while ((m = EMO_RE.exec(s))) {
      const src = emoSrc(m[0]); if (!src) continue;
      frag = frag || document.createDocumentFragment();
      if (m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
      const im = document.createElement("img"); im.className = "e3d"; im.src = src; im.alt = m[0]; im.draggable = false; frag.appendChild(im);
      last = m.index + m[0].length;
    }
    if (frag) { if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last))); n.parentNode.replaceChild(frag, n); }
  }
}
let emoQueued = false;
new MutationObserver(() => { if (emoQueued) return; emoQueued = true; queueMicrotask(() => { emoQueued = false; emojify(document.body); }); })
  .observe(document.documentElement, { childList: true, subtree: true, characterData: true });

/* dans les canvas, fillText d'un émoji seul dessine l'image 3D */
const EMO_CACHE = {};
const emoImage = e => { const s = emoSrc(e); if (!s) return null; let im = EMO_CACHE[s]; if (!im) { im = EMO_CACHE[s] = new Image(); im.src = s; } return im.complete && im.naturalWidth ? im : null; };
(() => {
  const P = CanvasRenderingContext2D.prototype, orig = P.fillText;
  P.fillText = function (txt, x, y, mw) {
    const t = String(txt); EMO_RE.lastIndex = 0; const m = EMO_RE.exec(t);
    if (m && m[0] === t) {
      const im = emoImage(t);
      if (im) {
        const px = parseFloat((/(\d+(?:\.\d+)?)px/.exec(this.font) || [0, 40])[1]) * 1.15;
        const dx = this.textAlign === "center" ? -px / 2 : (this.textAlign === "right" || this.textAlign === "end") ? -px : 0;
        const dy = this.textBaseline === "middle" ? -px / 2 : this.textBaseline === "top" ? 0 : this.textBaseline === "bottom" ? -px : -px * .85;
        this.drawImage(im, x + dx, y + dy, px, px); return;
      }
    }
    return orig.call(this, txt, x, y, mw);
  };
})();

/* --- confettis --- */
function confetti(colors) {
  const cv = document.createElement("canvas"); cv.className = "confetti"; document.body.appendChild(cv);
  const W = cv.width = innerWidth, H = cv.height = innerHeight, ctx = cv.getContext("2d");
  const cs = colors || ["#ffd23f", "#2ed3a0", "#43b9f5", "#ff8fb8", "#7b3fa0", "#fff8ec"];
  const ps = Array.from({ length: 140 }, () => ({ x: W / 2 + (Math.random() - .5) * W * .3, y: H * .35, vx: (Math.random() - .5) * 900, vy: -Math.random() * 900 - 200, r: Math.random() * 6, vr: (Math.random() - .5) * 12, w: 6 + Math.random() * 8, c: pick(cs) }));
  let t = 0, last = performance.now();
  const f = now => { const dt = Math.min(.04, (now - last) / 1000); last = now; t += dt; ctx.clearRect(0, 0, W, H);
    ps.forEach(p => { p.vy += 1400 * dt; p.vx *= .99; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2); ctx.restore(); });
    if (t < 3) requestAnimationFrame(f); else cv.remove(); };
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) requestAnimationFrame(f); else cv.remove();
}

/* --- partage --- */
const plain = h => { const d = document.createElement("div"); d.innerHTML = String(h); d.querySelectorAll("img.e3d").forEach(i => i.replaceWith(i.alt)); return d.textContent.replace(/\s+/g, " ").trim(); };
const gameUrl = g => SITE_URL() + (g ? "#jeu-" + g.n : "");
async function shareIt({ text, url, blob }) {
  const full = `${text}\n${url}`;
  try {
    if (blob && navigator.canShare) { const file = new File([blob], "fabrique-absurdites.png", { type: "image/png" }); if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: full }); return "shared"; } }
    if (navigator.share) { await navigator.share({ text, url }); return "shared"; }
  } catch (e) { if (e && e.name === "AbortError") return "cancel"; }
  try { await navigator.clipboard.writeText(full); toast(T("Lien copié ! Colle-le à tes potes.", "Link copied! Paste it to your friends.")); return "copied"; } catch (e) {}
  return "manual";
}
function shareSheet(text, url, imgUrl) {
  const enc = encodeURIComponent(`${text}\n${url}`);
  return `<div class="share-sheet">
    ${imgUrl ? `<img class="share-card" src="${imgUrl}" alt="${esc(T("Carte de résultat", "Result card"))}">` : ""}
    <div class="row center">
      ${btn("shr", "📤 " + T("Envoyer à mes potes", "Send to my friends"), "big mint")}
    </div>
    <div class="row center share-links">
      <a class="btn small alt" href="https://wa.me/?text=${enc}" target="_blank" rel="noopener">WhatsApp</a>
      <a class="btn small alt" href="https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}" target="_blank" rel="noopener">Telegram</a>
      <button class="btn small alt" id="cpy">${T("Copier le lien", "Copy link")}</button>
    </div>
    <p class="muted share-hint" id="shh">${imgUrl ? T("Astuce : appui long sur la carte pour l'enregistrer.", "Tip: long-press the card to save it.") : ""}</p>
    <input id="shtx" class="share-tx" readonly value="${esc(`${text} ${url}`)}" hidden>
  </div>`;
}
function bindShare(text, url, getBlob) {
  on("shr", async () => { const r = await shareIt({ text, url, blob: getBlob ? await getBlob() : null }); if (r === "manual") { const i = $("#shtx"); i.hidden = false; i.select(); } });
  on("cpy", async () => { try { await navigator.clipboard.writeText(`${text} ${url}`); toast(T("Lien copié !", "Link copied!")); } catch (e) { const i = $("#shtx"); i.hidden = false; i.select(); } });
}

/* --- carte de résultat (image 1080×1350) --- */
function wrapLines(ctx, txt, maxW) { const out = []; let line = ""; for (const w of txt.split(" ")) { const t = line ? line + " " + w : w; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; }
async function resultCard(g, title, msg, emoji, lines) {
  const m = meta(g), dark = isDark(m.c);
  try { await document.fonts.load('80px "Bagel Fat One"'); await document.fonts.load('700 40px "Nunito"'); } catch (e) {}
  const ims = [emoji, g.icon, m.a, m.b].map(e => { const s = emoSrc(e); if (!s) return Promise.resolve(null); return new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = s; }); });
  const [iE, iG, iA, iB] = await Promise.all(ims);
  const W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d");
  const ink = "#2a1a1f", paper = "#fff8ec";
  c.fillStyle = m.c; c.fillRect(0, 0, W, H);
  c.fillStyle = dark ? "rgba(255,255,255,.08)" : "rgba(42,26,31,.07)"; for (let y = 20; y < H; y += 44) for (let x = 20; x < W; x += 44) { c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }
  const big = (im, x, y, s, r) => { if (!im) return; c.save(); c.translate(x, y); c.rotate(r); c.drawImage(im, -s / 2, -s / 2, s, s); c.restore(); };
  big(iA, 150, 220, 200, -.25); big(iB, 930, 240, 190, .3); big(iE || iG, W / 2, 330, 380, -.05);
  // carte papier
  const cx = 70, cy = lines ? 530 : 560, cw = W - 140, ch = lines ? 610 : 540;
  c.fillStyle = ink; c.beginPath(); c.roundRect(cx + 14, cy + 14, cw, ch, 44); c.fill();
  c.fillStyle = paper; c.beginPath(); c.roundRect(cx, cy, cw, ch, 44); c.fill(); c.lineWidth = 8; c.strokeStyle = ink; c.stroke();
  c.fillStyle = ink; c.textAlign = "center"; c.textBaseline = "top";
  c.font = '800 34px "Nunito", sans-serif'; c.fillStyle = "#6d5a5e"; c.fillText((`${T("Jeu", "Game")} n°${g.n} · ${T(g.name)}`).toUpperCase().slice(0, 52), W / 2, cy + 46);
  c.fillStyle = ink; let fs = 92; c.font = `${fs}px "Bagel Fat One", sans-serif`; let tl = wrapLines(c, plain(title), cw - 100);
  const maxL = lines ? 2 : 3; if (lines) { fs = 76; c.font = `${fs}px "Bagel Fat One", sans-serif`; tl = wrapLines(c, plain(title), cw - 100); }
  while (tl.length > maxL && fs > 52) { fs -= 8; c.font = `${fs}px "Bagel Fat One", sans-serif`; tl = wrapLines(c, plain(title), cw - 100); }
  let y = cy + 110; tl.slice(0, maxL).forEach(l => { c.fillText(l, W / 2, y); y += fs * 1.08; });
  if (lines) {
    y += 14; c.font = '120px "Bagel Fat One", sans-serif'; c.fillStyle = m.c === "#ffd23f" ? ink : m.c; c.lineWidth = 10; c.strokeStyle = ink; c.lineJoin = "round";
    c.strokeText(lines.score, W / 2, y); c.fillText(lines.score, W / 2, y); y += 132;
    c.font = '64px "Nunito", sans-serif'; c.fillStyle = "#ffb400"; c.fillText("★".repeat(lines.stars) + "☆".repeat(3 - lines.stars), W / 2, y);
    c.font = '800 34px "Nunito", sans-serif'; c.fillStyle = "#6d5a5e"; c.fillText(`${T("NIVEAU", "LEVEL")} ${lines.lv} · ${T(LV_NAMES[lines.lv - 1]).toUpperCase()}`, W / 2, y + 78);
  } else {
    c.font = '700 44px "Nunito", sans-serif'; c.fillStyle = "#3b2a2f"; const ml = wrapLines(c, plain(msg).slice(0, 170), cw - 120);
    y += 24; ml.slice(0, 4).forEach(l => { c.fillText(l, W / 2, y); y += 54; });
  }
  // bandeau bas
  c.fillStyle = ink; c.beginPath(); c.roundRect(150, H - 150, W - 300, 96, 48); c.fill();
  c.fillStyle = "#ffd23f"; c.font = '46px "Bagel Fat One", sans-serif'; c.textBaseline = "middle"; c.fillText(lines ? T("Bats-moi si tu peux !", "Beat me if you can!") : T("À toi de jouer !", "Your turn!"), W / 2, H - 102);
  c.fillStyle = dark ? "#fff" : ink; c.font = '800 34px "Nunito", sans-serif'; c.fillText(T("La Fabrique d'Absurdités", "The Absurdity Factory"), W / 2, H - 184);
  return cv;
}

/* --- écrans communs (remplacent ceux du moteur) --- */
function heroCover(g, size = "lg") {
  const m = meta(g);
  return `<div class="cover cover-${size}" style="--gc:${m.c}" data-dark="${isDark(m.c)}">
    <span class="cv-a">${m.a}</span><span class="cv-main">${g.icon}</span><span class="cv-b">${m.b}</span></div>`;
}
function chips(g) {
  return `<div class="row center chips"><span class="chip2">${g.mp ? "👥 " + (g.players || "2-8") + " " + T("joueurs", "players") : "🙋 " + T("Solo", "Solo")}</span><span class="chip2">⏱️ ${dur(g)}</span>${g.tag ? `<span class="chip2">📺 ${T(g.tag)}</span>` : ""}${g.mp ? `<span class="chip2">📱 ${T("1 appareil", "1 device")}</span>` : ""}</div>`;
}
/* sélecteur de niveau (solo) ou de durée (multi) */
function levelPicker(g) {
  if (S.ch || S.daily) return "";
  if (g.mp) {
    if (g.noLen) return "";
    return `<div class="lvpick" role="group" aria-label="${T("Durée", "Length")}"><span class="label">${T("Durée de la partie", "Game length")}</span><div class="row center">${LEN_NAMES.map((nm, i) => `<button class="lvb" data-len="${i}" aria-pressed="${S.len === i}"><b>${["🐇", "🚶", "🐢"][i]}</b><small>${T(nm)}</small></button>`).join("")}</div></div>`;
  }
  const p = prog(g.n), max = LVMAX(g);
  return `<div class="lvpick" role="group" aria-label="${T("Niveau", "Level")}"><span class="label">${T("Niveau", "Level")}</span><div class="row center">${Array.from({ length: max }, (_, k) => { const i = k + 1, lock = i > (p.max || 1), st = (p.lv[i] || {}).stars || 0;
    return `<button class="lvb ${lock ? "lock" : ""}" data-lv="${i}" aria-pressed="${S.level === i}" title="${T(LV_NAMES[k])}"><b>${lock ? "🔒" : i}</b><small>${lock ? T(LV_NAMES[k]) : starsHtml(st)}</small></button>`; }).join("")}</div>
    <p class="muted lvinfo" id="lvinfo"></p></div>`;
}
function lvInfo(g) {
  const el = $("#lvinfo"); if (!el) return; const c = (prog(g.n).lv[S.level]) || {};
  const u = g.unit ? " " + T(g.unit) : ""; const th = starsOf(g);
  el.innerHTML = `<b>${T(LV_NAMES[S.level - 1])}</b> · ${c.best != null ? `🏅 ${T("Ton record", "Your best")} : <b>${c.best}${u}</b>` : T("Pas encore de record", "No record yet")}${th ? `<br>⭐ ${th.map(x => x + u).join(" · ")}${g.low ? " " + T("(moins = mieux)", "(lower is better)") : ""}` : ""}`;
}
intro = function (g, extra = "", label) {
  const m = meta(g), p = prog(g.n);
  if (S.ch) S.level = clamp(S.ch.l || 1, 1, Math.max(1, LVMAX(g)));
  else if (S.daily) S.level = DAILY_LV;
  else if (!g.mp && (S.level > (p.max || 1) || S.lvFor !== g.n)) S.level = p.max || 1;
  if (g.mp) S.level = 1;
  S.lvFor = g.n;
  const u = g.unit ? " " + T(g.unit) : "";
  const chB = S.ch ? `<div class="chal"><span>🥊 ${S.ch.name ? `<b>${esc(S.ch.name)}</b> ${T("te défie", "dares you")}` : T("Un pote te défie", "A friend dares you")}${S.ch.b != null ? ` : ${T("bats", "beat")} <b>${S.ch.b}${u}</b> !` : " !"}</span><small>${T(`Niveau ${S.level}, même tirage au sort. Aucune excuse.`, `Level ${S.level}, same random draw. No excuses.`)}</small></div>` : "";
  const dB = S.daily ? `<div class="chal daily"><span>📅 ${T("Défi du jour", "Daily challenge")} · ${T("niveau", "level")} ${DAILY_LV}</span><small>${T("Le même tirage pour tout le monde aujourd'hui. Essais illimités, seul ton meilleur compte.", "Same draw for everyone today. Unlimited tries, only your best counts.")}</small></div>` : "";
  screen(`<div class="card intro-card" style="--gc:${m.c}">
    ${heroCover(g)}
    <div class="stack center intro-body">
      <p class="eyebrow">${T("Jeu", "Game")} n°${g.n}${p.plays ? ` · ${T("joué", "played")} ${p.plays}×` : ""}</p>
      <h2 class="intro-title">${esc(T(g.name))}</h2>
      ${chB}${dB}
      <p class="intro-pitch">${esc(T(g.pitch))}</p>
      ${chips(g)}
      <div class="howto"><span class="label">${T("Comment jouer", "How to play")}</span><p>${T(g.how)}</p></div>
      ${levelPicker(g)}
      ${extra}
      ${btn("go", "▶ " + (label || (S.ch ? T("Relever le défi", "Take the challenge") : T("Jouer", "Play"))), "big go-btn")}
      <button class="linkbtn" id="dare">📤 ${T("Envoyer ce jeu à un pote", "Send this game to a friend")}</button>
    </div></div>`);
  lvInfo(g);
  onAll("[data-lv]", el => { const i = +el.dataset.lv; if (i > (prog(g.n).max || 1)) { fail(); toast(T(`Gagne au moins 1 ⭐ au niveau ${i - 1} pour débloquer.`, `Earn at least 1 ⭐ on level ${i - 1} to unlock.`)); return; } S.level = i; beep(500 + i * 80, .06); $$("[data-lv]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.lv === i)); lvInfo(g); });
  onAll("[data-len]", el => { S.len = +el.dataset.len; store.set("len", S.len); beep(500, .06); $$("[data-len]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.len === S.len)); });
  on("dare", () => shareIt({ text: T(`${g.icon} ${T(g.name)} : ${T(g.pitch)} Tu tiens combien de temps ?`, `${g.icon} ${T(g.name)}: ${T(g.pitch)} How long can you last?`), url: gameUrl(g) }));
  return new Promise(r => on("go", () => { boing(); seedRandom(S.seed); r(); }));
};
S.len = store.get("len", 1);

/* écran de fin : end(titre, message, émoji, {score, unit, low, stars:[1★,2★,3★], ps}) */
end = function (title, msg = "", emoji = "🏁", o = {}) {
  const g = S.cur; if (!g) return;
  if (S.ended === S.runId) return; S.ended = S.runId;
  const unitRaw = o.unit || g.unit; const unit = unitRaw ? T(unitRaw) : "";
  const th = o.stars || starsOf(g);
  const res = S.res = record(g, { ...o, stars: th });
  yay(); confetti([meta(g).c, "#ffd23f", "#2ed3a0", "#43b9f5", "#ff8fb8", "#fff8ec"]);
  const hasScore = !g.mp && o.score != null;
  const U = unit ? " " + esc(unit) : "";
  let scoreBlock = "";
  if (hasScore) {
    scoreBlock = `<div class="scorebox">
      ${res.record && res.prevBest != null ? `<span class="ribbon">🎉 ${T("NOUVEAU RECORD !", "NEW RECORD!")}</span>` : ""}
      <div class="sb-main"><span class="sb-n">${o.score}</span><span class="sb-u">${esc(unit)}</span></div>
      <div class="sb-stars pop">${starsHtml(res.stars)}</div>
      <div class="sb-meta">${T("Niveau", "Level")} ${S.level} · ${T(LV_NAMES[S.level - 1])} · 🏅 ${T("Record", "Best")} ${res.best}${U}</div>
      ${th && res.stars < 3 ? `<div class="sb-next">${T("Prochaine étoile", "Next star")} : ${th[res.stars]}${U}${(o.low ?? g.low) ? " " + T("ou moins", "or less") : ""}</div>` : ""}
      ${res.unlocked ? `<div class="unlock">🔓 ${T(`Niveau ${res.unlocked} débloqué : ${T(LV_NAMES[res.unlocked - 1])} !`, `Level ${res.unlocked} unlocked: ${T(LV_NAMES[res.unlocked - 1])}!`)}</div>` : ""}
      ${res.beat != null ? `<div class="chal ${res.beat ? "won" : "lost"}"><span>${res.beat ? `🥊 ${T(`Tu as battu ${esc(S.ch.name || "ton pote")} (${S.ch.b}) !`, `You beat ${esc(S.ch.name || "your friend")} (${S.ch.b})!`)}` : res.tie ? `🤝 ${T("Égalité parfaite. Suspect.", "Perfect tie. Suspicious.")}` : `😤 ${T(`${esc(S.ch.name || "Ton pote")} garde la couronne (${S.ch.b}).`, `${esc(S.ch.name || "Your friend")} keeps the crown (${S.ch.b}).`)}`}</span></div>` : ""}
      ${res.daily ? `<div class="chal daily"><span>📅 ${T("Défi du jour", "Daily challenge")} · ${T("ton meilleur", "your best")} ${store.get("daily", {}).best}${U} · 🔥 ${streak().n} ${T("jour(s) de suite", "day streak")}</span></div>` : ""}
    </div>`;
  } else if (g.mp) {
    scoreBlock = `<div class="scorebox mp">
      ${res.newStars ? `<span class="ribbon">⭐ ${T("Nouvelle étoile de soirée !", "New party star!")}</span>` : ""}
      <div class="sb-stars">${starsHtml(res.stars)}</div>
      <div class="sb-meta">${T(`Partie n°${res.plays} de ce jeu`, `Game #${res.plays} of this one`)}${res.stars < 3 ? ` · ${T("prochaine étoile à", "next star at")} ${[1, 3, 6][res.stars]} ${T("parties", "games")}` : ""}</div>
      ${res.league ? leagueHtml(res.league, true) : ""}
    </div>`;
  }
  const brag = hasScore ? T(`${emoji} ${o.score}${unit ? " " + unit : ""} au niveau ${S.level} de « ${T(g.name)} ». Bats-moi si tu peux 😏`, `${emoji} ${o.score}${unit ? " " + unit : ""} on level ${S.level} of "${T(g.name)}". Beat me if you can 😏`)
    : T(`${emoji} ${plain(title)} · ${T(g.name)}. On rejoue quand ? 😏`, `${emoji} ${plain(title)} · ${T(g.name)}. Rematch when? 😏`);
  const canNext = hasScore && S.level < (res.maxLv || 1) && !S.ch && !S.daily;
  screen(`<div class="card stack center end-card" style="--gc:${meta(g).c}">
    <div class="end-emoji pop">${emoji}</div><h2 class="big-t">${title}</h2>
    ${msg ? `<div class="end-msg">${msg}</div>` : ""}
    ${scoreBlock}
    <div class="row center">${canNext ? btn("nextlv", `▶ ${T("Niveau", "Level")} ${S.level + 1}`, "big mint") : ""}${btn("again", "↻ " + (S.ch ? T("Retenter le défi", "Retry the challenge") : T("Rejouer", "Play again")), canNext ? "" : "big")}${btn("menu", T("Autre jeu", "Another game"), "alt")}</div>
    ${hasScore ? `<div class="nickrow"><label class="label" for="nick">${T("Ton pseudo pour le défi", "Your name for the challenge")}</label><input id="nick" maxlength="14" value="${esc(nick())}" placeholder="${T("ex : Gaël", "e.g. Sam")}" autocomplete="off"></div>` : ""}
    <div class="share-zone" id="shz"><p class="muted">${T("Préparation de ta carte…", "Preparing your card…")}</p></div>
  </div>`);
  on("again", () => run(g, true)); on("menu", () => { location.hash = ""; });
  on("nextlv", () => { S.level++; run(g); });
  const lines = hasScore ? { score: `${o.score}${unit ? " " + unit : ""}`, stars: res.stars, lv: S.level } : null;
  const mk = () => resultCard(g, title, msg, emoji, lines).then(cv => {
    const z = $("#shz"); if (!z) return;
    let url2 = null; try { url2 = cv.toDataURL("image/png"); } catch (e) {}
    const u = hasScore ? challengeUrl(g, o.score) : gameUrl(g);
    z.innerHTML = shareSheet(brag, u, url2); bindShare(brag, u, () => new Promise(r => cv.toBlob(r, "image/png")));
    if (hasScore) { const b = $("#shr"); if (b) b.innerHTML = "🥊 " + T("Défier mes potes", "Challenge my friends"); }
  }).catch(() => { const z = $("#shz"); if (z) { z.innerHTML = shareSheet(brag, gameUrl(g), null); bindShare(brag, gameUrl(g)); } });
  mk(); S.remakeCard = mk; // refait la carte (ex. quand la place au classement mondial arrive)
  on("nick", () => { store.set("nick", clean($("#nick").value, 14)); mk(); }, "change");
};
toast = function (msg, ms = 2200) {
  $$(".toast").forEach(t => t.remove());
  const d = document.createElement("div"); d.className = "toast"; d.textContent = enFix(msg); document.body.appendChild(d);
  setTimeout(() => d.remove(), ms);
};
head = function (g) {
  const m = g ? meta(g) : null;
  return `<header class="gbar" style="--gc:${m ? m.c : "#ffd23f"}">
    ${btn("back", "←", "small alt round")}
    <div class="gbar-t"><span class="gbar-ic">${g ? g.icon : ""}</span><span class="gbar-name">${g ? esc(T(g.name)) : ""}</span></div>
    ${langHtml()}</header>`;
};
S.runId = 0;
run = function (g, keepSeed) {
  cleanup(); unseedRandom(); S.cur = g; S.runId++;
  S.seed = S.ch && S.ch.n === g.n && S.ch.s ? S.ch.s : S.daily ? today() * 7 + g.n : (keepSeed && S.seed && S.ch) ? S.seed : newSeed();
  document.title = `${T(g.name)} · ${T("La Fabrique d'Absurdités", "The Absurdity Factory")}`;
  $("#app").innerHTML = head(g) + `<main id="stage"></main><p class="foot">${T("Changer de langue relance la partie", "Switching language restarts the game")}</p>`;
  on("back", () => { location.hash = ""; }); bindLang();
  Promise.resolve().then(() => g.start(g)).catch(e => { console.error(e); screen(`<div class="card">${T("Oups, le jeu a trébuché.", "Oops, the game tripped.")} ${esc(e.message)}</div>`); });
};
const dayPick = dailyGame;
hub = function () {
  cleanup(); unseedRandom(); S.cur = null; S.ch = null; S.daily = false; document.title = T("La Fabrique d'Absurdités", "The Absurdity Factory");
  const list = GAMES.filter(g => S.filter === "all" || (S.filter === "mp" ? g.mp : S.filter === "solo" ? !g.mp : S.filter === "new" ? !prog(g.n).plays : true));
  const day = dailyGame(), dm = meta(day), dd = store.get("daily", {}), dDone = dd.date === today();
  const st = totalStars(), rk = rankOf(st), sk = streak(), played = GAMES.filter(g => prog(g.n).plays).length;
  const pct = rk.next ? Math.round((st - rk.from) / (rk.next - rk.from) * 100) : 100;
  const lg = league();
  $("#app").innerHTML = `
  <header class="bar"><span class="brand">🏭 ${T("La Fabrique d'Absurdités", "The Absurdity Factory")}</span>${langHtml()}</header>
  <section class="hero">
    <div class="hero-txt">
      <h1 class="logo">${T(`${GAMES.length} jeux<small>complètement idiots</small>`, `${GAMES.length} games<small>totally pointless</small>`)}</h1>
      <p class="hero-p">${T("Des mini-jeux absurdes à lancer en 2 secondes, sur téléphone ou ordi. Seul, ou à plusieurs autour d'un seul écran. Sans compte, sans pub, sans dignité.", "Absurd mini-games that start in 2 seconds, on phone or computer. Alone, or with friends around one screen. No account, no ads, no dignity.")}</p>
      <div class="profile">
        <div class="pf-top"><span class="pf-rank">🎖️ ${rk.name}</span><span class="pf-st">★ ${st}</span></div>
        <div class="meter pf-bar"><i style="width:${pct}%"></i></div>
        <div class="pf-sub">${rk.next ? T(`Encore ${rk.next - st} ⭐ pour devenir ${rk.nextName}`, `${rk.next - st} more ⭐ to become ${rk.nextName}`) : T("Tu as tout débloqué. Va prendre l'air.", "You unlocked everything. Go outside.")} · ${played}/${GAMES.length} ${T("jeux essayés", "games tried")}${sk.n ? ` · 🔥 ${sk.n}` : ""}</div>
      </div>
      <div class="row">${btn("rnd", "🎲 " + T("Un jeu au hasard", "Random game"), "big")}${btn("shs", "📤 " + T("Partager le site", "Share the site"), "alt")}</div>
    </div>
    <a class="today" href="#defi" style="--gc:${dm.c}" data-dark="${isDark(dm.c)}">
      <span class="today-lbl">📅 ${T("Défi du jour", "Daily challenge")}${sk.n ? ` · 🔥 ${sk.n}` : ""}</span>
      ${heroCover(day, "md")}
      <b>${esc(T(day.name))}</b><span>${dDone ? `✅ ${T("Ton meilleur aujourd'hui", "Your best today")} : <b>${dd.best}${day.unit ? " " + T(day.unit) : ""}</b> · ${T("tu peux faire mieux", "you can do better")}` : T("Même tirage pour tout le monde, nouveau jeu chaque jour. Garde ta série 🔥 en vie.", "Same draw for everyone, a new game every day. Keep your 🔥 streak alive.")}</span>
    </a>
  </section>
  ${Object.keys(lg.p).length ? `<section class="hub-league">${leagueHtml(lg)}<button class="linkbtn" id="lgreset">${T("Nouvelle soirée (remettre à zéro)", "New party (reset)")}</button></section>` : ""}
  <div class="filters" role="group">${[["all", T("Tous", "All") + " · " + GAMES.length], ["solo", "🙋 " + T("Solo", "Solo")], ["mp", "👥 " + T("Entre potes", "With friends")], ["new", "✨ " + T("Jamais joués", "Never played")]].map(([k, l]) => `<button class="btn small alt" data-f="${k}" aria-pressed="${S.filter === k}">${l}</button>`).join("")}</div>
  <main class="grid">${list.map(g => { const m = meta(g), p = prog(g.n), gs = gameStars(g); return `<a class="tile" href="#jeu-${g.n}" style="--gc:${m.c}" data-dark="${isDark(m.c)}">
    <span class="tile-art"><span class="num">${g.n}</span>${p.plays ? `<span class="tstar">★ ${gs}/${gameStarsMax(g)}</span>` : `<span class="tnew">${T("NOUVEAU", "NEW")}</span>`}<span class="cv-a">${m.a}</span><span class="cv-main">${g.icon}</span><span class="cv-b">${m.b}</span></span>
    <span class="tile-body"><b>${esc(T(g.name))}</b><span class="p">${esc(T(g.pitch))}</span>
    <span class="tags">${g.mp ? `<span class="tag">👥 ${g.players || "2-8"}</span>` : `<span class="tag solo">🙋 ${T("Solo", "Solo")}</span>`}${!g.mp && p.plays ? `<span class="tag light">${T("Niv.", "Lv.")} ${p.max || 1}/${LVMAX(g)}</span>` : `<span class="tag light">⏱️ ${dur(g)}</span>`}</span></span></a>`; }).join("")}</main>
  <footer class="foot">${T("Fait avec amour et beaucoup trop de temps libre · Tes scores restent sur cet appareil · Illustrations : Fluent Emoji (Microsoft, licence MIT)", "Made with love and far too much free time · Your scores stay on this device · Illustrations: Fluent Emoji (Microsoft, MIT licence)")}</footer>`;
  bindLang();
  on("rnd", () => { const fresh = GAMES.filter(g => !prog(g.n).plays); location.hash = "jeu-" + pick(fresh.length ? fresh : GAMES).n; });
  on("shs", () => shareIt({ text: T(`🏭 ${GAMES.length} mini-jeux complètement idiots. Je suis « ${rk.name} » avec ${st} ⭐. Je te défie de faire mieux.`, `🏭 ${GAMES.length} totally pointless mini-games. I'm "${rk.name}" with ${st} ⭐. I dare you to do better.`), url: SITE_URL() }));
  on("lgreset", () => { store.set("league", { since: Date.now(), games: 0, p: {} }); hub(); });
  onAll("[data-f]", el => { S.filter = el.dataset.f; hub(); });
};
route = function () {
  document.documentElement.lang = S.lang;
  const h = location.hash;
  if (h === "#defi") { const g = dailyGame(); S.ch = null; S.daily = true; return run(g); }
  const c = parseHash(h); const g = c && GAMES.find(x => x.n === c.n);
  if (!g) return hub();
  S.daily = false;
  S.ch = (c.s || c.b != null) ? c : null;
  run(g);
};

/* écran « passe l'appareil » */
pass = function (p, sub = "") {
  return new Promise(r => {
    beep(660, .06); const c = S.cur ? meta(S.cur).c : "#ffd23f";
    screen(`<div class="card stack center pass-card" style="--gc:${c}">
      <div class="pass-avatar">${p.em}</div>
      <p class="eyebrow">📱 ${T("Passe l'appareil à", "Hand the device to")}</p>
      <p class="big-t">${esc(p.name)}</p>
      ${sub ? `<p class="banner">${sub}</p>` : ""}
      <p class="muted">🙈 ${T("Les autres, on regarde ailleurs.", "Everyone else, look away.")}</p>
      ${btn("me", T(`C'est moi, ${esc(p.name)}`, `It's me, ${esc(p.name)}`), "big mint")}
    </div>`);
    on("me", () => r());
  });
};
