"use strict";
/* ============ Classement mondial et partage des scores ============
   Les scores des jeux solo partent vers les classements du serveur ManiGames (le même que Pixel Sports) :
   - "ag-gN-lL"            : record du jeu N au niveau L ;
   - "ag-daily-AAAA-MM-JJ" : défi du jour ;
   - "ag-stars"            : total d'étoiles (classement général de la Fabrique).
   Sans compte, le joueur est un invité (identifiant tiré au hasard, gardé sur l'appareil) et choisit son pseudo ;
   connecté à son compte ManiGames, c'est le pseudo du compte qui s'affiche.
   Page #classement (et #classement-N-L pour un jeu et un niveau), rang mondial sur l'écran de fin,
   sur la carte de résultat et dans le message partagé.
   Chargé après ui.js et les jeux, avant compte.js et boot(). */
(function () {
  const DEF_API = "https://pixelsports.manigames.online/api";
  const API = () => (window.ManiGames && window.ManiGames.api) || DEF_API;
  // Dans l'aperçu Claude ou en fichier local, pas d'accès au serveur.
  const OFF = typeof IN_ARTIFACT !== "undefined" && IN_ARTIFACT;
  const K_SENT = "ag.stars.sent"; // dernier total d'étoiles envoyé (propre à l'appareil, jamais synchronisé)

  /* --- identité : compte ManiGames si connecté, sinon invité --- */
  function acct() { try { const a = JSON.parse(localStorage.getItem("manigames.compte") || "null"); return a && a.token && a.account ? a : null; } catch (e) { return null; } }
  function guestId() {
    let id = store.get("pid", "");
    if (!/^[a-zA-Z0-9_-]{6,40}$/.test(id)) { id = "ag-" + Array.from({ length: 16 }, () => "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(NATIVE_RANDOM() * 36)]).join(""); store.set("pid", id); }
    return id;
  }
  const myId = () => { const a = acct(); return a && a.account.id ? a.account.id : guestId(); };
  const FUN = [["Patate", "Potato"], ["Canard", "Duck"], ["Croissant", "Croissant"], ["Chaussette", "Sock"], ["Hérisson", "Hedgehog"], ["Fromage", "Cheese"], ["Escargot", "Snail"], ["Flamant", "Flamingo"]];
  const NAME_OK = s => /^[\p{L}\p{N} ._'-]{2,20}$/u.test(s);
  function myName() {
    const a = acct(); if (a && a.account.name) return a.account.name;
    let n = clean(nick(), 14).replace(/[^\p{L}\p{N} ._'-]/gu, "");
    if (!NAME_OK(n)) { n = `${T(pick(FUN))} ${10 + Math.floor(NATIVE_RANDOM() * 90)}`; store.set("nick", n); }
    return n;
  }

  /* --- serveur --- */
  const dayId = k => `${String(k).slice(0, 4)}-${String(k).slice(4, 6)}-${String(k).slice(6, 8)}`;
  const gameBoard = (n, l) => `ag-g${n}-l${l}`;
  const dailyBoard = () => "ag-daily-" + dayId(today());
  async function post(board, value, low) {
    if (OFF || value == null || !Number.isFinite(+value) || value < 0) return null;
    // les classements « moins = mieux » refusent 0 : un 0 parfait part comme 0,001 (affiché 0)
    const v = low ? Math.max(+value, 0.001) : +value;
    const h = { "Content-Type": "application/json" }; const a = acct(); if (a) h.Authorization = "Bearer " + a.token;
    try {
      const r = await fetch(API() + "/score", { method: "POST", headers: h, body: JSON.stringify({ board, playerId: myId(), name: myName(), value: v, kind: low ? "time" : "points" }) });
      const d = await r.json().catch(() => ({}));
      return r.ok && d.rank ? { rank: d.rank, total: d.total || d.rank } : null;
    } catch (e) { return null; }
  }
  async function getBoard(board) {
    if (OFF) throw new Error("off");
    const r = await fetch(`${API()}/board/${board}?me=${encodeURIComponent(myId())}`);
    if (!r.ok) throw new Error("http " + r.status);
    return r.json();
  }
  function sendStars(force) {
    const st = totalStars(); if (!st) return;
    if (!force && +localStorage.getItem(K_SENT) === st) return;
    post("ag-stars", st, false).then(r => { if (r) try { localStorage.setItem(K_SENT, String(st)); } catch (e) {} });
  }

  /* --- affichage --- */
  const ord = n => S.lang === "fr" ? (n === 1 ? "1er" : n + "e") : "#" + n;
  const fmt = v => { v = +v; if (v < 0.01) return "0"; return Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100); };
  const medal = r => ["🥇", "🥈", "🥉"][r - 1] || `<span class="lb-rk">${r}</span>`;
  const rankLine = w => T(`${ord(w.rank)} sur ${w.total} au classement mondial`, `${ord(w.rank)} of ${w.total} worldwide`);
  function css() {
    if (document.getElementById("lbcss")) return;
    const s = document.createElement("style"); s.id = "lbcss";
    s.textContent = `.wrank{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;background:var(--sky);color:var(--ink);border:3px solid var(--ink);border-radius:16px;padding:8px 14px;font-weight:900;box-shadow:3px 3px 0 var(--ink)}
.wrank a{color:var(--ink)}.wrank.wait{background:#fff;opacity:.75;box-shadow:none;font-weight:800}
.lb-tabs{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}.lb-tabs .btn[aria-pressed="true"]{background:var(--ink);color:var(--sun)}
.lb-list{width:100%;max-width:560px;display:flex;flex-direction:column;gap:6px;text-align:left}
.lb-row{display:flex;align-items:center;gap:10px;background:#fff;border:3px solid var(--ink);border-radius:14px;padding:8px 12px;font-weight:800;font-variant-numeric:tabular-nums}
.lb-row .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lb-row b{font-family:var(--f-display);font-weight:400;font-size:1.2rem}
.lb-row.me{background:var(--sun);box-shadow:3px 3px 0 var(--ink)}.lb-rk{display:inline-block;min-width:1.6em;text-align:center;font-family:var(--f-display);font-weight:400}
.lb-sel{display:flex;flex-direction:column;gap:8px;width:100%;max-width:560px}.lb-sel select{width:100%;min-width:0}
.lb-me{font-weight:900}.lb-sep{text-align:center;opacity:.5;font-weight:900}`;
    document.head.appendChild(s);
  }

  /* --- page Classement : #classement, #classement-jour, #classement-N-L --- */
  const soloGames = () => GAMES.filter(g => !g.mp);
  function parseLb(h) {
    if (h === "#classement") return { tab: "stars" };
    if (h === "#classement-jour") return { tab: "daily" };
    const m = /^#classement-(\d+)(?:-(\d))?$/.exec(h); if (!m) return null;
    const g = soloGames().find(x => x.n === +m[1]); if (!g) return { tab: "stars" };
    return { tab: "game", n: g.n, l: clamp(+(m[2] || prog(g.n).max || 1), 1, LVMAX(g)) };
  }
  function page(o) {
    cleanup(); unseedRandom(); S.cur = null; S.ch = null; S.daily = false; css();
    document.title = `${T("Classement", "Leaderboard")} · ${T("La Fabrique d'Absurdités", "The Absurdity Factory")}`;
    const sg = soloGames();
    if (o.tab === "game" && !o.n) { const pl = sg.filter(g => prog(g.n).plays); const g = pl[0] || sg[0]; o.n = g.n; o.l = prog(g.n).max || 1; }
    const g = o.n ? GAMES.find(x => x.n === o.n) : null, day = dailyGame();
    const tabs = [["stars", "⭐ " + T("Étoiles", "Stars"), "#classement"], ["daily", "📅 " + T("Défi du jour", "Daily"), "#classement-jour"], ["game", "🎮 " + T("Par jeu", "By game"), g ? `#classement-${g.n}-${o.l}` : "#classement-" + sg[0].n]];
    $("#app").innerHTML = `<header class="gbar" style="--gc:#43b9f5">${btn("back", "←", "small alt round")}<div class="gbar-t"><span class="gbar-ic">🏆</span><span class="gbar-name">${T("Classement mondial", "World leaderboard")}</span></div>${langHtml()}</header>
    <main id="stage"><div class="card stack center">
      <div class="lb-tabs" role="group">${tabs.map(([k, l, h]) => `<a class="btn small alt" href="${h}" aria-pressed="${o.tab === k}">${l}</a>`).join("")}</div>
      ${o.tab === "game" ? `<div class="lb-sel"><select id="lbg" aria-label="${T("Jeu", "Game")}">${sg.map(x => `<option value="${x.n}" ${x.n === o.n ? "selected" : ""}>${x.n}. ${esc(T(x.name))}${prog(x.n).plays ? "" : " ·"}</option>`).join("")}</select>
        <select id="lbl" aria-label="${T("Niveau", "Level")}">${Array.from({ length: LVMAX(g) }, (_, k) => `<option value="${k + 1}" ${k + 1 === o.l ? "selected" : ""}>${T("Niveau", "Level")} ${k + 1} · ${T(LV_NAMES[k])}</option>`).join("")}</select></div>` : ""}
      <p class="muted" id="lbsub">${o.tab === "stars" ? T("Le total de tes étoiles, sur tous les jeux.", "Your total stars, across all games.") : o.tab === "daily" ? `${esc(T(day.name))} · ${T("niveau", "level")} ${DAILY_LV} · ${T("même tirage pour tout le monde", "same draw for everyone")}` : `${g.icon} ${esc(T(g.name))}${g.low ? " · " + T("moins = mieux", "lower is better") : ""}`}</p>
      <div class="lb-list" id="lbl-list"><p class="muted center">${T("Chargement…", "Loading…")}</p></div>
      <p class="lb-me" id="lbme"></p>
      <div class="row center">${o.tab === "stars" ? btn("lbplay", "🎲 " + T("Gagner des étoiles", "Earn stars"), "mint") : o.tab === "daily" ? btn("lbplay", "▶ " + T("Jouer le défi du jour", "Play today's challenge"), "mint") : btn("lbplay", "▶ " + T("Jouer à ce niveau", "Play this level"), "mint")}${btn("lbshare", "📤 " + T("Partager", "Share"), "alt")}</div>
      <p class="muted">${acct() ? T(`Tu apparais sous le pseudo de ton compte : ${esc(acct().account.name)}.`, `You appear under your account name: ${esc(acct().account.name)}.`) : T(`Tu apparais sous le pseudo « ${esc(myName())} » (modifiable en fin de partie). Connecte-toi à ton compte ManiGames pour garder ta place sur tous tes appareils.`, `You appear as "${esc(myName())}" (change it at the end of a game). Log in to your ManiGames account to keep your spot on all your devices.`)}</p>
    </div></main><p class="foot">${T("Classement de tous les joueurs de la Fabrique, mis à jour à chaque partie", "Everyone's ranking at the Factory, updated after every game")}</p>`;
    on("back", () => { location.hash = ""; }); bindLang();
    on("lbg", () => { const n = +$("#lbg").value; location.hash = `classement-${n}-${prog(n).max || 1}`; }, "change");
    on("lbl", () => { location.hash = `classement-${o.n}-${$("#lbl").value}`; }, "change");
    on("lbplay", () => {
      if (o.tab === "daily") location.hash = "defi";
      else if (o.tab === "game") { S.level = o.l; S.lvFor = o.n; if (o.l > (prog(o.n).max || 1)) { toast(T("Ce niveau n'est pas encore débloqué pour toi.", "This level isn't unlocked for you yet.")); S.level = prog(o.n).max || 1; } location.hash = "jeu-" + o.n; }
      else { const fresh = sg.filter(x => !prog(x.n).plays); location.hash = "jeu-" + pick(fresh.length ? fresh : sg).n; }
    });
    const board = o.tab === "stars" ? "ag-stars" : o.tab === "daily" ? dailyBoard() : gameBoard(o.n, o.l);
    const unit = o.tab === "stars" ? "⭐" : o.tab === "daily" ? (day.unit ? T(day.unit) : "") : (g.unit ? T(g.unit) : "");
    let mine = null;
    on("lbshare", () => {
      const what = o.tab === "stars" ? T("à la Fabrique d'Absurdités", "at the Absurdity Factory") : o.tab === "daily" ? T(`au défi du jour (« ${T(day.name)} »)`, `in today's challenge ("${T(day.name)}")`) : T(`à « ${T(g.name)} », niveau ${o.l}`, `in "${T(g.name)}", level ${o.l}`);
      const url = SITE_URL() + "#" + (o.tab === "stars" ? "classement" : o.tab === "daily" ? "defi" : `classement-${o.n}-${o.l}`);
      const text = mine ? T(`🏆 Je suis ${ord(mine.rank)} sur ${mine.total} au classement mondial ${what}. Viens me déloger 😏`, `🏆 I'm ${ord(mine.rank)} of ${mine.total} worldwide ${what}. Come and knock me off 😏`)
        : T(`🏆 Le classement mondial ${what}. Tu ferais mieux ?`, `🏆 The world leaderboard ${what}. Think you can do better?`);
      shareIt({ text, url });
    });
    const fill = d => {
      const L = $("#lbl-list"); if (!L) return;
      const top = d.top || [];
      if (!top.length) { L.innerHTML = `<p class="muted center">${T("Personne pour l'instant. Une place de 1er t'attend.", "Nobody yet. First place is waiting for you.")}</p>`; return; }
      const row = r => `<div class="lb-row ${r.isMe ? "me" : ""}">${medal(r.rank)}<span class="nm">${esc(r.name)}${r.isMe ? " · " + T("toi", "you") : ""}</span><b>${fmt(r.value)}${unit ? " " + esc(unit) : ""}</b></div>`;
      L.innerHTML = top.map(row).join("") + (d.me && !top.some(r => r.isMe) ? `<p class="lb-sep">⋯</p>${row({ rank: d.me.rank, name: myName(), value: d.me.value, isMe: true })}` : "");
      if (d.me) { mine = d.me; const M = $("#lbme"); if (M) M.textContent = enFix(T(`Ta place : ${ord(d.me.rank)} sur ${d.me.total}`, `Your spot: ${ord(d.me.rank)} of ${d.me.total}`)); }
    };
    if (o.tab === "stars") sendStars(true);
    // laisse partir l'étoile qu'on vient d'envoyer avant de lire
    setTimeout(() => getBoard(board).then(fill).catch(() => { const L = $("#lbl-list"); if (L) L.innerHTML = `<p class="muted center">${T("Classement indisponible pour l'instant (pas de connexion ?). Tes scores restent enregistrés sur cet appareil.", "Leaderboard unavailable right now (no connection?). Your scores are still saved on this device.")}</p>`; }), o.tab === "stars" ? 400 : 0);
  }

  /* --- route --- */
  const rawRoute = route;
  route = function () {
    const o = parseLb(location.hash);
    if (o) { document.documentElement.lang = S.lang; return page(o); }
    return rawRoute.apply(this, arguments);
  };

  /* --- accueil : bouton Classement --- */
  const rawHub = hub;
  hub = function () {
    rawHub.apply(this, arguments);
    const row = document.querySelector(".hero-txt .row");
    if (row && !document.getElementById("lbbtn")) {
      const a = document.createElement("a"); a.id = "lbbtn"; a.className = "btn alt"; a.href = "#classement";
      a.textContent = "🏆 " + T("Classement", "Leaderboard"); row.appendChild(a);
    }
    sendStars(false);
  };

  /* --- fin de partie : envoi du score, rang mondial à l'écran, sur la carte et dans le message --- */
  S.wr = null;
  const wrNow = () => S.wr && S.wr.run === S.runId && S.wr.rank ? S.wr : null;
  const rawEnd = end;
  end = function (title, msg, emoji, o = {}) {
    const g = S.cur, run = S.runId, already = S.ended === S.runId;
    rawEnd.apply(this, arguments);
    if (already || !g || g.mp || o.score == null || S.cur !== g) return;
    css();
    const low = !!(o.low ?? g.low), lv = S.level, daily = S.daily, score = o.score;
    S.wr = { run, wait: true };
    const box = document.querySelector(".scorebox");
    const el = document.createElement("div"); el.className = "wrank wait"; el.id = "wrank";
    el.textContent = OFF ? T("Classement mondial : sur le site en ligne", "World leaderboard: on the live site") : T("🌍 Envoi au classement mondial…", "🌍 Sending to the world leaderboard…");
    if (box) box.appendChild(el);
    const nk = $("#nick"), lab = document.querySelector("label[for=nick]");
    if (lab) lab.textContent = T("Ton pseudo (défis et classement)", "Your name (challenges and leaderboard)");
    if (nk && !acct() && !nk.value) nk.value = myName();
    if (OFF) return;
    const send = () => Promise.all([post(gameBoard(g.n, lv), score, low), daily ? post(dailyBoard(), score, low) : null]).then(([r, rd]) => {
      if (S.runId !== run) return;
      const e = $("#wrank");
      if (!r) { if (e) e.textContent = T("🌍 Classement mondial indisponible pour l'instant", "🌍 World leaderboard unavailable right now"); return; }
      S.wr = { run, rank: r.rank, total: r.total, daily: rd };
      if (e) {
        e.className = "wrank";
        e.innerHTML = `<span>🌍 ${rankLine(r)}${rd ? ` · 📅 ${T("défi du jour", "daily")} : ${ord(rd.rank)}/${rd.total}` : ""}</span><a href="#classement-${g.n}-${lv}">${T("Voir", "See")} →</a>`;
      }
      if (typeof S.remakeCard === "function") S.remakeCard();
    });
    send();
    sendStars(false);
    // pseudo changé : le classement prend le nouveau nom (même score)
    if (nk) nk.addEventListener("change", () => { if (S.runId === run) setTimeout(send, 50); });
  };

  /* le message partagé et la carte mentionnent la place au classement mondial */
  const withRank = text => { const w = wrNow(); return w ? `${text} 🌍 ${rankLine(w)}` : text; };
  const rawSheet = shareSheet, rawBind = bindShare;
  shareSheet = function (text, url, img) { return rawSheet.call(this, withRank(text), url, img); };
  bindShare = function (text, url, getBlob) { return rawBind.call(this, withRank(text), url, getBlob); };
  const rawCard = resultCard;
  resultCard = async function (g, title, msg, emoji, lines) {
    const cv = await rawCard.apply(this, arguments);
    const w = wrNow(); if (!w || !lines) return cv;
    const c = cv.getContext("2d"), W = cv.width, txt = T(`${ord(w.rank)} MONDIAL SUR ${w.total}`, `${ord(w.rank)} OF ${w.total} WORLDWIDE`);
    c.save(); c.font = '44px "Bagel Fat One", sans-serif'; c.textAlign = "center"; c.textBaseline = "middle";
    const tw = c.measureText(txt).width + 70, x = W / 2, y = 486;
    c.translate(x, y); c.rotate(-0.03);
    c.fillStyle = "#2a1a1f"; c.beginPath(); c.roundRect(-tw / 2 + 8, -38 + 8, tw, 76, 38); c.fill();
    c.fillStyle = "#43b9f5"; c.beginPath(); c.roundRect(-tw / 2, -38, tw, 76, 38); c.fill(); c.lineWidth = 6; c.strokeStyle = "#2a1a1f"; c.stroke();
    c.fillStyle = "#2a1a1f"; c.fillText(txt, 0, 3); c.restore();
    return cv;
  };
})();
