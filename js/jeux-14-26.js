"use strict";
/* ================= Jeux 14 à 26 (solo, avec niveaux et scores) ================= */

/* 14. Le Ticket de Caisse Infini */
G({ n: 14, icon: "🧾", unit: ["pts", "pts"], stars: [20, 40, 65],
  name: ["Le Ticket de Caisse Infini", "The Endless Receipt"],
  pitch: ["Le client a acheté 4 000 articles qui n'existent pas. Scanne-les.", "The customer bought 4,000 items that don't exist. Scan them."],
  how: ["Range chaque article dans le bon rayon pour le scanner. 60 secondes. Enchaîne sans erreur pour doubler, puis tripler tes points. Les articles ⭐ valent cher. Plus le niveau monte, plus il y a de rayons, et chaque erreur coûte du temps.", "Put each item in the right department to scan it. 60 seconds. Chain right answers to double, then triple your points. ⭐ items are worth a lot. Higher levels add departments, and each mistake costs time."],
  async start(g) {
    await intro(g);
    const CAT = [["Météo", "Weather"], ["Temps", "Time"], ["Émotions", "Feelings"], ["Bruits", "Sounds"], ["Odeurs", "Smells"], ["Concepts", "Concepts"]];
    const ITEMS = [
      [0, ["Une demi-tempête", "Half a storm"]], [0, ["Un nuage sans gluten", "A gluten-free cloud"]], [0, ["Un brouillard en promo", "A discounted fog"]], [0, ["De la grêle à la coupe", "Hail by the slice"]], [0, ["Un arc-en-ciel d'occasion", "A second-hand rainbow"]],
      [1, ["Un lundi d'occasion", "A second-hand Monday"]], [1, ["Trois minutes de rab", "Three spare minutes"]], [1, ["Un dimanche soir (abîmé)", "A Sunday evening (damaged)"]], [1, ["Un siècle en sachet", "A century in a sachet"]], [1, ["Une seconde de trop", "One second too many"]],
      [2, ["Un fou rire en vrac", "A loose fit of giggles"]], [2, ["Une nostalgie format familial", "Family-size nostalgia"]], [2, ["Un pincement au cœur bio", "An organic heartache"]], [2, ["Un malaise en kit", "Flat-pack awkwardness"]], [2, ["Une rancune surgelée", "A frozen grudge"]],
      [3, ["Le bruit d'une chips", "The sound of a crisp"]], [3, ["Un grincement de porte", "A door creak"]], [3, ["Le silence d'une bibliothèque", "Library silence"]], [3, ["Un éternuement de chat", "A cat sneeze"]], [3, ["Le bip d'un micro-ondes", "A microwave beep"]],
      [4, ["L'odeur du mardi", "The smell of Tuesday"]], [4, ["Le parfum d'un vieux livre", "The scent of an old book"]], [4, ["Une odeur de pluie chaude", "Warm rain smell"]], [4, ["L'odeur des vacances", "The smell of holidays"]], [4, ["Un fumet de chaussette", "A whiff of sock"]],
      [5, ["Un trou (sans le fromage)", "A hole (cheese not included)"]], [5, ["Un presque-rien", "An almost-nothing"]], [5, ["Une idée de génie (périmée)", "A genius idea (expired)"]], [5, ["La moitié d'un plan", "Half a plan"]], [5, ["Un peut-être", "A maybe"]]
    ];
    const nCat = L(4, 4, 5, 6, 6), pen = L(0, 2, 2, 3, 4);
    const pool = ITEMS.filter(i => i[0] < nCat);
    let n = 0, pts = 0, streakN = 0, item, star = false, total = 0;
    screen(`<div class="card stack">
      <div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div class="row"><span class="tag">🧾 <b id="pt">0</b> pts</span><span class="tag" id="mu">×1</span></div><div class="timer" id="tm">60</div></div>
      <div class="arena center" style="padding:20px;display:flex;flex-direction:column;gap:8px"><span style="font-size:2.6rem" id="bx">📦</span><b class="big-t" id="it"></b></div>
      <div class="opts" style="grid-template-columns:repeat(2,minmax(0,1fr))">${CAT.slice(0, nCat).map((c, i) => `<button class="btn alt" data-c="${i}">${esc(T(c))}</button>`).join("")}</div>
      <div class="say" id="cl">🧓 ${T("« Prenez votre temps, j'ai aussi pris une éternité. »", "\"Take your time, I also bought an eternity.\"")}</div></div>`);
    const mult = () => streakN >= 10 ? 3 : streakN >= 5 ? 2 : 1;
    const next = () => { item = pick(pool); star = Math.random() < .1; $("#it").textContent = T(item[1]); $("#bx").textContent = star ? "⭐" : "📦"; };
    let cd;
    onAll("[data-c]", (el, i) => {
      if (i === item[0]) { n++; streakN++; const v = (star ? 5 : 1) * mult(); pts += v; total += Math.random() * 40; beep(1200, .05, "square"); if (star) yay(); }
      else { streakN = 0; fail(); if (pen && cd) { cd.add(-pen); toast(`-${pen} s`, 800); } $("#cl").textContent = "🧓 " + R([["« Ça, c'est rayon Émotions, voyons. »", "\"That's in Feelings, obviously.\""], ["« Je vais appeler votre responsable. Il n'existe pas non plus. »", "\"I'll call your manager. He doesn't exist either.\""], ["« De mon temps, on scannait mieux. »", "\"In my day we scanned better.\""], ["« Vous l'avez mis au rayon Odeurs ? Ça se sent. »", "\"You put it in Smells? I can tell.\""]]); }
      $("#pt").textContent = pts; $("#mu").textContent = "×" + mult(); next();
    });
    next();
    cd = countdown(60, "tm", () => end(T(`${n} articles scannés`, `${n} items scanned`), T(`Plus que ${4000 - n} articles. Total : ${total.toFixed(2)} €. Le client paie avec un souvenir.`, `Only ${4000 - n} items to go. Total: €${total.toFixed(2)}. The customer pays with a memory.`), "🧾", { score: pts }));
  } });

/* 15. Tamagotchi de Caillou */
G({ n: 15, icon: "🪨", unit: ["s", "s"], stars: [45, 90, 150],
  name: ["Tamagotchi de Caillou", "Pet Rock Tamagotchi"],
  pitch: ["Il ne fait rien. Jamais. Mais ses statistiques baissent quand même.", "It does nothing. Ever. But its stats still go down."],
  how: ["Garde ses 4 jauges au-dessus de zéro le plus longtemps possible. Elles baissent de plus en plus vite. Mais gaver une jauge déjà pleine (plus de 80 %) en fait chuter une autre. Aux niveaux élevés, un bouton ne remplit pas forcément la jauge qu'on croit.", "Keep its 4 gauges above zero for as long as you can. They drop faster and faster. But stuffing a gauge that's already full (over 80%) knocks another one down. On higher levels, a button doesn't always fill the gauge you'd expect."],
  async start(g) {
    await intro(g);
    const name = R([["Gérard", "Gerald"], ["Roche", "Rocky"], ["Monsieur Gravier", "Mr Gravel"], ["Pierrot", "Pebbles"], ["Madame Galet", "Mrs Boulder"]]);
    const K = ["faim", "joie", "mine", "exist"];
    const st = { faim: 70, joie: 70, mine: 70, exist: 70 };
    const LBL = { faim: ["Faim", "Hunger"], joie: ["Bonheur", "Happiness"], mine: ["Minéralité", "Mineralness"], exist: ["Existence", "Existence"] };
    let map = S.level >= 3 ? shuffle(K) : [...K];
    const remap = S.level >= 5;
    screen(`<div class="card stack center">
      <div class="row center"><span class="tag">⏱️ <b id="tt">0</b> s</span><b class="big-t">${esc(name)}</b></div>
      <div style="font-size:7rem;line-height:1;transition:transform .2s" id="rk">🪨</div><div class="say" id="say">${T(`${name} ne fait rien.`, `${name} does nothing.`)}</div>
      <div style="width:100%" class="stack">${K.map(k => `<div><span class="label">${T(LBL[k])}</span><div class="meter"><i id="m_${k}"></i></div></div>`).join("")}</div>
      <div class="row center">${btn("b0", "🍽️ " + T("Nourrir", "Feed"))}${btn("b1", "🎾 " + T("Jouer", "Play"), "sky")}${btn("b2", "💬 " + T("Parler", "Talk"), "mint")}${btn("b3", "🧽 " + T("Laver", "Wash"), "alt")}</div></div>`);
    const draw = () => K.forEach(k => { $("#m_" + k).style.width = st[k] + "%"; $("#m_" + k).parentNode.classList.toggle("hot", st[k] < 30); });
    const REACT = [["Le caillou ne réagit pas.", "The rock does not react."], ["Le caillou reste un caillou.", "The rock remains a rock."], ["Tu crois l'avoir vu bouger. Non.", "You think it moved. It didn't."], ["Le caillou te juge. Peut-être.", "The rock judges you. Maybe."], ["Le caillou apprécie. Ou pas. C'est un caillou.", "The rock appreciates it. Or not. It's a rock."]];
    let t = 0, over = false;
    const cool = [0, 0, 0, 0];
    [0, 1, 2, 3].forEach(i => on("b" + i, () => { if (over) return; const now = performance.now(); if (now < cool[i]) return; cool[i] = now + 700; const k = map[i];
      if (st[k] > 80) { const o = pick(K.filter(x => x !== k)); st[o] = clamp(st[o] - 12, 0, 100); st[k] = 100; fail(); $("#say").textContent = T(`Trop, c'est trop. Sa ${T(LBL[o]).toLowerCase()} en prend un coup.`, `Too much. Its ${T(LBL[o]).toLowerCase()} takes a hit.`); draw(); return; }
      st[k] = clamp(st[k] + rint(10, 16), 0, 100); $("#say").textContent = R(REACT); $("#rk").style.transform = `rotate(${rint(-4, 4)}deg)`; boing(); draw(); }));
    every(500, () => {
      if (over) return; t += .5; $("#tt").textContent = Math.floor(t);
      const speed = L(1, 1.2, 1.3, 1.5, 1.6) * (1 + t / 40);
      const k = pick(K); st[k] = clamp(st[k] - rint(2, 6) * speed, 0, 100);
      if (remap && t % 20 === 0) { map = shuffle(K); toast(T("🪨 Le caillou a changé d'humeur.", "🪨 The rock's mood shifted."), 1500); }
      draw();
      const dead = K.find(k => st[k] <= 0);
      if (dead) { over = true; const s = Math.floor(t); end(T(`${name} a tenu ${s} s`, `${name} lasted ${s} s`), T(`Cause : ${T(LBL[dead])} à zéro. Il ne le sait pas. Il ne sait rien. C'est un caillou.`, `Cause: ${T(LBL[dead])} hit zero. It doesn't know. It knows nothing. It's a rock.`), "🪨", { score: s }); }
    });
    draw();
  } });

/* 16. Karaoké Météo */
G({ n: 16, icon: "🎙️", unit: ["villes", "cities"], stars: [2, 3, 5],
  name: ["Karaoké Météo", "Weather Karaoke"],
  pitch: ["Chante la météo. Ce que tu chantes devient vrai.", "Sing the weather forecast. Whatever you sing comes true."],
  how: ["5 villes passent commande (« 30 croissants sur Lyon »). Écris une prévision qui contient ce qu'elles veulent (ou pioche une suggestion), puis chante-la : avec le micro, plus tu chantes fort, plus il en tombe. Sans micro, tape 🎵 en rythme. Atteins le quota pour satisfaire la ville.", "5 cities place an order (\"30 croissants over Leeds\"). Write a forecast containing what they want (or pick a suggestion), then sing it: with the mic, the louder you sing, the more falls. No mic? Tap 🎵 in rhythm. Hit the quota to satisfy the city."],
  async start(g) {
    await intro(g);
    const KEYS = [[/spag|pâte|pasta|noodle/i, "🍝", ["spaghettis", "spaghetti"]], [/croissant/i, "🥐", ["croissants", "croissants"]], [/grenouille|frog/i, "🐸", ["grenouilles", "frogs"]], [/chat|cat/i, "🐈", ["chats", "cats"]], [/neige|snow/i, "❄️", ["neige", "snow"]], [/fromage|cheese/i, "🧀", ["fromage", "cheese"]], [/vache|cow/i, "🐄", ["vaches", "cows"]], [/pizza/i, "🍕", ["pizzas", "pizzas"]], [/étoile|star/i, "⭐", ["étoiles", "stars"]], [/cœur|coeur|heart|amour|love/i, "💖", ["cœurs", "hearts"]], [/frite|fries|chip/i, "🍟", ["frites", "fries"]], [/canard|duck/i, "🦆", ["canards", "ducks"]], [/poisson|fish/i, "🐟", ["poissons", "fish"]], [/chaussette|sock/i, "🧦", ["chaussettes", "socks"]], [/banane|banana/i, "🍌", ["bananes", "bananas"]]];
    const CITIES = [["Lyon", "Leeds"], ["Brest", "Bristol"], ["Paris", "Paris"], ["Annecy", "Cheddar"], ["Lille", "Liverpool"], ["Marseille", "Brighton"], ["Trifouilly", "Little Snoring"], ["Genève", "Geneva"]];
    const quota = L(20, 30, 40, 50, 60), sec = L(10, 10, 9, 8, 8);
    let ok = 0, totalDrops = 0;
    const cities = sample(CITIES, 5);
    $("#stage").addEventListener("click", e => { const s = e.target.closest("[data-s]"); if (s && $("#tx")) $("#tx").value = s.dataset.s; });
    for (let r = 0; r < 5; r++) {
      const city = T(cities[r]), want = pick(KEYS);
      const sugs = shuffle([want, ...sample(KEYS.filter(k => k !== want), 2)]).map(k => T(`Averse de ${T(k[2])} sur ${city}`, `${T(k[2])} showers over ${city}`).replace(/^./, c => c.toUpperCase()));
      const txt = await ask(T(`${r + 1}/5 · ${city} commande : ${quota} ${want[1]}`, `${r + 1}/5 · ${city} orders: ${quota} ${want[1]}`), T(`Ta prévision pour ${city}`, `Your forecast for ${city}`), 0, `<div class="row">${sugs.map(s => `<button class="btn small alt" data-s="${esc(s)}">${esc(s)}</button>`).join("")}</div><div class="row"><span class="tag">✅ ${ok}</span></div>`);
      const ems = KEYS.filter(k => k[0].test(txt)).map(k => k[1]); if (!ems.length) ems.push(pick(["🥔", "🦆", "🧦", "🍝"]));
      screen(`<div class="card stack"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><p class="big-t">🎤 « ${esc(txt)} »</p><div class="timer" id="tm">${sec}</div></div>
        <div class="row"><span class="tag">${want[1]} <b id="got">0</b> / ${quota}</span></div>
        <div class="arena" style="height:300px;background:linear-gradient(#bfe8ff,#fff)"><canvas id="cv"></canvas><b style="position:absolute;bottom:8px;left:50%;transform:translateX(-50%);font-family:var(--f-display);font-size:1.4rem">🏙️ ${esc(city)}</b></div>
        <div class="row"><span class="label">${T("Volume", "Volume")}</span><div class="meter" style="flex:1"><i id="lv" style="width:0"></i></div>${btn("tap", "🎵", "big")}</div><p class="muted" id="mic">${T("Micro : demande en cours…", "Mic: asking…")}</p></div>`);
      let tapLv = 0, got = 0, acc = 0;
      on("tap", () => { tapLv = Math.min(1, tapLv + .3); beep(rint(400, 800), .08, "sine"); });
      let mic = null; micStart().then(m => { mic = m; const e = $("#mic"); if (e) e.textContent = m ? T("Micro actif : chante !", "Mic on: sing!") : T("Pas de micro : tape sur 🎵 en rythme.", "No mic: tap 🎵 in rhythm."); });
      const cv = $("#cv"), ctx = cv.getContext("2d"), W = cv.width = cv.clientWidth * 2, H = cv.height = 600; const drops = [];
      const stopLoop = loop(dt => {
        const lv = Math.max(mic ? mic.level() : 0, tapLv); tapLv = Math.max(0, tapLv - dt * .9); const l = $("#lv"); if (l) l.style.width = lv * 100 + "%";
        acc += lv * 11 * dt; while (acc >= 1) { acc--; const e = pick(ems); drops.push({ x: Math.random() * W, y: -30, v: 200 + Math.random() * 300, e, r: Math.random() * 6 }); if (e === want[1]) { got++; const gg = $("#got"); if (gg) gg.textContent = got; } }
        ctx.clearRect(0, 0, W, H); ctx.font = "48px serif"; ctx.textAlign = "center";
        drops.forEach(d => { d.y += d.v * dt; d.r += dt * 2; ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.r); ctx.fillText(d.e, 0, 0); ctx.restore(); });
        while (drops.length && drops[0].y > H + 40) drops.shift();
      });
      await new Promise(r2 => countdown(sec, "tm", r2)); stopLoop(); if (mic) mic.stop(); cleanupTimers();
      const sat = got >= quota; if (sat) { ok++; yay(); } else fail(); totalDrops += got;
      await wait(sat ? T(`${city} est ravie !`, `${city} is delighted!`) : T(`${city} est déçue`, `${city} is disappointed`), `<p class="big-t">${got} / ${quota} ${want[1]}</p><div class="say">📺 ${!ems.includes(want[1]) ? T("Tu n'as même pas chanté ce qu'ils voulaient.", "You didn't even sing what they wanted.") : R([["Les habitants remercient (sauf ceux qui sont dessous).", "Locals say thanks (except the ones underneath)."], ["Les météorologues portent plainte.", "The meteorologists are suing."], ["Les assurances ne couvrent pas ça.", "Insurance does not cover this."]])}</div>`);
    }
    end(T(`${ok}/5 villes satisfaites`, `${ok}/5 happy cities`), T(`${totalDrops} objets livrés par voie céleste. Les météorologues sont en arrêt maladie.`, `${totalDrops} items delivered by sky. All meteorologists are on sick leave.`), "🌦️", { score: ok });
  } });

/* 17. Évasion de la Machine à Laver */
G({ n: 17, icon: "🧦", unit: ["chaussettes", "socks"], stars: [2, 4, 7],
  name: ["Évasion de la Machine à Laver", "Washing Machine Escape"],
  pitch: ["Tu es une chaussette. Échappe-toi avant l'essorage.", "You are a sock. Escape before the spin cycle."],
  how: ["Saute quand ta chaussette passe devant le hublot bleu. Chaque évasion libère une chaussette et lance une machine plus rapide. 3 vies en tout. Le slip rebelle ralentit le tambour une fois par machine.", "Jump when your sock passes the blue porthole. Each escape frees a sock and starts a faster machine. 3 lives in total. The rebel pants slow the drum once per machine."],
  async start(g) {
    await intro(g);
    const base = L(1.3, 1.5, 1.8, 2.1, 2.4), win = L(.42, .36, .32, .28, .24);
    let speed = base, ang = 0, lives = 3, slip = true, slowT = 0, done = false, freed = 0, dir = 1;
    screen(`<div class="card stack center">
      <div class="row center"><span class="tag">🧦 <b id="fr">0</b></span><span class="tag">❤️ <span id="lf">3</span></span><span class="tag">🌀 <span id="mc">1</span></span></div>
      <div class="arena" style="width:min(100%,340px);aspect-ratio:1;border-radius:50%;background:#dfe9ef"><canvas id="cv"></canvas></div>
      <div class="row center">${btn("j", "🦘 " + T("Sauter", "Jump"), "big")}${btn("s", "🩲 " + T("Slip rebelle", "Rebel pants"), "pink")}</div>
      <div class="say" id="say">${T("Le slip : « Courage camarade, on sort d'ici ensemble. »", "Pants: \"Courage, comrade, we're getting out together.\"")}</div></div>`);
    const cv = $("#cv"), ctx = cv.getContext("2d"), W = cv.width = Math.max(300, cv.clientWidth * 2); cv.height = W; const C = W / 2, Rr = W * .33, DOOR = -Math.PI / 4;
    loop(dt => {
      if (done) return false;
      slowT = Math.max(0, slowT - dt); ang += (slowT ? speed * .35 : speed) * dt * dir;
      ctx.clearRect(0, 0, W, W); const dg = ctx.createRadialGradient(C, C * .8, 10, C, C, Rr + 40); dg.addColorStop(0, "#ffffff"); dg.addColorStop(1, "#bcd7e6"); ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(C, C, Rr + 30, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(42,26,31,.15)"; ctx.lineWidth = 3; for (let k = 0; k < 12; k++) { const a = ang * 1.3 + k * Math.PI / 6; ctx.beginPath(); ctx.moveTo(C + Math.cos(a) * 30, C + Math.sin(a) * 30); ctx.lineTo(C + Math.cos(a) * (Rr + 26), C + Math.sin(a) * (Rr + 26)); ctx.stroke(); }
      ctx.lineWidth = 12; ctx.strokeStyle = "#2a1a1f"; ctx.beginPath(); ctx.arc(C, C, Rr + 30, 0, 7); ctx.stroke();
      ctx.fillStyle = "rgba(67,185,245,.55)"; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(C + Math.cos(DOOR) * Rr, C + Math.sin(DOOR) * Rr, 58, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#2a1a1f"; ctx.font = "900 26px Nunito, sans-serif"; ctx.textAlign = "center"; ctx.fillText(T("SORTIE", "EXIT"), C + Math.cos(DOOR) * Rr, C + Math.sin(DOOR) * Rr - 78);
      ctx.font = `${W / 10}px serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      for (let k = 1; k < 6; k++) { const a = ang * 1.3 + k * 1.05; ctx.fillText(["👕", "🧦", "👖", "🩳", "🧣"][k - 1], C + Math.cos(a) * Rr * .5, C + Math.sin(a) * Rr * .5); }
      ctx.font = `${W / 7}px serif`; ctx.fillText("🧦", C + Math.cos(ang) * Rr, C + Math.sin(ang) * Rr);
    });
    const finish = () => { done = true; end(freed ? T(`${freed} chaussette(s) libérée(s) !`, `${freed} sock(s) freed!`) : T("Essorée…", "Spun dry…"), freed ? T("Elles vivent désormais derrière le radiateur, seules mais libres.", "They now live behind the radiator, alone but free.") : T("Tu ressors propre, mais seule. Ta jumelle a disparu.", "You come out clean but alone. Your twin is gone."), freed ? "🧦" : "🌀", { score: freed }); };
    on("j", () => {
      if (done) return; const d = Math.atan2(Math.sin(ang - DOOR), Math.cos(ang - DOOR));
      if (Math.abs(d) < win) {
        freed++; yay(); $("#fr").textContent = freed; $("#mc").textContent = freed + 1; speed = base + freed * .35; slip = true; $("#s").disabled = false;
        if (S.level >= 3 && Math.random() < .4) dir = -dir;
        $("#say").textContent = R([["Évadée ! Machine suivante, programme coton 90°.", "Escaped! Next machine, cotton 90°."], ["Libre ! Une autre chaussette prend sa place.", "Free! Another sock takes its place."], ["Évasion réussie. La machine suivante est furieuse.", "Escape done. The next machine is furious."]]) + (dir < 0 ? " " + T("Elle tourne à l'envers !", "It spins backwards!") : "");
        return;
      }
      lives--; fail(); speed += .3; $("#lf").textContent = lives; $("#say").textContent = R([["BONK. Tu as percuté un jean.", "BONK. You hit a pair of jeans."], ["Raté ! Le tambour accélère.", "Missed! The drum speeds up."]]);
      if (lives <= 0) finish();
    });
    on("s", () => { if (!slip || done) return; slip = false; slowT = 4; $("#s").disabled = true; $("#say").textContent = T("Le slip se coince dans le tambour ! Ça ralentit !", "The pants jam the drum! It slows down!"); boing(); });
    const kd = e => { if (e.key === " " || e.key === "ArrowUp") { e.preventDefault(); $("#j").click(); } };
    window.addEventListener("keydown", kd); onLeave(() => window.removeEventListener("keydown", kd));
  } });

/* 18. Duel de Regard avec un Croissant */
G({ n: 18, icon: "🥐", unit: ["s", "s"], stars: [10, 20, 35],
  name: ["Duel de Regard avec un Croissant", "Staring Contest with a Croissant"],
  pitch: ["Le premier qui cligne perd. Le croissant n'a pas d'yeux.", "First to blink loses. The croissant has no eyes."],
  how: ["Pose le doigt (ou la souris, bouton enfoncé) sur l'œil et suis-le : il se balade de plus en plus vite. Si tu lâches ou si tu sors du cercle, tu as cligné. Combien de secondes tiendras-tu ?", "Put your finger (or hold the mouse button) on the eye and follow it: it wanders faster and faster. Let go or leave the circle and you've blinked. How many seconds can you last?"],
  async start(g) {
    await intro(g);
    const rad = L(70, 62, 55, 48, 42), sp0 = L(.6, .8, 1, 1.2, 1.4);
    let run = false, t = 0, over = false, ex = .5, ey = .5, vx = 0, vy = 0, px = -1, py = -1;
    screen(`<div class="card stack center" style="user-select:none">
      <div class="row center"><span style="font-size:3rem" id="cr">🥐</span><b class="big-t" id="t">0.0 s</b></div>
      <div class="arena" id="ar" style="height:360px;width:100%;touch-action:none;background:radial-gradient(circle at 50% 40%,#fff6e0,#f0d9a8)"><div id="eye" style="position:absolute;width:${rad * 2}px;height:${rad * 2}px;border-radius:50%;border:4px dashed var(--ink);display:grid;place-items:center;font-size:3rem;transform:translate(-50%,-50%);left:50%;top:50%;background:rgba(255,255,255,.6)">👁️</div></div>
      <div class="say" id="say">${T("Pose le doigt sur l'œil et ne le lâche plus.", "Put your finger on the eye and don't let go.")}</div></div>`);
    const ar = $("#ar"), eye = $("#eye");
    const DIST = [["Une mouche passe.", "A fly goes by."], ["Le croissant semble sourire.", "The croissant seems to smile."], ["Quelqu'un dit ton prénom.", "Someone says your name."], ["Tes yeux piquent un peu.", "Your eyes sting a bit."], ["Le croissant ne cligne pas. Il n'a jamais cligné.", "The croissant isn't blinking. It never has."], ["Une miette tombe. Suspense.", "A crumb falls. Suspense."], ["Le croissant se feuillette lui-même.", "The croissant flakes itself."]];
    const blink = why => { if (over) return; over = true; run = false; fail(); const s = Math.round(t * 10) / 10; end(T("Tu as cligné.", "You blinked."), T(`${why} Tenu ${s} s. Le croissant gagne, comme toujours. Il est désormais un peu rassis.`, `${why} Lasted ${s} s. The croissant wins, as always. It's now slightly stale.`), "🥐", { score: s }); };
    const inEye = () => { const r = ar.getBoundingClientRect(); return Math.hypot(px - (r.left + ex * r.width), py - (r.top + ey * r.height)) <= rad; };
    ar.addEventListener("contextmenu", e => e.preventDefault());
    ar.addEventListener("pointerdown", e => { if (over || run) return; px = e.clientX; py = e.clientY; if (!inEye()) return; ar.setPointerCapture(e.pointerId); run = true; beep(500, .05); $("#say").textContent = T("Ne cligne pas…", "Don't blink…"); });
    ar.addEventListener("pointermove", e => { px = e.clientX; py = e.clientY; });
    const up = () => { if (run) blink(T("Tu as lâché.", "You let go.")); };
    ar.addEventListener("pointerup", up); ar.addEventListener("pointercancel", up);
    loop(dt => {
      if (over) return false;
      if (!run) return;
      t += dt; const sp = sp0 * (1 + t / 12) * .25;
      vx += (Math.random() - .5) * sp * dt * 6; vy += (Math.random() - .5) * sp * dt * 6; const m = Math.hypot(vx, vy); if (m > sp) { vx *= sp / m; vy *= sp / m; }
      ex += vx * dt; ey += vy * dt; if (ex < .12 || ex > .88) vx = -vx; if (ey < .15 || ey > .85) vy = -vy; ex = clamp(ex, .12, .88); ey = clamp(ey, .15, .85);
      eye.style.left = ex * 100 + "%"; eye.style.top = ey * 100 + "%";
      const te = $("#t"); if (te) te.textContent = t.toFixed(1) + " s";
      if (!inEye()) blink(T("Ton regard a dérivé.", "Your gaze drifted."));
    });
    every(2500, () => { if (run) { $("#say").textContent = R(DIST); beep(rint(200, 900), .08, "triangle"); $("#cr").style.transform = `rotate(${rint(-20, 20)}deg) scale(${1 + Math.random() * .3})`; } });
  } });

/* 19. Escape Game Administratif (généré à chaque partie) */
G({ n: 19, icon: "🗂️", unit: ["démarches", "steps"], low: true, stars: () => { const p = L(4, 5, 6, 7, 8) + 1; return [p * 3, p * 2, p + 1]; },
  name: ["Escape Game Administratif", "Bureaucratic Escape Room"],
  pitch: ["Pour sortir, il faut le formulaire B12. On ne le délivre qu'avec le formulaire B12.", "To get out you need Form B12. It's only issued with Form B12."],
  how: ["La préfecture change à chaque partie. Chaque guichet te dit ce qu'il exige. Note-le, déduis le bon ordre et sors avec le B12 en un minimum de démarches. Moins, c'est mieux. Aux niveaux élevés, des guichets ferment pour la pause café.", "The prefecture is different every game. Each desk tells you what it requires. Remember it, work out the right order and exit with the B12 in as few steps as possible. Fewer is better. On higher levels, desks close for coffee breaks."],
  async start(g) {
    await intro(g);
    const PAPERS = [["Attestation C3", "Certificate C3"], ["Laissez-passer A38", "Pass A38"], ["Photo d'identité ratée", "Failed ID photo"], ["Ticket n° 847", "Ticket no. 847"], ["Certificat de non-existence", "Certificate of non-existence"], ["Justificatif de justificatif", "Proof of proof"], ["Tampon du tampon", "Stamp of the stamp"], ["Formulaire Cerfa 0", "Form zero"], ["Dérogation exceptionnelle", "Special exemption"], ["Récépissé de récépissé", "Receipt for the receipt"]];
    const DESKN = [["Guichet des Attestations", "Certificates Desk"], ["Bureau des Laissez-passer", "Passes Office"], ["Photomaton", "Photo booth"], ["Distributeur de tickets", "Ticket machine"], ["Service des Archives", "Archives"], ["Guichet 4 bis", "Desk 4b"], ["Bureau du Sous-Chef", "Deputy Head's Office"], ["Accueil", "Reception"], ["Réclamations", "Complaints"], ["Cave", "Basement"]];
    const k = L(4, 5, 6, 7, 8), closeP = L(0, 0, .15, .2, .25);
    const ids = sample([...PAPERS.keys()], k);
    // papier i exige 0 à 2 papiers parmi les précédents ; le B12 exige le dernier papier + un autre
    const desks = ids.map((pid, i) => ({ give: pid, name: DESKN[pid], need: i === 0 ? [] : sample(ids.slice(0, i), Math.min(i, rint(1, 2))) }));
    const b12need = [ids[k - 1], ...(k > 2 ? sample(ids.slice(0, k - 1), 1) : [])];
    const all = shuffle([...desks, { b12: true, name: ["Guichet 1 · Délivrance du B12", "Desk 1 · B12 Issuing"], need: b12need }, { exit: true, name: ["🚪 Sortie", "🚪 Exit"], need: ["b12"] }]);
    const inv = new Set(); let tries = 0, msg = T("Bienvenue à la Préfecture. Il est 11 h 58. On ferme à midi.", "Welcome to the Prefecture. It's 11:58. We close at noon."), closed = -1;
    const pn = id => id === "b12" ? T("Formulaire B12", "Form B12") : T(PAPERS[id]);
    while (true) {
      closed = Math.random() < closeP ? rint(0, all.length - 2) : -1;
      const i = await choose(T("Où vas-tu ?", "Where to?"), all.map((d, j) => `${esc(T(d.name))}${j === closed ? " ☕" : ""}`), `<div class="row"><span class="tag">🗂️ ${tries} ${T("démarches", "steps")}</span></div><div class="say">🧑‍💼 ${esc(msg)}</div><div class="row"><span class="label">${T("Ta pochette", "Your folder")}</span>${[...inv].map(x => `<span class="tag">📄 ${esc(pn(x))}</span>`).join("") || `<span class="muted">${T("vide", "empty")}</span>`}</div>`);
      tries++; beep(400, .06); const d = all[i];
      if (i === closed) { msg = T("« Fermé pour la pause café. Revenez plus tard. Ou jamais. »", "\"Closed for coffee break. Come back later. Or never.\""); continue; }
      const miss = d.need.filter(x => !inv.has(x));
      if (miss.length) { msg = T(`« Il me faut : ${miss.map(pn).join(" + ")}. »`, `"I need: ${miss.map(pn).join(" + ")}."`); continue; }
      if (d.exit) return end(T("Évadé !", "Escaped!"), T(`En ${tries} démarches. Il est 11 h 59. Un exploit administratif.`, `In ${tries} steps. It's 11:59. A bureaucratic triumph.`), "🗂️", { score: tries });
      const gid = d.b12 ? "b12" : d.give;
      if (inv.has(gid)) { msg = T("« Vous l'avez déjà. Vous voulez un double ? Il faut le formulaire. »", "\"You already have it. Want a copy? That needs a form.\""); continue; }
      inv.add(gid); msg = T(`« Voici : ${pn(gid)}. Suivant ! »`, `"Here you go: ${pn(gid)}. Next!"`); boing();
    }
  } });

/* 20. Le Concierge de l'Ascenseur Vers Nulle Part */
G({ n: 20, icon: "🛗", unit: ["pièces", "coins"], stars: [20, 40, 60],
  name: ["Le Concierge de l'Ascenseur Vers Nulle Part", "Concierge of the Lift to Nowhere"],
  pitch: ["Les étages s'appellent « Mardi » et « Odeur de pain ». Les passagers se plaignent quand même.", "Floors are called \"Tuesday\" and \"Smell of bread\". Passengers complain anyway."],
  how: ["12 passagers. Appuie sur l'étage demandé avant que la patience s'épuise. Plus tu es rapide, plus le pourboire est gros, et les séries de bons étages le doublent. Les boutons changent de place, et à partir du niveau 3, ils bougent pendant que tu cherches.", "12 passengers. Press the requested floor before patience runs out. The faster you are, the bigger the tip, and runs of correct floors double it. Buttons move around, and from level 3 they shuffle while you look."],
  async start(g) {
    await intro(g);
    const FL = [["Mardi", "Tuesday"], ["Odeur de pain", "Smell of bread"], ["-∞", "-∞"], ["Presque 3", "Almost 3"], ["Hier", "Yesterday"], ["Le Silence", "The Silence"], ["Rez-de-plafond", "Ground ceiling"], ["Chez Mamie", "Grandma's"], ["π", "π"], ["Bientôt", "Soon"], ["Le Toit du Sous-sol", "Basement roof"], ["42", "42"]];
    const PAX = ["🧑‍💼", "👵", "🧛", "🐧", "🤖", "🧜", "👨‍🍳", "🦒", "🧙", "🦖"];
    const COMPL = [["« C'était plus rapide à pied. »", "\"Walking was faster.\""], ["« La musique d'ascenseur était trop joyeuse. »", "\"The lift music was too cheerful.\""], ["« Je voulais Mardi, mais un autre Mardi. »", "\"I wanted Tuesday, but a different Tuesday.\""], ["« Vous avez freiné avec arrogance. »", "\"You braked arrogantly.\""]];
    const nF = L(6, 9, 9, 12, 12), sec = L(6, 5, 5, 4, 4), moving = S.level >= 3;
    const floors = sample([...FL.keys()], nF);
    let tips = 0, run = 0;
    for (let k = 1; k <= 12; k++) {
      const want = pick(floors), who = pick(PAX);
      const r = await new Promise(res => {
        screen(`<div class="card stack"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div class="row"><span class="tag">${k}/12</span><span class="tag">💰 ${tips}</span><span class="tag">🔥 ${run}</span></div><div class="timer" id="tm">${sec}</div></div>
          <div class="row" style="flex-wrap:nowrap"><span style="font-size:3rem">${who}</span><div class="say">« ${T("Étage", "Floor")} ${esc(T(FL[want]))}, ${T("s'il vous plaît", "please")}. »</div></div>
          <div class="opts" id="pad" style="grid-template-columns:repeat(3,minmax(0,1fr))"></div></div>`);
        let done = false;
        const draw = () => { $("#pad").innerHTML = shuffle(floors).map(i => `<button class="btn alt" data-f="${i}" style="font-size:.95rem;padding:10px 4px;overflow-wrap:anywhere">${esc(T(FL[i]))}</button>`).join(""); onAll("[data-f]", el => { if (done) return; done = true; cd.stop(); res({ ok: +el.dataset.f === want, left: cd.left }); }); };
        const cd = countdown(sec, "tm", () => { if (!done) { done = true; res({ ok: false, left: 0 }); } });
        draw(); if (moving) every(L(9e9, 9e9, 1800, 1400, 1100), () => { if (!done) draw(); });
      });
      cleanupTimers();
      let tip = 0;
      if (r.ok) { run++; tip = (1 + r.left) * (run >= 3 ? 2 : 1); tips += tip; boing(); } else { run = 0; fail(); }
      await wait(r.ok ? T(`Ding ! +${tip} 💰`, `Ding! +${tip} 💰`) : T("Mauvais étage…", "Wrong floor…"), `<div class="say">${who} ${esc(R(COMPL))}</div>`);
    }
    end(T(`Service terminé · ${tips} pièces`, `Shift over · ${tips} coins`), T("L'ascenseur ne mène toujours nulle part. Mais il y mène bien.", "The lift still goes nowhere. But it goes there well."), "🛗", { score: tips });
  } });

/* 21. Philosophe de Trottinette */
G({ n: 21, icon: "🛴", unit: ["m", "m"], stars: [400, 800, 1300],
  name: ["Philosophe de Trottinette", "Scooter Philosopher"],
  pitch: ["Chaque obstacle te pose une question existentielle avant de te laisser passer.", "Every obstacle asks you an existential question before letting you through."],
  how: ["Un obstacle arrive sur une des 3 voies et te pose une question. Chaque réponse t'envoie sur une voie (⬅️ ⬆️ ➡️) : choisis une réponse qui t'écarte de l'obstacle, idéalement vers la pièce 🪙. Le silence = la chute. Le temps de réponse raccourcit. 3 vies.", "An obstacle comes down one of 3 lanes and asks you a question. Each answer sends you to a lane (⬅️ ⬆️ ➡️): pick an answer that steers you away from the obstacle, ideally towards the 🪙 coin. Silence = crash. Answer time shrinks. 3 lives."],
  async start(g) {
    await intro(g);
    const Q = [
      [["Si un plot tombe en forêt, est-il encore orange ?", "If a cone falls in a forest, is it still orange?"], [["Oui", "Yes"], ["Seulement le dimanche", "Only on Sundays"], ["Il devient beige", "It turns beige"]]],
      [["Le trottoir te regarde-t-il aussi ?", "Does the pavement look back at you?"], [["Toujours", "Always"], ["Il fait semblant", "It's pretending"], ["Il est timide", "It's shy"]]],
      [["Avancer, est-ce juste reculer dans l'autre sens ?", "Is going forward just going backward the other way?"], [["Évidemment", "Obviously"], ["J'ai mal à la tête", "My head hurts"], ["Demande au GPS", "Ask the GPS"]]],
      [["Un pigeon a-t-il des regrets ?", "Does a pigeon have regrets?"], [["Un seul : toi", "Just one: you"], ["Il n'a que ça", "That's all it has"], ["Il a un avocat", "It has a lawyer"]]],
      [["Pourquoi rouler si on finit par s'arrêter ?", "Why ride if you'll stop eventually?"], [["Pour le vent", "For the wind"], ["Pour fuir ce plot", "To escape this cone"], ["Par habitude", "Out of habit"]]],
      [["La flaque est-elle un miroir triste ?", "Is a puddle a sad mirror?"], [["Elle va bien", "She's fine"], ["Comme nous tous", "Like all of us"], ["C'est une piscine ratée", "It's a failed pool"]]],
      [["Qui conduit vraiment : toi ou la trottinette ?", "Who's really driving: you or the scooter?"], [["Elle", "It is"], ["Le destin", "Destiny"], ["Mamie", "Grandma"]]],
      [["Un feu rouge a-t-il des sentiments ?", "Does a red light have feelings?"], [["Il rougit", "It blushes"], ["Il est vert de rage", "It's green with rage"], ["Il clignote de joie", "It blinks with joy"]]],
      [["Le casque protège-t-il aussi les idées ?", "Does a helmet protect your ideas too?"], [["Surtout les mauvaises", "Mostly the bad ones"], ["Non, elles s'envolent", "No, they fly away"], ["Quelles idées ?", "What ideas?"]]],
      [["Le vent est-il juste de l'air pressé ?", "Is wind just air in a hurry?"], [["Il est en retard", "It's running late"], ["Oui, comme moi", "Yes, like me"], ["Il fuit quelque chose", "It's fleeing something"]]]
    ];
    const OBS = ["🚧", "🐦", "🗑️", "🕳️", "🐌", "🧓", "🛒", "🐕"];
    const base = L(4.5, 4, 3.5, 3, 2.6), two = S.level >= 3;
    let lives = 3, dist = 0, lane = 1, k = 0;
    const lanesHtml = (ob, coin) => `<div class="arena" style="height:150px;display:grid;grid-template-columns:repeat(3,1fr);background:repeating-linear-gradient(90deg,#d8d8d8 0 2px,transparent 2px 33.33%),#efefef">${[0, 1, 2].map(i => `<div style="display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:8px 0;font-size:2.4rem">${ob.includes(i) ? `<span>${pick(OBS)}</span>` : coin === i ? "<span>🪙</span>" : "<span></span>"}${i === lane ? "<span>🛴</span>" : "<span></span>"}</div>`).join("")}</div>`;
    while (lives > 0) {
      k++; const sec = Math.max(1.4, base - k * .08);
      const ob = two && Math.random() < .5 ? sample([0, 1, 2], 2) : [rint(0, 2)];
      const free = [0, 1, 2].filter(i => !ob.includes(i)); const coin = Math.random() < .6 ? pick(free) : -1;
      const [q, a] = pick(Q); const ans = shuffle(a);
      const pickL = await new Promise(res => {
        screen(`<div class="card stack"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div class="row"><span class="tag">❤️ ${lives}</span><span class="tag">📏 ${dist} m</span></div><div class="timer" id="tm">${Math.ceil(sec)}</div></div>
          ${lanesHtml(ob, coin)}
          <p class="big-t">🤔 ${esc(T(q))}</p>
          <div class="opts" style="grid-template-columns:repeat(3,minmax(0,1fr))">${ans.map((x, i) => `<button class="opt" data-a="${i}">${["⬅️", "⬆️", "➡️"][i]}<br>${esc(T(x))}</button>`).join("")}</div></div>`);
        let done = false; const fin = v => { if (done) return; done = true; res(v); };
        after(sec * 1000, () => fin(-1)); onAll("[data-a]", el => fin(+el.dataset.a));
        const kd = e => { const i = { ArrowLeft: 0, ArrowUp: 1, ArrowRight: 2 }[e.key]; if (i != null) { e.preventDefault(); fin(i); } };
        window.addEventListener("keydown", kd); onLeave(() => window.removeEventListener("keydown", kd));
      });
      cleanupTimers();
      if (pickL < 0 || ob.includes(pickL)) { lives--; fail(); toast(pickL < 0 ? T("BAM. Le silence n'est pas une réponse.", "BAM. Silence is not an answer.") : T("BAM. Réponse profonde, mauvaise voie.", "BAM. Deep answer, wrong lane."), 1500); }
      else { lane = pickL; const gain = rint(30, 60) + (pickL === coin ? 50 : 0); dist += gain; boing(); toast(pickL === coin ? T(`🪙 +${gain} m ! Sagesse et richesse.`, `🪙 +${gain} m! Wisdom and wealth.`) : R([["L'obstacle médite et te laisse passer.", "The obstacle ponders and lets you by."], ["Réponse profonde. Esquive réussie.", "Deep answer. Dodge successful."]]), 1200); }
      await new Promise(r2 => after(700, r2));
    }
    end(T(`${dist} mètres de sagesse`, `${dist} metres of wisdom`), T(`${k} questions existentielles. Tu ne sais toujours pas pourquoi tu roules.`, `${k} existential questions. You still don't know why you ride.`), "🛴", { score: dist });
  } });

/* 22. Hôtel pour Fantômes Allergiques */
G({ n: 22, icon: "👻", unit: ["fantômes heureux", "happy ghosts"], stars: [6, 9, 11],
  name: ["Gérant d'Hôtel pour Fantômes Allergiques", "Hotel for Allergic Ghosts"],
  pitch: ["Ils détestent la poussière, les draps et le fait d'être morts.", "They hate dust, bedsheets and being dead."],
  how: ["12 clients. Donne à chaque fantôme une chambre libre sans ce qui le fait éternuer. Les chambres restent occupées 2 tours et chaque séjour y laisse une nouvelle saleté. Le ménage enlève tout d'une chambre, mais fait patienter le client. Aux niveaux élevés, les fantômes ont deux allergies.", "12 guests. Give each ghost a free room without what makes them sneeze. Rooms stay occupied for 2 turns, and each stay leaves a new mess. Cleaning wipes a room, but makes the guest wait. On higher levels ghosts have two allergies."],
  async start(g) {
    await intro(g);
    const AL = [["poussière", "dust", "🧹"], ["draps", "sheets", "🛏️"], ["miroirs", "mirrors", "🪞"], ["chats", "cats", "🐈"], ["rappels de leur mort", "reminders they're dead", "⚰️"], ["ail", "garlic", "🧄"]];
    const nA = L(5, 5, 6, 6, 6), nAl = L(1, 1, 2, 2, 2), nRooms = L(4, 4, 4, 3, 3), patience = L(2, 2, 1, 1, 1);
    const rooms = Array.from({ length: nRooms }, (_, i) => ({ n: 101 + i, f: new Set(sample([...Array(nA).keys()], 2)), busy: 0 }));
    let happy = 0, guest = 0, cur = null, wait = 0;
    const NAMES = [["Gaston", "Gus"], ["Lady Brume", "Lady Mist"], ["Le Comte Frisson", "Count Shiver"], ["Josette", "Josie"], ["Baron Boo", "Baron Boo"], ["Mademoiselle Drap", "Miss Sheet"], ["Le Petit Courant d'Air", "Little Draught"]];
    while (guest < 12) {
      if (!cur) { cur = { name: R(NAMES), al: sample([...Array(nA).keys()], nAl) }; wait = 0; }
      const opts = rooms.map(r => r.busy ? `🔒 ${r.n} · ${T("occupée", "occupied")} (${r.busy})` : `🚪 ${r.n} · ${[...r.f].map(i => AL[i][2]).join(" ") || "✨"}`).concat(rooms.map(r => `🧽 ${T("Nettoyer la", "Clean room")} ${r.n}`));
      const i = await choose(`👻 ${esc(cur.name)} : « ${T("Je suis allergique aux", "I'm allergic to")} ${cur.al.map(a => `${T(AL[a][0], AL[a][1])} ${AL[a][2]}`).join(T(" et aux ", " and "))} »`, opts, `<div class="row"><span class="tag">${T("Client", "Guest")} ${guest + 1}/12</span><span class="tag">😊 ${happy}</span>${wait ? `<span class="tag">⏳ ${wait}/${patience}</span>` : ""}</div><p class="muted">${AL.slice(0, nA).map(a => `${a[2]} ${T(a[0], a[1])}`).join(" · ")}</p>`);
      const tickRooms = () => rooms.forEach(r => { if (r.busy) r.busy--; });
      if (i >= nRooms) {
        const r = rooms[i - nRooms]; r.f.clear(); beep(700, .1); tickRooms(); wait++;
        if (wait > patience) { guest++; fail(); toast(T(`${cur.name} en a marre d'attendre et hante l'hôtel d'en face.`, `${cur.name} got tired of waiting and haunts the hotel across the road.`), 2400); cur = null; }
        else toast(T(`Chambre ${r.n} étincelante.`, `Room ${r.n} sparkling.`), 1400);
        continue;
      }
      const r = rooms[i];
      if (r.busy) { fail(); toast(T("Occupée ! Un fantôme y fait déjà des « Bouh ».", "Occupied! A ghost is already going \"Boo\" in there."), 1600); continue; }
      guest++; tickRooms();
      if (cur.al.some(a => r.f.has(a))) { fail(); toast(T(`ATCHOUM ! ${cur.name} traverse le mur et part sans payer.`, `ACHOO! ${cur.name} walks through the wall without paying.`), 2400); }
      else { happy++; yay(); toast(T(`${cur.name} hante la chambre ${r.n} avec bonheur.`, `${cur.name} happily haunts room ${r.n}.`), 2400); r.busy = 2; }
      r.f.add(rint(0, nA - 1)); cur = null;
    }
    end(T(`${happy}/12 fantômes satisfaits`, `${happy}/12 happy ghosts`), happy >= 9 ? T("Cinq étoiles sur le guide de l'Au-delà.", "Five stars in the Afterlife Guide.") : T("Ton hôtel est hanté par de mauvaises critiques.", "Your hotel is haunted by bad reviews."), "👻", { score: happy });
  } });

/* 23. Le Bouton Interdit : appuyer ou pas ? */
G({ n: 23, icon: "🔴", unit: ["bonnes décisions", "right calls"], stars: [8, 15, 25],
  name: ["Le Bouton Interdit", "The Forbidden Button"],
  pitch: ["Un panneau dit NE PAS APPUYER. Chaque appui le rend plus désespéré.", "A sign says DO NOT PRESS. Every press makes it more desperate."],
  how: ["Lis le panneau : il te dit d'appuyer, ou de ne pas appuyer, avec de plus en plus de négations (« ne pas ne pas appuyer »). Appuie seulement quand il le faut, avant la fin de la jauge. Une erreur coûte une vie.", "Read the sign: it tells you to press, or not to press, with more and more negatives (\"do not not press\"). Only press when you should, before the gauge runs out. A mistake costs a life."],
  async start(g) {
    await intro(g);
    const win = L(2.6, 2.2, 1.9, 1.6, 1.3), lives0 = L(3, 3, 2, 2, 1), maxNeg = L(1, 2, 2, 3, 3);
    const MOOD = [["Le panneau est calme.", "The sign is calm."], ["Le panneau transpire.", "The sign is sweating."], ["Le panneau appelle sa mère.", "The sign is calling its mum."], ["Le panneau rédige sa lettre de démission.", "The sign is writing its resignation."], ["Le panneau a fait des études pour ça.", "The sign studied for this."], ["Le panneau a une famille de panneaux.", "The sign has a family of signs."]];
    const sentence = neg => {
      const fr = ["APPUIE", "N'APPUIE PAS", "NE N'APPUIE PAS PAS", "NE PAS NE PAS NE PAS APPUYER"];
      const en = ["PRESS", "DO NOT PRESS", "DON'T NOT PRESS", "DO NOT NOT NOT PRESS"];
      const alt = [[["Appuie, si tu oses", "Press, if you dare"], ["Surtout, appuie", "By all means, press"]], [["Pas touche", "Hands off"], ["Interdit d'appuyer", "Pressing forbidden"]], [["Il est interdit de ne pas appuyer", "It is forbidden not to press"], ["Ne t'abstiens pas d'appuyer", "Don't refrain from pressing"]], [["Il n'est pas interdit de ne pas appuyer", "It is not forbidden not to press"], ["Ne refuse pas de ne pas appuyer", "Don't refuse not to press"]]];
      return Math.random() < .4 ? T(pick(alt[neg])) : T(fr[neg], en[neg]);
    };
    let lives = lives0, score = 0, round = 0, over = false;
    screen(`<div class="card stack center" style="min-height:440px;overflow:hidden">
      <div class="row center"><span class="tag">✅ <b id="sc">0</b></span><span class="tag">❤️ <b id="lv">${lives}</b></span></div>
      <div id="sg" class="banner big-t" style="transform:rotate(-2deg);max-width:420px;min-height:3em;display:grid;place-items:center">…</div>
      <div class="meter" style="width:min(100%,320px)"><i id="tb" style="width:100%;transition:none"></i></div>
      <button class="btn big" id="b" style="border-radius:50%;width:150px;height:150px;background:var(--bg);font-size:1.2rem;color:#fff">${T("LE BOUTON", "THE BUTTON")}</button>
      <p class="muted" id="md">${T(MOOD[0])}</p></div>`);
    let should = false, open = false, t0 = 0;
    const finish = () => { over = true; open = false; const sg = $("#sg"); sg.style.transition = "transform 2s"; sg.style.transform = "translateY(-600px) rotate(40deg)"; after(1200, () => end(score >= 15 ? T("Maître du Bouton", "Button Master") : T("Le panneau a gagné", "The sign won"), `<div class="banner">✉️ ${T("Lettre trouvée par terre : « Je pars élever des chèvres. Ne m'appuyez plus jamais. »", "Letter found on the floor: \"I'm off to raise goats. Never press me again.\"")}</div>`, "🪧", { score })); };
    const verdict = ok => {
      open = false;
      if (ok) { score++; beep(700 + score * 10, .06); } else { lives--; fail(); $("#b").animate([{ transform: "scale(1.15)" }, { transform: "none" }], { duration: 250 }); }
      $("#sc").textContent = score; $("#lv").textContent = lives; $("#md").textContent = T(MOOD[Math.min(MOOD.length - 1, Math.floor(score / 4))]);
      if (lives <= 0) return finish();
      after(450, nextRound);
    };
    const nextRound = () => {
      if (over) return; round++;
      const neg = rint(0, Math.min(maxNeg, 1 + Math.floor(round / 4))); should = neg % 2 === 0;
      const sg = $("#sg"); sg.textContent = sentence(neg); sg.style.transform = `rotate(${rint(-6, 6)}deg) scale(${1 + Math.min(score, 20) * .01})`;
      open = true; t0 = performance.now();
    };
    loop(() => { if (over) return false; if (!open) return; const w = Math.max(.7, win - round * .02); const left = 1 - (performance.now() - t0) / (w * 1000); const tb = $("#tb"); if (tb) tb.style.width = Math.max(0, left * 100) + "%"; if (left <= 0) verdict(!should); });
    on("b", () => { if (!open || over) return; verdict(should); });
    const kd = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); $("#b").click(); } };
    window.addEventListener("keydown", kd); onLeave(() => window.removeEventListener("keydown", kd));
    after(800, nextRound);
  } });

/* 24. Chorégraphe de Moustiques : 3 actes */
G({ n: 24, icon: "🦟", unit: ["bzzz", "bzzz"], stars: [250, 500, 800],
  name: ["Chorégraphe de Moustiques", "Mosquito Choreographer"],
  pitch: ["Monte un ballet aérien de moustiques. Le public te gifle.", "Stage an aerial mosquito ballet. The audience slaps."],
  how: ["3 actes. Dessine la trajectoire au doigt, puis lance le ballet. Des mains frappent au hasard. Points = longueur du trajet × survivants, doublés si le trajet passe par le projecteur ⭐. Les survivants continuent à l'acte suivant.", "3 acts. Draw the flight path with your finger, then start the ballet. Hands slap at random. Points = path length × survivors, doubled if the path goes through the ⭐ spotlight. Survivors carry on to the next act."],
  async start(g) {
    await intro(g);
    const handRate = L(1.2, 1.6, 2, 2.4, 2.8), nMos = L(7, 6, 6, 6, 5);
    let total = 0, alive = nMos;
    for (let act = 1; act <= 3 && alive > 0; act++) {
      const sc = await new Promise(resAct => {
        screen(`<div class="card stack"><div class="row"><span class="tag">🎭 ${T("Acte", "Act")} ${act}/3</span><span class="tag">🦟 ${alive}</span><span class="tag">🎵 ${total}</span></div><p class="big-t">${T("Dessine la chorégraphie", "Draw the choreography")}</p>
          <div class="arena" style="height:360px;background:#f6f0ff;touch-action:none"><canvas id="cv"></canvas></div>
          <div class="row">${btn("go2", "🎻 " + T("Lancer le ballet", "Start the ballet"), "mint")}${btn("clr", T("Effacer", "Clear"), "alt")}</div><div class="say" id="say">🎭 ${T("Le public a payé. Il est armé de tapettes.", "The audience has paid. It is armed with swatters.")}</div></div>`);
        const cv = $("#cv"), ctx = cv.getContext("2d"), W = cv.width = cv.clientWidth * 2, H = cv.height = 720; let path = [], down = false, playing = false;
        const star = { x: rint(150, W - 150), y: rint(150, H - 150) };
        const P = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
        const drawPath = () => { const bg = ctx.createRadialGradient(W / 2, H * .1, 20, W / 2, H / 2, W * .8); bg.addColorStop(0, "#fff6d6"); bg.addColorStop(1, "#e7d6ff"); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "#c0392b"; ctx.fillRect(0, 0, W, 26); for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.arc(x + 30, 26, 30, 0, Math.PI); ctx.fill(); } ctx.fillStyle = "rgba(255,210,63,.35)"; ctx.beginPath(); ctx.arc(star.x, star.y, 70, 0, 7); ctx.fill(); ctx.fillStyle = "#2a1a1f"; ctx.font = "54px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("⭐", star.x, star.y); ctx.font = "44px serif"; for (let x = 40; x < W; x += 90) ctx.fillText("👤", x, H - 24); ctx.strokeStyle = "#7b3fa0"; ctx.setLineDash([12, 12]); ctx.lineWidth = 5; ctx.beginPath(); path.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.setLineDash([]); };
        drawPath();
        cv.addEventListener("pointerdown", e => { if (playing) return; down = true; cv.setPointerCapture(e.pointerId); path = [P(e)]; });
        cv.addEventListener("pointermove", e => { if (!down) return; const p = P(e), l = path[path.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 8) { path.push(p); drawPath(); } });
        cv.addEventListener("pointerup", () => down = false);
        on("clr", () => { if (!playing) { path = []; drawPath(); } });
        on("go2", () => {
          if (playing) return; if (path.length < 10) return toast(T("Dessine une trajectoire plus longue.", "Draw a longer path."));
          playing = true; $("#go2").disabled = true; let len = 0; for (let i = 1; i < path.length; i++) len += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
          len = Math.min(len, 6000);
          const bonus = path.some(([x, y]) => Math.hypot(x - star.x, y - star.y) < 70) ? 2 : 1;
          const mos = Array.from({ length: alive }, (_, k) => ({ d: -k * 40, alive: true, o: [rint(-20, 20), rint(-20, 20)] }));
          const hands = []; let t = 0;
          loop(dt => {
            t += dt; drawPath(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
            if (Math.random() < dt * handRate) hands.push({ x: Math.random() * W, y: Math.random() * H, life: 1.1 });
            ctx.font = "110px serif"; hands.forEach(h => { h.life -= dt; ctx.globalAlpha = clamp(h.life * 2, 0, 1); ctx.fillText("👋", h.x, h.y); }); ctx.globalAlpha = 1;
            for (let i = hands.length - 1; i >= 0; i--) if (hands[i].life <= 0) hands.splice(i, 1);
            let left = 0; ctx.font = "44px serif";
            mos.forEach(m => {
              if (!m.alive) return; m.d += 300 * dt; if (m.d < 0) { left++; return; } if (m.d >= len) return; left++;
              const idx = clamp(Math.floor(m.d / len * path.length), 0, path.length - 1);
              const [x, y] = path[idx]; const mx = x + m.o[0] + Math.sin(t * 20 + m.o[0]) * 8, my = y + m.o[1];
              if (hands.some(h => h.life < .9 && Math.hypot(h.x - mx, h.y - my) < 70)) { m.alive = false; beep(120, .15, "square"); $("#say").textContent = "👏 " + R([["SPLAF. Le public adore.", "SPLAT. The crowd loves it."], ["Un danseur est tombé au combat.", "A dancer has fallen."]]); return; }
              ctx.fillText("🦟", mx, my);
            });
            if (!left) { const surv = mos.filter(m => m.alive).length; alive = surv; resAct(Math.round(len / 100 * surv * bonus)); return false; }
          });
        });
      });
      cleanupTimers(); total += sc;
      await wait(T(`Fin de l'acte ${act} : +${sc} bzzz`, `End of act ${act}: +${sc} bzzz`), `<p>${T(`${alive} danseur(s) encore en vie.`, `${alive} dancer(s) still alive.`)}</p><div class="say">${R([["La critique parle d'une « piqûre de génie ».", "Critics call it \"itchy genius\"."], ["Le public réclame un bis. Et de la crème apaisante.", "The audience demands an encore. And soothing cream."], ["Un moustique a été repéré par l'Opéra.", "A mosquito was spotted by the Opera."]])}</div>`, act < 3 && alive ? T("Acte suivant", "Next act") : T("Tomber le rideau", "Curtain"));
    }
    end(T(`${total} bzzz`, `${total} bzzz`), T(`${alive} moustique(s) saluent sous les applaudissements. Et les claques.`, `${alive} mosquito(es) bow to applause. And slaps.`), "🦟", { score: total });
  } });

/* 25. Pêche à la Wi-Fi + Wifidex */
G({ n: 25, icon: "🎣", unit: ["pts", "pts"], stars: [10, 22, 40],
  name: ["Pêche à la Wi-Fi", "Wi-Fi Fishing"],
  pitch: ["Lance ta canne dans le salon et remonte des réseaux.", "Cast your rod across the living room and reel in networks."],
  how: ["8 lancers. Lance, attends le « ❗ », ferre vite, puis tape pour mouliner. Commun = 1 pt, peu commun = 3, rare = 8, légendaire = 20. Chaque nouveau réseau rejoint ton Wifidex pour toujours : attrape-les tous.", "8 casts. Cast, wait for the \"❗\", strike fast, then tap to reel. Common = 1 pt, uncommon = 3, rare = 8, legendary = 20. Every new network joins your Wifidex forever: catch them all."],
  async start(g) {
    await intro(g);
    const NETS = [[["Livebox-Mamie", "Grandma-Router"], 1], [["FBI_Van_3", "FBI_Van_3"], 3], [["Wi-Fi du voisin (mdp : voisin)", "Neighbour's Wi-Fi (pwd: neighbour)"], 1], [["Le Wi-Fi du Frigo", "Fridge Wi-Fi"], 2], [["PasDeWiFiIci", "NoWiFiHere"], 1], [["Pigeon_Mesh_5G", "Pigeon_Mesh_5G"], 3], [["Bluetooth du Grille-Pain", "Toaster Bluetooth"], 2], [["Réseau du Futur (2087)", "Network from the Future (2087)"], 4], [["Freebox_Licorne", "Unicorn_Hub"], 2], [["Mon_Chat_Est_Admin", "My_Cat_Is_Admin"], 3], [["Hotspot de Dieu", "God's Hotspot"], 4], [["404_Reseau_Introuvable", "404_Network_Not_Found"], 2], [["Wi-Fi_Gratuit_Promis", "Totally_Free_WiFi"], 1], [["Le_Routeur_Hanté", "Haunted_Router"], 3], [["Antenne de la Lune", "Moon Antenna"], 4], [["iPhone de Gérard", "Gerald's iPhone"], 1]];
    const RAR = [["", ""], ["Commun", "Common"], ["Peu commun", "Uncommon"], ["Rare", "Rare"], ["LÉGENDAIRE", "LEGENDARY"]], PTS = [0, 1, 3, 8, 20];
    const bite = L(1100, 900, 750, 620, 500), drain = L(1, 1.2, 1.5, 1.8, 2.1);
    const dex = new Set(store.get("wifidex", []));
    const bag = []; let pts = 0;
    for (let c = 1; c <= 8; c++) {
      const got = await new Promise(res => {
        let st = 0, bit = false, reel = 0; const fin = v => { if (st === 3) return; st = 3; res(v); };
        const fish = pick(NETS.flatMap(n => Array([0, 8, 5, 3, 1][n[1]]).fill(n)));
        const fight = 1 + fish[1] * .35;
        screen(`<div class="card stack center"><div class="row"><span class="tag">${T("Lancer", "Cast")} ${c}/8</span><span class="tag">🏅 ${pts}</span><span class="tag">📖 ${dex.size}/${NETS.length}</span></div>
          <div class="arena" style="height:220px;width:100%;background:linear-gradient(#fff,#d6efff)"><span style="position:absolute;left:8%;bottom:10px;font-size:3rem">🧍🎣</span><span id="fl" style="position:absolute;left:70%;top:45%;font-size:2.4rem;opacity:0">🔴</span><span id="ex" style="position:absolute;left:70%;top:12%;font-size:3rem;opacity:0">❗</span></div>
          <div class="meter" style="width:100%"><i id="rl" style="width:0"></i></div>${btn("act", T("Lancer", "Cast"), "big")}<p class="muted" id="hint"></p></div>`);
        on("act", () => {
          if (st === 0) { st = 1; $("#fl").style.opacity = 1; $("#act").textContent = T("Ferrer !", "Strike!"); $("#hint").textContent = T("Attends le ❗", "Wait for the ❗"); boing(); after(rint(1200, 3500), () => { if (st !== 1) return; bit = true; $("#ex").style.opacity = 1; beep(1000, .1); after(bite, () => { if (st === 1) fin(null); }); }); }
          else if (st === 1) { if (!bit) { fail(); $("#hint").textContent = T("Trop tôt !", "Too early!"); return fin(null); } st = 2; $("#ex").style.opacity = 0; $("#act").textContent = T("Mouliner !", "Reel!"); $("#hint").textContent = fish[1] >= 3 ? T("Ça tire fort ! Tape vite !", "It's pulling hard! Tap fast!") : T("Tape vite !", "Tap fast!"); every(100, () => { if (st === 2) { reel = Math.max(0, reel - drain * fight); const r = $("#rl"); if (r) r.style.width = reel + "%"; } }); after(4500, () => { if (st === 2) fin(null); }); }
          else if (st === 2) { reel += 9; $("#rl").style.width = reel + "%"; beep(300 + reel * 5, .03); if (reel >= 100) fin(fish); }
        });
      });
      cleanupTimers();
      if (got) {
        const isNew = !dex.has(T(got[0], got[0])) && !dex.has(got[0][0]); dex.add(got[0][0]); store.set("wifidex", [...dex]);
        bag.push(got); pts += PTS[got[1]]; yay();
        await wait(`📶 ${esc(T(got[0]))}`, `<p><span class="tag">${T(RAR[got[1]])}</span> <span class="tag">+${PTS[got[1]]} pts</span>${isNew ? ` <span class="tag" style="background:var(--sun)">📖 ${T("NOUVEAU !", "NEW!")}</span>` : ""}</p><div class="say">${R([["Il frétille encore.", "It's still wriggling."], ["Pas de mot de passe. Méfiance.", "No password. Suspicious."], ["Débit : 3 octets par semaine.", "Speed: 3 bytes a week."]])}</div>`);
      }
      else await wait(T("Il s'est échappé…", "It got away…"), `<p>${T("Le réseau est retourné dans la box.", "The network swam back into the router.")}</p>`);
    }
    end(T(`${pts} points de pêche`, `${pts} fishing points`), `<p>📖 Wifidex : <b>${dex.size}/${NETS.length}</b></p><div class="list">${bag.map(b => `<div class="kv"><span>📶 ${esc(T(b[0]))}</span><b>${T(RAR[b[1]])}</b></div>`).join("") || T("Rien. Ton salon est une zone blanche.", "Nothing. Your living room is a dead zone.")}</div>`, "🎣", { score: pts });
  } });

/* 26. Le Jeu Démocratique */
G({ n: 26, icon: "🗳️", unit: ["votes", "votes"], low: true, stars: () => { const d = 2 * (L(5, 6, 7, 7, 8) - 1); return [Math.round(d * 2.6), Math.round(d * 1.9), Math.round(d * 1.4)]; },
  name: ["Le Jeu Démocratique", "The Democratic Game"],
  pitch: ["Chaque mouvement est voté par 12 personnages indécis. L'un vote toujours « banane ».", "Every move is voted on by 12 undecided characters. One always votes \"banana\"."],
  how: ["Propose une direction, l'assemblée vote. Atteins le drapeau en un minimum de votes. Tu as 3 bananes de lobbying : une banane ajoute 3 voix à ta proposition. Attention aux murs 🧱 aux niveaux élevés. Moins de votes = meilleur score.", "Propose a direction, the assembly votes. Reach the flag in as few votes as possible. You have 3 lobbying bananas: a banana adds 3 votes to your proposal. Watch out for 🧱 walls on higher levels. Fewer votes = better score."],
  async start(g) {
    await intro(g);
    const N = L(5, 6, 7, 7, 8), loyal = L(.5, .45, .42, .38, .34), nWalls = L(0, 2, 4, 6, 8), limit = N * 6;
    let x = 0, y = N - 1, votes = 0, bananas = 3; const fx = N - 1, fy = 0;
    const walls = new Set(); while (walls.size < nWalls) { const wx = rint(0, N - 1), wy = rint(0, N - 1); if ((wx !== x || wy !== y) && (wx !== fx || wy !== fy) && wx + wy !== N - 1) walls.add(wx + "," + wy); }
    const DIR = [["Haut", "Up", 0, -1, "⬆️"], ["Bas", "Down", 0, 1, "⬇️"], ["Gauche", "Left", -1, 0, "⬅️"], ["Droite", "Right", 1, 0, "➡️"], ["Banane", "Banana", 0, 0, "🍌"]];
    const NPC = ["🧔", "👩‍🦰", "👴", "🧑‍🎤", "👮", "🧕", "🤠", "👩‍🔬", "🧙", "🐒", "👨‍🍳", "🦸"];
    let bribe = false;
    const draw = (msg = "") => {
      screen(`<div class="card stack"><div class="row"><span class="tag">🗳️ ${votes}</span><span class="tag">🍌 ${bananas}</span></div>
        <div class="arena" style="display:grid;grid-template-columns:repeat(${N},1fr);width:min(100%,380px);aspect-ratio:1;align-self:center">${Array.from({ length: N * N }, (_, i) => { const cx = i % N, cy = Math.floor(i / N); return `<div style="display:grid;place-items:center;border:1px solid #eee;font-size:clamp(1rem,${20 / N}vw,1.6rem);${walls.has(cx + "," + cy) ? "background:#b85c3c" : ""}">${cx === x && cy === y ? "🧍" : cx === fx && cy === fy ? "🚩" : walls.has(cx + "," + cy) ? "🧱" : ""}</div>`; }).join("")}</div>
        <div class="say">${msg || T("L'assemblée attend ta proposition.", "The assembly awaits your proposal.")}</div>
        <div class="row center">${DIR.slice(0, 4).map((d, i) => `<button class="btn" data-d="${i}" aria-label="${T(d[0], d[1])}">${d[4]}</button>`).join("")}<button class="btn ${bribe ? "mint" : "alt"}" id="br" ${bananas ? "" : "disabled"}>🍌 ${T("Lobbying", "Lobby")}${bribe ? " ✓" : ""}</button></div></div>`);
      onAll("[data-d]", (el, i) => vote(i));
      on("br", () => { if (bananas) { bribe = !bribe; draw(msg); } });
    };
    const vote = prop => {
      votes++; const tally = [0, 0, 0, 0, 0]; const ballots = NPC.map((n, k) => { const v = k === 9 ? 4 : Math.random() < loyal ? prop : rint(0, 4); tally[v]++; return v; });
      if (bribe) { tally[prop] += 3; bananas--; bribe = false; }
      const top = Math.max(...tally); const win = pick(tally.map((t, i) => t === top ? i : -1).filter(i => i >= 0));
      const d = DIR[win]; let bonk = false;
      if (win < 4) { const nx = clamp(x + d[2], 0, N - 1), ny = clamp(y + d[3], 0, N - 1); if (walls.has(nx + "," + ny)) { bonk = true; fail(); } else { x = nx; y = ny; boing(); } } else fail();
      const det = `<div class="row" style="gap:6px;margin-top:8px">${NPC.map((n, k) => `<span>${n}${DIR[ballots[k]][4]}</span>`).join("")}</div>`;
      if (x === fx && y === fy) return end(T(`Drapeau atteint en ${votes} votes !`, `Flag reached in ${votes} votes!`), T("La démocratie a parlé, lentement.", "Democracy has spoken, slowly."), "🚩", { score: votes });
      if (votes >= limit) return end(T("Mandat expiré", "Term expired"), T("L'assemblée s'est dissoute pour aller manger une banane.", "The assembly dissolved to go and eat a banana."), "🍌", { score: limit + 10 });
      draw(`${T("Résultat", "Result")} : <b>${d[4]} ${T(d[0], d[1])}</b> (${top} ${T("voix", "votes")})${win === 4 ? T(" · Le personnage mange une banane sur place.", " · The character eats a banana on the spot.") : bonk ? T(" · BONK, un mur.", " · BONK, a wall.") : ""}${det}`);
    };
    draw();
  } });
