"use strict";
/* ================= Jeux 27 à 39 (multijoueur, un appareil qu'on se passe) ================= */

/* contraintes tirées au sort pour pimenter les manches d'écriture */
const CONSTRAINTS = [["Interdit d'utiliser la lettre « e »… essayez.", "No letter \"e\" allowed… try it."], ["Maximum 6 mots.", "6 words maximum."], ["Écris comme un pirate.", "Write like a pirate."], ["Ça doit rimer.", "It has to rhyme."], ["Glisse le mot « raclette ».", "Slip in the word \"raclette\"."], ["Comme si tu parlais à ta grand-mère.", "As if talking to your grandma."], ["Commence par « Mesdames et messieurs ».", "Start with \"Ladies and gentlemen\"."], ["Avec un maximum de majuscules.", "With as many CAPITALS as possible."], ["Comme une pub de parfum.", "Like a perfume advert."], ["Sans aucune contrainte. Profitez.", "No constraint at all. Enjoy."], ["Glisse un animal qui n'existe pas.", "Include an animal that doesn't exist."], ["Comme un journaliste sportif.", "Like a sports commentator."]];
/* prix spéciaux de fin de partie */
function awards(ps, log) {
  const out = [];
  if (log.length) {
    const most = [...log].sort((a, b) => b.v - a.v)[0]; if (most.v > 0) out.push(`🏅 ${T("Réplique culte", "Cult line")} : ${pname(most.p)} · « ${esc(most.text.slice(0, 90))} »`);
    const zero = ps.filter(p => !log.some(l => l.p === p && l.v > 0)); if (zero.length && zero.length < ps.length) out.push(`🥔 ${T("Prix de l'incompris", "Misunderstood genius award")} : ${zero.map(pname).join(", ")}`);
  }
  return out.length ? `<div class="list" style="margin-top:10px">${out.map(x => `<div class="say">${x}</div>`).join("")}</div>` : "";
}

/* Outil : manches « tout le monde écrit, puis tout le monde vote » */
async function writeVote(g, ps, rounds, mk) {
  const log = [];
  for (let r = 1; r <= rounds; r++) {
    const m = mk(r); const c = r > 1 || rounds === 1 ? R(CONSTRAINTS) : null;
    await wait(T(`Manche ${r}/${rounds}`, `Round ${r}/${rounds}`), `<div class="banner big-t">${m.banner}</div>${c ? `<div class="say">🎲 ${T("Contrainte de la manche", "Round rule")} : <b>${esc(c)}</b></div>` : ""}${scoreHtml(ps)}`, T("Commencer", "Start"));
    const answers = await collect(ps, p => m.title + (c ? `<br><small>🎲 ${esc(c)}</small>` : ""), m.ph || "", m.sec || 45);
    const { votes } = await answerRound(ps, answers, m.voteTitle);
    answers.forEach((a, i) => log.push({ p: a.p, text: a.text, v: votes[i] }));
    await wait(T("Résultats", "Results"), `<div class="banner">${m.banner}</div>${resultsList(answers, votes)}${scoreHtml(ps)}`);
  }
  const w = ps.slice().sort((a, b) => b.score - a.score)[0];
  end(T(`${esc(w.name)} gagne !`, `${esc(w.name)} wins!`), podium(ps, "⭐") + awards(ps, log), "🏆", { ps });
}

const CRIMES = [["a volé la lune pour faire une omelette", "stole the moon to make an omelette"], ["a appris à un pigeon à mentir", "taught a pigeon to lie"], ["a remplacé tout le sel de la ville par du sucre", "replaced all the salt in town with sugar"], ["a mis de l'ananas dans une raclette", "put pineapple in a raclette"], ["a vendu des nuages sans permis", "sold clouds without a licence"], ["a chatouillé une statue sans son consentement", "tickled a statue without consent"], ["a répondu à un mail de 2009", "replied to an email from 2009"], ["a donné un faux nom à une huître", "gave a fake name to an oyster"], ["a organisé une rave dans une bibliothèque", "threw a rave in a library"], ["a applaudi à l'atterrissage d'un bus", "clapped when a bus landed"],
  ["a appelé son chat « Monsieur le Président »", "addressed their cat as \"Mr President\""], ["a rendu un livre de bibliothèque avec 40 ans de retard", "returned a library book 40 years late"], ["a mangé la dernière part sans demander", "ate the last slice without asking"], ["a mis des chaussettes avec des sandales à un mariage", "wore socks with sandals at a wedding"], ["a liké une photo de 2012 de son ex", "liked their ex's photo from 2012"], ["a dit « bon appétit » à un dentiste", "said \"enjoy your meal\" to a dentist"], ["a vendu la tour Eiffel à un touriste", "sold the Eiffel Tower to a tourist"], ["a hypnotisé un hamster pour gagner au Monopoly", "hypnotised a hamster to win at Monopoly"], ["a mis le volume à 100 dans un train silencieux", "played music at full volume in the quiet coach"], ["a remplacé le café du bureau par du déca", "replaced the office coffee with decaf"]];
const EVIDENCE = [["une tong", "a flip-flop"], ["un ticket de caisse de 1998", "a 1998 receipt"], ["un selfie flou", "a blurry selfie"], ["une moustache postiche", "a fake moustache"], ["un pigeon témoin", "a pigeon witness"], ["une empreinte de fromage", "a cheese fingerprint"], ["un SMS « c'est pas moi »", "a text saying \"wasn't me\""], ["une cuillère tordue", "a bent spoon"]];
const GAGES = [["parler comme un pirate jusqu'à la prochaine manche", "talk like a pirate until next round"], ["faire un compliment sincère à chaque joueur", "give every player a sincere compliment"], ["imiter une poule à chaque « non » entendu", "cluck like a hen whenever someone says \"no\""], ["présenter ses excuses à un meuble de la pièce", "apologise to a piece of furniture"], ["présenter la météo de demain avec conviction", "present tomorrow's weather with conviction"], ["chanter sa prochaine phrase", "sing their next sentence"], ["rester sur une jambe pendant 30 secondes", "stand on one leg for 30 seconds"],
  ["parler en chuchotant jusqu'au prochain tour", "whisper until the next turn"], ["faire une déclaration d'amour à une plante", "declare love to a houseplant"], ["mimer son petit-déjeuner", "mime their breakfast"], ["dire « bisou » à la fin de chaque phrase pendant 2 minutes", "end every sentence with \"kisses\" for 2 minutes"], ["faire le bruit d'un modem", "make a dial-up modem noise"], ["inventer un slogan pour le joueur de gauche", "invent a slogan for the player on their left"], ["marcher comme un robot jusqu'à la cuisine et revenir", "walk like a robot to the kitchen and back"], ["raconter sa journée en 3 mots", "tell their day in 3 words"]];
const WORDS = [["parapluie", "umbrella"], ["fromage", "cheese"], ["grille-pain", "toaster"], ["chaussette", "sock"], ["trottinette", "scooter"], ["aspirateur", "vacuum cleaner"], ["frigo", "fridge"], ["brosse à dents", "toothbrush"], ["accordéon", "accordion"], ["pantoufle", "slipper"], ["nostalgie", "nostalgia"], ["pigeon", "pigeon"], ["wi-fi", "wi-fi"], ["lundi matin", "Monday morning"], ["belle-mère", "mother-in-law"], ["karaoké", "karaoke"], ["dinosaure", "dinosaur"], ["paillettes", "glitter"], ["sieste", "nap"], ["licorne", "unicorn"], ["jacuzzi", "hot tub"], ["camembert", "camembert"], ["GPS", "sat-nav"], ["horoscope", "horoscope"],
  ["tondeuse", "lawnmower"], ["moustache", "moustache"], ["volcan", "volcano"], ["poubelle", "bin"], ["fusée", "rocket"], ["escargot", "snail"], ["trompette", "trumpet"], ["passoire", "colander"], ["igloo", "igloo"], ["perruque", "wig"], ["kayak", "kayak"], ["ventilateur", "fan"], ["hamster", "hamster"], ["baguette", "baguette"], ["selfie", "selfie"], ["compost", "compost"]];

/* 27. Le Tribunal des Absurdités */
G({ n: 27, icon: "⚖️", mp: true, players: "3-8", name: ["Le Tribunal des Absurdités", "The Court of Absurdity"],
  pitch: ["Un joueur est accusé d'un crime ridicule. Les autres sont avocat, témoin et jury.", "One player is accused of a ridiculous crime. The others are lawyer, witness and jury."],
  how: ["L'accusé se défend (en citant la pièce à conviction), l'avocat plaide, le témoin témoigne. Le jury vote en secret. Acquitté : +2 pour l'accusé, +1 pour l'avocat. Coupable : gage, et +1 au témoin. Chaque juré qui vote comme la majorité gagne 1 point.", "The accused defends (citing the exhibit), the lawyer pleads, the witness testifies. The jury votes in secret. Acquitted: +2 to the accused, +1 to the lawyer. Guilty: a forfeit, and +1 to the witness. Each juror who votes with the majority gets 1 point."],
  async start(g) {
    await intro(g); const ps = await askPlayers(3, 8);
    const order = shuffle(ps).slice(0, LEN(Math.min(ps.length, 2), Math.min(ps.length, 4), ps.length));
    const crimes = sample(CRIMES, order.length);
    for (let k = 0; k < order.length; k++) {
      const acc = order[k];
      const others = shuffle(ps.filter(p => p !== acc)); const law = others[0], wit = others[1] || others[0];
      const crime = T(crimes[k]), ev = R(EVIDENCE);
      await wait(T(`Affaire n°${k + 1}/${order.length}`, `Case ${k + 1}/${order.length}`), `<div class="banner big-t">${pname(acc)} ${T("est accusé·e d'avoir…", "is accused of having…")}<br>« ${esc(crime)} »</div><div class="say">🧾 ${T("Pièce à conviction", "Exhibit A")} : <b>${esc(ev)}</b></div><p>⚖️ ${T("Avocat", "Lawyer")} : ${pname(law)} · 👁️ ${T("Témoin", "Witness")} : ${pname(wit)} · 👥 ${T("Jury : les autres", "Jury: everyone else")}</p>`);
      await pass(acc); const def = await ask(T(`Ta défense (parle de ${esc(ev)})`, `Your defence (mention ${esc(ev)})`), T("J'étais en train de…", "I was busy…"), 45);
      await pass(law); const plea = await ask(T("Ta plaidoirie pour ton client", "Your plea for your client"), T("Votre Honneur, mon client est un poète…", "Your Honour, my client is a poet…"), 45);
      await pass(wit); const tes = await ask(T("Ton témoignage (vrai ou faux, peu importe)", "Your testimony (true or false, who cares)"), T("J'ai tout vu, j'étais caché dans…", "I saw everything, I was hiding in…"), 45);
      await wait(T("L'audience", "The hearing"), `<div class="list"><div class="say">🙋 <b>${pname(acc)}</b> : ${esc(def)}</div><div class="say">⚖️ <b>${pname(law)}</b> : ${esc(plea)}</div><div class="say">👁️ <b>${pname(wit)}</b> : ${esc(tes)}</div></div><p class="muted">${T("Lisez à voix haute, avec emphase. Objections autorisées.", "Read aloud, with feeling. Objections allowed.")}</p>`, T("Le jury délibère", "The jury deliberates"));
      const jury = ps.filter(p => p !== acc); let guilty = 0; const jv = new Map();
      for (const j of jury) { await pass(j, T("Vote secret du jury", "Secret jury vote")); const v = await choose(T(`${esc(acc.name)} est…`, `${esc(acc.name)} is…`), ["😇 " + T("Innocent·e", "Innocent"), "😈 " + T("Coupable", "Guilty")]); guilty += v; jv.set(j, v); }
      const isG = guilty > jury.length / 2;
      jury.forEach(j => { if ((jv.get(j) === 1) === isG) j.score += 1; });
      if (!isG) { acc.score += 2; law.score += 1; yay(); } else { wit.score += 1; fail(); }
      await wait(isG ? T("COUPABLE !", "GUILTY!") : T("ACQUITTÉ·E !", "ACQUITTED!"), `<p>${guilty}/${jury.length} ${T("voix pour la culpabilité", "votes for guilty")}</p>${isG ? `<div class="banner">🔨 ${T("Peine", "Sentence")} : ${pname(acc)} ${T("doit", "must")} ${esc(R(GAGES))}.</div>` : ""}${scoreHtml(ps)}`);
    }
    end(T("La séance est levée", "Court is adjourned"), podium(ps, "pts"), "⚖️", { ps });
  } });

/* 28. Téléphone Dessiné Débile */
G({ n: 28, icon: "✏️", mp: true, players: "2-8", name: ["Téléphone Dessiné Débile", "Silly Drawing Telephone"],
  pitch: ["Une phrase absurde est dessinée, devinée, redessinée… puis on compare.", "An absurd sentence gets drawn, guessed, redrawn… then you compare."],
  how: ["Chacun ne voit que l'étape précédente : le premier écrit une phrase, le suivant la dessine, le suivant devine, etc. À la fin, chacun vote pour le moment le plus drôle de la chaîne (+2). Si la dernière phrase garde un mot de la première, tout le monde gagne 1 point.", "Everyone only sees the previous step: the first writes a sentence, the next draws it, the next guesses, and so on. At the end, everyone votes for the funniest moment of the chain (+2). If the last sentence keeps a word from the first, everyone scores 1."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 8);
    const steps = LEN(Math.max(ps.length, 4), Math.max(ps.length, 5), Math.max(ps.length * 2 - 1, 7)); const chain = [];
    const SEEDS = [["Un hamster qui fait du ski nautique", "A hamster water-skiing"], ["Mamie pilote un hélicoptère en fromage", "Grandma flies a cheese helicopter"], ["Un pigeon passe son permis", "A pigeon takes its driving test"], ["La lune mange une crêpe", "The moon eats a pancake"], ["Un frigo amoureux d'un grille-pain", "A fridge in love with a toaster"], ["Un requin au rayon fromages", "A shark at the cheese counter"], ["Le pape fait du skate", "The pope goes skateboarding"], ["Une girafe coincée dans un ascenseur", "A giraffe stuck in a lift"], ["Un cactus qui fait un câlin", "A cactus giving a hug"], ["Un robot qui pleure devant un coucher de soleil", "A robot crying at a sunset"], ["Une baleine qui prend le métro", "A whale taking the subway"], ["Un escargot qui fait un excès de vitesse", "A snail caught speeding"]];
    for (let i = 0; i < steps; i++) {
      const p = ps[i % ps.length]; await pass(p, T(`Étape ${i + 1}/${steps}`, `Step ${i + 1}/${steps}`));
      if (i === 0) chain.push({ p, t: "txt", v: await ask(T("Écris une phrase absurde (ou garde l'idée)", "Write an absurd sentence (or keep the idea)"), "", 0, `<p class="muted">${T("Idée", "Idea")} : ${esc(R(SEEDS))}</p>`) });
      else if (i % 2 === 1) chain.push({ p, t: "img", v: await draw(T(`Dessine : « ${esc(chain[i - 1].v)} »`, `Draw: "${esc(chain[i - 1].v)}"`), 60) });
      else chain.push({ p, t: "txt", v: await ask(T("Que représente ce dessin ?", "What does this drawing show?"), "", 40, `<img src="${chain[i - 1].v}" alt="" style="border:3px solid var(--ink);border-radius:12px;max-height:280px;object-fit:contain">`) });
      if (i === 0 && chain[0].v === T("(silence gêné)", "(awkward silence)")) chain[0].v = R(SEEDS);
    }
    const show = c => `<div class="card" style="padding:10px;box-shadow:3px 3px 0 var(--ink)"><b>${pname(c.p)}</b>${c.t === "txt" ? `<p class="big-t" style="font-size:1.2rem">« ${esc(c.v)} »</p>` : `<img src="${c.v}" alt="" style="width:100%;max-width:360px;border-radius:8px">`}</div>`;
    await wait(T("La grande révélation", "The big reveal"), `<div class="list">${chain.map(show).join("")}</div>`, T("Voter", "Vote"));
    const idx = chain.map((c, i) => i).filter(i => i > 0);
    const votes = await secretVote(ps, idx.map(i => `${T("Étape", "Step")} ${i + 1} · ${pname(chain[i].p)}${chain[i].t === "txt" ? ` : « ${esc(chain[i].v.slice(0, 60))} »` : " 🖼️"}`), T("Le moment le plus drôle ?", "The funniest moment?"), k => chain[idx[k]].p);
    idx.forEach((i, k) => chain[i].p.score += votes[k] * 2);
    const words = s => new Set(String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(/\W+/).filter(w => w.length > 3));
    const last = [...chain].reverse().find(c => c.t === "txt"); const w0 = words(chain[0].v); const kept = [...words(last.v)].filter(w => w0.has(w));
    if (kept.length && last !== chain[0]) ps.forEach(p => p.score += 1);
    end(T("Chef-d'œuvre collectif", "Collective masterpiece"), `${kept.length && last !== chain[0] ? `<div class="banner">🎯 ${T("Le mot", "The word")} « ${esc(kept[0])} » ${T("a survécu ! +1 pour tout le monde.", "survived! +1 for everyone.")}</div>` : `<div class="say">${T("Rien n'a survécu de la phrase de départ. Bravo.", "Nothing survived from the original sentence. Well done.")}</div>`}${podium(ps, "pts")}<div class="list">${chain.map(show).join("")}</div>`, "🖼️", { ps });
  } });

/* 29. La Patate Chaude Numérique */
G({ n: 29, icon: "🥔", mp: true, players: "2-10", name: ["La Patate Chaude Numérique", "Digital Hot Potato"],
  pitch: ["Une patate passe de main en main. Elle explose au hasard.", "A potato goes from hand to hand. It explodes at random."],
  how: ["Tape sur la patate le nombre de fois indiqué pour t'en débarrasser, puis passe l'appareil au joueur indiqué. Parfois elle change de sens, parfois elle devient dorée (+2 à qui la passe). Si elle explose dans tes mains : -1 et un gage. Chaque survivant gagne 1 point par manche.", "Tap the potato the number of times shown to get rid of it, then pass the device to the named player. Sometimes it changes direction, sometimes it turns golden (+2 to whoever passes it on). If it explodes in your hands: -1 and a forfeit. Every survivor scores 1 per round."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 10);
    const rounds = LEN(3, 5, 7);
    for (let r = 1; r <= rounds; r++) {
      let holder = pick(ps), taps = 0, boom = false, dir = 1, need = rint(4, 8), gold = false; const fuse = rint(12, 35) * 1000; const t0 = performance.now();
      await wait(T(`Manche ${r}/${rounds}`, `Round ${r}/${rounds}`), `<p class="big-t">${T("La patate démarre chez", "The potato starts with")} ${pname(holder)}</p>${scoreHtml(ps)}`, T("Allumer la mèche", "Light the fuse"));
      await new Promise(res => {
        const nextP = () => ps[(ps.indexOf(holder) + dir + ps.length) % ps.length];
        const drawP = () => {
          screen(`<div class="card stack center" style="min-height:420px"><p class="big-t">${pname(holder)}</p><p class="muted">${T(`Tape ${need} fois puis passe à`, `Tap ${need} times then pass to`)} <b id="nx2"></b>${dir < 0 ? " 🔄" : ""}</p>
            <button class="btn" id="pt" style="font-size:7rem;background:none;border:0;box-shadow:none">${gold ? "🌟" : "🥔"}</button><div class="meter" style="width:100%"><i id="tp" style="width:0"></i></div></div>`);
          $("#nx2").innerHTML = pname(nextP());
          on("pt", () => {
            if (boom) return; taps++; beep(300 + taps * 80, .04); $("#tp").style.width = taps / need * 100 + "%"; $("#pt").style.transform = `rotate(${rint(-20, 20)}deg)`;
            if (taps >= need) { if (gold) { holder.score += 2; toast(T(`🌟 Patate dorée : +2 pour ${holder.name} !`, `🌟 Golden potato: +2 for ${holder.name}!`)); } taps = 0; holder = nextP(); need = rint(3, 9); gold = Math.random() < .12; if (Math.random() < .15) { dir = -dir; toast(T("🔄 La patate change de sens !", "🔄 The potato switches direction!")); } boing(); drawP(); }
          });
        };
        drawP();
        every(200, () => { const el = $("#pt"); if (el) el.classList.toggle("shake", performance.now() - t0 > fuse * .6); if (!boom && performance.now() - t0 > fuse) { boom = true; res(); } });
      });
      cleanupTimers(); fail(); holder.score -= 1; ps.forEach(p => p !== holder && (p.score += 1));
      await wait("💥 BOUM !", `<p class="big-t">${pname(holder)} ${T("a explosé.", "exploded.")}</p><div class="banner">${T("Gage", "Forfeit")} : ${esc(R(GAGES))}</div>${scoreHtml(ps)}`);
    }
    end(T("Fin de la patate", "Potato over"), podium(ps, "pts"), "🥔", { ps });
  } });

/* 30. Inventions Inutiles */
G({ n: 30, icon: "💡", mp: true, players: "2-8", name: ["Inventions Inutiles", "Useless Inventions"],
  pitch: ["Deux mots au hasard. Invente l'objet. Les autres investissent.", "Two random words. Invent the object. The others invest."],
  how: ["Chacun reçoit deux mots et écrit le pitch de son invention. Chaque vote rapporte 100 Pépètes. À chaque manche, un joueur tiré au sort est le Requin : son vote vaut triple.", "Everyone gets two words and writes a pitch for their invention. Each vote earns 100 Bucks. Each round, a random player is the Shark: their vote counts triple."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 8);
    const rounds = LEN(1, 2, 3); const log = [];
    for (let r = 1; r <= rounds; r++) {
      const shark = pick(ps);
      await wait(T(`Manche ${r}/${rounds}`, `Round ${r}/${rounds}`), `<div class="banner big-t">🦈 ${T("Le Requin de la manche", "This round's Shark")} : ${pname(shark)}</div><p>${T("Son vote vaut 300 Pépètes.", "Their vote is worth 300 Bucks.")}</p>${scoreHtml(ps)}`);
      const answers = [];
      for (const p of ps) { const [a, b] = sample(WORDS, 2); await pass(p); const t = await ask(T(`Ton invention : ${esc(T(a))} + ${esc(T(b))}`, `Your invention: ${esc(T(a))} + ${esc(T(b))}`), T("Le parapluie-fromage protège de la pluie ET de la faim…", "The cheese-umbrella protects you from rain AND hunger…"), 60); answers.push({ p, text: `[${T(a)} + ${T(b)}] ${t}` }); }
      const votes = answers.map(() => 0);
      for (const v of ps) { await pass(v, v === shark ? T("🦈 Tu es le Requin. Ton vote vaut triple.", "🦈 You're the Shark. Your vote counts triple.") : T("C'est l'heure d'investir.", "Time to invest.")); const allowed = answers.map((a, i) => i).filter(i => answers[i].p !== v); const k = await choose(T("Dans quoi investis-tu ?", "What do you invest in?"), allowed.map(i => esc(answers[i].text))); votes[allowed[k]] += v === shark ? 3 : 1; }
      answers.forEach((a, i) => { a.p.score += votes[i] * 100; log.push({ p: a.p, text: a.text, v: votes[i] }); });
      await wait(T(`Manche ${r} · Bilan des investisseurs`, `Round ${r} · Investor report`), resultsList(answers, votes) + scoreHtml(ps));
    }
    end(T("Licorne de la Tech !", "Tech Unicorn!"), podium(ps, T("Pépètes", "Bucks")) + awards(ps, log), "💡", { ps });
  } });

/* 31. Le Conseil des Ministres Débiles */
G({ n: 31, icon: "🏛️", mp: true, players: "3-8", name: ["Le Conseil des Ministres Débiles", "The Silly Cabinet"],
  pitch: ["Chacun est ministre d'un truc absurde et vote des lois qui changent les règles.", "Everyone is minister of something absurd and passes laws that change the rules."],
  how: ["À tour de rôle, un ministre propose une loi parmi 3. Les autres votent en secret. Si elle passe, elle s'applique tout de suite aux scores. Si elle est rejetée, le proposant perd 1 point (honte publique).", "In turn, a minister proposes one of 3 laws. The others vote in secret. If it passes, it hits the scores at once. If it fails, the proposer loses 1 point (public shame)."],
  async start(g) {
    await intro(g); const ps = await askPlayers(3, 8);
    const MIN = shuffle([["des Chaussettes", "of Socks"], ["des Mardis", "of Tuesdays"], ["de la Sieste", "of Naps"], ["des Pigeons", "of Pigeons"], ["du Fromage", "of Cheese"], ["des Flaques", "of Puddles"], ["du Silence Gênant", "of Awkward Silence"], ["des Licornes", "of Unicorns"], ["des Bruits de Bouche", "of Mouth Noises"], ["des Lundis", "of Mondays"]]);
    ps.forEach((p, i) => { p.min = MIN[i]; p.score = 5; });
    const LAWS = [
      { t: ["Le proposant gagne 3 points (c'est normal).", "The proposer gains 3 points (that's normal)."], f: (pr) => pr.score += 3 },
      { t: ["Tout le monde perd 1 point, sauf le proposant.", "Everyone loses 1 point except the proposer."], f: (pr) => ps.forEach(p => p !== pr && (p.score -= 1)) },
      { t: ["Le plus riche donne 2 points au plus pauvre.", "The richest gives 2 points to the poorest."], f: () => { const s = [...ps].sort((a, b) => b.score - a.score); s[0].score -= 2; s[s.length - 1].score += 2; } },
      { t: ["Chacun gagne 1 point par lettre « e » dans son ministère.", "Everyone gains 1 point per letter \"e\" in their ministry."], f: () => ps.forEach(p => p.score += (T(p.min).match(/e/gi) || []).length) },
      { t: ["On échange les scores du premier et du dernier.", "Swap the scores of first and last."], f: () => { const s = [...ps].sort((a, b) => b.score - a.score); const a = s[0], b = s[s.length - 1]; [a.score, b.score] = [b.score, a.score]; } },
      { t: ["Tout le monde reçoit 2 points. Personne ne sait d'où ils viennent.", "Everyone gets 2 points. No one knows where from."], f: () => ps.forEach(p => p.score += 2) },
      { t: ["Le proposant est déclaré roi pour une minute : +1, et tout le monde s'incline.", "The proposer is king for a minute: +1, and everyone bows."], f: (pr) => pr.score += 1 },
      { t: ["Les scores pairs gagnent 2 points.", "Even scores gain 2 points."], f: () => ps.forEach(p => p.score % 2 === 0 && (p.score += 2)) },
      { t: ["Les scores impairs perdent 1 point.", "Odd scores lose 1 point."], f: () => ps.forEach(p => p.score % 2 !== 0 && (p.score -= 1)) },
      { t: ["Le voisin de gauche du proposant gagne 3 points.", "The proposer's left-hand neighbour gains 3 points."], f: (pr) => ps[(ps.indexOf(pr) + 1) % ps.length].score += 3 },
      { t: ["Tous les scores sont arrondis à la dizaine inférieure.", "All scores are rounded down to the nearest ten."], f: () => ps.forEach(p => p.score = Math.floor(p.score / 10) * 10) },
      { t: ["Celui qui a le plus de voyelles dans son prénom gagne 3 points.", "Whoever has the most vowels in their name gains 3 points."], f: () => { const v = p => (p.name.match(/[aeiouyéèàùâêîôû]/gi) || []).length; const m = Math.max(...ps.map(v)); ps.forEach(p => v(p) === m && (p.score += 3)); } },
      { t: ["Impôt sur la fortune : le premier perd 3 points.", "Wealth tax: the leader loses 3 points."], f: () => { [...ps].sort((a, b) => b.score - a.score)[0].score -= 3; } },
      { t: ["Le proposant échange son score avec la personne de son choix… au hasard.", "The proposer swaps scores with someone of their choice… at random."], f: (pr) => { const o = pick(ps.filter(p => p !== pr)); [pr.score, o.score] = [o.score, pr.score]; } }
    ];
    await wait(T("Composition du gouvernement", "The new cabinet"), `<div class="list">${ps.map(p => `<div class="kv"><span>${pname(p)}</span><b>${T("Ministre", "Minister")} ${esc(T(p.min))}</b></div>`).join("")}</div>`);
    const turns = ps.length * LEN(1, 2, 3);
    for (let r = 0; r < turns; r++) {
      const pr = ps[r % ps.length]; await pass(pr, T(`Conseil n°${r + 1}/${turns} · tu proposes une loi.`, `Session ${r + 1}/${turns} · you propose a law.`));
      const opts = sample(LAWS, 3); const i = await choose(T(`Ministre ${esc(T(pr.min))}, ta loi ?`, `Minister ${esc(T(pr.min))}, your law?`), opts.map(l => esc(T(l.t))), scoreHtml(ps, pr));
      const law = opts[i]; let yes = 0; const voters = ps.filter(p => p !== pr);
      await wait(T("Projet de loi", "Bill"), `<div class="banner big-t">📜 ${esc(T(law.t))}</div><p>${T(`Défendu par ${esc(pr.name)}. 30 secondes de débat bruyant, puis vote.`, `Proposed by ${esc(pr.name)}. 30 seconds of noisy debate, then vote.`)}</p>`, T("Voter", "Vote"));
      for (const v of voters) { await pass(v, T("Vote secret", "Secret ballot")); yes += 1 - await choose(esc(T(law.t)), ["✅ " + T("Pour", "For"), "❌ " + T("Contre", "Against")], scoreHtml(ps, v)); }
      const ok = yes > voters.length / 2; if (ok) { law.f(pr); yay(); } else { pr.score -= 1; fail(); }
      await wait(ok ? T("Loi adoptée !", "Law passed!") : T("Loi rejetée (−1 pour la honte)", "Law rejected (−1 for the shame)"), `<p>${yes}/${voters.length} ${T("pour", "in favour")}</p>${scoreHtml(ps)}`);
    }
    end(T("Fin de la législature", "End of term"), podium(ps, "pts"), "🏛️", { ps });
  } });

/* 32. Bataille de Cris */
G({ n: 32, icon: "📢", mp: true, players: "2-8", name: ["Bataille de Cris", "Shouting Battle"],
  pitch: ["Crie le mot imposé le plus fort, le plus aigu ou le plus triste.", "Shout the given word the loudest, the highest or the saddest."],
  how: ["Avec le micro, le jeu mesure ton cri pendant 3 secondes. Sans micro, tape le plus vite possible. Les cris « triste » et « dramatique » sont notés par les autres. Le meilleur de chaque manche gagne 3 points.", "With the mic, the game measures your shout for 3 seconds. Without one, tap as fast as you can. The \"sad\" and \"dramatic\" shouts are rated by the others. The best of each round scores 3 points."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 8);
    const MODES = [["le plus FORT", "the LOUDEST", "loud"], ["le plus AIGU", "the HIGHEST", "high"], ["le plus TRISTE", "the SADDEST", "sad"], ["le plus DRAMATIQUE", "the most DRAMATIC", "sad"], ["le plus GRAVE", "the DEEPEST", "low"], ["comme un BÉBÉ DINOSAURE", "like a BABY DINOSAUR", "sad"]];
    const SW = [["Fromage", "Cheese"], ["Lundi", "Monday"], ["Pamplemousse", "Grapefruit"], ["Chaussette", "Sock"], ["Hippopotame", "Hippo"], ["Raclette", "Raclette"], ["Brocoli", "Broccoli"], ["Saperlipopette", "Fiddlesticks"], ["Wi-Fi", "Wi-Fi"], ["Belle-maman", "Mother-in-law"], ["Kangourou", "Kangaroo"], ["Patate", "Potato"]];
    const rounds = LEN(3, 4, 6); const modes = [MODES[0], MODES[1], MODES[2], ...shuffle(MODES.slice(3)), ...shuffle(MODES)].slice(0, rounds);
    for (let r = 0; r < rounds; r++) {
      const m = modes[r], word = R(SW);
      await wait(T(`Manche ${r + 1}/${rounds}`, `Round ${r + 1}/${rounds}`), `<div class="banner big-t">${T("Crie", "Shout")} « ${esc(word)} » ${T(m[0], m[1])}</div>${scoreHtml(ps)}`);
      if (m[2] === "sad") {
        for (const p of ps) await wait(`${pname(p)}`, `<p class="big-t">${T("Crie", "Shout")} « ${esc(word)} » ${T(m[0], m[1])}.</p>`, T("C'est fait", "Done"));
        const votes = await secretVote(ps, ps.map(p => pname(p)), T("Le plus réussi ?", "The best one?"), i => ps[i]);
        const top = Math.max(...votes); ps.forEach((p, i) => p.score += votes[i] === top && top > 0 ? 3 : votes[i] > 0 ? 1 : 0);
      } else {
        for (const p of ps) {
          await wait(`${pname(p)}`, `<p class="big-t">${T("Prépare-toi à crier", "Get ready to shout")} « ${esc(word)} »</p>`, T("3, 2, 1… CRIE !", "3, 2, 1… SHOUT!"));
          const sc = await new Promise(async res => {
            screen(`<div class="card stack center"><p class="huge" id="w">${esc(word)}</p><div class="meter" style="width:100%"><i id="lv" style="width:0"></i></div>${btn("tap", T("Tape vite !", "Tap fast!"), "big")}<p class="muted" id="mm">${T("Micro…", "Mic…")}</p></div>`);
            let taps = 0, best = 0; on("tap", () => { taps++; beep(400 + taps * 10, .02); });
            const mic = await micStart(); const mm = $("#mm"); if (mm) mm.textContent = mic ? T("Micro actif", "Mic on") : T("Pas de micro : tape le plus vite possible", "No mic: tap as fast as you can");
            loop(() => { let v = mic ? (m[2] === "loud" ? mic.level() : mic.level() > .08 ? (m[2] === "high" ? Math.min(1, mic.pitch() / 1600) : Math.max(0, 1 - mic.pitch() / 600)) : 0) : Math.min(1, taps / 30); best = Math.max(best, v); const l = $("#lv"); if (l) l.style.width = v * 100 + "%"; });
            after(3000, () => { if (mic) mic.stop(); res(Math.round(best * 100)); });
          });
          cleanupTimers(); p.last = sc; await wait(T(`${sc} / 100`, `${sc} / 100`), `<p>${pname(p)}</p>`);
        }
        const top = Math.max(...ps.map(p => p.last)); ps.forEach(p => p.score += p.last === top ? 3 : p.last > top * .7 ? 1 : 0);
      }
      await wait(T("Classement", "Standings"), scoreHtml(ps));
    }
    end(T("Les voisins ont appelé", "The neighbours called"), podium(ps, "pts"), "📢", { ps });
  } });

/* 33. Mensonges de Mamie */
G({ n: 33, icon: "👵", mp: true, players: "2-8", name: ["Mensonges de Mamie", "Grandma's Tall Tales"],
  pitch: ["Invente une fausse anecdote de famille avec trois mots imposés.", "Make up a fake family story using three set words."],
  how: ["Tout le monde reçoit les 3 mêmes mots, et parfois une contrainte. Votez pour l'anecdote qui sonne le plus vrai.", "Everyone gets the same 3 words, and sometimes a rule. Vote for the story that sounds most true."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 8);
    const YEARS = ["1952", "1974", "1983", "1999", "2003", "1968"];
    await writeVote(g, ps, LEN(2, 3, 4), () => { const ws = sample(WORDS, 3).map(w => T(w)); const y = pick(YEARS); return { banner: `👵 ${y} · ${ws.map(esc).join(" · ")}`, title: T(`Ton anecdote de famille (${y}) avec : ${ws.map(esc).join(", ")}`, `Your family story (${y}) with: ${ws.map(esc).join(", ")}`), ph: T(`En ${y}, ton grand-oncle…`, `In ${y}, your great-uncle…`), sec: 75, voteTitle: T("Laquelle sonne le plus vrai ?", "Which one sounds most true?") }; });
  } });

/* 34. La Chaîne de Montage Folle */
G({ n: 34, icon: "🏭", mp: true, players: "2-6", name: ["La Chaîne de Montage Folle", "The Crazy Assembly Line"],
  pitch: ["Chacun dessine un bout d'objet sans savoir ce qu'on construit.", "Everyone draws part of an object without knowing what it is."],
  how: ["Chacun dessine une pièce (une roue, un nez…) sans savoir quel objet on construit. On assemble le monstre, un joueur le baptise, puis chacun devine ce que c'était censé être parmi 4 propositions (+2 si juste) et vote pour la plus belle pièce (+2).", "Everyone draws a part (a wheel, a nose…) without knowing what's being built. You assemble the monster, one player names it, then everyone guesses what it was meant to be out of 4 options (+2 if right) and votes for the best part (+2)."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 6);
    const TARGETS = [["un aspirateur-dragon", "a vacuum-dragon"], ["une voiture pour chats", "a car for cats"], ["un robot qui fait des crêpes", "a pancake robot"], ["la maison de Mamie en 3087", "Grandma's house in 3087"], ["un sous-marin pour hamsters", "a submarine for hamsters"], ["une machine à applaudir", "a clapping machine"], ["un grille-pain de guerre", "a battle toaster"], ["une licorne de chantier", "a construction unicorn"], ["un parapluie volant", "a flying umbrella"], ["un robot-majordome paresseux", "a lazy robot butler"]];
    const PARTS = [["le haut : une tête avec un nez énorme", "the top: a head with a huge nose"], ["le milieu : un moteur avec des boutons", "the middle: an engine with buttons"], ["le bas : des roues, ou des pattes", "the bottom: wheels, or legs"], ["un accessoire : une antenne ou un chapeau", "an accessory: an antenna or a hat"], ["une queue ou un tuyau", "a tail or a pipe"], ["des bras, ou des pinces", "arms, or claws"]];
    const opts4 = sample(TARGETS, 4); const target = pick(opts4);
    const imgs = []; const n = LEN(Math.max(ps.length, 3), Math.max(ps.length, 4), Math.max(ps.length, 6));
    for (let i = 0; i < n; i++) { const p = ps[i % ps.length]; const part = PARTS[i % PARTS.length]; await pass(p, T("Atelier secret", "Secret workshop")); imgs.push({ p, part, img: await draw(T(`Dessine ${esc(T(part))}`, `Draw ${esc(T(part))}`) + `<br><small>${T("Indice : c'est pour", "Hint: it's for")} ${esc(T(target)).split(" ").slice(-1)[0]}…</small>`, 45) }); }
    const monster = `<div class="stack" style="gap:0;align-items:center">${imgs.map(x => `<img src="${x.img}" alt="" style="width:100%;max-width:360px;display:block;border-bottom:2px dashed #ccc">`).join("")}</div>`;
    const namer = pick(ps); await pass(namer, T("Tu vas baptiser la création", "You'll name the creation"));
    const name = await ask(T("Regarde le monstre et donne-lui un nom", "Look at the monster and name it"), "", 30, monster);
    for (const p of ps) { await pass(p, T("Devine l'objet", "Guess the object")); const k = await choose(T(`« ${esc(name)} » devait être…`, `"${esc(name)}" was meant to be…`), opts4.map(o => esc(T(o))), monster); if (opts4[k] === target) p.score += 2; }
    const votes = await secretVote(ps, imgs.map(x => `<img src="${x.img}" alt="" style="max-height:110px"> ${esc(T(x.part)).split(":")[0]}`), T("La plus belle pièce ?", "The finest part?"), i => imgs[i].p);
    imgs.forEach((x, i) => x.p.score += votes[i] * 2);
    end(`« ${esc(name)} »`, `${monster}<div class="banner" style="margin-top:12px">${T("C'était censé être", "It was meant to be")} : <b>${esc(T(target))}</b>. ${T("C'est presque ça.", "Close enough.")}</div>${podium(ps, "pts")}`, "🏭", { ps });
  } });

/* 35. Négociation de Chèvres */
G({ n: 35, icon: "🐐", mp: true, players: "2-6", name: ["Négociation de Chèvres", "Goat Haggling"],
  pitch: ["Échangez des objets inutiles. Leur valeur change toutes les 20 secondes.", "Trade useless items. Their value changes every 20 seconds."],
  how: ["Chacun a un objet fétiche secret qui vaut double pour lui. À ton tour, propose un échange (que l'autre accepte ou refuse) ou passe. Les cours bougent tout le temps, et des événements secouent le marché. À la fin, on compte les fortunes.", "Everyone has a secret pet item worth double to them. On your turn, propose a trade (the other accepts or refuses) or pass. Prices keep moving and events shake the market. At the end, count the fortunes."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 6);
    const IT = [["🐐", ["Chèvre", "Goat"]], ["🧦", ["Chaussette orpheline", "Orphan sock"]], ["🪨", ["Caillou vexé", "Offended pebble"]], ["🥄", ["Cuillère tordue", "Bent spoon"]], ["🎺", ["Trompette sans son", "Silent trumpet"]], ["🧲", ["Aimant timide", "Shy magnet"]], ["🍌", ["Banane d'occasion", "Used banana"]], ["📼", ["Cassette de 1993", "1993 tape"]], ["🪑", ["Chaise bancale", "Wobbly chair"]], ["🧸", ["Ours borgne", "One-eyed teddy"]], ["🥾", ["Botte gauche", "Left boot"]], ["🪴", ["Plante en plastique", "Plastic plant"]]];
    const val = IT.map(() => rint(5, 50)); ps.forEach(p => { p.inv = sample([...IT.keys()], 3); p.fav = pick([...IT.keys()]); });
    const EVENTS = [() => { const i = rint(0, IT.length - 1); val[i] = Math.min(99, val[i] * 2); return T(`📈 Ruée sur ${IT[i][0]} : son cours double !`, `📈 Rush on ${IT[i][0]}: its price doubles!`); }, () => { IT.forEach((_, i) => val[i] = Math.max(1, Math.round(val[i] * .6))); return T("📉 KRACH ! Tout perd 40 %.", "📉 CRASH! Everything loses 40%."); }, () => { const i = rint(0, IT.length - 1); val[i] = 1; return T(`🗑️ ${IT[i][0]} est passé de mode. Il vaut 1.`, `🗑️ ${IT[i][0]} went out of fashion. Worth 1.`); }, () => { const i = rint(0, IT.length - 1); val[i] = 99; return T(`🌟 ${IT[i][0]} devient objet de collection : 99 !`, `🌟 ${IT[i][0]} becomes a collector's item: 99!`); }];
    const tickV = () => { IT.forEach((_, i) => val[i] = clamp(val[i] + rint(-15, 15), 1, 99)); };
    every(20000, () => { tickV(); toast(T("📈 Les cours ont changé !", "📈 Prices changed!")); });
    const mk = () => `<div class="list">${IT.map((it, i) => `<div class="kv"><span>${it[0]} ${esc(T(it[1]))}</span><b>${val[i]} 🪙</b></div>`).join("")}</div>`;
    const inv = p => p.inv.map(i => IT[i][0]).join(" ");
    for (const p of ps) { await pass(p, T("Ton objet fétiche secret", "Your secret pet item")); await wait(`${IT[p.fav][0]} ${esc(T(IT[p.fav][1]))}`, `<p>${T("Pour toi, il vaut le double. Ne le dis à personne.", "To you it's worth double. Tell no one.")}</p>`, T("Compris", "Got it")); }
    const rounds = LEN(2, 3, 4);
    for (let r = 0; r < rounds; r++) {
      if (r > 0) { const msg = pick(EVENTS)(); await wait(T("Flash spécial", "Breaking news"), `<div class="banner big-t">${msg}</div>${mk()}`); }
      for (const p of ps) {
        await pass(p, T(`Tour ${r + 1}/${rounds}`, `Round ${r + 1}/${rounds}`));
        const a = await choose(T("Le marché de la chèvre", "The goat market"), [T("Proposer un échange", "Propose a trade"), T("Passer", "Pass")], `${mk()}<p>${T("Ton sac", "Your bag")} : ${inv(p)} · ${T("fétiche", "pet item")} ${IT[p.fav][0]}</p>`);
        if (a === 1) continue;
        const others = ps.filter(o => o !== p); const ti = others.length > 1 ? await choose(T("Avec qui ?", "With whom?"), others.map(o => `${pname(o)} : ${inv(o)}`)) : 0; const o = others[ti];
        const give = await choose(T("Tu donnes…", "You give…"), p.inv.map(i => `${IT[i][0]} ${esc(T(IT[i][1]))} (${val[i]})`));
        const take = await choose(T("Contre…", "For…"), o.inv.map(i => `${IT[i][0]} ${esc(T(IT[i][1]))} (${val[i]})`));
        const gi = p.inv[give], tk = o.inv[take];
        await pass(o, T(`${esc(p.name)} te propose un échange`, `${esc(p.name)} offers you a trade`));
        const ok = await choose(T(`${IT[gi][0]} ${esc(T(IT[gi][1]))} contre ton ${IT[tk][0]} ${esc(T(IT[tk][1]))} ?`, `${IT[gi][0]} ${esc(T(IT[gi][1]))} for your ${IT[tk][0]} ${esc(T(IT[tk][1]))}?`), ["🤝 " + T("Accepter", "Accept"), "🙅 " + T("Refuser", "Refuse")], mk() + `<p>${T("Ton fétiche", "Your pet item")} : ${IT[o.fav][0]}</p>`);
        if (ok === 0) { p.inv[give] = tk; o.inv[take] = gi; boing(); toast(T("Marché conclu ! Une chèvre bêle au loin.", "Deal! A goat bleats in the distance.")); } else fail();
      }
    }
    tickV(); ps.forEach(p => p.score = p.inv.reduce((s, i) => s + val[i] * (i === p.fav ? 2 : 1), 0));
    end(T("Clôture de la Bourse aux Chèvres", "Goat Exchange closes"), `<p>${T("Derniers cours (ils ont encore bougé) :", "Final prices (they moved again):")}</p>${mk()}<p>${T("Fétiches révélés", "Pet items revealed")} : ${ps.map(p => `${p.em} ${IT[p.fav][0]}`).join(" · ")}</p>${podium(ps, "🪙")}`, "🐐", { ps });
  } });

/* 36. Le Doublage Raté */
G({ n: 36, icon: "🎬", mp: true, players: "2-8", name: ["Le Doublage Raté", "The Botched Dub"],
  pitch: ["Une scène muette passe. Chacun écrit le doublage. Le jeu le lit à voix haute.", "A silent scene plays. Everyone writes the dub. The game reads it aloud."],
  how: ["Regardez la scène, puis chacun écrit les répliques des 2 personnages. On rejoue la scène avec chaque version (voix synthétique). Votez pour la plus drôle. Une nouvelle scène à chaque manche.", "Watch the scene, then everyone writes lines for the 2 characters. The scene replays with each version (synthetic voice). Vote for the funniest. A new scene every round."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 8);
    const SCENES = [["🧛", "🥦", ["Le vampire offre une fleur au brocoli, qui s'évanouit.", "The vampire offers the broccoli a flower; it faints."]], ["🦖", "🧓", ["Le dinosaure demande son chemin à une mamie, qui lui donne un bonbon.", "The dinosaur asks a granny for directions; she gives it a sweet."]], ["🤖", "🐈", ["Le robot tente de caresser le chat, qui le débranche.", "The robot tries to pet the cat; the cat unplugs it."]], ["👽", "🐄", ["L'extraterrestre tente d'enlever une vache, qui refuse poliment.", "The alien tries to abduct a cow, who politely declines."]], ["🧜", "🦀", ["La sirène se dispute avec un crabe pour une place de parking.", "The mermaid argues with a crab over a parking space."]], ["🎅", "🦔", ["Le Père Noël s'assoit sur un hérisson.", "Santa sits on a hedgehog."]], ["🧙", "🐸", ["Le magicien transforme une grenouille… en grenouille.", "The wizard turns a frog… into a frog."]], ["👻", "🧹", ["Le fantôme a peur d'un balai.", "The ghost is scared of a broom."]]];
    const rounds = LEN(1, 2, 3); const scenes = sample(SCENES, rounds); const log = [];
    for (let r = 0; r < rounds; r++) {
      const SC = scenes[r];
      const play = (lines) => new Promise(res => {
        screen(`<div class="card stack center"><div class="arena" style="height:220px;width:100%"><span id="a1" style="position:absolute;left:10%;top:70px;font-size:4rem;transition:all .8s">${SC[0]}</span><span id="a2" style="position:absolute;right:10%;top:70px;font-size:4rem;transition:all .8s">${SC[1]}</span></div><div class="say" id="sub" style="min-height:48px"></div></div>`);
        const steps = [() => $("#a1").style.left = "35%", () => $("#a2").style.transform = "rotate(-20deg)", () => $("#a1").style.transform = "scale(1.2)", () => $("#a2").style.transform = "rotate(90deg) translateY(20px)"];
        steps.forEach((f, i) => after(i * 1800 + 300, () => { f(); if (lines) { const l = lines[i % 2]; $("#sub").textContent = (i % 2 ? SC[1] : SC[0]) + " " + l; speak(l); } }));
        after(steps.length * 1800 + 900, res);
      });
      await wait(T(`Scène ${r + 1}/${rounds} (sans le son)`, `Scene ${r + 1}/${rounds} (no sound)`), `<p>${esc(T(SC[2]))}</p>${scoreHtml(ps)}`, T("Lancer la scène", "Play the scene"));
      await play(null);
      const answers = [];
      for (const p of ps) { await pass(p); const a = await ask(T(`Réplique de ${SC[0]}`, `${SC[0]}'s line`), "", 40); const b = await ask(T(`Réplique de ${SC[1]}`, `${SC[1]}'s line`), "", 40); answers.push({ p, text: `${SC[0]} ${a} / ${SC[1]} ${b}`, lines: [a, b] }); }
      for (const a of answers) { await wait(T(`Version de ${esc(a.p.name)}`, `${esc(a.p.name)}'s version`), "", "▶️"); await play(a.lines); }
      const { votes } = await answerRound(ps, answers, T("Le doublage le plus drôle ?", "The funniest dub?"));
      answers.forEach((a, i) => log.push({ p: a.p, text: a.text, v: votes[i] }));
      await wait(T("Résultats", "Results"), resultsList(answers, votes) + scoreHtml(ps));
    }
    end(T("Oscar du Doublage Raté", "Botched Dub Oscar"), podium(ps, "⭐") + awards(ps, log), "🎬", { ps });
  } });

/* 37. Qui A Mangé le Dernier Yaourt ? */
G({ n: 37, icon: "🥛", mp: true, players: "3-8", name: ["Qui A Mangé le Dernier Yaourt ?", "Who Ate the Last Yoghurt?"],
  pitch: ["Un joueur est le voleur de yaourt. Les indices sont souvent faux.", "One player is the yoghurt thief. The clues are often wrong."],
  how: ["Chacun découvre son rôle en secret et ses manies publiques. Le jeu donne des indices (un sur deux est faux). Discutez, puis votez. Voleur démasqué : +2 pour chaque innocent qui a voté juste. Voleur en fuite : +3 pour lui. Plusieurs affaires selon la durée.", "Everyone secretly learns their role, and their public quirks. The game gives clues (half are false). Discuss, then vote. Thief caught: +2 for each innocent who voted right. Thief escapes: +3 for them. Several cases depending on game length."],
  async start(g) {
    await intro(g); const ps = await askPlayers(3, 8);
    const TR = [["aime la vanille", "likes vanilla", "n'aime pas la vanille", "doesn't like vanilla"], ["a un chat", "has a cat", "n'a pas de chat", "has no cat"], ["dort sur le dos", "sleeps on their back", "ne dort pas sur le dos", "doesn't sleep on their back"], ["porte des chaussettes dépareillées", "wears odd socks", "porte des chaussettes assorties", "wears matching socks"], ["parle à son frigo", "talks to their fridge", "ne parle jamais à son frigo", "never talks to their fridge"], ["a peur des cuillères", "is scared of spoons", "n'a pas peur des cuillères", "isn't scared of spoons"], ["chante sous la douche", "sings in the shower", "ne chante jamais sous la douche", "never sings in the shower"], ["mange les pizzas froides", "eats cold pizza", "ne mange jamais de pizza froide", "never eats cold pizza"], ["a déjà parlé à un pigeon", "has talked to a pigeon", "n'a jamais parlé à un pigeon", "has never talked to a pigeon"], ["collectionne les élastiques", "collects rubber bands", "ne collectionne rien", "collects nothing"], ["met le lait avant les céréales", "pours milk before cereal", "met les céréales avant le lait", "pours cereal before milk"], ["dit « bonjour » aux plantes", "says hello to plants", "ignore les plantes", "ignores plants"]];
    const tr = (i, neg) => neg ? T(TR[i][2], TR[i][3]) : T(TR[i][0], TR[i][1]);
    const cases = LEN(1, 2, 3), clues = LEN(3, 3, 4);
    for (let c = 1; c <= cases; c++) {
      ps.forEach(p => p.tr = new Set(sample([...TR.keys()], 3)));
      const thief = pick(ps);
      await wait(T(`Affaire n°${c}/${cases} · Le frigo a été pillé`, `Case ${c}/${cases} · The fridge has been raided`), `<p>${T("Manies connues de tous :", "Everyone's known quirks:")}</p><div class="list">${ps.map(p => `<div class="kv"><span>${pname(p)}</span><span>${[...p.tr].map(i => esc(tr(i))).join(", ")}</span></div>`).join("")}</div>${scoreHtml(ps)}`, T("Voir les rôles", "See roles"));
      for (const p of ps) { await pass(p, T("Rôle secret", "Secret role")); await wait(p === thief ? T("🥄 Tu es le VOLEUR de yaourt.", "🥄 You are the yoghurt THIEF.") : T("😇 Tu es innocent·e.", "😇 You're innocent."), p === thief ? `<p>${T("Mens avec aplomb.", "Lie boldly.")}</p>` : "", T("Compris", "Got it")); }
      for (let k = 1; k <= clues; k++) {
        const i = rint(0, TR.length - 1); const truth = Math.random() < .5; const has = thief.tr.has(i); const says = truth ? has : !has;
        const pr = wait(T(`Indice ${k}/${clues}`, `Clue ${k}/${clues}`), `<div class="banner big-t">🔎 ${T("Le voleur", "The thief")} ${esc(tr(i, !says))}.</div><p class="muted">${T("(Cet indice a une chance sur deux d'être faux.)", "(This clue has a 50% chance of being false.)")}</p><div class="row center"><div class="timer" id="tm">45</div></div>`, T("Discussion terminée", "Done discussing"));
        const cd = countdown(45, "tm", () => {}); await pr; cd.stop();
      }
      const vs = new Map(); const votes = ps.map(() => 0);
      for (const p of ps) { await pass(p, T("Vote secret", "Secret vote")); const allowed = ps.filter(q => q !== p); const k = await choose(T("Qui a mangé le yaourt ?", "Who ate the yoghurt?"), allowed.map(pname)); vs.set(p, allowed[k]); votes[ps.indexOf(allowed[k])]++; }
      const top = Math.max(...votes); const accused = ps.filter((p, i) => votes[i] === top); const caught = accused.length === 1 && accused[0] === thief;
      if (caught) ps.forEach(p => { if (p !== thief && vs.get(p) === thief) p.score += 2; }); else thief.score += 3;
      (caught ? yay : fail)();
      await wait(caught ? T("Voleur démasqué !", "Thief caught!") : T("Le voleur s'en tire", "The thief gets away"), `<p class="big-t">${T("Le voleur était", "The thief was")} ${pname(thief)}</p><p>${T("Votes", "Votes")} : ${ps.map((p, i) => `${p.em} ${votes[i]}`).join(" · ")}</p>${scoreHtml(ps)}`);
    }
    end(T("Le frigo est sous surveillance", "The fridge is under surveillance"), podium(ps, "pts"), "🥛", { ps });
  } });

/* 38. Course aux Synonymes Débiles */
G({ n: 38, icon: "📖", mp: true, players: "2-8", name: ["Course aux Synonymes Débiles", "Stupid Synonym Race"],
  pitch: ["Un mot s'affiche. Trouve son synonyme le plus stupide.", "A word appears. Find its stupidest synonym."],
  how: ["30 secondes pour écrire un faux synonyme, parfois avec une contrainte. Les autres votent pour le plus débile.", "30 seconds to write a fake synonym, sometimes with a rule. The others vote for the silliest."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 8);
    const W = [["Voiture", "Car"], ["Amour", "Love"], ["Ordinateur", "Computer"], ["Patron", "Boss"], ["Dimanche", "Sunday"], ["Belle-mère", "Mother-in-law"], ["Vacances", "Holiday"], ["Réunion", "Meeting"], ["Pizza", "Pizza"], ["Chat", "Cat"], ["Sieste", "Nap"], ["Téléphone", "Phone"], ["Dentiste", "Dentist"], ["Lundi", "Monday"], ["Cuisine", "Kitchen"], ["Facture", "Bill"], ["Anniversaire", "Birthday"], ["Pluie", "Rain"], ["Voisin", "Neighbour"], ["Wi-Fi", "Wi-Fi"], ["Café", "Coffee"], ["Tondeuse", "Lawnmower"], ["Football", "Football"], ["Bisou", "Kiss"]];
    const n = LEN(3, 4, 6); const ws = sample(W, n);
    await writeVote(g, ps, n, r => ({ banner: `📖 ${esc(T(ws[r - 1]))}`, title: T(`Synonyme débile de « ${esc(T(ws[r - 1]))} »`, `Stupid synonym for "${esc(T(ws[r - 1]))}"`), ph: T("Boîte à roues qui fait vroum", "Vroom box on wheels"), sec: 30, voteTitle: T("Le plus débile ?", "The silliest?") }));
  } });

/* 39. Le Grand Jeu des Excuses */
G({ n: 39, icon: "🙊", mp: true, players: "2-8", name: ["Le Grand Jeu des Excuses", "The Great Excuse Game"],
  pitch: ["Une situation gênante. La pire excuse gagne.", "An awkward situation. The worst excuse wins."],
  how: ["30 secondes pour taper ta pire excuse, parfois avec une contrainte. Votes secrets.", "30 seconds to type your worst excuse, sometimes with a rule. Secret votes."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 8);
    const SIT = [["Pourquoi es-tu en retard à ton propre mariage ?", "Why are you late to your own wedding?"], ["Pourquoi as-tu mangé le gâteau avant la fête ?", "Why did you eat the cake before the party?"], ["Pourquoi es-tu déguisé en homard dans une fontaine à 4 h ?", "Why are you dressed as a lobster in a fountain at 4 am?"], ["Pourquoi as-tu appelé ta cheffe « maman » ?", "Why did you call your boss \"mum\"?"], ["Pourquoi le chat est-il maire ?", "Why is the cat now mayor?"], ["Pourquoi as-tu garé ta voiture dans la piscine ?", "Why did you park your car in the pool?"],
      ["Pourquoi y a-t-il un cheval dans ta cuisine ?", "Why is there a horse in your kitchen?"], ["Pourquoi as-tu répondu « toi aussi » au serveur qui dit « bon appétit » ?", "Why did you say \"you too\" when the waiter said \"enjoy your meal\"?"], ["Pourquoi as-tu 47 appels manqués de ta mère ?", "Why do you have 47 missed calls from your mum?"], ["Pourquoi es-tu en pyjama à l'entretien d'embauche ?", "Why are you in pyjamas at the job interview?"], ["Pourquoi as-tu liké la photo de 2012 de ton ex ?", "Why did you like your ex's photo from 2012?"], ["Pourquoi le frigo est-il plein de chaussettes ?", "Why is the fridge full of socks?"], ["Pourquoi as-tu applaudi à l'enterrement ?", "Why did you clap at the funeral?"], ["Pourquoi rends-tu ce livre avec 12 ans de retard ?", "Why are you returning this book 12 years late?"], ["Pourquoi as-tu signé « bisous » ton mail au percepteur ?", "Why did you sign your email to the taxman \"kisses\"?"], ["Pourquoi le chien porte-t-il ta cravate ?", "Why is the dog wearing your tie?"], ["Pourquoi es-tu coincé dans la machine à laver ?", "Why are you stuck in the washing machine?"], ["Pourquoi as-tu vendu la voiture de ton père contre un lama ?", "Why did you trade your dad's car for a llama?"]];
    const n = LEN(3, 4, 6); const ss = sample(SIT, n);
    await writeVote(g, ps, n, r => ({ banner: `🙊 ${esc(T(ss[r - 1]))}`, title: esc(T(ss[r - 1])), ph: T("Alors en fait, un pigeon…", "So basically, a pigeon…"), sec: 30, voteTitle: T("La meilleure pire excuse ?", "The best worst excuse?") }));
  } });
