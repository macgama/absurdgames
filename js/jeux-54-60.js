"use strict";
/* Jeux 54 à 60 : solo 54-57, multijoueur 58-60 */

/* 54. Tuyauterie de Soupe : tourner les tuyaux */
G({ n: 54, icon: "🍲", unit: ["soupes", "soups"], stars: [2, 4, 7],
  name: ["Tuyauterie de Soupe", "Soup Plumbing"],
  pitch: ["Tourne les tuyaux pour amener la soupe de Mamie au client avant qu'elle refroidisse.", "Turn the pipes to get Grandma's soup to the customer before it goes cold."],
  how: ["Tape un tuyau pour le faire tourner. La soupe part de Mamie 👵 à gauche et doit arriver au client à droite. Chaque soupe livrée rapporte du temps. Plus le niveau monte, plus la tuyauterie est grande et le temps court.", "Tap a pipe to rotate it. The soup leaves Grandma 👵 on the left and must reach the customer on the right. Each soup delivered earns extra time. Higher levels mean bigger plumbing and less time."],
  async start(g) {
    await intro(g);
    const N = L(4, 5, 5, 6, 6), T0 = L(100, 95, 85, 80, 75), bonus = L(12, 10, 9, 8, 7);
    const DIRS = [[-1, 0, 1, 4], [0, 1, 2, 8], [1, 0, 4, 1], [0, -1, 8, 2]];
    const rot = m => ((m << 1) | (m >> 3)) & 15;
    const CLIENTS = ["🧑", "👴", "🧛", "👽", "🤠", "👮", "🦖", "🤖"];
    const QUOTES = [["« Elle a traversé 14 tuyaux, elle a un goût de voyage. »", "\"It went through 14 pipes. It tastes of travel.\""], ["« Tiède. Comme ma vie. Merci. »", "\"Lukewarm. Like my life. Thanks.\""], ["« Il y a un écrou dedans. Délicieux. »", "\"There's a bolt in it. Delicious.\""], ["« C'est de la soupe ou du chauffage central ? »", "\"Is this soup or central heating?\""], ["« Mamie, c'est toi ? Je reconnais le goût du cuivre. »", "\"Grandma, is that you? I recognise the copper.\""], ["« Je voulais un café. Mais bon. »", "\"I wanted a coffee. But fine.\""], ["« Cinq étoiles pour la plomberie, deux pour le poireau. »", "\"Five stars for the plumbing, two for the leek.\""]];
    let grid, src, dst, served = 0, over = false, busy = false, client = pick(CLIENTS), moves = 0;
    const flow = () => {
      const f = new Set(); let ok = false;
      if (!(grid[src][0] & 8)) return { f, ok };
      const q = [[src, 0]]; f.add(src * N);
      while (q.length) {
        const [r, c] = q.shift();
        if (r === dst && c === N - 1 && (grid[r][c] & 2)) ok = true;
        for (const d of DIRS) {
          if (!(grid[r][c] & d[2])) continue;
          const nr = r + d[0], nc = c + d[1];
          if (nr < 0 || nr >= N || nc < 0 || nc >= N || !(grid[nr][nc] & d[3]) || f.has(nr * N + nc)) continue;
          f.add(nr * N + nc); q.push([nr, nc]);
        }
      }
      return { f, ok };
    };
    const build = () => {
      let path = null;
      for (let tries = 0; tries < 100 && !path; tries++) {
        const r0 = rint(0, N - 1), p = [[r0, 0]], seen = new Set([r0 * N]); let steps = 0;
        const minLen = N + rint(1, N);
        const dfs = () => {
          if (++steps > 4000) return false;
          const [r, c] = p[p.length - 1];
          if (c === N - 1 && p.length >= minLen) return true;
          for (const d of shuffle(DIRS)) {
            const nr = r + d[0], nc = c + d[1];
            if (nr < 0 || nr >= N || nc < 0 || nc >= N || seen.has(nr * N + nc)) continue;
            seen.add(nr * N + nc); p.push([nr, nc]);
            if (dfs()) return true;
            p.pop(); seen.delete(nr * N + nc);
          }
          return false;
        };
        if (dfs()) path = p;
      }
      grid = Array.from({ length: N }, () => Array.from({ length: N }, () => pick([5, 5, 3, 3, 3, 7, 1])));
      const bitTo = (a, b) => DIRS.find(d => a[0] + d[0] === b[0] && a[1] + d[1] === b[1])[2];
      path.forEach((cell, i) => {
        let m = 0;
        m |= i === 0 ? 8 : bitTo(cell, path[i - 1]);
        m |= i === path.length - 1 ? 2 : bitTo(cell, path[i + 1]);
        grid[cell[0]][cell[1]] = m;
      });
      src = path[0][0]; dst = path[path.length - 1][0];
      for (let k = 0; k < 30; k++) {
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const t = rint(0, 3); for (let j = 0; j < t; j++) grid[r][c] = rot(grid[r][c]); }
        if (!flow().ok) break;
      }
      client = pick(CLIENTS); moves = 0;
    };
    const svg = (m, wet) => {
      const col = wet ? "#ff9f1c" : "#9aa5b1", ends = { 1: [50, 0], 2: [100, 50], 4: [50, 100], 8: [0, 50] };
      const lines = [1, 2, 4, 8].filter(b => m & b).map(b => `<line x1="50" y1="50" x2="${ends[b][0]}" y2="${ends[b][1]}"/>`).join("");
      return `<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true"><g stroke="#2a1a1f" stroke-width="34" stroke-linecap="round">${lines}</g><g stroke="${col}" stroke-width="22" stroke-linecap="round">${lines}</g><circle cx="50" cy="50" r="13" fill="${col}" stroke="#2a1a1f" stroke-width="4"/></svg>`;
    };
    screen(`<div class="card stack">
      <div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div class="row"><span class="tag">🍲 <b id="sc">0</b></span><span class="tag">🔧 <b id="mv">0</b></span></div><div class="timer" id="tm">${T0}</div></div>
      <div id="gd" style="display:grid;grid-template-columns:34px repeat(${N},1fr) 34px;gap:3px;width:100%;max-width:440px;margin:0 auto;align-items:center"></div>
      <div class="say" id="say">👵 ${T("« Ma soupe doit arriver chaude. Comme en 1957. »", "\"My soup must arrive hot. Like in 1957.\"")}</div></div>`);
    const draw = () => {
      const { f } = flow(); let h = "";
      for (let r = 0; r < N; r++) {
        h += `<div style="font-size:1.6rem;text-align:center">${r === src ? "👵" : ""}</div>`;
        for (let c = 0; c < N; c++) h += `<button data-k="${r * N + c}" aria-label="${T("Tuyau", "Pipe")}" style="aspect-ratio:1;padding:2px;border:2px solid var(--ink);border-radius:10px;background:${f.has(r * N + c) ? "#fff1d6" : "#fff"};cursor:pointer">${svg(grid[r][c], f.has(r * N + c))}</button>`;
        h += `<div style="font-size:1.6rem;text-align:center">${r === dst ? client : ""}</div>`;
      }
      $("#gd").innerHTML = h;
    };
    const finish = () => { if (over) return; over = true; cd.stop(); after(500, () => end(T(`${served} soupe${served > 1 ? "s" : ""} livrée${served > 1 ? "s" : ""}`, `${served} soup${served === 1 ? "" : "s"} delivered`), `<p class="big-t">${served >= 7 ? T("Plombier·e Étoilé·e", "Michelin-Starred Plumber") : served >= 4 ? T("Tuyauteur·se de Talent", "Gifted Piper") : served >= 2 ? T("Apprenti·e Robinet", "Tap Apprentice") : T("La soupe est froide", "The soup went cold")}</p><div class="banner">👵 ${T("Mamie : « De mon temps, on livrait la soupe à pied. »", "Grandma: \"In my day, we delivered soup on foot.\"")}</div>`, "🍲", { score: served })); };
    const cd = countdown(T0, "tm", finish);
    build(); draw();
    $("#gd").addEventListener("click", e => {
      const b = e.target.closest("[data-k]"); if (!b || over || busy) return;
      const k = +b.dataset.k, r = Math.floor(k / N), c = k % N;
      grid[r][c] = rot(grid[r][c]); moves++; $("#mv").textContent = moves; beep(380 + rint(0, 120), .03, "triangle");
      draw();
      if (flow().ok) {
        busy = true; served++; $("#sc").textContent = served; cd.add(bonus); yay();
        $("#say").innerHTML = `${client} ${T(pick(QUOTES))} <b>+${bonus} s</b>`;
        after(900, () => { if (over) return; build(); draw(); busy = false; });
      }
    });
  } });

/* 55. La Tour de Fromages : empiler au bon moment */
G({ n: 55, icon: "🧀", unit: ["étages", "floors"], stars: [10, 20, 35],
  name: ["La Tour de Fromages", "The Cheese Tower"],
  pitch: ["Empile des fromages qui se balancent. Ce qui dépasse est coupé.", "Stack swinging cheeses. Whatever sticks out gets cut off."],
  how: ["Un fromage passe au-dessus de la tour : tape (ou Espace) pour le lâcher. Ce qui dépasse est tranché, le fromage suivant est plus petit. Un lâcher parfait ne coupe rien, et 3 parfaits d'affilée font grossir le fromage. À partir du niveau 3, une souris grignote le sommet.", "A cheese slides above the tower: tap (or Space) to drop it. Whatever overhangs is sliced off and the next cheese is smaller. A perfect drop cuts nothing, and 3 perfects in a row make the cheese grow. From level 3, a mouse nibbles the top."],
  async start(g) {
    await intro(g);
    const spd0 = L(240, 290, 340, 390, 440), mouse = S.level >= 3, jerky = S.level >= 4, flips = S.level >= 5;
    const CH = [["Comté", "Cheddar", "#ffd23f"], ["Emmental", "Emmental", "#ffe27a"], ["Roquefort", "Stilton", "#e9eef5"], ["Mimolette", "Red Leicester", "#ff9a3c"], ["Brie", "Brie", "#fff1c9"], ["Raclette", "Raclette", "#ffd66b"], ["Fromage qui pue", "Stinky cheese", "#d8e08a"], ["Fromage de Mamie", "Grandma's cheese", "#f7c873"], ["Gouda philosophe", "Philosophical Gouda", "#ffb94d"], ["Tomme", "Wensleydale", "#f3e3b5"]];
    const SAY = [["La tour attire déjà des touristes.", "The tower is already drawing tourists."], ["Un architecte pleure quelque part.", "Somewhere, an architect is crying."], ["Ça sent fort au 12e étage.", "It smells strong on floor 12."], ["La mairie veut la classer monument.", "The town hall wants it listed."], ["Une souris a déposé un permis de construire.", "A mouse has filed for planning permission."], ["Les pigeons réservent déjà le dernier étage.", "Pigeons are already booking the top floor."]];
    screen(`<div class="card stack">
      <div class="row center"><span class="tag">🧀 <b id="sc">0</b></span><span class="tag">✨ ${T("Parfaits", "Perfects")} <b id="pf">0</b></span></div>
      <div class="arena" id="ar" style="height:430px;touch-action:none;padding:0;overflow:hidden"><canvas id="cv" style="width:100%;height:100%;display:block"></canvas></div>
      ${btn("drop", "⬇️ " + T("Lâcher le fromage", "Drop the cheese"), "big mint")}
      <div class="say" id="say">🧀 ${T("Le premier fromage est posé sur l'assiette. Il est confiant.", "The first cheese is on the plate. It feels confident.")}</div></div>`);
    const cv = $("#cv"), ar = $("#ar"), ctx = cv.getContext("2d");
    const W = 600, H = Math.round(600 * ar.clientHeight / Math.max(1, ar.clientWidth)) || 760; cv.width = W; cv.height = H;
    const LH = 42, BASEY = H - 50;
    const tower = [{ x: 150, w: 300, t: 0 }];
    let cur = null, dir = 1, cam = 0, over = false, perfect = 0, perfTot = 0, debris = [], lastDrop = 0, tm = 0, nib = null;
    const newCheese = () => { const top = tower[tower.length - 1]; cur = { x: dir > 0 ? -top.w * .2 : W - top.w * .8, w: top.w, t: (tower.length) % CH.length }; };
    newCheese();
    const holes = (i, x, y, w) => { let s = i * 9301 + 49297; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; ctx.fillStyle = "rgba(160,110,20,.28)"; for (let k = 0; k < Math.max(1, w / 50); k++) { ctx.beginPath(); ctx.arc(x + 10 + r() * (w - 20), y + 10 + r() * (LH - 20), 4 + r() * 6, 0, 7); ctx.fill(); } };
    const cheese = (c, i, y) => {
      const col = CH[c.t][2]; ctx.fillStyle = col; ctx.strokeStyle = "#2a1a1f"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(c.x, y, c.w, LH, 10) : ctx.rect(c.x, y, c.w, LH); ctx.fill(); ctx.stroke();
      if (CH[c.t][0] === "Roquefort") { ctx.fillStyle = "#5b7db8"; for (let k = 0; k < c.w / 22; k++) ctx.fillRect(c.x + 8 + (k * 37 + i * 11) % Math.max(10, c.w - 16), y + 8 + (k * 13) % (LH - 16), 5, 5); }
      else holes(i + 1, c.x, y, c.w);
      if (c.w > 110) { ctx.fillStyle = "rgba(42,26,31,.75)"; ctx.font = "bold 18px Nunito, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(T(CH[c.t][0], CH[c.t][1]), c.x + c.w / 2, y + LH / 2 + 1); }
    };
    const yOf = i => BASEY - (i + 1) * LH + cam;
    const finish = () => {
      if (over) return; over = true; const h = tower.length - 1;
      $("#say").textContent = "💥 " + T("Le fromage est tombé à côté. La tour a perdu son élan.", "The cheese missed. The tower has lost its momentum."); fail();
      after(1300, () => end(T(`${h} étage${h > 1 ? "s" : ""} de fromage`, `${h} floor${h === 1 ? "" : "s"} of cheese`), `<p class="big-t">${h >= 35 ? T("Architecte Fromager Légendaire", "Legendary Cheese Architect") : h >= 20 ? T("Maître Affineur des Hauteurs", "High-Altitude Cheesemaster") : h >= 10 ? T("Grimpeur·se de Gruyère", "Gruyère Climber") : T("Plateau de fromages", "Cheese platter")}</p><div class="banner">🧀 ${T(`${perfTot} lâcher${perfTot > 1 ? "s" : ""} parfait${perfTot > 1 ? "s" : ""}. La tour a été mangée par le quartier le soir même.`, `${perfTot} perfect drop${perfTot === 1 ? "" : "s"}. The neighbourhood ate the tower that same evening.`)}</div>`, "🧀", { score: h }));
    };
    const drop = () => {
      if (over || !cur) return; const now = performance.now(); if (now - lastDrop < 180) return; lastDrop = now;
      const top = tower[tower.length - 1]; const l = Math.max(cur.x, top.x), r = Math.min(cur.x + cur.w, top.x + top.w), ov = r - l;
      if (ov <= 4) { debris.push({ x: cur.x, w: cur.w, y: yOf(tower.length), vy: 0, t: cur.t, rot: 0 }); cur = null; return finish(); }
      if (Math.abs(cur.x - top.x) <= 7) {
        cur.x = top.x; perfect++; perfTot++; beep(880 + perfect * 60, .08, "triangle");
        if (perfect >= 3) { const gw = Math.min(300, cur.w + 16); cur.x -= (gw - cur.w) / 2; cur.w = gw; toast("✨ " + T("Triple parfait : le fromage gonfle !", "Triple perfect: the cheese swells!")); }
        tower.push({ x: cur.x, w: cur.w, t: cur.t });
      } else {
        perfect = 0; beep(420, .06);
        if (cur.x < top.x) debris.push({ x: cur.x, w: top.x - cur.x, y: yOf(tower.length), vy: 0, t: cur.t, rot: 0 });
        if (cur.x + cur.w > top.x + top.w) debris.push({ x: top.x + top.w, w: cur.x + cur.w - top.x - top.w, y: yOf(tower.length), vy: 0, t: cur.t, rot: 0 });
        tower.push({ x: l, w: ov, t: cur.t });
      }
      const h = tower.length - 1; $("#sc").textContent = h; $("#pf").textContent = perfTot;
      if (h % 5 === 0) $("#say").textContent = "🏙️ " + T(pick(SAY));
      if (mouse && h >= 4 && Math.random() < .22) nib = { side: Math.random() < .5 ? -1 : 1, t: 0 };
      dir = Math.random() < .5 ? 1 : -1; newCheese();
    };
    on("drop", drop);
    cv.addEventListener("pointerdown", e => { e.preventDefault(); drop(); });
    const kd = e => { if (e.key === " " || e.key === "Enter" || e.key === "ArrowDown") { e.preventDefault(); drop(); } };
    window.addEventListener("keydown", kd); onLeave(() => window.removeEventListener("keydown", kd));
    loop(dt => {
      tm += dt;
      if (cur && !over) {
        const h = tower.length - 1; let v = spd0 * (1 + Math.min(h, 40) * .015);
        if (jerky) v *= 1 + .55 * Math.sin(tm * 2.7);
        if (flips && Math.random() < dt * .5) dir = -dir;
        cur.x += dir * v * dt;
        if (cur.x + cur.w > W + 40) { cur.x = W + 40 - cur.w; dir = -1; }
        if (cur.x < -40) { cur.x = -40; dir = 1; }
      }
      if (nib && !over) {
        nib.t += dt; const top = tower[tower.length - 1];
        if (nib.t > 1.2) { if (top.w > 50 && tower.length > 1) { const bite = Math.min(22, top.w - 30); top.w -= bite; if (nib.side < 0) top.x += bite; if (cur) { cur.w = Math.min(cur.w, top.w); } beep(1200, .04); $("#say").textContent = "🐭 " + T("Une souris a grignoté le dernier étage.", "A mouse nibbled the top floor."); } nib = null; }
      }
      const want = Math.max(0, (tower.length + 2) * LH - H * .62); cam += (want - cam) * Math.min(1, dt * 4);
      const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, cam > 900 ? "#1d2a55" : "#9fd8ff"); sky.addColorStop(1, "#fff1d6"); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "rgba(255,255,255,.6)"; for (let k = 0; k < 5; k++) { const cy = ((k * 197 + cam * .3) % (H + 100)) - 50; ctx.beginPath(); ctx.ellipse((k * 151) % W, cy, 60, 18, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = "#fff"; ctx.strokeStyle = "#2a1a1f"; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(W / 2, BASEY + 12 + cam, 210, 22, 0, 0, 7); ctx.fill(); ctx.stroke();
      const first = Math.max(1, Math.floor((cam - 40) / LH));
      for (let i = first; i < tower.length; i++) { const y = yOf(i - 1); if (y < H + LH) cheese(tower[i], i, y); }
      if (tower.length === 1) cheese(tower[0], 0, yOf(-1));
      if (nib) { const top = tower[tower.length - 1]; ctx.font = "40px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("🐭", nib.side < 0 ? top.x + 10 : top.x + top.w - 10, yOf(tower.length - 2) - 22); }
      if (cur) cheese(cur, tower.length, yOf(tower.length) - 26 - Math.sin(tm * 6) * 3);
      debris = debris.filter(d => { d.vy += 1600 * dt; d.y += d.vy * dt; d.rot += dt * 3; ctx.save(); ctx.translate(d.x + d.w / 2, d.y + LH / 2); ctx.rotate(d.rot); ctx.translate(-d.w / 2, -LH / 2); cheese({ x: 0, w: d.w, t: d.t }, 3, 0); ctx.restore(); return d.y < H + 80; });
    });
  } });

/* 56. Le Chat Démolisseur : rattraper ce que le chat fait tomber */
G({ n: 56, icon: "🐈", unit: ["objets sauvés", "items saved"], stars: [15, 30, 50],
  name: ["Le Chat Démolisseur", "The Demolition Cat"],
  pitch: ["Rattrape tout ce que le chat pousse de l'étagère. Sauf le concombre.", "Catch everything the cat pushes off the shelf. Except the cucumber."],
  how: ["Le chat 🐈 s'approche d'un objet, le regarde dans les yeux, puis le pousse. Tape l'objet pendant sa chute pour le rattraper. Ne rattrape surtout pas le concombre 🥒 ni la facture 🧾 : laisse-les tomber, ça rapporte des points. 3 objets cassés et tu es renvoyé·e.", "The cat 🐈 walks up to an item, looks it in the eye, then pushes it. Tap the item as it falls to catch it. Do NOT catch the cucumber 🥒 or the bill 🧾: let them drop, that scores points. Break 3 items and you're fired."],
  async start(g) {
    await intro(g);
    const grav = L(700, 820, 950, 1080, 1200), warn = L(1, .85, .72, .6, .5), gap0 = L(1.9, 1.6, 1.35, 1.15, 1), trapP = L(.12, .16, .2, .24, .28), side = S.level >= 3, cats = S.level >= 4 ? 2 : 1;
    const GOOD = [["🏺", ["le vase de Mamie", "Grandma's vase"]], ["📱", ["ton téléphone", "your phone"]], ["☕", ["ta tasse préférée", "your favourite mug"]], ["🪴", ["la plante", "the plant"]], ["🎂", ["le gâteau", "the cake"]], ["🖼️", ["le tableau", "the painting"]], ["🍷", ["le verre", "the glass"]], ["⏰", ["le réveil", "the alarm clock"]], ["🥚", ["l'œuf", "the egg"]], ["🏆", ["le trophée", "the trophy"]], ["🎸", ["la guitare", "the guitar"]], ["💡", ["l'ampoule", "the light bulb"]]];
    const TRAP = [["🥒", ["Le chat a vu le concombre. Il fuit. +2", "The cat saw the cucumber. It flees. +2"]], ["🧾", ["La facture a disparu sous le frigo. +2", "The bill vanished under the fridge. +2"]]];
    screen(`<div class="card stack">
      <div class="row center"><span class="tag">🧺 <b id="sc">0</b></span><span class="tag">❤️ <b id="lv">3</b></span><span class="tag">🔥 <b id="cb">0</b></span></div>
      <div class="arena" id="ar" style="height:440px;touch-action:none;padding:0;overflow:hidden;background:linear-gradient(#ffe9d6 0 70%,#c99a6b 70% 100%)">
        <div style="position:absolute;left:4%;right:4%;top:92px;height:14px;background:#8b5a3c;border:3px solid var(--ink);border-radius:6px"></div>
        <div id="objs"></div></div>
      <div class="say" id="say">🐈 ${T("Le chat te regarde. Puis il regarde le vase. Puis toi.", "The cat looks at you. Then at the vase. Then at you.")}</div></div>`);
    const ar = $("#ar"), box = $("#objs"); const AW = ar.clientWidth || 360, AH = ar.clientHeight || 440, FLOOR = AH - 40, SLOTS = 5;
    let score = 0, lives = 3, combo = 0, over = false, t = 0, nextPush = 1.2, id = 0;
    const slotX = i => AW * (.12 + i * .19);
    const objs = []; const catEls = [];
    for (let c = 0; c < cats; c++) { const el = document.createElement("div"); el.textContent = "🐈"; el.style.cssText = `position:absolute;top:44px;left:${c ? AW - 60 : 10}px;font-size:2.6rem;transition:left .45s ease;pointer-events:none;z-index:3`; box.appendChild(el); catEls.push({ el, busy: false }); }
    const place = (i, delay = 0) => after(delay, () => {
      if (over) return;
      const trap = Math.random() < trapP; const it = trap ? pick(TRAP) : pick(GOOD);
      const el = document.createElement("button"); el.dataset.k = ++id; el.className = "fobj"; el.textContent = it[0];
      el.style.cssText = `position:absolute;left:${slotX(i) - 26}px;top:44px;width:56px;height:56px;font-size:2.4rem;line-height:1;border:0;background:none;padding:0;cursor:pointer;z-index:2;touch-action:none`;
      box.appendChild(el); if (window.emojify) emojify(el);
      const o = { el, i, x: slotX(i) - 26, y: 44, vx: 0, vy: 0, st: "shelf", trap, it, rot: 0 };
      el.addEventListener("pointerdown", e => { e.preventDefault(); grab(o); });
      objs[i] = o;
    });
    for (let i = 0; i < SLOTS; i++) place(i);
    const hud = () => { $("#sc").textContent = score; $("#lv").textContent = lives; $("#cb").textContent = combo; };
    const grab = o => {
      if (over || o.st !== "fall") return;
      o.st = "done";
      if (o.trap) { lives--; combo = 0; fail(); $("#say").textContent = o.it[0] === "🥒" ? "😾 " + T("Tu as rattrapé le concombre. Le chat ne te le pardonnera jamais.", "You caught the cucumber. The cat will never forgive you.") : "😩 " + T("Tu as rattrapé la facture. Il faut la payer, maintenant.", "You caught the bill. Now you have to pay it."); o.el.animate([{ transform: "scale(1.6)", opacity: 1 }, { transform: "scale(0)", opacity: 0 }], { duration: 400, fill: "forwards" }); }
      else { combo++; const pts = combo >= 5 ? 2 : 1; score += pts; beep(600 + Math.min(combo, 12) * 40, .06, "triangle"); if (combo === 5) toast("🔥 " + T("Série de 5 : chaque objet vaut double !", "5 in a row: every item is worth double!")); o.el.animate([{ transform: "scale(1.3)" }, { transform: `translate(${-o.x}px,${-o.y}px) scale(.3)`, opacity: 0 }], { duration: 450, fill: "forwards" }); }
      hud(); after(450, () => o.el.remove()); place(o.i, 600); if (lives <= 0) finish();
    };
    const land = o => {
      o.st = "done";
      if (o.trap) { score += 2; boing(); $("#say").textContent = T(o.it[1]); o.el.style.opacity = ".4"; }
      else { lives--; combo = 0; fail(); $("#say").textContent = "💥 " + T(`${T(o.it[1])} : en mille morceaux.`, `${T(o.it[1])}: in a thousand pieces.`); o.el.textContent = "💥"; ar.animate([{ transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "none" }], { duration: 250 }); }
      hud(); after(500, () => o.el.remove()); place(o.i, 700); if (lives <= 0) finish();
    };
    const finish = () => { if (over) return; over = true; after(900, () => end(T(`${score} objets sauvés`, `${score} items saved`), `<p class="big-t">${score >= 50 ? T("Gardien·ne du Salon", "Guardian of the Living Room") : score >= 30 ? T("Gardien de but domestique", "Household Goalkeeper") : score >= 15 ? T("Assistant·e du Chat", "Cat's Assistant") : T("Le chat a gagné", "The cat won")}</p><div class="banner">🐈 ${T("Le chat s'est endormi sur le clavier. Il n'a aucun regret.", "The cat fell asleep on the keyboard. It has no regrets.")}</div>`, "🐈", { score })); };
    const push = () => {
      const free = catEls.filter(c => !c.busy); if (!free.length) return;
      const ready = objs.map((o, i) => o && o.st === "shelf" ? i : -1).filter(i => i >= 0); if (!ready.length) return;
      const i = pick(ready), o = objs[i], cat = pick(free); cat.busy = true; o.st = "target";
      const goRight = o.x > AW / 2; cat.el.style.left = (goRight ? o.x - 42 : o.x + 40) + "px"; cat.el.style.transform = goRight ? "scaleX(-1)" : "";
      o.el.animate([{ transform: "rotate(-8deg)" }, { transform: "rotate(8deg)" }], { duration: 160, iterations: Math.ceil(warn * 1000 / 160), direction: "alternate" });
      after(warn * 1000, () => { if (over) return; o.st = "fall"; o.vy = 60; o.vx = side ? (goRight ? 1 : -1) * rint(30, 110) : 0; o.spin = (Math.random() - .5) * 8; cat.el.style.left = rint(0, 1) ? "10px" : (AW - 60) + "px"; after(450, () => cat.busy = false); });
    };
    loop(dt => {
      if (over) return false;
      t += dt; nextPush -= dt;
      if (nextPush <= 0) { push(); nextPush = Math.max(.45, gap0 - t * .006) * (.75 + Math.random() * .5); }
      objs.forEach(o => { if (!o || o.st !== "fall") return; o.vy += grav * dt; o.y += o.vy * dt; o.x = clamp(o.x + o.vx * dt, 0, AW - 56); o.rot += (o.spin || 0) * dt; o.el.style.top = o.y + "px"; o.el.style.left = o.x + "px"; o.el.style.transform = `rotate(${o.rot}rad)`; if (o.y >= FLOOR - 40) land(o); });
    });
  } });

/* 57. Livreur de Gâteau en Monocycle : équilibre */
G({ n: 57, icon: "🎂", unit: ["m", "m"], stars: [250, 600, 1100],
  name: ["Livreur de Gâteau en Monocycle", "Unicycle Cake Courier"],
  pitch: ["Livre une pièce montée en monocycle. Les pigeons n'aident pas.", "Deliver a wedding cake on a unicycle. The pigeons don't help."],
  how: ["Le gâteau penche : appuie à gauche ⬅️ ou à droite ➡️ (boutons, moitiés d'écran ou flèches) pour le redresser. Les bosses secouent, le vent pousse et les pigeons qui se posent dessus rendent tout plus instable. Chaque client livré (tous les 200 m) rapporte un bonus. Si le gâteau tombe, c'est fini.", "The cake leans: press left ⬅️ or right ➡️ (buttons, screen halves or arrow keys) to straighten it. Bumps shake you, wind pushes you, and pigeons landing on it make everything wobblier. Each customer reached (every 200 m) earns a bonus. If the cake falls, it's over."],
  async start(g) {
    await intro(g);
    const G0 = L(1.6, 2, 2.4, 2.8, 3.2), bumpK = L(.55, .7, .85, 1, 1.15), windOn = S.level >= 3, pigeonOn = S.level >= 2;
    screen(`<div class="card stack">
      <div class="row center"><span class="tag">📏 <b id="sc">0</b> m</span><span class="tag">🏠 <b id="dl">0</b></span><span class="tag" id="ev">🎂</span></div>
      <div class="arena" id="ar" style="height:400px;touch-action:none;padding:0;overflow:hidden"><canvas id="cv" style="width:100%;height:100%;display:block"></canvas></div>
      <div class="row" style="flex-wrap:nowrap"><button class="btn big alt" id="lf" style="flex:1;font-size:2rem;touch-action:none">⬅️</button><button class="btn big alt" id="rt" style="flex:1;font-size:2rem;touch-action:none">➡️</button></div>
      <div class="say" id="say">👨‍🍳 ${T("« Trois étages, crème au beurre. Le mariage est dans 2 km. Ne tombe pas. »", "\"Three tiers, buttercream. The wedding is 2 km away. Don't fall.\"")}</div></div>`);
    const cv = $("#cv"), ar = $("#ar"), ctx = cv.getContext("2d");
    const W = 600, H = Math.round(600 * ar.clientHeight / Math.max(1, ar.clientWidth)) || 700; cv.width = W; cv.height = H;
    const GY = H - 70;
    let th = (Math.random() - .5) * .1, om = 0, inL = 0, inR = 0, dist = 0, dels = 0, over = false, tm = 0, nextBump = 2, wind = 0, windT = 0, pig = 0, nextPig = 6, nextWind = 7, wheel = 0, bonus = 0;
    const MSG = [["Le marié a appelé : il veut une part en plus.", "The groom called: he wants an extra slice."], ["Un passant applaudit. Puis réalise.", "A passer-by claps. Then realises."], ["La crème au beurre commence à transpirer.", "The buttercream is starting to sweat."], ["Une mamie te double en déambulateur.", "A granny overtakes you on a walking frame."]];
    const imp = d => { if (over) return; om += d * .28; };
    const hold = (id, d) => { const el = $("#" + id); el.addEventListener("pointerdown", e => { e.preventDefault(); if (d < 0) inL = 1; else inR = 1; imp(d); }); ["pointerup", "pointerleave", "pointercancel"].forEach(ev => el.addEventListener(ev, () => { if (d < 0) inL = 0; else inR = 0; })); };
    hold("lf", -1); hold("rt", 1);
    cv.addEventListener("pointerdown", e => { e.preventDefault(); const b = cv.getBoundingClientRect(); const d = e.clientX < b.left + b.width / 2 ? -1 : 1; if (d < 0) inL = 1; else inR = 1; imp(d); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(ev => cv.addEventListener(ev, () => { inL = 0; inR = 0; }));
    const kd = e => { if (e.key === "ArrowLeft") { e.preventDefault(); if (!inL) imp(-1); inL = 1; } if (e.key === "ArrowRight") { e.preventDefault(); if (!inR) imp(1); inR = 1; } };
    const ku = e => { if (e.key === "ArrowLeft") inL = 0; if (e.key === "ArrowRight") inR = 0; };
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku); onLeave(() => { window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); });
    const finish = () => {
      if (over) return; over = true; fail(); const sc = Math.round(dist) + bonus;
      $("#say").textContent = "💥 " + T("Le gâteau est tombé. Le trottoir est très bien décoré.", "The cake fell. The pavement looks beautifully decorated.");
      after(1400, () => end(T(`${sc} m de livraison`, `${sc} m delivered`), `<p class="big-t">${sc >= 1100 ? T("Légende du Monocycle Pâtissier", "Legend of the Pastry Unicycle") : sc >= 600 ? T("Coursier·e Équilibriste", "Tightrope Courier") : sc >= 250 ? T("Livreur·se Prometteur·se", "Promising Courier") : T("Gâteau sur le trottoir", "Cake on the pavement")}</p><div class="banner">🏠 ${T(`${dels} client${dels > 1 ? "s" : ""} livré${dels > 1 ? "s" : ""} (+${bonus} m de pourboire).`, `${dels} customer${dels === 1 ? "" : "s"} reached (+${bonus} m in tips).`)}</div>`, "🎂", { score: sc }));
    };
    loop(dt => {
      tm += dt;
      if (!over) {
        const v = Math.min(11, 5 + dist / 180); dist += v * dt; wheel += v * dt * 2;
        const grav = G0 * (1 + dist / 900) * (pig > 0 ? 1.35 : 1);
        nextBump -= dt; if (nextBump <= 0) { om += (Math.random() < .5 ? -1 : 1) * (.25 + Math.random() * .5) * bumpK; nextBump = 1.2 + Math.random() * 2.2; beep(160, .05, "sine"); }
        if (pigeonOn) { nextPig -= dt; if (nextPig <= 0 && pig <= 0) { pig = 4; nextPig = 8 + Math.random() * 6; $("#ev").textContent = "🐦 " + T("Pigeon !", "Pigeon!"); } if (pig > 0) { pig -= dt; if (pig <= 0) $("#ev").textContent = "🎂"; } }
        if (windOn) { nextWind -= dt; if (nextWind <= 0 && windT <= 0) { wind = (Math.random() < .5 ? -1 : 1) * (.5 + Math.random() * .5); windT = 3; nextWind = 7 + Math.random() * 6; $("#ev").textContent = wind < 0 ? "💨⬅️" : "➡️💨"; } if (windT > 0) { windT -= dt; if (windT <= 0) { wind = 0; $("#ev").textContent = "🎂"; } } }
        const acc = grav * Math.sin(th) + (inR - inL) * 4.2 + wind;
        om += acc * dt; om *= 1 - 1.2 * dt; th += om * dt;
        if (Math.floor(dist / 200) > dels) { dels++; bonus += 25; yay(); $("#dl").textContent = dels; $("#say").textContent = `🏠 ${T("Client livré ! +25 m de pourboire.", "Customer reached! +25 m in tips.")} ${T(pick(MSG))}`; }
        $("#sc").textContent = Math.round(dist) + bonus;
        if (Math.abs(th) > 1.05) finish();
      } else { om += 4 * Math.sin(th) * dt; th = clamp(th + om * dt, -1.6, 1.6); }
      const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#9fd8ff"); sky.addColorStop(1, "#fff6e0"); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      ctx.font = "70px serif"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
      for (let k = 0; k < 4; k++) { const x = ((k * 260 - dist * 14) % 1040 + 1040) % 1040 - 120; ctx.fillText(k % 2 ? "🏠" : "🌳", x, GY - 2); }
      ctx.fillStyle = "#6b6b6b"; ctx.fillRect(0, GY, W, H - GY); ctx.fillStyle = "#fff"; for (let x = -((dist * 40) % 80); x < W; x += 80) ctx.fillRect(x, GY + 30, 40, 6);
      if (windT > 0) { ctx.font = "40px serif"; for (let k = 0; k < 3; k++) ctx.fillText("💨", ((tm * 300 * Math.sign(wind) + k * 220) % W + W) % W, 80 + k * 70); }
      const cx = W / 2, cy = GY - 34;
      ctx.save(); ctx.translate(cx, cy);
      ctx.strokeStyle = "#2a1a1f"; ctx.lineWidth = 6; ctx.fillStyle = "#444"; ctx.beginPath(); ctx.arc(0, 0, 32, 0, 7); ctx.stroke();
      for (let k = 0; k < 4; k++) { const a = wheel + k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 30, Math.sin(a) * 30); ctx.lineTo(-Math.cos(a) * 30, -Math.sin(a) * 30); ctx.lineWidth = 3; ctx.stroke(); }
      ctx.rotate(th); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -95); ctx.stroke();
      ctx.font = "84px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("👨‍🍳", 0, -140);
      const tiers = [[120, "#fff3f7"], [92, "#ffd6e3"], [64, "#fff3f7"]]; let ty = -190;
      tiers.forEach(([w, c]) => { ctx.fillStyle = c; ctx.strokeStyle = "#2a1a1f"; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-w / 2, ty - 34, w, 34, 8) : ctx.rect(-w / 2, ty - 34, w, 34); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#ff7aa2"; for (let x = -w / 2 + 10; x < w / 2 - 5; x += 16) { ctx.beginPath(); ctx.arc(x, ty - 30, 4, 0, 7); ctx.fill(); } ty -= 34; });
      ctx.font = "34px serif"; ctx.fillText("🍒", 0, ty - 14);
      if (pig > 0) { ctx.font = "50px serif"; ctx.fillText("🐦", 34, ty - 20); }
      ctx.restore();
      const lean = clamp(th / 1.05, -1, 1); ctx.fillStyle = "rgba(42,26,31,.15)"; ctx.fillRect(W / 2 - 150, 18, 300, 14); ctx.fillStyle = Math.abs(lean) > .7 ? "#ef4b3f" : "#2ed3a0"; ctx.fillRect(W / 2 + Math.min(0, lean) * 150, 18, Math.abs(lean) * 150, 14); ctx.fillStyle = "#2a1a1f"; ctx.fillRect(W / 2 - 2, 12, 4, 26);
      if (over && tm > 9999) return false;
    });
  } });

/* 58. Vrai ou Bidon ? : bluff sur des faits absurdes mais vrais */
const FACTS = [
  [["Les loutres de mer dorment en se tenant…", "Sea otters sleep while holding…"], ["par la patte", "hands"]],
  [["Le caca du wombat est…", "Wombat poop is…"], ["en forme de cube", "cube-shaped"]],
  [["En anglais, un groupe de flamants roses s'appelle…", "A group of flamingos is called…"], ["une « flamboyance »", "a \"flamboyance\""]],
  [["La pieuvre possède…", "An octopus has…"], ["trois cœurs", "three hearts"]],
  [["L'animal national de l'Écosse est…", "Scotland's national animal is…"], ["la licorne", "the unicorn"]],
  [["En été, la tour Eiffel…", "In summer, the Eiffel Tower…"], ["grandit d'environ 15 centimètres", "grows by about 15 centimetres"]],
  [["Les empreintes digitales des koalas sont…", "Koala fingerprints are…"], ["presque identiques aux nôtres", "almost identical to ours"]],
  [["Pour les botanistes, la banane est…", "To botanists, a banana is…"], ["une baie (la fraise, non)", "a berry (a strawberry isn't)"]],
  [["Un éclair est…", "A bolt of lightning is…"], ["plus chaud que la surface du Soleil", "hotter than the surface of the Sun"]],
  [["Dans les années 1830, le ketchup était vendu comme…", "In the 1830s, ketchup was sold as…"], ["un médicament", "a medicine"]],
  [["La sueur de l'hippopotame est…", "Hippo sweat is…"], ["rouge-orangé", "reddish-orange"]],
  [["Le cœur de la crevette se trouve…", "A shrimp's heart is located…"], ["dans sa tête", "in its head"]],
  [["Les papillons goûtent la nourriture…", "Butterflies taste food…"], ["avec leurs pattes", "with their feet"]],
  [["La langue d'un escargot porte…", "A snail's tongue carries…"], ["des milliers de minuscules dents", "thousands of tiny teeth"]],
  [["Sur Terre, il y a plus d'arbres que…", "There are more trees on Earth than…"], ["d'étoiles dans la Voie lactée", "stars in the Milky Way"]],
  [["Pour avaler, la grenouille…", "To swallow, a frog…"], ["rentre ses yeux dans sa tête", "pulls its eyes down into its head"]],
  [["Quand on les chatouille, les rats…", "When you tickle rats, they…"], ["rient", "laugh"]],
  [["Les éléphants sont incapables de…", "Elephants are unable to…"], ["sauter", "jump"]],
  [["L'étoile de mer n'a pas de…", "A starfish has no…"], ["cerveau", "brain"]],
  [["Les dauphins dorment avec…", "Dolphins sleep with…"], ["un œil ouvert", "one eye open"]],
  [["Le nom scientifique du gorille des plaines de l'Ouest est…", "The scientific name of the western lowland gorilla is…"], ["Gorilla gorilla gorilla", "Gorilla gorilla gorilla"]],
  [["Un nuage cumulus moyen pèse environ…", "An average cumulus cloud weighs about…"], ["500 tonnes", "500 tonnes"]]
];
const normTxt = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
G({ n: 58, icon: "🧐", mp: true, players: "2-8", name: ["Vrai ou Bidon ?", "True or Baloney?"],
  pitch: ["Un fait absurde mais vrai. Invente une fausse fin. Trouve la vraie.", "An absurd but true fact. Invent a fake ending. Find the real one."],
  how: ["Le jeu affiche le début d'un fait réel et cache la fin. Chacun écrit en secret une fausse fin crédible. Ensuite, chacun vote pour la fin qu'il croit vraie. +2 si tu trouves la vraie, +1 pour chaque joueur que ta fausse fin a piégé. Si tu écris la vraie fin sans le savoir : +3.", "The game shows the start of a real fact and hides the ending. Everyone secretly writes a believable fake ending. Then everyone votes for the ending they think is true. +2 for finding the real one, +1 for each player your fake fooled. If you write the real ending by accident: +3."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 8);
    const nR = LEN(3, 5, 7); const facts = sample(FACTS, nR); let fooledMost = { p: null, n: 0 };
    for (let r = 1; r <= nR; r++) {
      const [q, a] = facts[r - 1]; const truth = T(a);
      await wait(T(`Fait ${r}/${nR}`, `Fact ${r}/${nR}`), `<div class="banner big-t">🧐 ${esc(T(q))}</div><p class="muted">${T("Chacun va inventer une fin bidon mais crédible.", "Everyone will invent a fake but believable ending.")}</p>${scoreHtml(ps)}`);
      const fakes = [];
      for (const p of ps) {
        await pass(p, T("Écris ta fausse fin.", "Write your fake ending."));
        const t = await ask(`🧐 ${esc(T(q))}`, T("…ont un abonnement à la piscine", "…have a swimming pool membership"), 60, `<p class="muted">${T("Invente une fin qui sonne vrai.", "Make up an ending that sounds true.")}</p>`);
        if (normTxt(t) === normTxt(truth)) { p.score += 3; toast(T(`😳 ${p.name} a écrit la vraie fin ! +3`, `😳 ${p.name} wrote the real ending! +3`)); }
        else fakes.push({ p, text: t, votes: [] });
      }
      const opts = shuffle([{ p: null, text: truth, votes: [] }, ...fakes]);
      for (const p of ps) {
        await pass(p, T("Trouve la vraie fin.", "Find the real ending."));
        const allowed = opts.filter(o => o.p !== p);
        const k = await choose(`🧐 ${esc(T(q))}`, allowed.map(o => esc(o.text)), `<p class="muted">${T("Laquelle est vraie ?", "Which one is true?")}</p>`);
        allowed[k].votes.push(p);
      }
      opts.forEach(o => { if (o.p) { o.p.score += o.votes.length; if (o.votes.length > fooledMost.n) fooledMost = { p: o.p, n: o.votes.length }; } else o.votes.forEach(v => v.score += 2); });
      if (opts.some(o => !o.p && o.votes.length)) yay(); else fail();
      await wait(T("Révélation", "Reveal"), `<div class="list">${opts.map(o => `<div class="card" style="padding:12px;box-shadow:3px 3px 0 var(--ink);${o.p ? "" : "background:#d9f7e8"}"><b>${o.p ? "🤥 " + pname(o.p) : "✅ " + T("LA VRAIE", "THE REAL ONE")}</b><p>${esc(T(q))} <b>${esc(o.text)}</b></p><small class="muted">${o.votes.length ? o.votes.map(v => v.em).join(" ") + " " + T("y ont cru", "fell for it") : T("Personne", "Nobody")}</small></div>`).join("")}</div>${scoreHtml(ps)}`);
    }
    end(T("Fin des faits", "Facts over"), `${podium(ps, "pts")}${fooledMost.p ? `<div class="banner">🏅 ${T("Meilleur·e menteur·se", "Best liar")} : ${pname(fooledMost.p)} (${fooledMost.n} ${T("piégé·s d'un coup", "fooled at once")})</div>` : ""}`, "🧐", { ps });
  } });

/* 59. Poker Menteur de Chaussettes : enchères et bluff */
G({ n: 59, icon: "🧦", mp: true, players: "2-6", name: ["Poker Menteur de Chaussettes", "Liar's Socks"],
  pitch: ["Chacun cache ses chaussettes. On parie sur le total. Quelqu'un ment.", "Everyone hides their socks. Bet on the total. Someone's lying."],
  how: ["Chaque joueur a des chaussettes à motifs secrets (🦆 🍕 🧀 🌵 👻) et les 🌈 comptent pour tous les motifs. À ton tour, annonce une enchère plus haute (« au moins 4 chaussettes 🦆 en tout ») ou crie « Menteur ! ». On révèle : si l'enchère est fausse, celui qui l'a faite perd une chaussette, sinon c'est l'accusateur. « Pile poil ! » : si le compte est exact, tu regagnes une chaussette, sinon tu en perds une. Sans chaussettes, tu es éliminé.", "Each player has secretly patterned socks (🦆 🍕 🧀 🌵 👻), and 🌈 counts as every pattern. On your turn, make a higher bid (\"at least 4 🦆 socks in total\") or shout \"Liar!\". Reveal: if the bid was wrong, whoever made it loses a sock, otherwise the accuser does. \"Spot on!\": if the count is exact you win a sock back, otherwise you lose one. No socks left and you're out."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 6);
    const MOT = ["🦆", "🍕", "🧀", "🌵", "👻"], WILD = "🌈", n0 = LEN(3, 4, 5);
    const LOSS = [["part vivre dans la machine à laver", "moves into the washing machine"], ["s'enfuit avec une chaussette du voisin", "elopes with the neighbour's sock"], ["est adoptée par un chien", "gets adopted by a dog"], ["rejoint un groupe de rock", "joins a rock band"], ["devient une marionnette", "becomes a sock puppet"], ["disparaît. Pour toujours. Comme toutes les chaussettes.", "vanishes. Forever. Like all socks do."]];
    let alive = ps.map(p => ({ p, n: n0, socks: [] })); const out = []; let starter = 0, round = 0;
    const sockHtml = s => `<span style="display:inline-grid;place-items:center;width:56px;height:68px;margin:3px;border:3px solid var(--ink);border-radius:12px 12px 22px 22px;background:#fff;font-size:1.9rem">${s === 5 ? WILD : MOT[s]}</span>`;
    while (alive.length > 1 && round < 60) {
      round++;
      alive.forEach(a => a.socks = Array.from({ length: a.n }, () => Math.random() < 1 / 6 ? 5 : rint(0, 4)));
      const total = alive.reduce((s, a) => s + a.n, 0);
      let bid = null, t = starter % alive.length, res = null;
      await wait(T(`Manche ${round}`, `Round ${round}`), `<p class="big-t">${T(`${total} chaussettes en jeu`, `${total} socks in play`)}</p><div class="list">${alive.map(a => `<div class="kv"><span>${pname(a.p)}</span><b>${"🧦".repeat(a.n)}</b></div>`).join("")}</div><p class="muted">${T("Tout le monde a retourné ses tiroirs.", "Everyone has turned out their drawers.")} ${pname(alive[t].p)} ${T("commence.", "starts.")}</p>`);
      while (!res) {
        const me = alive[t];
        await pass(me.p, bid ? T(`Enchère : au moins ${bid.q} × ${MOT[bid.m]} (par ${esc(bid.by.p.name)})`, `Bid: at least ${bid.q} × ${MOT[bid.m]} (by ${esc(bid.by.p.name)})`) : T("Tu ouvres les enchères.", "You open the bidding."));
        res = await new Promise(done => {
          let q = bid ? (bid.m < 4 ? bid.q : bid.q + 1) : 1, m = bid ? (bid.m < 4 ? bid.m + 1 : 0) : 0;
          const valid = () => q <= total && (!bid || q > bid.q || (q === bid.q && m > bid.m));
          const canRaise = !bid || bid.q < total || bid.m < 4;
          const draw = () => {
            screen(`<div class="card stack">
              <p class="big-t">${pname(me.p)}</p>
              <div><span class="label">${T("Tes chaussettes (secret)", "Your socks (secret)")}</span><div>${me.socks.map(sockHtml).join("")}</div></div>
              <div class="banner">${bid ? `${T("Enchère actuelle", "Current bid")} : <b>${T("au moins", "at least")} ${bid.q} × ${MOT[bid.m]}</b> · ${pname(bid.by.p)}` : T("Aucune enchère pour l'instant.", "No bid yet.")}<br><small>${T(`${total} chaussettes en jeu · 🌈 compte pour tous les motifs`, `${total} socks in play · 🌈 counts as every pattern`)}</small></div>
              ${canRaise ? `<span class="label">${T("Ton enchère", "Your bid")}</span>
              <div class="row center">${btn("qm", "−", "alt")}<b class="big-t" id="qv" style="min-width:2.5em;text-align:center">${q}</b>${btn("qp", "+", "alt")}</div>
              <div class="row center">${MOT.map((e, i) => `<button class="btn small ${i === m ? "mint" : "alt"}" data-k="${i}" style="font-size:1.6rem">${e}</button>`).join("")}</div>
              ${btn("bid", "🗣️ " + T(`Au moins ${q} × ${MOT[m]}`, `At least ${q} × ${MOT[m]}`), valid() ? "mint" : "alt")}` : ""}
              ${bid ? `<div class="row">${btn("liar", "🤥 " + T("Menteur !", "Liar!"), "")}${btn("spot", "🎯 " + T("Pile poil !", "Spot on!"), "alt")}</div>` : ""}</div>`);
            on("qm", () => { q = Math.max(1, q - 1); draw(); });
            on("qp", () => { q = Math.min(total, q + 1); draw(); });
            onAll("[data-k]", el => { m = +el.dataset.k; draw(); });
            on("bid", () => { if (!valid()) { fail(); toast(T("Il faut monter : plus de chaussettes, ou le même nombre avec un motif plus à droite.", "You must go higher: more socks, or the same number with a pattern further right.")); return; } beep(520, .06); bid = { q, m, by: me }; t = (t + 1) % alive.length; done(null); });
            on("liar", () => done({ kind: "liar", by: me }));
            on("spot", () => done({ kind: "spot", by: me }));
          };
          draw();
        });
      }
      const count = alive.reduce((s, a) => s + a.socks.filter(x => x === bid.m || x === 5).length, 0);
      let loser = null, winner = null, line;
      if (res.kind === "liar") { if (count >= bid.q) { loser = res.by; line = T(`Il y en avait ${count}. L'enchère tenait : ${esc(res.by.p.name)} a accusé à tort.`, `There were ${count}. The bid held: ${esc(res.by.p.name)} accused wrongly.`); } else { loser = bid.by; line = T(`Seulement ${count}. ${esc(bid.by.p.name)} bluffait !`, `Only ${count}. ${esc(bid.by.p.name)} was bluffing!`); } }
      else { if (count === bid.q) { winner = res.by; line = T(`Exactement ${count} ! ${esc(res.by.p.name)} récupère une chaussette.`, `Exactly ${count}! ${esc(res.by.p.name)} wins a sock back.`); } else { loser = res.by; line = T(`Il y en avait ${count}, pas ${bid.q}. Raté.`, `There were ${count}, not ${bid.q}. Missed.`); } }
      if (loser) { loser.n--; fail(); } if (winner) { winner.n = Math.min(n0 + 1, winner.n + 1); yay(); }
      const reveal = `<div class="list">${alive.map(a => `<div class="card" style="padding:10px;box-shadow:3px 3px 0 var(--ink)"><b>${pname(a.p)}</b><div>${a.socks.map(s => `<span style="font-size:1.7rem;opacity:${s === bid.m || s === 5 ? 1 : .3}">${s === 5 ? WILD : MOT[s]}</span>`).join(" ")}</div></div>`).join("")}</div>`;
      await wait(res.kind === "liar" ? "🤥 " + T("MENTEUR ?", "LIAR?") : "🎯 " + T("PILE POIL ?", "SPOT ON?"), `<div class="banner">${T("Enchère", "Bid")} : ${T("au moins", "at least")} ${bid.q} × ${MOT[bid.m]}</div>${reveal}<p class="big-t">${line}</p>${loser ? `<div class="banner">🧦 ${T("Une chaussette de", "One of")} ${pname(loser.p)} ${T(pick(LOSS))}${S.lang === "fr" ? "" : ""}</div>` : ""}`);
      if (loser) { starter = alive.indexOf(loser); if (loser.n <= 0) { out.push(loser); alive = alive.filter(a => a !== loser); toast(T(`${loser.p.name} est pieds nus. Éliminé·e !`, `${loser.p.name} is barefoot. Out!`)); if (starter >= alive.length) starter = 0; } }
      else starter = alive.indexOf(winner);
    }
    const order = [...alive, ...out.reverse()]; order.forEach((a, i) => a.p.score = ps.length - i);
    end(T(`${alive[0] ? alive[0].p.name : ""} garde ses chaussettes`, `${alive[0] ? alive[0].p.name : ""} keeps their socks`), `${podium(ps, "pts")}<div class="banner">🧦 ${T("Les chaussettes perdues ont fondé une colonie dans la machine à laver.", "The lost socks have founded a colony in the washing machine.")}</div>`, "🧦", { ps });
  } });

/* 60. Dans la Tête de… : deviner le classement secret */
const RANK_ITEMS = [["un pigeon en costume", "a pigeon in a suit"], ["une baignoire de purée", "a bathtub of mash"], ["Mamie en trottinette", "Grandma on a scooter"], ["un grille-pain qui parle", "a talking toaster"], ["un poireau géant", "a giant leek"], ["une chèvre comptable", "an accountant goat"], ["un ninja à la retraite", "a retired ninja"], ["un sac de croissants", "a bag of croissants"], ["un aspirateur dépressif", "a depressed vacuum cleaner"], ["le voisin du dessus", "the upstairs neighbour"], ["un pingouin en vacances", "a penguin on holiday"], ["une licorne fatiguée", "a tired unicorn"], ["un frigo vide", "an empty fridge"], ["une raclette de 8 kg", "an 8 kg raclette"], ["un mime", "a mime"], ["une chaussette orpheline", "an orphan sock"], ["un canard en plastique", "a rubber duck"], ["un dinosaure végétarien", "a vegetarian dinosaur"], ["un ticket de caisse de 3 m", "a 3-metre receipt"], ["un cactus câlin", "a cuddly cactus"], ["un fantôme allergique", "an allergic ghost"], ["un pirate qui a le mal de mer", "a seasick pirate"], ["une poule philosophe", "a philosophical hen"], ["une baguette rassie", "a stale baguette"], ["un hamster sous caféine", "a caffeinated hamster"], ["un robot qui pleure", "a crying robot"], ["un clown triste", "a sad clown"], ["une valise sans poignée", "a suitcase with no handle"], ["un yaourt périmé", "an expired yoghurt"], ["un GPS qui ment", "a lying sat-nav"], ["une plante verte rancunière", "a grudge-holding houseplant"], ["un moustique ténor", "a tenor mosquito"], ["une télécommande sans piles", "a remote with no batteries"], ["un parapluie troué", "an umbrella full of holes"], ["un nain de jardin", "a garden gnome"], ["un escargot pressé", "a snail in a hurry"], ["ton ex", "your ex"], ["un chef étoilé", "a Michelin-starred chef"], ["une trompette", "a trumpet"], ["un lama", "a llama"]];
const RANK_CRIT = [["du plus au moins susceptible de devenir maire", "most to least likely to become mayor"], ["du plus au moins utile pendant une invasion de canards", "most to least useful during a duck invasion"], ["du plus au moins effrayant à 3 h du matin", "most to least scary at 3 am"], ["du meilleur au pire colocataire", "best to worst flatmate"], ["du plus au moins difficile à expliquer à la police", "hardest to easiest to explain to the police"], ["du meilleur au pire cadeau pour Mamie", "best to worst present for Grandma"], ["du plus au moins sexy", "most to least sexy"], ["du plus au moins pratique pour aller au travail", "most to least practical for getting to work"], ["du meilleur au pire nom de groupe de rock", "best to worst rock band name"], ["du plus au moins probable de survivre aux zombies", "most to least likely to survive a zombie apocalypse"], ["du plus au moins gênant à trouver dans ton lit", "most to least awkward to find in your bed"], ["du meilleur au pire compagnon sur une île déserte", "best to worst desert-island companion"], ["du plus au moins bon en karaoké", "best to worst at karaoke"], ["du plus au moins crédible comme témoin de mariage", "most to least believable as best man or maid of honour"]];
G({ n: 60, icon: "🧠", mp: true, players: "2-8", name: ["Dans la Tête de…", "Inside the Head of…"],
  pitch: ["Un joueur classe 5 trucs absurdes en secret. Les autres lisent dans ses pensées.", "One player secretly ranks 5 absurd things. The others read their mind."],
  how: ["À chaque manche, un·e juge reçoit 5 éléments et un critère (« du meilleur au pire colocataire ») et les classe en secret. Puis chacun essaie de deviner son classement. 1 point par élément à la bonne place, +3 si tout est juste. Le juge gagne 1 point par joueur qui a au moins 3 bonnes places : être prévisible paie.", "Each round, a judge gets 5 items and a criterion (\"best to worst flatmate\") and ranks them in secret. Then everyone tries to guess that ranking. 1 point per item in the right place, +3 if it's all right. The judge earns 1 point per player who gets at least 3 right: being predictable pays."],
  async start(g) {
    await intro(g); const ps = await askPlayers(2, 8);
    const nR = LEN(Math.min(ps.length, 3), ps.length, ps.length * 2); let best = { p: null, n: -1 };
    const order = (title, sub, items) => new Promise(done => {
      let ord = [];
      const draw = () => {
        screen(`<div class="card stack"><p class="big-t">${title}</p><div class="banner">${sub}</div>
          <p class="muted">${T("Tape les éléments dans l'ordre, du n°1 au n°5.", "Tap the items in order, from #1 to #5.")}</p>
          <div class="opts">${items.map((it, i) => { const k = ord.indexOf(i); return `<button class="opt" data-i="${i}" ${k >= 0 ? "disabled" : ""} style="${k >= 0 ? "opacity:.55" : ""}">${k >= 0 ? `<b>${k + 1}.</b> ` : ""}${esc(T(it))}</button>`; }).join("")}</div>
          <div class="row">${ord.length ? btn("rs", "↩️ " + T("Recommencer", "Start over"), "alt") : ""}${ord.length === items.length ? btn("ok", "✅ " + T("Valider", "Confirm"), "mint") : ""}</div></div>`);
        onAll(".opt", (el, i) => { if (ord.includes(i)) return; beep(500 + ord.length * 80, .05); ord.push(i); draw(); });
        on("rs", () => { ord = []; draw(); });
        on("ok", () => done(ord));
      };
      draw();
    });
    for (let r = 1; r <= nR; r++) {
      const judge = ps[(r - 1) % ps.length], items = sample(RANK_ITEMS, 5), crit = T(pick(RANK_CRIT));
      await wait(T(`Manche ${r}/${nR}`, `Round ${r}/${nR}`), `<p class="big-t">🧠 ${T("Dans la tête de", "Inside the head of")} ${pname(judge)}</p><div class="banner">${T("Classement", "Ranking")} : ${esc(crit)}</div>${scoreHtml(ps)}`);
      await pass(judge, T("Tu es le ou la juge. Classe en secret.", "You're the judge. Rank in secret."));
      const sec = await order(T("Ton classement secret", "Your secret ranking"), esc(crit), items);
      const res = [];
      for (const p of ps) {
        if (p === judge) continue;
        await pass(p, T(`Devine le classement de ${esc(judge.name)}.`, `Guess ${esc(judge.name)}'s ranking.`));
        const gs = await order(T(`Comment ${esc(judge.name)} a classé ?`, `How did ${esc(judge.name)} rank them?`), esc(crit), items);
        const hits = gs.filter((x, i) => sec[i] === x).length; let pts = hits + (hits === 5 ? 3 : 0);
        p.score += pts; if (hits >= 3) judge.score += 1; if (hits > best.n) best = { p, n: hits };
        res.push({ p, hits, pts });
      }
      if (res.some(x => x.hits === 5)) yay(); else boing();
      await wait(T("Le classement de", "The ranking of") + " " + pname(judge), `<div class="banner">${esc(crit)}</div><div class="list">${sec.map((i, k) => `<div class="kv"><span>${["🥇", "🥈", "🥉", "4.", "5."][k]} ${esc(T(items[i]))}</span></div>`).join("")}</div>
        <div class="list">${res.map(x => `<div class="kv"><span>${pname(x.p)} ${x.hits === 5 ? "🔮 " + T("Télépathe !", "Telepath!") : ""}</span><b>${x.hits}/5 · +${x.pts}</b></div>`).join("")}</div>${scoreHtml(ps)}`);
    }
    end(T("Fin de la lecture de pensées", "Mind-reading over"), `${podium(ps, "pts")}${best.p ? `<div class="banner">🔮 ${T("Meilleure lecture", "Best read")} : ${pname(best.p)} (${best.n}/5)</div>` : ""}`, "🧠", { ps });
  } });
