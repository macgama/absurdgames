"use strict";
/* Jeux 81 à 86 (solo) */

/* 81. Le Videur des Légumes : laisser entrer ou non selon des règles qui s'empilent */
G({ n: 81, icon: "🥕", unit: ["clients", "guests"], stars: [14, 24, 34],
  name: ["Le Videur des Légumes", "The Vegetable Bouncer"],
  pitch: ["Tu es videur au club le plus sélect du potager. Le règlement s'allonge toute la soirée.", "You're the bouncer at the vegetable patch's most exclusive club. The rules get longer all night."],
  how: ["Un client se présente. S'il respecte TOUTES les règles affichées, fais-le entrer ✅ (ou flèche droite), sinon ❌ dehors (flèche gauche). Une nouvelle règle s'ajoute régulièrement. Une erreur coûte 4 secondes. 60 secondes.", "A guest shows up. If it follows ALL the rules shown, let it in ✅ (or right arrow), otherwise ❌ kick it out (left arrow). A new rule is added regularly. A mistake costs 4 seconds. 60 seconds."],
  async start(g) {
    await intro(g);
    const maxR = L(2, 3, 3, 4, 5), every = L(9, 8, 7, 6, 6);
    const KIND = [["🥦", 1, 0, 0], ["🥒", 1, 0, 0], ["🥬", 1, 0, 0], ["🫑", 1, 0, 0], ["🥕", 0, 0, 1], ["🥔", 0, 0, 1], ["🧅", 0, 0, 1], ["🍆", 0, 0, 0], ["🌽", 0, 0, 0], ["🍅", 0, 1, 0], ["🍎", 0, 1, 0], ["🍌", 0, 1, 0], ["🍓", 0, 1, 0], ["🍐", 1, 1, 0], ["🥝", 1, 1, 0], ["🍋", 0, 1, 0]];
    const ACC = ["", "", "🎩", "🕶️", "🎀"];
    const RULES = [
      { id: "hat", t: ["Pas de chapeau 🎩", "No hats 🎩"], ok: v => v.a !== "🎩" },
      { id: "sun", t: ["Lunettes de soleil 🕶️ obligatoires", "Sunglasses 🕶️ required"], ok: v => v.a === "🕶️" },
      { id: "green", t: ["Seulement les verts 💚", "Green ones only 💚"], ok: v => v.k[1] === 1 },
      { id: "fruit", t: ["Interdit aux fruits 🚫🍎", "No fruit allowed 🚫🍎"], ok: v => v.k[2] === 0 },
      { id: "root", t: ["Pas de légumes-racines (dress code)", "No root vegetables (dress code)"], ok: v => v.k[3] === 0 },
      { id: "bow", t: ["Pas de nœud 🎀, c'est vulgaire", "No bows 🎀, they're tacky"], ok: v => v.a !== "🎀" },
      { id: "pair", t: ["Les groupes de 2 seulement", "Groups of 2 only"], ok: v => v.n === 2 }];
    let rules = [], seen = 0, good = 0, over = false, guest = null;
    screen(`<div class="card stack center">
      <div class="row" style="justify-content:space-between;width:100%;flex-wrap:nowrap">${hud([["🚪", "sc", 0]])}<div class="timer" id="tm">60</div></div>
      <div class="banner" id="rl" style="width:100%;box-sizing:border-box;text-align:left"></div>
      <div class="arena" id="ar" style="width:100%;box-sizing:border-box;height:200px;display:grid;place-items:center;background:linear-gradient(#2b2140,#5a2d6b)"><div id="gs" style="font-size:5rem;position:relative;line-height:1"></div></div>
      <div class="row center" style="width:100%;flex-wrap:nowrap">${btn("no", "❌ " + T("Dehors", "Out"), "big pink")}${btn("yes", "✅ " + T("Entre", "In"), "big mint")}</div>
      <div class="say" id="say">🕴️ ${T("« Le patron a dit : pas de tenue de potager. »", "\"The boss said: no vegetable-patch attire.\"")}</div></div>`);
    const addRule = () => { const left = RULES.filter(r => !rules.includes(r)); if (!left.length || rules.length >= maxR) return; const r = pick(left); rules.push(r); beep(500, .12, "square"); say(`📜 ${T("Nouvelle règle", "New rule")} : ${T(r.t)}`); drawRules(); };
    const drawRules = () => { $("#rl").innerHTML = `📜 ${rules.map(r => T(r.t)).join("<br>📜 ")}`; };
    const ok = v => rules.every(r => r.ok(v));
    const newGuest = () => {
      const want = Math.random() < .5; let v, tries = 0;
      do { v = { k: pick(KIND), a: pick(ACC), n: Math.random() < .3 ? 2 : 1 }; tries++; } while (tries < 60 && ok(v) !== want);
      guest = v; const face = v.k[0] + (v.a ? `<span style="position:absolute;left:50%;top:-.35em;transform:translateX(-50%);font-size:.55em">${v.a}</span>` : "");
      $("#gs").innerHTML = v.n === 2 ? `<span style="position:relative;display:inline-block">${face}</span><span style="position:relative;display:inline-block">${face}</span>` : `<span style="position:relative;display:inline-block">${face}</span>`;
    };
    const judge = letIn => {
      if (over || !guest) return; seen++;
      if (letIn === ok(guest)) { good++; setT("sc", good); beep(letIn ? 760 : 420, .06, "triangle"); }
      else { cd.add(-4); fail(); const broken = rules.find(r => !r.ok(guest)); say(letIn ? `🙅 ${T("Il ne respectait pas", "It broke")} : ${broken ? T(broken.t) : "?"} -4 s` : `😤 ${T("Ce client était parfait. Il appelle son avocat (une asperge).", "That guest was perfect. It's calling its lawyer (an asparagus).")} -4 s`); }
      if (seen % every === 0) addRule();
      newGuest();
    };
    on("yes", () => judge(true)); on("no", () => judge(false));
    keys({ ArrowRight: v => v && judge(true), ArrowLeft: v => v && judge(false) });
    swipe($("#ar"), d => d === "R" ? judge(true) : d === "L" ? judge(false) : 0);
    const cd = countdown(60, "tm", () => { over = true; soloEnd(pl(good, ["bonne décision", "bonnes décisions"], ["right call", "right calls"]), good, [14, 24, 34], [["Videur en stage", "Trainee bouncer"], ["Portier du potager", "Patch doorman"], ["Physionomiste des légumes", "Vegetable face-checker"], ["Cerbère du Club Végétal", "Cerberus of the Veg Club"]], `📜 ${pl(rules.length, ["règle en vigueur", "règles en vigueur"], ["rule in force", "rules in force"])}. ${T("La soirée était nulle, mais très sélecte.", "The party was rubbish, but very exclusive.")}`, "🕴️"); });
    addRule(); newGuest(); say("🕴️ " + T("Lis bien les règles. Elles vont s'empiler.", "Read the rules carefully. They will pile up."));
  } });

/* 82. La Pizza Équitable : couper des parts égales */
G({ n: 82, icon: "🍕", unit: ["%", "%"], stars: [70, 82, 90],
  name: ["La Pizza Équitable", "The Fair Pizza"],
  pitch: ["Ta famille exige des parts parfaitement égales. Le couteau, lui, tourne tout seul.", "Your family demands perfectly equal slices. The knife spins by itself."],
  how: ["Le couteau tourne autour de la pizza. Tape (ou Espace) pour couper à l'endroit indiqué. Fais le nombre de coupes demandé. Ton score est l'équité : la plus petite part comparée à la plus grande. 5 pizzas, on fait la moyenne. Au niveau 4, le couteau change de vitesse.", "The knife spins around the pizza. Tap (or Space) to cut where it points. Make the requested number of cuts. Your score is fairness: the smallest slice compared with the biggest. 5 pizzas, averaged. From level 4 the knife changes speed."],
  async start(g) {
    await intro(g);
    const spd = L(1.2, 1.4, 1.6, 1.8, 2), jerk = S.level >= 4, rev = S.level >= 5;
    const FAM = [["Tonton qui mesure au rapporteur", "Uncle with a protractor"], ["La cousine avocate", "The lawyer cousin"], ["Le chien (il compte aussi)", "The dog (it counts too)"], ["Mamie qui dit « non non, rien pour moi »", "Grandma who says \"no no, nothing for me\""], ["Les jumeaux jaloux", "The jealous twins"]];
    let total = 0; const log = [];
    for (let r = 1; r <= 5; r++) {
      const P = L(3, pick([3, 4]), pick([4, 5]), pick([4, 5]), pick([5, 6]));
      screen(`<div class="card stack center">${hud([["🍕", "nb", `${r}/5`], ["✂️", "ct", `0/${P}`]])}
        <div class="banner">👪 ${T(FAM[r - 1])} : ${T(`${P} parts égales !`, `${P} equal slices!`)}</div>
        <div class="arena" id="ar" style="width:100%;box-sizing:border-box;aspect-ratio:1;width:100%;max-width:420px;padding:0;background:#ffe9d6"><canvas id="cv"></canvas></div>
        ${btn("cut", "🔪 " + T("Couper", "Cut"), "big mint")}</div>`);
      const cv = $("#cv"), ctx = cv.getContext("2d"), W = 500; cv.width = W; cv.height = W; const C = W / 2, R0 = W * .4;
      const tops = Array.from({ length: 14 }, () => [Math.random() * Math.PI * 2, Math.random() * R0 * .85, pick(["🍄", "🫒", "🍅", "🌶️", "🧀"])]);
      const cuts = [];
      const fair = await new Promise(res => {
        let a = Math.random() * 7, v = spd * (rev && Math.random() < .5 ? -1 : 1), done = false;
        const cut = () => { if (done) return; cuts.push(((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)); beep(700, .05, "square"); setT("ct", `${cuts.length}/${P}`); if (cuts.length >= P) { done = true; after(500, () => { const s = [...cuts].sort((x, y) => x - y); const parts = s.map((x, i) => ((i + 1 < s.length ? s[i + 1] : s[0] + Math.PI * 2) - x)); res(Math.round(Math.min(...parts) / Math.max(...parts) * 100)); }); } };
        on("cut", cut); cv.addEventListener("pointerdown", e => { e.preventDefault(); cut(); }); keys({ " ": d => d && cut() });
        loop(dt => {
          if (!done) { if (jerk && Math.random() < dt * 1.2) v = Math.sign(v) * spd * (0.5 + Math.random()); if (rev && Math.random() < dt * .3) v = -v; a += v * dt; }
          ctx.fillStyle = "#ffe9d6"; ctx.fillRect(0, 0, W, W);
          ctx.fillStyle = "#e8a14e"; ctx.beginPath(); ctx.arc(C, C, R0 + 14, 0, 7); ctx.fill(); ctx.fillStyle = "#e84a2f"; ctx.beginPath(); ctx.arc(C, C, R0, 0, 7); ctx.fill();
          ctx.fillStyle = "rgba(255,230,140,.9)"; for (let k = 0; k < 18; k++) { ctx.beginPath(); ctx.arc(C + Math.cos(k * 2.3) * R0 * .6 * ((k % 5) / 5 + .2), C + Math.sin(k * 2.3) * R0 * .6 * ((k % 5) / 5 + .2), 26, 0, 7); ctx.fill(); }
          tops.forEach(([ta, tr, e]) => emo(ctx, e, C + Math.cos(ta) * tr, C + Math.sin(ta) * tr, 30));
          ctx.strokeStyle = "#2a1a1f"; ctx.lineWidth = 5; cuts.forEach(c => { ctx.beginPath(); ctx.moveTo(C, C); ctx.lineTo(C + Math.cos(c) * (R0 + 14), C + Math.sin(c) * (R0 + 14)); ctx.stroke(); });
          if (!done) { ctx.strokeStyle = "rgba(42,26,31,.5)"; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(C, C); ctx.lineTo(C + Math.cos(a) * (R0 + 14), C + Math.sin(a) * (R0 + 14)); ctx.stroke(); ctx.setLineDash([]); ctx.save(); ctx.translate(C + Math.cos(a) * (R0 + 34), C + Math.sin(a) * (R0 + 34)); ctx.rotate(a + Math.PI / 2); emo(ctx, "🔪", 0, 0, 42); ctx.restore(); }
          if (done) return false;
        });
      });
      total += fair; log.push(fair);
      fair >= 85 ? yay() : fair >= 60 ? beep(600, .1) : fail();
      await wait(T(`Équité : ${fair} %`, `Fairness: ${fair}%`), `<div class="huge">${fair >= 85 ? "😇" : fair >= 60 ? "🤨" : "😡"}</div><p class="muted">${fair >= 85 ? T("Personne ne proteste. Du jamais vu.", "Nobody complains. Unheard of.") : fair >= 60 ? T("Quelqu'un compare les parts à la lumière.", "Someone holds the slices up to the light.") : T("Dispute générale. Le chien a pris la plus grosse.", "Full-blown row. The dog took the biggest one.")}</p>`);
    }
    const s = Math.round(total / 5);
    soloEnd(T(`${s} % d'équité`, `${s}% fairness`), s, [70, 82, 90], [["Découpeur·se anarchique", "Anarchic slicer"], ["Partageur·se approximatif·ve", "Rough sharer"], ["Géomètre de la pizza", "Pizza geometer"], ["Juge Suprême des Parts", "Supreme Slice Judge"]], "🍕 " + log.map(x => x + " %").join(" · "), "🍕");
  } });

/* 83. Le Parking de Soucoupes : atterrir en douceur */
G({ n: 83, icon: "🛸", unit: ["atterrissages", "landings"], stars: [3, 6, 10],
  name: ["Le Parking de Soucoupes", "Flying Saucer Parking"],
  pitch: ["Un extraterrestre passe son permis. Il doit se garer sur le parking du supermarché.", "An alien is taking its driving test. It has to park at the supermarket."],
  how: ["Maintiens 🔥 (ou flèche haut) pour freiner la chute, ⬅️ ➡️ pour te décaler. Pose-toi doucement sur la place 🅿️ : trop vite et c'est le crash. Le carburant est limité. Chaque atterrissage réussi remplit un peu le réservoir et la place suivante est plus difficile.", "Hold 🔥 (or up arrow) to slow your fall, ⬅️ ➡️ to drift sideways. Land gently on the 🅿️ spot: too fast and you crash. Fuel is limited. Each successful landing refills the tank a bit, and the next spot is harder."],
  async start(g) {
    await intro(g);
    const G0 = L(70, 85, 100, 115, 130), maxV = L(110, 100, 90, 80, 72), windM = L(0, 0, 20, 35, 50), padMove = S.level >= 4;
    screen(`<div class="card stack center">${hud([["🅿️", "sc", 0], ["⛽", "fu", "100"]])}${arenaHtml(440, "#120f2a")}
      <div class="row center" style="width:100%;flex-wrap:nowrap"><button class="btn big alt" id="lf" style="flex:1;touch-action:none">⬅️</button><button class="btn big" id="up" style="flex:1.4;touch-action:none">🔥</button><button class="btn big alt" id="rt" style="flex:1;touch-action:none">➡️</button></div>
      <div class="say" id="say">👽 ${T("« Le moniteur dit : doucement sur les cratères. »", "\"The instructor says: easy on the craters.\"")}</div></div>`);
    const { ctx, W, H } = canvasSetup();
    let s, pad, fuel = 100, landed = 0, over = false, kU = 0, kL = 0, kR = 0, wind = 0, pause = 0, tm = 0;
    const hold = (id, set) => { const b = $(id); b.addEventListener("pointerdown", e => { e.preventDefault(); set(1); }); ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, () => set(0))); };
    hold("#up", v => kU = v); hold("#lf", v => kL = v); hold("#rt", v => kR = v);
    keys({ ArrowUp: v => kU = v ? 1 : 0, " ": v => kU = v ? 1 : 0, ArrowLeft: v => kL = v ? 1 : 0, ArrowRight: v => kR = v ? 1 : 0 });
    const round = () => { const w = Math.max(70, 160 - landed * 12); pad = { x: rint(w / 2 + 20, W - w / 2 - 20), w, y: H - 40 - rint(0, 80), dir: 1 }; s = { x: W / 2, y: Math.max(60, pad.y - 340), vx: windM ? rint(-30, 30) : 0, vy: 20 }; wind = windM ? rint(-windM, windM) : 0; };
    round();
    loop(dt => {
      tm += dt;
      if (!over && pause <= 0) {
        const thr = kU && fuel > 0;
        s.vy += (G0 - (thr ? 230 : 0)) * dt; s.vx += ((fuel > 0 ? (kR - kL) * 120 : 0) + wind) * dt;
        if (thr) fuel = Math.max(0, fuel - dt * 14); if ((kL || kR) && fuel > 0) fuel = Math.max(0, fuel - dt * 5);
        s.x += s.vx * dt; s.y += s.vy * dt; if (s.x < 30 || s.x > W - 30) { s.vx *= -.5; s.x = clamp(s.x, 30, W - 30); }
        if (padMove) { pad.x += pad.dir * 40 * dt; if (pad.x < pad.w / 2 + 10 || pad.x > W - pad.w / 2 - 10) pad.dir *= -1; }
        setT("fu", Math.round(fuel));
        const ground = Math.abs(s.x - pad.x) < pad.w / 2 ? pad.y : H - 20;
        if (s.y + 22 >= ground) {
          const onPad = Math.abs(s.x - pad.x) < pad.w / 2 - 14, soft = s.vy < maxV && Math.abs(s.vx) < 70;
          if (onPad && soft) { landed++; setT("sc", landed); fuel = Math.min(100, fuel + L(50, 45, 40, 35, 30)); yay(); say(`🅿️ ${T(pick([["Garé·e ! Le moniteur coche une case.", "Parked! The instructor ticks a box."], ["Parfait. Un caddie applaudit.", "Perfect. A trolley applauds."], ["Créneau réussi. En soucoupe, c'est rare.", "Nailed the parking. Rare in a saucer."]]))}`); s.y = ground - 22; pause = 1.1; after(1100, round); }
          else { over = true; fail(); say(onPad ? `💥 ${T(`Trop vite (${Math.round(s.vy)} km/h galactiques). Le permis attendra.`, `Too fast (${Math.round(s.vy)} galactic mph). The licence will have to wait.`)}` : `💥 ${T("À côté de la place. Tu as écrasé un chariot.", "Missed the spot. You flattened a trolley.")}`);
            after(1300, () => soloEnd(pl(landed, ["atterrissage", "atterrissages"], ["landing", "landings"]), landed, [3, 6, 10], [["Recalé·e au permis", "Failed the test"], ["Conducteur·rice du dimanche cosmique", "Cosmic Sunday driver"], ["Pilote de parking", "Car-park pilot"], ["As du Créneau Interstellaire", "Interstellar Parking Ace"]], `👽 ${T("Le supermarché a mis un panneau : « Soucoupes interdites ».", "The supermarket put up a sign: \"No saucers\".")}`, "🛸")); }
        }
      } else pause -= dt;
      ctx.fillStyle = "#120f2a"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#fff"; for (let k = 0; k < 40; k++) ctx.fillRect((k * 131) % W, (k * 71) % (H - 80), 2, 2);
      ctx.fillStyle = "#5a5f6b"; ctx.fillRect(0, H - 20, W, 20);
      ctx.fillStyle = "#2ed3a0"; ctx.fillRect(pad.x - pad.w / 2, pad.y, pad.w, H - pad.y); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.strokeRect(pad.x - pad.w / 2, pad.y, pad.w, H - pad.y);
      emo(ctx, "🅿️", pad.x, pad.y + 22, 30); emo(ctx, "🛒", pad.x - pad.w / 2 - 26, H - 40, 34);
      if (kU && fuel > 0 && !over) emo(ctx, "🔥", s.x, s.y + 36, 34);
      emo(ctx, over ? "💥" : "🛸", s.x, s.y, 60);
      if (wind) { ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.font = "bold 20px Nunito, sans-serif"; ctx.textAlign = "center"; ctx.fillText(wind > 0 ? "🌬️ →" : "← 🌬️", W / 2, 30); }
      const vOk = s.vy < maxV; ctx.fillStyle = vOk ? "#2ed3a0" : "#ef4b3f"; ctx.font = "bold 20px Nunito, sans-serif"; ctx.textAlign = "left"; ctx.fillText(`↓ ${Math.max(0, Math.round(s.vy))} / ${maxV}`, 14, 30);
    });
  } });

/* 84. Le Jongleur de Hérissons : garder les hérissons en l'air */
G({ n: 84, icon: "🦔", unit: ["jonglages", "juggles"], stars: [15, 40, 80],
  name: ["Le Jongleur de Hérissons", "The Hedgehog Juggler"],
  pitch: ["Un clown jongle avec des hérissons. Ça pique, mais le public adore.", "A clown juggles hedgehogs. It's prickly, but the crowd loves it."],
  how: ["Tape un hérisson pour le renvoyer vers le haut. Tape-le sur le côté pour l'envoyer de l'autre côté. Si un hérisson touche le sol, le spectacle s'arrête. Un nouveau hérisson rejoint le numéro tous les 10 jonglages.", "Tap a hedgehog to send it back up. Tap its side to push it the other way. If a hedgehog touches the ground, the show is over. A new hedgehog joins the act every 10 juggles."],
  async start(g) {
    await intro(g);
    const grav = L(520, 600, 680, 760, 840), maxB = L(3, 4, 4, 5, 6);
    screen(`<div class="card stack center">${hud([["🤹", "sc", 0], ["🦔", "nb", 1]])}${arenaHtml(470, "#ffe9a8")}
      <div class="say" id="say">🤡 ${T("« Mesdames et messieurs, des hérissons ! Aïe. »", "\"Ladies and gentlemen, hedgehogs! Ouch.\"")}</div></div>`);
    const { cv, ctx, W, H } = canvasSetup();
    let balls = [], hits = 0, over = false, tm = 0, fx = [], started = false;
    const add = () => balls.push({ x: rint(120, W - 120), y: started ? 80 : H * .45, vx: started ? rint(-60, 60) : 0, vy: started ? -100 : 0, r: 0 });
    add();
    cv.addEventListener("pointerdown", e => {
      e.preventDefault(); if (over) return; const [x, y] = cpos(cv, e); let best = null, bd = 80;
      balls.forEach(b => { const d = Math.hypot(b.x - x, b.y - y); if (d < bd) { bd = d; best = b; } });
      if (!best) return;
      started = true;
      best.vy = -Math.max(520, grav * .95); best.vx = clamp((best.x - x) * 7 + best.vx * .3, -280, 280); hits++; setT("sc", hits);
      beep(500 + (hits % 10) * 40, .04, "triangle"); fx.push({ x: best.x, y: best.y, t: 0 });
      if (hits % 10 === 0 && balls.length < maxB) { add(); setT("nb", balls.length); say("🦔 " + T("Un hérisson de plus monte sur scène !", "Another hedgehog joins the stage!")); }
    });
    loop(dt => {
      tm += dt;
      if (!over && started) for (const b of balls) {
        b.vy += grav * dt * (b.y < 0 ? .6 : 1); b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vx * dt * .02;
        if (b.x < 34 || b.x > W - 34) { b.vx *= -1; b.x = clamp(b.x, 34, W - 34); }
        if (b.y > H - 46) { over = true; fail(); say("😵 " + T("Un hérisson est tombé. Il va bien, il boude.", "A hedgehog fell. It's fine, just sulking.")); after(1200, () => soloEnd(pl(hits, ["jonglage", "jonglages"], ["juggle", "juggles"]), hits, [15, 40, 80], [["Clown débutant", "Beginner clown"], ["Saltimbanque piqué·e", "Prickled busker"], ["Star du cirque", "Circus star"], ["Légende du Jonglage Épineux", "Legend of Spiky Juggling"]], `🦔 ${T(`${balls.length} hérisson${balls.length > 1 ? "s" : ""} en piste. Pansements utilisés : beaucoup.`, `${balls.length} hedgehog${balls.length === 1 ? "" : "s"} on stage. Plasters used: lots.`)}`, "🤹")); break; }
      }
      ctx.fillStyle = "#ffe9a8"; ctx.fillRect(0, 0, W, H);
      for (let k = 0; k < 8; k++) { ctx.fillStyle = k % 2 ? "#ef4b3f" : "#fff8ec"; ctx.beginPath(); ctx.moveTo(k * W / 8, 0); ctx.lineTo((k + 1) * W / 8, 0); ctx.lineTo((k + .5) * W / 8, 50); ctx.fill(); }
      ctx.fillStyle = "#c98a4b"; ctx.fillRect(0, H - 40, W, 40);
      emo(ctx, "🤡", W / 2, H - 70, 70);
      balls.forEach(b => { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r); emo(ctx, "🦔", 0, 0, 62); ctx.restore(); if (b.y < 0) emo(ctx, "🔺", b.x, 18, 22); });
      fx = fx.filter(f => { f.t += dt; ctx.globalAlpha = Math.max(0, 1 - f.t * 2.5); emo(ctx, "💥", f.x, f.y + 30, 40); ctx.globalAlpha = 1; return f.t < .4; });
      if (!started) { ctx.fillStyle = "rgba(42,26,31,.7)"; ctx.font = "bold 26px Nunito, sans-serif"; ctx.textAlign = "center"; ctx.fillText(T("Tape le hérisson pour commencer", "Tap the hedgehog to start"), W / 2, H * .45 + 70); }
    });
  } });

/* 85. La Fusion de Patates : 2048 */
G({ n: 85, icon: "🥔", unit: ["pts", "pts"], stars: [800, 2500, 6000],
  name: ["La Fusion de Patates", "The Potato Merger"],
  pitch: ["Deux patates font une frite. Deux frites font un burger. Où ça s'arrête ? Nulle part.", "Two potatoes make a chip. Two chips make a burger. Where does it end? Nowhere."],
  how: ["Glisse (ou flèches) pour pousser toutes les cases. Deux cases identiques qui se touchent fusionnent en l'étape suivante : 🥔 → 🍟 → 🍔 → 🍱 → 👨‍🍳 → 🏪 → 🏭 → 🏙️ → 🌍 → 🪐 → 🌌. La partie s'arrête quand plus rien ne bouge. Aux niveaux 1 à 3 la grille est plus grande, aux niveaux 2, 3 et 5 des cailloux 🪨 bloquent des cases.", "Swipe (or arrow keys) to push every tile. Two identical tiles that touch merge into the next stage: 🥔 → 🍟 → 🍔 → 🍱 → 👨‍🍳 → 🏪 → 🏭 → 🏙️ → 🌍 → 🪐 → 🌌. The game ends when nothing can move. Levels 1 to 3 have a bigger grid, and on levels 2, 3 and 5 rocks 🪨 block some squares."],
  async start(g) {
    await intro(g);
    const N = S.level <= 3 ? 5 : 4, rocks = L(0, 2, 3, 0, 1);
    const CH = ["🥔", "🍟", "🍔", "🍱", "👨‍🍳", "🏪", "🏭", "🏙️", "🌍", "🪐", "🌌", "✨"], COL = ["#f3e3b5", "#ffd23f", "#ffb347", "#ff8a5c", "#ff6b8b", "#d58cff", "#a98bff", "#7d8cf0", "#43b9f5", "#2ed3a0", "#1d1b2f", "#fff"];
    const ROCK = -1; let b = Array.from({ length: N }, () => Array(N).fill(0)), score = 0, over = false, best = 0;
    for (let i = 0; i < rocks; i++) { let r, c; do { r = rint(0, N - 1); c = rint(0, N - 1); } while (b[r][c]); b[r][c] = ROCK; }
    screen(`<div class="card stack center">${hud([["⭐", "sc", 0], ["🏆", "bt", "🥔"]])}
      <div class="arena" id="ar" style="width:100%;box-sizing:border-box;aspect-ratio:1;width:100%;max-width:420px;padding:8px;background:#c9b8a0;box-sizing:border-box"><div id="gd" style="display:grid;grid-template-columns:repeat(${N},1fr);grid-template-rows:repeat(${N},1fr);gap:6px;height:100%"></div></div>
      <div style="display:grid;grid-template-columns:repeat(3,64px);gap:6px;justify-content:center"><span></span>${btn("dU", "⬆️", "alt small")}<span></span>${btn("dL", "⬅️", "alt small")}${btn("dD", "⬇️", "alt small")}${btn("dR", "➡️", "alt small")}</div>
      <button class="linkbtn" id="quit">${T("J'arrête, je suis rassasié·e", "I'm done, I'm full")}</button>
      <div class="say" id="say">🥔 ${T("« Nous sommes des patates. Nous voulons devenir l'univers. »", "\"We are potatoes. We want to become the universe.\"")}</div></div>`);
    const spawn = () => { const e = []; b.forEach((row, r) => row.forEach((v, c) => { if (!v) e.push([r, c]); })); if (!e.length) return; const [r, c] = pick(e); b[r][c] = Math.random() < .88 ? 1 : 2; };
    const draw = () => { $("#gd").innerHTML = b.flat().map(v => v === ROCK ? `<div style="border-radius:12px;background:#7a6a5a;display:grid;place-items:center;font-size:2rem">🪨</div>` : v ? `<div style="border:3px solid var(--ink);border-radius:12px;background:${COL[v - 1]};display:grid;place-items:center;font-size:${N === 5 ? 1.7 : 2.2}rem">${CH[v - 1]}</div>` : `<div style="border-radius:12px;background:rgba(255,255,255,.35)"></div>`).join(""); };
    const slideLine = line => {
      // une ligne coupée par les cailloux : on traite chaque segment
      const out = [...line]; let gain = 0, i = 0;
      while (i < line.length) {
        if (line[i] === ROCK) { i++; continue; }
        let j = i; while (j < line.length && line[j] !== ROCK) j++;
        const seg = line.slice(i, j).filter(v => v), res = [];
        for (let k = 0; k < seg.length; k++) { if (k + 1 < seg.length && seg[k] === seg[k + 1] && seg[k] < CH.length) { res.push(seg[k] + 1); gain += 2 ** (seg[k] + 1); k++; } else res.push(seg[k]); }
        for (let k = i; k < j; k++) out[k] = res[k - i] || 0; i = j;
      }
      return [out, gain];
    };
    const move = d => {
      if (over) return; let moved = false, gain = 0;
      for (let k = 0; k < N; k++) {
        let idx = Array.from({ length: N }, (_, i) => d === "L" ? [k, i] : d === "R" ? [k, N - 1 - i] : d === "U" ? [i, k] : [N - 1 - i, k]);
        const line = idx.map(([r, c]) => b[r][c]); const [nl, gn] = slideLine(line); gain += gn;
        idx.forEach(([r, c], i) => { if (b[r][c] !== nl[i]) moved = true; b[r][c] = nl[i]; });
      }
      if (!moved) { beep(160, .04); return; }
      score += gain; setT("sc", score); const mx = Math.max(...b.flat()); if (mx > best) { best = mx; setT("bt", CH[mx - 1]); if (mx >= 4) say(`${CH[mx - 1]} ${T("Nouvelle étape atteinte !", "New stage reached!")}`); yay(); } else beep(gain ? 600 : 400, .04, "triangle");
      spawn(); draw(); if (stuck()) finish();
    };
    const stuck = () => { for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const v = b[r][c]; if (v === ROCK) continue; if (!v) return false; if (c + 1 < N && b[r][c + 1] === v) return false; if (r + 1 < N && b[r + 1][c] === v) return false; } return true; };
    const finish = () => { if (over) return; over = true; fail(); after(900, () => soloEnd(T(`${score} points de fusion`, `${score} merge points`), score, [800, 2500, 6000], [["Patate solitaire", "Lonely potato"], ["Friteur·se ambitieux·se", "Ambitious fryer"], ["Magnat de la malbouffe", "Junk-food tycoon"], ["Créateur·rice d'Univers en Patate", "Potato Universe Creator"]], `🏆 ${T("Plus haute étape", "Highest stage")} : ${CH[Math.max(1, best) - 1]}`, "🥔")); };
    ["L", "R", "U", "D"].forEach(d => on("d" + d, () => move(d)));
    swipe($("#ar"), move); keys({ ArrowLeft: v => v && move("L"), ArrowRight: v => v && move("R"), ArrowUp: v => v && move("U"), ArrowDown: v => v && move("D") });
    on("quit", finish);
    spawn(); spawn(); best = Math.max(...b.flat()); draw();
  } });

/* 86. Le GPS Ivre : labyrinthe qui pivote */
G({ n: 86, icon: "🧭", unit: ["arrivées", "arrivals"], stars: [2, 4, 7],
  name: ["Le GPS Ivre", "The Tipsy Satnav"],
  pitch: ["Ton GPS a fêté sa mise à jour. Il fait pivoter la carte quand ça lui chante.", "Your satnav celebrated its update. It rotates the map whenever it feels like it."],
  how: ["Amène la voiture 🚗 jusqu'au drapeau 🏁 avec les flèches, les boutons ou en glissant. Les commandes suivent l'écran, mais la carte pivote régulièrement d'un quart de tour. 120 secondes pour arriver le plus souvent possible.", "Drive the car 🚗 to the flag 🏁 with the arrow keys, the buttons or a swipe. Controls follow the screen, but the map regularly turns a quarter turn. 120 seconds to arrive as often as possible."],
  async start(g) {
    await intro(g);
    const N = L(7, 9, 9, 11, 13), rotEvery = L(12, 9, 7, 6, 5);
    const SAY = [["« Recalcul… recalcul… j'ai le hoquet. »", "\"Recalculating… recalculating… I have hiccups.\""], ["« Au rond-point, prenez la sortie… euh… la jolie. »", "\"At the roundabout, take the… erm… pretty exit.\""], ["« Vous êtes arrivé. Non. Si. Non. »", "\"You have arrived. No. Yes. No.\""], ["« Le nord, c'est surfait. »", "\"North is overrated.\""], ["« Tournez à gauche. L'autre gauche. »", "\"Turn left. The other left.\""]];
    let maze, pos, goal, done = 0, over = false, rot = 0, tgt = 0, shown = 0, untilRot = rotEvery;
    screen(`<div class="card stack center">
      <div class="row" style="justify-content:space-between;width:100%;flex-wrap:nowrap">${hud([["🏁", "sc", 0], ["🔄", "rt", rotEvery]])}<div class="timer" id="tm">120</div></div>
      <div class="arena" id="ar" style="width:100%;box-sizing:border-box;aspect-ratio:1;width:100%;max-width:440px;padding:0;background:#dfe8d0"><canvas id="cv"></canvas></div>
      <div style="display:grid;grid-template-columns:repeat(3,64px);gap:6px;justify-content:center"><span></span>${btn("dU", "⬆️", "alt small")}<span></span>${btn("dL", "⬅️", "alt small")}${btn("dD", "⬇️", "alt small")}${btn("dR", "➡️", "alt small")}</div>
      <div class="say" id="say">🧭 ${T("« Bonjour. J'ai bu un peu de liquide de refroidissement. »", "\"Hello. I drank a little coolant.\"")}</div></div>`);
    const cv = $("#cv"), ctx = cv.getContext("2d"), W = 600; cv.width = W; cv.height = W;
    const build = () => {
      maze = Array.from({ length: N }, () => Array.from({ length: N }, () => [1, 1, 1, 1])); // haut, droite, bas, gauche
      const seen = new Set(["0,0"]), st = [[0, 0]], D = [[-1, 0, 0, 2], [0, 1, 1, 3], [1, 0, 2, 0], [0, -1, 3, 1]];
      while (st.length) { const [r, c] = st[st.length - 1]; const nx = shuffle(D).filter(([a, b2]) => { const y = r + a, x = c + b2; return y >= 0 && x >= 0 && y < N && x < N && !seen.has(y + "," + x); }); if (!nx.length) { st.pop(); continue; } const [a, b2, w1, w2] = nx[0]; maze[r][c][w1] = 0; maze[r + a][c + b2][w2] = 0; seen.add((r + a) + "," + (c + b2)); st.push([r + a, c + b2]); }
      for (let k = 0; k < N; k++) { const r = rint(1, N - 2), c = rint(1, N - 2), w = rint(0, 3); const [a, b2, , w2] = D[w]; maze[r][c][w] = 0; maze[r + a][c + b2][w2] = 0; }
      pos = [0, 0]; goal = [N - 1, N - 1];
    };
    const move = d => {
      if (over) return; let k = { U: 0, R: 1, D: 2, L: 3 }[d]; k = (k - rot + 4) % 4;
      const D = [[-1, 0], [0, 1], [1, 0], [0, -1]][k];
      if (maze[pos[0]][pos[1]][k]) { beep(140, .04); return; }
      pos = [pos[0] + D[0], pos[1] + D[1]]; beep(440, .02, "sine");
      if (pos[0] === goal[0] && pos[1] === goal[1]) { done++; setT("sc", done); yay(); say(`🏁 ${T("« Vous êtes arrivé·e. Je crois. »", "\"You have arrived. I think.\"")}`); build(); }
    };
    ["L", "R", "U", "D"].forEach(d => on("d" + d, () => move(d)));
    swipe(cv, move); keys({ ArrowLeft: v => v && move("L"), ArrowRight: v => v && move("R"), ArrowUp: v => v && move("U"), ArrowDown: v => v && move("D") });
    countdown(120, "tm", () => { over = true; soloEnd(pl(done, ["arrivée", "arrivées"], ["arrival", "arrivals"]), done, [2, 4, 7], [["Perdu·e dans le parking", "Lost in the car park"], ["Copilote nauséeux·se", "Queasy co-driver"], ["Navigateur·rice tenace", "Stubborn navigator"], ["Boussole Indestructible", "Unbreakable Compass"]], `🧭 ${T("Le GPS a été remplacé par une carte routière. Elle est sobre.", "The satnav was replaced by a paper map. It's sober.")}`, "🧭"); },
      () => { untilRot--; if (untilRot <= 0) { untilRot = rotEvery; tgt += Math.random() < .5 ? 1 : -1; rot = ((tgt % 4) + 4) % 4; beep(300, .2, "sawtooth", .05); say("🔄 " + T(pick(SAY))); } setT("rt", untilRot); });
    build();
    loop(dt => {
      shown += (tgt - shown) * Math.min(1, dt * 6);
      const C = (W - 40) / N; ctx.fillStyle = "#dfe8d0"; ctx.fillRect(0, 0, W, W);
      ctx.save(); ctx.translate(W / 2, W / 2); ctx.rotate(shown * Math.PI / 2); ctx.translate(-W / 2 + 20, -W / 2 + 20);
      ctx.strokeStyle = "#2a1a1f"; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath();
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const m = maze[r][c], x = c * C, y = r * C; if (m[0]) { ctx.moveTo(x, y); ctx.lineTo(x + C, y); } if (m[1]) { ctx.moveTo(x + C, y); ctx.lineTo(x + C, y + C); } if (m[2]) { ctx.moveTo(x, y + C); ctx.lineTo(x + C, y + C); } if (m[3]) { ctx.moveTo(x, y); ctx.lineTo(x, y + C); } }
      ctx.stroke();
      const ctr = (p, e) => { ctx.save(); ctx.translate(p[1] * C + C / 2, p[0] * C + C / 2); ctx.rotate(-shown * Math.PI / 2); emo(ctx, e, 0, 0, C * .72); ctx.restore(); };
      ctr(goal, "🏁"); ctr(pos, "🚗");
      ctx.restore();
    });
  } });
