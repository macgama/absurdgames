"use strict";
/* Jeux 87 à 93 (entre potes) */

/* saisie d'un nombre (un joueur à la fois) */
function askNum(title, min, max, extra = "", def) {
  return new Promise(r => {
    const d = def ?? Math.round((min + max) / 2);
    screen(`<div class="card stack center"><p class="big-t">${title}</p>${extra}
      <input id="nm" type="number" inputmode="numeric" min="${min}" max="${max}" value="${d}" style="font-size:2rem;text-align:center;max-width:200px">
      <div class="row center">${btn("m5", "−5", "alt small")}${btn("m1", "−1", "alt small")}${btn("p1", "+1", "alt small")}${btn("p5", "+5", "alt small")}</div>
      ${btn("ok", T("Valider", "Submit"), "big mint")}</div>`);
    const i = $("#nm"), add = k => { i.value = clamp((+i.value || 0) + k, min, max); };
    on("m5", () => add(-5)); on("m1", () => add(-1)); on("p1", () => add(1)); on("p5", () => add(5));
    on("ok", () => r(clamp(Math.round(+i.value || 0), min, max)));
    i.addEventListener("keydown", e => { if (e.key === "Enter") r(clamp(Math.round(+i.value || 0), min, max)); });
  });
}
/* écran partagé à deux : la moitié du haut est retournée pour le joueur d'en face */
const duelHtml = (p1, p2, mid = "") => `<div class="arena" id="ar" style="width:100%;box-sizing:border-box;height:min(78vh,640px);padding:0;display:grid;grid-template-rows:1fr auto 1fr;background:#fff8ec">
  <button id="z0" style="transform:rotate(180deg);border:0;border-bottom:3px solid var(--ink);background:#ffd0cc;font-family:var(--f-display);font-size:1.6rem;touch-action:none;cursor:pointer;color:var(--ink)"><span id="l0">${pname(p1)}</span></button>
  <div id="mid" style="text-align:center;padding:10px;font-family:var(--f-display);font-size:1.6rem;background:#fff">${mid}</div>
  <button id="z1" style="border:0;border-top:3px solid var(--ink);background:#cdeefe;font-family:var(--f-display);font-size:1.6rem;touch-action:none;cursor:pointer;color:var(--ink)"><span id="l1">${pname(p2)}</span></button></div>`;

/* 87. Le Duel au Saucisson : réflexes à deux sur le même écran */
G({ n: 87, icon: "🤠", mp: true, players: "2", name: ["Le Duel au Saucisson", "The Sausage Showdown"],
  pitch: ["Deux cow-boys, un saucisson. Le premier qui dégaine au bon mot gagne.", "Two cowboys, one salami. The first to draw on the right word wins."],
  how: ["Posez l'appareil à plat entre vous deux : chacun a sa moitié d'écran. Quand le shérif crie « SAUCISSON ! », tapez votre moitié le plus vite possible. Mais attention aux faux départs : « SAUCISSE », « SALSIFIS »… Taper trop tôt donne le point à l'autre.", "Lay the device flat between you: each player has half the screen. When the sheriff shouts \"SALAMI!\", tap your half as fast as you can. Beware of false starts: \"SALAD\", \"SALSA\"… Tapping too early gives the point to the other player."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 2);
    const need = LEN(2, 3, 5);
    const FAKE = [["SAUCISSE !", "SAUSAGE!"], ["SALSIFIS !", "SALSA!"], ["SAUCIÈRE !", "SALAD!"], ["SAUCISSON ?", "SALAMI?"], ["SAXOPHONE !", "SAXOPHONE!"], ["SAUMON !", "SALMON!"], ["SOUCI !", "SOLAMI!"]];
    let round = 0;
    while (ps.every(p => p.score < need)) {
      round++;
      screen(`<div class="card stack center" style="padding:10px">${duelHtml(ps[0], ps[1], `🤠 ${T("Manche", "Round")} ${round} · ${ps[0].score} - ${ps[1].score}`)}</div>`);
      const winner = await new Promise(res => {
        let live = false, done = false; const mid = $("#mid");
        const tap = i => { if (done) return; done = true; if (live) { beep(900, .1, "square"); res(i); } else { fail(); mid.textContent = `😬 ${T("Faux départ de", "False start by")} ${ps[i].name} !`; after(900, () => res(1 - i)); } };
        $("#z0").addEventListener("pointerdown", e => { e.preventDefault(); tap(0); }); $("#z1").addEventListener("pointerdown", e => { e.preventDefault(); tap(1); });
        mid.textContent = "🤫 " + T("Silence…", "Silence…");
        const nf = rint(0, 3); let tt = rint(1200, 2500);
        for (let k = 0; k < nf; k++) { after(tt, () => { if (!done) { mid.textContent = "📢 " + T(pick(FAKE)); beep(300, .08); } }); tt += rint(900, 1800); }
        after(tt, () => { if (done) return; live = true; mid.innerHTML = `🥓 ${T("SAUCISSON !", "SALAMI!")}`; mid.style.background = "#ffd23f"; beep(1200, .15, "square"); });
      });
      ps[winner].score++; yay();
      await wait(`🏆 ${pname(ps[winner])}`, `<p class="muted">${T(pick([["dégaine son saucisson à la vitesse de l'éclair.", "draws their salami at lightning speed."], ["a le saucisson le plus rapide de l'Ouest.", "has the fastest salami in the West."], ["coupe une rondelle de victoire.", "cuts a victory slice."]]))}</p>${scoreHtml(ps)}`);
    }
    const w = ps.find(p => p.score >= need);
    end(T(`${w.name} est le shérif du saucisson`, `${w.name} is the Salami Sheriff`), podium(ps, "pts"), "🤠", { ps });
  } });

/* 88. Le Tir à la Corde de Spaghetti : marteler son côté */
G({ n: 88, icon: "🍝", mp: true, players: "2", name: ["Le Tir à la Corde de Spaghetti", "Spaghetti Tug of War"],
  pitch: ["Deux joueurs, un seul spaghetti très long. Tirez. Ne le cassez pas. Enfin, si vous pouvez.", "Two players, one very long spaghetti. Pull. Don't snap it. Well, if you can help it."],
  how: ["Appareil à plat entre vous. Tapez votre moitié le plus vite possible pour tirer le spaghetti vers vous. Quand la boulette dorée 🧆 apparaît, chaque tap compte double pendant 2 secondes. Ramenez la boulette du milieu dans votre camp pour gagner la manche.", "Device flat between you. Tap your half as fast as you can to pull the spaghetti towards you. When the golden meatball 🧆 appears, each tap counts double for 2 seconds. Drag the middle meatball into your camp to win the round."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 2);
    const need = LEN(2, 2, 3);
    while (ps.every(p => p.score < need)) {
      screen(`<div class="card stack center" style="padding:10px">${duelHtml(ps[0], ps[1], `<div style="position:relative;height:56px"><div style="position:absolute;left:0;right:0;top:26px;height:6px;background:#f3c86b;border:2px solid var(--ink);border-radius:4px"></div><span id="mb" style="position:absolute;top:4px;left:50%;transform:translateX(-50%);font-size:2.4rem">🧆</span></div><small id="st">3…</small>`)}</div>`);
      $("#l0").innerHTML += `<br><small>⬆️ ${T("Tire !", "Pull!")}</small>`; $("#l1").innerHTML += `<br><small>⬇️ ${T("Tire !", "Pull!")}</small>`;
      const winner = await new Promise(res => {
        let x = 0, live = false, done = false, boost = 0;
        const tap = i => { if (!live || done) return; x += (i === 0 ? -1 : 1) * (boost > 0 ? 2 : 1); beep(i ? 520 : 380, .02, "triangle", .05);
          $("#mb").style.left = `${50 + x * 2.2}%`; if (Math.abs(x) >= 20) { done = true; res(x < 0 ? 0 : 1); } };
        $("#z0").addEventListener("pointerdown", e => { e.preventDefault(); tap(0); }); $("#z1").addEventListener("pointerdown", e => { e.preventDefault(); tap(1); });
        after(800, () => setT("st", "2…")); after(1600, () => setT("st", "1…"));
        after(2400, () => { live = true; setT("st", T("TIREZ !", "PULL!")); beep(900, .2, "square"); });
        const bonus = () => after(rint(2500, 5000), () => { if (done) return; boost = 2; setT("st", "✨ " + T("Boulette dorée : taps doublés !", "Golden meatball: double taps!")); $("#mb").style.filter = "drop-shadow(0 0 10px gold)"; after(2000, () => { boost = 0; $("#mb") && ($("#mb").style.filter = ""); setT("st", T("TIREZ !", "PULL!")); bonus(); }); });
        bonus();
        // Lâcher la corde trop longtemps : le spaghetti revient doucement au centre
        let left = 20;
        loop(dt => { if (done) return false; if (live) { x -= Math.sign(x) * Math.min(Math.abs(x), dt * 1.2); $("#mb").style.left = `${50 + x * 2.2}%`; left -= dt;
          if (left <= 0 && x !== 0) { done = true; toast("⏱️ " + T("Temps écoulé : avantage au plus proche !", "Time's up: closest side wins!")); res(x < 0 ? 0 : 1); } } });
      });
      ps[winner].score++; yay();
      await wait(`🍝 ${pname(ps[winner])}`, `<p class="muted">${T("aspire le spaghetti entier. Avec la boulette.", "slurps up the whole spaghetti. Meatball included.")}</p>${scoreHtml(ps)}`);
    }
    const w = ps.find(p => p.score >= need);
    end(T(`${w.name} a les bras en al dente`, `${w.name} has al dente arms`), podium(ps, "pts"), "🍝", { ps });
  } });

/* 89. L'Enchère du Bric-à-Brac : enchères secrètes et indices */
G({ n: 89, icon: "🔨", mp: true, players: "2-6", name: ["L'Enchère du Bric-à-Brac", "The Junk Auction"],
  pitch: ["Des objets absurdes à vendre. Chacun reçoit un indice secret sur leur vraie valeur. Enchérissez.", "Absurd items for sale. Each player gets a secret clue about their real value. Bid."],
  how: ["Chacun commence avec 100 🪙. Pour chaque objet, chaque joueur reçoit en secret un indice vrai sur sa valeur, puis mise en secret. Le plus offrant paie sa mise et gagne la valeur de l'objet. À la fin, la fortune la plus grosse gagne. Mise 0 pour passer.", "Everyone starts with 100 🪙. For each item, each player secretly gets a true clue about its value, then bids in secret. The highest bidder pays their bid and gains the item's value. At the end, the biggest fortune wins. Bid 0 to pass."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 6);
    const ITEMS = [["🦆", ["Un canard en plastique dédicacé", "A signed rubber duck"]], ["🪑", ["Une chaise qui grince en do majeur", "A chair that creaks in C major"]], ["🧦", ["La chaussette gauche de Napoléon", "Napoleon's left sock"]], ["🏺", ["Un vase « probablement ancien »", "A \"probably ancient\" vase"]], ["🥔", ["Une patate en forme de Belgique", "A potato shaped like Belgium"]], ["📼", ["Une cassette de karaoké de 1994", "A 1994 karaoke tape"]], ["🗿", ["Une mini statue de l'île de Pâques", "A mini Easter Island statue"]], ["🪥", ["La brosse à dents d'un astronaute", "An astronaut's toothbrush"]], ["🎻", ["Un violon avec une seule corde", "A violin with one string"]], ["🧲", ["Un aimant qui n'attire que les chaussettes", "A magnet that only attracts socks"]]];
    const nR = LEN(3, 5, 7), items = sample(ITEMS, nR);
    ps.forEach(p => { p.coins = 100; p.loot = 0; p.score = 100; });
    for (let r = 0; r < nR; r++) {
      const [ic, nm] = items[r], val = rint(0, 12) * 5 + (Math.random() < .2 ? rint(10, 20) * 5 : 0);
      await wait(T(`Lot ${r + 1}/${nR}`, `Lot ${r + 1}/${nR}`), `<div class="huge">${ic}</div><p class="big-t">${esc(T(nm))}</p><p class="muted">${T("Chacun va recevoir un indice secret, puis miser.", "Everyone will get a secret clue, then bid.")}</p>${scoreHtml(ps)}`);
      const bids = [];
      for (const p of ps) {
        await pass(p, T("Indice secret et mise.", "Secret clue and bid."));
        const k = rint(0, 3); const lo = Math.max(0, val - rint(0, 30)), hi = val + rint(0, 30);
        const clue = [T(`L'expert te glisse : « Ça vaut entre ${lo} et ${hi} 🪙. »`, `The expert whispers: "It's worth between ${lo} and ${hi} 🪙."`), val >= 40 ? T("Ta tante est formelle : ça vaut au moins 40 🪙.", "Your aunt is certain: it's worth at least 40 🪙.") : T("Ta tante est formelle : ça vaut moins de 40 🪙.", "Your aunt is certain: it's worth less than 40 🪙."), val % 10 === 0 ? T("Un pigeon te dit que la valeur finit par 0.", "A pigeon tells you the value ends in 0.") : T("Un pigeon te dit que la valeur finit par 5.", "A pigeon tells you the value ends in 5."), T(`Le vendeur jure que c'est « plus de ${Math.max(0, val - 15)} 🪙 ».`, `The seller swears it's "over ${Math.max(0, val - 15)} 🪙".`)][k];
        const b = await askNum(`${ic} ${T("Ta mise", "Your bid")} (${T("tu as", "you have")} ${p.coins} 🪙)`, 0, p.coins, `<div class="banner">🕵️ ${clue}</div>`, 0);
        bids.push({ p, b });
      }
      const top = Math.max(...bids.map(x => x.b)); const win = top > 0 ? shuffle(bids.filter(x => x.b === top))[0] : null;
      if (win) { win.p.coins -= win.b; win.p.loot += val; }
      ps.forEach(p => p.score = p.coins + p.loot);
      win ? (val >= win.b ? yay() : fail()) : beep(300, .1);
      await wait(win ? `🔨 ${T("Adjugé à", "Sold to")} ${pname(win.p)} ${T("pour", "for")} ${win.b} 🪙` : T("Personne n'en veut.", "Nobody wants it."), `<div class="huge">${ic}</div><p class="big-t">${T("Vraie valeur", "Real value")} : ${val} 🪙</p>${win ? `<p class="muted">${val >= win.b ? T(`Bonne affaire : +${val - win.b} 🪙.`, `Good deal: +${val - win.b} 🪙.`) : T(`Arnaque : ${val - win.b} 🪙.`, `Rip-off: ${val - win.b} 🪙.`)}</p>` : ""}<div class="list">${bids.map(x => `<div class="kv"><span>${pname(x.p)}</span><b>${x.b} 🪙</b></div>`).join("")}</div>${scoreHtml(ps)}`);
    }
    end(T("La vente est terminée", "The auction is over"), `${podium(ps, "🪙")}<p class="muted">${T("Fortune = pièces restantes + valeur des objets achetés.", "Fortune = coins left + value of items bought.")}</p>`, "🔨", { ps });
  } });

/* 90. Le Bocal de Haricots : estimer ensemble, deviner en secret */
G({ n: 90, icon: "🫙", mp: true, players: "2-8", name: ["Le Bocal de Haricots", "The Bean Jar"],
  pitch: ["Un bocal plein de trucs. Tout le monde regarde. Chacun devine en secret combien il y en a.", "A jar full of stuff. Everyone looks. Each player secretly guesses how many."],
  how: ["Regardez tous ensemble le bocal pendant quelques secondes. Ensuite, chacun écrit son estimation en secret. Le plus proche marque 3 points, le deuxième 1 point, et le pile-poil gagne 2 points de bonus.", "Everyone looks at the jar together for a few seconds. Then each player writes a guess in secret. The closest scores 3 points, second closest 1 point, and a spot-on guess earns a 2-point bonus."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 8);
    const nR = LEN(3, 5, 7), CONT = [["🫘", ["haricots", "beans"]], ["🍬", ["bonbons", "sweets"]], ["🐞", ["coccinelles", "ladybirds"]], ["🦷", ["dents de lait", "baby teeth"]], ["👁️", ["yeux (ne demandez pas)", "eyes (don't ask)"]], ["🧽", ["éponges", "sponges"]], ["🐌", ["escargots", "snails"]]];
    for (let r = 1; r <= nR; r++) {
      const c = pick(CONT), N = rint(15, 30 + r * 15);
      await wait(T(`Bocal ${r}/${nR}`, `Jar ${r}/${nR}`), `<p class="big-t">${T(`Combien de ${c[1][0]} ?`, `How many ${c[1][1]}?`)}</p><p class="muted">${T("Tout le monde regarde l'écran. Le bocal s'affiche 5 secondes.", "Everyone looks at the screen. The jar shows for 5 seconds.")}</p>${scoreHtml(ps)}`, "👀 " + T("Montrer le bocal", "Show the jar"));
      screen(`<div class="card stack center"><p class="big-t">${T(`Combien de ${c[1][0]} ?`, `How many ${c[1][1]}?`)}</p><div class="arena" id="ar" style="width:100%;box-sizing:border-box;aspect-ratio:3/4;width:100%;max-width:360px;padding:0;background:#fff8ec"><canvas id="cv"></canvas></div><div class="timer" id="tm">5</div></div>`);
      const cv = $("#cv"), ctx = cv.getContext("2d"), W = 360, H = 480; cv.width = W; cv.height = H;
      const drawJar = () => {
        ctx.fillStyle = "#fff8ec"; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "rgba(180,220,255,.45)"; ctx.strokeStyle = "#2a1a1f"; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(50, 90, W - 100, H - 120, 40) : ctx.rect(50, 90, W - 100, H - 120); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#c98a4b"; ctx.fillRect(80, 60, W - 160, 34); ctx.strokeRect(80, 60, W - 160, 34);
        let s = N * 7919; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
        const cols = 7, cw = (W - 120) / cols; for (let i = 0; i < N; i++) { const row = Math.floor(i / cols), col = i % cols; emo(ctx, c[0], 70 + col * cw + cw / 2 + (rnd() - .5) * 10, H - 60 - row * cw * .82 + (rnd() - .5) * 10, cw * .9); }
      };
      drawJar(); after(200, drawJar);
      await new Promise(r2 => countdown(5, "tm", r2));
      const guesses = [];
      for (const p of ps) { await pass(p, T("Ton estimation secrète.", "Your secret guess.")); guesses.push({ p, v: await askNum(T(`Combien de ${c[1][0]} ?`, `How many ${c[1][1]}?`), 0, 500, "", 30) }); }
      const ord = [...guesses].sort((a, b) => Math.abs(a.v - N) - Math.abs(b.v - N));
      const d0 = Math.abs(ord[0].v - N); ord.filter(x => Math.abs(x.v - N) === d0).forEach(x => x.p.score += 3);
      const rest = ord.filter(x => Math.abs(x.v - N) > d0); if (rest.length) { const d1 = Math.abs(rest[0].v - N); rest.filter(x => Math.abs(x.v - N) === d1).forEach(x => x.p.score += 1); }
      guesses.filter(x => x.v === N).forEach(x => x.p.score += 2);
      yay();
      await wait(T(`Il y en avait ${N} !`, `There were ${N}!`), `<div class="huge">${c[0]}</div><div class="list">${ord.map((x, i) => `<div class="kv"><span>${i === 0 || Math.abs(x.v - N) === d0 ? "🎯" : ""} ${pname(x.p)}</span><b>${x.v} (${x.v === N ? T("pile !", "exact!") : (x.v > N ? "+" : "") + (x.v - N)})</b></div>`).join("")}</div>${scoreHtml(ps)}`);
    }
    end(T("Fin de la fête foraine", "The fair is over"), podium(ps, "pts"), "🫙", { ps });
  } });

/* 91. La Bourse aux Légumes : jeu de minorité */
G({ n: 91, icon: "🥦", mp: true, players: "3-8", name: ["La Bourse aux Légumes", "The Vegetable Stock Market"],
  pitch: ["Chacun investit en secret dans un légume. Plus vous êtes nombreux sur le même, moins il rapporte.", "Everyone secretly invests in a vegetable. The more of you pick the same one, the less it pays."],
  how: ["À chaque séance, une info de marché tombe, puis chacun choisit en secret un légume. Chaque légume a une valeur, partagée entre ceux qui l'ont choisi (arrondie au-dessus). Être seul sur le bon légume, c'est la fortune. Tous sur le même, c'est la crise.", "Each session, some market news drops, then everyone secretly picks a vegetable. Each vegetable has a value, split between those who picked it (rounded up). Being alone on the right vegetable is a fortune. Everyone on the same one is a crash."],
  async start(g) {
    await intro(g); const ps = await askPlayers(3, 8);
    const nR = LEN(4, 6, 8);
    const V = [["🥕", ["Carotte", "Carrot"], 6], ["🥦", ["Brocoli", "Broccoli"], 8], ["🍆", ["Aubergine", "Aubergine"], 10], ["🥔", ["Patate", "Potato"], 4]];
    const NEWS = [[["Une star mange de l'aubergine en direct. L'aubergine vaut le double.", "A celebrity eats aubergine live on TV. Aubergine is worth double."], 2, 2], [["Grève des lapins : la carotte s'envole.", "Rabbit strike: carrots soar."], 0, 2], [["Le brocoli est déclaré « trop vert ». Il vaut moitié moins.", "Broccoli is declared \"too green\". It's worth half."], 1, .5], [["Les frites sont à la mode : la patate triple.", "Chips are trendy: potatoes triple."], 3, 3], [["Marché calme. Un pigeon achète une carotte.", "Quiet market. A pigeon buys a carrot."], -1, 1], [["Rumeur : l'aubergine serait un fruit. Panique.", "Rumour: aubergine might be a fruit. Panic."], 2, .5], [["Le brocoli devient une coiffure à la mode. Il double.", "Broccoli becomes a trendy haircut. It doubles."], 1, 2]];
    for (let r = 1; r <= nR; r++) {
      const nw = pick(NEWS); const val = V.map((v, i) => Math.round(v[2] * (nw[1] === i ? nw[2] : 1) * (ps.length >= 6 ? 1.5 : 1)));
      const board = `<div class="list">${V.map((v, i) => `<div class="kv"><span>${v[0]} ${T(v[1])}</span><b>${val[i]} 🪙</b></div>`).join("")}</div>`;
      await wait(T(`Séance ${r}/${nR}`, `Session ${r}/${nR}`), `<div class="banner">📰 ${T(nw[0])}</div>${board}${scoreHtml(ps)}`);
      const picks = [];
      for (const p of ps) { await pass(p, T("Investis en secret.", "Invest in secret.")); picks.push(await choose(`📈 ${T("Ton légume", "Your vegetable")}`, V.map((v, i) => `${v[0]} ${T(v[1])} · ${val[i]} 🪙`), board)); }
      const cnt = V.map((_, i) => picks.filter(k => k === i).length);
      const gain = picks.map(k => Math.ceil(val[k] / cnt[k]));
      ps.forEach((p, i) => p.score += gain[i]); yay();
      await wait(T("Clôture de la séance", "Market close"), `<div class="list">${V.map((v, i) => `<div class="kv"><span>${v[0]} ${"👤".repeat(cnt[i]) || "—"}</span><b>${cnt[i] ? `${Math.ceil(val[i] / cnt[i])} 🪙 ${T("chacun", "each")}` : ""}</b></div>`).join("")}</div>${scoreHtml(ps)}`);
    }
    end(T("Le marché ferme", "The market closes"), podium(ps, "🪙"), "🥦", { ps });
  } });

/* 92. Pierre-Feuille-Raclette : cinq coups, choix secrets */
G({ n: 92, icon: "🧀", mp: true, players: "2-8", name: ["Pierre-Feuille-Raclette", "Rock-Paper-Raclette"],
  pitch: ["Comme pierre-feuille-ciseaux, mais avec du fromage fondu, un canard et un glaçon.", "Like rock-paper-scissors, but with melted cheese, a duck and an ice cube."],
  how: ["Cinq coups : 🧀 Raclette, 🔥 Réchaud, 🧊 Glaçon, 🦆 Canard, 🧦 Chaussette. Chacun bat deux coups et perd contre deux autres (le tableau est affiché). Chacun choisit en secret, puis chaque joueur affronte tous les autres : +1 par duel gagné.", "Five moves: 🧀 Raclette, 🔥 Burner, 🧊 Ice cube, 🦆 Duck, 🧦 Sock. Each one beats two moves and loses to two others (the chart is shown). Everyone picks in secret, then each player faces every other player: +1 per duel won."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 8);
    const M = [["🧀", ["Raclette", "Raclette"]], ["🔥", ["Réchaud", "Burner"]], ["🧊", ["Glaçon", "Ice cube"]], ["🦆", ["Canard", "Duck"]], ["🧦", ["Chaussette", "Sock"]]];
    const WHY = { "1-0": ["🔥 fait fondre 🧀", "🔥 melts 🧀"], "0-2": ["🧀 recouvre 🧊", "🧀 smothers 🧊"], "2-1": ["🧊 éteint 🔥", "🧊 puts out 🔥"], "3-0": ["🦆 mange 🧀", "🦆 eats 🧀"], "0-4": ["🧀 parfume 🧦", "🧀 scents 🧦"], "4-3": ["🧦 aveugle 🦆", "🧦 blindfolds 🦆"], "3-2": ["🦆 couve 🧊", "🦆 hatches 🧊"], "1-3": ["🔥 rôtit 🦆", "🔥 roasts 🦆"], "4-1": ["🧦 étouffe 🔥", "🧦 smothers 🔥"], "2-4": ["🧊 gèle 🧦", "🧊 freezes 🧦"] };
    const beats = (a, b) => !!WHY[`${a}-${b}`];
    const chart = `<div class="list" style="font-size:.95rem">${Object.values(WHY).map(w => `<div>${T(w)}</div>`).join("")}</div>`;
    const nR = LEN(3, 5, 7);
    for (let r = 1; r <= nR; r++) {
      await wait(T(`Manche ${r}/${nR}`, `Round ${r}/${nR}`), `${chart}${scoreHtml(ps)}`);
      const pk = [];
      for (const p of ps) { await pass(p, T("Choisis ton coup en secret.", "Pick your move in secret.")); pk.push(await choose(T("Ton coup", "Your move"), M.map(m => `${m[0]} ${T(m[1])}`), `<details><summary class="muted">${T("Qui bat qui ?", "What beats what?")}</summary>${chart}</details>`)); }
      const gain = ps.map(() => 0), lines = [];
      for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
        if (beats(pk[i], pk[j])) { gain[i]++; lines.push(`${ps[i].em} ${T(WHY[`${pk[i]}-${pk[j]}`])} ${ps[j].em}`); }
        else if (beats(pk[j], pk[i])) { gain[j]++; lines.push(`${ps[j].em} ${T(WHY[`${pk[j]}-${pk[i]}`])} ${ps[i].em}`); }
        else lines.push(`${ps[i].em} ${M[pk[i]][0]} = ${M[pk[j]][0]} ${ps[j].em}`);
      }
      ps.forEach((p, i) => p.score += gain[i]); yay();
      await wait(T("Révélation !", "Reveal!"), `<div class="row center">${ps.map((p, i) => `<span class="chip"><span class="em">${p.em}</span>${M[pk[i]][0]} +${gain[i]}</span>`).join("")}</div><div class="list">${lines.map(l => `<div>${l}</div>`).join("")}</div>${scoreHtml(ps)}`);
    }
    end(T("La raclette a parlé", "The raclette has spoken"), podium(ps, "pts"), "🧀", { ps });
  } });

/* 93. Le Cadavre Exquis : phrases à plusieurs mains */
G({ n: 93, icon: "📜", mp: true, players: "3-8", name: ["Le Cadavre Exquis", "The Exquisite Corpse"],
  pitch: ["Chacun écrit un bout de phrase sans voir les autres. Le jeu assemble. Le chaos vote.", "Everyone writes part of a sentence without seeing the others. The game assembles. Chaos votes."],
  how: ["Chacun écrit en secret un « Qui ? », un « Fait quoi ? » et un « Où, quand ou comment ? ». Le jeu mélange tout en phrases. Chacun vote pour la phrase la plus drôle (pas une dont il a écrit le début). Chaque vote rapporte 1 point à chacun des auteurs de la phrase.", "Everyone secretly writes a \"Who?\", a \"Does what?\" and a \"Where, when or how?\". The game shuffles them into sentences. Everyone votes for the funniest one (not one they started). Each vote gives 1 point to each author of the sentence."],
  async start(g) {
    await intro(g); const ps = await askPlayers(3, 8);
    const nR = LEN(1, 2, 3);
    const PH = [[["Ma grand-mère", "My grandma"], ["Un pingouin fiscaliste", "A tax-lawyer penguin"], ["Le maire", "The mayor"]], [["a mangé un parapluie", "ate an umbrella"], ["danse le tango", "dances the tango"], ["vend des nuages", "sells clouds"]], [["dans un micro-ondes", "inside a microwave"], ["tous les mardis", "every Tuesday"], ["avec beaucoup trop d'enthousiasme", "with far too much enthusiasm"]]];
    for (let r = 1; r <= nR; r++) {
      const parts = [[], [], []];
      for (const p of ps) {
        await pass(p, T("Écris tes trois morceaux.", "Write your three pieces."));
        parts[0].push({ p, t: await ask(T("👤 Qui ?", "👤 Who?"), T(pick(PH[0])), 45) });
        parts[1].push({ p, t: await ask(T("🏃 Fait quoi ?", "🏃 Does what?"), T(pick(PH[1])), 45) });
        parts[2].push({ p, t: await ask(T("📍 Où, quand ou comment ?", "📍 Where, when or how?"), T(pick(PH[2])), 45) });
      }
      // mélange : la phrase i commence par le « qui » du joueur i, puis le verbe et la fin viennent d'autres joueurs
      const n = ps.length, s1 = rint(1, n - 1); let s2 = rint(1, n - 1); if (n > 2) while (s2 === s1) s2 = rint(1, n - 1);
      const sent = ps.map((p, i) => ({ a: parts[0][i], b: parts[1][(i + s1) % n], c: parts[2][(i + s2) % n], v: 0 }));
      const txt = s => `${esc(s.a.t)} ${esc(s.b.t)} ${esc(s.c.t)}.`;
      await wait(T("Les phrases sont prêtes", "The sentences are ready"), `<p class="muted">${T("Lisez-les à voix haute, avec le ton.", "Read them out loud, with feeling.")}</p><div class="list">${sent.map((s, i) => `<div class="card" style="padding:12px;box-shadow:3px 3px 0 var(--ink)">${i + 1}. ${txt(s)}</div>`).join("")}</div>`);
      for (const p of ps) {
        await pass(p, T("Vote pour la phrase la plus drôle.", "Vote for the funniest sentence."));
        const allowed = sent.filter(s => s.a.p !== p);
        const k = await choose(T("La plus drôle ?", "The funniest?"), allowed.map(s => txt(s)));
        allowed[k].v++;
      }
      sent.forEach(s => { s.a.p.score += s.v; s.b.p.score += s.v; s.c.p.score += s.v; });
      const ord = [...sent].sort((a, b) => b.v - a.v); yay();
      await wait(T("Les votes", "The votes"), `<div class="list">${ord.map(s => `<div class="card" style="padding:12px;box-shadow:3px 3px 0 var(--ink)"><b>${"⭐".repeat(s.v) || "—"}</b><p>${txt(s)}</p><small class="muted">${s.a.p.em} ${s.b.p.em} ${s.c.p.em}</small></div>`).join("")}</div>${scoreHtml(ps)}`);
    }
    end(T("Le cadavre est exquis", "The corpse is exquisite"), podium(ps, "pts"), "📜", { ps });
  } });
