"use strict";
/* Jeux 71 à 80 (solo) */

/* 71. Le Hamster Batteur : jeu de rythme à 4 pistes */
G({ n: 71, icon: "🐹", unit: ["%", "%"], stars: [50, 75, 90],
  name: ["Le Hamster Batteur", "The Drummer Hamster"],
  pitch: ["Un hamster joue de la batterie dans un groupe de métal. Aide-le à suivre le rythme.", "A hamster drums in a metal band. Help it keep the beat."],
  how: ["Des notes descendent sur 4 pistes. Tape la piste (ou les touches D F J K) quand la note touche la ligne. Pile dessus : parfait. Un peu à côté : bien. Ton score est ta précision en %. Taper dans le vide fait baisser la précision. Plus le niveau monte, plus le morceau est rapide et chargé.", "Notes fall down 4 lanes. Tap the lane (or the D F J K keys) when the note hits the line. Bang on: perfect. A bit off: good. Your score is your accuracy in %. Tapping on nothing lowers your accuracy. Higher levels mean a faster, busier song."],
  async start(g) {
    await intro(g);
    const bpm = L(90, 105, 120, 135, 150), dens = L(.45, .55, .65, .75, .85), fall = L(1.6, 1.45, 1.3, 1.15, 1), chords = S.level >= 3;
    const beat = 60 / bpm / 2, bars = 64, COLS = ["#ff8fb8", "#ffd23f", "#2ed3a0", "#43b9f5"], DR = ["🥁", "🪘", "🔔", "🎵"];
    const notes = []; let t = 2;
    for (let i = 0; i < bars; i++, t += beat) {
      if (Math.random() < dens) { const l = rint(0, 3); notes.push({ l, t, hit: 0 }); if (chords && Math.random() < .18) notes.push({ l: (l + rint(1, 3)) % 4, t, hit: 0 }); }
    }
    const total = notes.length, endT = t + 1.5;
    screen(`<div class="card stack center">${hud([["🎯", "sc", "100 %"], ["🔥", "cb", 0]])}
      ${arenaHtml(440, "#1d1b2f")}
      <div class="row center" style="width:100%;flex-wrap:nowrap;gap:6px">${DR.map((d, i) => `<button class="btn" data-l="${i}" style="flex:1;background:${COLS[i]};touch-action:none;font-size:1.6rem;padding:12px 0">${d}</button>`).join("")}</div>
      <div class="say" id="say">🐹 ${T("« Un, deux, un deux trois… COUIIIC ! »", "\"One, two, one two three… SQUEAAAK!\"")}</div></div>`);
    const { cv, ctx, W, H } = canvasSetup();
    const LW = W / 4, HY = H - 70; let tm = 0, pts = 0, judged = 0, combo = 0, best = 0, over = false, fx = [];
    const acc = () => judged ? Math.round(pts / judged * 100) : 100;
    const hitLane = l => {
      if (over) return; let bestN = null, bd = 1;
      for (const n of notes) if (!n.hit && n.l === l) { const d = Math.abs(n.t - tm); if (d < bd) { bd = d; bestN = n; } }
      if (bestN && bd < .16) { bestN.hit = 1; judged++; const p = bd < .06 ? 1 : .6; pts += p; combo++; best = Math.max(best, combo); fx.push({ l, t: 0, txt: p === 1 ? T("PARFAIT", "PERFECT") : T("BIEN", "GOOD") }); beep([196, 262, 330, 392][l] * (p === 1 ? 2 : 1), .07, "triangle", .1); }
      else { combo = 0; judged += .5; beep(110, .05, "sawtooth", .04); }
      setT("cb", combo); setT("sc", acc() + " %");
    };
    $$("[data-l]").forEach(b => b.addEventListener("pointerdown", e => { e.preventDefault(); hitLane(+b.dataset.l); }));
    cv.addEventListener("pointerdown", e => { const [px] = cpos(cv, e); hitLane(clamp(Math.floor(px / LW), 0, 3)); });
    keys({ d: v => v && hitLane(0), f: v => v && hitLane(1), j: v => v && hitLane(2), k: v => v && hitLane(3), "1": v => v && hitLane(0), "2": v => v && hitLane(1), "3": v => v && hitLane(2), "4": v => v && hitLane(3) });
    loop(dt => {
      tm += dt;
      for (const n of notes) if (!n.hit && tm - n.t > .16) { n.hit = -1; judged++; combo = 0; setT("cb", 0); setT("sc", acc() + " %"); }
      if (!over && tm > endT) {
        over = true; const s = acc(); judged = Math.max(judged, total);
        say("🤘 " + T("Le public lance des graines de tournesol. C'est un triomphe.", "The crowd throws sunflower seeds. It's a triumph."));
        after(900, () => soloEnd(T(`${s} % de précision`, `${s}% accuracy`), s, [50, 75, 90], [["Hamster dans la roue", "Hamster on a wheel"], ["Batteur de garage", "Garage drummer"], ["Hamster de tournée", "Touring hamster"], ["Dieu du Métal Rongeur", "Rodent Metal God"]], `🔥 ${T("Meilleur combo", "Best combo")} : ${best} · 🎵 ${total} ${T("notes", "notes")}`, "🐹"));
      }
      ctx.fillStyle = "#1d1b2f"; ctx.fillRect(0, 0, W, H);
      for (let l = 0; l < 4; l++) { ctx.fillStyle = l % 2 ? "rgba(255,255,255,.04)" : "rgba(255,255,255,.08)"; ctx.fillRect(l * LW, 0, LW, H); }
      ctx.fillStyle = "#fff"; ctx.fillRect(0, HY - 3, W, 6);
      for (let l = 0; l < 4; l++) { ctx.strokeStyle = COLS[l]; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(l * LW + LW / 2, HY, 30, 0, 7); ctx.stroke(); }
      for (const n of notes) {
        if (n.hit) continue; const y = HY - (n.t - tm) / fall * HY; if (y < -40 || y > H + 40) continue;
        ctx.fillStyle = COLS[n.l]; ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(n.l * LW + LW / 2, y, 26, 0, 7); ctx.fill(); ctx.stroke();
      }
      fx = fx.filter(f => { f.t += dt; ctx.globalAlpha = Math.max(0, 1 - f.t * 2); ctx.fillStyle = "#fff"; ctx.font = "bold 24px Nunito, sans-serif"; ctx.textAlign = "center"; ctx.fillText(f.txt, f.l * LW + LW / 2, HY - 50 - f.t * 60); ctx.globalAlpha = 1; return f.t < .5; });
      emo(ctx, combo > 10 ? "🤘" : "🐹", W / 2, 50, 56);
    });
  } });

/* 72. Le Lancer de Baguette : viser le panier */
G({ n: 72, icon: "🥖", unit: ["pts", "pts"], stars: [9, 15, 21],
  name: ["Le Lancer de Baguette", "The Baguette Toss"],
  pitch: ["Le boulanger livre ses baguettes en les lançant par la fenêtre. Vise le panier.", "The baker delivers baguettes by throwing them out of the window. Aim for the basket."],
  how: ["Tire en arrière depuis la baguette (comme un lance-pierre) puis lâche. Plus tu tires loin, plus elle part fort. Attention au vent 🌬️. Dans le panier : 3 points. Tout près : 1 point. 8 baguettes. Des pointillés montrent la trajectoire, de moins en moins loin quand le niveau monte (plus rien au niveau 5).", "Pull back from the baguette (like a slingshot) and let go. The further you pull, the harder it flies. Mind the wind 🌬️. In the basket: 3 points. Very close: 1 point. 8 baguettes. Dots show the trajectory, shorter as the level rises (none on level 5)."],
  async start(g) {
    await intro(g);
    const windMax = L(0, 60, 110, 160, 210), guide = L(60, 45, 27, 15, 0), moveB = S.level >= 5;
    const CL = ["👵", "🧔", "🧑‍🎤", "👨‍🚀", "🧙", "🐕"];
    screen(`<div class="card stack center">${hud([["🥖", "nb", "1/8"], ["⭐", "sc", 0], ["🌬️", "wd", "0"]])}
      ${arenaHtml(380, "#bde6ff")}
      <div class="say" id="say">🧑‍🍳 ${T("« Tire, vise, lâche. Comme à l'école de boulangerie. »", "\"Pull, aim, release. Like at baking school.\"")}</div></div>`);
    const { cv, ctx, W, H } = canvasSetup(700);
    const O = [90, H - 290], G0 = 900; let k = 0, score = 0, bx, wind, drag = null, fly = null, busy = false, over = false, client = pick(CL), tm = 0;
    const setup = () => { k++; if (k > 8) { over = true; return after(400, () => soloEnd(T(`${score} points de livraison`, `${score} delivery points`), score, [9, 15, 21], [["Baguette perdue", "Lost baguette"], ["Livreur·se du dimanche", "Sunday delivery"], ["Lanceur·se de pain", "Bread thrower"], ["Champion·ne Olympique de Baguette", "Olympic Baguette Champion"]], `🥖 ${T("Le quartier mange désormais du pain légèrement cabossé.", "The neighbourhood now eats slightly dented bread.")}`, "🥖")); }
      setT("nb", `${k}/8`); bx = rint(330, W - 70); wind = windMax ? rint(-windMax, windMax) : 0; client = pick(CL);
      setT("wd", (wind > 0 ? "→ " : wind < 0 ? "← " : "") + Math.abs(Math.round(wind / 10))); busy = false; };
    const vel = d => { const dx = O[0] - d[0], dy = O[1] - d[1], m = Math.min(220, Math.hypot(dx, dy)), a = Math.atan2(dy, dx); return [Math.cos(a) * m * 5.2, Math.sin(a) * m * 5.2]; };
    cv.addEventListener("pointerdown", e => { if (busy || over) return; const p = cpos(cv, e); drag = p; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", e => { if (drag) drag = cpos(cv, e); });
    cv.addEventListener("pointerup", () => {
      if (!drag || busy) return; const [vx, vy] = vel(drag); drag = null;
      if (Math.hypot(vx, vy) < 120) return;
      busy = true; fly = { x: O[0], y: O[1], vx, vy, r: 0 }; boing();
    });
    const land = pts => {
      score += pts; setT("sc", score); fly = null;
      if (pts === 3) { yay(); say(`${client} ${T("« Dans le panier ! Encore tiède. »", "\"In the basket! Still warm.\"")} +3`); }
      else if (pts === 1) { beep(600, .1); say(`${client} ${T("« Presque. Je vais la ramasser. »", "\"Nearly. I'll pick it up.\"")} +1`); }
      else { fail(); say(`🐦 ${T("Un pigeon a récupéré la baguette. Il te remercie.", "A pigeon took the baguette. It thanks you.")}`); }
      after(900, setup);
    };
    const traj = (x, y, vx, vy, n) => { const pts = []; for (let i = 0; i < n; i++) { vx += wind * .02; vy += G0 * .02; x += vx * .02; y += vy * .02; if (i % 3 === 0) pts.push([x, y]); } return pts; };
    setup();
    loop(dt => {
      tm += dt; const BY = H - 70, bxx = moveB ? bx + Math.sin(tm * 1.4) * 60 : bx;
      if (fly) {
        fly.vx += wind * dt; fly.vy += G0 * dt; fly.x += fly.vx * dt; fly.y += fly.vy * dt; fly.r += dt * 9;
        if (fly.vy > 0 && fly.y > BY - 30 && fly.y < BY + 10 && Math.abs(fly.x - bxx) < 46) land(3);
        else if (fly && fly.y > H - 40) land(Math.abs(fly.x - bxx) < 110 ? 1 : 0);
        else if (fly && (fly.x > W + 200 || fly.x < -200)) land(0);
      }
      ctx.fillStyle = "#bde6ff"; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "#7fbf5a"; ctx.fillRect(0, H - 40, W, 40);
      ctx.fillStyle = "#e8c39e"; ctx.strokeStyle = "#2a1a1f"; ctx.lineWidth = 4; ctx.fillRect(0, H - 230, 120, 190); ctx.strokeRect(-4, H - 230, 124, 194);
      emo(ctx, "🧑‍🍳", 50, H - 190, 60);
      emo(ctx, "🧺", bxx, BY, 92); emo(ctx, client, bxx + 70, H - 80, 60);
      if (wind) { ctx.fillStyle = "rgba(42,26,31,.5)"; ctx.font = "bold 22px Nunito, sans-serif"; ctx.textAlign = "center"; ctx.fillText((wind > 0 ? "🌬️ →" : "← 🌬️"), W / 2, 40); }
      if (drag) {
        const [vx, vy] = vel(drag); ctx.strokeStyle = "#2a1a1f"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(O[0], O[1]); ctx.lineTo(drag[0], drag[1]); ctx.stroke();
        if (guide) { ctx.fillStyle = "rgba(42,26,31,.45)"; traj(O[0], O[1], vx, vy, guide).forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); }); }
      }
      if (fly) { ctx.save(); ctx.translate(fly.x, fly.y); ctx.rotate(fly.r); emo(ctx, "🥖", 0, 0, 56); ctx.restore(); }
      else if (!busy && !over) { emo(ctx, "🥖", drag ? drag[0] : O[0], drag ? drag[1] : O[1], 56); if (!drag && k <= 2) { ctx.fillStyle = "rgba(42,26,31,.65)"; ctx.font = "bold 24px Nunito, sans-serif"; ctx.textAlign = "left"; ctx.fillText(T("← tire en arrière, puis lâche", "← pull back, then let go"), O[0] + 40, O[1] - 40); } }
    });
  } });

/* 73. La Boulangerie de Minuit : servir les commandes des monstres */
G({ n: 73, icon: "🧛", unit: ["clients", "customers"], stars: [6, 11, 16],
  name: ["La Boulangerie de Minuit", "The Midnight Bakery"],
  pitch: ["Ta boulangerie n'ouvre qu'à minuit. Les clients sont des monstres pressés.", "Your bakery only opens at midnight. The customers are monsters in a hurry."],
  how: ["Chaque monstre commande quelques viennoiseries. Tape les articles pour remplir le plateau (tape le plateau pour le vider), puis « Servir ». Une commande juste rapporte un client et du temps. Une erreur ou un monstre qui attend trop : -5 secondes.", "Each monster orders a few pastries. Tap the items to fill the tray (tap the tray to empty it), then \"Serve\". A correct order earns a customer and time. A mistake, or a monster kept waiting too long: -5 seconds."],
  async start(g) {
    await intro(g);
    const menu = ["🥐", "🥖", "🍞", "🥨", "🧁", "🍩", "🥧", "🍪"].slice(0, L(4, 5, 6, 7, 8)), maxN = L(2, 3, 3, 4, 5), pat = L(14, 12, 10, 9, 8);
    const MON = [["🧛", ["« Rien à l'ail, j'espère. »", "\"Nothing with garlic, I hope.\""]], ["👻", ["« Bouh. Enfin, bonsoir. »", "\"Boo. I mean, good evening.\""]], ["🧟", ["« Grrr… croissant… »", "\"Grrr… croissant…\""]], ["🧙", ["« Je paie en crapauds. »", "\"I pay in toads.\""]], ["🦇", ["« Je suis une chauve-souris très polie. »", "\"I am a very polite bat.\""]], ["👽", ["« Sur ma planète, le pain est une monnaie. »", "\"On my planet, bread is money.\""]], ["🧌", ["« Gros appétit. Petit budget. »", "\"Big appetite. Small budget.\""]]];
    let served = 0, over = false, order = [], tray = [], mon = null, wait0 = 0;
    screen(`<div class="card stack center">
      <div class="row" style="justify-content:space-between;width:100%;flex-wrap:nowrap">${hud([["🧾", "sc", 0]])}<div class="timer" id="tm">60</div></div>
      <div class="arena" id="ar" style="width:100%;box-sizing:border-box;padding:14px;background:#2b2140;color:#fff">
        <div class="row center"><span id="mn" style="font-size:4rem"></span><div class="say" id="ord" style="color:var(--ink);min-width:150px;font-size:1.6rem"></div></div>
        <div class="meter" style="margin:10px auto;max-width:300px"><i id="pt" style="width:100%"></i></div>
        <div id="tray" style="margin:8px auto;min-height:64px;max-width:340px;border:3px dashed #fff;border-radius:16px;font-size:2rem;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;cursor:pointer"></div>
      </div>
      <div class="row center" id="mu">${menu.map(m => `<button class="btn alt" data-m="${m}" style="font-size:1.8rem;padding:8px 12px">${m}</button>`).join("")}</div>
      ${btn("sv", "🛎️ " + T("Servir", "Serve"), "big mint")}
      <div class="say" id="say">🌙 ${T("Il est minuit. La sonnette grince.", "It's midnight. The doorbell creaks.")}</div></div>`);
    const drawTray = () => { $("#tray").innerHTML = tray.length ? tray.join(" ") : `<small style="font-size:.9rem;opacity:.7">${T("plateau vide", "empty tray")}</small>`; };
    const newMon = () => {
      mon = pick(MON); order = Array.from({ length: rint(Math.max(1, maxN - 1), maxN) }, () => pick(menu)).sort(); tray = []; wait0 = 0;
      $("#mn").textContent = mon[0]; $("#ord").textContent = order.join(" "); say(`${mon[0]} ${T(mon[1])}`); drawTray();
    };
    $("#mu").addEventListener("click", e => { const b = e.target.closest("[data-m]"); if (!b || over) return; if (tray.length < 6) { tray.push(b.dataset.m); beep(500 + tray.length * 60, .04, "triangle"); drawTray(); } });
    on("tray", () => { tray = []; drawTray(); beep(250, .05); });
    on("sv", () => {
      if (over) return;
      if ([...tray].sort().join() === order.join()) { served++; setT("sc", served); cd.add(3); yay(); say(`${mon[0]} ${T("repart content. Il laisse un pourboire en pièces anciennes. +3 s", "leaves happy. It tips in ancient coins. +3 s")}`); after(500, () => { if (!over) newMon(); }); }
      else { cd.add(-5); fail(); say(`${mon[0]} ${T("« Ce n'est pas ma commande ! » -5 s", "\"That's not my order!\" -5 s")}`); tray = []; drawTray(); }
    });
    loop(dt => {
      if (over || !mon) return; wait0 += dt; const p = Math.max(0, 1 - wait0 / pat); $("#pt").style.width = p * 100 + "%";
      if (p <= 0) { cd.add(-5); fail(); say(`${mon[0]} ${T("en a eu marre et s'est envolé. -5 s", "got fed up and flew away. -5 s")}`); newMon(); }
    });
    const cd = countdown(60, "tm", () => { over = true; soloEnd(pl(served, ["monstre servi", "monstres servis"], ["monster served", "monsters served"]), served, [6, 11, 16], [["Boulanger·e terrifié·e", "Terrified baker"], ["Mitron·ne de la nuit", "Night baker's boy"], ["Pâtissier·e des Ténèbres", "Pastry Chef of Darkness"], ["Maître Boulanger de Minuit", "Master Midnight Baker"]], `🧛 ${T("À l'aube, la boutique redevient une boulangerie normale. Personne ne te croit.", "At dawn the shop turns back into a normal bakery. Nobody believes you.")}`, "🥐"); });
    newMon();
  } });

/* 74. Le Souffleur de Bougies : souffler juste le bon nombre */
G({ n: 74, icon: "🎂", unit: ["pts", "pts"], stars: [10, 16, 21],
  name: ["Le Souffleur de Bougies", "The Candle Blower"],
  pitch: ["Mamie veut éteindre exactement 4 bougies sur 9. Pas une de plus. Elle a ses raisons.", "Grandma wants to blow out exactly 4 candles out of 9. Not one more. She has her reasons."],
  how: ["Maintiens le bouton « Souffler » : le souffle grandit tant que tu appuies. Lâche pour éteindre ce nombre de bougies. Il faut viser le nombre demandé. Exact : 3 points. À une près : 1 point. 8 gâteaux. Plus le niveau monte, moins la jauge est lisible.", "Hold the \"Blow\" button: the breath grows while you press. Let go to blow out that many candles. Aim for the requested number. Exact: 3 points. Off by one: 1 point. 8 cakes. Higher levels make the gauge harder to read."],
  async start(g) {
    await intro(g);
    const rate = L(2.4, 3, 3.5, 4, 4.6), ticks = S.level <= 2, hideAt = S.level >= 5 ? .45 : S.level >= 4 ? .7 : 2;
    const WHO = [["Mamie", "Grandma"], ["Le chat", "The cat"], ["Tonton Gérard", "Uncle Gerald"], ["Le facteur", "The postman"], ["Un fantôme poli", "A polite ghost"], ["Le dentiste", "The dentist"], ["Le voisin du 3e", "The neighbour from 3B"], ["Un pingouin", "A penguin"]];
    let score = 0; const log = [];
    for (let r = 1; r <= 8; r++) {
      const N = rint(5, 12), want = rint(2, N - 1), who = WHO[(r - 1) % 8];
      screen(`<div class="card stack center">${hud([["🎂", "nb", `${r}/8`], ["⭐", "sc", score]])}
        <div class="banner">🎯 ${T(who)} : ${T(`« Éteins-en exactement ${want}. »`, `"Blow out exactly ${want}."`)}</div>
        <div class="arena" id="ar" style="width:100%;box-sizing:border-box;padding:16px;background:#fff1f6"><div id="cd" style="font-size:2.2rem;letter-spacing:2px;line-height:1.1"></div><div style="font-size:4.4rem">🎂</div></div>
        <div style="width:100%;max-width:420px;position:relative"><div class="meter" id="mt"><i id="bl" style="width:0%"></i></div>
          ${ticks ? `<div style="position:absolute;inset:0;display:flex;pointer-events:none">${Array.from({ length: N }, () => `<span style="flex:1;border-right:2px solid rgba(42,26,31,.35)"></span>`).join("")}</div>` : ""}</div>
        <button class="btn big mint" id="bw" style="touch-action:none;user-select:none">💨 ${T("Maintenir pour souffler", "Hold to blow")}</button></div>`);
      const drawC = k => { $("#cd").innerHTML = Array.from({ length: N }, (_, i) => i < k ? "💨" : "🕯️").join(""); };
      drawC(0);
      const got = await new Promise(res => {
        let hold = false, v = 0, done = false;
        const b = $("#bw");
        const up = () => { if (!hold || done) return; hold = false; done = true; res(Math.min(N + 3, Math.floor(v))); };
        b.addEventListener("pointerdown", e => { e.preventDefault(); if (done) return; hold = true; beep(200, .3, "sawtooth", .03); });
        ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, up));
        keys({ " ": d => { if (d) { if (!done) hold = true; } else up(); } });
        loop(dt => {
          if (done) return false;
          if (hold) { v += rate * dt; const p = Math.min(1, v / N); $("#bl").style.width = p * 100 + "%"; $("#mt").style.opacity = p > hideAt ? 0 : 1; if (v > N + 3) up(); }
        });
      });
      const out = Math.min(got, N); drawC(out);
      const d = Math.abs(got - want), pts = d === 0 ? 3 : d === 1 ? 1 : 0; score += pts; log.push(pts === 3 ? "🎯" : pts ? "👌" : got > N ? "🌪️" : "❌");
      pts === 3 ? yay() : pts ? beep(600, .1) : fail();
      await sleep(500);
      await wait(got > N ? T("Le gâteau s'est envolé.", "The cake took off.") : T(`${out} bougie${out > 1 ? "s" : ""} éteinte${out > 1 ? "s" : ""} (sur ${want} demandées)`, `${out} candle${out === 1 ? "" : "s"} blown out (${want} requested)`),
        `<div class="huge">${pts === 3 ? "🥳" : pts ? "🙂" : got > N ? "🌪️" : "😤"}</div><p class="muted">${pts === 3 ? T(`${T(who)} est ravi·e. +3`, `${T(who)} is delighted. +3`) : pts ? T("Presque. +1", "Nearly. +1") : got > N ? T("Tu as soufflé trop fort. La crème est au plafond.", "You blew too hard. The cream is on the ceiling.") : T("Raté. Ambiance glaciale.", "Missed. Frosty atmosphere.")}</p>`);
    }
    soloEnd(T(`${score} points de souffle`, `${score} breath points`), score, [10, 16, 21], [["Souffle court", "Short of breath"], ["Souffleur·se d'anniversaire", "Birthday blower"], ["Poumons de précision", "Precision lungs"], ["Le Vent en Personne", "The Wind Itself"]], log.join(" "), "🎂");
  } });

/* 75. Combien de Pâtes ? : estimer une quantité vue un instant */
G({ n: 75, icon: "🍝", unit: ["pts", "pts"], stars: [260, 360, 430],
  name: ["Combien de Pâtes ?", "How Many Noodles?"],
  pitch: ["Des pâtes apparaissent une seconde. Devine combien il y en a. Le chef compte au gramme près.", "Pasta appears for a second. Guess how many. The chef counts down to the gram."],
  how: ["Un tas d'objets s'affiche brièvement. Ensuite, règle le curseur sur ton estimation et valide. Plus tu es proche, plus tu marques (100 points max par manche). 5 manches. Plus le niveau monte, plus il y en a et moins tu les vois longtemps.", "A pile of items shows up briefly. Then set the slider to your guess and confirm. The closer you are, the more you score (100 points max per round). 5 rounds. Higher levels mean more items shown for less time."],
  async start(g) {
    await intro(g);
    const maxN = L(25, 40, 60, 80, 110), show = L(2.2, 1.8, 1.5, 1.2, 1);
    const ITEMS = [["🍝", ["spaghettis", "spaghetti"]], ["🥔", ["patates", "potatoes"]], ["🐌", ["escargots", "snails"]], ["🦆", ["canards", "ducks"]], ["🧦", ["chaussettes", "socks"]], ["🍪", ["biscuits", "cookies"]], ["🐞", ["coccinelles", "ladybirds"]], ["🧀", ["fromages", "cheeses"]]];
    let score = 0; const log = [];
    for (let r = 1; r <= 5; r++) {
      const it = pick(ITEMS), N = rint(Math.round(maxN * .35), maxN);
      screen(`<div class="card stack center">${hud([["🍝", "nb", `${r}/5`], ["⭐", "sc", score]])}
        <p class="big-t">${T(`Combien de ${it[1][0]} ?`, `How many ${it[1][1]}?`)}</p>
        ${arenaHtml(380, "#fff8ec")}<div class="say" id="say">👀 ${T("Regarde bien…", "Look closely…")}</div></div>`);
      const { ctx, W, H } = canvasSetup();
      const pts = []; for (let i = 0; i < N; i++) { let p, tries = 0; do { p = [rint(30, W - 30), rint(30, H - 30)]; tries++; } while (tries < 30 && pts.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 34)); pts.push(p); }
      ctx.fillStyle = "#fff8ec"; ctx.fillRect(0, 0, W, H);
      await sleep(400); pts.forEach(([x, y]) => emo(ctx, it[0], x, y, 40));
      after(150, () => pts.forEach(([x, y]) => emo(ctx, it[0], x, y, 40)));
      await sleep(show * 1000);
      ctx.fillStyle = "#2a1a1f"; ctx.fillRect(0, 0, W, H); emo(ctx, "🙈", W / 2, H / 2, 120);
      const top = Math.round(maxN * 1.3);
      const guess = await new Promise(res => {
        screen(`<div class="card stack center">${hud([["🍝", "nb", `${r}/5`], ["⭐", "sc", score]])}
          <p class="big-t">${T(`Combien de ${it[1][0]} ?`, `How many ${it[1][1]}?`)}</p><div class="huge" id="gv">${Math.round(top / 2)}</div>
          <input type="range" id="rg" min="1" max="${top}" value="${Math.round(top / 2)}" style="border:0;padding:0">
          <div class="row center">${btn("m1", "−1", "alt small")}${btn("p1", "+1", "alt small")}</div>${btn("ok", T("C'est mon estimation", "That's my guess"), "big mint")}</div>`);
        const rg = $("#rg"), upd = () => { $("#gv").textContent = rg.value; };
        rg.addEventListener("input", upd); on("m1", () => { rg.value = +rg.value - 1; upd(); }); on("p1", () => { rg.value = +rg.value + 1; upd(); });
        on("ok", () => res(+rg.value));
      });
      const err = Math.abs(guess - N), p = Math.max(0, Math.round(100 - err / N * 250)); score += p; log.push(`${N}→${guess}`);
      p >= 80 ? yay() : p > 30 ? beep(600, .1) : fail();
      await wait(T(`Il y en avait ${N}.`, `There were ${N}.`), `<div class="huge">${it[0]}</div><p class="big-t">+${p}</p><p class="muted">${err === 0 ? T("Exact. Le chef pose sa louche, ému.", "Spot on. The chef puts down the ladle, moved.") : T(`Tu as dit ${guess}. Écart : ${err}.`, `You said ${guess}. Off by ${err}.`)}</p>`);
    }
    soloEnd(T(`${score} points d'estimation`, `${score} guessing points`), score, [260, 360, 430], [["Compteur·se à l'aveugle", "Blind counter"], ["Œil de cantine", "Canteen eye"], ["Balance humaine", "Human scales"], ["Calculatrice à Spaghettis", "Spaghetti Calculator"]], "🍝 " + log.join(" · "), "🍝");
  } });

/* 76. Le Ver de Terre Gourmand : snake */
G({ n: 76, icon: "🪱", unit: ["pommes", "apples"], stars: [8, 18, 30],
  name: ["Le Ver de Terre Gourmand", "The Greedy Earthworm"],
  pitch: ["Un ver de terre mange des pommes et grandit. Il refuse de se mordre la queue, par principe.", "An earthworm eats apples and grows. On principle, it refuses to bite its own tail."],
  how: ["Dirige le ver avec les flèches, en glissant sur le terrain ou avec les boutons. Mange les pommes 🍎 pour grandir. Ne te mords pas. Au niveau 1, tu passes à travers les bords. Ensuite, les bords sont des murs, et dès le niveau 4 des cailloux 🪨 apparaissent.", "Steer the worm with the arrow keys, by swiping on the field or with the buttons. Eat apples 🍎 to grow. Don't bite yourself. On level 1 you go through the edges. After that the edges are walls, and from level 4 rocks 🪨 appear."],
  async start(g) {
    await intro(g);
    const N = 15, tick = L(.2, .17, .15, .13, .11), wrap = S.level === 1, rocks = S.level >= 4 ? L(0, 0, 0, 5, 9) : 0;
    screen(`<div class="card stack center">${hud([["🍎", "sc", 0]])}
      <div class="arena" id="ar" style="width:100%;box-sizing:border-box;aspect-ratio:1;width:100%;max-width:460px;padding:0;background:#8a5a3b"><canvas id="cv"></canvas></div>
      <div style="display:grid;grid-template-columns:repeat(3,64px);gap:6px;justify-content:center"><span></span>${btn("dU", "⬆️", "alt small")}<span></span>${btn("dL", "⬅️", "alt small")}<span></span>${btn("dR", "➡️", "alt small")}<span></span>${btn("dD", "⬇️", "alt small")}<span></span></div>
      <div class="say" id="say">🪱 ${T("« J'ai faim depuis 1987. »", "\"I've been hungry since 1987.\"")}</div></div>`);
    const cv = $("#cv"), ctx = cv.getContext("2d"), W = 600; cv.width = W; cv.height = W; const C = W / N;
    let sn = [[7, 7], [6, 7], [5, 7]], dir = [1, 0], q = [], food, eaten = 0, acc = 0, over = false, stones = [];
    const free = () => { let p; do { p = [rint(0, N - 1), rint(0, N - 1)]; } while (sn.some(s => s[0] === p[0] && s[1] === p[1]) || stones.some(s => s[0] === p[0] && s[1] === p[1]) || (food && food[0] === p[0] && food[1] === p[1])); return p; };
    for (let i = 0; i < rocks; i++) { let p; do { p = free(); } while (Math.abs(p[1] - 7) < 2); stones.push(p); }
    food = free();
    const turn = d => { const D = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] }[d]; const last = q.length ? q[q.length - 1] : dir; if (D[0] === -last[0] && D[1] === -last[1]) return; if (q.length < 3) q.push(D); };
    ["L", "R", "U", "D"].forEach(d => on("d" + d, () => turn(d)));
    swipe(cv, turn); keys({ ArrowLeft: v => v && turn("L"), ArrowRight: v => v && turn("R"), ArrowUp: v => v && turn("U"), ArrowDown: v => v && turn("D") });
    const die = why => { over = true; fail(); say(why); after(1100, () => soloEnd(pl(eaten, ["pomme mangée", "pommes mangées"], ["apple eaten", "apples eaten"]), eaten, [8, 18, 30], [["Ver de terre timide", "Shy earthworm"], ["Lombric gourmand", "Greedy worm"], ["Anaconda de potager", "Vegetable-patch anaconda"], ["Dragon du Compost", "Compost Dragon"]], `🪱 ${T(`Longueur finale : ${sn.length} anneaux.`, `Final length: ${sn.length} segments.`)}`, "🪱")); };
    loop(dt => {
      if (!over) {
        acc += dt; const tk = Math.max(.07, tick - eaten * .002);
        while (acc >= tk && !over) {
          acc -= tk; if (q.length) dir = q.shift();
          let h = [sn[0][0] + dir[0], sn[0][1] + dir[1]];
          if (wrap) h = [(h[0] + N) % N, (h[1] + N) % N];
          else if (h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= N) { die("🧱 " + T("Le ver a foncé dans le mur du jardin.", "The worm ran into the garden wall.")); break; }
          if (stones.some(s => s[0] === h[0] && s[1] === h[1])) { die("🪨 " + T("Un caillou. Le ver ne l'avait pas vu, il n'a pas d'yeux.", "A rock. The worm didn't see it: it has no eyes.")); break; }
          if (sn.slice(0, -1).some(s => s[0] === h[0] && s[1] === h[1])) { die("😵 " + T("Le ver s'est mordu. Il est très déçu de lui-même.", "The worm bit itself. It's very disappointed in itself.")); break; }
          sn.unshift(h);
          if (h[0] === food[0] && h[1] === food[1]) { eaten++; setT("sc", eaten); beep(700 + eaten * 10, .05, "triangle"); food = free(); } else sn.pop();
        }
      }
      ctx.fillStyle = "#8a5a3b"; ctx.fillRect(0, 0, W, W);
      ctx.fillStyle = "rgba(255,255,255,.05)"; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if ((i + j) % 2) ctx.fillRect(i * C, j * C, C, C);
      stones.forEach(s => emo(ctx, "🪨", s[0] * C + C / 2, s[1] * C + C / 2, C * .9));
      emo(ctx, "🍎", food[0] * C + C / 2, food[1] * C + C / 2, C * .85);
      sn.forEach((s, i) => { ctx.fillStyle = i === 0 ? "#ff7fa8" : i % 2 ? "#ff9ab8" : "#f78aa9"; ctx.strokeStyle = "#2a1a1f"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(s[0] * C + C / 2, s[1] * C + C / 2, C * (i === 0 ? .48 : .42), 0, 7); ctx.fill(); ctx.stroke(); });
      const h = sn[0]; ctx.fillStyle = "#2a1a1f"; ctx.beginPath(); ctx.arc(h[0] * C + C / 2 + dir[0] * 6 - dir[1] * 6, h[1] * C + C / 2 + dir[1] * 6 - dir[0] * 6, 3, 0, 7); ctx.arc(h[0] * C + C / 2 + dir[0] * 6 + dir[1] * 6, h[1] * C + C / 2 + dir[1] * 6 + dir[0] * 6, 3, 0, 7); ctx.fill();
    });
  } });

/* 77. Le Casse-Briques de Tofu */
G({ n: 77, icon: "🧱", unit: ["tofus", "tofus"], stars: [20, 45, 75],
  name: ["Le Casse-Briques de Tofu", "Tofu Breakout"],
  pitch: ["Un mur de tofu bloque la cantine. Casse-le avec une boulette de viande. Ironie.", "A wall of tofu blocks the canteen. Smash it with a meatball. Irony."],
  how: ["Déplace le plateau en glissant le doigt (ou flèches). Renvoie la boulette 🧆 pour casser les tofus. Les tofus dorés 🟨 ont besoin de deux coups. 3 boulettes. Quand le mur est détruit, un nouveau arrive, plus rapide.", "Move the tray by sliding your finger (or arrow keys). Bounce the meatball 🧆 to break the tofus. Golden tofus 🟨 take two hits. 3 meatballs. When the wall is gone a faster one arrives."],
  async start(g) {
    await intro(g);
    const v0 = L(330, 380, 430, 480, 530), pw = L(130, 115, 100, 90, 80), hard = L(0, .1, .2, .3, .4);
    screen(`<div class="card stack center">${hud([["🧱", "sc", 0], ["🧆", "lv", 3]])}${arenaHtml(470, "#fff6e0")}
      <div class="say" id="say">🍽️ ${T("La cantine ouvre quand le mur tombe.", "The canteen opens when the wall falls.")}</div></div>`);
    const { cv, ctx, W, H } = canvasSetup();
    let px = W / 2, ball = null, bricks = [], broke = 0, lives = 3, over = false, wave = 0, kL = 0, kR = 0;
    const wall = () => { wave++; bricks = []; const cols = 8, rows = Math.min(7, 3 + wave), bw = (W - 40) / cols; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) bricks.push({ x: 20 + c * bw, y: 50 + r * 34, w: bw - 6, h: 28, hp: Math.random() < hard ? 2 : 1 }); };
    const serve = () => { ball = { x: px, y: H - 70, vx: 0, vy: 0, stuck: true }; };
    const launch = () => { if (ball && ball.stuck && !over) { const sp = v0 * Math.min(1.36, 1 + (wave - 1) * .12); const a = -Math.PI / 2 + (Math.random() - .5) * .8; ball.vx = Math.cos(a) * sp; ball.vy = Math.sin(a) * sp; ball.stuck = false; } };
    cv.addEventListener("pointerdown", e => { px = clamp(cpos(cv, e)[0], pw / 2, W - pw / 2); launch(); }); cv.addEventListener("pointermove", e => { px = clamp(cpos(cv, e)[0], pw / 2, W - pw / 2); });
    keys({ ArrowLeft: v => kL = v ? 1 : 0, ArrowRight: v => kR = v ? 1 : 0, " ": v => v && launch() });
    wall(); serve();
    loop(dt => {
      if (!over) {
        px = clamp(px + (kR - kL) * 600 * dt, pw / 2, W - pw / 2);
        if (ball.stuck) { ball.x = px; ball.y = H - 62; }
        else {
          const steps = 3; for (let s = 0; s < steps; s++) {
            ball.x += ball.vx * dt / steps; ball.y += ball.vy * dt / steps;
            if (ball.x < 12 || ball.x > W - 12) { ball.vx *= -1; ball.x = clamp(ball.x, 12, W - 12); }
            if (ball.y < 12) { ball.vy = Math.abs(ball.vy); }
            if (ball.vy > 0 && ball.y > H - 60 && ball.y < H - 36 && Math.abs(ball.x - px) < pw / 2 + 10) {
              const off = (ball.x - px) / (pw / 2), sp = Math.min(Math.hypot(ball.vx, ball.vy) * 1.01, v0 * 1.6); const a = -Math.PI / 2 + off * 1.05; ball.vx = Math.cos(a) * sp; ball.vy = Math.sin(a) * sp; beep(330, .04, "sine");
            }
            for (const b of bricks) {
              if (b.hp <= 0) continue;
              if (ball.x > b.x - 10 && ball.x < b.x + b.w + 10 && ball.y > b.y - 10 && ball.y < b.y + b.h + 10) {
                const ox = Math.min(ball.x - (b.x - 10), b.x + b.w + 10 - ball.x), oy = Math.min(ball.y - (b.y - 10), b.y + b.h + 10 - ball.y);
                if (ox < oy) ball.vx *= -1; else ball.vy *= -1;
                b.hp--; if (b.hp <= 0) { broke++; setT("sc", broke); beep(600 + (broke % 12) * 40, .04, "triangle"); } else beep(900, .03);
                break;
              }
            }
          }
          if (ball.y > H + 20) {
            lives--; setT("lv", lives); fail();
            if (lives <= 0) { over = true; say("🍽️ " + T("Plus de boulettes. La cantine restera fermée.", "Out of meatballs. The canteen stays shut.")); after(1000, () => soloEnd(pl(broke, ["tofu cassé", "tofus cassés"], ["tofu broken", "tofus broken"]), broke, [20, 45, 75], [["Végétarien·ne contrarié·e", "Annoyed vegetarian"], ["Démolisseur·se de cantine", "Canteen wrecker"], ["Terreur du Soja", "Soy Terror"], ["Grand·e Destructeur·rice de Tofu", "Great Tofu Destroyer"]], `🧱 ${T(`Mur n°${wave} atteint.`, `Reached wall #${wave}.`)}`, "🧆")); }
            else { say("🧆 " + T("Boulette perdue. Une nouvelle sort de la sauce.", "Meatball lost. A new one rises from the sauce.")); serve(); }
          }
          if (bricks.every(b => b.hp <= 0)) { yay(); say("🎉 " + T("Mur détruit ! Un autre arrive, plus ferme.", "Wall destroyed! Another one arrives, firmer.")); wall(); serve(); }
        }
      }
      ctx.fillStyle = "#fff6e0"; ctx.fillRect(0, 0, W, H);
      for (const b of bricks) { if (b.hp <= 0) continue; ctx.fillStyle = b.hp > 1 ? "#ffd23f" : "#fffdf6"; ctx.strokeStyle = "#2a1a1f"; ctx.lineWidth = 3; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.strokeRect(b.x, b.y, b.w, b.h); ctx.fillStyle = "rgba(42,26,31,.15)"; ctx.fillRect(b.x + 6, b.y + 6, 6, 6); ctx.fillRect(b.x + b.w - 14, b.y + b.h - 12, 6, 6); }
      ctx.fillStyle = "#c0c7cf"; ctx.strokeStyle = "#2a1a1f"; ctx.lineWidth = 4; ctx.fillRect(px - pw / 2, H - 48, pw, 16); ctx.strokeRect(px - pw / 2, H - 48, pw, 16);
      if (ball) emo(ctx, "🧆", ball.x, ball.y, 30);
      if (ball && ball.stuck && !over) { ctx.fillStyle = "rgba(42,26,31,.6)"; ctx.font = "bold 24px Nunito, sans-serif"; ctx.textAlign = "center"; ctx.fillText(T("Tape pour lancer", "Tap to launch"), W / 2, H / 2 + 60); }
    });
  } });

/* 78. La Poule Philosophe : traverser la route */
G({ n: 78, icon: "🐔", unit: ["traversées", "crossings"], stars: [3, 6, 10],
  name: ["La Poule Philosophe", "The Philosopher Chicken"],
  pitch: ["Pourquoi la poule traverse-t-elle la route ? Elle-même se pose la question.", "Why did the chicken cross the road? It's asking itself the same thing."],
  how: ["Fais traverser la poule jusqu'en haut avec les flèches, les boutons ou en glissant. Évite les voitures. Chaque traversée réussie lui donne une nouvelle réponse philosophique, et la circulation accélère (jusqu'à un certain point). 3 vies, 90 secondes.", "Get the chicken across to the top with the arrow keys, the buttons or a swipe. Avoid the cars. Each successful crossing gives it a new philosophical answer, and the traffic speeds up (up to a point). 3 lives, 90 seconds."],
  async start(g) {
    await intro(g);
    const spd = L(110, 140, 170, 200, 230), dens = L(.6, .75, .9, 1, 1.1);
    const WHY = [["« Pour atteindre l'autre côté. Mais l'autre côté de quoi ? »", "\"To get to the other side. But the other side of what?\""], ["« Parce que la route était là. »", "\"Because the road was there.\""], ["« Je traverse, donc je suis. »", "\"I cross, therefore I am.\""], ["« De l'autre côté, il y a une autre route. »", "\"On the other side, there's another road.\""], ["« L'œuf a traversé avant moi. »", "\"The egg crossed before me.\""], ["« Je cherchais le sens de la vie. J'ai trouvé un rond-point. »", "\"I was looking for the meaning of life. I found a roundabout.\""], ["« Nietzsche était un coq, tu sais. »", "\"Nietzsche was a rooster, you know.\""]];
    const ROWS = 9;
    screen(`<div class="card stack center">
      <div class="row" style="justify-content:space-between;width:100%;flex-wrap:nowrap">${hud([["🐔", "sc", 0], ["❤️", "lv", 3]])}<div class="timer" id="tm">90</div></div>
      ${arenaHtml(470, "#6b7280")}
      <div style="display:grid;grid-template-columns:repeat(3,64px);gap:6px;justify-content:center"><span></span>${btn("dU", "⬆️", "alt small")}<span></span>${btn("dL", "⬅️", "alt small")}${btn("dD", "⬇️", "alt small")}${btn("dR", "➡️", "alt small")}</div>
      <div class="say" id="say">🐔 ${T("« Je vais traverser. Je ne sais pas encore pourquoi. »", "\"I'm going to cross. I don't know why yet.\"")}</div></div>`);
    const { cv, ctx, W, H } = canvasSetup();
    const RH = H / ROWS, CW = W / 9; let cx = 4, cy = ROWS - 1, score = 0, lives = 3, over = false, inv = 0;
    const lanes = []; for (let r = 1; r < ROWS - 1; r++) { if (r === 4) { lanes.push(null); continue; } const d = r % 2 ? 1 : -1; const v = spd * (0.7 + Math.random() * .7) * d; const cars = []; let x = Math.random() * 200; while (x < W + 200) { cars.push({ x, e: pick(["🚗", "🚕", "🚙", "🚌", "🚚", "🛻", "🏍️"]) }); x += rint(170, 330) / dens; } lanes.push({ r, v, v0: v, cars }); }
    const mv = d => { if (over) return; const D = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] }[d]; cx = clamp(cx + D[0], 0, 8); cy = clamp(cy + D[1], 0, ROWS - 1); beep(500, .03, "sine");
      if (cy === 0) { score++; setT("sc", score); yay(); say("🐔 " + T(WHY[(score - 1) % WHY.length])); cy = ROWS - 1; lanes.forEach(l => l && (l.v = Math.sign(l.v) * Math.min(Math.abs(l.v) * 1.12, Math.abs(l.v0) * 1.8))); } };
    ["L", "R", "U", "D"].forEach(d => on("d" + d, () => mv(d))); swipe(cv, mv);
    cv.addEventListener("click", e => { const [x, y] = cpos(cv, e); const hx = cx * CW + CW / 2, hy = cy * RH + RH / 2; if (Math.abs(x - hx) > Math.abs(y - hy)) mv(x > hx ? "R" : "L"); else mv(y > hy ? "D" : "U"); });
    keys({ ArrowLeft: v => v && mv("L"), ArrowRight: v => v && mv("R"), ArrowUp: v => v && mv("U"), ArrowDown: v => v && mv("D") });
    const finish = () => { if (over) return; over = true; cd.stop(); after(800, () => soloEnd(pl(score, ["traversée", "traversées"], ["crossing", "crossings"]), score, [3, 6, 10], [["Poule indécise", "Undecided hen"], ["Poule curieuse", "Curious hen"], ["Poule existentialiste", "Existentialist hen"], ["Socrate à Plumes", "Feathered Socrates"]], `🥚 ${T("Conclusion de la poule : « La route, c'était moi. »", "The chicken's conclusion: \"I was the road all along.\"")}`, "🐔")); };
    const cd = countdown(90, "tm", finish);
    loop(dt => {
      inv = Math.max(0, inv - dt);
      lanes.forEach(l => { if (!l) return; l.cars.forEach(c => { c.x += l.v * dt; if (l.v > 0 && c.x > W + 120) c.x -= W + 340; if (l.v < 0 && c.x < -120) c.x += W + 340; }); });
      if (!over && !inv) { const l = lanes[cy - 1]; if (l && l.cars.some(c => Math.abs(c.x - (cx * CW + CW / 2)) < CW * .75)) { lives--; setT("lv", lives); fail(); inv = 1; say("🪶 " + T("Pouf. Des plumes partout. La poule se relève, pensive.", "Poof. Feathers everywhere. The chicken gets up, pensive.")); cy = ROWS - 1; if (lives <= 0) finish(); } }
      ctx.fillStyle = "#6b7280"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#7fbf5a"; ctx.fillRect(0, 0, W, RH); ctx.fillRect(0, (ROWS - 1) * RH, W, RH); ctx.fillRect(0, 4 * RH, W, RH);
      ctx.fillStyle = "rgba(255,255,255,.6)"; for (let r = 1; r < ROWS - 1; r++) if (r !== 4 && r !== 3 && r !== 7) for (let x = 0; x < W; x += 60) ctx.fillRect(x, r * RH + RH - 2, 30, 4);
      emo(ctx, "🌽", W / 2, RH / 2, RH * .7); emo(ctx, "🏠", 40, RH / 2, RH * .7);
      lanes.forEach(l => { if (!l) return; l.cars.forEach(c => { ctx.save(); ctx.translate(c.x, l.r * RH + RH / 2); if (l.v > 0) ctx.scale(-1, 1); emo(ctx, c.e, 0, 0, RH * .85); ctx.restore(); }); });
      if (!(inv && Math.floor(inv * 10) % 2)) emo(ctx, "🐔", cx * CW + CW / 2, cy * RH + RH / 2, RH * .8);
    });
  } });

/* 79. Les Lampes du Château Hanté : lights out */
G({ n: 79, icon: "🏰", unit: ["salles", "rooms"], stars: [2, 4, 6],
  name: ["Les Lampes du Château Hanté", "The Haunted Castle Lamps"],
  pitch: ["Les fantômes veulent dormir. Éteins toutes les lampes. Chaque interrupteur est mal câblé.", "The ghosts want to sleep. Switch off every lamp. Every switch is badly wired."],
  how: ["Taper une lampe inverse elle-même et ses voisines (haut, bas, gauche, droite). Éteins toutes les lampes pour passer à la salle suivante. Tu as 120 secondes pour visiter le plus de salles possible. Le nombre de coups minimum est affiché.", "Tapping a lamp flips it and its neighbours (up, down, left, right). Switch every lamp off to move to the next room. You have 120 seconds to clear as many rooms as possible. The minimum number of moves is shown."],
  async start(g) {
    await intro(g);
    const N = L(3, 3, 4, 4, 5), presses = L(2, 4, 4, 6, 6);
    let grid, rooms = 0, over = false, moves = 0, min = 0;
    screen(`<div class="card stack center">
      <div class="row" style="justify-content:space-between;width:100%;flex-wrap:nowrap">${hud([["🏰", "sc", 0], ["👆", "mv", 0], ["🎯", "mn", 0]])}<div class="timer" id="tm">120</div></div>
      <div class="arena" id="ar" style="width:100%;box-sizing:border-box;padding:14px;background:#1e1838"><div id="gd" style="display:grid;grid-template-columns:repeat(${N},1fr);gap:8px;max-width:${N * 90}px;margin:0 auto"></div></div>
      ${btn("rs", "🔄 " + T("Recommencer la salle", "Reset the room"), "alt small")}
      <div class="say" id="say">👻 ${T("« Éteins. On a sommeil. »", "\"Lights out. We're sleepy.\"")}</div></div>`);
    let start;
    const flipAt = (gr, r, c) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const y = r + a, x = c + b; if (y >= 0 && x >= 0 && y < N && x < N) gr[y][x] ^= 1; });
    const build = () => {
      do { grid = Array.from({ length: N }, () => Array(N).fill(0)); const used = new Set(); while (used.size < presses) used.add(rint(0, N * N - 1)); used.forEach(k => flipAt(grid, Math.floor(k / N), k % N)); min = used.size; } while (grid.flat().every(v => !v));
      start = grid.map(r => [...r]); moves = 0; setT("mv", 0); setT("mn", min); draw();
    };
    const draw = () => { $("#gd").innerHTML = grid.flat().map((v, k) => `<button data-k="${k}" aria-label="${v ? T("Allumée", "On") : T("Éteinte", "Off")}" style="aspect-ratio:1;border:3px solid #fff;border-radius:16px;background:${v ? "#ffd23f" : "#2b2350"};font-size:2.2rem;cursor:pointer;box-shadow:${v ? "0 0 22px #ffd23f" : "none"}">${v ? "💡" : "👻"}</button>`).join(""); };
    $("#gd").addEventListener("click", e => {
      const b = e.target.closest("[data-k]"); if (!b || over) return; const k = +b.dataset.k;
      flipAt(grid, Math.floor(k / N), k % N); moves++; setT("mv", moves); beep(300 + rint(0, 200), .04, "triangle"); draw();
      if (grid.flat().every(v => !v)) { rooms++; setT("sc", rooms); yay(); say(`😴 ${T("Salle éteinte. Les fantômes ronflent.", "Room dark. The ghosts are snoring.")} ${moves <= min ? T("Coups parfaits !", "Perfect moves!") : ""}`); after(700, () => { if (!over) build(); }); }
    });
    on("rs", () => { if (over) return; grid = start.map(r => [...r]); moves = 0; setT("mv", 0); draw(); beep(250, .05); });
    countdown(120, "tm", () => { over = true; soloEnd(pl(rooms, ["salle éteinte", "salles éteintes"], ["room cleared", "rooms cleared"]), rooms, [2, 4, 6], [["Électricien·ne effrayé·e", "Scared electrician"], ["Concierge du château", "Castle caretaker"], ["Maître des Interrupteurs", "Master of Switches"], ["Chuchoteur·se de Fantômes", "Ghost Whisperer"]], `👻 ${T("Les fantômes te remercient en faisant grincer une porte.", "The ghosts thank you by creaking a door.")}`, "🏰"); });
    build();
  } });

/* 80. Les Moustaches Égarées : memory */
G({ n: 80, icon: "🥸", unit: ["coups", "moves"], low: true, stars: () => { const p = L(6, 8, 10, 12, 15), mix = S.level >= 4; return [p * 3, Math.round(p * (mix ? 2.4 : 2.2)), Math.round(p * (mix ? 1.85 : 1.6))]; },
  name: ["Les Moustaches Égarées", "The Lost Moustaches"],
  pitch: ["Au vestiaire du Club des Moustachus, tout est mélangé. Retrouve les paires.", "At the Moustache Club cloakroom everything got mixed up. Find the pairs."],
  how: ["Retourne deux cartes. Si elles sont identiques, la paire reste découverte. Sinon, elles se retournent. Trouve toutes les paires en le moins de coups possible. Au niveau 4, les cartes se mélangent une fois en cours de partie.", "Flip two cards. If they match, the pair stays face up. If not, they flip back. Find every pair in as few moves as possible. On level 4 and up, the cards get shuffled once mid-game."],
  async start(g) {
    await intro(g);
    const P = L(6, 8, 10, 12, 15), mix = S.level >= 4;
    const ICONS = shuffle(["🥸", "🧔", "🎩", "🧐", "🦭", "🐱", "🐯", "🦁", "🐭", "👨‍🦰", "🤠", "🧙", "🎅", "🦫", "🐹", "🧛", "🐶", "🦊"]).slice(0, P);
    let cards = shuffle([...ICONS, ...ICONS]).map(e => ({ e, up: false, done: false })), open = [], moves = 0, found = 0, lock = false, mixed = false;
    const cols = P <= 6 ? 4 : P <= 8 ? 4 : P <= 10 ? 5 : P <= 12 ? 6 : 6;
    screen(`<div class="card stack center">${hud([["👆", "sc", 0], ["🥸", "pr", `0/${P}`]])}
      <div class="arena" id="ar" style="width:100%;box-sizing:border-box;padding:10px;background:#7b3fa0"><div id="gd" style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px;max-width:${cols * 82}px;margin:0 auto"></div></div>
      <div class="say" id="say">🎩 ${T("« J'ai déposé une moustache en 1922. Je la veux. »", "\"I left a moustache here in 1922. I want it back.\"")}</div></div>`);
    const draw = () => { $("#gd").innerHTML = cards.map((c, i) => `<button data-i="${i}" style="aspect-ratio:3/4;border:3px solid var(--ink);border-radius:12px;background:${c.done ? "#2ed3a0" : c.up ? "#fff" : "#ffd23f"};font-size:${cols > 5 ? 1.7 : 2.1}rem;cursor:pointer;padding:0">${c.up || c.done ? c.e : "❔"}</button>`).join(""); };
    draw();
    $("#gd").addEventListener("click", e => {
      const b = e.target.closest("[data-i]"); if (!b || lock) return; const i = +b.dataset.i, c = cards[i]; if (c.up || c.done) return;
      c.up = true; open.push(i); beep(520, .03, "triangle"); draw();
      if (open.length === 2) {
        moves++; setT("sc", moves); const [a, bb] = open.map(k => cards[k]);
        if (a.e === bb.e) { a.done = bb.done = true; open = []; found++; setT("pr", `${found}/${P}`); beep(880, .08, "triangle"); draw();
          if (found === P) { lock = true; after(600, () => soloEnd(pl(moves, ["coup", "coups"], ["move", "moves"]), moves, starsOf(g), [["Vestiaire en désordre", "Messy cloakroom"], ["Préposé·e au vestiaire", "Cloakroom attendant"], ["Mémoire d'éléphant moustachu", "Moustached elephant memory"], ["Gardien·ne Suprême des Moustaches", "Supreme Moustache Keeper"]], `🥸 ${T("Toutes les moustaches ont retrouvé leur propriétaire. Sauf une, qui a refait sa vie.", "Every moustache found its owner. Except one, which started a new life.")}`, "🥸", { low: true })); }
          else if (mix && !mixed && found === Math.floor(P / 2)) { mixed = true; lock = true; after(500, () => { const rest = cards.filter(c => !c.done); const sh = shuffle(rest.map(c => c.e)); rest.forEach((c, k) => c.e = sh[k]); say("🌀 " + T("Un courant d'air ! Les cartes restantes ont été mélangées.", "A draught! The remaining cards got shuffled.")); draw(); lock = false; }); }
        } else { lock = true; after(750, () => { a.up = bb.up = false; open = []; lock = false; draw(); }); }
      }
    });
  } });
