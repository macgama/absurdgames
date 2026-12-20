"use strict";
/* Jeux 61 à 70 (solo) + petit kit commun aux jeux 61 à 100 */

/* --- kit commun --- */
const sleep = ms => new Promise(r => after(ms, r));
const arenaHtml = (h, bg = "") => `<div class="arena" id="ar" style="width:100%;box-sizing:border-box;height:${h}px;padding:0;${bg ? `background:${bg};` : ""}"><canvas id="cv"></canvas></div>`;
function canvasSetup(W = 600) {
  const cv = $("#cv"), ar = $("#ar");
  const H = Math.round(W * ar.clientHeight / Math.max(1, ar.clientWidth)) || Math.round(W * 1.2);
  cv.width = W; cv.height = H; return { cv, ctx: cv.getContext("2d"), W, H };
}
const cpos = (cv, e) => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * cv.width / b.width, (e.clientY - b.top) * cv.height / b.height]; };
function keys(map) {
  const kd = e => { const f = map[e.key]; if (f) { e.preventDefault(); if (!e.repeat) f(true, e); } };
  const ku = e => { const f = map[e.key]; if (f) f(false, e); };
  addEventListener("keydown", kd); addEventListener("keyup", ku);
  onLeave(() => { removeEventListener("keydown", kd); removeEventListener("keyup", ku); });
}
function swipe(el, fn) {
  let x0 = null, y0 = 0;
  el.addEventListener("pointerdown", e => { x0 = e.clientX; y0 = e.clientY; });
  el.addEventListener("pointerup", e => {
    if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
    fn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "R" : "L") : (dy > 0 ? "D" : "U"));
  });
}
const emo = (ctx, e, x, y, size) => { ctx.font = `${size}px serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(e, x, y); };
const hud = items => `<div class="row center">${items.map(([i, id, v]) => `<span class="tag">${i} <b id="${id}">${v}</b></span>`).join("")}</div>`;
const setT = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
const say = (h, id = "say") => { const e = document.getElementById(id); if (e) e.innerHTML = enFix(h); };
/* titre de fin selon les paliers d'étoiles : names = [0★, 1★, 2★, 3★] */
const tier = (s, th, names, low = false) => T(names[th.filter(t => low ? s <= t : s >= t).length]);
function soloEnd(title, score, th, names, banner, emoji, o = {}) {
  end(title, `<p class="big-t">${tier(score, th, names, o.low)}</p>${banner ? `<div class="banner">${banner}</div>` : ""}`, emoji, { score, ...o });
}
const pl = (n, fr, en) => T(`${n} ${fr[n > 1 ? 1 : 0]}`, `${n} ${en[n === 1 ? 0 : 1]}`);

/* 61. L'Escargot sur l'Autoroute : esquiver en changeant de voie (lentement) */
G({ n: 61, icon: "🐌", unit: ["cm", "cm"], stars: [150, 400, 800],
  name: ["L'Escargot sur l'Autoroute", "The Motorway Snail"],
  pitch: ["Un escargot a pris l'autoroute. Il change de voie très, très lentement.", "A snail took the motorway. It changes lanes very, very slowly."],
  how: ["Tape à gauche ou à droite de la route (ou flèches ⬅️ ➡️) pour changer de voie. Évite les véhicules, mange les salades 🥬 (+15 cm). L'escargot glisse lentement d'une voie à l'autre : anticipe. La route accélère avec le temps.", "Tap the left or right side of the road (or ⬅️ ➡️ keys) to change lanes. Dodge the traffic, eat the lettuces 🥬 (+15 cm). The snail slides slowly between lanes: plan ahead. The road speeds up over time."],
  async start(g) {
    await intro(g);
    const v0 = L(230, 270, 310, 350, 390), gap = L(1.05, .92, .8, .7, .62), slide = L(6, 5.4, 4.8, 4.3, 3.8), pair = L(.15, .22, .3, .36, .42);
    const CARS = ["🚗", "🚕", "🚙", "🚚", "🚜", "🛵", "🚌", "🏎️", "🚓"];
    const SAY = [["Un camion a klaxonné. L'escargot l'a pris personnellement.", "A lorry honked. The snail took it personally."], ["Limitation : 0,03 km/h. L'escargot est en excès de vitesse.", "Speed limit: 0.03 km/h. The snail is speeding."], ["Prochaine sortie : un jardin, dans 400 ans.", "Next exit: a garden, in 400 years."], ["L'escargot a mis son clignotant il y a 12 minutes.", "The snail put its indicator on 12 minutes ago."], ["Un péage. L'escargot paie en bave.", "A toll booth. The snail pays in slime."]];
    screen(`<div class="card stack">${hud([["🐌", "sc", 0], ["🥬", "lt", 0]])}
      ${arenaHtml(470, "#5b5f66")}
      <div class="row center">${btn("lf", "⬅️", "big alt")}${btn("rt", "➡️", "big alt")}</div>
      <div class="say" id="say">🐌 ${T("« J'ai mon permis depuis mardi. »", "\"I got my licence on Tuesday.\"")}</div></div>`);
    const { cv, ctx, W, H } = canvasSetup();
    const LW = W / 3, SY = H - 70; let lane = 1, x = LW * 1.5, objs = [], dist = 0, spawn = 1, over = false, lettuce = 0, t = 0, dash = 0, nextSay = 15;
    const move = d => { if (over) return; const nl = clamp(lane + d, 0, 2); if (nl !== lane) { lane = nl; beep(300 + lane * 80, .04, "sine"); } };
    on("lf", () => move(-1)); on("rt", () => move(1));
    cv.addEventListener("pointerdown", e => { e.preventDefault(); const [px] = cpos(cv, e); move(px < x ? -1 : 1); });
    keys({ ArrowLeft: d => d && move(-1), ArrowRight: d => d && move(1), a: d => d && move(-1), d: d => d && move(1), q: d => d && move(-1) });
    loop(dt => {
      if (!over) {
        t += dt; const v = v0 * (1 + Math.min(t, 100) / 70);
        dist += dt * v / 40; dash = (dash + v * dt) % 80;
        x += (LW * (lane + .5) - x) * Math.min(1, dt * slide);
        spawn -= dt;
        if (spawn <= 0) {
          spawn = gap * (0.8 + Math.random() * .5) * Math.max(.55, 1 - t / 160);
          const lanes = shuffle([0, 1, 2]).slice(0, Math.random() < pair ? 2 : 1);
          lanes.forEach(l => objs.push({ l, y: -60, e: pick(CARS), food: false }));
          if (lanes.length === 2) spawn += .35; // laisse le temps de rejoindre la voie libre
          if (lanes.length === 1 && Math.random() < .25) { const fl = [0, 1, 2].find(k => k !== lanes[0]); objs.push({ l: fl, y: -60, e: "🥬", food: true }); }
        }
        objs.forEach(o => o.y += v * dt);
        for (const o of objs) {
          if (o.hit) continue;
          if (Math.abs(LW * (o.l + .5) - x) < LW * .42 && Math.abs(o.y - SY) < 52) {
            if (o.food) { o.hit = true; lettuce++; dist += 15; setT("lt", lettuce); beep(900, .06, "triangle"); }
            else {
              over = true; fail(); say(`💥 ${T("L'escargot a rencontré", "The snail met")} ${o.e}. ${T("Il va bien. Il est juste très plat.", "It's fine. Just very flat.")}`);
              const s = Math.floor(dist);
              after(1200, () => soloEnd(T(`${s} cm parcourus`, `${s} cm travelled`), s, [150, 400, 800], [["Escargot de jardin", "Garden snail"], ["Escargot du dimanche", "Sunday snail"], ["Escargot routier", "Road snail"], ["Pilote de Formule Bave", "Formula Slime driver"]], `🥬 ${pl(lettuce, ["salade mangée", "salades mangées"], ["lettuce eaten", "lettuces eaten"])}. ${T("Le record mondial d'escargot sur autoroute est toujours à toi.", "The world record for motorway snails is still yours.")}`, "🐌"));
            }
          }
        }
        objs = objs.filter(o => o.y < H + 80 && !(o.food && o.hit));
        setT("sc", Math.floor(dist));
        if (t > nextSay) { nextSay += 15; say("🐌 " + T(pick(SAY))); }
      }
      ctx.fillStyle = "#5b5f66"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#7fbf5a"; ctx.fillRect(0, 0, 8, H); ctx.fillRect(W - 8, 0, 8, H);
      ctx.fillStyle = "#fff";
      for (let k = 1; k < 3; k++) for (let y = -80 + dash; y < H; y += 80) ctx.fillRect(LW * k - 4, y, 8, 44);
      ctx.fillStyle = "rgba(220,240,255,.35)"; ctx.fillRect(x - 14, SY + 10, 28, H - SY);
      objs.forEach(o => emo(ctx, o.e, LW * (o.l + .5), o.y, o.food ? 54 : 78));
      ctx.save(); ctx.translate(x, SY); ctx.rotate(-Math.PI / 2); emo(ctx, "🐌", 0, 0, 66); ctx.restore();
    });
  } });

/* 62. Le Chœur des Grenouilles : retenir la mélodie (Simon) */
G({ n: 62, icon: "🐸", unit: ["notes", "notes"], stars: [5, 9, 14],
  name: ["Le Chœur des Grenouilles", "The Frog Choir"],
  pitch: ["Les grenouilles chantent une mélodie. Répète-la. Elles sont très susceptibles.", "The frogs sing a tune. Repeat it. They are very touchy."],
  how: ["Écoute et regarde quelles grenouilles chantent, puis tape-les dans le même ordre. Chaque manche ajoute une note. Une erreur et le chœur démissionne. Au niveau 3, les grenouilles changent de place toutes les 3 manches. Au niveau 5, une cinquième grenouille rejoint le chœur.", "Listen and watch which frogs sing, then tap them in the same order. Each round adds a note. One mistake and the choir quits. From level 3 the frogs swap seats every 3 rounds. On level 5 a fifth frog joins."],
  async start(g) {
    await intro(g);
    const n = S.level >= 5 ? 5 : 4, spd = L(560, 480, 420, 360, 330), swap = S.level >= 3;
    const F = [["#2ed3a0", 392, ["Gérard", "Gerald"]], ["#43b9f5", 494, ["Huguette", "Hilda"]], ["#ffd23f", 587, ["Ribbit", "Ribbit"]], ["#ff8fb8", 659, ["Madame Coâ", "Mrs Croak"]], ["#a98bff", 784, ["Le Ténor", "The Tenor"]]].slice(0, n);
    const QUIT = [["Gérard est parti en claquant la feuille de nénuphar.", "Gerald stormed off, slamming the lily pad."], ["Le chœur exige des excuses écrites.", "The choir demands a written apology."], ["Huguette a avalé une mouche de colère.", "Hilda swallowed a fly in anger."]];
    let order = F.map((_, i) => i), seq = [], pos = 0, listen = false, over = false, round = 0;
    screen(`<div class="card stack center">${hud([["🎵", "sc", 0]])}
      <div class="arena" id="ar" style="width:100%;box-sizing:border-box;padding:16px;background:#bfe7ff"><div id="pads" style="display:grid;grid-template-columns:repeat(${n === 5 ? 3 : 2},1fr);gap:14px;max-width:420px;margin:0 auto"></div></div>
      <div class="say" id="say">🐸 ${T("« Écoute bien. On ne chante qu'une fois. Enfin, une fois par manche. »", "\"Listen carefully. We only sing once. Well, once per round.\"")}</div></div>`);
    const draw = () => {
      $("#pads").innerHTML = order.map(i => `<button data-f="${i}" aria-label="${T(F[i][2])}" style="aspect-ratio:1;border:4px solid var(--ink);border-radius:50%;background:${F[i][0]};font-size:3.4rem;cursor:pointer;box-shadow:4px 4px 0 var(--ink);transition:transform .1s">🐸</button>`).join("");
    };
    const flash = async i => {
      const b = $(`[data-f="${i}"]`); if (!b) return; b.style.transform = "scale(1.18) rotate(-6deg)"; b.style.filter = "brightness(1.3)"; b.textContent = "😮";
      beep(F[i][1], spd / 1400, "triangle", .12); await sleep(spd * .6);
      b.style.transform = ""; b.style.filter = ""; b.textContent = "🐸"; await sleep(spd * .4);
    };
    const play = async () => {
      listen = false; round++;
      if (swap && round > 1 && (round - 1) % 3 === 0) { order = shuffle(order); draw(); say("🔀 " + T("Les grenouilles ont changé de place. Elles disent que c'est pour l'acoustique.", "The frogs swapped seats. They say it's for the acoustics.")); await sleep(900); }
      seq.push(rint(0, n - 1)); await sleep(500);
      for (const i of seq) await flash(i);
      pos = 0; listen = true; say(`🎤 ${T("À toi", "Your turn")} : ${seq.length} ${T("notes", "notes")}`);
    };
    draw();
    $("#pads").addEventListener("click", async e => {
      const b = e.target.closest("[data-f]"); if (!b || !listen || over) return;
      const i = +b.dataset.f; flash(i);
      if (i !== seq[pos]) {
        over = true; listen = false; fail(); const s = seq.length - 1;
        say(`🙉 ${T(pick(QUIT))}`);
        after(1300, () => soloEnd(T(`${s} note${s > 1 ? "s" : ""} retenue${s > 1 ? "s" : ""}`, `${s} note${s === 1 ? "" : "s"} remembered`), s, [5, 9, 14], [["Chanteur·se de douche", "Shower singer"], ["Choriste de mare", "Pond chorister"], ["Soliste du marécage", "Swamp soloist"], ["Chef·fe de chœur batracien", "Amphibian choirmaster"]], `🐸 ${T("La mélodie était", "The tune was")} : ${seq.map(k => ["🟢", "🔵", "🟡", "🩷", "🟣"][k]).join("")}`, "🐸"));
        return;
      }
      pos++;
      if (pos === seq.length) { listen = false; setT("sc", seq.length); yay(); say("👏 " + T("Le chœur hoche la tête. C'est rare.", "The choir nods. That's rare.")); await sleep(700); if (!over) play(); }
    });
    play();
  } });

/* 63. Le Grille-Pain Capricieux : éjecter la tartine au bon moment */
G({ n: 63, icon: "🍞", unit: ["pts", "pts"], stars: [450, 700, 880],
  name: ["Le Grille-Pain Capricieux", "The Moody Toaster"],
  pitch: ["Dix tartines. Un grille-pain qui accélère quand il s'ennuie. Vise le doré parfait.", "Ten slices. A toaster that speeds up when bored. Aim for perfect golden."],
  how: ["La tartine dore petit à petit. Tape « Éjecter » (ou Espace) quand la jauge est dans la zone dorée. Au centre : 100 points. Trop tôt : pain mou. Trop tard : charbon, 0 point. Le grille-pain change de vitesse sans prévenir, et la zone rétrécit avec le niveau.", "The slice browns little by little. Tap \"Eject\" (or Space) when the gauge is in the golden zone. Dead centre: 100 points. Too early: soggy bread. Too late: charcoal, 0 points. The toaster changes speed without warning, and the zone shrinks with the level."],
  async start(g) {
    await intro(g);
    const zw = L(16, 13, 11, 9, 7), jit = L(.3, .5, .7, .9, 1.1);
    const BREADS = [["Tartine de campagne", "Farmhouse slice"], ["Brioche vexée", "Offended brioche"], ["Pain de mie triste", "Sad sandwich bread"], ["Chaussette (quelqu'un l'a mise là)", "A sock (someone put it in)"], ["Bagel existentiel", "Existential bagel"], ["Gaufre clandestine", "Undercover waffle"], ["Pain d'épices du grenier", "Attic gingerbread"], ["Tranche de cake", "Slice of cake"], ["Croûton géant", "Giant crouton"], ["Billet de 10 € (oups)", "A 10 € note (oops)"]];
    screen(`<div class="card stack center">${hud([["🍞", "nb", "1/10"], ["⭐", "sc", 0]])}
      <div class="arena" id="ar" style="width:100%;box-sizing:border-box;padding:18px;background:#fff1d6">
        <div id="br" class="muted" style="font-weight:900;margin-bottom:8px"></div>
        <div style="position:relative;width:200px;height:170px;margin:0 auto">
          <div id="toast" style="position:absolute;left:40px;top:6px;width:120px;height:110px;border:4px solid var(--ink);border-radius:30px 30px 10px 10px;background:#f6e2b3;transition:top .25s"></div>
          <div style="position:absolute;left:0;top:70px;width:200px;height:100px;border:4px solid var(--ink);border-radius:26px;background:#c9d3de;box-shadow:4px 4px 0 var(--ink);display:grid;place-items:center;font-size:2.4rem">😐</div>
        </div>
        <div style="position:relative;height:34px;border:3px solid var(--ink);border-radius:999px;background:linear-gradient(90deg,#f6e2b3,#e8b25c 45%,#b5651d 70%,#3a2a20 90%,#111);margin-top:14px;overflow:hidden">
          <div id="zone" style="position:absolute;top:0;bottom:0;border-left:3px dashed var(--ink);border-right:3px dashed var(--ink);background:rgba(255,255,255,.35)"></div>
          <div id="nd" style="position:absolute;top:-4px;bottom:-4px;width:6px;background:var(--ink);left:0"></div>
        </div>
      </div>
      ${btn("ej", "⏏️ " + T("Éjecter", "Eject"), "big mint")}
      <div class="say" id="say">🍞 ${T("Le grille-pain chauffe. Il fredonne.", "The toaster warms up. It's humming.")}</div></div>`);
    let k = 0, x = 0, v = 0, score = 0, busy = true, zc = 0, over = false, log = [];
    const col = p => { const st = [[0, [246, 226, 179]], [45, [232, 178, 92]], [70, [181, 101, 29]], [90, [58, 42, 32]], [100, [17, 17, 17]]]; let a = st[0], b = st[st.length - 1]; for (let i = 0; i < st.length - 1; i++) if (p >= st[i][0] && p <= st[i + 1][0]) { a = st[i]; b = st[i + 1]; } const f = (p - a[0]) / Math.max(1, b[0] - a[0]); return `rgb(${a[1].map((c, j) => Math.round(c + (b[1][j] - c) * f)).join(",")})`; };
    const next = () => {
      if (k >= 10) { over = true; return after(600, () => soloEnd(T(`${score} points de dorure`, `${score} toasting points`), score, [450, 700, 880], [["Charbonnier·e", "Charcoal maker"], ["Toasteur·se amateur", "Amateur toaster"], ["Boulanger·e du matin", "Morning baker"], ["Maître du Doré Parfait", "Master of Perfect Golden"]], log.join(" "), "🍞")); }
      k++; setT("nb", `${k}/10`); zc = rint(46 + zw / 2, 66 - zw / 2); x = 0; v = rint(14, 20);
      $("#zone").style.left = (zc - zw / 2) + "%"; $("#zone").style.width = zw + "%";
      $("#br").textContent = T(BREADS[(k - 1) % 10]); $("#toast").style.top = "6px"; $("#toast").style.background = col(0); busy = false;
    };
    const eject = () => {
      if (busy || over) return; busy = true;
      const d = Math.abs(x - zc), pts = x > 98 ? 0 : d <= zw / 2 ? Math.round(100 - d / (zw / 2) * 40) : Math.max(0, Math.round(50 - (d - zw / 2) * 4));
      score += pts; setT("sc", score); $("#toast").style.top = "-40px";
      log.push(x > 98 ? "⚫" : d <= zw / 2 ? (pts >= 92 ? "🌟" : "🟡") : x < zc ? "⚪" : "🟤");
      if (pts >= 92) { yay(); say(`🌟 ${T("Doré parfait ! Le grille-pain pleure de joie.", "Perfect golden! The toaster weeps with joy.")} +${pts}`); }
      else if (pts >= 60) { beep(700, .08, "triangle"); say(`🟡 ${T("Joli doré.", "Nice and golden.")} +${pts}`); }
      else if (x < zc) { beep(300, .1); say(`⚪ ${T("Pain mou. Il n'a rien vécu.", "Soggy bread. It hasn't lived.")} +${pts}`); }
      else { fail(); say(`🔥 ${T("Charbon. Les pompiers demandent ta recette.", "Charcoal. The firefighters want your recipe.")} +${pts}`); }
      after(900, next);
    };
    on("ej", eject); keys({ " ": d => d && eject(), Enter: d => d && eject() });
    loop(dt => {
      if (busy || over) return;
      if (Math.random() < dt * jit) v = clamp(v * (0.5 + Math.random() * 1.3), 9, 42);
      x += v * dt; if (x >= 100) { x = 100; eject(); }
      $("#nd").style.left = `calc(${x}% - 3px)`; $("#toast").style.background = col(x);
    });
    next();
  } });

/* 64. Le Tri des Objets Trouvés : trier vite, les règles changent */
G({ n: 64, icon: "📦", unit: ["objets triés", "items sorted"], stars: [15, 26, 38],
  name: ["Le Bureau des Objets Trouvés", "The Lost Property Office"],
  pitch: ["Trie les objets perdus dans le bon bac. Le chef change les règles toutes les huit secondes.", "Sort lost items into the right bin. The boss changes the rules every eight seconds."],
  how: ["Un objet arrive : envoie-le dans le bac de gauche ou de droite (boutons, flèches ou glisser). La règle change souvent. Une erreur coûte 3 secondes. Au niveau 3, les bacs échangent leurs places. Au niveau 5, une règle rouge dit de tout faire à l'envers.", "An item arrives: send it to the left or right bin (buttons, arrow keys or swipe). The rule changes often. A mistake costs 3 seconds. From level 3 the bins swap places. On level 5 a red rule says to do everything backwards."],
  async start(g) {
    await intro(g);
    const T0 = L(45, 45, 45, 40, 40), swapB = S.level >= 3, inv = S.level >= 5, every8 = L(10, 9, 8, 7, 6);
    const RULES = [[["Ça se mange", "Edible"], ["Ça ne se mange pas", "Not edible"], "🍎🧀🥐🍕🥕🍌🍩🥨🍇🌽", "🧦🔑📱🪑🧲🧸📎🔨🧽⏰"],
      [["Vivant", "Alive"], ["Pas vivant", "Not alive"], "🐸🐌🦆🌵🐝🐈🌻🐟🦔🐢", "🪨⏰🧽🥄📎🎈🧲🪑🔑📦"],
      [["Chaud", "Hot"], ["Froid", "Cold"], "🔥☕🌶️☀️🍲🌋♨️🫖🥵🕯️", "🧊❄️🍦⛄🐧🥶🏔️🍧🧤🌨️"],
      [["Ça vole", "It flies"], ["Ça ne vole pas", "It doesn't fly"], "🐦🦋✈️🚁🎈🦅🪁🐝🛸🦆", "🐌🚗🐢🪨🐘🧱🚂🐄🛋️🐊"],
      [["Plus gros qu'un chat", "Bigger than a cat"], ["Plus petit qu'un chat", "Smaller than a cat"], "🐘🚌🏠🦒🐋🚗🛋️🐄🗿🚀", "🐜🔑🍓🐭💍🪙📎🐌🥚🍒"]];
    let rule = 0, item = null, good = 0, over = false, flip = false, rev = false, since = 0;
    screen(`<div class="card stack center">
      <div class="row" style="justify-content:space-between;width:100%;flex-wrap:nowrap">${hud([["✅", "sc", 0]])}<div class="timer" id="tm">${T0}</div></div>
      <div class="banner" id="rule" style="width:100%;box-sizing:border-box"></div>
      <div class="arena" id="ar" style="width:100%;box-sizing:border-box;height:220px;display:grid;place-items:center;background:#fff8ec"><div id="it" style="font-size:6rem;transition:transform .15s"></div></div>
      <div class="row center" style="width:100%;flex-wrap:nowrap"><button class="btn big alt" id="bl" style="flex:1"></button><button class="btn big alt" id="br" style="flex:1"></button></div>
      <div class="say" id="say">📦 ${T("Le chef : « Les règles sont simples. Pour l'instant. »", "The boss: \"The rules are simple. For now.\"")}</div></div>`);
    const setRule = () => {
      rule = (rule + rint(1, RULES.length - 1)) % RULES.length; since = 0;
      if (swapB) flip = Math.random() < .5; if (inv) rev = Math.random() < .3;
      const R = RULES[rule], a = flip ? R[1] : R[0], b = flip ? R[0] : R[1];
      $("#bl").textContent = "⬅️ " + T(a); $("#br").textContent = T(b) + " ➡️";
      $("#rule").style.background = rev ? "var(--bg)" : "var(--sun)"; $("#rule").style.color = rev ? "#fff" : "var(--ink)";
      $("#rule").innerHTML = rev ? `🔁 ${T("RÈGLE ROUGE : mets tout dans le MAUVAIS bac !", "RED RULE: put everything in the WRONG bin!")}` : `📋 ${T("Nouvelle règle", "New rule")} : ${T(R[0])} / ${T(R[1])}`;
      beep(500, .1, "square");
    };
    const emos = str => Array.from(str.matchAll(/\p{Extended_Pictographic}\uFE0F?/gu), m => m[0]);
    const newItem = () => { const R = RULES[rule], side = Math.random() < .5 ? 0 : 1; item = { side, e: pick(emos(side ? R[3] : R[2])) }; $("#it").textContent = item.e; $("#it").style.transform = "scale(1)"; };
    const send = s => {
      if (over || !item) return;
      let want = item.side; if (flip) want = 1 - want; if (rev) want = 1 - want;
      $("#it").style.transform = `translateX(${s ? 140 : -140}px) scale(.4)`;
      if (s === want) { good++; setT("sc", good); beep(600 + good * 8, .05, "triangle"); }
      else { cd.add(-3); fail(); say(`❌ ${item.e} ${T("n'allait pas là. Le chef note ton nom.", "didn't go there. The boss writes down your name.")}`); }
      item = null; after(140, () => { if (!over) { if (since >= every8) setRule(); newItem(); } });
    };
    on("bl", () => send(0)); on("br", () => send(1)); swipe($("#ar"), d => d === "L" ? send(0) : d === "R" ? send(1) : 0);
    keys({ ArrowLeft: d => d && send(0), ArrowRight: d => d && send(1) });
    const cd = countdown(T0, "tm", () => { over = true; soloEnd(pl(good, ["objet trié", "objets triés"], ["item sorted", "items sorted"]), good, [15, 26, 38], [["Stagiaire égaré·e", "Lost intern"], ["Trieur·se du lundi", "Monday sorter"], ["Chef·fe de rayon", "Head of aisle"], ["Légende des Objets Trouvés", "Lost Property Legend"]], `📦 ${T("Personne n'est jamais venu chercher la chaussette.", "Nobody ever came back for the sock.")}`, "📦"); }, () => { since++; });
    setRule(); newItem();
  } });

/* 65. Les Moutons Insomniaques : compter (uniquement) les moutons */
G({ n: 65, icon: "🐑", unit: ["pts", "pts"], stars: [7, 11, 14],
  name: ["Les Moutons Insomniaques", "The Sleepless Sheep"],
  pitch: ["Compte les moutons pour t'endormir. Des chèvres déguisées essaient de tricher.", "Count sheep to fall asleep. Disguised goats are trying to cheat."],
  how: ["Des animaux sautent la barrière. Compte seulement les moutons 🐑 : ni chèvres 🐐, ni loups 🐺, ni vaches 🐄. Au niveau 3, certains moutons repassent dans l'autre sens : ils se décomptent. À la fin de chaque nuit, donne ton total. Exact : 3 points. À un près : 1 point. 5 nuits.", "Animals jump over the fence. Only count the sheep 🐑: not goats 🐐, wolves 🐺 or cows 🐄. From level 3 some sheep jump back the other way: subtract them. At the end of each night, give your total. Exact: 3 points. Off by one: 1 point. 5 nights."],
  async start(g) {
    await intro(g);
    const nA = L(8, 10, 12, 14, 16), spd = L(1, 1.2, 1.4, 1.6, 1.8), fakeP = L(.15, .25, .3, .35, .4), back = S.level >= 3, dark = S.level >= 5;
    let score = 0; const log = [];
    for (let night = 1; night <= 5; night++) {
      screen(`<div class="card stack center">${hud([["🌙", "nt", `${night}/5`], ["⭐", "sc", score]])}
        ${arenaHtml(340, dark ? "#141a33" : "#2a3a6b")}<div class="say" id="say">😴 ${T("Compte les moutons. Rien que les moutons.", "Count the sheep. Only the sheep.")}</div></div>`);
      const { ctx, W, H } = canvasSetup();
      const queue = []; let count = 0, t0 = 0;
      for (let i = 0; i < nA; i++) {
        const fake = Math.random() < fakeP, rev = !fake && back && Math.random() < .2;
        const e = fake ? pick(["🐐", "🐺", "🐄", "🐩", "🦙"]) : "🐑";
        if (!fake) count += rev ? -1 : 1;
        t0 += (0.55 + Math.random() * .7) / spd; queue.push({ e, rev, t: t0, x: rev ? W + 60 : -60 });
      }
      count = Math.max(0, count);
      let tm = 0; const groundY = H - 70, fx = W / 2;
      await new Promise(res => {
        loop(dt => {
          tm += dt;
          ctx.fillStyle = dark ? "#141a33" : "#2a3a6b"; ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = "rgba(255,255,255,.8)"; for (let k = 0; k < 24; k++) ctx.fillRect((k * 97) % W, (k * 53) % (H / 2), 3, 3);
          emo(ctx, "🌙", W - 70, 60, 60);
          ctx.fillStyle = "#3f7d3a"; ctx.fillRect(0, groundY + 30, W, H);
          ctx.fillStyle = "#c98a4b"; ctx.fillRect(fx - 50, groundY - 10, 100, 12); ctx.fillRect(fx - 50, groundY + 14, 100, 12); ctx.fillRect(fx - 46, groundY - 20, 12, 52); ctx.fillRect(fx + 34, groundY - 20, 12, 52);
          let alive = 0;
          for (const a of queue) {
            if (tm < a.t) { alive++; continue; }
            const p = (tm - a.t) * 380 * spd; const x = a.rev ? W + 60 - p : -60 + p;
            if (x < -80 || x > W + 80) continue; alive++;
            const jump = Math.max(0, 1 - Math.abs(x - fx) / 130); const y = groundY - Math.sin(jump * Math.PI / 2) * 120;
            ctx.save(); ctx.translate(x, y); if (!a.rev) ctx.scale(-1, 1); emo(ctx, a.e, 0, 0, 64); ctx.restore();
            if (dark) { ctx.fillStyle = "rgba(20,26,51,.55)"; ctx.fillRect(x - 36, y - 36, 72, 72); }
          }
          if (!alive) { res(); return false; }
        });
      });
      const opts = shuffle([...new Set([count, Math.max(0, count - 1), count + 1, count + 2, Math.max(0, count - 2)])]).slice(0, 4);
      if (!opts.includes(count)) opts[0] = count;
      const sorted = [...opts].sort((a, b) => a - b);
      const k = await choose(`🐑 ${T(`Nuit ${night} : combien de moutons ?`, `Night ${night}: how many sheep?`)}`, sorted.map(String));
      const ans = sorted[k], d = Math.abs(ans - count), pts = d === 0 ? 3 : d === 1 ? 1 : 0; score += pts; log.push(pts === 3 ? "😴" : pts ? "🥱" : "😵");
      pts === 3 ? yay() : pts ? beep(500, .1) : fail();
      await wait(pts === 3 ? T("Exact ! Tu t'endors…", "Exact! You drift off…") : T(`Il y en avait ${count}.`, `There were ${count}.`), `<div class="huge">${pts === 3 ? "😴" : pts ? "🥱" : "😵"}</div><p class="muted">${pts === 3 ? T("+3 points. Zzz.", "+3 points. Zzz.") : pts ? T("+1 point. Presque endormi·e.", "+1 point. Almost asleep.") : T("0 point. Une chèvre t'a fait douter.", "0 points. A goat made you doubt.")}</p>`);
    }
    soloEnd(T(`${score} points de sommeil`, `${score} sleep points`), score, [7, 11, 14], [["Insomniaque chronique", "Chronic insomniac"], ["Dormeur·se léger·e", "Light sleeper"], ["Marmotte certifiée", "Certified dormouse"], ["Champion·ne du Comptage Ovin", "Sheep Counting Champion"]], log.join(" "), "🐑");
  } });

/* 66. Le Dactylo du Ministère : taper des mots administratifs */
G({ n: 66, icon: "⌨️", unit: ["mots", "words"], stars: [8, 14, 20],
  name: ["Le Dactylo du Ministère", "The Ministry Typist"],
  pitch: ["Tape les mots que le Ministère te dicte. Le Ministère n'a aucun sens de la mesure.", "Type the words the Ministry dictates. The Ministry has no sense of proportion."],
  how: ["Un mot s'affiche : tape-le puis Entrée (les accents et majuscules ne comptent pas). 60 secondes. Plus le niveau monte, plus les mots sont longs. Au niveau 5, le mot disparaît au bout de 2 secondes : retiens-le.", "A word appears: type it and press Enter (accents and capitals don't matter). 60 seconds. Higher levels mean longer words. On level 5 the word vanishes after 2 seconds: remember it."],
  async start(g) {
    await intro(g);
    const W1 = [["tampon", "stamp"], ["dossier", "file"], ["guichet", "desk"], ["agrafe", "staple"], ["cachet", "seal"], ["formulaire", "form"], ["timbre", "postage"], ["pigeon", "pigeon"], ["carbone", "carbon"], ["chaise", "chair"]];
    const W2 = [["paperasse", "paperwork"], ["photocopieuse", "photocopier"], ["trombone", "paperclip"], ["coquillette", "macaroni"], ["fonctionnaire", "civil servant"], ["procuration", "proxy"], ["administratif", "administrative"], ["justificatif", "receipt"], ["imprimante", "printer"], ["certificat", "certificate"]];
    const W3 = [["anticonstitutionnellement", "antidisestablishmentarianism"], ["procrastination", "procrastination"], ["dématérialisation", "dematerialisation"], ["recommandé avec accusé", "registered with receipt"], ["formulaire B12 bis", "form B12 bis"], ["tamponnage préalable", "preliminary stamping"], ["pièce justificative", "supporting document"], ["guichet numéro quatre", "counter number four"], ["photocopie certifiée", "certified photocopy"], ["sous-préfecture", "sub-prefecture"]];
    const pool = S.level <= 1 ? W1 : S.level === 2 ? W1.concat(W2) : S.level === 3 ? W2 : W2.concat(W3);
    const hide = S.level >= 5;
    let n = 0, cur = null, over = false, typos = 0, last = null;
    screen(`<div class="card stack center">
      <div class="row" style="justify-content:space-between;width:100%;flex-wrap:nowrap">${hud([["📄", "sc", 0], ["✏️", "ty", 0]])}<div class="timer" id="tm">60</div></div>
      <div class="arena" id="ar" style="width:100%;box-sizing:border-box;padding:22px;background:#f3efe4"><p class="muted">${T("Le Ministère dicte", "The Ministry dictates")} :</p><p class="big-t" id="wd" style="min-height:1.3em"></p></div>
      <input id="in" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${T("Tape ici puis Entrée", "Type here then Enter")}">
      ${btn("ok", T("Tamponner", "Stamp it"), "mint")}
      <div class="say" id="say">🧑‍💼 ${T("« Pas de faute. Le Ministère voit tout. »", "\"No mistakes. The Ministry sees everything.\"")}</div></div>`);
    let hideT = null;
    const next = () => {
      let w; do { w = pick(pool); } while (w === last && pool.length > 1); last = w; cur = T(w);
      $("#wd").textContent = cur; $("#in").value = "";
      if (hide) { if (hideT) hideT(); hideT = after(2000, () => { if (!over) $("#wd").textContent = "🙈 ? ? ?"; }); }
    };
    const submit = () => {
      if (over) return; const v = $("#in").value;
      if (normTxt(v) === normTxt(cur)) { n++; setT("sc", n); beep(700 + n * 10, .05, "triangle"); say(`🖋️ ${T("Tamponné.", "Stamped.")} ${pick(["✅", "📮", "🗂️"])}`); next(); }
      else { typos++; setT("ty", typos); fail(); say(`❌ ${T("Faute de frappe. Le dossier repart au guichet 4.", "Typo. The file goes back to counter 4.")}`); $("#in").select(); }
    };
    on("ok", submit); $("#in").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); submit(); } });
    setTimeout(() => { const i = $("#in"); if (i) i.focus(); }, 60);
    countdown(60, "tm", () => { over = true; soloEnd(pl(n, ["mot tamponné", "mots tamponnés"], ["word stamped", "words stamped"]), n, [8, 14, 20], [["Stagiaire du Ministère", "Ministry intern"], ["Agent·e de guichet", "Counter clerk"], ["Chef·fe de bureau", "Head of office"], ["Ministre de la Frappe", "Minister of Typing"]], `✏️ ${pl(typos, ["faute de frappe", "fautes de frappe"], ["typo", "typos"])}. ${T("Ton dossier sera traité dans 6 à 8 ans.", "Your file will be processed in 6 to 8 years.")}`, "⌨️"); });
    next();
  } });

/* 67. Le Serveur Pingouin : garder le plateau en équilibre */
G({ n: 67, icon: "🐧", unit: ["s", "s"], stars: [20, 40, 70],
  name: ["Le Serveur Pingouin", "The Penguin Waiter"],
  pitch: ["Un pingouin porte un plateau. Les clients ajoutent des verres. Le pingouin n'a pas de bras.", "A penguin carries a tray. Customers keep adding glasses. The penguin has no arms."],
  how: ["Le plateau penche tout seul. Maintiens ⬅️ ou ➡️ (boutons ou flèches) pour le redresser. Toutes les 10 secondes, un client ajoute un verre et c'est plus instable. S'il penche trop, tout tombe.", "The tray tilts on its own. Hold ⬅️ or ➡️ (buttons or arrow keys) to level it. Every 10 seconds a customer adds a glass and it gets wobblier. Tilt too far and everything falls."],
  async start(g) {
    await intro(g);
    const k0 = L(1.2, 1.5, 1.9, 2.3, 2.7), gust = L(.4, .6, .9, 1.2, 1.5), pow = 3.6;
    const DR = ["🍷", "🥛", "🍸", "🍹", "☕", "🧃", "🍺", "🥤", "🫖", "🍾"];
    screen(`<div class="card stack center">${hud([["⏱️", "sc", "0"], ["🍷", "gl", 1]])}
      ${arenaHtml(400, "#e8f6ff")}
      <div class="row center" style="width:100%;flex-wrap:nowrap"><button class="btn big alt" id="lf" style="flex:1;touch-action:none">⬅️</button><button class="btn big alt" id="rt" style="flex:1;touch-action:none">➡️</button></div>
      <div class="say" id="say">🐧 ${T("« Table 4, votre commande arrive. Lentement. »", "\"Table 4, your order is coming. Slowly.\"")}</div></div>`);
    const { cv, ctx, W, H } = canvasSetup();
    let th = (Math.random() - .5) * .05, om = 0, t = 0, over = false, glasses = [pick(DR)], L0 = 0, R0 = 0, wind = 0, nextG = 10, fallen = [];
    const hold = (id, side) => { const b = $(id); const set = v => { if (side < 0) L0 = v; else R0 = v; }; b.addEventListener("pointerdown", e => { e.preventDefault(); set(1); }); ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, () => set(0))); };
    hold("#lf", -1); hold("#rt", 1);
    cv.addEventListener("pointerdown", e => { const [px] = cpos(cv, e); if (px < W / 2) L0 = 1; else R0 = 1; }); cv.addEventListener("pointerup", () => { L0 = R0 = 0; });
    keys({ ArrowLeft: d => L0 = d ? 1 : 0, ArrowRight: d => R0 = d ? 1 : 0 });
    loop(dt => {
      if (!over) {
        t += dt; const n = glasses.length;
        if (Math.random() < dt * .8) wind = (Math.random() - .5) * gust * 2;
        const k = k0 * (1 + n * .12);
        om += (k * Math.sin(th) + wind * .5 + (R0 - L0) * pow * -1) * dt; om *= (1 - dt * .6); th += om * dt;
        if (t >= nextG) { nextG += 10; glasses.push(pick(DR)); setT("gl", glasses.length); beep(900, .05); say("🧑‍🍳 " + T("« Un verre de plus pour la table 4 ! »", "\"One more glass for table 4!\"")); }
        setT("sc", t.toFixed(1));
        if (Math.abs(th) > .62) {
          over = true; fail(); fallen = glasses.map((e, i) => ({ e, x: W / 2 + (i - (n - 1) / 2) * 56, y: H * .42 - 40, vx: Math.sign(th) * (120 + Math.random() * 160), vy: -200 - Math.random() * 100 }));
          say("💥 " + T("Tout est tombé. Le pingouin glisse dignement vers la sortie.", "Everything fell. The penguin slides out with dignity."));
          const s = Math.round(t);
          after(1400, () => soloEnd(T(`${s} seconde${s > 1 ? "s" : ""} en équilibre`, `${s} second${s === 1 ? "" : "s"} balanced`), s, [20, 40, 70], [["Pingouin maladroit", "Clumsy penguin"], ["Commis de banquise", "Ice floe busboy"], ["Maître d'hôtel polaire", "Polar head waiter"], ["Serveur Légendaire de l'Antarctique", "Legendary Antarctic Waiter"]], `🍷 ${pl(glasses.length, ["verre porté", "verres portés"], ["glass carried", "glasses carried"])}. ${T("Pourboire : un hareng.", "Tip: one herring.")}`, "🐧"));
        }
      }
      ctx.fillStyle = "#e8f6ff"; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "#fff"; ctx.fillRect(0, H - 60, W, 60);
      const cx = W / 2, ty = H * .42;
      emo(ctx, "🐧", cx, H - 120, 150);
      ctx.save(); ctx.translate(cx, ty + 30); ctx.rotate(th);
      ctx.fillStyle = "#c0c7cf"; ctx.strokeStyle = "#2a1a1f"; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-170, -8, 340, 16, 8) : ctx.rect(-170, -8, 340, 16); ctx.fill(); ctx.stroke();
      if (!over) glasses.forEach((e, i) => emo(ctx, e, (i - (glasses.length - 1) / 2) * 56 + Math.sin(th) * 30, -38, 58));
      ctx.restore();
      ctx.fillStyle = "#2a1a1f"; ctx.fillRect(cx - 3, ty + 30, 6, H - 170 - ty - 30 > 0 ? H - 170 - ty - 30 : 0);
      fallen.forEach(f => { f.vy += 900 * dt; f.x += f.vx * dt; f.y += f.vy * dt; emo(ctx, f.e, f.x, f.y, 54); });
      const pct = Math.min(1, Math.abs(th) / .62); ctx.fillStyle = pct > .7 ? "#ef4b3f" : "#2ed3a0"; ctx.fillRect(20, 20, (W - 40) * pct, 10);
    });
  } });

/* 68. La Baleine Volante : passer entre les nuages */
G({ n: 68, icon: "🐋", unit: ["nuages", "clouds"], stars: [5, 15, 30],
  name: ["La Baleine Volante", "The Flying Whale"],
  pitch: ["Une baleine a décidé de voler. Personne n'a osé lui dire non.", "A whale decided to fly. Nobody dared say no."],
  how: ["Tape (ou Espace) pour donner un coup de nageoire vers le haut. Passe dans les trous entre les nuages d'orage. Les poissons volants 🐟 donnent +1. Touche un nuage ou le sol et c'est l'atterrissage forcé.", "Tap (or Space) to flap upwards. Fly through the gaps between storm clouds. Flying fish 🐟 give +1. Touch a cloud or the ground and it's a crash landing."],
  async start(g) {
    await intro(g);
    const gapH = L(230, 205, 185, 168, 150), spd = L(170, 190, 215, 235, 255), every = L(2.1, 1.95, 1.8, 1.7, 1.6);
    screen(`<div class="card stack center">${hud([["☁️", "sc", 0]])}${arenaHtml(460, "#9fd8ff")}
      <div class="say" id="say">🐋 ${T("« Je suis une baleine. Le ciel, c'est juste une mer à l'envers. »", "\"I'm a whale. The sky is just an upside-down sea.\"")}</div></div>`);
    const { cv, ctx, W, H } = canvasSetup();
    let y = H / 2, vy = 0, pipes = [], t = 0, sp = 1.2, score = 0, over = false, started = false;
    const flap = () => { if (over) return; started = true; vy = -430; beep(420, .05, "sine"); };
    cv.addEventListener("pointerdown", e => { e.preventDefault(); flap(); }); keys({ " ": d => d && flap(), ArrowUp: d => d && flap() });
    const crash = () => {
      if (over) return; over = true; fail(); say("💦 " + T("Atterrissage forcé dans une piscine municipale.", "Crash landing in a public swimming pool."));
      after(1300, () => soloEnd(pl(score, ["nuage passé", "nuages passés"], ["cloud passed", "clouds passed"]), score, [5, 15, 30], [["Baleine échouée", "Beached whale"], ["Baleine planeuse", "Gliding whale"], ["Baleine de ligne", "Airline whale"], ["Commandant·e de Bord Cétacé", "Cetacean Captain"]], `🐋 ${T("La compagnie aérienne refuse toujours de lui vendre un billet.", "The airline still refuses to sell it a ticket.")}`, "🐋"));
    };
    loop(dt => {
      if (started && !over) {
        t += dt; vy += 1250 * dt; y += vy * dt; sp -= dt;
        if (sp <= 0) { sp = every; const gy = rint(90 + gapH / 2, H - 90 - gapH / 2); pipes.push({ x: W + 60, gy, done: false, fish: Math.random() < .4 }); }
        pipes.forEach(p => p.x -= spd * dt * (1 + Math.min(t, 120) / 240));
        pipes = pipes.filter(p => p.x > -120);
        for (const p of pipes) {
          if (!p.done && p.x < 120) { p.done = true; score++; setT("sc", score); beep(760, .05, "triangle"); }
          if (p.fish && Math.abs(p.x - 140) < 30 && Math.abs(y - p.gy) < 40) { p.fish = false; score++; setT("sc", score); beep(1100, .06, "triangle"); }
          if (Math.abs(p.x - 140) < 70 && (y - 30 < p.gy - gapH / 2 || y + 30 > p.gy + gapH / 2)) crash();
        }
        if (y > H - 40 || y < 20) crash();
      }
      if (over) { vy += 1250 * dt; y = Math.min(H - 30, y + vy * dt); }
      ctx.fillStyle = "#9fd8ff"; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "#43b9f5"; ctx.fillRect(0, H - 30, W, 30);
      for (const p of pipes) {
        ctx.fillStyle = "#6b7280"; ctx.strokeStyle = "#2a1a1f"; ctx.lineWidth = 4;
        ctx.fillRect(p.x - 50, 0, 100, p.gy - gapH / 2); ctx.strokeRect(p.x - 50, -4, 100, p.gy - gapH / 2 + 4);
        ctx.fillRect(p.x - 50, p.gy + gapH / 2, 100, H); ctx.strokeRect(p.x - 50, p.gy + gapH / 2, 100, H);
        emo(ctx, "⛈️", p.x, p.gy - gapH / 2 - 30, 60); emo(ctx, "🌩️", p.x, p.gy + gapH / 2 + 34, 56);
        if (p.fish) emo(ctx, "🐟", p.x, p.gy, 40);
      }
      ctx.save(); ctx.translate(140, y); ctx.rotate(clamp(vy / 900, -.5, .8)); ctx.scale(-1, 1); emo(ctx, "🐋", 0, 0, 74); ctx.restore();
      if (!started) { ctx.fillStyle = "rgba(42,26,31,.75)"; ctx.font = "bold 30px Nunito, sans-serif"; ctx.textAlign = "center"; ctx.fillText(T("Tape pour décoller", "Tap to take off"), W / 2, H / 2 + 90); }
    });
  } });

/* 69. Le Canard Imposteur : trouver l'intrus */
G({ n: 69, icon: "🦆", unit: ["intrus", "impostors"], stars: [8, 15, 22],
  name: ["Le Canard Imposteur", "The Impostor Duck"],
  pitch: ["Un des canards n'est pas un canard. Ou il regarde dans le mauvais sens. Trouve-le.", "One of the ducks isn't a duck. Or it's facing the wrong way. Find it."],
  how: ["Une grille d'émojis presque identiques. Un seul est différent (autre émoji, tourné, ou retourné) : tape-le. Trouvé : +2 secondes. Raté : -3 secondes. La grille grandit à chaque intrus démasqué.", "A grid of almost identical emojis. Only one is different (another emoji, rotated or flipped): tap it. Found: +2 seconds. Wrong: -3 seconds. The grid grows with every impostor unmasked."],
  async start(g) {
    await intro(g);
    const T0 = L(40, 36, 32, 30, 28), sub = L(.25, .35, .5, .6, .7);
    const PAIRS = [["🦆", "🐤"], ["🐑", "🐐"], ["🍊", "🍑"], ["😀", "😃"], ["🙂", "🙃"], ["🐢", "🦎"], ["🍏", "🍎"], ["😺", "😸"], ["🌕", "🌝"], ["🐟", "🐠"], ["🐸", "🐢"], ["🥐", "🥨"], ["🐝", "🪲"], ["🍩", "🥯"], ["😐", "😑"], ["🐭", "🐹"], ["🌷", "🌹"], ["🍋", "🍌"], ["🐼", "🐨"], ["🥔", "🥜"]];
    const SAME = ["🦆", "🐌", "🐈", "🐧", "🦔", "🐓", "🦩", "🐿️", "🦖", "🦒"];
    let found = 0, over = false, n = 3;
    screen(`<div class="card stack center">
      <div class="row" style="justify-content:space-between;width:100%;flex-wrap:nowrap">${hud([["🔎", "sc", 0]])}<div class="timer" id="tm">${T0}</div></div>
      <div class="arena" id="ar" style="width:100%;box-sizing:border-box;padding:10px;background:#fff8ec"><div id="gd" style="display:grid;gap:4px;max-width:460px;margin:0 auto"></div></div>
      <div class="say" id="say">🕵️ ${T("« Il est parmi nous. »", "\"It's among us.\"")}</div></div>`);
    let odd = 0;
    const build = () => {
      n = Math.min(9, 3 + Math.floor(found / 2)); const N = n * n; odd = rint(0, N - 1);
      let base, other, style = "";
      if (Math.random() < sub) { [base, other] = pick(PAIRS); if (Math.random() < .5) [base, other] = [other, base]; }
      else { base = other = pick(SAME); style = pick(["transform:scaleX(-1)", "transform:rotate(25deg)", "transform:rotate(-25deg)", "transform:scaleY(-1)"]); if (S.level >= 4 && /rotate/.test(style)) style = style.replace("25", "14"); }
      const fs = Math.max(1.3, 3.6 - n * .3);
      $("#gd").style.gridTemplateColumns = `repeat(${n},1fr)`;
      $("#gd").innerHTML = Array.from({ length: N }, (_, i) => `<button data-i="${i}" style="aspect-ratio:1;border:2px solid rgba(42,26,31,.2);border-radius:10px;background:#fff;font-size:${fs}rem;padding:0;cursor:pointer"><span style="display:inline-block;${i === odd ? style : ""}">${i === odd ? other : base}</span></button>`).join("");
    };
    $("#gd").addEventListener("click", e => {
      const b = e.target.closest("[data-i]"); if (!b || over) return;
      if (+b.dataset.i === odd) { found++; setT("sc", found); cd.add(2); beep(800 + found * 15, .06, "triangle"); say(`🚨 ${T("Démasqué !", "Unmasked!")} ${pick(["👮", "🕵️", "🔦"])} +2 s`); build(); }
      else { cd.add(-3); fail(); b.style.background = "#ffd0cc"; say(`😇 ${T("Celui-là est innocent. Il porte plainte.", "That one's innocent. It's pressing charges.")} -3 s`); }
    });
    const cd = countdown(T0, "tm", () => { over = true; $$("#gd button")[odd]?.style.setProperty("background", "#ffd23f"); after(900, () => soloEnd(pl(found, ["intrus démasqué", "intrus démasqués"], ["impostor unmasked", "impostors unmasked"]), found, [8, 15, 22], [["Canard naïf", "Naive duck"], ["Détective de mare", "Pond detective"], ["Inspecteur·rice Coin-Coin", "Inspector Quack"], ["Œil de Lynx (déguisé en canard)", "Hawk Eye (disguised as a duck)"]], `🦆 ${T("Le vrai imposteur, c'était peut-être toi.", "Maybe the real impostor was you.")}`, "🦆")); });
    build();
  } });

/* 70. Le Panneau Menteur : suivre la flèche ou le mot selon la couleur */
G({ n: 70, icon: "🪧", unit: ["panneaux", "signs"], stars: [12, 22, 32],
  name: ["Le Panneau Menteur", "The Lying Signpost"],
  pitch: ["Le panneau dit GAUCHE et montre la droite. La couleur te dit qui croire.", "The sign says LEFT and points right. The colour tells you who to believe."],
  how: ["Cadre BLEU : suis la flèche. Cadre ROUGE : suis le mot écrit. À partir du niveau 4, cadre JAUNE : va à l'opposé de la flèche. Réponds avec les flèches à l'écran, au clavier ou en glissant. Une erreur coûte 2 secondes.", "BLUE frame: follow the arrow. RED frame: follow the written word. From level 4, YELLOW frame: go opposite to the arrow. Answer with the on-screen arrows, the keyboard or a swipe. A mistake costs 2 seconds."],
  async start(g) {
    await intro(g);
    const T0 = L(40, 38, 36, 34, 32), yellow = S.level >= 4, dirs4 = S.level >= 2;
    const D = { L: ["⬅️", ["GAUCHE", "LEFT"]], R: ["➡️", ["DROITE", "RIGHT"]], U: ["⬆️", ["HAUT", "UP"]], D: ["⬇️", ["BAS", "DOWN"]] };
    const OPP = { L: "R", R: "L", U: "D", D: "U" };
    let ok = 0, over = false, want = null;
    screen(`<div class="card stack center">
      <div class="row" style="justify-content:space-between;width:100%;flex-wrap:nowrap">${hud([["🪧", "sc", 0]])}<div class="timer" id="tm">${T0}</div></div>
      <div class="arena" id="ar" style="width:100%;box-sizing:border-box;height:240px;display:grid;place-items:center;background:#fff8ec"><div id="sg" style="border:8px solid #43b9f5;border-radius:22px;padding:14px 26px;background:#fff;text-align:center;min-width:200px"><div id="ar1" style="font-size:4.5rem;line-height:1"></div><div id="wd" class="big-t"></div></div></div>
      <div style="display:grid;grid-template-columns:repeat(3,72px);gap:8px;justify-content:center">
        <span></span>${btn("dU", "⬆️", "alt")}<span></span>${btn("dL", "⬅️", "alt")}<span></span>${btn("dR", "➡️", "alt")}<span></span>${btn("dD", "⬇️", "alt")}<span></span></div>
      <div class="say" id="say">🔵 ${T("Bleu = flèche", "Blue = arrow")} · 🔴 ${T("Rouge = mot", "Red = word")}${yellow ? ` · 🟡 ${T("Jaune = contraire de la flèche", "Yellow = opposite of the arrow")}` : ""}</div></div>`);
    const next = () => {
      const keysD = dirs4 ? ["L", "R", "U", "D"] : ["L", "R"];
      const a = pick(keysD); let w = pick(keysD); if (Math.random() < .7) while (w === a) w = pick(keysD);
      const mode = yellow && Math.random() < .3 ? "Y" : Math.random() < .5 ? "B" : "R";
      want = mode === "B" ? a : mode === "R" ? w : OPP[a];
      $("#sg").style.borderColor = mode === "B" ? "#43b9f5" : mode === "R" ? "#ef4b3f" : "#ffd23f";
      $("#ar1").textContent = D[a][0]; $("#wd").textContent = T(D[w][1]);
    };
    const answer = d => {
      if (over || !want) return;
      if (d === want) { ok++; setT("sc", ok); beep(600 + ok * 12, .05, "triangle"); }
      else { cd.add(-2); fail(); say(`🙃 ${T("Mauvaise direction. Tu es maintenant à Clermont-Ferrand.", "Wrong way. You're now in Slough.")}`); }
      next();
    };
    ["L", "R", "U", "D"].forEach(d => on("d" + d, () => answer(d)));
    swipe($("#ar"), answer);
    keys({ ArrowLeft: d => d && answer("L"), ArrowRight: d => d && answer("R"), ArrowUp: d => d && answer("U"), ArrowDown: d => d && answer("D") });
    if (!dirs4) { $("#dU").style.visibility = "hidden"; $("#dD").style.visibility = "hidden"; }
    const cd = countdown(T0, "tm", () => { over = true; soloEnd(pl(ok, ["panneau suivi", "panneaux suivis"], ["sign followed", "signs followed"]), ok, [12, 22, 32], [["Perdu·e en rase campagne", "Lost in the countryside"], ["Randonneur·se hésitant·e", "Hesitant hiker"], ["GPS humain", "Human GPS"], ["Boussole Vivante", "Living Compass"]], `🪧 ${T("Le panneau avoue : il n'a jamais su où était la gauche.", "The sign confesses: it never knew where left was.")}`, "🪧"); });
    next();
  } });
