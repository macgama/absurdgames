"use strict";
/* ============ Compte ManiGames ============
   Un seul compte pour tous les jeux ManiGames (Pixel Sports, LightHouse, Minigames, La Fabrique…).
   - Sans compte : tout reste dans ce navigateur, comme avant.
   - Connecté (ici ou dans un autre jeu *.manigames.online) : la progression (niveaux, records, étoiles,
     défi du jour, série, pseudo) est aussi gardée en ligne et se retrouve sur tous les appareils.
   Le module partagé https://manigames.online/compte/compte.js gère la connexion, la fenêtre du compte et l'envoi.
   Ici on ne fait que le brancher sur le stockage local de la Fabrique (clés « fab_… »).
   Chargé après ui.js et les jeux, avant boot(). */
(function () {
  const SCRIPT = "https://manigames.online/compte/compte.js";
  const GAME = "absurdgames";
  const PREFIX = "fab_";
  const K_SAVE = "manigames.save." + GAME; // sauvegarde lue par compte.js
  // Réglages propres à l'appareil ou à la soirée, jamais envoyés : langue, durée, joueurs, ligue de soirée.
  const DEVICE_ONLY = /^(lang|len|players|league)$/;
  if (typeof window === "undefined" || window.__mgCompte) return;
  // Dans l'aperçu Claude ou en fichier local, pas de compte.
  if (typeof IN_ARTIFACT !== "undefined" && IN_ARTIFACT) return;
  window.__mgCompte = true;

  const MG = () => window.ManiGames || null;

  /* --- instantané du stockage local --- */
  function snapshot() {
    const out = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || !k.startsWith(PREFIX)) continue;
        const key = k.slice(PREFIX.length);
        if (DEVICE_ONLY.test(key)) continue;
        try { out[key] = JSON.parse(localStorage.getItem(k)); } catch (e) { /* ignore */ }
      }
    } catch (e) { /* stockage indisponible */ }
    return out;
  }
  function apply(data) {
    if (!data || typeof data !== "object") return;
    for (const [key, v] of Object.entries(data)) {
      if (DEVICE_ONLY.test(key) || v === undefined) continue;
      try { localStorage.setItem(PREFIX + key, JSON.stringify(v)); } catch (e) { /* ignore */ }
    }
  }

  /* --- fusion appareil + compte : rien ne se perd --- */
  const isObj = x => x && typeof x === "object" && !Array.isArray(x);
  const gameLow = n => !!(GAMES.find(g => g.n === n) || {}).low;
  const bestOf = (low, a, b) => a == null ? b : b == null ? a : (low ? Math.min(a, b) : Math.max(a, b));
  function mergeProg(n, a, b) {
    const low = gameLow(n), lv = {};
    for (const k of new Set([...Object.keys(a.lv || {}), ...Object.keys(b.lv || {})])) {
      const x = (a.lv || {})[k] || {}, y = (b.lv || {})[k] || {};
      lv[k] = { best: bestOf(low, x.best ?? null, y.best ?? null), stars: Math.max(x.stars || 0, y.stars || 0) };
    }
    return { ...b, ...a, max: Math.max(a.max || 1, b.max || 1), plays: Math.max(a.plays || 0, b.plays || 0), lv };
  }
  function mergeKey(key, a, b) {
    if (a === undefined) return b;
    if (b === undefined) return a;
    const pm = /^p(\d+)$/.exec(key);
    if (pm && isObj(a) && isObj(b)) return mergeProg(+pm[1], a, b);
    if (key === "daily" && isObj(a) && isObj(b)) {
      if ((a.date || 0) !== (b.date || 0)) return (b.date || 0) > (a.date || 0) ? b : a;
      return { ...a, best: bestOf(gameLow(a.n), a.best ?? null, b.best ?? null), tries: Math.max(a.tries || 0, b.tries || 0) };
    }
    if (key === "streak" && isObj(a) && isObj(b)) {
      if ((a.last || 0) !== (b.last || 0)) return (b.last || 0) > (a.last || 0) ? b : a;
      return { last: a.last, n: Math.max(a.n || 0, b.n || 0) };
    }
    if (Array.isArray(a) && Array.isArray(b)) return [...new Set([...a, ...b])]; // wifidex…
    if (key === "nick") return a || b;
    return a;
  }
  function mergeSaves(device, cloud) {
    const out = {};
    for (const key of new Set([...Object.keys(device || {}), ...Object.keys(cloud || {})])) out[key] = mergeKey(key, (device || {})[key], (cloud || {})[key]);
    return out;
  }
  window.ManiGamesMerge = mergeSaves;

  /* --- résumé affiché sur la page « Mon compte » de manigames.online --- */
  function summary(d) {
    let stars = 0, starsMax = 0, played = 0, plays = 0;
    for (const g of GAMES) {
      const p = d["p" + g.n] || { lv: {}, plays: 0 };
      if (p.plays) played++;
      plays += p.plays || 0;
      stars += g.mp ? mpStars(p.plays || 0) : Object.values(p.lv || {}).reduce((s, x) => s + (x.stars || 0), 0);
      starsMax += gameStarsMax(g);
    }
    const fr = S.lang === "fr", rk = rankOf(stars);
    const s = {};
    s[fr ? "Rang" : "Rank"] = rk.name;
    s[fr ? "Étoiles" : "Stars"] = `${stars} / ${starsMax}`;
    s[fr ? "Jeux essayés" : "Games tried"] = `${played} / ${GAMES.length}`;
    s[fr ? "Parties jouées" : "Games played"] = plays;
    if (d.streak && d.streak.n) s[fr ? "Série du défi du jour" : "Daily streak"] = `${d.streak.n} ${fr ? "j" : "d"}`;
    return s;
  }

  /* --- la sauvegarde de l'appareil doit exister avant que compte.js la lise --- */
  try {
    const snap = snapshot();
    const cur = JSON.parse(localStorage.getItem(K_SAVE) || "null");
    if (Object.keys(snap).length && (!cur || JSON.stringify(cur.data) !== JSON.stringify(snap))) localStorage.setItem(K_SAVE, JSON.stringify({ data: snap, savedAt: Date.now() }));
  } catch (e) { /* ignore */ }

  /* --- envoi à chaque changement --- */
  let timer = 0;
  const push = () => {
    const mg = MG(); if (!mg) return;
    const d = snapshot();
    mg.save(d);
    if (mg.account) mg.stats(summary(d));
  };
  const rawSet = store.set;
  store.set = function (k, v) { rawSet.call(store, k, v); if (DEVICE_ONLY.test(k)) return; clearTimeout(timer); timer = setTimeout(push, 600); };

  /* --- bouton « Compte » sur l'accueil --- */
  const inGame = () => !!S.cur;
  function accBtn() {
    const bar = document.querySelector("header.bar"); if (!bar || inGame()) return;
    let b = document.getElementById("mgacc");
    if (!b) {
      b = document.createElement("button"); b.id = "mgacc"; b.type = "button"; b.className = "btn small alt mgacc";
      b.addEventListener("click", () => { const mg = MG(); if (mg) mg.open(); });
      const lang = bar.querySelector(".lang");
      const wrap = document.createElement("div"); wrap.className = "bar-r";
      bar.insertBefore(wrap, lang || null); wrap.appendChild(b); if (lang) wrap.appendChild(lang);
    }
    const mg = MG(), acc = mg && mg.account;
    const syncing = mg && mg.status === "syncing";
    b.textContent = acc ? `👤 ${acc.name}${syncing ? " ⏳" : ""}` : "👤 " + T("Compte", "Account");
    b.title = acc ? T("Connecté à ton compte ManiGames : ta progression est sauvegardée en ligne", "Logged in to your ManiGames account: your progress is saved online")
      : T("Connecte-toi pour retrouver ta progression sur tous tes appareils", "Log in to keep your progress on all your devices");
    b.disabled = !mg;
    const foot = document.querySelector("#app > footer.foot");
    if (foot && !foot.dataset.mg) {
      foot.dataset.mg = "1";
      foot.innerHTML = foot.innerHTML.replace(T("Tes scores restent sur cet appareil", "Your scores stay on this device"),
        T("Sans compte, tes scores restent sur cet appareil", "Without an account, your scores stay on this device"));
    }
  }
  const rawHub = hub;
  hub = function () { rawHub.apply(this, arguments); accBtn(); };

  /* --- chargement du module partagé --- */
  const s = document.createElement("script");
  s.src = SCRIPT; s.defer = true;
  s.dataset.game = GAME; s.dataset.lang = S.lang; s.dataset.button = "none";
  s.onload = () => {
    const mg = MG(); if (!mg) return;
    let lastRev = mg.rev, lastAcc = "";
    const accKey = () => mg.account ? mg.account.id + ":" + mg.account.name : "";
    mg.onchange(() => {
      const acc = accKey();
      if (mg.rev !== lastRev) { // données venues du compte (connexion, autre appareil)
        lastRev = mg.rev;
        apply(mg.load());
        if (!inGame()) hub();
      } else accBtn();
      if (acc !== lastAcc && mg.account) mg.stats(summary(snapshot()));
      lastAcc = acc;
    });
    mg.ready.then(() => {
      // Sauvegarde du compte plus complète que le stockage local (stockage effacé, nouvel appareil) : on la récupère.
      const saved = mg.load();
      if (saved && typeof saved === "object") {
        const cur = snapshot(), merged = mergeSaves(cur, saved);
        if (JSON.stringify(merged) !== JSON.stringify(cur)) { apply(merged); if (!inGame()) hub(); }
      }
      if (mg.account) mg.stats(summary(snapshot()));
      lastAcc = accKey(); accBtn();
    });
    accBtn();
  };
  document.head.appendChild(s);
})();
