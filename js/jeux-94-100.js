"use strict";
/* Jeux 94 à 100 (entre potes) */

/* 94. Le Mot Interdit de Mamie : faire deviner sans dire les mots interdits */
const TABOO = {
  fr: [["Raclette", "fromage", "fondre", "pommes de terre"], ["Pingouin", "oiseau", "glace", "noir et blanc"], ["Baguette", "pain", "boulangerie", "française"], ["Chaussette", "pied", "paire", "machine à laver"], ["Licorne", "cheval", "corne", "arc-en-ciel"], ["Grille-pain", "tartine", "cuisine", "chaud"], ["Escargot", "lent", "coquille", "bave"], ["Moustache", "poils", "nez", "barbe"], ["Parapluie", "pluie", "mouillé", "ouvrir"], ["Dentiste", "dents", "docteur", "carie"], ["Trampoline", "sauter", "rebondir", "jardin"], ["Pigeon", "oiseau", "ville", "roucouler"], ["Karaoké", "chanter", "micro", "faux"], ["Croissant", "beurre", "matin", "viennoiserie"], ["Aspirateur", "poussière", "ménage", "bruit"], ["Volcan", "lave", "montagne", "éruption"], ["Fantôme", "drap", "hanté", "bouh"], ["Sous-marin", "mer", "eau", "plonger"], ["Dinosaure", "préhistoire", "T-Rex", "disparu"], ["Pyjama", "dormir", "nuit", "vêtement"], ["Boule à facettes", "disco", "danser", "lumière"], ["Kangourou", "Australie", "sauter", "poche"], ["Brosse à dents", "dents", "dentifrice", "matin"], ["Ascenseur", "étage", "monter", "bouton"], ["Sirène", "mer", "queue", "poisson"], ["Lasagne", "pâtes", "italien", "four"], ["Barbecue", "griller", "saucisse", "été"], ["Cornichon", "vert", "vinaigre", "petit"], ["Pirate", "bateau", "trésor", "perroquet"], ["Bisou", "lèvres", "joue", "amour"]],
  en: [["Raclette", "cheese", "melt", "potatoes"], ["Penguin", "bird", "ice", "black and white"], ["Baguette", "bread", "bakery", "French"], ["Sock", "foot", "pair", "washing machine"], ["Unicorn", "horse", "horn", "rainbow"], ["Toaster", "bread", "kitchen", "hot"], ["Snail", "slow", "shell", "slime"], ["Moustache", "hair", "nose", "beard"], ["Umbrella", "rain", "wet", "open"], ["Dentist", "teeth", "doctor", "filling"], ["Trampoline", "jump", "bounce", "garden"], ["Pigeon", "bird", "city", "coo"], ["Karaoke", "sing", "microphone", "song"], ["Croissant", "butter", "breakfast", "pastry"], ["Hoover", "dust", "clean", "noise"], ["Volcano", "lava", "mountain", "erupt"], ["Ghost", "sheet", "haunted", "boo"], ["Submarine", "sea", "water", "dive"], ["Dinosaur", "prehistoric", "T-Rex", "extinct"], ["Pyjamas", "sleep", "night", "clothes"], ["Disco ball", "disco", "dance", "light"], ["Kangaroo", "Australia", "jump", "pouch"], ["Toothbrush", "teeth", "toothpaste", "morning"], ["Lift", "floor", "up", "button"], ["Mermaid", "sea", "tail", "fish"], ["Lasagne", "pasta", "Italian", "oven"], ["Barbecue", "grill", "sausage", "summer"], ["Pickle", "green", "vinegar", "gherkin"], ["Pirate", "ship", "treasure", "parrot"], ["Kiss", "lips", "cheek", "love"]] };
G({ n: 94, icon: "👵", mp: true, players: "3-8", name: ["Le Mot Interdit de Mamie", "Grandma's Forbidden Words"],
  pitch: ["Fais deviner un mot sans prononcer ceux que Mamie a interdits. Mamie surveille.", "Get the others to guess a word without saying the ones Grandma has banned. Grandma is watching."],
  how: ["Le joueur qui fait deviner voit un mot et trois mots interdits. Il a 60 secondes pour en faire deviner un maximum. Quand quelqu'un trouve, tape son nom : +1 pour lui et +1 pour toi. « Passer » saute le mot. Si tu dis un mot interdit, les autres crient « MAMIE ! » : -1.", "The clue-giver sees a word and three forbidden words. They have 60 seconds to get as many guessed as possible. When someone gets it, tap their name: +1 for them and +1 for you. \"Skip\" skips the word. If you say a forbidden word, the others shout \"GRANDMA!\": -1."],
  async start(g) {
    await intro(g); const ps = await askPlayers(3, 8);
    const turns = LEN(1, 2, 3); let deck = shuffle(TABOO[S.lang === "fr" ? "fr" : "en"]);
    for (let t = 0; t < turns; t++) for (const p of ps) {
      await pass(p, T("Tu fais deviner. Montre l'écran à personne !", "You give the clues. Don't show the screen!"));
      await new Promise(res => {
        let card, got = 0, done = false;
        const next = () => { if (!deck.length) deck = shuffle(TABOO[S.lang === "fr" ? "fr" : "en"]); card = deck.pop(); draw(); };
        const draw = () => {
          screen(`<div class="card stack center">
            <div class="row" style="justify-content:space-between;width:100%;flex-wrap:nowrap"><span class="tag">${pname(p)} · ✅ <b id="gt">${got}</b></span><div class="timer" id="tm">${cd ? cd.left : 60}</div></div>
            <div class="banner big-t" style="width:100%;box-sizing:border-box">${esc(card[0])}</div>
            <div class="list" style="width:100%">${card.slice(1).map(w => `<div class="kv" style="color:var(--bg);font-weight:900"><span>🚫 ${esc(w)}</span></div>`).join("")}</div>
            <p class="muted">${T("Qui a trouvé ?", "Who got it?")}</p>
            <div class="row center">${ps.filter(q => q !== p).map(q => `<button class="btn mint small" data-w="${q.i}">${pname(q)}</button>`).join("")}</div>
            <div class="row center">${btn("skip", "⏭️ " + T("Passer", "Skip"), "alt")}${btn("mamie", "👵 " + T("MAMIE ! (-1)", "GRANDMA! (-1)"), "pink")}</div></div>`);
          onAll("[data-w]", el => { if (done) return; const q = ps.find(x => x.i === +el.dataset.w); q.score++; p.score++; got++; yay(); next(); });
          on("skip", () => { if (done) return; beep(300, .05); next(); });
          on("mamie", () => { if (done) return; p.score--; fail(); toast("👵 " + T("Mamie a tout entendu. -1", "Grandma heard everything. -1")); next(); });
        };
        let cd = null; next();
        cd = countdown(60, "tm", () => { done = true; res(); });
      });
      await wait(T("Temps écoulé !", "Time's up!"), `<div class="huge">⏰</div>${scoreHtml(ps, p)}`);
    }
    end(T("Mamie est fière (un peu)", "Grandma is proud (a bit)"), podium(ps, "pts"), "👵", { ps });
  } });

/* 95. Qui Suis-Je ? Version Absurde : l'appareil sur le front */
const WHO_AM_I = [["Un pigeon ministre", "A pigeon minister"], ["Une chaussette mouillée", "A wet sock"], ["Le père Noël en vacances", "Father Christmas on holiday"], ["Une raclette sans fromage", "A raclette with no cheese"], ["Un dinosaure végétarien", "A vegetarian dinosaur"], ["Un grille-pain amoureux", "A toaster in love"], ["Un fantôme qui a peur du noir", "A ghost who's afraid of the dark"], ["Une licorne au chômage", "An unemployed unicorn"], ["Un escargot pressé", "A snail in a hurry"], ["Une baguette de pain magique", "A magic baguette"], ["Un vampire au régime", "A vampire on a diet"], ["Un pingouin en sueur", "A sweaty penguin"], ["Le Wi-Fi de Mamie", "Grandma's Wi-Fi"], ["Une sirène allergique à l'eau", "A mermaid allergic to water"], ["Un robot qui pleure", "A crying robot"], ["Un chat qui aboie", "A cat that barks"], ["Une plante carnivore polie", "A polite carnivorous plant"], ["Un astronaute perdu au supermarché", "An astronaut lost in a supermarket"], ["Une banane détective", "A banana detective"], ["Un pirate qui a le mal de mer", "A seasick pirate"], ["Une vache qui fait du ski", "A cow who skis"], ["Un hamster champion de boxe", "A champion boxing hamster"], ["Un yéti en tongs", "A yeti in flip-flops"], ["Le dernier yaourt du frigo", "The last yoghurt in the fridge"], ["Un chevalier en pyjama", "A knight in pyjamas"], ["Une poule philosophe", "A philosopher chicken"], ["Un nuage timide", "A shy cloud"], ["Un fromage qui chante", "A singing cheese"], ["Une sorcière en trottinette", "A witch on a scooter"], ["Un zombie très poli", "A very polite zombie"], ["Une tortue ninja à la retraite", "A retired ninja turtle"], ["Un ours qui fait de la méditation", "A bear who meditates"], ["Un frigo qui parle", "A talking fridge"], ["Une momie qui se démaille", "A mummy coming unravelled"], ["Un extraterrestre qui fait ses courses", "An alien doing the shopping"]];
G({ n: 95, icon: "🤔", mp: true, players: "2-8", name: ["Qui Suis-Je ? Version Absurde", "Who Am I? Absurd Edition"],
  pitch: ["L'appareil sur le front, tu ne vois pas ce que tu es. Les autres, si. Ils rient déjà.", "Device on your forehead, you can't see what you are. The others can. They're already laughing."],
  how: ["Le joueur du tour tient l'appareil sur son front, écran vers les autres. Les autres donnent des indices sans dire les mots. Tape la moitié droite de l'écran (ou ➡️) quand tu as trouvé, la gauche (ou ⬅️) pour passer. 60 secondes par tour, 1 point par personnage trouvé.", "The current player holds the device on their forehead, screen facing the others. The others give clues without saying the words. Tap the right half of the screen (or ➡️) when you get it, the left half (or ⬅️) to skip. 60 seconds per turn, 1 point per character found."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 8);
    const turns = LEN(1, 2, 3); let deck = shuffle(WHO_AM_I);
    for (let t = 0; t < turns; t++) for (const p of ps) {
      await wait(`🤔 ${pname(p)}`, `<p class="muted">${T("Pose l'appareil sur ton front, écran vers les autres. Tape quand tu es prêt·e.", "Put the device on your forehead, screen facing the others. Tap when you're ready.")}</p>`, T("Prêt·e !", "Ready!"));
      const res = await new Promise(done => {
        let cur, got = [], skipped = [], over = false;
        screen(`<div class="card stack center" style="padding:10px"><div class="timer" id="tm">60</div>
          <div class="arena" id="ar" style="width:100%;box-sizing:border-box;width:100%;box-sizing:border-box;height:min(70vh,520px);display:grid;grid-template-columns:1fr 1fr;padding:0">
            <button id="sk" style="border:0;border-right:3px dashed var(--ink);background:#ffd0cc;font-family:var(--f-display);font-size:1.2rem;cursor:pointer;color:var(--ink);display:flex;align-items:flex-end;justify-content:center;padding-bottom:18px">⬅️ ${T("Passer", "Skip")}</button>
            <button id="ok" style="border:0;background:#c9f5e4;font-family:var(--f-display);font-size:1.2rem;cursor:pointer;color:var(--ink);display:flex;align-items:flex-end;justify-content:center;padding-bottom:18px">${T("Trouvé", "Got it")} ➡️</button>
            <div id="wd" class="big-t" style="position:absolute;left:0;right:0;top:30%;text-align:center;pointer-events:none;padding:12px 14px;background:rgba(255,248,236,.92);border-block:3px solid var(--ink);font-size:clamp(1.8rem,7vw,3rem)"></div></div></div>`);
        const next = () => { if (!deck.length) deck = shuffle(WHO_AM_I); cur = deck.pop(); $("#wd").textContent = T(cur); };
        const okF = () => { if (over) return; got.push(cur); p.score++; yay(); next(); };
        const skF = () => { if (over) return; skipped.push(cur); beep(250, .08); next(); };
        on("ok", okF); on("sk", skF); keys({ ArrowRight: v => v && okF(), ArrowLeft: v => v && skF() });
        next(); countdown(60, "tm", () => { over = true; done({ got, skipped }); });
      });
      await wait(T(`${pname(p)} : ${res.got.length} trouvé${res.got.length > 1 ? "s" : ""}`, `${pname(p)}: ${res.got.length} found`), `<div class="list">${res.got.map(w => `<div>✅ ${esc(T(w))}</div>`).join("")}${res.skipped.map(w => `<div class="muted">⏭️ ${esc(T(w))}</div>`).join("")}</div>${scoreHtml(ps, p)}`);
    }
    end(T("Tout le monde sait qui il est. Enfin.", "Everyone knows who they are. Finally."), podium(ps, "pts"), "🤔", { ps });
  } });

/* 96. La Course de Tortues Parieuses : pousser les tortues, cacher son pari */
G({ n: 96, icon: "🐢", mp: true, players: "2-6", name: ["La Course de Tortues Parieuses", "The Betting Turtle Race"],
  pitch: ["Cinq tortues font la course. Chacun a parié en secret sur l'une d'elles. Et chacun peut les pousser.", "Five turtles race. Everyone secretly bet on one. And everyone can push them."],
  how: ["Au début, chacun découvre en secret sa tortue favorite. À ton tour, un dé est lancé et tu avances la tortue de ton choix de ce nombre de cases. Pousse la tienne… ou bluffe en poussant une autre ! Des lapins 🐇 sèment la pagaille. À l'arrivée : 5 points si ta tortue gagne, 3 si elle est 2e, 1 si elle est 3e.", "At the start, everyone secretly learns their favourite turtle. On your turn, a die is rolled and you move the turtle of your choice that many squares. Push yours… or bluff by pushing another! Rabbits 🐇 cause chaos. At the finish: 5 points if your turtle wins, 3 if it's 2nd, 1 if it's 3rd."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 6);
    const TT = [["🔴", ["Rouge", "Red"], "#ef4b3f"], ["🔵", ["Bleue", "Blue"], "#43b9f5"], ["🟢", ["Verte", "Green"], "#2ed3a0"], ["🟡", ["Jaune", "Yellow"], "#ffd23f"], ["🟣", ["Violette", "Purple"], "#a98bff"]];
    const goal = LEN(10, 14, 18); const pos = [0, 0, 0, 0, 0];
    const fav = ps.length <= 5 ? shuffle([0, 1, 2, 3, 4]).slice(0, ps.length) : ps.map(() => rint(0, 4));
    for (let i = 0; i < ps.length; i++) { await pass(ps[i], T("Découvre ta tortue secrète.", "See your secret turtle.")); await wait(T("Ta tortue secrète", "Your secret turtle"), `<div class="huge">🐢${TT[fav[i]][0]}</div><p class="big-t">${T(TT[fav[i]][1])}</p><p class="muted">${T("Ne le dis à personne. Bluffe.", "Tell no one. Bluff.")}</p>`); }
    const track = () => `<div class="list" style="width:100%">${TT.map((t, i) => `<div style="display:flex;align-items:center;gap:6px"><span style="width:28px">${t[0]}</span><div style="flex:1;position:relative;height:34px;border:2px solid var(--ink);border-radius:999px;background:repeating-linear-gradient(90deg,#fff 0 calc(100%/${goal}),#f3efe4 0 calc(200%/${goal}))"><span style="position:absolute;left:calc(${Math.min(pos[i], goal) / goal * 100}% - ${pos[i] >= goal ? 30 : 0}px);top:-2px;font-size:1.6rem;transition:left .4s">🐢</span></div><span>🏁</span></div>`).join("")}</div>`;
    let turn = 0;
    while (pos.filter(x => x >= goal).length < 1) {
      const p = ps[turn % ps.length]; turn++;
      const die = rint(1, 3);
      const k = await choose(`${pname(p)} : 🎲 ${die} ! ${T("Quelle tortue pousses-tu ?", "Which turtle do you push?")}`, TT.map((t, i) => `${t[0]} ${T(t[1])} (${pos[i]}/${goal})`), track());
      pos[k] += die; beep(400 + die * 100, .08, "triangle");
      let ev = "";
      if (Math.random() < .2) { const v = rint(0, 4); const d = pick([-2, -1, 2]); pos[v] = Math.max(0, pos[v] + d); ev = d > 0 ? T(`🐇 Un lapin porte la tortue ${TT[v][0]} sur ${d} cases !`, `🐇 A rabbit carries turtle ${TT[v][0]} ${d} squares!`) : T(`🐇 Un lapin fait reculer la tortue ${TT[v][0]} de ${-d} case${d < -1 ? "s" : ""}.`, `🐇 A rabbit pushes turtle ${TT[v][0]} back ${-d} square${d < -1 ? "s" : ""}.`); }
      if (ev || turn % ps.length === 0) await wait(ev || T("Point sur la course", "Race update"), track());
    }
    const order = [0, 1, 2, 3, 4].sort((a, b) => pos[b] - pos[a] || a - b);
    const pts = { [order[0]]: 5, [order[1]]: 3, [order[2]]: 1 };
    ps.forEach((p, i) => p.score += pts[fav[i]] || 0); yay();
    end(T(`La tortue ${T(TT[order[0]][1])} gagne !`, `The ${T(TT[order[0]][1])} turtle wins!`), `${track()}<div class="list">${ps.map((p, i) => `<div class="kv"><span>${pname(p)}</span><b>🐢${TT[fav[i]][0]} → ${pts[fav[i]] || 0} pts</b></div>`).join("")}</div>${podium(ps, "pts")}`, "🐢", { ps });
  } });

/* 97. Le Plus Susceptible De… : voter avec la majorité */
const LIKELY = [["adopter un pigeon et lui donner un prénom humain", "adopt a pigeon and give it a human name"], ["se perdre dans un supermarché", "get lost in a supermarket"], ["parler à sa plante verte", "talk to their houseplant"], ["finir le dernier yaourt sans rien dire", "finish the last yoghurt without telling anyone"], ["devenir maire d'un village de 12 habitants", "become mayor of a 12-person village"], ["rater son train en le regardant partir", "miss their train while watching it leave"], ["se battre avec une mouette pour une frite", "fight a seagull over a chip"], ["oublier son propre anniversaire", "forget their own birthday"], ["ouvrir un restaurant de soupes", "open a soup restaurant"], ["survivre à une apocalypse de zombies", "survive a zombie apocalypse"], ["pleurer devant un dessin animé", "cry at a cartoon"], ["se marier à Las Vegas sur un coup de tête", "get married in Las Vegas on a whim"], ["tomber amoureux·se d'un grille-pain", "fall in love with a toaster"], ["porter des chaussettes dépareillées exprès", "wear odd socks on purpose"], ["chanter sous la douche à 6 h du matin", "sing in the shower at 6 am"], ["gagner un concours de grimaces", "win a face-pulling contest"], ["envoyer un message à la mauvaise personne", "text the wrong person"], ["devenir célèbre pour une raison idiote", "become famous for a silly reason"], ["manger une pizza à l'ananas avec fierté", "proudly eat pineapple pizza"], ["s'endormir au cinéma", "fall asleep at the cinema"], ["négocier avec un chat", "negotiate with a cat"], ["avoir 47 onglets ouverts", "have 47 tabs open"], ["inventer une danse ridicule", "invent a ridiculous dance"], ["partir vivre dans une cabane", "move to a cabin in the woods"], ["se faire voler son sandwich par un écureuil", "have their sandwich stolen by a squirrel"]];
G({ n: 97, icon: "🗳️", mp: true, players: "3-8", name: ["Le Plus Susceptible De…", "Most Likely To…"],
  pitch: ["« Qui est le plus susceptible d'adopter un pigeon ? » Votez en secret. Pensez comme la majorité.", "\"Who's most likely to adopt a pigeon?\" Vote in secret. Think like the majority."],
  how: ["Une question s'affiche. Chacun vote en secret pour le joueur qui correspond le mieux (on peut voter pour soi). Tu marques 1 point si tu as voté comme la majorité. Le ou la « gagnant·e » reçoit le titre officiel.", "A question appears. Everyone votes in secret for the player who fits best (you can vote for yourself). You score 1 point if you voted with the majority. The \"winner\" gets the official title."],
  async start(g) {
    await intro(g); const ps = await askPlayers(3, 8);
    const nR = LEN(4, 6, 8), qs = sample(LIKELY, nR), titles = [];
    for (let r = 0; r < nR; r++) {
      const q = T(qs[r]);
      await wait(T(`Question ${r + 1}/${nR}`, `Question ${r + 1}/${nR}`), `<div class="banner big-t">🗳️ ${T("Qui est le plus susceptible de", "Who is most likely to")} ${esc(q)} ?</div>${scoreHtml(ps)}`);
      const votes = [];
      for (const p of ps) { await pass(p, T("Vote en secret.", "Vote in secret.")); votes.push(await choose(`🗳️ ${T("Le plus susceptible de", "Most likely to")} ${esc(q)} ?`, ps.map(x => pname(x)))); }
      const cnt = ps.map((_, i) => votes.filter(v => v === i).length), mx = Math.max(...cnt);
      const tops = ps.filter((_, i) => cnt[i] === mx);
      votes.forEach((v, i) => { if (cnt[v] === mx && mx > 1) ps[i].score++; });
      titles.push([tops, q]); yay();
      await wait(tops.length === 1 ? `🏅 ${pname(tops[0])}` : T("Égalité !", "It's a tie!"), `<p class="muted">${T("est officiellement le plus susceptible de", "is officially the most likely to")} ${esc(q)}.</p><div class="list">${ps.map((p, i) => `<div class="kv"><span>${pname(p)}</span><b>${"🗳️".repeat(cnt[i]) || "—"}</b></div>`).join("")}</div>${scoreHtml(ps)}`);
    }
    end(T("Le peuple a parlé", "The people have spoken"), `${podium(ps, "pts")}<div class="list">${titles.map(([t, q]) => `<div>🏅 ${t.map(p => p.em).join(" ")} ${T("le plus susceptible de", "most likely to")} ${esc(q)}</div>`).join("")}</div>`, "🗳️", { ps });
  } });

/* 98. Le Mémo Collectif : memory chacun son tour sur le même écran */
G({ n: 98, icon: "🃏", mp: true, players: "2-6", name: ["Le Mémo du Grenier", "The Attic Memory"],
  pitch: ["Le grenier de Mamie est plein de paires d'objets bizarres. Chacun son tour, trouvez-les.", "Grandma's attic is full of pairs of weird objects. Take turns finding them."],
  how: ["Chacun son tour, retourne deux cartes. Si elles sont identiques, tu gagnes la paire et tu rejoues. Sinon, c'est au suivant. Tout le monde regarde : la mémoire des autres peut te servir. Quand tout est trouvé, celui qui a le plus de paires gagne.", "Take turns flipping two cards. If they match, you win the pair and play again. If not, it's the next player's turn. Everyone watches: other people's flips can help you. When everything is found, the player with the most pairs wins."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 6);
    const P = LEN(8, 10, 12), cols = P <= 8 ? 4 : P <= 10 ? 5 : 6;
    const IC = shuffle(["🧸", "🕰️", "🎺", "🪆", "📻", "🧳", "🦷", "🪀", "🎩", "🧶", "🪕", "🗝️", "🏺", "🕯️", "📯"]).slice(0, P);
    const cards = shuffle([...IC, ...IC]).map(e => ({ e, up: false, by: null }));
    let cur = 0, open = [], lock = false, found = 0;
    await new Promise(res => {
      const draw = () => {
        screen(`<div class="card stack center"><p class="big-t">${T("À", "Turn:")} ${pname(ps[cur])}</p>
          <div class="arena" id="ar" style="width:100%;box-sizing:border-box;width:100%;box-sizing:border-box;padding:8px;background:#c98a4b"><div id="gd" style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px;max-width:${cols * 80}px;margin:0 auto">${cards.map((c, i) => `<button data-i="${i}" style="aspect-ratio:3/4;border:3px solid var(--ink);border-radius:12px;background:${c.by ? "#fff8ec" : c.up ? "#fff" : "#ffd23f"};font-size:1.9rem;cursor:pointer;padding:0;opacity:${c.by ? .55 : 1}">${c.up || c.by ? c.e : "❔"}${c.by ? `<small style="display:block;font-size:.9rem">${c.by.em}</small>` : ""}</button>`).join("")}</div></div>
          ${scoreHtml(ps, ps[cur])}</div>`);
      };
      draw();
      $("#stage").addEventListener("click", function h(e) {
        const b = e.target.closest("[data-i]"); if (!b || lock) return; const c = cards[+b.dataset.i]; if (c.up || c.by) return;
        c.up = true; open.push(c); beep(520, .03, "triangle"); draw();
        if (open.length === 2) {
          const [a, bb] = open; lock = true;
          if (a.e === bb.e) { a.by = bb.by = ps[cur]; ps[cur].score++; found++; open = []; yay(); after(500, () => { lock = false; draw(); if (found === P) { $("#stage").removeEventListener("click", h); res(); } }); }
          else after(1000, () => { a.up = bb.up = false; open = []; cur = (cur + 1) % ps.length; lock = false; beep(300, .05); draw(); });
        }
      });
    });
    end(T("Le grenier est rangé", "The attic is tidy"), podium(ps, T("paires", "pairs")), "🃏", { ps });
  } });

/* 99. Le Démineur de Gâteaux : stop ou encore */
G({ n: 99, icon: "🌶️", mp: true, players: "2-8", name: ["Le Buffet Piégé", "The Booby-Trapped Buffet"],
  pitch: ["Un buffet de petits gâteaux. Certains sont fourrés au piment. Tu en reprends un ?", "A buffet of little cakes. Some are stuffed with chilli. Fancy another one?"],
  how: ["À ton tour, mange des gâteaux un par un : chaque gâteau sain met 1 point dans ton assiette. Tu peux t'arrêter quand tu veux pour mettre l'assiette à l'abri. Mais si tu tombes sur un piment 🌶️, tu perds l'assiette du tour. Les gâteaux mangés disparaissent. Quand il ne reste que des piments, on remet un buffet.", "On your turn, eat cakes one at a time: each safe cake puts 1 point on your plate. You can stop whenever you like to bank your plate. But if you hit a chilli 🌶️, you lose this turn's plate. Eaten cakes disappear. When only chillies are left, a new buffet is laid out."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 8);
    const buffets = LEN(1, 2, 3), N = 20, K = 5; const CK = ["🧁", "🍰", "🍩", "🥮", "🍪", "🥧", "🍮", "🧇"];
    for (let bf = 1; bf <= buffets; bf++) {
      const cells = shuffle(Array.from({ length: N }, (_, i) => i < K)).map(hot => ({ hot, eaten: false, e: pick(CK) }));
      let turn = 0;
      while (cells.some(c => !c.hot && !c.eaten)) {
        const p = ps[turn % ps.length]; turn++;
        let plate = 0;
        const out = await new Promise(res => {
          const draw = msg => {
            screen(`<div class="card stack center"><p class="big-t">${pname(p)} · 🍽️ ${plate}</p>
              <p class="muted">${T(`Buffet ${bf}/${buffets}`, `Buffet ${bf}/${buffets}`)} · 🌶️ ${cells.filter(c => c.hot && !c.eaten).length} ${T("cachés", "hidden")} · ${cells.filter(c => !c.eaten).length} ${T("gâteaux", "cakes")}</p>
              ${msg ? `<div class="banner">${msg}</div>` : ""}
              <div class="arena" id="ar" style="width:100%;box-sizing:border-box;width:100%;box-sizing:border-box;padding:8px;background:#fff1f6"><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;max-width:400px;margin:0 auto">${cells.map((c, i) => c.eaten ? `<div style="aspect-ratio:1;display:grid;place-items:center;font-size:1.6rem;opacity:.35">${c.hot ? "🌶️" : "🍽️"}</div>` : `<button data-c="${i}" style="aspect-ratio:1;border:3px solid var(--ink);border-radius:14px;background:#fff;font-size:2rem;cursor:pointer;padding:0">${c.e}</button>`).join("")}</div></div>
              <div class="row center">${btn("stop", `💰 ${T("J'arrête et je garde", "Stop and bank")} ${plate}`, "mint")}</div>${scoreHtml(ps, p)}</div>`);
            onAll("[data-c]", el => {
              const c = cells[+el.dataset.c]; c.eaten = true;
              if (c.hot) { fail(); res({ lost: plate }); return; }
              plate++; beep(500 + plate * 50, .05, "triangle");
              if (!cells.some(x => !x.hot && !x.eaten)) { res({ bank: plate }); return; }
              draw(T(pick([["Miam. Aucun piment. Pour l'instant.", "Yum. No chilli. For now."], ["Délicieux. Ta main tremble un peu.", "Delicious. Your hand shakes a little."], ["Un gâteau de plus. L'assiette s'alourdit.", "One more cake. The plate gets heavier."]])));
            });
            on("stop", () => res({ bank: plate }));
          };
          draw(plate ? "" : T("Choisis un gâteau…", "Pick a cake…"));
        });
        if (out.lost != null) await wait(`🌶️🔥 ${T("PIMENT !", "CHILLI!")}`, `<div class="huge">🥵</div><p class="muted">${pname(p)} ${T(`perd son assiette de ${out.lost} et réclame de l'eau.`, `loses their plate of ${out.lost} and begs for water.`)}</p>${scoreHtml(ps)}`);
        else { p.score += out.bank; if (out.bank) yay(); await wait(`💰 ${pname(p)} +${out.bank}`, `${scoreHtml(ps, p)}`); }
      }
      if (bf < buffets) await wait(T("Nouveau buffet !", "New buffet!"), `<div class="huge">🧁</div><p class="muted">${T("Le traiteur remet 5 piments dans 20 gâteaux. Il sourit.", "The caterer hides 5 chillies in 20 cakes. He smiles.")}</p>`);
    }
    end(T("Le buffet est fermé", "The buffet is closed"), podium(ps, "pts"), "🌶️", { ps });
  } });

/* 100. Le Grand Final de l'Absurde : trois épreuves éclair pour tout le monde */
G({ n: 100, icon: "🏆", mp: true, players: "2-8", name: ["Le Grand Final de l'Absurde", "The Grand Absurd Finale"],
  pitch: ["Le 100e jeu. Trois épreuves éclair, les mêmes pour tous. Un seul champion du n'importe quoi.", "Game number 100. Three lightning challenges, the same for everyone. One champion of nonsense."],
  how: ["Trois épreuves tirées au hasard parmi : arrêter le chrono pile à 5 secondes (il disparaît en route), taper 20 fois le plus vite possible, réflexe du canard, compter les poules. Chacun passe chaque épreuve à son tour. Par épreuve : 3 points au meilleur, 2 au deuxième, 1 au troisième.", "Three challenges drawn from: stop the clock at exactly 5 seconds (it vanishes halfway), tap 20 times as fast as possible, duck reflex, count the hens. Everyone plays each challenge in turn. Per challenge: 3 points for the best, 2 for second, 1 for third."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 8);
    const CH = {
      clock: { name: ["⏱️ Le chrono à 5 secondes", "⏱️ The 5-second clock"], how: ["Tape « Stop » quand tu penses que 5,00 s sont passées. Le chrono disparaît à 2 secondes.", "Tap \"Stop\" when you think 5.00 s have passed. The clock vanishes at 2 seconds."], low: true, fmt: v => v.toFixed(2).replace(".", S.lang === "fr" ? "," : ".") + " s " + T("d'écart", "off"),
        play: () => new Promise(res => { screen(`<div class="card stack center"><div class="huge" id="ck">0,00</div>${btn("stop", "⏹️ Stop", "big mint")}</div>`); const t0 = performance.now(); let done = false; loop(() => { if (done) return false; const s = (performance.now() - t0) / 1000; $("#ck").textContent = s < 2 ? s.toFixed(2) : "🙈"; }); on("stop", () => { done = true; const s = (performance.now() - t0) / 1000; toast(`${s.toFixed(2)} s`); res(Math.abs(s - 5)); }); }) },
      tap: { name: ["👆 Les 20 taps", "👆 The 20 taps"], how: ["Tape le gros bouton 20 fois, le plus vite possible.", "Tap the big button 20 times, as fast as you can."], low: true, fmt: v => v.toFixed(2) + " s",
        play: () => new Promise(res => { screen(`<div class="card stack center"><p class="big-t" id="cnt">20</p><button class="btn big" id="tp" style="font-size:3rem;padding:30px 50px;touch-action:manipulation">🦆</button></div>`); let n = 20, t0 = null; $("#tp").addEventListener("pointerdown", e => { e.preventDefault(); if (n <= 0) return; if (t0 == null) t0 = performance.now(); n--; setT("cnt", n); beep(400 + (20 - n) * 25, .02, "triangle"); if (!n) res((performance.now() - t0) / 1000); }); }) },
      duck: { name: ["🦆 Le réflexe du canard", "🦆 The duck reflex"], how: ["Tape dès que le canard 🦆 apparaît. Pas avant. Pas sur la poule.", "Tap as soon as the duck 🦆 appears. Not before. Not on the hen."], low: true, fmt: v => v >= 2 ? T("faux départ", "false start") : Math.round(v * 1000) + " ms",
        play: () => new Promise(res => { screen(`<div class="card stack center"><button class="arena" id="zn" style="box-sizing:border-box;box-sizing:border-box;height:300px;width:100%;font-size:6rem;cursor:pointer;background:#fff8ec">🤫</button></div>`); let state = 0, t0 = 0, done = false; const z = $("#zn");
          const go = () => { if (done) return; if (Math.random() < .35 && state === 0) { state = 2; z.textContent = "🐔"; after(700, () => { if (!done) { state = 0; z.textContent = "🤫"; after(rint(600, 1600), go); } }); return; } state = 1; z.textContent = "🦆"; t0 = performance.now(); beep(900, .08); };
          after(rint(1200, 3000), go);
          z.addEventListener("pointerdown", e => { e.preventDefault(); if (done) return; done = true; if (state === 1) res((performance.now() - t0) / 1000); else { fail(); res(2); } }); }) },
      count: { name: ["🐔 Compte les poules", "🐔 Count the hens"], how: ["Des animaux s'affichent 3 secondes. Combien de poules 🐔 ?", "Animals show for 3 seconds. How many hens 🐔?"], low: true, fmt: v => v === 0 ? T("exact", "exact") : T(`${v} d'écart`, `off by ${v}`),
        play: async () => { const n = rint(6, 14), others = rint(6, 12); const items = shuffle([...Array(n).fill("🐔"), ...Array.from({ length: others }, () => pick(["🐓", "🦆", "🐤", "🦃"]))]); screen(`<div class="card stack center"><div class="arena" id="ar" style="width:100%;box-sizing:border-box;width:100%;box-sizing:border-box;padding:12px;font-size:2rem;line-height:1.4;background:#fff8ec">${items.join(" ")}</div><div class="timer" id="tm">3</div></div>`); await new Promise(r => countdown(3, "tm", r)); const v = await askNum(T("Combien de poules 🐔 ?", "How many hens 🐔?"), 0, 40, "", 8); return Math.abs(v - n); } } };
    const keysC = sample(Object.keys(CH), 3);
    for (let k = 0; k < 3; k++) {
      const c = CH[keysC[k]];
      await wait(T(`Épreuve ${k + 1}/3`, `Challenge ${k + 1}/3`), `<p class="big-t">${T(c.name)}</p><p class="muted">${T(c.how)}</p>${scoreHtml(ps)}`);
      const res = [];
      for (const p of ps) { await wait(`${pname(p)}`, `<p class="muted">${T(c.how)}</p>`, T("À moi !", "My turn!")); res.push({ p, v: await c.play() }); await sleep(300); }
      const ord = [...res].sort((a, b) => a.v - b.v); const pts = [3, 2, 1];
      let rank = 0; ord.forEach((x, i) => { if (i > 0 && x.v !== ord[i - 1].v) rank = i; x.pts = pts[rank] || 0; x.p.score += x.pts; });
      yay();
      await wait(T("Résultats", "Results"), `<div class="list">${ord.map((x, i) => `<div class="kv"><span>${["🥇", "🥈", "🥉"][i] || "🥔"} ${pname(x.p)}</span><b>${c.fmt(x.v)} · +${x.pts}</b></div>`).join("")}</div>${scoreHtml(ps)}`);
    }
    const champ = [...ps].sort((a, b) => b.score - a.score)[0];
    end(T(`${champ.name}, champion·ne du n'importe quoi`, `${champ.name}, champion of nonsense`), `${podium(ps, "pts")}<div class="banner">🏆 ${T("Bravo, vous avez atteint le 100e jeu de la Fabrique. Il n'y a rien au bout. C'est ça, l'absurde.", "Well done, you reached the Factory's 100th game. There's nothing at the end. That's absurdity.")}</div>`, "🏆", { ps });
  } });
