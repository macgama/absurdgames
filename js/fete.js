"use strict";
/* ============ Mode Fête et Mode En ligne ============
   Mode Fête (#fete) : un grand écran (télé, ordi) affiche un QR code. Chacun le scanne et son téléphone devient sa manette.
   Mode En ligne (#enligne) : chacun chez soi. Celui qui crée le salon envoie le lien, tout le monde joue sur son téléphone.
   Manette (#salon-CODE) : la page ouverte par le QR code ou le lien.

   Liaison : relais temps réel du serveur ManiGames (salle Colyseus « fete », la même que le Mode Fête de Minigames).
   Le grand écran crée la salle avec un code de 4 lettres ; les manettes la rejoignent. Les messages des manettes ne vont
   qu'à l'écran, ceux de l'écran vont à toutes les manettes. En plus, BroadcastChannel relie les onglets d'un même navigateur
   (pratique pour tester : ?relay=off avant le # coupe le relais).

   L'écran est l'arbitre : il garde l'état, l'envoie en entier à chaque changement (et toutes les 3 s pour les retardataires).
   Messages écran → manettes : {d:"h", app:"fab", type:"st", st, pl:[joueurs], mode}
   Messages manettes → écran : {d:"p", type:"join"|"hb"|"in", id, …}
   Chargé après ui.js et les jeux, avant compte.js. Ne modifie pas les autres fichiers : il enveloppe route, hub, intro et end. */
(function () {
  const RELAY = "wss://pixelsports.manigames.online";
  const qp = k => { try { return new URLSearchParams(location.search).get(k); } catch (e) { return null; } };
  const relayUrl = () => { const r = qp("relay"); return r === "off" ? null : r || RELAY; };
  const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const newCode = () => Array.from({ length: 4 }, () => LETTERS[Math.floor(NATIVE_RANDOM() * 24)]).join("");
  const rnd = () => NATIVE_RANDOM();
  const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rin = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const PEM = ["🦆", "🐙", "🥔", "🦔", "🐌", "🦩", "🧀", "🦖", "🦦", "🐸", "🦄", "🥐", "🐧", "🦥", "🍕", "🐝"];
  const joinUrl = code => SITE_URL() + "#salon-" + code;

  /* --- bibliothèques chargées à la demande (les pages normales n'en ont pas besoin) --- */
  const libs = {};
  function lib(src, glob) {
    if (window[glob]) return Promise.resolve(window[glob]);
    return libs[src] || (libs[src] = new Promise((res, rej) => {
      const s = document.createElement("script"); s.src = src; s.charset = "utf-8";
      s.onload = () => window[glob] ? res(window[glob]) : rej(new Error(glob));
      s.onerror = () => { delete libs[src]; rej(new Error(src)); };
      document.head.appendChild(s);
    }));
  }
  const loadQR = () => lib("js/lib/qrcode.js", "qrcode");
  function qrSvg(text) {
    const q = window.qrcode(0, "M"); q.addData(text); q.make();
    return q.createSvgTag({ cellSize: 6, margin: 2, scalable: true, alt: text });
  }

  /* ====================== réseau ====================== */
  function bus(code, me) {
    const subs = new Set(), seen = new Set(), order = [];
    const deliver = m => {
      if (!m || typeof m !== "object" || !m.type || m.d === me) return;
      if (m.mid) { if (seen.has(m.mid)) return; seen.add(m.mid); order.push(m.mid); if (order.length > 400) seen.delete(order.shift()); }
      subs.forEach(f => { try { f(m); } catch (e) { console.error(e); } });
    };
    let bc = null; try { bc = new BroadcastChannel("fab-party-" + code); bc.onmessage = e => deliver(e.data); } catch (e) {}
    return { deliver, bc, on: f => subs.add(f), stamp: m => ({ ...m, d: me, mid: rnd().toString(36).slice(2, 10) }), close() { subs.clear(); try { bc && bc.close(); } catch (e) {} } };
  }
  /* voie « relais » : se reconnecte toute seule. onState(up, err) */
  function relay(code, role, deliver, onState) {
    const url = relayUrl(); let room = null, up = false, dead = false, timer = null;
    if (!url) { setTimeout(() => onState(false, null), 0); return { up: () => false, send() {}, close() {} }; }
    const set = (v, err) => { up = v; if (!dead) onState(v, err); };
    async function open() {
      if (dead) return;
      try {
        const C = await lib("js/lib/colyseus.js", "Colyseus");
        const client = new C.Client(url);
        const r = role === "host" ? await client.create("fete", { code, role }) : await client.join("fete", { code, role });
        if (dead) { r.leave(); return; }
        room = r;
        r.onMessage("m", deliver);
        if (r.onDrop) r.onDrop(() => set(false));
        if (r.onReconnect) r.onReconnect(() => set(true));
        r.onLeave(() => { if (room !== r) return; room = null; set(false); if (!dead) timer = setTimeout(open, 2000); });
        set(true);
      } catch (err) {
        set(false, err);
        if (!dead && !(role === "host" && /déjà pris|taken/i.test(String(err && err.message)))) timer = setTimeout(open, 3000);
      }
    }
    open();
    return { up: () => up, send(m) { if (up && room) try { room.send("m", m); } catch (e) {} }, close() { dead = true; clearTimeout(timer); try { room && room.leave(); } catch (e) {} room = null; } };
  }
  /* grand écran (ou créateur du salon en ligne). onStatus('connecting'|'online'|'offline'|'taken') */
  function hostNet(code, onStatus) {
    const b = bus(code, "h");
    const rel = relay(code, "host", b.deliver, (v, err) => {
      if (err && /déjà pris|taken/i.test(String(err.message))) return onStatus("taken");
      onStatus(v ? "online" : relayUrl() ? "connecting" : "offline");
    });
    return { on: b.on, send(m) { const s = b.stamp(m); try { b.bc && b.bc.postMessage(s); } catch (e) {} rel.send(s); }, close() { b.close(); rel.close(); } };
  }
  /* manette. onStatus('connecting'|'online'|'noroom'|'lost') */
  function padNet(code, onStatus) {
    const b = bus(code, "p"); const queue = []; let was = false;
    const rel = relay(code, "pad", b.deliver, (v, err) => {
      if (v) { was = true; queue.splice(0).forEach(m => rel.send(m)); return onStatus("online"); }
      if (err && (err.code === 521 || /no rooms? found|introuvable|not found/i.test(String(err.message)))) return onStatus("noroom");
      onStatus(was ? "lost" : "connecting");
    });
    return {
      on: b.on,
      send(m) { const s = b.stamp(m); try { b.bc && b.bc.postMessage(s); } catch (e) {} if (rel.up()) rel.send(s); else if (m.type !== "hb") { queue.push(s); if (queue.length > 50) queue.shift(); } },
      close() { b.close(); rel.close(); }
    };
  }

  /* ====================== contenus ====================== */
  const POLLS = [
    [["Le pire animal de compagnie ?", "The worst pet?"], [["Un pigeon dépressif", "A depressed pigeon"], ["Une moule", "A mussel"], ["Un fantôme allergique", "An allergic ghost"], ["Un grille-pain", "A toaster"]]],
    [["Le super-pouvoir le plus inutile ?", "The most useless superpower?"], [["Parler aux radiateurs", "Talking to radiators"], ["Voler à 2 cm du sol", "Flying 2 cm off the ground"], ["Changer l'eau en eau tiède", "Turning water into lukewarm water"], ["Savoir l'heure à 3 min près", "Knowing the time to within 3 minutes"]]],
    [["Le meilleur prénom pour un dragon ?", "The best name for a dragon?"], [["Gérard", "Gerald"], ["Pistache", "Pistachio"], ["Monsieur Biscotte", "Mister Rusk"], ["Kévin", "Kevin"]]],
    [["Le pire endroit pour un premier rendez-vous ?", "The worst place for a first date?"], [["Chez le dentiste", "At the dentist"], ["Dans un ascenseur en panne", "In a broken lift"], ["À la déchetterie", "At the dump"], ["Au rayon surgelés", "In the frozen food aisle"]]],
    [["Quel légume ferait le meilleur président ?", "Which vegetable would make the best president?"], [["Le poireau", "The leek"], ["La courgette", "The courgette"], ["Le chou romanesco", "Romanesco"], ["La patate", "The potato"]]],
    [["Le bruit le plus insupportable ?", "The most unbearable noise?"], [["Une fourchette sur une assiette", "A fork on a plate"], ["Un canard qui mâche", "A duck chewing"], ["Un ballon qu'on dégonfle", "A balloon deflating"], ["Un voisin qui siffle faux", "A neighbour whistling off-key"]]],
    [["La meilleure excuse pour quitter une fête ?", "The best excuse to leave a party?"], [["Mon poisson rouge m'attend", "My goldfish is waiting"], ["Je dois arroser mon caillou", "I must water my rock"], ["J'ai oublié d'éteindre la lune", "I forgot to switch off the moon"], ["Mon horoscope l'interdit", "My horoscope forbids it"]]],
    [["Le pire parfum de glace ?", "The worst ice cream flavour?"], [["Raclette", "Raclette"], ["Dentifrice", "Toothpaste"], ["Chou de Bruxelles", "Brussels sprout"], ["Pneu neuf", "New tyre"]]],
    [["Qui gagnerait un duel ?", "Who would win a duel?"], [["100 canards", "100 ducks"], ["Un cheval de la taille d'un canard", "A duck-sized horse"], ["Une mamie avec une baguette", "A granny with a baguette"], ["Un pigeon très motivé", "A very motivated pigeon"]]],
    [["Le pire métier ?", "The worst job?"], [["Testeur de coussins péteurs", "Whoopee-cushion tester"], ["Moniteur d'auto-école pour escargots", "Driving instructor for snails"], ["Coiffeur de moutons", "Sheep hairdresser"], ["Gardien de phare dans le désert", "Lighthouse keeper in the desert"]]]
  ];
  const PROMPTS = [
    ["Pourquoi es-tu en retard ? (Ta réponse doit accuser un légume.)", "Why are you late? (Your answer must blame a vegetable.)"],
    ["Invente le nom d'un parfum qui sent la cantine.", "Name a perfume that smells like a school canteen."],
    ["Le pire slogan pour une marque de chaussettes.", "The worst slogan for a sock brand."],
    ["Ce que dirait un pigeon s'il pouvait parler 5 secondes.", "What a pigeon would say if it could talk for 5 seconds."],
    ["Une nouvelle loi absurde pour ton pays.", "A new absurd law for your country."],
    ["Le titre du film sur la vie de ton grille-pain.", "The title of the film about your toaster's life."],
    ["Pourquoi le chat a-t-il démissionné ?", "Why did the cat quit its job?"],
    ["La pire phrase pour commencer un discours de mariage.", "The worst line to open a wedding speech."],
    ["Le nom d'un sport olympique qui n'existe pas (encore).", "The name of an Olympic sport that doesn't exist (yet)."],
    ["Ce que ta plante verte pense vraiment de toi.", "What your houseplant really thinks of you."]
  ];
  /* jeux solo jouables au doigt, en moins de 2 minutes : joués en même temps sur chaque téléphone */
  const SOLO_OK = [2, 14, 18, 23, 55, 56, 61, 63, 64, 65, 68, 69, 70, 72, 74, 75, 82, 84];
  const SOLO_CAP = 100;
  const PTS = [10, 7, 5, 4, 3, 2, 1];
  const RACE_GOAL = 40;

  const EP = {
    race: { ic: "🐌", name: ["Course d'escargots", "Snail race"], how: [`Tapez comme des fous sur votre téléphone. Le premier escargot à ${RACE_GOAL} coups de bave gagne.`, `Tap like mad on your phone. First snail to ${RACE_GOAL} slime strokes wins.`] },
    poll: { ic: "🗳️", name: ["Majorité absurde", "Absurd majority"], how: ["Pas de bonne réponse : votez comme la majorité pour marquer. 3 questions.", "No right answer: vote with the majority to score. 3 questions."] },
    fake: { ic: "🧐", name: ["Vrai ou Bidon ?", "True or Baloney?"], how: ["Un fait réel dont la fin est cachée. Inventez une fausse fin crédible, puis trouvez la vraie. +2 si tu trouves la vraie, +1 par joueur piégé par ta fausse fin.", "A real fact with its ending hidden. Invent a believable fake ending, then find the real one. +2 for finding it, +1 for each player your fake fools."], min: 2 },
    reflex: { ic: "🦆", name: ["Canard ou poulet ?", "Duck or chicken?"], how: ["Regardez votre téléphone. Tapez dès que le 🦆 apparaît. Le 🐔 est un piège ! 3 manches.", "Watch your phone. Tap as soon as the 🦆 shows up. The 🐔 is a trap! 3 rounds."] },
    count: { ic: "🧦", name: ["Combien de chaussettes ?", "How many socks?"], how: ["Des chaussettes s'affichent 4 secondes. Tapez votre estimation, le plus proche gagne. 2 manches.", "Socks appear for 4 seconds. Type your guess, closest wins. 2 rounds."] },
    chrono: { ic: "⏱️", name: ["10 secondes pile", "Exactly 10 seconds"], how: ["Le chrono démarre puis disparaît. Tapez une seule fois quand vous pensez être à 10,00 s.", "The stopwatch starts, then disappears. Tap once when you think it's 10.00 s."] },
    bomb: { ic: "🥔", name: ["Patate chaude", "Hot potato"], how: ["Si tu as la patate, TAPE pour la refiler à quelqu'un ! Elle explose au hasard. Le dernier survivant gagne.", "If you've got the potato, TAP to pass it on! It blows up at random. Last survivor wins."], min: 2 },
    excuse: { ic: "🙊", name: ["L'excuse bidon", "The lame excuse"], how: ["Une question idiote. Chacun écrit sa réponse en secret, puis tout le monde vote pour la meilleure (pas la sienne).", "A silly question. Everyone secretly writes an answer, then everyone votes for the best one (not their own)."], min: 3 },
    solo: { ic: "📱", name: ["Même jeu pour tous", "Same game for all"], how: ["Chacun joue au même jeu de la Fabrique sur son téléphone, avec le même tirage. Le meilleur score gagne.", "Everyone plays the same Factory game on their phone, with the same draw. Best score wins."] }
  };

  /* ====================== arbitre (grand écran ou créateur du salon) ====================== */
  let HOST = null;
  function Host(mode) {
    const H = { mode, code: newCode(), players: new Map(), st: { ph: "lobby" }, k: 0, status: "connecting", answers: new Map(), waiter: null, len: store.get("fete_len", 1), solo: store.get("fete_solo", true), busy: false, live: null, ui: () => {}, local: null, dead: false, timers: [] };
    const now = () => Date.now();
    H.active = () => [...H.players.values()].filter(p => now() - p.seen < 15000);
    H.plist = () => [...H.players.values()].map(p => ({ id: p.id, name: p.name, em: p.em, score: p.score, on: now() - p.seen < 15000, ok: H.answers.has(p.id) }));
    H.msg = () => ({ type: "st", app: "fab", st: H.st, pl: H.plist(), mode: H.mode, code: H.code });
    H.bcast = () => { if (H.dead) return; const m = H.msg(); H.net && H.net.send(m); H.local && H.local(m); H.ui(); };
    H.set = st => { H.st = { ...st, k: ++H.k }; H.t0 = now(); H.answers = new Map(); H.bcast(); };
    H.recv = m => {
      if (H.dead || !m || !m.id) return;
      const id = String(m.id).slice(0, 24);
      let p = H.players.get(id);
      if (m.type === "join") {
        const name = clean(m.name, 16) || T("Joueur", "Player"); const taken = new Set([...H.players.values()].filter(q => q.id !== id).map(q => q.em));
        const em = PEM.includes(m.em) && !taken.has(m.em) ? m.em : (PEM.find(e => !taken.has(e)) || PEM[0]);
        if (!p) { if (H.players.size >= 16) return; p = { id, score: 0 }; H.players.set(id, p); beep(700, .06); }
        p.name = name; p.em = em; p.seen = now(); H.bcast(); return;
      }
      if (!p) return;
      p.seen = now();
      if (m.type === "in" && m.k === H.st.k) {
        m.v = typeof m.v === "number" ? (isFinite(m.v) ? m.v : null) : typeof m.v === "string" ? clean(m.v, 100) : null;
        if (H.live) { H.live(p, m.v); return; }
        if (!H.st.ask || H.answers.has(id)) return;
        H.answers.set(id, { v: m.v, t: now() - H.t0 }); H.bcast(); H.check();
      }
    };
    H.check = () => { if (H.waiter && H.active().every(p => H.answers.has(p.id)) && H.answers.size) H.waiter(); };
    /* pose une question à tout le monde ; se termine quand tous ont répondu ou au bout de ms */
    H.ask = (st, ms) => new Promise(res => {
      H.set({ ...st, ask: true, ms });
      const k = H.k; let done = false;
      const fin = () => { if (done || H.k !== k) return; done = true; clearTimeout(tm); H.waiter = null; res(new Map(H.answers)); };
      const tm = setTimeout(fin, ms); H.timers.push(tm);
      H.waiter = fin;
    });
    H.show = (st, ms) => new Promise(r => { H.set({ ...st, ms }); const tm = setTimeout(r, ms); H.timers.push(tm); });
    H.wait = ms => new Promise(r => { const tm = setTimeout(r, ms); H.timers.push(tm); });
    H.open = () => {
      H.net && H.net.close();
      H.net = hostNet(H.code, s => {
        if (s === "taken") { H.code = newCode(); return H.open(); }
        H.status = s; H.ui();
      });
      H.net.on(m => { if (m.d === "p") H.recv(m); });
    };
    H.open();
    H.beat = setInterval(() => H.bcast(), 3000);
    H.close = () => { H.dead = true; clearInterval(H.beat); H.timers.forEach(clearTimeout); H.net && H.net.close(); H.waiter = null; H.live = null; };
    H.board = () => [...H.players.values()].sort((a, b) => b.score - a.score).map(p => ({ id: p.id, name: p.name, em: p.em, score: p.score }));
    /* points selon le classement : raw = Map id → valeur (plus grand = mieux), null = n'a pas joué */
    H.award = raw => {
      const ent = [...raw.entries()].filter(([, v]) => v != null && isFinite(v)).sort((a, b) => b[1] - a[1]);
      const gains = new Map(); let rank = 0;
      ent.forEach(([id, v], i) => { if (i > 0 && v !== ent[i - 1][1]) rank = i; const pts = PTS[rank] ?? 1; gains.set(id, pts); const p = H.players.get(id); if (p) p.score += pts; });
      return gains;
    };
    return H;
  }

  /* ---------- déroulé d'une soirée ---------- */
  function program(H) {
    const n = H.active().length, len = [4, 6, 9][H.len] || 6;
    // pour tester : ?ep=race,bomb,solo avant le # impose le programme
    const forced = (qp("ep") || "").split(",").filter(k => EP[k]); if (forced.length) return forced;
    let pool = Object.keys(EP).filter(k => k !== "solo" && n >= (EP[k].min || 1));
    pool = shuf(pool);
    const out = pool.slice(0, len);
    if (H.solo) { const nSolo = len >= 6 ? 2 : 1; for (let i = 0; i < nSolo; i++) out.splice(Math.min(out.length, 1 + i * 3 + rin(0, 1)), 0, "solo"); }
    return out.slice(0, len);
  }
  async function playParty(H) {
    if (H.busy) return; H.busy = true;
    H.players.forEach(p => p.score = 0);
    const list = program(H); const usedSolo = new Set();
    try {
      for (let i = 0; i < list.length && !H.dead; i++) {
        const id = list[i], e = EP[id];
        await H.show({ ph: "intro", ep: id, i: i + 1, n: list.length }, 6500);
        const raw = await EPLAY[id](H, usedSolo);
        if (H.dead) return;
        const gains = H.award(raw.vals);
        await H.show({ ph: "res", ep: id, title: raw.title || "", lines: raw.lines || [], gains: [...gains.entries()], board: H.board(), last: i === list.length - 1 }, 7500);
      }
      if (H.dead) return;
      if (H.mode === "fete") addLeague(H.board().map(p => ({ name: p.name, em: p.em, score: p.score })));
      H.set({ ph: "end", board: H.board() }); yay();
    } finally { H.busy = false; H.live = null; }
  }
  /* nom en texte brut (échappé à l'affichage) ; les lignes de résultats utilisent **gras** */
  const nm = (H, id) => { const p = H.players.get(id); return p ? `${p.em} ${p.name}` : "?"; };
  const fmt = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");

  const EPLAY = {
    async race(H) {
      const prog = new Map(), fin = new Map(); const t0 = Date.now();
      let done;
      const over = new Promise(r => done = r);
      H.live = (p, v) => {
        const c = Math.min(RACE_GOAL, Math.max(prog.get(p.id) || 0, +v || 0)); prog.set(p.id, c);
        if (c >= RACE_GOAL && !fin.has(p.id)) { fin.set(p.id, Date.now() - t0); boing(); if (fin.size >= Math.min(3, H.active().length)) done(); }
        H.raceProg = prog; H.ui(); throttleBcast(H);
      };
      H.raceProg = prog;
      H.set({ ph: "tap", goal: RACE_GOAL, ms: 25000, prog: [] });
      const tm = setTimeout(() => done(), 25000); H.timers.push(tm);
      await over; clearTimeout(tm); H.live = null;
      const vals = new Map();
      H.players.forEach(p => { const f = fin.get(p.id); const c = prog.get(p.id); vals.set(p.id, f != null ? 1e6 - f : c ? c : null); });
      const ord = [...vals.entries()].filter(x => x[1] != null).sort((a, b) => b[1] - a[1]);
      return { vals, title: T("Arrivée de la course", "Race finish"), lines: ord.slice(0, 5).map(([id], i) => `${["🥇", "🥈", "🥉"][i] || "🐌"} ${nm(H, id)} ${fin.has(id) ? `· ${(fin.get(id) / 1000).toFixed(1)} s` : `· ${prog.get(id)}/${RACE_GOAL}`}`) };
    },
    async poll(H) {
      const vals = new Map(); H.players.forEach(p => vals.set(p.id, 0)); const lines = [];
      const qs = sample(POLLS, 3);
      for (let r = 0; r < qs.length && !H.dead; r++) {
        const [q, opts] = qs[r];
        const ans = await H.ask({ ph: "choose", q: T(q), opts: opts.map(o => T(o)), r: r + 1, of: qs.length }, 15000);
        const cnt = opts.map(() => 0); ans.forEach(a => { if (cnt[a.v] != null) cnt[a.v]++; });
        const best = Math.max(...cnt);
        if (best > 0) ans.forEach((a, id) => { if (cnt[a.v] === best) vals.set(id, (vals.get(id) || 0) + 1); });
        await H.show({ ph: "reveal", q: T(q), bars: opts.map((o, i) => ({ t: T(o), n: cnt[i], win: cnt[i] === best && best > 0 })) }, 4500);
        lines.push(`${T(q)} → **${opts.map((o, i) => cnt[i] === best && best > 0 ? T(o) : null).filter(Boolean).join(" / ") || "—"}**`);
      }
      return { vals, title: T("La majorité a parlé", "The majority has spoken"), lines };
    },
    async fake(H) {
      const vals = new Map(); H.players.forEach(p => vals.set(p.id, 0)); const lines = [];
      const facts = sample(typeof FACTS !== "undefined" ? FACTS : [], 2);
      for (let r = 0; r < facts.length && !H.dead; r++) {
        const q = T(facts[r][0]), truth = T(facts[r][1]);
        const fakes = await H.ask({ ph: "text", q: "🧐 " + q, hint: T("Invente une fausse fin crédible…", "Invent a believable fake ending…"), r: r + 1, of: facts.length }, 60000);
        const norm = s => String(s).toLowerCase().replace(/[^a-z0-9à-ÿ]/g, "");
        const opts = [{ t: truth, own: [], real: true }];
        fakes.forEach((a, id) => {
          const t = clean(a.v, 80); if (!t) return;
          if (norm(t) === norm(truth)) { vals.set(id, (vals.get(id) || 0) + 3); return; }
          const o = opts.find(x => norm(x.t) === norm(t)); if (o) o.own.push(id); else opts.push({ t, own: [id] });
        });
        const sh = shuf(opts);
        const votes = await H.ask({ ph: "choose", q: "🧐 " + q, opts: sh.map(o => o.t), own: sh.map(o => o.own), sub: T("Laquelle est la VRAIE fin ?", "Which one is the REAL ending?") }, 30000);
        const fooled = sh.map(() => []);
        votes.forEach((a, id) => { const o = sh[a.v]; if (!o) return; if (o.real) vals.set(id, (vals.get(id) || 0) + 2); else { fooled[a.v].push(id); o.own.forEach(w => { if (w !== id) vals.set(w, (vals.get(w) || 0) + 1); }); } });
        await H.show({ ph: "reveal", q: "🧐 " + q, bars: sh.map((o, i) => ({ t: o.t, n: [...votes.values()].filter(a => a.v === i).length, win: o.real, by: o.own.map(id => nm(H, id)).join(", ") })) }, 7000);
        lines.push(`${q} **${truth}**`);
      }
      return { vals, title: T("Les vraies fins", "The real endings"), lines };
    },
    async reflex(H) {
      const tot = new Map();
      for (let r = 0; r < 3 && !H.dead; r++) {
        const wait = rin(1800, 4500), decoy = rnd() < .5 ? rin(700, wait - 600) : 0;
        const ans = await H.ask({ ph: "reflex", wait, decoy, r: r + 1, of: 3 }, wait + 4500);
        H.players.forEach(p => { const a = ans.get(p.id); const v = a && a.v > 0 ? Math.min(+a.v, 2500) : 2500; if (ans.size) tot.set(p.id, (tot.get(p.id) || 0) + v); });
        await H.wait(600);
      }
      const vals = new Map(); tot.forEach((v, id) => vals.set(id, -v));
      const ord = [...tot.entries()].sort((a, b) => a[1] - b[1]);
      return { vals, title: T("Les plus rapides", "The fastest"), lines: ord.slice(0, 5).map(([id, v], i) => `${["🥇", "🥈", "🥉"][i] || "🦆"} ${nm(H, id)} · ${Math.round(v / 3)} ms ${T("en moyenne", "on average")}`) };
    },
    async count(H) {
      const tot = new Map(); const lines = [];
      for (let r = 0; r < 2 && !H.dead; r++) {
        const n = rin(12, 34), d = rin(5, 14);
        // une case par objet (grille 8×6, avec un peu de désordre) pour qu'ils ne se chevauchent pas
        const cells = shuf([...Array(48).keys()]);
        const items = shuf([...Array(n).fill(0), ...Array(d).fill(1)]).map((k, i) => { const c = cells[i]; return [k, Math.round(((c % 8) + .5) * 12.5 + rnd() * 5 - 2.5), Math.round((Math.floor(c / 8) + .5) * 16.6 + rnd() * 6 - 3), Math.round(rnd() * 50 - 25)]; });
        const ans = await H.ask({ ph: "num", q: T("Combien de 🧦 ? (Pas les 🧤 !)", "How many 🧦? (Not the 🧤!)"), items, showMs: 4000, r: r + 1, of: 2 }, 20000);
        ans.forEach((a, id) => { const v = Math.abs((+a.v || 0) - n) / n; tot.set(id, (tot.get(id) || 0) + v); });
        H.players.forEach(p => { if (!ans.has(p.id) && ans.size) tot.set(p.id, (tot.get(p.id) || 0) + 2); });
        await H.show({ ph: "reveal", q: T(`Il y avait ${n} 🧦`, `There were ${n} 🧦`), bars: [...ans.entries()].sort((a, b) => Math.abs(a[1].v - n) - Math.abs(b[1].v - n)).map(([id, a]) => ({ t: `${nm(H, id)} : ${+a.v || 0}`, n: null, win: +a.v === n })) }, 5000);
        lines.push(T(`Manche ${r + 1} : ${n} chaussettes`, `Round ${r + 1}: ${n} socks`));
      }
      const vals = new Map(); tot.forEach((v, id) => vals.set(id, -v));
      return { vals, title: T("Les meilleurs yeux", "The sharpest eyes"), lines };
    },
    async chrono(H) {
      const ans = await H.ask({ ph: "chrono", show: 3000 }, 25000);
      const vals = new Map(); ans.forEach((a, id) => { if (a.v > 0) vals.set(id, -Math.abs(a.v - 10000)); });
      const ord = [...ans.entries()].filter(x => x[1].v > 0).sort((a, b) => Math.abs(a[1].v - 10000) - Math.abs(b[1].v - 10000));
      return { vals, title: T("Le plus proche de 10,00 s", "Closest to 10.00 s"), lines: ord.map(([id, a], i) => `${["🥇", "🥈", "🥉"][i] || "⏱️"} ${nm(H, id)} · ${(a.v / 1000).toFixed(2)} s`) };
    },
    async bomb(H) {
      let alive = H.active().map(p => p.id); const out = [];
      while (alive.length > 1 && !H.dead) {
        let holder = pick(alive); const fuse = rin(5000, 13000); const t0 = Date.now();
        const passTo = from => { const others = alive.filter(x => x !== from); return pick(others); };
        H.live = (p, v) => { if (p.id !== holder || Date.now() - t0 > fuse) return; holder = passTo(holder); beep(rin(500, 900), .05); H.set({ ph: "bomb", holder, alive, out }); };
        H.set({ ph: "bomb", holder, alive, out });
        await H.wait(fuse); H.live = null; if (H.dead) break;
        fail(); out.unshift(holder); alive = alive.filter(x => x !== holder);
        await H.show({ ph: "boom", who: holder, alive, out }, 2500);
        alive = alive.filter(id => H.players.has(id));
      }
      const order = [...alive, ...out]; const vals = new Map(); order.forEach((id, i) => vals.set(id, order.length - i));
      return { vals, title: T("Survivants de la patate", "Potato survivors"), lines: order.slice(0, 5).map((id, i) => `${i === 0 ? "👑" : "💥"} ${nm(H, id)}`) };
    },
    async excuse(H) {
      const q = T(pick(PROMPTS));
      const txt = await H.ask({ ph: "text", q: "🙊 " + q, hint: T("Ta réponse la plus idiote…", "Your silliest answer…") }, 60000);
      const opts = []; txt.forEach((a, id) => { const t = clean(a.v, 100); if (t) opts.push({ t, own: [id] }); });
      const vals = new Map(); H.players.forEach(p => vals.set(p.id, 0));
      if (opts.length < 2) return { vals, title: T("Pas assez de réponses", "Not enough answers"), lines: [] };
      const sh = shuf(opts);
      const votes = await H.ask({ ph: "choose", q: "🙊 " + q, opts: sh.map(o => o.t), own: sh.map(o => o.own), sub: T("Votez pour la meilleure (pas la vôtre)", "Vote for the best (not yours)") }, 30000);
      const cnt = sh.map(() => 0); votes.forEach(a => { if (cnt[a.v] != null) cnt[a.v]++; });
      sh.forEach((o, i) => o.own.forEach(id => vals.set(id, cnt[i])));
      await H.show({ ph: "reveal", q: "🙊 " + q, bars: sh.map((o, i) => ({ t: o.t, n: cnt[i], win: cnt[i] === Math.max(...cnt) && cnt[i] > 0, by: o.own.map(id => nm(H, id)).join(", ") })) }, 7000);
      return { vals, title: T("Les meilleures réponses", "The best answers"), lines: [] };
    },
    async solo(H, used) {
      const choices = SOLO_OK.filter(n => !used.has(n) && GAMES.some(g => g.n === n));
      const n = pick(choices.length ? choices : SOLO_OK); used.add(n);
      const g = GAMES.find(x => x.n === n); const seed = newSeed();
      H.soloG = g;
      const ans = await H.ask({ ph: "solo", n, seed, lv: 2, cap: SOLO_CAP }, (SOLO_CAP + 40) * 1000);
      const vals = new Map(); const low = !!g.low;
      ans.forEach((a, id) => { if (a.v != null && isFinite(+a.v)) vals.set(id, low ? -a.v : +a.v); });
      const ord = [...ans.entries()].filter(x => x[1].v != null).sort((a, b) => low ? a[1].v - b[1].v : b[1].v - a[1].v);
      const u = g.unit ? " " + T(g.unit) : "";
      return { vals, title: `${g.icon} ${T(g.name)}`, lines: ord.slice(0, 6).map(([id, a], i) => `${["🥇", "🥈", "🥉"][i] || "▫️"} ${nm(H, id)} · ${a.v}${u}`) };
    }
  };
  let thr = 0;
  function throttleBcast(H) { const t = Date.now(); if (t - thr < 150) return; thr = t; H.st = { ...H.st, prog: [...(H.raceProg || new Map()).entries()] }; const m = H.msg(); H.net && H.net.send(m); H.local && H.local(m); }

  /* ====================== affichage ====================== */
  const epName = id => EP[id] ? `${EP[id].ic} ${esc(T(EP[id].name))}` : "";
  function frame(title, sub) {
    cleanup(); unseedRandom(); S.cur = null; S.partySolo = null;
    $("#app").innerHTML = `<header class="gbar" style="--gc:#ffd23f">${btn("back", "←", "small alt round")}<div class="gbar-t"><span class="gbar-ic">${title.ic}</span><span class="gbar-name">${esc(title.t)}</span></div>${langHtml()}</header><main id="stage" class="party"></main>${sub ? `<p class="foot">${sub}</p>` : ""}`;
    on("back", () => { location.hash = ""; }); bindLang();
    document.title = `${title.t} · ${T("La Fabrique d'Absurdités", "The Absurdity Factory")}`;
    if (typeof sndUi === "function") try { sndUi(); } catch (e) {} // bouton son (js/son.js)
  }
  /* musique (js/son.js) : sur le grand écran et en ligne ; pas sur les manettes de la fête (sinon 8 téléphones jouent en même temps) */
  const music = on => { try { if (typeof Music !== "undefined") Music.play(on ? "hub" : null); } catch (e) {} };
  const chipsHtml = (pl, opt = {}) => `<div class="scores pl">${pl.map(p => `<span class="chip ${p.ok ? "on" : ""} ${p.on === false ? "off" : ""} ${opt.me === p.id ? "me" : ""}"><span class="em">${esc(p.em)}</span>${esc(p.name)}${opt.score ? ` <span class="sc">${p.score}</span>` : ""}${p.ok ? " ✓" : ""}</span>`).join("")}</div>`;
  const boardHtml = (b, me) => `<div class="list">${b.map((p, i) => `<div class="kv ${p.id === me ? "me" : ""}"><span>${["🥇", "🥈", "🥉"][i] || `${i + 1}.`} ${esc(p.em)} ${esc(p.name)}</span><b>${+p.score} pts</b></div>`).join("")}</div>`;
  const timerBar = (ms, since = 0) => +ms ? `<div class="pbar"><i style="animation-duration:${Math.max(0, +ms - since)}ms"></i></div>` : "";
  function socksHtml(items) { return `<div class="socks">${(items || []).map(([k, x, y, r]) => `<span style="left:${+x}%;top:${+y}%;transform:rotate(${+r}deg)">${k ? "🧤" : "🧦"}</span>`).join("")}</div>`; }
  function revealHtml(st) {
    return `<p class="big-t">${esc(st.q)}</p><div class="list bars">${st.bars.map(b => `<div class="bar ${b.win ? "win" : ""}"><span>${esc(b.t)}${b.by ? `<small> · ${T("par", "by")} ${esc(b.by)}</small>` : ""}</span>${b.n != null ? `<b>${+b.n}</b>` : ""}</div>`).join("")}</div>`;
  }
  /* contenu central commun (grand écran) */
  function tvBody(H) {
    const st = H.st, pl = H.plist(), since = Date.now() - H.t0;
    switch (st.ph) {
      case "intro": { const e = EP[st.ep]; return `<div class="card stack center pop"><p class="eyebrow">${T("Épreuve", "Round")} ${st.i}/${st.n}</p><div class="huge bob">${e.ic}</div><h2 class="big-t">${esc(T(e.name))}</h2><p class="party-how">${T(e.how)}</p>${timerBar(st.ms, since)}</div>`; }
      case "tap": { const prog = new Map(H.raceProg || []); return `<div class="card stack"><p class="big-t center">🐌 ${T("TAPEZ !", "TAP!")}</p><div class="lanes">${pl.map(p => { const c = prog.get(p.id) || 0; return `<div class="lane"><span class="ln">${p.em} ${esc(p.name)}</span><div class="track"><span class="snail" style="left:${c / RACE_GOAL * 92}%">🐌</span><span class="flag">🏁</span></div></div>`; }).join("")}</div>${timerBar(st.ms, since)}</div>`; }
      case "choose": return `<div class="card stack"><p class="eyebrow">${st.r ? `${st.r}/${st.of}` : ""} ${st.sub ? esc(st.sub) : ""}</p><p class="big-t">${esc(st.q)}</p><div class="opts">${st.opts.map((o, i) => `<div class="opt tvopt"><b>${"ABCDEFGHIJKLMNOP"[i]}</b> ${esc(o)}</div>`).join("")}</div><p class="muted center">📱 ${T("Répondez sur vos téléphones", "Answer on your phones")}</p>${timerBar(st.ms, since)}</div>`;
      case "text": return `<div class="card stack center"><p class="big-t">${esc(st.q)}</p><p class="muted">✍️ ${T("Écrivez votre réponse sur votre téléphone. Personne ne voit rien.", "Write your answer on your phone. Nobody sees a thing.")}</p>${timerBar(st.ms, since)}</div>`;
      case "num": return `<div class="card stack center"><p class="big-t">${esc(st.q)}</p>${since < st.showMs ? socksHtml(st.items) : `<div class="huge">🤔</div><p class="muted">📱 ${T("Tapez votre estimation sur votre téléphone", "Type your guess on your phone")}</p>`}${timerBar(st.ms, since)}</div>`;
      case "reflex": return `<div class="card stack center"><p class="eyebrow">${st.r}/${st.of}</p><div class="huge">📱</div><p class="big-t">${T("Les yeux sur vos téléphones ! Tapez quand le 🦆 apparaît.", "Eyes on your phones! Tap when the 🦆 shows up.")}</p></div>`;
      case "chrono": return `<div class="card stack center"><div class="huge">⏱️</div><p class="big-t">${T("Sur vos téléphones : une seule tape à 10,00 s.", "On your phones: one tap at 10.00 s.")}</p>${timerBar(st.ms, since)}</div>`;
      case "bomb": return `<div class="card stack center"><div class="huge shake">🥔</div><p class="big-t">${T("La patate est chez", "The potato is with")} ${esc(nm(H, st.holder))}</p><p class="muted">${T("Encore en vie", "Still alive")} : ${esc(st.alive.map(id => nm(H, id)).join(" · "))}</p></div>`;
      case "boom": return `<div class="card stack center pop"><div class="huge">💥</div><p class="big-t">${esc(nm(H, st.who))} ${T("a explosé !", "blew up!")}</p></div>`;
      case "solo": { const g = GAMES.find(x => x.n === st.n); const done = [...H.answers.entries()]; return `<div class="card stack center"><p class="eyebrow">📱 ${T("Chacun sur son téléphone", "Everyone on their phone")}</p><div class="huge bob">${g.icon}</div><h2 class="big-t">${esc(T(g.name))}</h2><p class="party-how">${T(g.how)}</p><p class="muted">${T(`Même tirage pour tous. ${SOLO_CAP} secondes maximum.`, `Same draw for everyone. ${SOLO_CAP} seconds max.`)}</p>${done.length ? `<div class="list">${done.map(([id, a]) => `<div class="kv"><span>${esc(nm(H, id))}</span><b>${a.v == null ? "—" : esc(a.v)}</b></div>`).join("")}</div>` : ""}${timerBar(st.ms, since)}</div>`; }
      case "reveal": return `<div class="card stack">${revealHtml(st)}</div>`;
      case "res": return `<div class="card stack"><p class="eyebrow">${epName(st.ep)}</p><h2 class="big-t">${esc(st.title)}</h2>${st.lines.length ? `<div class="list res-lines">${st.lines.map(l => `<div>${fmt(l)}</div>`).join("")}</div>` : ""}<p class="label">${T("Classement", "Standings")}</p>${boardHtml(st.board)}</div>`;
      case "end": return `<div class="card stack center pop"><div class="huge">🏆</div><h2 class="big-t">${st.board[0] ? `${esc(st.board[0].em)} ${esc(st.board[0].name)} ${T("gagne la soirée !", "wins the party!")}` : ""}</h2>${boardHtml(st.board)}</div>`;
    }
    return "";
  }

  /* ---------- page Mode Fête (grand écran) ---------- */
  function showFete() {
    if (HOST && HOST.mode !== "fete") { HOST.close(); HOST = null; }
    if (!HOST) HOST = Host("fete");
    const H = HOST; H.local = null;
    frame({ ic: "🎉", t: T("Mode Fête", "Party mode") }, T("Les téléphones scannent le QR code : ils deviennent des manettes. Wi-Fi ou 4G/5G, peu importe.", "Phones scan the QR code and become controllers. Wi-Fi or 4G/5G, either works."));
    music(true);
    loadQR().then(() => H.ui()).catch(() => {});
    let lastK = -1, lobSig = "";
    H.ui = () => {
      const st = $("#stage"); if (!st || !st.classList.contains("party") || HOST !== H) return;
      const pl = H.plist(), url = joinUrl(H.code);
      const qr = window.qrcode ? qrSvg(url) : "";
      const stat = { connecting: ["⏳", T("Ouverture du salon…", "Opening the room…")], online: ["🟢", T("Salon ouvert", "Room open")], offline: ["🔴", T("Relais injoignable : seuls les onglets de ce navigateur peuvent se connecter.", "Relay unreachable: only tabs in this browser can connect.")] }[H.status] || ["⏳", ""];
      if (H.st.ph === "lobby") {
        const n = H.active().length;
        const nsig = [H.st.k, H.code, H.status, !!qr, n, JSON.stringify(pl.map(p => [p.id, p.name, p.em, p.on]))].join("|");
        if (nsig === lobSig) return; lobSig = nsig;
        st.innerHTML = enFix(`<div class="party-lobby">
          <div class="card stack center qrcard"><p class="eyebrow">${T("Scannez pour jouer", "Scan to play")}</p><div class="qr">${qr || `<div class="huge">⏳</div>`}</div>
            <p class="code">${H.code}</p><p class="muted small-url">${esc(url.replace(/^https?:\/\//, ""))}</p><p class="status">${stat[0]} ${stat[1]}</p></div>
          <div class="card stack"><h2 class="big-t">${T("Qui est là ?", "Who's here?")}</h2>
            ${pl.length ? chipsHtml(pl) : `<p class="muted">${T("En attente des téléphones… Scannez le QR code avec l'appareil photo.", "Waiting for phones… Scan the QR code with the camera.")}</p>`}
            <div class="lvpick"><span class="label">${T("Durée de la soirée", "Party length")}</span><div class="row center">${["4", "6", "9"].map((x, i) => `<button class="lvb" data-flen="${i}" aria-pressed="${H.len === i}"><b>${["🐇", "🚶", "🐢"][i]}</b><small>${x} ${T("épreuves", "rounds")}</small></button>`).join("")}</div></div>
            <label class="row chk"><input type="checkbox" id="fsolo" ${H.solo ? "checked" : ""}> ${T("Inclure des jeux de la Fabrique joués sur chaque téléphone", "Include Factory games played on each phone")}</label>
            ${btn("fgo", n >= 2 ? "▶ " + T("Lancer la soirée", "Start the party") : T("Il faut au moins 2 joueurs", "Need at least 2 players"), "big go-btn")}
          </div></div>`);
        const gb = $("#fgo"); if (gb) gb.disabled = n < 2;
        onAll("[data-flen]", el => { H.len = +el.dataset.flen; store.set("fete_len", H.len); H.ui(); });
        on("fsolo", () => { H.solo = $("#fsolo").checked; store.set("fete_solo", H.solo); }, "change");
        on("fgo", () => { boing(); wakeLock(); playParty(H); });
        lastK = H.st.k; return;
      }
      lobSig = "";
      // en jeu : petite bande avec le code + QR (les retardataires peuvent encore entrer), puis l'épreuve
      const top = `<div class="party-top"><div class="mini-qr">${qr}</div><div><p class="eyebrow">${T("Rejoindre", "Join")} : <b class="code-s">${H.code}</b></p>${chipsHtml(pl, { score: true })}</div></div>`;
      if (H.st.k !== lastK) {
        st.innerHTML = enFix(top + tvBody(H) + (H.st.ph === "end" ? `<div class="row center">${btn("frev", "↻ " + T("Revanche", "Rematch"), "big mint")}${btn("flob", T("Retour au salon", "Back to lobby"), "alt")}</div>` : ""));
        on("frev", () => { boing(); playParty(H); });
        on("flob", () => { H.set({ ph: "lobby" }); });
        lastK = H.st.k;
      } else {
        // mises à jour rapides sans tout redessiner
        const tp = st.querySelector(".party-top"); if (tp) tp.outerHTML = top;
        const body = tvBody(H); const tmp = document.createElement("div"); tmp.innerHTML = enFix(body);
        if (H.st.ph === "tap") { const nl = tmp.querySelector(".lanes"), ol = st.querySelector(".lanes"); if (nl && ol) ol.replaceWith(nl); }
        else if (H.st.ph === "solo") { const nl = tmp.querySelector(".list"), card = st.querySelector(".card"); const ol = card && card.querySelector(".list"); if (nl) { if (ol) ol.replaceWith(nl); else card && card.insertBefore(nl, card.querySelector(".pbar")); } }
      }
    };
    H.ui();
  }
  let wl = null;
  function wakeLock() { try { if (navigator.wakeLock && !wl) navigator.wakeLock.request("screen").then(l => { wl = l; l.addEventListener("release", () => wl = null); }).catch(() => {}); } catch (e) {} }

  /* ====================== manette (téléphone) ====================== */
  let PAD = null;
  const myId = () => { let id = store.get("pid", ""); if (!id) { id = "p" + rnd().toString(36).slice(2, 10); store.set("pid", id); } return id; };
  function Pad(code, hostLocal) {
    const P = { code, id: myId(), name: nick(), em: store.get("pem", "") || pick(PEM), st: null, pl: [], mode: "fete", status: "connecting", joined: false, sent: new Map(), lastK: -1, seenAt: 0, net: null, hostLocal };
    P.send = m => { m = { ...m, id: P.id }; if (hostLocal) hostLocal.recv(m); else P.net && P.net.send(m); };
    P.recv = m => {
      if (m.type !== "st" || m.app !== "fab") return;
      if (!P.st || !m.st || P.st.k !== m.st.k) P.kAt = Date.now();
      if ((m.mode || "fete") !== P.mode && !S.partySolo) music(m.mode === "online");
      P.st = m.st; P.pl = m.pl || []; P.mode = m.mode || "fete"; P.seenAt = Date.now(); P.hostSeen = true;
      const me = P.pl.find(p => p.id === P.id); if (me && me.em !== P.em) P.em = me.em;
      if (P.joined && !P.pl.some(p => p.id === P.id)) P.send({ type: "join", name: P.name, em: P.em });
      P.ui();
    };
    if (!hostLocal) {
      P.net = padNet(code, s => { P.status = s; if (s === "online" && P.joined) P.send({ type: "join", name: P.name, em: P.em }); P.ui(); });
      P.net.on(m => { if (m.d === "h") P.recv(m); });
    }
    P.hb = setInterval(() => { if (P.joined) P.send({ type: "hb" }); }, 4000);
    P.close = () => { clearInterval(P.hb); P.net && P.net.close(); };
    P.join = () => { P.joined = true; store.set("nick", P.name); store.set("pem", P.em); P.send({ type: "join", name: P.name, em: P.em }); P.ui(); };
    P.answer = (k, v) => { P.sent.set(k, v); P.send({ type: "in", k, v }); };
    P.ui = () => {};
    return P;
  }
  function showPad(code) {
    if (PAD && PAD.code !== code) { PAD.close(); PAD = null; }
    if (HOST && HOST.mode === "online" && HOST.code === code) return showOnline();
    if (HOST) { HOST.close(); HOST = null; }
    if (!PAD) PAD = Pad(code, null);
    padView(PAD, { ic: "📱", t: T("Salon", "Room") + " " + code });
  }
  /* vue manette, aussi utilisée par le créateur d'un salon en ligne (avec en plus les commandes de l'hôte) */
  function padView(P, title, H) {
    frame(title); music(!!H || P.mode === "online");
    P.lastK = -1;
    const stage = () => { const s = $("#stage"); return s && s.classList.contains("party") ? s : null; };
    let sig = "";
    P.ui = () => {
      if (S.partySolo || S.cur) return; // un jeu solo est en cours sur ce téléphone
      const s = stage(); if (!s) return;
      if (!P.joined) { if (!$("#pjoin")) joinForm(P, s, H); else if (!H) { const sb = s.querySelector(".pstatus"); if (sb) sb.outerHTML = statusHtml(P); } sig = ""; return; }
      const st = P.st;
      const status = !H && P.status !== "online" && !(P.hostSeen && Date.now() - P.seenAt < 8000) ? statusHtml(P) : "";
      if (!st) { s.innerHTML = enFix(`<div class="card stack center"><div class="huge bob">📡</div><p class="big-t">${T("Connexion au salon…", "Connecting to the room…")}</p>${status}</div>`); P.lastK = -1; return; }
      const plSig = JSON.stringify(P.pl.map(p => [p.id, p.name, p.em, p.ok, p.on, p.score]));
      const nsig = st.k + "|" + (H ? H.status + H.code + H.active().length : "") + (st.ph === "lobby" ? plSig : "");
      if (st.k === P.lastK && nsig === sig) {
        const c = s.querySelector(".pl-wrap"); if (c) c.innerHTML = enFix(chipsHtml(P.pl, { me: P.id, score: st.ph !== "lobby" }));
        const sb = s.querySelector(".pstatus"); if (sb) sb.outerHTML = status || `<div class="pstatus"></div>`;
        return;
      }
      const wasOpen = !!(s.querySelector(".invite details") || {}).open;
      P.lastK = st.k; sig = nsig;
      s.innerHTML = enFix(padBody(P, st, H) + `<div class="pl-wrap">${chipsHtml(P.pl, { me: P.id, score: st.ph !== "lobby" })}</div>` + (status || `<div class="pstatus"></div>`));
      if (wasOpen) { const d = s.querySelector(".invite details"); if (d) d.open = true; }
      bindPad(P, st, H);
    };
    P.ui();
  }
  function statusHtml(P) {
    const m = { connecting: ["⏳", T("Connexion…", "Connecting…")], noroom: ["🤷", T(`Aucun salon ouvert avec le code ${P.code}. Vérifie le code sur le grand écran.`, `No room open with code ${P.code}. Check the code on the big screen.`)], lost: ["📡", T("Connexion perdue, on réessaie…", "Connection lost, retrying…")], online: ["⏳", T("En attente de l'écran…", "Waiting for the screen…")] }[P.status] || ["⏳", ""];
    return `<div class="pstatus banner">${m[0]} ${m[1]}</div>`;
  }
  function joinForm(P, s, H) {
    s.innerHTML = enFix(`<div class="card stack">
      <p class="eyebrow">${H ? T("Ton salon en ligne", "Your online room") : T("Salon", "Room") + " " + P.code}</p>
      <h2 class="big-t">${T("Comment tu t'appelles ?", "What's your name?")}</h2>
      <input id="pname" maxlength="16" value="${esc(P.name)}" placeholder="${T("Ton pseudo", "Your name")}" autocomplete="off">
      <div class="empick">${PEM.map(e => `<button class="emb" data-em="${e}" aria-pressed="${P.em === e}">${e}</button>`).join("")}</div>
      ${btn("pjoin", H ? "✨ " + T("Créer le salon", "Create the room") : "🎉 " + T("Entrer dans la partie", "Join the game"), "big mint")}
      ${H ? "" : statusHtml(P)}</div>`);
    onAll("[data-em]", el => { P.em = el.dataset.em; $$("[data-em]").forEach(b => b.setAttribute("aria-pressed", b.dataset.em === P.em)); beep(600, .04); });
    on("pjoin", () => { P.name = clean($("#pname").value, 16) || T("Joueur", "Player") + " " + rin(10, 99); boing(); P.join(); });
    on("pname", e => { if (e.key === "Enter") $("#pjoin").click(); }, "keydown");
  }
  function hostControls(H) {
    const n = H.active().length;
    return `<div class="card stack hostctl"><p class="label">👑 ${T("Tu es l'hôte", "You're the host")}</p>
      <div class="lvpick"><div class="row center">${["4", "6", "9"].map((x, i) => `<button class="lvb" data-flen="${i}" aria-pressed="${H.len === i}"><b>${["🐇", "🚶", "🐢"][i]}</b><small>${x} ${T("épreuves", "rounds")}</small></button>`).join("")}</div></div>
      <label class="row chk"><input type="checkbox" id="fsolo" ${H.solo ? "checked" : ""}> ${T("Inclure des jeux de la Fabrique", "Include Factory games")}</label>
      ${btn("fgo", n >= 2 ? "▶ " + T("Lancer la partie", "Start the game") : T("En attente d'au moins 1 autre joueur", "Waiting for at least 1 other player"), "big go-btn")}</div>`;
  }
  function inviteHtml(H) {
    const url = joinUrl(H.code);
    return `<div class="card stack center invite"><p class="eyebrow">${T("Invite tes potes", "Invite your friends")}</p>
      <p class="code">${H.code}</p>${btn("pshare", "📤 " + T("Envoyer le lien", "Send the link"), "big")}
      <details><summary>${T("Afficher le QR code", "Show the QR code")}</summary><div class="qr">${window.qrcode ? qrSvg(url) : ""}</div></details>
      <p class="muted small-url">${esc(url.replace(/^https?:\/\//, ""))}</p>
      <p class="status">${{ connecting: "⏳ " + T("Ouverture du salon…", "Opening the room…"), online: "🟢 " + T("Salon ouvert", "Room open"), offline: "🔴 " + T("Relais injoignable", "Relay unreachable") }[H.status] || ""}</p></div>`;
  }
  function padBody(P, st, H) {
    const since = Math.max(0, Date.now() - (P.kAt || 0));
    const done = P.sent.has(st.k);
    const okMsg = `<div class="card stack center"><div class="huge pop">✅</div><p class="big-t">${T("Réponse envoyée", "Answer sent")}</p><p class="muted">${T("On attend les autres…", "Waiting for the others…")}</p>${timerBar(st.ms, since)}</div>`;
    const online = P.mode === "online";
    switch (st.ph) {
      case "lobby": return (H ? inviteHtml(H) + hostControls(H) : `<div class="card stack center"><div class="huge bob">${esc(P.em)}</div><p class="big-t">${T(`C'est bon, ${esc(P.name)} !`, `You're in, ${esc(P.name)}!`)}</p><p class="muted">${online ? T("La partie commence dès que l'hôte la lance.", "The game starts as soon as the host launches it.") : T("Regarde le grand écran : la soirée commence bientôt.", "Look at the big screen: the party starts soon.")}</p><button class="linkbtn" id="prename">✏️ ${T("Changer de pseudo", "Change name")}</button></div>`);
      case "intro": { const e = EP[st.ep]; return `<div class="card stack center pop"><p class="eyebrow">${T("Épreuve", "Round")} ${st.i}/${st.n}</p><div class="huge bob">${e.ic}</div><h2 class="big-t">${esc(T(e.name))}</h2><p>${T(e.how)}</p>${timerBar(st.ms, since)}</div>`; }
      case "tap": return `<div class="card stack center"><p class="big-t">🐌 ${T("TAPE !", "TAP!")}</p><button class="tapbtn" id="ptap"><span id="ptapn">0</span><small>/ ${st.goal}</small></button>${timerBar(st.ms, since)}</div>`;
      case "choose": {
        if (done) return okMsg;
        const mine = i => (st.own && st.own[i] || []).includes(P.id);
        return `<div class="card stack"><p class="eyebrow">${st.r ? `${st.r}/${st.of}` : ""} ${st.sub ? esc(st.sub) : ""}</p><p class="big-t pq">${esc(st.q)}</p><div class="opts">${st.opts.map((o, i) => mine(i) ? `<div class="opt mine">✍️ ${esc(o)} <small>(${T("la tienne", "yours")})</small></div>` : `<button class="opt" data-pi="${i}"><b>${"ABCDEFGHIJKLMNOP"[i]}</b> ${esc(o)}</button>`).join("")}</div>${timerBar(st.ms, since)}</div>`;
      }
      case "text": return done ? okMsg : `<div class="card stack"><p class="big-t pq">${esc(st.q)}</p><textarea id="ptx" maxlength="100" placeholder="${esc(st.hint || "")}"></textarea>${btn("ptok", T("Envoyer", "Send"), "big mint")}${timerBar(st.ms, since)}</div>`;
      case "num": return done ? okMsg : `<div class="card stack center"><p class="big-t pq">${esc(st.q)}</p><div id="pnumzone">${online && since < st.showMs ? socksHtml(st.items) : online ? "" : `<p class="muted">👀 ${T("Regarde le grand écran !", "Look at the big screen!")}</p>`}</div><input id="pnum" type="number" inputmode="numeric" min="0" max="999" placeholder="?">${btn("pnok", T("Valider", "Submit"), "big mint")}${timerBar(st.ms, since)}</div>`;
      case "reflex": return done ? okMsg : `<div class="card stack center"><p class="eyebrow">${st.r}/${st.of}</p><button class="tapbtn reflex" id="prf"><span id="prfi">🥚</span><small id="prft">${T("Attends le canard…", "Wait for the duck…")}</small></button></div>`;
      case "chrono": return done ? okMsg : `<div class="card stack center"><p class="big-t">⏱️ ${T("Tape à 10,00 s pile", "Tap at exactly 10.00 s")}</p><button class="tapbtn" id="pch"><span id="pchn">0.00</span><small>${T("TAPE", "TAP")}</small></button></div>`;
      case "bomb": return st.holder === P.id ? `<div class="card stack center"><button class="tapbtn hot" id="pbomb"><span>🥔</span><small>${T("REFILE-LA !", "PASS IT!")}</small></button></div>`
        : `<div class="card stack center"><div class="huge shake">🥔</div><p class="big-t">${st.alive.includes(P.id) ? T("Ouf, tu ne l'as pas…", "Phew, you don't have it…") : T("Tu as explosé. Regarde les autres paniquer.", "You blew up. Watch the others panic.")}</p><p class="muted">${T("La patate est chez", "The potato is with")} ${esc((P.pl.find(p => p.id === st.holder) || {}).name || "?")}</p></div>`;
      case "boom": { const who = P.pl.find(p => p.id === st.who) || {}; return `<div class="card stack center pop"><div class="huge">💥</div><p class="big-t">${st.who === P.id ? T("BOUM ! Tu as explosé.", "BOOM! You blew up.") : `${esc(who.em || "")} ${esc(who.name || "?")} ${T("a explosé !", "blew up!")}`}</p></div>`; }
      case "solo": {
        const g = GAMES.find(x => x.n === st.n); if (!g) return "";
        if (done) return `<div class="card stack center"><div class="huge pop">🎯</div><p class="big-t">${T("Score envoyé", "Score sent")} : ${P.sent.get(st.k) == null ? "—" : P.sent.get(st.k)}</p><p class="muted">${T("On attend les autres…", "Waiting for the others…")}</p>${timerBar(st.ms, since)}</div>`;
        return `<div class="card stack center"><p class="eyebrow">📱 ${T("Même jeu pour tous", "Same game for all")}</p><div class="huge bob">${g.icon}</div><h2 class="big-t">${esc(T(g.name))}</h2><p>${T(g.how)}</p>${btn("psolo", "▶ " + T("Jouer", "Play"), "big go-btn")}<p class="muted">${T(`${SOLO_CAP} secondes maximum, une seule partie.`, `${SOLO_CAP} seconds max, one try.`)}</p></div>`;
      }
      case "reveal": return `<div class="card stack">${revealHtml(st)}</div>`;
      case "res": { const g = (st.gains || []).find(x => x[0] === P.id); const rk = st.board.findIndex(p => p.id === P.id); return `<div class="card stack"><p class="eyebrow">${epName(st.ep)}</p><h2 class="big-t">${esc(st.title)}</h2>${g ? `<p class="banner center">+${g[1]} pts · ${rk + 1}${rk === 0 ? T("er", "st") : T("e", "th")} ${T("au général", "overall")}</p>` : ""}${st.lines.length ? `<div class="list res-lines">${st.lines.map(l => `<div>${fmt(l)}</div>`).join("")}</div>` : ""}${boardHtml(st.board, P.id)}</div>`; }
      case "end": { const rk = st.board.findIndex(p => p.id === P.id); return `<div class="card stack center pop"><div class="huge">${["🏆", "🥈", "🥉"][rk] || "🥔"}</div><h2 class="big-t">${rk === 0 ? T("Tu gagnes la partie !", "You win the game!") : T(`Tu finis ${rk + 1}e`, `You finished #${rk + 1}`)}</h2>${boardHtml(st.board, P.id)}${H ? `<div class="row center">${btn("frev", "↻ " + T("Revanche", "Rematch"), "big mint")}${btn("flob", T("Retour au salon", "Back to lobby"), "alt")}</div>` : `<p class="muted">${T("Restez connectés pour la revanche.", "Stay connected for the rematch.")}</p>`}</div>`; }
    }
    return "";
  }
  function bindPad(P, st, H) {
    if (H) {
      onAll("[data-flen]", el => { H.len = +el.dataset.flen; store.set("fete_len", H.len); P.lastK = -1; P.ui(); });
      on("fsolo", () => { H.solo = $("#fsolo").checked; store.set("fete_solo", H.solo); }, "change");
      const gb = $("#fgo"); if (gb) gb.disabled = H.active().length < 2;
      on("fgo", () => { boing(); wakeLock(); playParty(H); });
      on("frev", () => { boing(); playParty(H); });
      on("flob", () => H.set({ ph: "lobby" }));
      on("pshare", () => shareIt({ text: T("🎉 Viens jouer avec moi à la Fabrique d'Absurdités ! Salon " + H.code, "🎉 Come play The Absurdity Factory with me! Room " + H.code), url: joinUrl(H.code) }));
    }
    on("prename", () => { P.joined = false; P.ui(); });
    const k = st.k;
    if (st.ph === "tap") {
      let n = 0, lastSend = 0; const b = $("#ptap");
      const push = force => { const t = Date.now(); if (force || t - lastSend > 120) { lastSend = t; P.send({ type: "in", k, v: n }); } };
      b && b.addEventListener("pointerdown", e => { e.preventDefault(); if (n >= st.goal) return; n++; $("#ptapn").textContent = n; vib(8); beep(300 + n * 12, .03, "sine", .05); push(n >= st.goal); if (n >= st.goal) { b.classList.add("won"); yay(); } });
      const iv = setInterval(() => { if (P.st && P.st.k === k) push(true); else clearInterval(iv); }, 500);
    }
    onAll("[data-pi]", el => { beep(600, .05); vib(15); P.answer(k, +el.dataset.pi); P.lastK = -1; P.ui(); });
    on("ptok", () => { const v = clean($("#ptx").value, 100); if (!v) { toast(T("Écris quelque chose !", "Write something!")); return; } boing(); P.answer(k, v); P.lastK = -1; P.ui(); });
    on("pnok", () => { const v = parseInt($("#pnum").value, 10); if (!(v >= 0)) { toast(T("Tape un nombre !", "Type a number!")); return; } boing(); P.answer(k, v); P.lastK = -1; P.ui(); });
    on("pnum", e => { if (e.key === "Enter") $("#pnok").click(); }, "keydown");
    if (st.ph === "num" && P.mode === "online") { const left = st.showMs - Math.max(0, Date.now() - (P.kAt || 0)); if (left > 0) setTimeout(() => { const z = $("#pnumzone"); if (z && P.st && P.st.k === k) z.innerHTML = ""; }, left); }
    if (st.ph === "reflex" && !P.sent.has(k)) {
      const t0 = performance.now(); let shown = 0, over = false; const ic = () => $("#prfi"), tx = () => $("#prft");
      const send = v => { if (over) return; over = true; P.answer(k, v); setTimeout(() => { P.lastK = -1; P.ui(); }, 900); };
      if (st.decoy) setTimeout(() => { if (!over && ic()) { ic().textContent = "🐔"; tx().textContent = T("PAS LE POULET !", "NOT THE CHICKEN!"); } }, st.decoy);
      setTimeout(() => { if (over || !ic()) return; ic().textContent = "🦆"; tx().textContent = T("TAPE !", "TAP!"); $("#prf").classList.add("go"); shown = performance.now(); }, st.wait);
      setTimeout(() => { if (!over) send(0); }, st.wait + 2600);
      const b = $("#prf"); b && b.addEventListener("pointerdown", e => { e.preventDefault(); if (over) return; if (!shown) { fail(); tx().textContent = T("Trop tôt ! Grillé.", "Too early! Busted."); send(-1); return; } const ms = Math.round(performance.now() - shown); boing(); tx().textContent = `${ms} ms`; send(ms); });
    }
    if (st.ph === "chrono" && !P.sent.has(k)) {
      const t0 = performance.now(); let over = false;
      const iv = setInterval(() => { const el = $("#pchn"); if (!el || over) return clearInterval(iv); const t = performance.now() - t0; el.textContent = t < st.show ? (t / 1000).toFixed(2) : "?.??"; }, 40);
      const b = $("#pch"); b && b.addEventListener("pointerdown", e => { e.preventDefault(); if (over) return; over = true; clearInterval(iv); const ms = Math.round(performance.now() - t0); $("#pchn").textContent = (ms / 1000).toFixed(2); boing(); setTimeout(() => P.answer(k, ms), 0); setTimeout(() => { P.lastK = -1; P.ui(); }, 1400); });
    }
    if (st.ph === "bomb" && st.holder === P.id) { vib([60, 40, 60]); const b = $("#pbomb"); b && b.addEventListener("pointerdown", e => { e.preventDefault(); P.send({ type: "in", k, v: 1 }); b.disabled = true; }); }
    if (st.ph === "boom" && st.who === P.id) { fail(); vib(400); }
    if (st.ph === "solo") on("psolo", () => playSolo(P, st, H));
    if (st.ph === "end") { if (st.board[0] && st.board[0].id === P.id) { yay(); try { confetti(["#ffd23f", "#2ed3a0", "#43b9f5", "#ff8fb8"]); } catch (e) {} } }
  }
  const vib = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

  /* un jeu solo de la Fabrique joué sur le téléphone ; son score part vers l'écran */
  function playSolo(P, st, H) {
    const g = GAMES.find(x => x.n === st.n); if (!g) return;
    const k = st.k; let sent = false;
    const back = () => { S.partySolo = null; cleanup(); unseedRandom(); S.cur = null; if (H) padView(P, { ic: "🛰️", t: T("En ligne", "Online") }, H); else padView(P, { ic: "📱", t: T("Salon", "Room") + " " + P.code }); };
    const finish = score => { if (sent) return; sent = true; clearTimeout(capT); P.answer(k, score == null ? null : score); setTimeout(back, 1800); };
    S.partySolo = { g, seed: st.seed, lv: st.lv || 2, done: finish };
    run(g);
    // la flèche retour abandonne la manche au lieu de quitter le salon ; pas de changement de langue en pleine partie
    const b = $("#back"); if (b) { const nb = b.cloneNode(true); b.replaceWith(nb); nb.addEventListener("click", () => finish(null)); }
    $$(".gbar [data-l]").forEach(x => x.disabled = true);
    const capT = setTimeout(() => { if (!sent) { toast(T("Temps écoulé !", "Time's up!")); finish(null); } }, SOLO_CAP * 1000);
    // si l'écran passe à autre chose, on arrête
    const watch = setInterval(() => { if (sent || !P.st || P.st.k !== k) { clearInterval(watch); if (!sent) { sent = true; clearTimeout(capT); back(); } } }, 1000);
  }

  /* ---------- page Mode En ligne ---------- */
  function showOnline() {
    if (PAD && (!HOST || PAD.hostLocal !== HOST)) { PAD.close(); PAD = null; }
    if (HOST && HOST.mode !== "online") { HOST.close(); HOST = null; }
    if (!HOST) { HOST = Host("online"); }
    const H = HOST;
    if (!PAD) { PAD = Pad(H.code, H); }
    const P = PAD; P.code = H.code;
    H.local = m => P.recv({ ...m, d: "h" });
    loadQR().then(() => { if (H.st.ph === "lobby") { P.lastK = -1; P.ui(); } }).catch(() => {});
    H.ui = () => { P.code = H.code; P.ui(); };
    padView(P, { ic: "🛰️", t: T("En ligne", "Online") }, H);
    H.bcast();
  }

  /* ---------- page « Rejoindre » : saisir un code ---------- */
  function showJoin() {
    frame({ ic: "📱", t: T("Rejoindre une partie", "Join a game") });
    screen(`<div class="card stack center"><div class="huge">🔑</div><p class="big-t">${T("Le code du salon", "The room code")}</p><p class="muted">${T("4 lettres, affichées sur le grand écran ou envoyées par l'hôte.", "4 letters, shown on the big screen or sent by the host.")}</p>
      <input id="jcode" maxlength="4" autocomplete="off" autocapitalize="characters" style="text-align:center;font-size:2.2rem;letter-spacing:.3em;text-transform:uppercase;max-width:260px" placeholder="ABCD">
      ${btn("jgo", T("Rejoindre", "Join"), "big mint")}</div>`);
    const go = () => { const c = $("#jcode").value.toUpperCase().replace(/[^A-Z]/g, ""); if (c.length !== 4) { fail(); toast(T("Il faut 4 lettres.", "4 letters needed.")); return; } location.hash = "salon-" + c; };
    on("jgo", go); on("jcode", e => { if (e.key === "Enter") go(); }, "keydown");
    setTimeout(() => { const i = $("#jcode"); if (i) i.focus(); }, 60);
  }

  /* ====================== branchements sur le reste du site ====================== */
  function closeAll() { if (HOST) { HOST.close(); HOST = null; } if (PAD) { PAD.close(); PAD = null; } }
  const _route = route;
  route = function () {
    document.documentElement.lang = S.lang;
    const h = location.hash; let m;
    if (h === "#fete") { if (PAD && !PAD.hostLocal) { PAD.close(); PAD = null; } return showFete(); }
    if (h === "#enligne") return showOnline();
    if (h === "#rejoindre") { closeAll(); return showJoin(); }
    if ((m = /^#salon-([A-Za-z]{4})$/i.exec(h))) return showPad(m[1].toUpperCase());
    closeAll(); return _route();
  };
  const _hub = hub;
  hub = function () {
    _hub();
    const hero = $(".hero"); if (!hero) return;
    const sec = document.createElement("section"); sec.className = "party-cta";
    sec.innerHTML = enFix(`
      <a class="pcta fete" href="#fete"><span class="pc-ic">🎉</span><b>${T("Mode Fête", "Party mode")}</b><span>${T("Un grand écran, et chacun joue avec son téléphone en scannant le QR code.", "One big screen, everyone plays with their phone by scanning the QR code.")}</span></a>
      <a class="pcta online" href="#enligne"><span class="pc-ic">🛰️</span><b>${T("En ligne", "Online")}</b><span>${T("Chacun chez soi : crée un salon et envoie le lien à tes potes.", "Everyone at home: create a room and send the link to your friends.")}</span></a>
      <a class="pcta join" href="#rejoindre"><span class="pc-ic">🔑</span><b>${T("J'ai un code", "I have a code")}</b><span>${T("Rejoindre une partie déjà ouverte.", "Join a game that's already open.")}</span></a>`);
    hero.after(sec);
  };
  /* jeu solo lancé depuis une partie : niveau et tirage imposés, intro courte */
  const _intro = intro;
  intro = function (g, extra = "", label) {
    const ps = S.partySolo;
    if (!ps || ps.g !== g) return _intro(g, extra, label);
    S.level = ps.lv; S.lvFor = g.n; S.seed = ps.seed;
    screen(`<div class="card stack center"><p class="eyebrow">📱 ${T("Même jeu pour tous", "Same game for all")}</p><div class="huge bob">${g.icon}</div><h2 class="big-t">${esc(T(g.name))}</h2><p class="muted" style="max-width:52ch">${T(g.how)}</p>${extra}${btn("go", "▶ " + T("C'est parti", "Go"), "big go-btn")}</div>`);
    return new Promise(r => on("go", () => { boing(); seedRandom(S.seed); r(); }));
  };
  const _end = end;
  end = function (title, msg = "", emoji = "🏁", o = {}) {
    const ps = S.partySolo;
    if (!ps || S.cur !== ps.g) return _end(title, msg, emoji, o);
    if (S.ended === S.runId) return; S.ended = S.runId;
    const sc = o.score != null && isFinite(+o.score) ? +o.score : null;
    cleanupTimers(); yay(); S.res = null; // pas de progression enregistrée pour une manche de soirée
    const u = (o.unit || ps.g.unit) ? " " + T(o.unit || ps.g.unit) : "";
    screen(`<div class="card stack center pop"><div class="huge">${emoji}</div><h2 class="big-t">${title}</h2><div class="scorebox"><div class="sb-main"><span class="sb-n">${sc == null ? "—" : sc}</span><span class="sb-u">${esc(u)}</span></div></div><p class="muted">📡 ${T("Score envoyé ! Retour au salon…", "Score sent! Back to the room…")}</p></div>`);
    ps.done(sc);
  };

  /* --- styles --- */
  const css = document.createElement("style");
  css.textContent = `
  .party-cta{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))}
  .pcta{display:grid;grid-template-columns:auto 1fr;column-gap:12px;row-gap:2px;align-items:center;text-decoration:none;background:var(--paper);border:3px solid var(--ink);border-radius:var(--r);box-shadow:5px 5px 0 var(--ink);padding:14px 16px;transition:transform .12s}
  .pcta:hover{transform:translate(-2px,-2px) rotate(-.5deg)} .pcta:active{transform:translate(3px,3px);box-shadow:2px 2px 0 var(--ink)}
  .pcta b{font-family:var(--f-display);font-weight:400;font-size:1.45rem} .pcta span:last-child{color:var(--muted);font-weight:700;font-size:.95rem}
  .pcta .pc-ic{font-size:2.2rem;line-height:1;grid-row:span 2} .pcta.fete{background:var(--sun)} .pcta.online{background:#bfe9ff} .pcta.join{background:#d8f8ec}
  .party .huge{font-size:clamp(3rem,11vh,6.5rem)}
  .party-lobby{display:grid;gap:18px;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);align-items:start}
  @media (max-width:760px){.party-lobby{grid-template-columns:1fr}}
  .qr svg{width:min(100%,340px);height:auto;display:block;margin:0 auto;background:#fff;border-radius:12px}
  .code{font-family:var(--f-display);font-size:clamp(2.6rem,9vw,4.4rem);letter-spacing:.18em;line-height:1;margin:0}
  .small-url{font-size:.85rem;word-break:break-all} .status{font-weight:800}
  .party-top{display:flex;gap:12px;align-items:center;background:var(--paper);border:3px solid var(--ink);border-radius:16px;padding:8px 12px;margin-bottom:14px}
  .mini-qr svg{width:84px;height:84px;display:block} .code-s{font-family:var(--f-display);font-size:1.4rem;letter-spacing:.12em;color:var(--ink)}
  .scores.pl .chip.on{background:var(--mint)} .scores.pl .chip.off{opacity:.45} .scores.pl .chip.me{outline:3px solid var(--sky)}
  .party-how{max-width:60ch;font-size:1.1rem}
  .pbar{height:12px;border:3px solid var(--ink);border-radius:999px;background:#fff;overflow:hidden;width:100%}
  .pbar i{display:block;height:100%;background:var(--bg);animation:pdrain linear forwards;width:100%}
  @keyframes pdrain{from{width:100%}to{width:0}}
  .lanes{display:flex;flex-direction:column;gap:10px} .lane{display:grid;grid-template-columns:minmax(80px,180px) 1fr;gap:10px;align-items:center}
  .ln{font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .track{position:relative;height:46px;background:repeating-linear-gradient(90deg,#fff 0 22px,#f4ead8 22px 44px);border:3px solid var(--ink);border-radius:12px}
  .snail{position:absolute;top:2px;font-size:30px;transition:left .15s linear;transform:scaleX(-1)} .flag{position:absolute;right:4px;top:4px;font-size:28px}
  .tvopt{box-sizing:border-box;display:flex;gap:10px;align-items:baseline;font-size:1.25rem}
  .opt b,.tvopt b{font-family:var(--f-display);font-weight:400;color:var(--bg)}
  .opt.mine{opacity:.55;cursor:default}
  .bars .bar{display:flex;justify-content:space-between;gap:10px;background:#fff;border:3px solid var(--ink);border-radius:12px;padding:10px 12px;font-weight:700}
  .bars .bar.win{background:var(--mint)} .bars .bar small{color:var(--muted);font-weight:700}
  .res-lines{font-weight:700} .kv.me{background:#e2f5ff;border-radius:8px;padding-inline:6px}
  .socks{position:relative;width:min(100%,640px,62vh);aspect-ratio:4/3;background:#fff;border:3px solid var(--ink);border-radius:16px;margin:0 auto;overflow:hidden}
  .socks span{position:absolute;font-size:clamp(20px,4.6vw,38px);translate:-50% -50%}
  .tapbtn{width:min(78vw,320px);aspect-ratio:1;border-radius:50%;border:4px solid var(--ink);background:var(--sun);box-shadow:6px 6px 0 var(--ink);font-family:var(--f-display);font-size:4rem;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;color:var(--ink);margin:0 auto}
  .tapbtn small{font-size:1.1rem;font-family:var(--f-body);font-weight:900}
  .tapbtn:active{transform:translate(3px,3px);box-shadow:2px 2px 0 var(--ink)}
  .tapbtn.won{background:var(--mint)} .tapbtn.go{background:var(--mint)} .tapbtn.hot{background:var(--bg);color:#fff;animation:shake .4s infinite}
  .empick{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
  .emb{font-size:1.6rem;width:52px;height:52px;border:3px solid var(--ink);border-radius:14px;background:#fff;cursor:pointer}
  .emb[aria-pressed=true]{background:var(--sun);box-shadow:3px 3px 0 var(--ink)}
  .chk{font-weight:700;flex-wrap:nowrap} .chk input{width:22px;height:22px;flex:none}
  .pstatus:empty{display:none} .pq{font-size:clamp(1.2rem,5vw,1.9rem)}
  .invite details summary{cursor:pointer;font-weight:800}
  .pl-wrap{margin-top:12px}
  `;
  document.head.appendChild(css);
})();
