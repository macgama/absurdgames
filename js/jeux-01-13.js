"use strict";
/* ================= Jeux 1 à 13 (solo, avec niveaux et scores) ================= */

/* 1. Simulateur de Poireau Fiscal */
G({ n: 1, icon: "🥬", unit: ["tampons", "stamps"], stars: [3, 6, 10],
  name: ["Le Simulateur de Poireau Fiscal", "The Tax Leek Simulator"],
  pitch: ["Tu es un poireau. Remplis ta déclaration d'impôts.", "You are a leek. File your tax return."],
  how: ["Remplis le formulaire pour qu'il respecte le règlement affiché, puis envoie. Chaque tampon « VALIDÉ » rapporte un point, chaque refus te coûte de la dignité. Aux niveaux supérieurs, plusieurs règles à la fois, un chrono, et le règlement change quand tu touches l'écran.", "Fill in the form so it follows the rules shown, then send it. Each \"APPROVED\" stamp scores a point, each rejection costs dignity. Higher levels: several rules at once, a timer, and the rules change when you touch the screen."],
  async start(g) {
    await intro(g);
    const RULES = [
      [["La case « Racines » doit contenir un nombre pair.", "The \"Roots\" box must hold an even number."], v => v.roots !== "" && +v.roots % 2 === 0],
      [["La case « Racines » doit contenir un nombre impair.", "The \"Roots\" box must hold an odd number."], v => v.roots !== "" && Math.abs(+v.roots % 2) === 1],
      [["Le nom doit contenir le mot « poireau ».", "Your name must contain the word \"leek\"."], v => /poireau|leek/i.test(v.name)],
      [["Le nom ne doit PAS contenir « poireau ». Ce serait vulgaire.", "Your name must NOT contain \"leek\". That would be vulgar."], v => !/poireau|leek/i.test(v.name) && v.name.trim() !== ""],
      [["Les revenus en terreau doivent dépasser 100 kg.", "Soil income must exceed 100 kg."], v => +v.soil > 100],
      [["Les revenus en terreau doivent être modestes (moins de 7 kg).", "Soil income must be modest (under 7 kg)."], v => v.soil !== "" && +v.soil < 7],
      [["Cochez « Je ne suis pas une courgette ».", "Tick \"I am not a zucchini\"."], v => v.zuc],
      [["Ne cochez surtout pas « Je ne suis pas une courgette ».", "Do NOT tick \"I am not a zucchini\"."], v => !v.zuc],
      [["Le motif doit faire plus de 20 caractères. L'administration aime lire.", "The reason must be over 20 characters. The office enjoys reading."], v => v.why.length > 20],
      [["Le motif doit tenir en un seul mot. L'administration est fatiguée.", "The reason must be one single word. The office is tired."], v => v.why.trim() !== "" && !/\s/.test(v.why.trim())],
      [["Le nom doit être ÉCRIT EN MAJUSCULES.", "The name must be WRITTEN IN CAPITALS."], v => v.name.trim().length > 1 && v.name === v.name.toUpperCase() && /[A-Z]/i.test(v.name)],
      [["Le nom doit être écrit en minuscules, par humilité.", "The name must be lowercase, out of humility."], v => v.name.trim().length > 1 && v.name === v.name.toLowerCase()],
      [["Racines × terreau doit dépasser 50.", "Roots × soil must exceed 50."], v => (+v.roots || 0) * (+v.soil || 0) > 50],
      [["Racines et terreau doivent être identiques.", "Roots and soil must be the same number."], v => v.roots !== "" && v.roots === v.soil],
      [["Le motif doit contenir le mot « soupe ».", "The reason must contain the word \"soup\"."], v => /soupe|soup/i.test(v.why)],
      [["Le motif doit finir par un point d'exclamation !", "The reason must end with an exclamation mark!"], v => /!\s*$/.test(v.why)]
    ];
    const INSULTS = [["Madame, Monsieur le Poireau, votre formulaire est une offense très respectueuse au papier.", "Dear Mx Leek, your form is a most respectful insult to paper."],
      ["Nous vous prions d'agréer l'expression de notre profonde consternation.", "Please accept the expression of our deepest dismay."],
      ["Votre dossier a fait pleurer le stagiaire. Poliment.", "Your file made the intern cry. Politely."],
      ["Avec tout le respect dû à un légume, non.", "With all the respect due to a vegetable: no."],
      ["Nous avons transmis votre déclaration au service des soupes.", "We have forwarded your return to the Soup Department."],
      ["Cordialement, mais vraiment pas.", "Kind regards, but really not."],
      ["Pièce manquante : votre dignité (formulaire D-1).", "Missing document: your dignity (form D-1)."],
      ["Le guichet ferme dans 3 secondes. Il y a 40 ans.", "The desk closes in 3 seconds. 40 years ago."]];
    const nRules = L(1, 1, 2, 2, 3), loss = L(20, 20, 25, 25, 34), shuffleOnTouch = S.level >= 2, sec = L(0, 0, 30, 25, 20);
    const draw = () => { const groups = sample([...Array(RULES.length / 2).keys()], nRules); return groups.map(k => RULES[k * 2 + rint(0, 1)]); };
    let rules = draw(), stamps = 0, dig = 100, combo = 0, cd = null, over = false;
    screen(`<div class="card stack">
      <div class="banner" id="rule"></div>
      <div class="row" style="justify-content:space-between"><span class="tag">✅ <b id="st">0</b></span><span class="tag" id="cb">🔥 ×0</span>${sec ? `<div class="timer" id="tm">${sec}</div>` : ""}</div>
      <span class="label">${T("Dignité", "Dignity")}</span><div class="meter"><i id="dg" style="width:100%"></i></div>
      <label class="label" for="f_name">${T("Nom du légume", "Vegetable name")}</label><input id="f_name" class="f" autocomplete="off">
      <div class="row" style="flex-wrap:nowrap;gap:10px"><div style="flex:1"><label class="label" for="f_roots">${T("Racines", "Roots")}</label><input id="f_roots" class="f" type="number" inputmode="numeric"></div>
      <div style="flex:1"><label class="label" for="f_soil">${T("Terreau (kg)", "Soil (kg)")}</label><input id="f_soil" class="f" type="number" inputmode="numeric"></div></div>
      <label class="row" style="font-weight:700"><input id="f_zuc" type="checkbox" class="f" style="width:28px;height:28px"> ${T("Je ne suis pas une courgette", "I am not a zucchini")}</label>
      <label class="label" for="f_why">${T("Motif de votre existence", "Reason for your existence")}</label><input id="f_why" class="f" autocomplete="off">
      ${btn("send", "📨 " + T("Envoyer au Fisc", "Send to the Tax Office"), "mint")}
      <div class="say" id="resp">${T("Le guichet est ouvert. Il le regrette déjà.", "The desk is open. It already regrets it.")}</div></div>`);
    const showRule = () => $("#rule").innerHTML = rules.map(r => "📜 " + esc(T(r[0]))).join("<br>");
    const hud = () => { $("#st").textContent = stamps; $("#dg").style.width = dig + "%"; $("#dg").parentNode.classList.toggle("hot", dig <= 40); $("#cb").textContent = "🔥 ×" + combo; };
    const finish = () => { if (over) return; over = true; after(900, () => end(stamps >= 6 ? T("Contribuable modèle", "Model taxpayer") : T("Contrôle fiscal !", "Tax audit!"), stamps >= 6 ? T(`Vous devez ${rint(2, 9)} radis et une lettre d'excuses à une betterave.`, `You owe ${rint(2, 9)} radishes and a letter of apology to a beetroot.`) : T("Vous êtes condamné à devenir une soupe. Bon appétit à vous.", "You are sentenced to become soup. Enjoy your meal."), stamps >= 6 ? "🥬" : "🍲", { score: stamps })); };
    const newForm = () => { rules = draw(); showRule(); if (sec) { if (cd) cd.stop(); cd = countdown(sec, "tm", () => { dig -= loss; combo = 0; fail(); $("#resp").textContent = "⌛ " + T("Trop lent. Le guichet a fait une pause café.", "Too slow. The desk took a coffee break."); hud(); dig <= 0 ? finish() : newForm(); }); } };
    newForm(); hud();
    if (shuffleOnTouch) $("#stage").addEventListener("pointerdown", e => { if (e.target.id !== "send" && !e.target.closest("input,label") && Math.random() < L(0, .3, .4, .5, .6)) { rules = draw(); showRule(); toast(T("📜 Le règlement a changé.", "📜 The rules changed.")); } });
    on("send", () => {
      if (over) return;
      const v = { name: $("#f_name").value, roots: $("#f_roots").value, soil: $("#f_soil").value, zuc: $("#f_zuc").checked, why: $("#f_why").value };
      const bad = rules.filter(r => !r[1](v));
      if (!bad.length) { stamps++; combo++; if (combo % 3 === 0) { dig = Math.min(100, dig + 15); toast(T("🔥 Série de 3 ! Le Fisc vous rend un peu de dignité.", "🔥 3 in a row! The office returns some dignity.")); } yay(); $("#resp").textContent = "✅ " + R([["VALIDÉ. Ne vous habituez pas.", "APPROVED. Don't get used to it."], ["VALIDÉ. Le stagiaire est ému.", "APPROVED. The intern is moved."], ["VALIDÉ. C'est suspect.", "APPROVED. That's suspicious."]]); }
      else { dig -= loss; combo = 0; fail(); $("#resp").innerHTML = "❌ " + esc(R(INSULTS)) + `<br><small>${T("Règle non respectée", "Rule broken")} : ${esc(T(bad[0][0]))}</small>`; }
      hud(); if (dig <= 0) return finish(); newForm();
    });
  } });

/* 2. Bouton Roulette : quitte ou double */
G({ n: 2, icon: "🎰", unit: ["pts", "pts"], stars: [30, 60, 100],
  name: ["Bouton Roulette", "Roulette Button"],
  pitch: ["Un seul bouton. Chaque clic déclenche n'importe quoi.", "One button. Every click triggers anything at all."],
  how: ["Chaque clic remplit (ou vide) ta cagnotte. Clique sur « Encaisser » pour mettre la cagnotte à l'abri avant qu'un désastre ne la fasse exploser. Le nombre de clics est limité. Plus le niveau monte, plus les bombes sont nombreuses.", "Each click fills (or empties) your pot. Press \"Cash in\" to bank the pot before a disaster blows it up. Clicks are limited. Higher levels have more bombs."],
  async start(g) {
    await intro(g);
    let bank = 0, pot = 0, clicks = L(20, 18, 16, 14, 12);
    const bombP = L(.06, .09, .12, .15, .18);
    screen(`<div class="card stack center" style="min-height:460px;position:relative;overflow:hidden" id="zone">
      <div class="row center"><span class="tag">🏦 ${T("Banque", "Bank")} <b id="bk">0</b></span><span class="tag">🎯 ${T("Clics", "Clicks")} <b id="cl">${clicks}</b></span></div>
      <div class="stack center" style="gap:2px"><span class="label">${T("Cagnotte en jeu", "Pot at risk")}</span><b id="pt" class="big-t" style="font-size:3rem">0</b></div>
      <button class="btn big" id="b" style="font-size:2rem;width:150px;height:150px;border-radius:50%;background:var(--bg);color:#fff">${T("APPUIE", "PRESS")}</button>
      ${btn("cash", "💰 " + T("Encaisser", "Cash in"), "mint")}
      <div class="say" id="msg">${T("Vas-y. Qu'est-ce qui pourrait mal tourner ?", "Go on. What could go wrong?")}</div></div>`);
    const zone = $("#zone"), b = $("#b");
    const rain = em => { for (let i = 0; i < 16; i++) { const d = document.createElement("div"); d.textContent = em; d.style.cssText = `position:absolute;top:-40px;left:${Math.random() * 95}%;font-size:2rem;transition:top ${1 + Math.random() * 1.5}s linear;pointer-events:none`; zone.appendChild(d); requestAnimationFrame(() => requestAnimationFrame(() => d.style.top = "110%")); setTimeout(() => d.remove(), 2800); } };
    const reset = () => { zone.style.transform = ""; zone.style.filter = ""; b.style.transform = ""; document.body.style.cursor = ""; };
    onLeave(reset);
    const FX = [
      [3, () => { rain("🐐"); pot += 7; return T("Pluie de chèvres. +7.", "Goat rain. +7."); }],
      [3, () => { pot += 3; return T("+3. Tu ne les mérites pas.", "+3. You don't deserve them."); }],
      [3, () => { pot += 5; rain("🥐"); return T("Croissants ! +5.", "Croissants! +5."); }],
      [2, () => { pot *= 2; return T("Cagnotte DOUBLÉE. Tente le diable.", "Pot DOUBLED. Tempt fate."); }],
      [1, () => { pot = 42; return T("La cagnotte vaut 42. C'est la réponse.", "The pot is now 42. That is the answer."); }],
      [2, () => { const s = Math.min(pot, 8); pot -= s; rain("🦆"); return T(`Des canards ont volé ${s}.`, `Ducks stole ${s}.`); }],
      [1, () => { pot = -pot; return T("Cagnotte inversée par décret.", "Pot inverted by decree."); }],
      [2, () => { zone.style.transform = "rotate(180deg)"; after(2000, () => zone.style.transform = ""); pot += 4; return T("L'écran se retourne. +4 pour le dérangement.", "The screen flips. +4 for the trouble."); }],
      [2, () => { document.body.style.cursor = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><text y='32' font-size='32'>🐹</text></svg>\") 16 16, auto"; after(4000, () => document.body.style.cursor = ""); pot += 2; return T("Ta souris est un hamster. +2.", "Your mouse is a hamster. +2."); }],
      [2, () => { zone.style.filter = `hue-rotate(${rint(60, 300)}deg)`; pot += 1; return T("Les couleurs ont changé d'avis. +1.", "The colours changed their mind. +1."); }],
      [1, () => { const t = Math.ceil(bank * .1); bank -= t; return T(`Le fisc prélève ${t} sur ta banque.`, `The taxman takes ${t} from your bank.`); }],
      [1, () => { clicks += 2; return T("+2 clics bonus. Le bouton t'aime bien.", "+2 bonus clicks. The button likes you."); }],
      [1, () => { speak(T("Arrête de m'appuyer dessus.", "Stop pressing me.")); pot += 6; return T("Le bouton a parlé. +6 de pitié.", "The button spoke. +6 out of pity."); }]
    ];
    const W = FX.reduce((s, f) => s + f[0], 0);
    const hud = () => { $("#bk").textContent = bank; $("#pt").textContent = pot; $("#cl").textContent = clicks; };
    let done = false;
    const finish = () => { if (done) return; done = true; bank += Math.max(0, pot); pot = 0; hud(); after(900, () => end(T(`${bank} points de dignité`, `${bank} dignity points`), `<p class="big-t">${bank >= 100 ? T("Grand Chambellan du Bouton", "Grand Chamberlain of the Button") : bank >= 60 ? T("Baron·ne du Clic", "Baron of the Click") : bank >= 30 ? T("Stagiaire en Appuyage", "Pressing Intern") : T("Victime du Bouton", "Victim of the Button")}</p>`, "🎖️", { score: bank })); };
    on("b", () => {
      if (done) return; clicks--; boing(); reset();
      if (Math.random() < bombP) { const lost = pot; pot = 0; fail(); zone.animate([{ transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "none" }], { duration: 300 }); $("#msg").textContent = "💥 " + T(`BOMBE ! La cagnotte (${lost}) a explosé.`, `BOMB! The pot (${lost}) blew up.`); }
      else { let r = Math.random() * W, f = FX[0]; for (const x of FX) { r -= x[0]; if (r <= 0) { f = x; break; } } $("#msg").textContent = f[1](); }
      hud(); if (clicks <= 0) finish();
    });
    on("cash", () => { if (done) return; if (pot <= 0) { toast(T("Rien à encaisser. Ou pire.", "Nothing to cash. Or worse.")); return; } bank += pot; yay(); $("#msg").textContent = T(`💰 ${pot} mis à l'abri.`, `💰 ${pot} banked.`); pot = 0; hud(); });
  } });

/* 3. Course de Meubles : Grand Prix en 3 courses */
G({ n: 3, icon: "🛋️", unit: ["pts", "pts"], stars: [12, 20, 30],
  name: ["Course de Meubles", "Furniture Race"],
  pitch: ["Canapé, frigo et lampe font la course. Les touches changent tout le temps.", "Sofa, fridge and lamp race. The controls keep changing."],
  how: ["Grand Prix en 3 courses (10, 6, 3, 1 points). Tu pilotes le canapé. Les 4 boutons changent d'action régulièrement : trouve « Avancer ». « Turbo » donne un gros coup d'accélérateur, « Banane » fait glisser un adversaire. Flèches du clavier acceptées.", "A 3-race Grand Prix (10, 6, 3, 1 points). You drive the sofa. The 4 buttons change action regularly: find \"Forward\". \"Turbo\" gives a big boost, \"Banana\" makes a rival slip. Arrow keys work too."],
  async start(g) {
    await intro(g);
    const ACT = [["Avancer", "Forward"], ["Chanter", "Sing"], ["Reculer", "Reverse"], ["Éternuer", "Sneeze"], ["Turbo", "Turbo"], ["Banane", "Banana"]];
    const TRACKS = [[["Salon", "Living room"], "#c9734a", "#c06a42"], [["Cuisine", "Kitchen"], "#7cc8ff", "#6ab8f0"], [["Jardin", "Garden"], "#8fd16a", "#7fc05c"]];
    const ROSTER = ["🧊", "💡", "🪑", "🛁", "🚽", "🪞"];
    const spd = L(2.0, 2.4, 2.8, 3.1, 3.4), swap = L(5000, 4500, 4000, 3500, 3000);
    const PTS = [10, 6, 3, 1]; let total = 0; const keys = ["⬅️", "⬆️", "➡️", "⬇️"];
    for (let race = 0; race < 3; race++) {
      const tr = TRACKS[race], foes = sample(ROSTER, 3);
      const racers = [{ em: "🛋️", x: 0, me: true }, ...foes.map(e => ({ em: e, x: 0, slip: 0 }))];
      const place = await new Promise(res => {
        let map, done = false, finish = [], ticks = 0;
        const newMap = () => { const extra = Math.random() < .5 ? 4 : 5; const pool = shuffle([0, 1, 2, 3].map(x => x === 3 ? (Math.random() < .5 ? 3 : extra) : x)); map = pool; };
        newMap();
        screen(`<div class="card stack">
          <div class="row" style="justify-content:space-between"><span class="tag">🏁 ${T("Course", "Race")} ${race + 1}/3 · ${T(tr[0])}</span><span class="tag">🏆 ${total} pts</span></div>
          <div class="banner" id="leg"></div>
          <div class="arena" style="padding:6px 0;background:repeating-linear-gradient(90deg,${tr[1]} 0 40px,${tr[2]} 40px 80px)">${racers.map((r, i) => `<div style="position:relative;height:52px;border-bottom:3px dashed rgba(255,255,255,.6)"><span id="r${i}" style="position:absolute;left:0;font-size:2.1rem;transition:left .15s">${r.em}${r.me ? "<small style='font-size:.9rem'>🫵</small>" : ""}</span><span style="position:absolute;right:6px;top:10px;font-size:1.5rem">🏁</span></div>`).join("")}</div>
          <div class="opts" style="grid-template-columns:repeat(4,minmax(0,1fr))">${keys.map((k, i) => `<button class="btn" data-k="${i}" style="font-size:1.6rem;padding:10px 0">${k}</button>`).join("")}</div>
          <div class="say" id="say">${T("3… 2… 1… Le canapé est prêt. Il est surtout confortable.", "3… 2… 1… The sofa is ready. Mostly it is comfortable.")}</div></div>`);
        const legend = () => $("#leg").innerHTML = keys.map((k, i) => `${k} ${T(ACT[map[i]])}`).join(" · ");
        legend();
        every(swap, () => { newMap(); legend(); beep(300, .1); toast(T("Les touches ont changé !", "Controls changed!"), 1200); });
        const drawR = () => racers.forEach((r, i) => { const e = $("#r" + i); if (e) e.style.left = `calc(${Math.min(r.x, 100) * .82}%)`; });
        let turbo = 0;
        const act = i => {
          if (done) return; const a = map[i], me = racers[0];
          if (a === 0) { me.x += 4; beep(600, .04); }
          if (a === 1) { $("#say").textContent = "🎵 " + R([["Le canapé chante faux. Le public applaudit quand même.", "The sofa sings off-key. The crowd claps anyway."], ["La la la… le canapé n'avance pas.", "La la la… the sofa is not moving."]]); beep(rint(300, 900), .2, "sine"); }
          if (a === 2) { me.x = Math.max(0, me.x - 5); fail(); }
          if (a === 3) { $("#say").textContent = T("ATCHOUM. Un coussin s'envole et assomme un rival.", "ACHOO. A cushion flies off and stuns a rival."); const v = racers[rint(1, 3)]; v.x = Math.max(0, v.x - 2); }
          if (a === 4) { if (turbo <= 0) { me.x += 12; turbo = 3; yay(); $("#say").textContent = T("TURBO ! Le canapé décolle presque.", "TURBO! The sofa almost takes off."); } else { turbo--; $("#say").textContent = T("Le turbo refroidit…", "Turbo cooling down…"); } }
          if (a === 5) { const lead = racers.slice(1).sort((p, q) => q.x - p.x)[0]; lead.slip = 6; boing(); $("#say").textContent = T(`🍌 ${lead.em} glisse sur une banane !`, `🍌 ${lead.em} slips on a banana!`); }
          drawR();
        };
        onAll("[data-k]", (el, i) => act(i));
        const kd = e => { const i = ["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown"].indexOf(e.key); if (i >= 0) { e.preventDefault(); act(i); } };
        window.addEventListener("keydown", kd); onLeave(() => window.removeEventListener("keydown", kd));
        const stopT = every(400, () => {
          if (done) return;
          racers.slice(1).forEach(r => { if (r.slip > 0) { r.slip--; return; } if (!finish.includes(r)) r.x = Math.max(0, r.x + Math.random() * spd - .4); });
          drawR();
          racers.forEach(r => { if (r.x >= 100 && !finish.includes(r)) finish.push(r); });
          ticks++;
          if (finish.includes(racers[0]) || finish.length >= 3 || ticks > 150) {
            done = true; stopT(); window.removeEventListener("keydown", kd);
            const rest = racers.filter(r => !finish.includes(r)).sort((p, q) => q.x - p.x); const ord = [...finish, ...rest];
            res(ord.indexOf(racers[0]));
          }
        });
      });
      cleanupTimers();
      total += PTS[place];
      await wait(place === 0 ? T("Le canapé gagne !", "The sofa wins!") : T(`${place + 1}e place`, `${["1st", "2nd", "3rd", "4th"][place]} place`), `<p class="big-t">+${PTS[place]} pts</p><div class="say">${R([["Personne ne sait vraiment comment un frigo court.", "Nobody really knows how a fridge runs."], ["La lampe accuse le canapé de tricherie. Le canapé fait la sieste.", "The lamp accuses the sofa of cheating. The sofa naps."], ["Un tabouret a été disqualifié pour excès de pieds.", "A stool was disqualified for too many legs."]])}</div>`, race < 2 ? T("Course suivante", "Next race") : T("Résultats", "Results"));
    }
    end(total >= 20 ? T("Champion du Grand Prix !", "Grand Prix champion!") : T("Grand Prix terminé", "Grand Prix over"), T(`${total} points sur 30. Le canapé est épuisé. Comme d'habitude.`, `${total} points out of 30. The sofa is exhausted. As usual.`), total >= 20 ? "🏆" : "🛋️", { score: total });
  } });

/* 4. Le Jeu Qui Te Ment : trouve le tic du présentateur */
G({ n: 4, icon: "🎤", unit: ["/10", "/10"], stars: [5, 7, 9],
  name: ["Le Jeu Qui Te Ment", "The Game That Lies to You"],
  pitch: ["Un quiz où la bonne réponse n'a aucun rapport avec la question.", "A quiz where the right answer has nothing to do with the question."],
  how: ["10 questions. Le présentateur décide de la bonne réponse selon un tic secret (la plus longue ? la première ? l'ordre alphabétique ?). Observe ses corrections et devine son tic. Aux niveaux élevés, il change de tic en cours de route.", "10 questions. The host decides the right answer by a secret habit (the longest? the first? alphabetical?). Watch his corrections and work out the habit. On higher levels, he switches habits mid-game."],
  async start(g) {
    await intro(g);
    const Q = [
      [["Combien de pattes a une chaise ?", "How many legs does a chair have?"], [["4", "4"], ["3 et demie", "3 and a half"], ["Ça dépend de son humeur", "Depends on its mood"], ["Aucune, elle flotte", "None, it floats"]]],
      [["Quelle est la capitale de la France ?", "What is the capital of France?"], [["Paris", "Paris"], ["Un croissant", "A croissant"], ["La lettre F", "The letter F"], ["Gérard", "Gerald"]]],
      [["Combien font 2 + 2 ?", "What is 2 + 2?"], [["4", "4"], ["22", "22"], ["Poisson", "Fish"], ["Beaucoup trop", "Way too many"]]],
      [["De quelle couleur est le ciel ?", "What colour is the sky?"], [["Bleu", "Blue"], ["Mardi", "Tuesday"], ["Vexé", "Offended"], ["Transparent mais fier", "Clear but proud"]]],
      [["Que boit une vache ?", "What does a cow drink?"], [["De l'eau", "Water"], ["Du lait, évidemment", "Milk, obviously"], ["Un expresso serré", "A short espresso"], ["Rien, elle juge", "Nothing, she judges"]]],
      [["Qui a inventé la roue ?", "Who invented the wheel?"], [["Personne ne sait", "Nobody knows"], ["Un hamster ambitieux", "An ambitious hamster"], ["Mamie", "Grandma"], ["La roue elle-même", "The wheel itself"]]],
      [["Combien de jours dans une semaine ?", "How many days in a week?"], [["7", "7"], ["Un lundi très long", "One very long Monday"], ["8 avec le dimanche bis", "8 with bonus Sunday"], ["Pas assez", "Not enough"]]],
      [["Quel animal fait « miaou » ?", "Which animal says \"meow\"?"], [["Le chat", "The cat"], ["Le chat, mais à l'envers", "The cat, backwards"], ["Le poisson rouge timide", "The shy goldfish"], ["Ton imprimante", "Your printer"]]],
      [["Où vont les chaussettes perdues ?", "Where do lost socks go?"], [["Au paradis", "To heaven"], ["En Belgique", "To Belgium"], ["Chez le voisin", "To the neighbour's"], ["Elles ont démissionné", "They resigned"]]],
      [["Que fait un pingouin le dimanche ?", "What does a penguin do on Sundays?"], [["Il glisse", "It slides"], ["Du jardinage", "Gardening"], ["Sa déclaration d'impôts", "Its tax return"], ["Rien, il boude", "Nothing, it sulks"]]],
      [["Quel est le contraire de « chaud » ?", "What is the opposite of \"hot\"?"], [["Froid", "Cold"], ["Tiède mais motivé", "Lukewarm but motivated"], ["Chaussette", "Sock"], ["Jeudi", "Thursday"]]],
      [["Combien pèse un nuage ?", "How much does a cloud weigh?"], [["500 tonnes", "500 tonnes"], ["Une plume", "A feather"], ["Ça ne se demande pas", "One doesn't ask"], ["Trois chats", "Three cats"]]],
      [["Pourquoi le poulet a traversé la route ?", "Why did the chicken cross the road?"], [["Pour aller de l'autre côté", "To get to the other side"], ["Il fuyait un impôt", "Fleeing a tax"], ["Par erreur", "By mistake"], ["Pour le fun", "For fun"]]],
      [["Quel fruit est jaune ?", "Which fruit is yellow?"], [["La banane", "The banana"], ["Le citron vert", "The lime"], ["La pastèque déguisée", "A watermelon in disguise"], ["Bob", "Bob"]]],
      [["Que contient un frigo ?", "What's in a fridge?"], [["Du froid", "Cold"], ["Un yaourt de 2019", "A 2019 yoghurt"], ["Une lumière qui ment", "A lying light"], ["Narnia", "Narnia"]]],
      [["Combien de doigts sur une main ?", "How many fingers on a hand?"], [["5", "5"], ["4 et un pouce", "4 and a thumb"], ["Ça dépend du gant", "Depends on the glove"], ["Douze", "Twelve"]]],
      [["Qui habite dans un ananas ?", "Who lives in a pineapple?"], [["Personne", "Nobody"], ["Un locataire", "A tenant"], ["Une éponge, paraît-il", "A sponge, apparently"], ["Mon oncle", "My uncle"]]],
      [["Que dit-on quand on éternue ?", "What do you say when someone sneezes?"], [["À tes souhaits", "Bless you"], ["Rembourse", "Pay me back"], ["Encore !", "Again!"], ["Rien, on fuit", "Nothing, you flee"]]]
    ];
    const len = s => T(s).length, alpha = s => T(s).toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
    const TICS = [
      { n: ["la PREMIÈRE réponse", "the FIRST answer"], f: o => 0 },
      { n: ["la DERNIÈRE réponse", "the LAST answer"], f: o => o.length - 1 },
      { n: ["la réponse la plus LONGUE", "the LONGEST answer"], f: o => o.reduce((b, x, i) => len(x) > len(o[b]) ? i : b, 0) },
      { n: ["la réponse la plus COURTE", "the SHORTEST answer"], f: o => o.reduce((b, x, i) => len(x) < len(o[b]) ? i : b, 0) },
      { n: ["la première dans l'ordre ALPHABÉTIQUE", "the first ALPHABETICALLY"], f: o => o.reduce((b, x, i) => alpha(x) < alpha(o[b]) ? i : b, 0) },
      { n: ["la DEUXIÈME réponse", "the SECOND answer"], f: o => 1 }
    ];
    const HOST = [["Évidemment ! Tout le monde le sait !", "Obviously! Everybody knows that!"], ["C'est écrit dans tous les livres. Enfin, un.", "It's in every book. Well, one."], ["Je l'ai vérifié ce matin dans mon rêve.", "I checked this morning in a dream."], ["Les experts sont formels. Moi, surtout.", "The experts agree. Mainly me."], ["Quelle question facile, franchement.", "Such an easy question, honestly."]];
    const nOpt = L(4, 4, 4, 4, 4), switches = L([], [], [6], [4, 7], [3, 6, 8]);
    let tic = pick(TICS), score = 0, streakN = 0, best = 0; const qs = sample(Q, 10);
    for (let k = 0; k < 10; k++) {
      if (switches.includes(k)) { tic = pick(TICS.filter(t => t !== tic)); toast(T("🎤 Le présentateur a changé de tic. Il ne vous dira pas lequel.", "🎤 The host switched habits. He won't say which."), 2800); }
      const [q, ans] = qs[k]; const opts = shuffle(ans).slice(0, nOpt);
      const hint = S.level === 1 && k === 4 ? `<div class="say">💡 ${T("Indice : le présentateur aime", "Hint: the host likes")} ${T(tic.n)}.</div>` : "";
      const i = await choose(`${k + 1}/10 · ${T(q)}`, opts.map(a => esc(T(a))), `<div class="row"><span class="tag">✅ ${score}</span><span class="tag">🔥 ${streakN}</span></div>${hint}`);
      const right = tic.f(opts); const ok = i === right;
      if (ok) { score++; streakN++; best = Math.max(best, streakN); yay(); } else { streakN = 0; fail(); }
      await wait(ok ? T("BONNE RÉPONSE !", "CORRECT!") : T("FAUX !", "WRONG!"),
        `<div class="say">🎤 ${T("La bonne réponse était", "The correct answer was")} <b>« ${esc(T(opts[right]))} »</b>. ${R(HOST)}</div>`);
    }
    end(T(`${score} / 10`, `${score} / 10`), T(`Le tic du présentateur : ${T(tic.n)}. Meilleure série : ${best}.`, `The host's habit: ${T(tic.n)}. Best streak: ${best}.`), score >= 7 ? "🧠" : "🎤", { score });
  } });

/* 5. Pierre-Feuille-Ciseaux-Raclette : tournoi */
const MOVES47 = [["Pierre", "Rock"], ["Feuille", "Paper"], ["Ciseaux", "Scissors"], ["Raclette", "Raclette"], ["Pigeon", "Pigeon"], ["Lundi", "Monday"], ["Belle-mère", "Mother-in-law"], ["Wi-Fi", "Wi-Fi"], ["Aspirateur", "Vacuum"], ["Fondue", "Fondue"], ["Licorne", "Unicorn"], ["Impôts", "Taxes"], ["Chaussette", "Sock"], ["Baguette", "Baguette"], ["Canard", "Duck"], ["Volcan", "Volcano"], ["Sieste", "Nap"], ["Karaoké", "Karaoke"], ["Trottinette", "Scooter"], ["Grille-pain", "Toaster"], ["Moustache", "Moustache"], ["Camembert", "Camembert"], ["Fantôme", "Ghost"], ["Dinosaure", "Dinosaur"], ["Parapluie", "Umbrella"], ["Accordéon", "Accordion"], ["Pantoufle", "Slipper"], ["GPS", "GPS"], ["Horoscope", "Horoscope"], ["Mamie", "Grandma"], ["Huître", "Oyster"], ["Ventilateur", "Fan"], ["Brocoli", "Broccoli"], ["Pirate", "Pirate"], ["Tondeuse", "Lawnmower"], ["Paillettes", "Glitter"], ["Robot", "Robot"], ["Escargot", "Snail"], ["Nuage", "Cloud"], ["Ninja", "Ninja"], ["Saucisson", "Salami"], ["Lama", "Llama"], ["Jacuzzi", "Hot tub"], ["Kazoo", "Kazoo"], ["Patate", "Potato"], ["Silence gênant", "Awkward silence"], ["Formulaire B12", "Form B12"]];
G({ n: 5, icon: "🧀", unit: ["adversaires", "opponents"], stars: [1, 3, 5],
  name: ["Pierre-Feuille-Ciseaux-Raclette", "Rock-Paper-Scissors-Raclette"],
  pitch: ["47 coups possibles. Les règles sont tirées au sort à chaque partie.", "47 possible moves. The rules are randomised every game."],
  how: ["Tournoi : bats un maximum d'adversaires (premier à 3 manches). Chaque duel révèle une règle, notée dans ton carnet. Avant chaque manche, l'adversaire hésite à voix haute entre deux coups (il bluffe parfois). Choisis le coup qui bat les deux.", "Tournament: beat as many opponents as you can (first to 3 rounds). Each duel reveals a rule, written in your notebook. Before each round the opponent wonders aloud between two moves (sometimes bluffing). Pick the move that beats both."],
  async start(g) {
    await intro(g);
    const VERBS = [["écrase", "crushes"], ["vexe", "offends"], ["fait fondre", "melts"], ["chatouille", "tickles"], ["rend fou", "drives mad"], ["mange", "eats"], ["envoie un mail passif-agressif à", "sends a passive-aggressive email to"], ["hypnotise", "hypnotises"], ["recouvre", "covers"], ["ignore poliment", "politely ignores"], ["déclare la guerre à", "declares war on"]];
    const beats = {}, known = new Set();
    const key = (a, b) => a < b ? a + "-" + b : b + "-" + a;
    const rule = (a, b) => { const k = key(a, b); if (!(k in beats)) beats[k] = [Math.random() < .5, pick(VERBS)]; const [lowWins, v] = beats[k]; return { aWins: (a < b) === lowWins, v }; };
    const FOES = [["Mamie Raclette", "Grandma Raclette", "👵"], ["Le Pigeon Masqué", "The Masked Pigeon", "🐦"], ["Robot Comptable", "Accountant Robot", "🤖"], ["Gérard du 3e", "Gerald from Flat 3", "🧔"], ["La Licorne Fiscale", "The Tax Unicorn", "🦄"], ["Le Fantôme du Lundi", "The Monday Ghost", "👻"], ["Capitaine Kazoo", "Captain Kazoo", "🏴‍☠️"], ["Le Grand Camembert", "The Big Camembert", "🧀"]];
    const honest = L(.92, .85, .78, .7, .62), hs = L(6, 5, 5, 4, 4);
    const foes = shuffle(FOES); let beaten = 0;
    const mark = (a, b) => { if (a === b) return "🤝"; const k = key(a, b); if (!known.has(k)) return "❓"; return rule(a, b).aWins ? "✅" : "❌"; };
    for (const foe of foes) {
      let me = 0, cpu = 0; const fav = sample([...Array(47).keys()], 6);
      await wait(T(`Adversaire n°${beaten + 1}`, `Opponent #${beaten + 1}`), `<div class="huge">${foe[2]}</div><p class="big-t">${esc(T(foe[0], foe[1]))}</p><p class="muted">${T(`Carnet : ${known.size} règles connues.`, `Notebook: ${known.size} known rules.`)}</p>`, T("Combattre", "Fight"));
      while (me < 3 && cpu < 3) {
        const b = pick(fav); const lie = Math.random() > honest; const other = pick(fav.filter(x => x !== b));
        const tellA = lie ? other : b, tellB = lie ? pick(fav.filter(x => x !== b && x !== other)) : other;
        const hand = sample([...Array(47).keys()], hs);
        const tell = `<div class="say">${foe[2]} « ${T("J'hésite entre", "I can't decide between")} <b>${esc(T(MOVES47[tellA]))}</b> ${T("et", "and")} <b>${esc(T(MOVES47[tellB]))}</b>… »</div>`;
        const i = await choose(T("Choisis ton coup", "Pick your move"), hand.map(m => `${esc(T(MOVES47[m]))} <small style="opacity:.8">${mark(m, tellA)} ${mark(m, tellB)}</small>`),
          `<div class="row"><span class="tag">${T("Toi", "You")} ${me}</span><span class="tag">${foe[2]} ${cpu}</span><span class="tag">📓 ${known.size}</span></div>${tell}<p class="muted" style="font-size:.85rem">${T("✅ bat · ❌ perd · ❓ inconnu, contre chacun des deux coups annoncés.", "✅ wins · ❌ loses · ❓ unknown, against each of the two announced moves.")}</p>`);
        const a = hand[i];
        let txt;
        if (a === b) txt = T("Égalité. Les deux coups se regardent, gênés.", "Draw. Both moves stare at each other, embarrassed.");
        else { const r = rule(a, b); known.add(key(a, b)); const w = r.aWins ? a : b, l = r.aWins ? b : a; r.aWins ? me++ : cpu++; (r.aWins ? yay : fail)(); txt = `<b>${esc(T(MOVES47[w]))}</b> ${T(r.v)} <b>${esc(T(MOVES47[l]))}</b>. ${r.aWins ? T("Point pour toi.", "Your point.") : T("Point pour l'adversaire.", "Point for the opponent.")}${lie ? `<br><small>${T("Il bluffait !", "He was bluffing!")}</small>` : ""}`; }
        await wait(`${esc(T(MOVES47[a]))} vs ${esc(T(MOVES47[b]))}`, `<div class="say">${txt}</div><div class="row center"><span class="tag">${me} – ${cpu}</span></div>`);
      }
      if (me < 3) break;
      beaten++; toast(T(`🏆 ${T(foe[0], foe[1])} est vaincu·e !`, `🏆 ${T(foe[0], foe[1])} is defeated!`));
    }
    end(beaten >= foes.length ? T("Champion du monde de Raclette !", "Raclette world champion!") : T(`${beaten} adversaire(s) battu(s)`, `${beaten} opponent(s) beaten`), `<p>${T(`Règles découvertes : ${known.size}. Elles seront fausses à la prochaine partie.`, `Rules discovered: ${known.size}. They'll be wrong next game.`)}</p>`, beaten >= 3 ? "🏆" : "🧀", { score: beaten });
  } });

/* 6. Éleveur de Nuages */
G({ n: 6, icon: "☁️", unit: ["nuages", "clouds"], stars: [2, 4, 6],
  name: ["Éleveur de Nuages", "Cloud Breeder"],
  pitch: ["Ton nuage pleut quand il est triste. Il n'aime que les compliments sur un seul sujet.", "Your cloud rains when sad. It only understands compliments on one topic."],
  how: ["90 secondes pour rendre heureux un maximum de nuages. Chaque nuage a une obsession (chaussettes, fromage, licornes…) : seuls les compliments qui en parlent comptent. Écris-les ou pioche dans la liste, attention aux pièges.", "90 seconds to make as many clouds happy as possible. Each cloud has an obsession (socks, cheese, unicorns…): only compliments about it count. Type them or pick from the list, watch out for traps."],
  async start(g) {
    await intro(g);
    const OBS = [
      { k: ["chaussettes", "socks"], re: /chaussette|sock/i, good: [["Tes chaussettes sont sublimes", "Your socks are sublime"], ["Quelle belle chaussette tu ferais", "What a lovely sock you'd make"], ["J'adore tes chaussettes à pois", "I love your polka-dot socks"]], bad: [["Les chaussettes, c'est nul", "Socks are rubbish"]] },
      { k: ["fromage", "cheese"], re: /fromage|cheese|camembert|raclette/i, good: [["Tu sens bon le fromage", "You smell lovely, like cheese"], ["Tu es aussi doux qu'un camembert", "You're as soft as a camembert"], ["Ton fromage préféré a raison", "Your favourite cheese is right"]], bad: [["Je suis allergique au fromage", "I'm allergic to cheese"]] },
      { k: ["licornes", "unicorns"], re: /licorne|unicorn/i, good: [["Tu es la licorne des nuages", "You're the unicorn of clouds"], ["Une licorne t'envie", "A unicorn envies you"], ["Tu brilles comme une licorne", "You shine like a unicorn"]], bad: [["Les licornes n'existent pas", "Unicorns don't exist"]] },
      { k: ["moustaches", "moustaches"], re: /moustache/i, good: [["Ta moustache de brume est parfaite", "Your mist moustache is perfect"], ["Quelle moustache distinguée", "What a distinguished moustache"], ["Je jalouse ta moustache", "I envy your moustache"]], bad: [["Rase cette moustache", "Shave that moustache"]] },
      { k: ["pingouins", "penguins"], re: /pingouin|penguin|manchot/i, good: [["Tu as la classe d'un pingouin", "You're as classy as a penguin"], ["Un pingouin t'a dédié un poème", "A penguin wrote you a poem"], ["Tu glisses comme un pingouin", "You glide like a penguin"]], bad: [["Les pingouins sentent le poisson", "Penguins smell of fish"]] },
      { k: ["chapeaux", "hats"], re: /chapeau|hat|béret|beret/i, good: [["Ce chapeau te va à ravir", "That hat suits you perfectly"], ["Tu mérites un béret", "You deserve a beret"], ["Chapeau bas, l'artiste", "Hats off, maestro"]], bad: [["Enlève ce chapeau ridicule", "Take off that silly hat"]] },
      { k: ["lundis", "Mondays"], re: /lundi|monday/i, good: [["Tu rends les lundis supportables", "You make Mondays bearable"], ["Tu es mon lundi préféré", "You're my favourite Monday"], ["Grâce à toi, j'aime le lundi", "Thanks to you, I like Mondays"]], bad: [["Je déteste les lundis", "I hate Mondays"]] }
    ];
    const NEUTRAL = [["Tu es très moelleux", "You're very fluffy"], ["Tu as un joli gris", "You have a nice grey"], ["Bravo pour ta pluie", "Well done on your rain"], ["Tu es le plus beau des cumulus", "You're the finest cumulus"], ["Belle forme aujourd'hui", "Nice shape today"]];
    const decay = L(2, 2.5, 3, 3.5, 4), gain = L(18, 16, 15, 14, 13), traps = S.level >= 3;
    let mood = 50, raised = 0, ob = pick(OBS), over = false;
    screen(`<div class="card stack center">
      <div class="row" style="justify-content:space-between;width:100%"><span class="tag">☁️ ${T("Nuages comblés", "Happy clouds")} <b id="rs">0</b></span><div class="timer" id="tm">90</div></div>
      <div class="banner" id="obs"></div>
      <div id="cl" style="font-size:7rem;line-height:1;transition:transform .3s">☁️</div><div id="rain" style="height:30px;font-size:1.4rem"></div>
      <div style="width:100%"><div class="meter"><i id="m" style="width:50%"></i></div></div>
      <div class="say" id="say">${T("Le nuage te regarde. Il attend quelque chose.", "The cloud looks at you. It's waiting for something.")}</div>
      <div class="row" style="width:100%;flex-wrap:nowrap"><input id="c" placeholder="${T("Un compliment…", "A compliment…")}" maxlength="80" autocomplete="off">${btn("send", "💬", "mint")}</div>
      <div class="opts" id="sug"></div></div>`);
    const showObs = () => $("#obs").textContent = (S.level <= 2 ? "💭 " + T("Ce nuage est obsédé par : ", "This cloud is obsessed with: ") + T(ob.k).toUpperCase() : "💭 " + T("Ce nuage a une obsession secrète… Indice : ", "This cloud has a secret obsession… Hint: ") + T(ob.k).slice(0, 2).toUpperCase() + "…");
    const sugg = () => {
      const pool = [pick(ob.good), ...sample(NEUTRAL, 2)]; if (traps) pool.push(pick(ob.bad)); if (S.level >= 3) pool.push(pick(pick(OBS.filter(o => o !== ob)).good));
      $("#sug").innerHTML = shuffle(pool).slice(0, 4).map(s => `<button class="opt">${esc(T(s))}</button>`).join(""); onAll("#sug .opt", el => give(el.textContent));
    };
    const draw = () => { $("#m").style.width = mood + "%"; $("#cl").textContent = mood > 80 ? "🌈" : mood > 50 ? "⛅" : mood > 25 ? "☁️" : "🌧️"; $("#rain").textContent = mood < 30 ? "💧 💧 💧 💧" : ""; $("#m").parentNode.classList.toggle("hot", mood < 30); $("#rs").textContent = raised; };
    const give = txt => {
      if (over) return;
      const isBad = ob.bad.some(b => T(b) === txt) || /nul|déteste|hate|rubbish|n'existent|don't exist|allergi|rase|shave|enlève|take off|sentent|smell of/i.test(txt);
      const ok = ob.re.test(txt) && !isBad;
      mood = clamp(mood + (ok ? gain : isBad ? -20 : -6), 0, 100);
      $("#say").textContent = ok ? R([["Le nuage rougit. Enfin, il rosit.", "The cloud blushes. Well, goes pink."], ["Il fait un petit arc-en-ciel de joie.", "It makes a tiny happy rainbow."], ["« Personne ne m'avait jamais dit ça. »", "\"Nobody ever told me that.\""]]) : isBad ? T("⚡ ORAGE. Tu as insulté son obsession.", "⚡ STORM. You insulted its obsession.") : R([["Le nuage ne comprend pas. Il bruine.", "The cloud doesn't get it. It drizzles."], ["« Et mon obsession, alors ? »", "\"And what about my obsession?\""], ["Il fait la tête. Une tête de nuage.", "It sulks. A cloudy sulk."]]);
      ok ? boing() : beep(200, .2, "sine"); $("#c").value = "";
      if (mood >= 100) { raised++; yay(); toast(T("🌈 Nuage comblé ! Au suivant.", "🌈 Cloud fulfilled! Next one."), 1600); ob = pick(OBS.filter(o => o !== ob)); mood = 50; showObs(); }
      sugg(); draw();
    };
    const finish = (lost) => { if (over) return; over = true; end(lost ? T("Déluge !", "Flood!") : T("Fin de la saison", "End of season"), lost ? T(`Ton nuage a pleuré toute la maison. ${raised} nuage(s) comblé(s) quand même.`, `Your cloud cried all over the house. ${raised} cloud(s) fulfilled anyway.`) : T(`${raised} nuage(s) transformé(s) en arc-en-ciel.`, `${raised} cloud(s) turned into rainbows.`), lost ? "🌊" : "🌈", { score: raised }); };
    on("send", () => give($("#c").value)); on("c", e => { if (e.key === "Enter") give($("#c").value); }, "keydown");
    showObs(); sugg(); draw();
    every(1000, () => { if (over) return; mood = clamp(mood - decay, 0, 100); draw(); if (mood <= 0) finish(true); });
    countdown(90, "tm", () => finish(false));
  } });

/* 7. Le Labyrinthe Vexé : enchaîne les labyrinthes */
G({ n: 7, icon: "🧱", unit: ["labyrinthes", "mazes"], stars: [2, 4, 6],
  name: ["Le Labyrinthe Vexé", "The Offended Maze"],
  pitch: ["Les murs bougent si tu restes immobile. La sortie boude si tu ne dis pas bonjour.", "Walls move if you stand still. The exit sulks unless you say hello."],
  how: ["90 secondes pour sortir d'un maximum de labyrinthes, de plus en plus grands. Flèches, glissement du doigt ou boutons. Près de la sortie 😤, dis « Bonjour » avant d'entrer, sinon elle part bouder ailleurs. Les 🍪 donnent du temps.", "90 seconds to escape as many mazes as possible, each bigger than the last. Arrows, swipes or buttons. Near the exit 😤, say \"Hello\" before entering or it goes off to sulk. 🍪 give extra time."],
  async start(g) {
    await intro(g);
    let N = L(9, 11, 11, 13, 13), M, px, py, ex, ey, greeted, idle = 0, done = 0, over = false, cookies = [];
    const idleMax = L(3, 2.5, 2, 1.5, 1.2), radius = L(4, 4, 3, 3, 2);
    const gen = () => { M = Array.from({ length: N }, () => Array(N).fill(1)); const st = [[1, 1]]; M[1][1] = 0; while (st.length) { const [x, y] = st[st.length - 1]; const nb = shuffle([[2, 0], [-2, 0], [0, 2], [0, -2]]).filter(([dx, dy]) => { const a = x + dx, b = y + dy; return a > 0 && b > 0 && a < N - 1 && b < N - 1 && M[b][a] === 1; }); if (!nb.length) { st.pop(); continue; } const [dx, dy] = nb[0]; M[y + dy / 2][x + dx / 2] = 0; M[y + dy][x + dx] = 0; st.push([x + dx, y + dy]); } px = 1; py = 1; ex = N - 2; ey = N - 2; greeted = false; const free = []; M.forEach((r, y) => r.forEach((c, x) => { if (!c && x + y > 4 && (x !== ex || y !== ey)) free.push([x, y]); })); cookies = sample(free, 2); };
    gen();
    screen(`<div class="card stack center">
      <div class="row" style="justify-content:space-between;width:100%"><span class="tag">🚪 <b id="dn">0</b></span><div class="timer" id="tm">90</div></div>
      <div class="say" id="say">${T("Le labyrinthe t'observe. Il est susceptible.", "The maze is watching you. It's touchy.")}</div>
      <div id="mz" class="arena" style="display:grid;width:min(100%,460px);aspect-ratio:1;touch-action:none"></div>
      <div class="row center">${["⬅️", "⬆️", "⬇️", "➡️"].map((k, i) => `<button class="btn" data-d="${i}">${k}</button>`).join("")}${btn("hi", "👋 " + T("Bonjour", "Hello"), "sky")}</div></div>`);
    const draw = () => { const mz = $("#mz"); mz.style.gridTemplateColumns = `repeat(${N},1fr)`; mz.innerHTML = M.map((r, y) => r.map((c, x) => `<div style="background:${c ? "#b85c3c" : "#fff8ec"};${c ? "box-shadow:inset 0 -4px 0 rgba(0,0,0,.22),inset 0 0 0 1px rgba(0,0,0,.08);" : ""}display:grid;place-items:center;font-size:clamp(.7rem,${34 / N}vw,1.4rem)">${x === px && y === py ? "🙂" : x === ex && y === ey ? (greeted ? "🚪" : "😤") : cookies.some(([a, b]) => a === x && b === y) ? "🍪" : ""}</div>`).join("")).join(""); $("#dn").textContent = done; };
    const cd = countdown(90, "tm", () => { if (over) return; over = true; end(T(`${done} labyrinthe(s) vaincu(s)`, `${done} maze(s) beaten`), T("Les murs te saluent. Enfin, ils boudent un peu moins.", "The walls salute you. Well, they sulk a bit less."), "🧱", { score: done }); });
    const move = (dx, dy) => {
      if (over) return;
      const nx = px + dx, ny = py + dy; idle = 0; if (M[ny] && M[ny][nx] === 0) { px = nx; py = ny; beep(500, .03); }
      const ck = cookies.findIndex(([a, b]) => a === px && b === py); if (ck >= 0) { cookies.splice(ck, 1); cd.add(5); boing(); toast(T("🍪 +5 secondes", "🍪 +5 seconds"), 1000); }
      if (px === ex && py === ey) {
        if (greeted) { done++; yay(); toast(T("🚪 Sortie ! Labyrinthe suivant, plus grand.", "🚪 Exit! Next maze, bigger."), 1500); N = Math.min(N + 2, 19); gen(); draw(); return; }
        $("#say").textContent = T("« On dit BONJOUR ! » La sortie s'en va bouder ailleurs.", "\"You say HELLO first!\" The exit goes off to sulk elsewhere.");
        fail(); const free = []; M.forEach((r, y) => r.forEach((c, x) => { if (!c && Math.abs(x - px) + Math.abs(y - py) > 6) free.push([x, y]); })); if (free.length) [ex, ey] = pick(free);
      }
      draw();
    };
    const D = [[-1, 0], [0, -1], [0, 1], [1, 0]];
    onAll("[data-d]", (el, i) => move(...D[i]));
    on("hi", () => { if (Math.abs(px - ex) + Math.abs(py - ey) <= radius) { greeted = true; $("#say").textContent = T("La sortie : « Ah, enfin quelqu'un de bien élevé. »", "The exit: \"Finally, someone with manners.\""); boing(); } else $("#say").textContent = T("Personne ne t'entend. Un mur ricane.", "Nobody hears you. A wall sniggers."); draw(); });
    const kd = e => { const k = { ArrowLeft: 0, ArrowUp: 1, ArrowDown: 2, ArrowRight: 3 }[e.key]; if (k != null) { e.preventDefault(); move(...D[k]); } else if (e.key === "b" || e.key === "h" || e.key === " ") { e.preventDefault(); $("#hi").click(); } };
    window.addEventListener("keydown", kd); onLeave(() => window.removeEventListener("keydown", kd));
    let sx, sy; const mz = $("#mz");
    mz.addEventListener("pointerdown", e => { sx = e.clientX; sy = e.clientY; });
    mz.addEventListener("pointerup", e => { const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return; Math.abs(dx) > Math.abs(dy) ? move(Math.sign(dx), 0) : move(0, Math.sign(dy)); });
    every(500, () => {
      if (over) return; idle += .5; if (idle < idleMax) return; idle = 0;
      for (let k = 0; k < 4; k++) { const x = clamp(px + rint(-3, 3), 1, N - 2), y = clamp(py + rint(-3, 3), 1, N - 2); if ((x !== px || y !== py) && (x !== ex || y !== ey)) M[y][x] ^= 1; }
      $("#say").textContent = R([["Tu as regardé les murs trop longtemps. Ils ont bougé.", "You stared at the walls too long. They moved."], ["Un mur s'est déplacé, gêné.", "A wall shuffled away, embarrassed."]]); draw();
    });
    draw();
  } });

/* 8. Ministre de la Gravité */
G({ n: 8, icon: "🐄", unit: ["% popularité", "% popularity"], stars: [50, 75, 95],
  name: ["Ministre de la Gravité", "Minister of Gravity"],
  pitch: ["Chaque matin, tu votes une loi physique absurde. Ensuite, tu gères.", "Each morning you pass an absurd law of physics. Then you deal with it."],
  how: ["5 jours. Choisis une loi, puis tape sur les objets en folie pour calmer la population. Ne touche pas aux 💣. Chaque loi a ses effets secondaires sur la popularité. À partir du niveau 3, les lois s'accumulent.", "5 days. Pick a law, then tap the misbehaving objects to calm the population. Don't touch the 💣. Each law has side effects on popularity. From level 3, laws stack up."],
  async start(g) {
    await intro(g);
    const LAWS = [
      { t: ["Les vaches flottent le mardi.", "Cows float on Tuesdays."], gx: 0, gy: -60, em: "🐄", bonus: 5, d: ["+5 : les fermiers adorent", "+5: farmers love it"] },
      { t: ["La gravité va désormais vers la gauche.", "Gravity now points left."], gx: -200, gy: 0, em: "🧍", bonus: -5, d: ["-5 : la droite proteste", "-5: the right protests"] },
      { t: ["Tout rebondit, surtout les pianos.", "Everything bounces, especially pianos."], gx: 0, gy: 400, em: "🎹", bounce: 1.05, bonus: 0, d: ["Neutre, mais bruyant", "Neutral, but noisy"] },
      { t: ["La gravité est facultative.", "Gravity is optional."], gx: 0, gy: 0, em: "🪑", jitter: 300, bonus: 8, d: ["+8 : très populaire, très dangereux", "+8: very popular, very dangerous"], hard: 1.3 },
      { t: ["Les objets tombent vers le haut le week-end.", "Objects fall upwards at weekends."], gx: 0, gy: -300, em: "🧳", bonus: 2, d: ["+2 : les aviateurs approuvent", "+2: pilots approve"] },
      { t: ["Les pigeons ont leur propre gravité.", "Pigeons have their own gravity."], gx: 0, gy: 200, em: "🐦", jitter: 500, bonus: 3, d: ["+3 : les pigeons votent", "+3: pigeons vote"], hard: 1.2 },
      { t: ["Les pizzas tournent sur elles-mêmes.", "Pizzas spin on themselves."], gx: 120, gy: 120, em: "🍕", jitter: 200, bonus: 6, d: ["+6 : la jeunesse adhère", "+6: the youth approve"] },
      { t: ["La vitesse est interdite après 18 h.", "Speed is banned after 6 pm."], gx: 0, gy: 80, em: "🚲", slow: .5, bonus: -8, d: ["-8, mais tout est plus lent", "-8, but everything is slower"] }
    ];
    const nObj = L(8, 10, 12, 14, 16), sec = L(9, 8, 8, 7, 7), bombs = L(0, 1, 2, 2, 3), stack = S.level >= 3;
    let pop = 50, active = [];
    for (let day = 1; day <= 5; day++) {
      const opts = sample(LAWS, 3);
      const i = await choose(T(`Jour ${day}/5 · Quelle loi votes-tu ?`, `Day ${day}/5 · Which law do you pass?`), opts.map(l => `${esc(T(l.t))}<br><small style="opacity:.75">${esc(T(l.d))}</small>`), `<div class="row"><span class="tag">📊 ${pop}%</span>${active.length ? `<span class="tag">📜 ${active.length} ${T("loi(s) en vigueur", "law(s) in force")}</span>` : ""}</div>`);
      const law = opts[i]; active = stack ? [...active.slice(-1), law] : [law];
      const r = await new Promise(res => {
        screen(`<div class="card stack"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><p class="big-t">${active.map(l => esc(T(l.t))).join("<br>")}</p><div class="timer" id="tm">${sec}</div></div>
          <div class="arena" style="height:340px;touch-action:none"><canvas id="cv"></canvas></div><p class="muted">${T("Tape sur les objets pour les calmer. Évite les 💣.", "Tap the objects to calm them. Avoid the 💣.")}</p></div>`);
        const cv = $("#cv"), ctx = cv.getContext("2d"); const W = cv.width = cv.clientWidth * 2, H = cv.height = 680;
        const hard = active.reduce((m, l) => m * (l.hard || 1), 1);
        const obs = Array.from({ length: nObj + bombs }, (_, k) => ({ x: Math.random() * W, y: Math.random() * H, vx: rint(-200, 200) * hard, vy: rint(-200, 200) * hard, em: k >= nObj ? "💣" : pick(active).em, bomb: k >= nObj, calm: false }));
        let n = 0, boom = 0;
        cv.addEventListener("pointerdown", e => { const b = cv.getBoundingClientRect(); const x = (e.clientX - b.left) * W / b.width, y = (e.clientY - b.top) * H / b.height; let hit = false; obs.forEach(o => { if (hit || o.calm || Math.hypot(o.x - x, o.y - y) >= 60) return; hit = true; o.calm = true; if (o.bomb) { boom++; fail(); } else { n++; boing(); } }); });
        loop(dt => {
          const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#9fdcff"); sky.addColorStop(.8, "#e6f6ff"); sky.addColorStop(.8, "#8fd16a"); sky.addColorStop(1, "#6fb84f"); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
          ctx.font = "90px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.globalAlpha = .9; ctx.fillText("☁️", W * .2, 90); ctx.fillText("☁️", W * .75, 140); ctx.fillText("🏛️", W * .5, H * .8 - 50); ctx.globalAlpha = 1; ctx.font = "64px serif";
          const slow = active.reduce((m, l) => m * (l.slow || 1), 1);
          obs.forEach(o => {
            if (o.calm) { o.vx *= .9; o.vy *= .9; } else active.forEach(l => { o.vx += l.gx * dt + (l.jitter ? (Math.random() - .5) * l.jitter * dt * 4 : 0); o.vy += l.gy * dt + (l.jitter ? (Math.random() - .5) * l.jitter * dt * 4 : 0); });
            o.x += o.vx * dt * slow; o.y += o.vy * dt * slow; const b = active[0].bounce || .7;
            if (o.x < 30) { o.x = 30; o.vx = Math.abs(o.vx) * b; } if (o.x > W - 30) { o.x = W - 30; o.vx = -Math.abs(o.vx) * b; }
            if (o.y < 30) { o.y = 30; o.vy = Math.abs(o.vy) * b; } if (o.y > H - 30) { o.y = H - 30; o.vy = -Math.abs(o.vy) * b; }
            ctx.globalAlpha = o.calm ? .35 : 1; ctx.fillText(o.calm ? (o.bomb ? "💥" : "😌") : o.em, o.x, o.y);
          }); ctx.globalAlpha = 1;
        });
        countdown(sec, "tm", () => res({ n, boom }));
      });
      cleanupTimers();
      const delta = Math.round(r.n / nObj * 30) - 12 + law.bonus - r.boom * 10; pop = clamp(pop + delta, 0, 100);
      await wait(T(`Fin du jour ${day}`, `End of day ${day}`), `<p class="big-t">${delta >= 0 ? "+" : ""}${delta}% → ${pop}%</p><p>${T(`${r.n}/${nObj} objets calmés`, `${r.n}/${nObj} objects calmed`)}${r.boom ? ` · 💥 ×${r.boom}` : ""}</p><div class="say">📰 ${R([["Le journal titre : « Le ministre a encore fait des siennes ».", "Headline: \"The minister has done it again\"."], ["Une vache a été vue au-dessus de la mairie.", "A cow was spotted above the town hall."], ["Les assureurs démissionnent en masse.", "Insurers resign en masse."], ["Un piano a rebondi jusqu'en Belgique.", "A piano bounced all the way to Belgium."], ["Sondage : 12 % des pigeons vous font confiance.", "Poll: 12% of pigeons trust you."]])}</div>`);
    }
    end(pop >= 50 ? T("Réélu !", "Re-elected!") : T("Démission forcée", "Forced resignation"), T(`Popularité finale ${pop} %. Les vaches votent pour toi.`, `Final popularity ${pop}%. The cows vote for you.`), pop >= 50 ? "🏛️" : "🐄", { score: pop });
  } });

/* 9. Speed Dating de Légumes */
G({ n: 9, icon: "🥒", unit: ["❤️", "❤️"], stars: [8, 15, 22],
  name: ["Speed Dating de Légumes", "Vegetable Speed Dating"],
  pitch: ["Case une courgette timide. Le public change d'avis toutes les 3 secondes.", "Match up a shy zucchini. The crowd changes its mind every 3 seconds."],
  how: ["Choisis ce que dit la courgette. Le panneau du public indique ce qu'il veut entendre, et il change sans arrêt. Les bonnes répliques à la suite font grimper le multiplicateur. Plus le niveau monte, plus le public est capricieux.", "Choose the zucchini's lines. The crowd sign shows what it wants to hear, and it keeps changing. Right answers in a row raise the multiplier. Higher levels make the crowd even fickler."],
  async start(g) {
    await intro(g);
    const MOODS = [["humour", "humour"], ["mystère", "mystery"], ["romantisme", "romance"], ["légumes verts", "green stuff"], ["sincérité", "sincerity"]];
    const LINES = [
      [0, ["Tu sais pourquoi je suis verte ? J'ai mangé un feu rouge.", "Know why I'm green? I ate a red light."]], [0, ["Je suis une courgette, mais je ne cours jamais.", "I'm a zucchini but I never zoom."]], [0, ["Toc toc. Qui est là ? Personne, je suis timide.", "Knock knock. Who's there? Nobody, I'm shy."]], [0, ["J'ai fait un stage chez les cornichons. Ambiance acide.", "I interned with the pickles. Sour vibes."]],
      [1, ["Je ne peux pas te dire d'où je viens. Disons… le potager.", "I can't tell you where I'm from. Let's say… the garden."]], [1, ["J'ai un passé de ratatouille.", "I have a ratatouille past."]], [1, ["Certains m'appellent zucchini. Pas toi.", "Some call me courgette. Not you."]], [1, ["La nuit, je deviens soupe.", "At night, I become soup."]],
      [2, ["Tes reflets violets me font fondre comme du beurre.", "Your purple shine melts me like butter."]], [2, ["On pourrait mijoter ensemble.", "We could simmer together."]], [2, ["Avec toi, je me sens farcie de bonheur.", "With you, I feel stuffed with joy."]], [2, ["Partons en week-end dans un wok.", "Let's go on a wok weekend."]],
      [3, ["Mon cousin est un brocoli. Je le dis, c'est tout.", "My cousin is a broccoli. Just saying."]], [3, ["J'ai de la chlorophylle à revendre.", "I've got chlorophyll to spare."]], [3, ["Le persil est mon meilleur ami.", "Parsley is my best friend."]], [3, ["Je fais 95 % d'eau et 5 % de vert.", "I'm 95% water and 5% green."]],
      [4, ["J'ai peur des éplucheurs.", "I'm scared of peelers."]], [4, ["Je suis timide, mais je t'aime bien.", "I'm shy, but I like you."]], [4, ["Je n'ai jamais été cuisinée avant.", "I've never been cooked before."]], [4, ["Ma mère était une fleur. Je l'ai déçue.", "My mother was a flower. I let her down."]]
    ];
    const lines = L(8, 9, 10, 10, 12), tick = L(4000, 3000, 2500, 2000, 1500), nOpt = L(3, 3, 4, 4, 4);
    let want = rint(0, 4), love = 0, combo = 0;
    const show = () => { const b = $("#want"); if (b) b.textContent = T("Le public veut : ", "The crowd wants: ") + T(MOODS[want]).toUpperCase(); };
    every(tick, () => { want = rint(0, 4); show(); beep(700, .03); });
    for (let k = 1; k <= lines; k++) {
      const correct = pick(LINES.filter(l => l[0] === want));
      const opts = shuffle([correct, ...sample(LINES.filter(l => l !== correct), nOpt - 1)]);
      const i = await choose(T(`Réplique ${k}/${lines}`, `Line ${k}/${lines}`), opts.map(o => `🥒 ${esc(T(o[1]))}`),
        `<div class="banner" id="want"></div><div class="row"><span style="font-size:2.6rem">🥒💬🍆</span><span class="tag">❤️ ${love}</span><span class="tag">×${1 + combo}</span></div>`);
      const ok = opts[i][0] === want;
      if (ok) { love += 1 + combo; combo = Math.min(combo + 1, 4); yay(); toast(T(`👏 Le public applaudit ! +${combo}`, `👏 The crowd cheers! +${combo}`), 1200); }
      else { love = Math.max(0, love - 1); combo = 0; fail(); toast(T("🍅 Le public jette des tomates", "🍅 The crowd throws tomatoes"), 1200); }
      after(10, show);
    }
    const win = love >= 8;
    end(win ? T("C'est un match !", "It's a match!") : T("L'aubergine est partie", "The eggplant left"), win ? T(`Le mariage aura lieu dans une poêle.`, `The wedding will take place in a frying pan.`) : T(`La courgette retourne au frigo, digne.`, `The zucchini returns to the fridge, dignified.`), win ? "💍" : "🥒", { score: love });
  } });

/* 10. Le Jeu Qui Veut Dormir : chrono */
G({ n: 10, icon: "😴", unit: ["s", "s"], low: true, stars: () => { const n = L(4, 5, 6, 7, 8); return [n * 10, n * 7, n * 5]; },
  name: ["Le Jeu Qui Veut Dormir", "The Game That Wants to Sleep"],
  pitch: ["Ton but est de jouer. Le jeu, lui, veut dormir.", "Your goal is to play. The game wants to sleep."],
  how: ["Réveille le jeu le plus vite possible. Il enchaîne les obstacles (oreiller, lumière éteinte, bouton qui fuit, moutons à compter…) dans un ordre différent à chaque fois. Ton temps est ton score : moins, c'est mieux.", "Wake the game up as fast as possible. It throws obstacles at you (pillow, lights off, runaway button, sheep to count…) in a different order every time. Your time is your score: lower is better."],
  async start(g) {
    await intro(g, "", T("Réveiller le jeu", "Wake the game"));
    const t0 = performance.now(); let step = 0;
    const box = (inner, style = "") => screen(`<div class="card stack center" style="min-height:360px;position:relative;${style}"><div class="row" style="justify-content:space-between;width:100%"><span class="tag">⏱️ <b id="clk">0</b> s</span><span class="tag">${step + 1}/${plan.length}</span></div>${inner}</div>`);
    every(200, () => { const c = $("#clk"); if (c) c.textContent = ((performance.now() - t0) / 1000).toFixed(1); });
    const OBST = {
      pillow: () => { let n = 0; const need = rint(6, 10); box(`<p class="muted">${T("Soulève l'oreiller (tape plusieurs fois).", "Lift the pillow (tap several times).")}</p><button class="btn alt" id="pil" style="font-size:6rem;padding:10px 30px">🛏️</button>`); on("pil", e => { n++; e.currentTarget.style.transform = `translateY(${-n * 10}px) rotate(${n * 5}deg)`; beep(200 + n * 50, .05); if (n >= need) next(T("Le jeu : « Hé ! » Il éteint la lumière.", "The game: \"Hey!\" It switches off the light.")); }); },
      dark: () => { const x = rint(5, 80), y = rint(20, 75); box(`<p style="color:#555">${T("Il fait noir. Trouve l'interrupteur.", "It's dark. Find the switch.")}</p><button id="sw" aria-label="${T("Interrupteur", "Switch")}" style="position:absolute;left:${x}%;top:${y}%;background:#111;border:0;font-size:1.8rem;opacity:${L(.35, .28, .22, .18, .14)};cursor:pointer">💡</button>`, "background:#111"); on("sw", () => next(T("Le jeu remonte la couverture.", "The game pulls up the blanket."))); },
      words: () => { let n = 0; const W = [["Debout !", "Wake up!"], ["Il y a des croissants", "There are croissants"], ["C'est lundi", "It's Monday"], ["Ta mère a appelé", "Your mum called"], ["Le Wi-Fi est revenu", "The Wi-Fi is back"], ["Il neige !", "It's snowing!"]]; box(`<div class="huge" id="zz">😪 💤</div><p>${T("Dis-lui des trucs pour le réveiller (4 fois).", "Say things to wake it up (4 times).")}</p><div class="opts">${sample(W, 4).map(o => `<button class="opt">${esc(T(o))}</button>`).join("")}</div>`); onAll(".opt", el => { if (el.classList.contains("bad")) return; n++; el.classList.add("bad"); $("#zz").textContent = ["😪 💤", "😴 💤💤", "🙄", "😠", "😑"][Math.min(n, 4)]; beep(150 + n * 80, .1); if (n >= 4) next(T("« Bon d'accord. Mais juste une partie. »", "\"Fine. But just one game.\"")); }); },
      lullaby: () => { const len = L(3, 3, 4, 4, 5); const seq = Array.from({ length: len }, () => rint(1, 4)); let want = len - 1; box(`<p class="big-t">${T("Berceuse à l'envers", "Lullaby backwards")}</p><p>${T("Joue ces notes dans l'ordre INVERSE :", "Play these notes in REVERSE order:")} <b>${seq.join(" · ")}</b></p><div class="row center">${[1, 2, 3, 4].map(n => `<button class="btn" data-n="${n}">🎵 ${n}</button>`).join("")}</div>`); onAll("[data-n]", el => { beep(300 + el.dataset.n * 100, .2, "sine"); if (+el.dataset.n === seq[want]) { want--; if (want < 0) next(T("Le jeu bâille de travers.", "The game yawns sideways.")); } else { want = len - 1; toast(T("Raté. On recommence.", "Missed. Start again.")); } }); },
      flee: () => { let n = 0; box(`<p>${T("Attrape le bouton START (3 fois). Il fuit.", "Catch the START button (3 times). It runs away.")}</p><button class="btn big" id="st" style="position:absolute;left:40%;top:55%;transition:left .25s,top .25s">START</button>`); const b = $("#st"); const jump = () => { b.style.left = rint(5, 70) + "%"; b.style.top = rint(25, 80) + "%"; }; b.addEventListener("pointerenter", () => { if (Math.random() < L(.3, .45, .55, .65, .75)) jump(); }); on("st", () => { n++; beep(600, .05); jump(); if (n >= 3) next(T("Le bouton s'avoue vaincu.", "The button gives up.")); }); },
      sheep: () => { const n = rint(L(4, 5, 6, 7, 8), L(6, 8, 9, 11, 13)); box(`<p>${T("Compte les moutons. Vite, ils disparaissent.", "Count the sheep. Quick, they vanish.")}</p><div id="sh" style="font-size:2rem;min-height:100px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center">${Array.from({ length: n }, () => `<span style="transform:rotate(${rint(-20, 20)}deg)">🐑</span>`).join("")}</div><div class="row center" id="ans" style="display:none">${shuffle([n, n - 1, n + 1, n + 2]).map(v => `<button class="btn" data-v="${v}">${v}</button>`).join("")}</div>`); after(L(2500, 2000, 1600, 1300, 1000), () => { const s = $("#sh"); if (s) s.innerHTML = "💤"; const a = $("#ans"); if (a) a.style.display = ""; }); onAll("[data-v]", el => { if (+el.dataset.v === n) next(T("Le jeu est vexé que tu saches compter.", "The game is upset you can count.")); else { fail(); toast(T("Faux. Le jeu se rendort un peu. +3 s", "Wrong. The game dozes off. +3 s")); OBST.sheep(); } }); },
      snooze: () => { let n = 0; box(`<p class="big-t">⏰ ${T("Le réveil sonne !", "The alarm rings!")}</p><p>${T("Appuie sur « Debout » 3 fois. Pas sur « Snooze ».", "Press \"Get up\" 3 times. Not \"Snooze\".")}</p><div class="row center" id="sz"></div>`); const draw = () => { const two = shuffle([`<button class="btn mint" data-up="1">${T("Debout", "Get up")}</button>`, `<button class="btn pink" data-up="0">💤 Snooze</button>`]); $("#sz").innerHTML = two.join(""); onAll("[data-up]", el => { if (el.dataset.up === "1") { n++; beep(700, .05); if (n >= 3) return next(T("Le réveil abandonne.", "The alarm gives up.")); } else { n = 0; fail(); toast(T("Snooze. Tout est à refaire.", "Snooze. Start over.")); } draw(); }); }; draw(); },
      coffee: () => { const items = shuffle(["☕", "🧉", "🍵", "🥛", "🧃", "🫖"]).slice(0, L(3, 4, 4, 5, 6)); if (!items.includes("☕")) items[0] = "☕"; box(`<p>${T("Donne-lui SON café (le ☕). Les tasses bougent.", "Give it ITS coffee (the ☕). The cups move.")}</p><div class="row center" id="cups" style="font-size:3rem;gap:14px"></div>`); const draw = () => { $("#cups").innerHTML = shuffle(items).map(e => `<button class="btn alt" data-e="${e}" style="font-size:2.4rem;padding:6px 12px">${e}</button>`).join(""); onAll("[data-e]", el => { if (el.dataset.e === "☕") next(T("Glou glou. Le jeu ouvre un œil.", "Gulp. The game opens one eye.")); else { fail(); toast(T("Pas ce breuvage-là.", "Not that drink.")); } }); }; draw(); every(L(1500, 1200, 1000, 800, 650), () => { if ($("#cups")) draw(); }); }
    };
    const n = L(4, 5, 6, 7, 8);
    const plan = shuffle(Object.keys(OBST)).slice(0, n);
    let lock = false;
    const next = msg => { if (lock) return; lock = true; step++; if (msg) toast(msg, 1800); after(250, () => { lock = false; if (step >= plan.length) { const s = Math.round((performance.now() - t0) / 1000); end(T(`Réveillé en ${s} s !`, `Woken in ${s} s!`), T("Bravo. C'était le jeu. Il retourne se coucher. Bonne nuit.", "Well done. That was the game. It's going back to bed. Good night."), "🌙", { score: s }); } else OBST[plan[step]](); }); };
    OBST[plan[0]]();
  } });

/* 11. Guerre Froide des Grille-pain : enchaîne les traités */
G({ n: 11, icon: "🍞", unit: ["traités", "treaties"], stars: [1, 3, 5],
  name: ["Guerre Froide des Grille-pain", "The Toaster Cold War"],
  pitch: ["Les grille-pains s'envoient des tartines diplomatiques. La confiture déclenche des incidents.", "Toasters trade diplomatic toast. Jam causes international incidents."],
  how: ["Tu es l'ambassadeur de Toastonia. Pour chaque pays voisin, fais monter la confiance à 100 avant que la tension n'atteigne 100. Chaque pays a des goûts secrets : observe ses réactions. Signe un maximum de traités.", "You are Toastonia's ambassador. For each neighbouring country, get trust to 100 before tension hits 100. Each country has secret tastes: watch its reactions. Sign as many treaties as you can."],
  async start(g) {
    await intro(g);
    const TOASTS = [["Tartine nature", "Plain toast"], ["Tartine beurrée", "Buttered toast"], ["Confiture d'abricot", "Apricot jam"], ["Confiture de fraise", "Strawberry jam"], ["Miel", "Honey"], ["Pâte à tartiner", "Chocolate spread"], ["Tartine brûlée", "Burnt toast"], ["Biscotte", "Rusk"]];
    const NATIONS = [["Grillor", "Grillor", "🔥"], ["Gaufrex", "Waffleland", "🧇"], ["La Bouilloire Unie", "The United Kettle", "🫖"], ["Micro-Ondia", "Microwavia", "📡"], ["Crêpistan", "Crepistan", "🥞"], ["Mixeur-sur-Mer", "Blender-on-Sea", "🌀"], ["Cafetièrie", "Coffeepotia", "☕"]];
    const tensionTurn = L(2, 4, 5, 6, 8);
    let signed = 0, turns = 0;
    for (const nat of shuffle(NATIONS)) {
      const taste = shuffle([30, 18, 10, 5, -5, -12, -20, -25]); // effet secret de chaque tartine sur la confiance
      let trust = 20, tension = 25 + signed * 5, turn = 0;
      const seen = {};
      await wait(T(`Négociation avec ${T(nat[0], nat[1])}`, `Negotiating with ${T(nat[0], nat[1])}`), `<div class="huge">${nat[2]}</div><p>${T(`Traités déjà signés : ${signed}`, `Treaties already signed: ${signed}`)}</p>`, T("Ouvrir les négociations", "Open negotiations"));
      while (trust < 100 && tension < 100) {
        turn++; turns++;
        const i = await choose(T(`${T(nat[0], nat[1])} · Tour ${turn}`, `${T(nat[0], nat[1])} · Turn ${turn}`), TOASTS.map((x, k) => `${esc(T(x))}${seen[k] != null ? ` <small>(${seen[k] > 0 ? "👍" : "👎"})</small>` : ""}`),
          `<div class="row" style="font-size:2.6rem;justify-content:space-between">🍞<span style="font-size:1.4rem">➡️</span>${nat[2]}</div>
           <span class="label">${T("Confiance", "Trust")} ${trust}</span><div class="meter"><i style="width:${trust}%"></i></div>
           <span class="label">${T("Tension", "Tension")} ${tension}</span><div class="meter hot"><i style="width:${tension}%"></i></div>`);
        const eff = taste[i] + rint(-4, 4); seen[i] = eff;
        trust = clamp(trust + eff, 0, 100); tension = clamp(tension + (eff < 0 ? -eff : -Math.round(eff / 3)) + tensionTurn, 0, 100);
        (eff > 0 ? boing : fail)();
        toast(eff >= 20 ? T(`${nat[2]} est ému aux larmes.`, `${nat[2]} is moved to tears.`) : eff > 0 ? T(`${nat[2]} accepte poliment.`, `${nat[2]} accepts politely.`) : eff > -15 ? T(`${nat[2]} fronce les sourcils.`, `${nat[2]} frowns.`) : T(`INCIDENT DIPLOMATIQUE avec ${nat[2]} !`, `DIPLOMATIC INCIDENT with ${nat[2]}!`), 1800);
      }
      if (trust < 100) break;
      signed++; yay();
    }
    end(signed ? T(`${signed} traité(s) du Petit-Déjeuner signé(s) !`, `${signed} Breakfast Treaty(ies) signed!`) : T("Guerre de la Mie !", "The Crumb War!"), signed ? T(`En ${turns} tours de négociation. La cuisine est en paix, pour l'instant.`, `In ${turns} rounds of talks. The kitchen is at peace, for now.`) : T("Les miettes volent. La cuisine ne s'en remettra jamais.", "Crumbs everywhere. The kitchen will never recover."), signed ? "🕊️" : "💥", { score: signed });
  } });

/* 12. Commentateur Sportif de ta Vie */
G({ n: 12, icon: "📣", unit: ["k spectateurs", "k viewers"], stars: [25, 50, 80],
  name: ["Commentateur Sportif de ta Vie", "Live Sports Commentary of Your Life"],
  pitch: ["Un commentateur surexcité décrit tout ce que tu fais.", "An over-excited commentator narrates everything you do."],
  how: ["45 secondes de match. Le commentateur annonce des actions (« IL VA TOUCHER LA PLANTE ?! ») : réalise-les avant la fin du compte à rebours pour faire exploser l'audience. Les enchaînements multiplient les spectateurs. Active la voix pour qu'il hurle vraiment.", "A 45-second match. The commentator calls out actions (\"WILL HE TOUCH THE PLANT?!\"): do them before the countdown ends to blow up the ratings. Chains multiply viewers. Turn on the voice for real shouting."],
  async start(g) {
    await intro(g);
    let voice = false, aud = 0, combo = 0, last = 0, goal = null, over = false;
    const OBJ = [["🍪", "LE COOKIE", "THE COOKIE"], ["📋", "LE MENU", "THE MENU"], ["🗑️", "LA POUBELLE", "THE BIN"], ["🔘", "LE BOUTON", "THE BUTTON"], ["🪴", "LA PLANTE", "THE PLANT"], ["⚽", "LE BALLON", "THE BALL"], ["🦆", "LE CANARD", "THE DUCK"]];
    const tGoal = L(5, 4, 3.5, 3, 2.5), moveSp = L(0, 0, 1, 2, 3), nObj = L(4, 5, 5, 6, 7);
    const objs = sample(OBJ, nObj).map(o => ({ o, x: rint(5, 85), y: rint(10, 75), vx: (Math.random() - .5) * moveSp, vy: (Math.random() - .5) * moveSp }));
    screen(`<div class="card stack">
      <div class="row" style="justify-content:space-between"><div class="row"><div class="timer" id="tm">45</div><span class="tag">👥 <b id="au">0</b>k</span><span class="tag" id="cb">×1</span></div>${btn("v", "🔈 " + T("Voix", "Voice"), "small alt")}</div>
      <div class="banner" id="goal">…</div>
      <div class="arena" id="ar" style="height:300px;touch-action:none">${objs.map((x, i) => `<span data-o="${i}" style="position:absolute;left:${x.x}%;top:${x.y}%;font-size:2.6rem;cursor:pointer;user-select:none">${x.o[0]}</span>`).join("")}</div>
      <div class="say big-t" id="say" style="font-size:1.2rem">${T("BIENVENUE POUR CE MATCH HISTORIQUE !", "WELCOME TO THIS HISTORIC MATCH!")}</div></div>`);
    const yell = (txt, force) => { const now = performance.now(); if (!force && now - last < 1200) return; last = now; $("#say").textContent = txt; if (voice) speak(txt); beep(rint(500, 900), .05); };
    const addAud = k => { aud += k; $("#au").textContent = aud; };
    on("v", () => { voice = !voice; $("#v").textContent = (voice ? "🔊 " : "🔈 ") + T("Voix", "Voice"); });
    const GOALS = [
      () => { const i = rint(0, objs.length - 1); return { t: T(`VA-T-IL TOUCHER ${objs[i].o[1]} ?!`, `WILL HE TOUCH ${objs[i].o[2]}?!`), ok: e => e.type === "tap" && e.i === i }; },
      () => ({ t: T("UN SPRINT ! IL NOUS FAUT UN SPRINT !", "A SPRINT! WE NEED A SPRINT!"), ok: e => e.type === "fast" }),
      () => ({ t: T("SILENCE… IL NE BOUGE PLUS… (ne touche à rien)", "SILENCE… HE'S FROZEN… (touch nothing)"), still: true, ok: e => e.type === "still" }),
      () => ({ t: T("UN CLIC DANS LE VIDE ! OSERA-T-IL ?", "A CLICK INTO THE VOID! WILL HE DARE?"), ok: e => e.type === "void" }),
      () => { const a = rint(0, objs.length - 1); let b = rint(0, objs.length - 1); if (b === a) b = (a + 1) % objs.length; let st = 0; return { t: T(`DOUBLÉ : ${objs[a].o[1]} PUIS ${objs[b].o[1]} !`, `DOUBLE: ${objs[a].o[2]} THEN ${objs[b].o[2]}!`), ok: e => { if (e.type !== "tap") return false; if (st === 0 && e.i === a) { st = 1; beep(800, .05); return false; } return st === 1 && e.i === b; } }; }
    ];
    let gLeft = 0, still = 0;
    const newGoal = () => { goal = pick(GOALS)(); gLeft = tGoal; still = 0; $("#goal").textContent = "🎙️ " + goal.t; yell(goal.t, true); };
    const hit = e => {
      if (over || !goal) return;
      if (goal.ok(e)) { combo = Math.min(combo + 1, 5); const k = rint(3, 6) * combo; addAud(k); yay(); yell(R([["INCROYABLE ! LE STADE EST EN FEU !", "INCREDIBLE! THE STADIUM IS ON FIRE!"], ["QUEL GESTE ! QUELLE CLASSE !", "WHAT A MOVE! WHAT CLASS!"], ["ON N'AVAIT JAMAIS VU ÇA !", "WE'VE NEVER SEEN ANYTHING LIKE IT!"]]) + ` +${k}k`, true); $("#cb").textContent = "×" + (combo + 1); goal = null; after(500, newGoal); }
    };
    const ar = $("#ar"); let px = 0, py = 0;
    ar.addEventListener("pointermove", e => { const sp = Math.hypot(e.clientX - px, e.clientY - py); px = e.clientX; py = e.clientY; still = 0; if (sp > 60) hit({ type: "fast" }); });
    ar.addEventListener("pointerdown", e => { still = 0; const o = e.target.closest("[data-o]"); if (o) { hit({ type: "tap", i: +o.dataset.o }); if (goal && goal.still) { combo = 0; $("#cb").textContent = "×1"; } } else hit({ type: "void" }); });
    every(100, () => {
      if (over) return;
      objs.forEach((x, i) => { if (!moveSp) return; x.x += x.vx; x.y += x.vy; if (x.x < 2 || x.x > 88) x.vx *= -1; if (x.y < 4 || x.y > 80) x.vy *= -1; const el = document.querySelector(`[data-o="${i}"]`); if (el) { el.style.left = x.x + "%"; el.style.top = x.y + "%"; } });
      if (!goal) return; gLeft -= .1; still += .1;
      if (goal.still && still >= 2) hit({ type: "still" });
      if (gLeft <= 0) { combo = 0; $("#cb").textContent = "×1"; fail(); yell(R([["OH NON ! IL A RATÉ ! LES SPECTATEURS ZAPPENT !", "OH NO! HE MISSED! VIEWERS ARE SWITCHING CHANNELS!"], ["DÉCEPTION DANS LES TRIBUNES…", "DISAPPOINTMENT IN THE STANDS…"]]), true); goal = null; after(500, newGoal); }
    });
    after(800, newGoal);
    countdown(45, "tm", () => { over = true; end(T("FIN DU MATCH !", "FULL TIME!"), T(`${aud} 000 spectateurs. Ta vie est un sport.`, `${aud},000 viewers. Your life is a sport.`), "🏟️", { score: aud }); });
  } });

/* 13. Pigeon Agent Immobilier */
G({ n: 13, icon: "🐦", unit: ["baux", "leases"], stars: [3, 4, 6],
  name: ["Pigeon Agent Immobilier", "Pigeon Estate Agent"],
  pitch: ["Fais visiter des appartements en roucoulant et en volant des frites.", "Show flats to humans using only coos and stolen fries."],
  how: ["6 clients. Chacun décrit ses critères : roucoule 1, 2, 3… fois pour désigner l'appart qui coche le plus de cases. Un pigeon affamé roucoule mal (le client comprend de travers) : voler une frite te nourrit mais agace le client. Signe un maximum de baux.", "6 clients. Each lists their wishes: coo 1, 2, 3… times to point at the flat that ticks the most boxes. A hungry pigeon coos badly (the client misunderstands): stealing a fry feeds you but annoys the client. Sign as many leases as you can."],
  async start(g) {
    await intro(g);
    const FEAT = [
      { k: "balc", f: ["🌿 balcon plein de miettes", "🌿 balcony full of crumbs"], w: ["un extérieur", "outdoor space"] },
      { k: "bath", f: ["🛁 baignoire dans la cuisine", "🛁 bathtub in the kitchen"], w: ["une baignoire", "a bathtub"] },
      { k: "view", f: ["🗼 vue sur une statue (à salir)", "🗼 view of a statue (to mess up)"], w: ["une belle vue", "a nice view"] },
      { k: "cheap", f: ["💸 loyer : 3 frites par mois", "💸 rent: 3 fries a month"], w: ["pas cher", "something cheap"] },
      { k: "quiet", f: ["🤫 voisins muets (des escargots)", "🤫 silent neighbours (snails)"], w: ["du calme", "peace and quiet"] },
      { k: "big", f: ["📐 3 pièces dont une imaginaire", "📐 3 rooms, one imaginary"], w: ["de l'espace", "space"] },
      { k: "metro", f: ["🚇 à 2 battements d'aile du métro", "🚇 two wingbeats from the metro"], w: ["près du métro", "close to the metro"] }
    ];
    const nFlats = L(3, 3, 4, 4, 5), pat0 = L(4, 3, 3, 3, 2), drain = L(8, 10, 12, 14, 16);
    let signed = 0, hunger = 70;
    for (let c = 1; c <= 6; c++) {
      const wish = sample(FEAT, 2);
      const flats = Array.from({ length: nFlats }, () => sample(FEAT, 2));
      const sc = f => f.filter(x => wish.includes(x)).length;
      const bestS = Math.max(...flats.map(sc)); if (bestS === 0) flats[rint(0, nFlats - 1)] = [wish[0], pick(FEAT.filter(x => x !== wish[0]))];
      const best = Math.max(...flats.map(sc));
      let pat = pat0, busy = false;
      await new Promise(done => {
        const drawC = msg => {
          screen(`<div class="card stack">
            <div class="row"><span class="tag">${T("Client", "Client")} ${c}/6</span><span class="tag">📝 ${signed}</span><span class="tag">🍟 ${hunger}%</span><span class="tag">${"❤️".repeat(pat)}</span></div>
            <div class="row" style="flex-wrap:nowrap"><span style="font-size:3rem">${pick(["🧑‍💼", "👩‍🦰", "👴", "🧔", "👩‍🎤"])}</span><div class="say">« ${T("Je cherche", "I want")} ${esc(T(wish[0].w))} ${T("et", "and")} ${esc(T(wish[1].w))}. »</div></div>
            <div class="list">${flats.map((f, i) => `<div class="kv"><span><b>${i + 1}.</b> ${f.map(x => esc(T(x.f))).join(" · ")}</span></div>`).join("")}</div>
            <div class="row" style="flex-wrap:nowrap"><span style="font-size:3rem">🐦</span><div class="say" id="sy">${msg}</div></div>
            <div class="row">${flats.map((_, i) => btn("c" + i, "🗯️ " + "Rrou".repeat(i + 1), "small")).join("")}${btn("fry", "🍟 " + T("Voler une frite", "Steal a fry"), "pink small")}</div></div>`);
          flats.forEach((_, i) => on("c" + i, () => {
            if (busy) return;
            [...Array(i + 1)].forEach((_, k) => after(k * 160, () => beep(380 + rint(-30, 30), .12, "sine")));
            const clear = .45 + hunger / 200; const heard = Math.random() < clear ? i : rint(0, nFlats - 1);
            if (sc(flats[heard]) === best) { busy = true; signed++; yay(); toast(heard === i ? T("📝 Bail signé ! Le client a compris (par miracle).", "📝 Lease signed! The client understood (miraculously).") : T("📝 Bail signé… sur un malentendu. Ça compte.", "📝 Lease signed… by mistake. Still counts."), 2200); return after(500, done); }
            pat--; fail();
            if (pat <= 0) { busy = true; toast(T("Le client part en disant « Saleté de pigeon ».", "The client leaves muttering \"filthy pigeon\"."), 2200); return after(500, done); }
            drawC(heard === i ? T(`Le client visite l'appart ${heard + 1}. Il fait la moue.`, `The client views flat ${heard + 1}. He pouts.`) : T(`Le client a compris « appart ${heard + 1} ». Tu roucoules mal, tu as faim.`, `The client heard "flat ${heard + 1}". You coo badly, you're hungry.`));
          }));
          on("fry", () => { if (busy) return; hunger = Math.min(100, hunger + 25); pat--; boing(); if (pat <= 0) { busy = true; toast(T("Le client s'en va, sans ses frites.", "The client leaves, without his fries."), 2200); return after(500, done); } drawC(T("Miam. Le client te regarde bizarrement.", "Yum. The client gives you a funny look.")); });
        };
        drawC(T("Rrou ?", "Coo?"));
      });
      hunger = Math.max(0, hunger - drain);
    }
    end(signed >= 4 ? T("Pigeon de l'année !", "Pigeon of the Year!") : T("Licencié de l'agence", "Fired from the agency"), T(`Réserve de frites : ${hunger} %.`, `Fry reserve: ${hunger}%.`), "🐦", { score: signed });
  } });
