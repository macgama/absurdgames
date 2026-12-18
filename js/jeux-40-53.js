"use strict";
/* ================= Jeux 40 à 53 (multijoueur, un appareil qu'on se passe ou un écran partagé) ================= */

/* Petits sons synthétiques (pour 42 et 46) */
const SND = {
  duck() { [0, 160].forEach(d => after(d, () => { beep(700, .09, "square", .07); beep(520, .12, "sawtooth", .04); })); },
  horn() { beep(330, .35, "sawtooth", .08); beep(415, .35, "sawtooth", .05); },
  cough() { [0, 140, 260].forEach(d => after(d, () => beep(rint(90, 140), .1, "sawtooth", .1))); },
  boing() { boing(); },
  siren() { for (let i = 0; i < 8; i++) after(i * 150, () => beep(i % 2 ? 660 : 880, .15, "sine", .07)); },
  siren2() { for (let i = 0; i < 8; i++) after(i * 150, () => beep(i % 2 ? 620 : 840, .15, "triangle", .07)); },
  heart() { [0, 180, 800, 980, 1600, 1780].forEach(d => after(d, () => beep(60, .12, "sine", .3))); },
  heart2() { [0, 180, 800, 980, 1600, 1780].forEach(d => after(d, () => beep(90, .12, "sine", .3))); },
  laser() { for (let i = 0; i < 12; i++) after(i * 25, () => beep(1800 - i * 120, .03, "square", .05)); },
  laser2() { for (let i = 0; i < 12; i++) after(i * 25, () => beep(600 + i * 120, .03, "square", .05)); },
  bell() { beep(880, .4, "sine", .08); after(300, () => beep(660, .6, "sine", .08)); },
  bell2() { beep(660, .4, "sine", .08); after(300, () => beep(880, .6, "sine", .08)); }
};

/* 40. Le Serveur Bourré */
G({ n: 40, icon: "🍸", mp: true, players: "1-8", name: ["Le Serveur Bourré", "The Tipsy Waiter"],
  pitch: ["Garde les verres en équilibre sur ton plateau en traversant la pièce.", "Keep the glasses balanced on your tray while crossing the room."],
  how: ["Le plateau tangue tout seul. Penche le téléphone (si le capteur est autorisé) ou glisse le doigt pour le rattraper. Toutes les 10 secondes, un verre de plus arrive sur le plateau. Lève-toi et marche pour de vrai, c'est plus drôle. Le plus long temps cumulé gagne.", "The tray wobbles on its own. Tilt the phone (if the sensor is allowed) or drag your finger to catch it. Every 10 seconds, another glass lands on the tray. Stand up and actually walk, it's funnier. Longest total time wins."],
  async start(g) {
    await intro(g); const ps = await askPlayers(1, 8);
    ps.forEach(p => p.score = 0); const rounds = LEN(1, 2, 3);
    for (let rr = 0; rr < rounds; rr++) for (const p of ps) {
      await pass(p, T(`Service ${rr + 1}/${rounds} · ton service commence.`, `Shift ${rr + 1}/${rounds} · your shift starts.`));
      const sec = await new Promise(res => {
        screen(`<div class="card stack center"><div class="row center"><span class="tag">${pname(p)}</span><b class="big-t" id="t">0.0 s</b></div>
          <div class="arena" id="tray" style="width:min(100%,340px);aspect-ratio:1;border-radius:50%;background:#e9e2d0"><canvas id="cv"></canvas></div><p class="muted" id="hint">${T("Glisse le doigt sur le plateau pour le redresser.", "Drag on the tray to level it.")}</p></div>`);
        const cv = $("#cv"), ctx = cv.getContext("2d"), W = cv.width = Math.max(300, cv.clientWidth * 2); cv.height = W;
        let bx = 0, by = 0, vx = 0, vy = 0, tx = 0, ty = 0, t = 0, dead = false, wx = 0, wy = 0;
        const tr = $("#tray");
        tr.addEventListener("pointermove", e => { const b = tr.getBoundingClientRect(); tx = ((e.clientX - b.left) / b.width - .5) * 2; ty = ((e.clientY - b.top) / b.height - .5) * 2; });
        tr.addEventListener("pointerleave", () => { tx = ty = 0; });
        const ori = e => { if (e.gamma == null) return; tx = clamp(e.gamma / 30, -1, 1); ty = clamp((e.beta - 20) / 30, -1, 1); const h = $("#hint"); if (h) h.textContent = T("Capteur actif : penche le téléphone.", "Sensor on: tilt the phone."); };
        window.addEventListener("deviceorientation", ori); onLeave(() => window.removeEventListener("deviceorientation", ori));
        loop(dt => {
          if (dead) return false; t += dt; if (Math.random() < dt * 1.2) { wx = (Math.random() - .5) * (1 + t / 10); wy = (Math.random() - .5) * (1 + t / 10); }
          const heavy = 1 + Math.floor(t / 10) * .15; vx += (wx * heavy - tx * 1.4) * dt * 1.8; vy += (wy - ty * 1.4) * dt * 1.8; vx *= .985; vy *= .985; bx += vx * dt; by += vy * dt;
          const C = W / 2; ctx.clearRect(0, 0, W, W); ctx.strokeStyle = "#2a1a1f"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(C, C, W * .42, 0, 7); ctx.stroke();
          ctx.font = `${W / 7}px serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          const GL = [[-.15, -.1, "🍸"], [.12, -.05, "🍷"], [0, .12, "🥂"], [-.1, .14, "🍺"], [.16, .12, "🧃"], [0, -.18, "🍹"]]; const ng = Math.min(GL.length, 3 + Math.floor(t / 10));
          if (ng > (S._ng || 3)) { S._ng = ng; beep(900, .08); } GL.slice(0, ng).forEach(([ox, oy, e]) => ctx.fillText(e, C + (bx + ox) * W * .42, C + (by + oy) * W * .42));
          const tE = $("#t"); if (tE) tE.textContent = t.toFixed(1) + " s";
          if (Math.hypot(bx, by) > .8 || t > 45) { dead = true; t > 45 ? yay() : fail(); res(t); }
        });
      });
      cleanupTimers(); S._ng = 3; const got = Math.round(sec * 10) / 10; p.score = Math.round((p.score + got) * 10) / 10;
      await wait(`${got} s`, `<p>${pname(p)} ${got >= 45 ? T("a tout livré !", "delivered everything!") : T("a tout renversé sur un client imaginaire.", "spilled everything on an imaginary customer.")}</p>`);
    }
    end(T("Fin du service", "End of shift"), podium(ps, "s"), "🍸", { ps });
  } });

/* 41. Lampe Torche Fantôme */
G({ n: 41, icon: "🔦", mp: true, players: "2-6", name: ["Lampe Torche Fantôme", "Ghost Flashlight"],
  pitch: ["Un joueur cache un fantôme dans le noir. Les autres le cherchent à la lampe.", "One player hides a ghost in the dark. The others hunt it by flashlight."],
  how: ["Le fantôme tape dans le noir pour se cacher. Chaque chasseur a 8 secondes avec sa lampe (le doigt ou la souris) pour le trouver et taper dessus (+2). Attention aux citrouilles 🎃 piégées (−1). Éteignez la lumière de la pièce pour l'ambiance.", "The ghost taps the dark to hide. Each hunter has 8 seconds with their flashlight (finger or mouse) to find and tap it (+2). Beware of booby-trapped 🎃 pumpkins (−1). Turn off the room lights for atmosphere."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 6);
    const dark = (mode, gx, gy) => new Promise(res => {
      screen(`<div class="card stack" style="background:#0d0a12;color:#fff"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><p class="big-t" style="color:#fff">${mode === "hide" ? T("Tape où te cacher", "Tap to hide") : T("Trouve le fantôme !", "Find the ghost!")}</p>${mode === "hunt" ? '<div class="timer" id="tm">8</div>' : ""}</div>
        <div class="arena" style="height:400px;background:#000;border-color:#444"><canvas id="cv"></canvas></div></div>`);
      const cv = $("#cv"), ctx = cv.getContext("2d"), W = cv.width = cv.clientWidth * 2, H = cv.height = 800; let lx = -999, ly = -999, done = false;
      const decoys = mode === "hunt" ? [[Math.random() * .8 + .1, Math.random() * .8 + .1], [Math.random() * .8 + .1, Math.random() * .8 + .1]] : [];
      const P = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; };
      cv.addEventListener("pointermove", e => { [lx, ly] = P(e); });
      cv.addEventListener("pointerdown", e => {
        const [x, y] = P(e); [lx, ly] = [x, y]; if (done) return;
        if (mode === "hide") { done = true; res([x, y]); }
        else if (Math.hypot((x - gx) * W, (y - gy) * H) < 90) { done = true; yay(); res(true); }
        else if (decoys.some(([dx, dy]) => Math.hypot((x - dx) * W, (y - dy) * H) < 90)) { done = true; fail(); res("decoy"); }
      });
      if (mode === "hunt") countdown(8, "tm", () => { if (!done) { done = true; res(false); } });
      loop(() => {
        ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
        if (mode === "hunt") { const gr = ctx.createRadialGradient(lx * W, ly * H, 10, lx * W, ly * H, 150); gr.addColorStop(0, "rgba(255,240,180,.95)"); gr.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
          if (Math.hypot((lx - gx) * W, (ly - gy) * H) < 150) { ctx.globalAlpha = .9; ctx.font = "70px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("👻", gx * W, gy * H); ctx.globalAlpha = 1; }
          decoys.forEach(([dx, dy]) => { if (Math.hypot((lx - dx) * W, (ly - dy) * H) < 150) { ctx.globalAlpha = .9; ctx.font = "70px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("🎃", dx * W, dy * H); ctx.globalAlpha = 1; } }); }
        if (done) return false;
      });
    });
    for (const ghost of ps.slice(0, LEN(Math.min(ps.length, 2), Math.min(ps.length, 4), ps.length))) {
      await pass(ghost, T("Tu es le fantôme. Cache-toi.", "You're the ghost. Hide."));
      const [gx, gy] = await dark("hide");
      for (const h of ps.filter(p => p !== ghost)) {
        await pass(h, T("Prends la lampe torche.", "Grab the flashlight."));
        const found = await dark("hunt", gx, gy); cleanupTimers();
        if (found === true) h.score += 2; else { ghost.score += 1; if (found === "decoy") h.score -= 1; }
        await wait(found === true ? T("Trouvé ! Bouh !", "Found it! Boo!") : found === "decoy" ? T("Une citrouille piégée ! −1", "A booby-trapped pumpkin! −1") : T("Rien… Le fantôme ricane.", "Nothing… The ghost sniggers."), scoreHtml(ps));
      }
    }
    end(T("Le jour se lève", "Dawn breaks"), podium(ps, "pts"), "🔦", { ps });
  } });

/* 42. Orchestre de Casseroles */
G({ n: 42, icon: "🎺", mp: true, players: "2-4", tag: ["Écran partagé", "Shared screen"], name: ["Orchestre de Casseroles", "The Saucepan Orchestra"],
  pitch: ["Chacun devient un instrument ridicule. Jouez le morceau en rythme.", "Everyone becomes a ridiculous instrument. Play the tune in time."],
  how: ["Jusqu'à 4 joueurs autour du même écran (le multi-touch marche). Tape ton gros bouton quand une note arrive sur la ligne jaune. 4 notes de suite = bonus. Le morceau accélère. Canard, klaxon, mamie qui tousse et ressort.", "Up to 4 players around the same screen (multi-touch works). Tap your big button when a note hits the yellow line. 4 notes in a row = bonus. The tune speeds up. Duck, horn, coughing granny and spring."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 4);
    const INS = [["🦆", ["Canard", "Duck"], "duck"], ["📯", ["Klaxon", "Horn"], "horn"], ["👵", ["Mamie qui tousse", "Coughing granny"], "cough"], ["🌀", ["Ressort", "Spring"], "boing"]];
    const len = LEN(24, 36, 56); const notes = [];
    ps.forEach((p, i) => { p.combo = 0; for (let b = 4; b < len; b++) if (Math.random() < .22 + b / len * .18) notes.push({ lane: i, t: b * (0.62 - b / len * .14), hit: false }); p.score = 0; });
    const endT = Math.max(...notes.map(n => n.t), 6);
    screen(`<div class="card stack"><p class="big-t">🎼 ${R([["« La Valse du Poireau »", "\"The Leek Waltz\""], ["« Symphonie pour Évier »", "\"Symphony for Kitchen Sink\""]])}</p>
      <div class="arena" style="height:300px"><canvas id="cv"></canvas></div>
      <div class="opts" style="grid-template-columns:repeat(${ps.length},1fr)">${ps.map((p, i) => `<button class="btn" data-l="${i}" style="font-size:2.4rem;padding:18px 0;touch-action:none">${INS[i][0]}<br><small style="font-size:.8rem">${esc(p.name)}</small></button>`).join("")}</div>
      <div id="sc">${scoreHtml(ps)}</div></div>`);
    const cv = $("#cv"), ctx = cv.getContext("2d"), W = cv.width = cv.clientWidth * 2, H = cv.height = 600; const HL = H - 70; const t0 = performance.now() + 1500;
    const now = () => (performance.now() - t0) / 1000;
    $$("[data-l]").forEach(el => el.addEventListener("pointerdown", e => {
      e.preventDefault(); const l = +el.dataset.l; SND[INS[l][2]](); const t = now();
      const n = notes.find(n => n.lane === l && !n.hit && Math.abs(n.t - t) < .22);
      if (n) { n.hit = true; ps[l].combo++; ps[l].score += (Math.abs(n.t - t) < .1 ? 2 : 1) + (ps[l].combo >= 4 ? 1 : 0); } else { ps[l].combo = 0; ps[l].score = Math.max(0, ps[l].score - 1); }
      $("#sc").innerHTML = scoreHtml(ps);
    }));
    loop(() => {
      const t = now(); const lw = W / ps.length; ctx.clearRect(0, 0, W, H); ["#fff3c4", "#d9f2ff", "#ffe0ec", "#dcf7e8"].slice(0, ps.length).forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(i * lw, 0, lw, H); });
      ctx.fillStyle = "#ffd23f"; ctx.fillRect(0, HL - 4, W, 8);
      ctx.font = "56px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      notes.forEach(n => { const y = HL - (n.t - t) * 260; if (y < -40 || y > H + 40) return; ctx.globalAlpha = n.hit ? .2 : 1; ctx.fillText(INS[n.lane][0], lw * (n.lane + .5), y); }); ctx.globalAlpha = 1;
      notes.forEach(n => { if (!n.hit && !n.miss && t - n.t > .25) { n.miss = true; ps[n.lane].combo = 0; } });
      if (t > endT + 1.5) { after(300, () => end(T("Standing ovation (des voisins)", "Standing ovation (from the neighbours)"), podium(ps, "pts"), "🎺", { ps })); return false; }
    });
  } });

/* 43. Roi du Silence */
G({ n: 43, icon: "🤫", mp: true, players: "2-8", name: ["Roi du Silence", "King of Silence"],
  pitch: ["Le micro écoute. Le premier qui fait du bruit perd. Le jeu raconte des blagues nulles.", "The mic is listening. First to make noise loses. The game tells terrible jokes."],
  how: ["Posez l'appareil au milieu. S'il entend un bruit, il crie « QUI A FAIT ÇA ? » et vous désignez le coupable, qui est éliminé. Sans micro, appuyez sur « Quelqu'un a ri » (honnêteté obligatoire).", "Put the device in the middle. If it hears a noise, it shouts \"WHO DID THAT?\" and you name the culprit, who is out. No mic? Press \"Someone laughed\" (honesty required)."],
  async start(g) {
    await intro(g); let ps = await askPlayers(2, 8);
    const JOKES = [["Pourquoi les plongeurs plongent-ils en arrière ? Parce que sinon ils tombent dans le bateau.", "Why don't skeletons fight? They don't have the guts."], ["Que dit un oignon qui se cogne ? Aïe.", "What do you call a fake noodle? An impasta."], ["C'est l'histoire d'un pingouin qui respire par les fesses. Il s'assoit et il meurt.", "I'm reading a book on anti-gravity. I can't put it down."], ["Quel est le comble pour un électricien ? De ne pas être au courant.", "Why did the scarecrow win an award? He was outstanding in his field."], ["Qu'est-ce qui est jaune et qui attend ? Jonathan.", "What's orange and sounds like a parrot? A carrot."], ["Monsieur et Madame Hon ont un fils. Comment s'appelle-t-il ? Marc.", "I used to be a banker, but I lost interest."]];
    JOKES.push(["Que fait une fraise sur un cheval ? Tagada tagada.", "What do you call a bear with no teeth? A gummy bear."], ["Qu'est-ce qui est vert et qui monte et qui descend ? Un petit pois dans un ascenseur.", "Why did the cookie go to hospital? It felt crummy."], ["Pourquoi les canards ont-ils des plumes ? Pour couvrir leur derrière.", "What do you call cheese that isn't yours? Nacho cheese."], ["Comment appelle-t-on un chat tombé dans un pot de peinture le jour de Noël ? Un chat-peint de Noël.", "Why can't a bicycle stand on its own? It's two tired."]);
    const all = [...ps]; all.forEach(p => p.score = 0); let outN = 0;
    const mic = await micStart(); let round = 0;
    while (ps.length > 1) {
      round++;
      await new Promise(res => {
        screen(`<div class="card stack center"><div class="row center"><span class="tag">${T("Manche", "Round")} ${round}</span><span class="tag">${ps.map(p => p.em).join(" ")}</span></div><div class="huge">🤫</div>
          <div class="say big-t" id="jk" style="font-size:1.3rem">${T("Silence…", "Silence…")}</div><div class="meter" style="width:100%"><i id="lv" style="width:0"></i></div>
          <p class="muted">${mic ? T("Le micro écoute.", "The mic is listening.") : T("Pas de micro : soyez honnêtes.", "No mic: be honest.")}</p>${btn("laugh", "😂 " + T("Quelqu'un a ri", "Someone laughed"), "pink")}</div>`);
        let calm = 0, base = 0, done = false; const fin = () => { if (done) return; done = true; stopL(); stopJ(); res(); };
        const stopJ = every(6000, () => { const j = R(JOKES); $("#jk").textContent = j; if (!mic) speak(j); });
        const stopL = loop(dt => { if (!mic) return; const lv = mic.level(); calm += dt; if (calm < 1.5) { base = Math.max(base, lv); return; } $("#lv").style.width = lv * 100 + "%"; if (lv > Math.max(.22, base * 2.5)) { fin(); return false; } });
        on("laugh", fin);
      });
      fail(); try { speechSynthesis.cancel(); } catch (e) {}
      const who = await choose(T("QUI A FAIT ÇA ?", "WHO DID THAT?"), ps.map(pname));
      const out = ps[who]; out.score = outN++; ps = ps.filter(p => p !== out);
      await wait(T(`${esc(out.name)} est éliminé·e`, `${esc(out.name)} is out`), `<p>${T("Il reste", "Remaining")} : ${ps.map(pname).join(", ")}</p>`, T("Manche suivante (chut)", "Next round (shh)"));
    }
    if (mic) mic.stop(); ps[0].score = outN + 1;
    end(T(`${esc(ps[0].name)}, Roi du Silence`, `${esc(ps[0].name)}, King of Silence`), T("Même pas un sourire à la blague du pingouin.", "Didn't even smile at the jokes.") + podium(all, "pts"), "👑", { ps: all });
  } });

/* 44. Chasse au Trésor Absurde */
G({ n: 44, icon: "📸", mp: true, players: "2-8", name: ["Chasse au Trésor Absurde", "Absurd Scavenger Hunt"],
  pitch: ["Photographie « un objet qui a l'air déçu ». Les autres votent.", "Photograph \"an object that looks disappointed\". The others vote."],
  how: ["Chacun a 90 secondes pour trouver et photographier l'objet demandé (ou choisir une photo). Puis vote.", "Everyone has 90 seconds to find and photograph the requested object (or pick a photo). Then vote."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 8);
    const nR = LEN(1, 2, 3); const QS = sample([["un objet qui ressemble à ton prof de maths", "an object that looks like your maths teacher"], ["la chose la plus inutile de la pièce", "the most useless thing in the room"], ["un objet qui pourrait être un super-héros", "an object that could be a superhero"], ["quelque chose de rond et suspect", "something round and suspicious"], ["un objet qui a vécu des choses", "an object that has seen things"], ["le meilleur chapeau improvisé", "the best improvised hat"], ["un visage caché dans un objet", "a face hidden in an object"], ["quelque chose qui sent le dimanche", "something that smells like Sunday"], ["un objet qui a l'air déçu", "an object that looks disappointed"], ["un truc qui sent le lundi", "something that smells like Monday"], ["quelque chose de secrètement amoureux", "something secretly in love"], ["l'objet le plus fatigué de la maison", "the most tired object in the house"], ["un objet qui cache un secret", "an object hiding a secret"], ["une chose qui mériterait une médaille", "a thing that deserves a medal"]], nR);
    for (let r = 0; r < nR; r++) {
      await wait(T(`Manche ${r + 1}/${nR}`, `Round ${r + 1}/${nR}`), `<div class="banner big-t">📸 ${esc(T(QS[r]))}</div>`);
      const shots = [];
      for (const p of ps) {
        await pass(p);
        const img = await new Promise(res => {
          screen(`<div class="card stack"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><p class="big-t">📸 ${esc(T(QS[r]))}</p><div class="timer" id="tm">90</div></div>
            <label class="btn big mint" for="ph" style="text-align:center">${T("Prendre la photo", "Take the photo")}</label><input id="ph" type="file" accept="image/*" capture="environment" hidden>
            <img id="pv" alt="" hidden style="max-height:300px;object-fit:contain;border:3px solid var(--ink);border-radius:12px">${btn("ok", T("Valider", "Submit"))}</div>`);
          let url = null, done = false; const fin = () => { if (done) return; done = true; cd.stop(); res(url); };
          on("ph", e => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { const im = new Image(); im.onload = () => { const c = document.createElement("canvas"), s = Math.min(1, 640 / Math.max(im.width, im.height)); c.width = im.width * s; c.height = im.height * s; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); url = c.toDataURL("image/jpeg", .8); const pv = $("#pv"); if (pv) { pv.src = url; pv.hidden = false; } }; im.src = rd.result; }; rd.readAsDataURL(f); }, "change");
          const cd = countdown(90, "tm", fin); on("ok", fin);
        });
        shots.push({ p, img });
      }
      const ent = shots.map(s => s.img ? `<img src="${s.img}" alt="" style="width:100%;max-height:200px;object-fit:cover;border-radius:8px">` : T("(pas de photo, juste une intention)", "(no photo, just good intentions)"));
      const votes = await secretVote(ps, ent, esc(T(QS[r])), i => shots[i].p);
      shots.forEach((s, i) => s.p.score += votes[i]);
      await wait(T("Résultats", "Results"), `<div class="opts">${shots.map((s, i) => `<div class="card" style="padding:8px">${ent[i]}<b>${pname(s.p)}</b> ${"⭐".repeat(votes[i])}</div>`).join("")}</div>${scoreHtml(ps)}`);
    }
    end(T("Trésor trouvé (en quelque sorte)", "Treasure found (sort of)"), podium(ps, "⭐"), "📸", { ps });
  } });

/* 45. Météo Collective */
G({ n: 45, icon: "⛅", mp: true, players: "2-4", tag: ["Écran partagé", "Shared screen"], name: ["Météo Collective", "Group Weather"],
  pitch: ["Chacun contrôle un élément. Fabriquez la météo demandée par un client capricieux.", "Each player controls one element. Build the weather a fussy customer ordered."],
  how: ["Autour du même écran, chacun gère son curseur (vent, pluie, soleil, neige). Atteignez la commande et tenez 3 secondes ensemble. Les rafales dérèglent tout, de plus en plus souvent.", "Around the same screen, each player runs their slider (wind, rain, sun, snow). Hit the order and hold it together for 3 seconds. Gusts mess everything up, more and more often."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 4);
    const EL = [["💨", ["Vent", "Wind"]], ["🌧️", ["Pluie", "Rain"]], ["☀️", ["Soleil", "Sun"]], ["❄️", ["Neige", "Snow"]]];
    const CL = [["🧓", ["Une mamie qui veut sécher son linge… sous la neige", "A granny who wants to dry her washing… in the snow"]], ["🤵", ["Un marié qui veut de la pluie romantique", "A groom who wants romantic rain"]], ["🏄", ["Un surfeur qui veut du vent, mais pas trop", "A surfer who wants wind, but not too much"]], ["🐌", ["Un escargot qui veut « humide mais ensoleillé »", "A snail who wants \"damp but sunny\""]], ["⛄", ["Un bonhomme de neige en vacances", "A snowman on holiday"]]];
    CL.push(["🧛", ["Un vampire qui veut du soleil… mais pas trop", "A vampire who wants sun… but not too much"]], ["🐧", ["Un pingouin en voyage de noces", "A penguin on honeymoon"]], ["🌵", ["Un cactus qui a soif", "A thirsty cactus"]]);
    let ok = 0, k = 0; const nC = LEN(3, 5, 7);
    for (const [em, txt] of sample(CL, nC)) { k++;
      const target = ps.map(() => rint(1, 9) * 10);
      const won = await new Promise(res => {
        screen(`<div class="card stack"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div class="row" style="flex-wrap:nowrap"><span style="font-size:2.6rem">${em}</span><div class="say">${esc(T(txt))}</div></div><div class="timer" id="tm">25</div></div>
          ${ps.map((p, i) => `<div class="stack" style="gap:4px"><div class="row" style="justify-content:space-between"><b>${EL[i][0]} ${esc(T(EL[i][1]))} · ${pname(p)}</b><span class="tag">${T("Commande", "Order")} ${target[i]}</span></div><input type="range" id="s${i}" min="0" max="100" value="${rint(0, 100)}" style="padding:0;border:0" aria-label="${esc(T(EL[i][1]))}"><div class="meter"><i id="m${i}"></i></div></div>`).join("")}
          <span class="label">${T("Tenir 3 secondes", "Hold for 3 seconds")}</span><div class="meter"><i id="hold" style="width:0;background:var(--sun)"></i></div></div>`);
        let hold = 0, done = false;
        const cd = countdown(25, "tm", () => { if (!done) { done = true; res(false); } });
        loop(dt => {
          if (done) return false; let all = true;
          ps.forEach((p, i) => { const s = $("#s" + i); if (Math.random() < dt * (.5 + k * .1)) s.value = clamp(+s.value + rint(-25, 25), 0, 100); const d = Math.abs(+s.value - target[i]); $("#m" + i).style.width = s.value + "%"; $("#m" + i).style.background = d <= 8 ? "var(--mint)" : "var(--pink)"; if (d > 8) all = false; });
          hold = all ? hold + dt : Math.max(0, hold - dt * 2); $("#hold").style.width = hold / 3 * 100 + "%";
          if (hold >= 3) { done = true; cd.stop(); res(true); }
        });
      });
      cleanupTimers(); if (won) { ok++; yay(); } else fail();
      await wait(won ? T("Client ravi !", "Happy customer!") : T("Client furieux", "Furious customer"), `<p>${won ? T("Il laisse un pourboire en grêlons.", "He tips in hailstones.") : T("Il demande à parler au responsable du ciel.", "He wants to speak to the sky's manager.")}</p>`);
    }
    ps.forEach(p => p.score = ok);
    end(T(`${ok}/${nC} clients satisfaits`, `${ok}/${nC} happy customers`), T("Les vrais météorologues sont jaloux.", "Real forecasters are jealous."), "⛅", { ps });
  } });

/* 46. L'Imposteur Sonore */
G({ n: 46, icon: "👂", mp: true, players: "3-8", name: ["L'Imposteur Sonore", "The Sound Impostor"],
  pitch: ["Tout le monde entend le même son, sauf un joueur qui doit bluffer.", "Everyone hears the same sound, except one player who must bluff."],
  how: ["Chacun écoute le son en secret (volume bas, les autres ne doivent pas entendre). Puis chacun le décrit en un mot, à voix haute. Discussion, vote. Imposteur démasqué : +1 pour les autres. Sinon : +3 pour l'imposteur.", "Everyone listens to the sound in secret (low volume, others mustn't hear). Then each describes it in one word, out loud. Discuss, vote. Impostor caught: +1 for everyone else. Otherwise: +3 to the impostor."],
  async start(g) {
    await intro(g); const ps = await askPlayers(3, 8);
    const PAIRS = [["siren", "siren2"], ["heart", "heart2"], ["laser", "laser2"], ["bell", "bell2"], ["duck", "horn"]];
    const nR = LEN(2, 3, 5);
    for (let r = 0; r < nR; r++) {
      const [a, b] = shuffle(pick(PAIRS)); const imp = pick(ps);
      await wait(T(`Manche ${r + 1}/${nR}`, `Round ${r + 1}/${nR}`), scoreHtml(ps), T("Distribuer les sons", "Hand out the sounds"));
      for (const p of ps) {
        await pass(p, T("Écoute en secret", "Listen in secret"));
        await new Promise(res => { screen(`<div class="card stack center"><div class="huge">🎧</div>${btn("pl", "▶️ " + T("Écouter (2 fois max)", "Listen (twice max)"), "big")}${btn("dn", T("J'ai entendu", "Heard it"), "mint")}</div>`); let n = 0; on("pl", () => { if (n++ < 2) SND[p === imp ? b : a](); }); on("dn", res); });
      }
      await wait(T("Un mot chacun", "One word each"), `<p class="big-t">${T("À tour de rôle, décrivez le son en un seul mot. Puis débattez.", "In turn, describe the sound in one word. Then debate.")}</p><p>${ps.map(pname).join(" → ")}</p>`, T("Voter", "Vote"));
      const votes = await secretVote(ps, ps.map(pname), T("Qui est l'imposteur ?", "Who's the impostor?"), i => ps[i]);
      const top = Math.max(...votes); const caught = votes[ps.indexOf(imp)] === top && votes.filter(v => v === top).length === 1;
      if (caught) ps.forEach(p => p !== imp && (p.score += 1)); else imp.score += 3;
      const pr = wait(caught ? T("Imposteur démasqué !", "Impostor caught!") : T("L'imposteur s'en sort", "The impostor gets away"), `<p class="big-t">${T("C'était", "It was")} ${pname(imp)}</p><div class="row center">${btn("ra", "🔊 " + T("Son des autres", "Others' sound"), "small alt")}${btn("rb", "🔊 " + T("Son de l'imposteur", "Impostor's sound"), "small alt")}</div>${scoreHtml(ps)}`);
      on("ra", () => SND[a]()); on("rb", () => SND[b]()); await pr;
    }
    end(T("Fin de l'enquête auditive", "End of the hearing inquiry"), podium(ps, "pts"), "👂", { ps });
  } });

/* 47. Le Règlement Évolutif */
G({ n: 47, icon: "📜", mp: true, players: "2-8", name: ["Le Règlement Évolutif", "The Evolving Rulebook"],
  pitch: ["Chaque manche ajoute une règle absurde. Elles s'empilent jusqu'à l'effondrement.", "Each round adds an absurd rule. They pile up until collapse."],
  how: ["À ton tour, ajoute une règle, puis réalise le défi en respectant TOUTES les règles. Les autres jugent. 3 infractions et tu es éliminé·e.", "On your turn, add a rule, then do the challenge while obeying ALL the rules. The others judge. 3 strikes and you're out."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 8); ps.forEach(p => p.strikes = 0);
    const RULES = [["Interdit de dire « oui »", "No saying \"yes\""], ["On parle en chuchotant", "Whisper only"], ["Chaque phrase finit par « mon capitaine »", "Every sentence ends with \"captain\""], ["Interdit de montrer ses dents", "No showing your teeth"], ["On cligne de l'œil avant de parler", "Wink before speaking"], ["Il faut citer un fromage par phrase", "Mention a cheese in every sentence"], ["On parle à la troisième personne", "Speak in the third person"], ["Interdit d'utiliser la lettre « s »", "No using the letter \"s\""], ["On commence chaque phrase par « Hélas »", "Start every sentence with \"Alas\""], ["On parle avec l'accent d'un robot", "Speak like a robot"], ["Interdit de prononcer un chiffre", "No saying any number"], ["Il faut taper dans les mains après chaque phrase", "Clap after every sentence"], ["On regarde le plafond en parlant", "Look at the ceiling while talking"], ["Chaque phrase doit contenir un animal", "Every sentence needs an animal"], ["Interdit de dire « je »", "No saying \"I\""], ["On termine par une révérence", "Finish with a curtsy"]];
    const TASKS = [["Raconte ton petit-déjeuner", "Describe your breakfast"], ["Vends ce stylo imaginaire", "Sell this imaginary pen"], ["Explique les impôts à un chat", "Explain taxes to a cat"], ["Fais un discours de mariage", "Give a wedding speech"], ["Commente la météo", "Comment on the weather"], ["Présente ton meilleur ami", "Introduce your best friend"], ["Raconte un film sans le nommer", "Tell a film's plot without naming it"], ["Excuse-toi auprès de la plante", "Apologise to the houseplant"], ["Fais la pub d'une chaussette", "Advertise a sock"], ["Explique comment faire des pâtes", "Explain how to cook pasta"], ["Demande une augmentation", "Ask for a pay rise"], ["Décris ton pire voyage", "Describe your worst trip"]];
    const book = []; let turn = 0;
    while (ps.filter(p => p.strikes < 3).length > 1 && turn < LEN(10, 16, 24)) {
      const alive = ps.filter(p => p.strikes < 3); const p = alive[turn % alive.length]; turn++;
      await pass(p, T("Ajoute une règle", "Add a rule"));
      const sug = sample(RULES.filter(r => !book.includes(T(r))), 3);
      const k = await choose(T("Quelle règle ajoutes-tu ?", "Which rule do you add?"), sug.map(r => esc(T(r))).concat([T("✍️ La mienne", "✍️ My own")]));
      book.push(k < sug.length ? T(sug[k]) : await ask(T("Ta règle absurde", "Your absurd rule"), T("Il faut miauler avant chaque mot", "Meow before every word"), 40));
      const pr = wait(`🎤 ${pname(p)} : ${esc(R(TASKS))}`, `<p>${T("30 secondes, à voix haute, en respectant :", "30 seconds, out loud, obeying:")}</p><ol style="text-align:left;font-weight:700">${book.map(r => `<li>${esc(r)}</li>`).join("")}</ol><div class="row center"><div class="timer" id="tm">30</div></div>`, T("Fini, on juge", "Done, judge"));
      const cd = countdown(30, "tm", () => beep(200, .4)); await pr; cd.stop();
      let broke = 0; const judges = ps.filter(o => o !== p);
      for (const j of judges) { await pass(j, T("Juge en secret", "Judge in secret")); broke += await choose(T(`${esc(p.name)} a-t-il respecté toutes les règles ?`, `Did ${esc(p.name)} obey all the rules?`), ["👍 " + T("Oui", "Yes"), "👎 " + T("Non, infraction", "No, strike")]); }
      if (broke > judges.length / 2) { p.strikes++; fail(); } else { p.score += book.length; yay(); }
      await wait(T("Verdict", "Verdict"), `<div class="list">${ps.map(o => `<div class="kv"><span>${pname(o)}</span><span>${"❌".repeat(o.strikes)} · ${o.score} pts</span></div>`).join("")}</div>`);
    }
    end(T(`Effondrement après ${book.length} règles`, `Collapse after ${book.length} rules`), podium(ps, "pts"), "📜", { ps });
  } });

/* 48. Bourse aux Rumeurs */
G({ n: 48, icon: "📈", mp: true, players: "3-8", name: ["Bourse aux Rumeurs", "The Rumour Exchange"],
  pitch: ["Lancez de fausses rumeurs sur les objets du salon. Leur cote monte ou s'écroule.", "Start fake rumours about objects in the room. Their value rises or crashes."],
  how: ["Chacun écrit une rumeur sur un objet de la pièce. À chaque séance, tout le monde mise sur les rumeurs des autres. Un flash info secoue le marché à chaque séance. L'auteur touche la cote finale de sa rumeur.", "Everyone writes a rumour about an object in the room. Each session, everybody bets on the others' rumours. A news flash shakes the market each session. Authors earn their rumour's final price."],
  async start(g) {
    await intro(g); const ps = await askPlayers(3, 8);
    const rum = [];
    for (const p of ps) { await pass(p); rum.push({ p, text: await ask(T("Ta rumeur sur un objet de la pièce", "Your rumour about an object in the room"), T("La lampe est un agent double", "The lamp is a double agent"), 60), price: 100 }); }
    const NEWS = [["Un témoin confirme !", "A witness confirms!", 40], ["Démenti officiel.", "Official denial.", -35], ["Un influenceur en parle.", "An influencer mentions it.", 25], ["L'objet refuse de commenter.", "The object declines to comment.", 10], ["Photo floue publiée.", "Blurry photo leaked.", 30], ["Le chat a démenti.", "The cat denied it.", -20], ["Enquête ouverte.", "Investigation opened.", 15], ["Tout le monde s'en fiche.", "Nobody cares.", -45]];
    const nS = LEN(1, 2, 3);
    for (let s = 1; s <= nS; s++) {
      for (const p of ps) {
        await pass(p, T(`Séance ${s}/${nS}`, `Session ${s}/${nS}`));
        for (const r of rum.filter(r => r.p !== p)) { const k = await choose(`📰 « ${esc(r.text)} »`, ["📈 " + T("J'achète", "Buy"), "😐 " + T("Je garde", "Hold"), "📉 " + T("Je vends tout", "Sell everything")], `<p><span class="tag">${T("Cote", "Price")} ${r.price}</span></p>`); r.price = Math.max(1, r.price + [30, 0, -25][k]); }
      }
      const r = pick(rum), n = pick(NEWS); r.price = Math.max(1, r.price + n[2]);
      await wait(T(`Clôture de la séance ${s}`, `Session ${s} closes`), `<div class="banner">⚡ « ${esc(r.text)} » : ${T(n[0], n[1])}</div><div class="list">${rum.map(x => `<div class="kv"><span>${esc(x.text)}</span><b>${x.price} 🪙</b></div>`).join("")}</div>`);
    }
    rum.forEach(r => r.p.score = r.price);
    end(T("Krach final", "Final crash"), podium(ps, "🪙"), "📈", { ps });
  } });

/* 49. Le Cuisinier Aveugle */
G({ n: 49, icon: "👨‍🍳", mp: true, players: "3-8", name: ["Le Cuisinier Aveugle", "The Blind Chef"],
  pitch: ["Le chef compose une recette avec les ingrédients absurdes envoyés en secret.", "The chef makes a recipe from absurd ingredients sent in secret."],
  how: ["Chaque commis envoie un ingrédient en secret. Le chef découvre la liste et écrit le nom du plat et la recette. Tout le monde note de 1 à 5. Le chef tourne.", "Each kitchen hand secretly sends an ingredient. The chef discovers the list and writes the dish name and recipe. Everyone rates it 1 to 5. The chef rotates."],
  async start(g) {
    await intro(g); const ps = await askPlayers(3, 8);
    ps.forEach(p => p.score = 0);
    for (const chef of ps.slice(0, LEN(2, 3, ps.length))) {
      const ing = [];
      for (const p of ps.filter(p => p !== chef)) { await pass(p, T(`Ingrédient secret pour ${esc(chef.name)}`, `Secret ingredient for ${esc(chef.name)}`)); ing.push(await ask(T("Ton ingrédient absurde", "Your absurd ingredient"), T("Une larme de licorne", "A unicorn tear"), 30)); }
      await pass(chef, T("Au fourneau !", "To the stove!"));
      const dish = await ask(T("Nom du plat et recette", "Dish name and recipe"), T("Le Gratin du Mardi : mélanger la larme de licorne avec…", "Tuesday Bake: mix the unicorn tear with…"), 90, `<div class="banner">🧺 ${ing.map(esc).join(" · ")}</div>`);
      await wait(T(`Le plat de ${esc(chef.name)}`, `${esc(chef.name)}'s dish`), `<div class="banner">🧺 ${ing.map(esc).join(" · ")}</div><div class="say big-t" style="font-size:1.2rem">🍽️ ${esc(dish)}</div>`, T("Goûter", "Taste"));
      let sum = 0; const tasters = ps.filter(p => p !== chef);
      for (const t of tasters) { await pass(t, T("Dégustation", "Tasting")); sum += 1 + await choose(T("Ta note", "Your rating"), ["⭐", "⭐⭐", "⭐⭐⭐", "⭐⭐⭐⭐", "⭐⭐⭐⭐⭐"]); }
      chef.score = Math.round(sum / tasters.length * 10) / 10;
      await wait(`${chef.score} / 5`, `<p>${R([["Le guide gastronomique a fait un malaise.", "The food critic fainted."], ["Personne n'a été hospitalisé. C'est un succès.", "Nobody went to hospital. A success."]])}</p>`);
    }
    end(T("Le meilleur chef aveugle", "Best blind chef"), podium(ps, "/5"), "👨‍🍳", { ps });
  } });

/* 50. Élection du Pire Super-Héros */
G({ n: 50, icon: "🦸", mp: true, players: "2-8", name: ["Élection du Pire Super-Héros", "Worst Superhero Election"],
  pitch: ["Deux pouvoirs tirés au sort. Crée ton héros et fais campagne.", "Two random powers. Create your hero and campaign."],
  how: ["Chacun reçoit deux pouvoirs, invente un nom et un slogan, puis lit son discours de campagne. Vote secret.", "Everyone gets two powers, invents a name and a slogan, then reads their campaign speech. Secret vote."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 8);
    const POW = [["parle aux grille-pains", "talks to toasters"], ["invisible le jeudi", "invisible on Thursdays"], ["vole à 3 km/h", "flies at 2 mph"], ["transforme l'eau en eau tiède", "turns water lukewarm"], ["sait toujours où est la télécommande", "always knows where the remote is"], ["rétrécit quand on le complimente", "shrinks when complimented"], ["éternue des confettis", "sneezes confetti"], ["comprend les pigeons, mais ils sont méchants", "understands pigeons, but they're rude"], ["peut arrêter le temps pendant 0,2 seconde", "can stop time for 0.2 seconds"], ["super-force, seulement contre les bocaux", "super strength, only on jars"], ["voit à travers les sacs de courses", "sees through shopping bags"], ["devient très fort quand il pleut un mardi", "gets super strong when it rains on a Tuesday"], ["parle couramment le fax", "speaks fluent fax"], ["peut faire léviter une seule cuillère", "can levitate exactly one spoon"], ["se téléporte, mais seulement dans sa cuisine", "teleports, but only into their kitchen"], ["immunisé contre les spoilers", "immune to spoilers"], ["devine le mot de passe Wi-Fi de n'importe qui", "can guess anyone's Wi-Fi password"], ["a une cape qui fait aussi grille-pain", "has a cape that's also a toaster"], ["vole, mais uniquement en marche arrière", "flies, but only backwards"], ["fait pousser des moustaches aux méchants", "makes villains grow moustaches"]];
    const nR = LEN(1, 2, 3); const log = [];
    for (let r = 0; r < nR; r++) {
    const answers = [];
    for (const p of ps) { const [a, b] = sample(POW, 2); await pass(p); const t = await ask(T("Nom du héros + slogan", "Hero name + slogan"), T("Capitaine Tiédeur : « Ni chaud ni froid, mais là »", "Captain Lukewarm: \"Neither hot nor cold, but here\""), 75, `<div class="banner">⚡ ${esc(T(a))} · ${esc(T(b))}</div>`); answers.push({ p, text: `[${T(a)} + ${T(b)}] ${t}` }); }
    await wait(T("Meeting de campagne", "Campaign rally"), `<p>${T("Chaque candidat lit son nom et son slogan avec la plus grande conviction.", "Each candidate reads their name and slogan with total conviction.")}</p>${answers.map(a => `<div class="say"><b>${pname(a.p)}</b> ${esc(a.text)}</div>`).join("")}`, T("Aux urnes !", "To the polls!"));
    const { votes } = await answerRound(ps, answers, T("Pour quel héros votes-tu ?", "Which hero gets your vote?"));
    answers.forEach((a, i) => log.push({ p: a.p, text: a.text, v: votes[i] }));
    await wait(T(`Résultats de l'élection ${r + 1}/${nR}`, `Election ${r + 1}/${nR} results`), resultsList(answers, votes) + scoreHtml(ps));
    }
    end(T("Élu·e pire super-héros", "Elected worst superhero"), podium(ps, "⭐") + awards(ps, log), "🦸", { ps });
  } });

/* 51. Le Débat Sans Sujet */
G({ n: 51, icon: "🗣️", mp: true, players: "3-8", name: ["Le Débat Sans Sujet", "The Debate Without a Topic"],
  pitch: ["Deux joueurs débattent avec passion. Le public ne découvre le sujet qu'à la fin.", "Two players debate passionately. The audience only learns the topic at the end."],
  how: ["Les deux débatteurs voient le sujet en secret et débattent 60 s sans jamais le nommer. Le public devine. Les débatteurs marquent si le public se trompe, le public marque s'il trouve.", "The two debaters see the topic in secret and argue for 60 s without naming it. The audience guesses. Debaters score if the audience is wrong; audience members score if right."],
  async start(g) {
    await intro(g); const ps = await askPlayers(3, 8);
    const TOP = [["Faut-il mettre du ketchup sur les pâtes ?", "Should you put ketchup on pasta?"], ["Les pigeons sont-ils des espions ?", "Are pigeons spies?"], ["La chaussette gauche est-elle supérieure ?", "Is the left sock superior?"], ["Faut-il interdire les lundis ?", "Should Mondays be banned?"], ["Le canapé est-il un lit qui a abandonné ?", "Is a sofa a bed that gave up?"], ["Les chats devraient-ils voter ?", "Should cats vote?"], ["La pizza à l'ananas est-elle un crime ?", "Is pineapple pizza a crime?"], ["Faut-il dire bonjour aux plantes ?", "Should you say hello to plants?"], ["Le dimanche soir est-il le pire moment de la semaine ?", "Is Sunday evening the worst time of the week?"], ["Les escaliers sont-ils une arnaque ?", "Are stairs a scam?"], ["Faut-il applaudir quand l'avion atterrit ?", "Should you clap when the plane lands?"], ["Les pantoufles sont-elles des chaussures ?", "Are slippers shoes?"], ["Les céréales, c'est une soupe ?", "Is cereal a soup?"], ["Faut-il répondre aux mails le week-end ?", "Should you answer emails at the weekend?"], ["Les nains de jardin ont-ils une vie secrète ?", "Do garden gnomes have a secret life?"], ["Le hot-dog est-il un sandwich ?", "Is a hot dog a sandwich?"]];
    const nR = LEN(2, 3, 5);
    for (let r = 0; r < nR; r++) {
      const [d1, d2] = shuffle(ps); const topic = pick(TOP); const decoys = sample(TOP.filter(t => t !== topic), 3);
      for (const [d, side] of [[d1, T("POUR", "FOR")], [d2, T("CONTRE", "AGAINST")]]) { await pass(d, T("Débatteur", "Debater")); await wait(`${T("Tu es", "You're")} ${side}`, `<div class="banner big-t">🤫 ${esc(T(topic))}</div><p>${T("Ne prononce jamais le sujet !", "Never say the topic!")}</p>`, T("Compris", "Got it")); }
      const pr = wait(T("DÉBAT !", "DEBATE!"), `<p class="big-t">${pname(d1)} (${T("pour", "for")}) vs ${pname(d2)} (${T("contre", "against")})</p><div class="row center"><div class="timer" id="tm">60</div></div>`, T("Fin du débat", "End debate"));
      const cd = countdown(60, "tm", () => beep(200, .5)); await pr; cd.stop();
      const opts = shuffle([topic, ...decoys]); let wrong = 0;
      for (const a of ps.filter(p => p !== d1 && p !== d2)) { await pass(a, T("Devine le sujet", "Guess the topic")); const k = await choose(T("C'était quoi le sujet ?", "What was the topic?"), opts.map(o => esc(T(o)))); if (opts[k] === topic) a.score += 2; else wrong++; }
      d1.score += wrong; d2.score += wrong;
      await wait(T("Le sujet était…", "The topic was…"), `<div class="banner big-t">${esc(T(topic))}</div>${scoreHtml(ps)}`);
    }
    end(T("Le débat est clos (sans conclusion)", "Debate closed (no conclusion)"), podium(ps, "pts"), "🗣️", { ps });
  } });

/* 52. Mime Infernal */
G({ n: 52, icon: "🤹", mp: true, players: "3-8", name: ["Mime Infernal", "Infernal Charades"],
  pitch: ["Tu mimes un mot, mais il change toutes les 10 secondes sans prévenir.", "You mime a word, but it changes every 10 seconds without warning."],
  how: ["Le mimeur tient l'appareil caché. Le mot change en silence toutes les 10 s : surveille l'écran ! Quand quelqu'un trouve le mot affiché, tape « Trouvé » et choisis qui. 60 s par mimeur.", "The mime keeps the device hidden. The word silently changes every 10 s: watch the screen! When someone guesses the word shown, tap \"Got it\" and pick who. 60 s per mime."],
  async start(g) {
    await intro(g); const ps = await askPlayers(3, 8);
    const WD = [["Pingouin", "Penguin"], ["Aspirateur", "Vacuum"], ["Mariage", "Wedding"], ["Dentiste", "Dentist"], ["Volcan", "Volcano"], ["Karaoké", "Karaoke"], ["Spaghetti", "Spaghetti"], ["Pompier", "Firefighter"], ["Escargot", "Snail"], ["Yoga", "Yoga"], ["Licorne", "Unicorn"], ["Tondeuse", "Lawnmower"], ["Fantôme", "Ghost"], ["Surf", "Surfing"], ["Kangourou", "Kangaroo"], ["Chef d'orchestre", "Conductor"], ["Astronaute", "Astronaut"], ["Jardinier", "Gardener"], ["Bowling", "Bowling"], ["Hamster", "Hamster"], ["Coiffeur", "Hairdresser"], ["Pieuvre", "Octopus"], ["Dragon", "Dragon"], ["Selfie", "Selfie"], ["Sumo", "Sumo"], ["Ascenseur", "Lift"], ["Moustique", "Mosquito"], ["Cow-boy", "Cowboy"], ["Barbe à papa", "Candy floss"], ["Pirate", "Pirate"]];
    const mt = LEN(45, 60, 60); const order = S.len === 2 ? [...ps, ...ps] : ps;
    for (const m of order) {
      await pass(m, T("Tu mimes. Cache l'écran.", "You're miming. Hide the screen."));
      await new Promise(res => {
        screen(`<div class="card stack center"><div class="row center"><div class="timer" id="tm">${mt}</div><span class="tag">${pname(m)} · ${m.score}</span></div><p class="huge" id="w" style="font-size:clamp(2.2rem,10vw,4.5rem)">${esc(R(WD))}</p>
          <div class="row center">${btn("got", "✅ " + T("Trouvé", "Got it"), "big mint")}${btn("skip", T("Passer", "Skip"), "alt")}</div><div class="row center" id="who" hidden>${ps.filter(p => p !== m).map(p => `<button class="btn small" data-p="${ps.indexOf(p)}">${pname(p)}</button>`).join("")}</div></div>`);
        const nw = () => { const w = $("#w"); if (w) w.textContent = R(WD); };
        every(10000, nw);
        on("got", () => { $("#who").hidden = false; });
        on("skip", nw);
        onAll("[data-p]", el => { ps[+el.dataset.p].score += 1; m.score += 1; boing(); $("#who").hidden = true; nw(); });
        countdown(mt, "tm", res);
      });
      cleanupTimers(); await wait(T("Temps écoulé", "Time's up"), scoreHtml(ps));
    }
    end(T("Rideau sur le mime", "Curtain falls on the mime"), podium(ps, "pts"), "🤹", { ps });
  } });

/* 53. Agence de Voyage Pourrie */
G({ n: 53, icon: "🧳", mp: true, players: "2-8", name: ["Agence de Voyage Pourrie", "The Rotten Travel Agency"],
  pitch: ["Vends une destination inventée. Les autres réservent.", "Sell a made-up holiday. The others book."],
  how: ["Le jeu impose un lieu absurde. Chacun écrit son annonce de séjour. Chaque réservation reçue rapporte 1 point.", "The game sets an absurd location. Everyone writes their holiday ad. Each booking received is worth 1 point."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 8);
    const nR = LEN(2, 3, 4); const PL = sample([["dans une machine à laver (essorage inclus)", "inside a washing machine (spin cycle included)"], ["sur le toit d'un bus", "on top of a bus"], ["dans la boîte à gants", "in the glove box"], ["au rayon surgelés", "in the frozen food aisle"], ["dans une réunion qui aurait pu être un mail", "in a meeting that could have been an email"], ["sur un parking de supermarché", "in a supermarket car park"], ["dans un frigo", "inside a fridge"], ["sur un rond-point", "on a roundabout"], ["dans la poche d'un kangourou", "in a kangaroo's pouch"], ["au fond d'une piscine municipale", "at the bottom of a public pool"], ["dans un embouteillage", "in a traffic jam"], ["sous le lit de Mamie", "under Grandma's bed"]], nR);
    await writeVote(g, ps, nR, r => ({ banner: `🧳 ${T("Séjour", "Holiday")} ${esc(T(PL[r - 1]))}`, title: T(`Ton annonce : séjour ${esc(T(PL[r - 1]))}`, `Your ad: holiday ${esc(T(PL[r - 1]))}`), ph: T("Week-end romantique tout compris, vue imprenable sur le beurre…", "Romantic all-inclusive weekend, stunning butter views…"), sec: 60, voteTitle: T("Tu réserves lequel ?", "Which one do you book?") }));
  } });
