// Summit Flight: a Wright-brothers-style biplane flies past one mountain per question, from the Alps to other planets.
// Krillion-inspired (krillion.io) recall game: type answers from memory, forgiving autocorrect,
// step-by-step hints. Each answer earns 50-500 accuracy points (steps of 50) = feet of climb.
// The picture is scenery.js (SCENERY.create); this file holds the questions, the rules and the text. Sounds: window.SFX (see ART.md).
(function () {
  const ID = "krillion";
  const STEP_FT = 260;          // each tall mountain stands this much higher than the trend one mountain earlier
  const CLEAR_FT = 20;          // a right answer always passes the summit by at least this much
  const LIVES = 3;
  const SPACE = 30;             // SCENERY.journey leaves Earth in runs of more than this many mountains
  const SPACE_RUN = 40;

  const CSS = `
.mode-${ID} .sf-wrap { max-width: 720px; margin: 0 auto; display: grid; gap: 14px; }
.mode-${ID} .sf-scene { position: relative; width: 100%; max-width: max(360px, calc((100vh - 440px) * 16 / 9)); justify-self: center; box-sizing: border-box; container-type: inline-size; border: var(--line, 2px) solid var(--accent); box-shadow: var(--shadow); background: var(--sky-mid); line-height: 0; }
.mode-${ID} .sf-scene canvas { display: block; width: 100%; height: auto; aspect-ratio: 448 / 252; image-rendering: pixelated; image-rendering: crisp-edges; }
/* The scenery keeps the top 34 of its 252 rows free: 45% of the width on the left and 25% on the right. The HUD must fit in there. */
.mode-${ID} .sf-hud { position: absolute; left: 0; top: 0; right: 0; display: flex; justify-content: space-between; align-items: flex-start; padding: 5px 8px; pointer-events: none; line-height: 1; font-family: var(--pixel); text-transform: uppercase; white-space: nowrap; color: var(--text); text-shadow: 2px 2px 0 #050a14; }
.mode-${ID} .sf-alt { font-size: 24px; letter-spacing: 1px; color: var(--accent-2); }
.mode-${ID} .sf-alt small { font-size: 15px; color: var(--text); }
.mode-${ID} .sf-mtn { font-size: 18px; font-size: clamp(13px, 2.5cqw, 18px); text-align: right; }
.mode-${ID} .sf-mtn div { display: flex; justify-content: flex-end; gap: .45em; }
.mode-${ID} .sf-word { font-weight: inherit; }
.mode-${ID} .sf-world { color: var(--accent-2); }
.mode-${ID} .sf-lives { display: flex; gap: 4px; margin-top: 4px; align-items: center; font-size: 14px; letter-spacing: 1px; }
.mode-${ID} .sf-patch { width: 12px; height: 12px; background: var(--accent-3); box-shadow: inset -3px -3px 0 rgba(0,0,0,.3), 2px 2px 0 #050a14; }
.mode-${ID} .sf-patch.gone { background: rgba(5,10,20,.45); border: 2px dashed var(--text); box-shadow: none; }
@container (max-width: 620px) {
  .mode-${ID} .sf-left { display: flex; align-items: center; gap: 10px; }
  .mode-${ID} .sf-lives { margin: 0; }
  .mode-${ID} .sf-lives span { display: none; }
}
@container (max-width: 480px) {
  .mode-${ID} .sf-hud { padding: 0 4px; text-shadow: 1px 1px 0 #050a14; }
  .mode-${ID} .sf-mtn { line-height: 12px; }
  .mode-${ID} .sf-word { display: none; }
  .mode-${ID} .sf-alt { font-size: 20px; letter-spacing: 0; }
  .mode-${ID} .sf-alt small { font-size: 14px; }
  .mode-${ID} .sf-patch { width: 10px; height: 10px; }
}
.mode-${ID} .sf-panel { padding: 18px; }
.mode-${ID} .px-title { margin: 0 0 6px; }
.mode-${ID} .sf-muted { color: var(--muted); font-size: 16px; line-height: 1.5; margin: 6px 0; }
.mode-${ID} .sf-rules { margin: 12px 0; padding-left: 20px; font-size: 16px; line-height: 1.55; }
.mode-${ID} .sf-scale { display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0; }
.mode-${ID} .sf-btns { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
.mode-${ID} .sf-btns .px-btn, .mode-${ID} form .px-btn { min-height: 44px; padding: 8px 16px; }
.mode-${ID} .sf-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
.mode-${ID} .sf-q { font-family: var(--font); font-size: 20px; font-weight: 600; line-height: 1.4; margin: 4px 0 12px; }
.mode-${ID} .sf-spare { margin-top: -4px; }
.mode-${ID} .sf-hint { border: var(--line, 2px) dashed var(--panel-2); background: var(--bg); padding: 8px 12px; margin-bottom: 10px; font-size: 16px; line-height: 1.4; }
.mode-${ID} .sf-letters { font-family: var(--pixel); font-size: 26px; letter-spacing: 6px; color: var(--accent-2); word-break: break-all; line-height: 1.1; }
.mode-${ID} form { display: flex; gap: 8px; }
.mode-${ID} input[type=text] { flex: 1; min-width: 0; background: var(--bg); color: var(--text); border: var(--line, 2px) solid var(--panel-2); border-radius: 0; padding: 11px 12px; font: inherit; font-size: 16px; }
.mode-${ID} input[type=text]:focus { outline: none; border-color: var(--accent); }
.mode-${ID} .sf-row { display: flex; gap: 8px; margin-top: 10px; flex-wrap: wrap; }
.mode-${ID} .sf-row .px-btn { font-size: 17px; padding: 7px 12px; min-height: 40px; }
.mode-${ID} .sf-msg { min-height: 22px; font-size: 15px; color: var(--warn); margin-top: 10px; }
.mode-${ID} .sf-mc { display: grid; gap: 8px; }
.mode-${ID} .sf-mc button { text-align: left; background: var(--bg); color: var(--text); border: var(--line, 2px) solid var(--panel-2); border-radius: 0; padding: 10px 12px; font: inherit; font-size: 16px; line-height: 1.35; display: flex; gap: 10px; box-shadow: var(--shadow); cursor: pointer; }
.mode-${ID} .sf-mc button:hover, .mode-${ID} .sf-mc button:focus-visible { border-color: var(--accent-2); outline: none; }
.mode-${ID} .sf-mc button:active { transform: translate(2px,2px); box-shadow: none; }
.mode-${ID} .sf-mc kbd { font-family: var(--pixel); font-size: 20px; color: var(--accent-2); }
.mode-${ID} .sf-fb { border: var(--line, 2px) solid var(--panel-2); background: var(--bg); padding: 12px 14px; }
.mode-${ID} .sf-fb.good { border-color: var(--good); }
.mode-${ID} .sf-fb.bad { border-color: var(--bad); }
.mode-${ID} .sf-acc { font-family: var(--pixel); font-size: 30px; line-height: 1; letter-spacing: 1px; text-transform: uppercase; }
.mode-${ID} .sf-fb p { margin: 8px 0 0; font-size: 16px; line-height: 1.45; }
.mode-${ID} .sf-out { font-family: var(--pixel); font-size: 22px; text-transform: uppercase; letter-spacing: 1px; min-height: 26px; margin-top: 10px; }
.mode-${ID} .sf-news { color: var(--accent-2); }
.mode-${ID} .sf-big small { font-size: .5em; color: var(--text); }
.mode-${ID} .sf-big { font-family: var(--pixel); font-size: 54px; line-height: 1; color: var(--accent-2); text-shadow: 3px 3px 0 #050a14; }
.mode-${ID} .sf-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); gap: 8px; margin: 12px 0; }
.mode-${ID} .sf-stat { border: var(--line, 2px) solid var(--panel-2); background: var(--bg); padding: 8px; text-align: center; }
.mode-${ID} .sf-stat b { display: block; font-family: var(--pixel); font-size: 28px; font-weight: 400; color: var(--text); line-height: 1; }
.mode-${ID} .sf-list { list-style: none; padding: 0; margin: 8px 0 0; display: grid; gap: 6px; }
.mode-${ID} .sf-list li { background: var(--bg); border-left: 4px solid var(--panel-2); padding: 8px 10px; font-size: 15px; line-height: 1.4; display: flex; gap: 10px; align-items: baseline; }
.mode-${ID} .sf-list li .sf-pts { font-family: var(--pixel); font-size: 20px; min-width: 46px; flex: none; }
.mode-${ID} .sf-list.missed li { border-left-color: var(--bad); display: block; }
.mode-${ID} .sf-list.missed li span { display: block; color: var(--accent); margin-top: 3px; }
.mode-${ID} h3 { font-family: var(--pixel); font-weight: 400; font-size: 22px; letter-spacing: 1px; text-transform: uppercase; margin: 14px 0 0; }
.mode-${ID} .sf-shakeq { animation: krillion-sf-shake .35s steps(4); }
@media (max-width: 480px) {
  .mode-${ID} .sf-panel { padding: 12px; }
  .mode-${ID} .sf-q { font-size: 18px; }
  .mode-${ID} .sf-top .px-label, .mode-${ID} .sf-spare { letter-spacing: .5px; }
  .mode-${ID} form { flex-wrap: wrap; }
  .mode-${ID} form input[type=text], .mode-${ID} form .px-btn { flex: 1 1 100%; }
  .mode-${ID} .sf-btns .px-btn { flex: 1 1 auto; }
  .mode-${ID} .sf-out { font-size: 18px; letter-spacing: 0; }
  .mode-${ID} .sf-stat b { font-size: 22px; }
  .mode-${ID} .sf-big { font-size: 42px; }
}
@media (prefers-reduced-motion: reduce) {
  .mode-${ID} .sf-shakeq { animation: none; }
}
`;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function norm(s) {
    return String(s).toLowerCase().replace(/[′']/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  }
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    const d = [];
    for (let i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
    }
    return d[a.length][b.length];
  }
  function tol(len) { return len >= 9 ? 2 : len >= 5 ? 1 : 0; }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  // Returns {ok, typos}: typos = number of keyword groups accepted only thanks to autocorrect.
  // The single key `word` alone is only accepted once the clue (whose blank it fills) is shown.
  function check(q, raw, level) {
    const text = norm(raw);
    if (!text) return { ok: false };
    if (q.reject) { try { if (new RegExp(q.reject, "i").test(text)) return { ok: false }; } catch (e) {} }
    const tokens = text.split(" ");
    const word = q.word.toLowerCase();
    const wordOk = level >= 1;
    if (wordOk && ((" " + text + " ").indexOf(" " + word + " ") !== -1 || (word.length >= 4 && text.indexOf(word) !== -1))) return { ok: true, typos: 0 };
    let typos = 0;
    const squashed = text.replace(/ /g, "");
    const groupsOk = q.keywords.every(group => {
      let fixedHere = false;
      const hit = group.split("|").some(alt => {
        alt = norm(alt);
        if (alt.length <= 3 && alt.indexOf(" ") === -1) {
          // short keys (rna, dna, aug, cut, one, 1, 3): whole word, plural, or mRNA/tRNA/rRNA style
          return tokens.some(t => {
            const tt = t.length > alt.length ? t.replace(/s$/, "") : t;
            return tt === alt || (/na$/.test(alt) && tt.length === alt.length + 1 && tt.endsWith(alt)) ||
              (alt === "cut" && /^cut(ting)?$/.test(tt));
          });
        }
        if (text.indexOf(alt) !== -1) return true;
        if (alt.indexOf(" ") !== -1 && squashed.indexOf(alt.replace(/ /g, "")) !== -1) return true;
        return false;
      }) || group.split("|").some(alt => {
        alt = norm(alt);
        if (alt.indexOf(" ") === -1 && alt.length >= 5) {
          const near = tokens.some(t => lev(t, alt) <= tol(alt.length) || (t.length > alt.length && t.length <= alt.length + 2 && lev(t.slice(0, alt.length), alt) <= 1));
          if (near) { fixedHere = true; return true; }
        }
        return false;
      });
      if (hit && fixedHere) typos++;
      return hit;
    });
    if (groupsOk) return { ok: true, typos };
    if (wordOk && word.length >= 5 && tokens.some(t => lev(t, word) <= tol(word.length))) return { ok: true, typos: 1 };
    return { ok: false };
  }

  // Accuracy: start 500; -50 per typo, -50 per wrong attempt, -100 clue, -100 letters, MC caps at 150; floor 50.
  function accuracy(p) {
    const parts = [];
    let s = 500;
    if (p.clue) { s -= 100; parts.push("−100 clue"); }
    if (p.letters) { s -= 100; parts.push("−100 letters"); }
    if (p.wrong) { s -= 50 * p.wrong; parts.push(`−${50 * p.wrong} ${p.wrong === 1 ? "miss" : "misses"}`); }
    if (p.typos) { s -= 50 * p.typos; parts.push(`−${50 * p.typos} ${p.typos === 1 ? "typo" : "typos"}`); }
    if (p.mc && s > 150) { s = 150; parts.push("capped 150 (choices)"); }
    if (s < 50) { s = 50; parts.push("floor 50"); }
    return { score: s, parts };
  }
  function label(s) {
    if (s >= 500) return "Perfect";
    if (s >= 400) return "Sharp";
    if (s >= 300) return "Solid";
    if (s >= 200) return "Steady";
    if (s >= 100) return "Shaky";
    if (s >= 50) return "Scraped by";
    return "Missed";
  }

  // The numbers behind the picture. Tall mountains follow the trend; the scenery's short ones (h < 0.75) are lower than the
  // mountain before them. draw(i) is the height to draw, so that of two neighbours the higher number is also the taller one.
  function range(worlds, seed) {
    const n = worlds.length, ft = [], h = [];
    for (let i = 0; i < n; i++) {
      const m = window.SCENERY.mountain(worlds[i], i, seed), trend = (i + 1) * STEP_FT;
      const low = i > 0 && m.h < 0.75;
      ft.push(low ? Math.round(Math.min(trend * m.h, ft[i - 1] * 0.85) / 10) * 10 : trend);
      h.push(low ? m.h : 0.88 + 0.12 * i / n);
    }
    return { ft, draw: i => h[i] };
  }
  const worldName = id => window.SCENERY.WORLDS[id].name;
  const inText = id => worldName(id).replace(/^The /, "the ").replace(/^Edge/, "the Edge");

  window.registerMode({
    id: ID,
    name: "Summit Flight",
    tagline: "Every right answer flies your rickety biplane past a mountain. Runs of more than 30 questions reach the Moon, Mars and beyond.",
    inspiredBy: "krillion.io",
    order: 4,
    mount(el, api) {
      const style = document.createElement("style");
      style.textContent = CSS;
      el.appendChild(style);
      const wrap = document.createElement("div");
      wrap.className = "sf-wrap";
      wrap.innerHTML = `<div class="sf-scene"><canvas aria-label="Biplane flying toward the next mountain" role="img"></canvas>
        <div class="sf-hud" aria-live="off"><div class="sf-left"><div class="sf-alt"></div><div class="sf-lives"></div></div><div class="sf-mtn"></div></div></div>
        <div class="px-panel sf-panel"></div>`;
      el.appendChild(wrap);
      const hudAlt = wrap.querySelector(".sf-alt");
      const hudLives = wrap.querySelector(".sf-lives");
      const hudMtn = wrap.querySelector(".sf-mtn");
      const panel = wrap.querySelector(".sf-panel");

      const all = api.data.questions;
      const rmq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
      const reduced = () => !!(rmq && rmq.matches);
      const sfx = name => { try { window.SFX && window.SFX.play(name); } catch (e) {} };
      const music = n => { try { window.MUSIC && window.MUSIC.setIntensity(n); } catch (e) {} };
      let S = null;                 // the run; in a flight S.alt and S.lives are the truth, the HUD's altitude counts up to S.alt
      let lastType = 0;

      // ---------- scene ----------
      const scene = window.SCENERY.create(wrap.querySelector("canvas"), { w: 448, h: 252, seed: 1, reduced, onEvent });
      function onEvent(name, d) {
        if (!S || S.phase !== "fb") return;      // the preview flight on the first screen is silent
        if (name === "hit") {
          S.clipped = true;
          S.lives--;
          sfx("crash");
          renderLives();
        } else if (name === "pass") {
          if (!S.clipped) sfx("whoosh");
        } else if (name === "world") {
          const kind = window.SCENERY.WORLDS[d.world].kind, away = kind === "space" || kind === "planet";
          S.news = `Reached ${inText(d.world)}!`;
          if (away && !S.seen.has(d.world) && S.lives < LIVES) {
            S.lives++;
            S.news += " +1 patch";
            sfx("pop");
            renderLives();
          }
          S.seen.add(d.world);
        }
      }

      // The first screen: the plane tours the worlds, two mountains each.
      let tourTimer = 0;
      function tour(worlds, k) {
        clearTimeout(tourTimer);
        tourTimer = setTimeout(() => {
          if (!S || S.phase !== "intro") return;
          if (reduced() || document.hidden) return tour(worlds, k);
          const next = worlds[((k + 1) >> 1) % worlds.length];
          scene.fly({ margin: 800, next, done: () => { if (S && S.phase === "intro") { hudMtn.innerHTML = `<div class="sf-world">${esc(worldName(next))}</div>`; tour(worlds, k + 1); } } });
        }, 1500);
      }

      // ---------- HUD ----------
      let shownAlt = 0, altRaf = 0;
      function showAlt(ft) {
        cancelAnimationFrame(altRaf);
        shownAlt = ft;
        hudAlt.innerHTML = `${fmt(ft)} <small>FT</small>`;
      }
      function countAlt(to) {
        const from = shownAlt, t0 = performance.now();
        const tick = now => {
          const p = Math.min(1, Math.max(0, now - t0) / 900);
          showAlt(from + (to - from) * (1 - Math.pow(1 - p, 3)));
          if (p < 1) altRaf = requestAnimationFrame(tick);
        };
        if (reduced() || to === from) showAlt(to); else tick(t0);
      }
      function renderLives() {
        hudLives.innerHTML = `<span>Patches</span>` + Array.from({ length: LIVES }, (_, k) => `<i class="sf-patch${k < S.lives ? "" : " gone"}"></i>`).join("");
      }
      function renderHud() {
        showAlt(S.alt);
        renderLives();
        const t = scene.index;
        hudMtn.innerHTML = (S.phase === "end" && S.lives <= 0 ? `<div>Grounded</div>`
          : scene.index >= S.ft.length ? `<div>All ${S.ft.length} peaks</div>`
          : `<div><span><b class="sf-word">Peak </b>${t + 1}/${S.ft.length}</span><span>${fmt(S.ft[t])}${S.ft.length > 99 ? `<b class="sf-word"> ft</b>` : " ft"}</span></div>`) +
          `<div class="sf-world">${esc(worldName(scene.world))}</div>`;
      }

      function showTop() {                       // scroll up if the top of the scene is hidden above or behind the top bar
        const bar = document.querySelector(".topbar"), top = bar ? bar.getBoundingClientRect().bottom : 0, d = wrap.getBoundingClientRect().top - top - 8;
        if (d < 0) window.scrollBy(0, d);
      }
      const newSeed = () => 1 + Math.floor(Math.random() * 1e9);
      const peakLine = i => `Peak ${i + 1} / ${S.queue.length} · ${fmt(S.ft[i])} ft · ${esc(worldName(S.worlds[i]))}`;

      function pickQueue(n) {
        const st = api.stats() || {};
        const score = q => { const r = st[q.id] || { right: 0, wrong: 0 }; return r.right - r.wrong * 1.5; };
        return api.shuffle(all).sort((a, b) => score(a) - score(b)).slice(0, n);
      }

      // ---------- intro ----------
      function intro() {
        S = { phase: "intro" };
        music(1);
        const seed = newSeed(), worlds = [...new Set(window.SCENERY.journey(80, seed))];
        scene.setHeights(null);
        scene.setLabel("");
        scene.setCruise(null);
        scene.reset({ world: worlds[0], seed, index: 0 });
        hudAlt.textContent = "Ready";
        hudLives.innerHTML = "";
        hudMtn.innerHTML = `<div class="sf-world">${esc(worldName(worlds[0]))}</div>`;
        tour(worlds, 0);
        const N = all.length, n10 = Math.min(10, N);
        const runs = [[n10, `Take off: ${n10} peaks`]];
        if (N > SPACE_RUN) runs.push([SPACE_RUN, `Space run: ${SPACE_RUN} peaks`]);
        if (N > n10) runs.push([N, N > SPACE && N <= SPACE_RUN ? `Space run: all ${N} peaks` : `Full range: all ${N}`]);
        panel.innerHTML = `
          <h2 class="px-title">Summit Flight</h2>
          <p class="sf-muted">Each question is a mountain. Answer from memory to fly past it: your accuracy score is how many feet your biplane climbs.</p>
          <p class="sf-muted">Runs of more than ${SPACE} questions leave Earth for the Moon, Mars and beyond.${N > SPACE ? "" : " Pick several chapters to get one."}</p>
          <div class="sf-btns">
            ${runs.map(([n, text], i) => `<button class="px-btn${i ? "" : " primary"}" data-n="${n}">${text}</button>`).join("")}
          </div>
          <ul class="sf-rules">
            <li>Type your answer and press Enter. Small typos get autocorrected (−50 each).</li>
            <li>Stuck? Esc takes the next hint: clue (−100), first letter (−100), then 4 choices (keys 1-4, worth 150 at most).</li>
            <li>Each wrong attempt costs 50. Three misses and you are on the choices.</li>
            <li>A right answer always clears its mountain. Extra height stays with you.</li>
            <li>Miss while you are below the summit and you clip it, losing an engine patch. Above it, your extra height carries you over.</li>
            <li>Lose all ${LIVES} patches and the flight is over. Each new world in space repairs one.</li>
          </ul>
          <div class="sf-scale">
            <span class="px-chip">500 Perfect</span><span class="px-chip">400+ Sharp</span><span class="px-chip">300+ Solid</span>
            <span class="px-chip">200+ Steady</span><span class="px-chip">100+ Shaky</span><span class="px-chip">50 Scraped by</span>
          </div>
          <p class="px-label">Most peaks are ${STEP_FT} ft higher than the last, some are short. Your weakest questions come first.</p>`;
        panel.querySelectorAll("[data-n]").forEach(b => b.addEventListener("click", () => start(+b.dataset.n)));
        panel.querySelector("[data-n]").focus({ preventScroll: true });   // the scene stays in view
      }

      function start(n) {
        clearTimeout(tourTimer);
        const queue = pickQueue(n), seed = newSeed(), worlds = window.SCENERY.journey(queue.length, seed), { ft, draw } = range(worlds, seed);
        S = {
          phase: "q", queue, idx: 0, n, results: [], level: 0, pen: null, opts: null, msg: "", streak: 0, best: 0,
          worlds, ft, alt: 0, lives: LIVES, seen: new Set([worlds[0]]), clipped: false, news: ""
        };
        scene.setHeights(draw);
        scene.setLabel(fmt(ft[0]) + " FT");
        scene.setCruise(-ft[0]);
        scene.reset({ world: worlds[0], seed, index: 0 });
        S.pen = { clue: false, letters: false, mc: false, wrong: 0, typos: 0 };
        sfx("start");
        renderHud();
        renderQ();
      }

      // ---------- question ----------
      function renderQ() {
        const q = S.queue[S.idx];
        music(1 + Math.min(2, Math.floor((3 * S.idx) / Math.max(1, S.queue.length)))); // thirds of the flight: 1..3
        const prev = accuracy(S.pen).score, spare = S.alt - S.ft[S.idx];
        let hints = "";
        if (S.level >= 1) hints += `<div class="sf-hint"><span class="px-label">Clue</span><br>${esc(q.clue)}</div>`;
        if (S.level >= 2) {
          const pattern = q.word.split("").map((ch, i) => i === 0 ? ch : "_").join("");
          hints += `<div class="sf-hint"><span class="px-label">Key word, ${q.word.length} letters</span><br><span class="sf-letters">${esc(pattern)}</span></div>`;
        }
        let body;
        if (S.level >= 3) {
          if (!S.opts) {
            const seenA = {}; seenA[q.a] = 1;
            const others = api.shuffle(all.filter(x => x.id !== q.id && window.CHAPTER_MIX.sameChapter(q, x) && !(q.notWith || []).includes(x.id) && !(x.notWith || []).includes(q.id)))
              .map(x => x.a).filter(a => !seenA[a] && (seenA[a] = 1)).slice(0, 3);
            S.opts = api.shuffle([q.a].concat(others));
          }
          body = `<div class="sf-mc">${S.opts.map((o, i) => `<button type="button" data-i="${i}"><kbd>${i + 1}</kbd><span>${esc(o)}</span></button>`).join("")}</div>
            <div class="sf-row"><button class="px-btn danger" id="sfGive" type="button">Give up</button></div>`;
        } else {
          body = `<form autocomplete="off"><input type="text" id="sfIn" placeholder="Type your answer…" aria-label="Your answer" autocapitalize="off" spellcheck="false"><button class="px-btn primary" type="submit">Climb</button></form>
            <div class="sf-row"><button class="px-btn" id="sfHint" type="button">${S.level === 0 ? "Clue" : S.level === 1 ? "Letters" : "Choices"} (Esc)</button><button class="px-btn danger" id="sfGive" type="button">Give up</button></div>`;
        }
        panel.innerHTML = `
          <div class="sf-top"><span class="px-label">${peakLine(S.idx)}</span><span class="px-chip">Worth up to ${prev}</span></div>
          <div class="px-label sf-spare">${spare >= 0 ? `You fly ${spare ? fmt(spare) + " ft higher" : "just as high"}: a miss is safe` : `You fly ${fmt(-spare)} ft lower: a miss clips it`}</div>
          <div class="sf-q">${esc(q.q)}</div>
          ${hints}
          ${body}
          <div class="sf-msg" id="sfMsg" role="status">${S.msg ? esc(S.msg) : ""}</div>`;
        S.msg = "";
        const form = panel.querySelector("form");
        if (form) {
          const input = panel.querySelector("#sfIn");
          form.addEventListener("submit", e => { e.preventDefault(); guess(input.value); });
          input.addEventListener("input", () => { const t = performance.now(); if (t - lastType > 90) { lastType = t; sfx("type"); } });
          panel.querySelector("#sfHint").addEventListener("click", hint);
          input.focus();
        }
        panel.querySelector("#sfGive").addEventListener("click", () => finish(false, { gaveUp: true }));
        panel.querySelectorAll(".sf-mc button").forEach(b => b.addEventListener("click", () => pick(+b.dataset.i)));
        const firstMc = panel.querySelector(".sf-mc button");
        if (firstMc) firstMc.focus();
      }

      function shakePanel() {
        if (reduced()) return;
        panel.classList.remove("sf-shakeq");
        void panel.offsetWidth;
        panel.classList.add("sf-shakeq");
      }

      function setLevel(lv) {
        S.level = lv;
        if (lv >= 1) S.pen.clue = S.pen.clue || true;
        if (lv >= 2) S.pen.letters = true;
        if (lv >= 3) S.pen.mc = true;
      }

      function guess(val) {
        if (!S || S.phase !== "q") return;
        const q = S.queue[S.idx];
        if (!norm(val)) { const m = panel.querySelector("#sfMsg"); if (m) m.textContent = "Type something first, or press Esc for a hint."; return; }
        const r = check(q, val, S.level);
        if (r.ok) { S.pen.typos = r.typos; return finish(true, { typed: val, typos: r.typos }); }
        S.pen.wrong++;
        sfx("wrong");
        if (S.pen.wrong >= 3) {
          S.msg = `"${val.trim()}" missed again. Three misses: pick from the choices.`;
          S.level = 3; S.pen.mc = true;
        } else {
          S.msg = `"${val.trim()}" didn't catch it (−50). Try again or take a hint.`;
        }
        renderQ();
        shakePanel();
      }

      function hint() {
        if (!S || S.phase !== "q" || S.level >= 3) return;
        sfx("hint");
        // when jumping to choices, the clue/letters already taken are kept; skipping straight is not allowed
        setLevel(S.level + 1);
        renderQ();
      }

      function pick(i) {
        if (!S || S.phase !== "q" || !S.opts || !S.opts[i]) return;
        const q = S.queue[S.idx];
        finish(S.opts[i] === q.a, { picked: S.opts[i] });
      }

      function finish(correct, info) {
        const q = S.queue[S.idx];
        S.phase = "fb";
        api.record(q.id, correct);
        const acc = correct ? accuracy(S.pen) : { score: 0, parts: [] };
        const pts = acc.score;
        const i = S.idx, summit = S.ft[i];
        if (correct) S.alt = Math.max(S.alt + pts, summit + CLEAR_FT);
        const crash = S.alt < summit;            // only after a miss
        if (correct) { S.streak++; S.best = Math.max(S.best, S.streak); } else S.streak = 0;
        S.results.push({ q, correct, pts, crash });
        if (correct) sfx(pts >= 450 ? "great" : "correct"); else sfx("wrong");
        const over = S.lives - (crash ? 1 : 0) <= 0 || i + 1 >= S.queue.length;
        const color = !correct ? "var(--bad)" : pts >= 400 ? "var(--good)" : pts >= 200 ? "var(--accent-2)" : "var(--accent-3)";
        panel.innerHTML = `
          <div class="sf-top"><span class="px-label">${peakLine(i)}</span></div>
          <div class="sf-q">${esc(q.q)}</div>
          <div class="sf-fb ${correct ? "good" : "bad"}">
            <div class="sf-acc" style="color:${color}">${correct ? `Accuracy ${pts} · ${label(pts)}` : info.gaveUp ? "Gave up · 0" : "Missed · 0"}</div>
            ${correct ? `<p class="sf-muted" style="margin-top:4px">${acc.parts.length ? acc.parts.join(", ") : "No deductions. Clean recall!"}</p>` : ""}
            ${correct && info.typos ? `<p class="sf-muted">Autocorrect accepted "${esc(info.typed.trim())}".</p>` : ""}
            ${!correct && info.picked ? `<p class="sf-muted">You picked: ${esc(info.picked)}</p>` : ""}
            <p><b>Answer:</b> ${esc(q.a)}</p>
          </div>
          <div class="sf-out" id="sfOut" role="status"></div>
          <div class="sf-btns"><button class="px-btn primary" id="sfNext">${over ? "See results" : "Next peak"} (Enter)</button></div>`;
        const out = panel.querySelector("#sfOut"), to = over ? S.worlds[i] : S.worlds[i + 1];
        out.innerHTML = outcome(S.lives - (crash ? 1 : 0), to === S.worlds[i] ? "" : `Reached ${inText(to)}! +1 patch`);
        out.style.minHeight = out.offsetHeight + "px";   // room for the result, so that it does not push the button down later
        out.textContent = "Flying…";
        const go = panel.querySelector("#sfNext");
        go.addEventListener("click", next);
        go.focus({ preventScroll: true });
        showTop();                               // watch the flight, with the Next button still on screen
        go.scrollIntoView({ block: "nearest" });
        S.clipped = false;
        S.news = "";
        if (correct) { sfx("climb"); countAlt(S.alt); }
        scene.setCruise(S.alt - (i + 1 < S.ft.length ? S.ft[i + 1] : summit));   // wait above the next summit, or below it
        scene.fly({
          hit: crash,
          margin: Math.max(0, S.alt - summit),
          next: to,                              // out of patches: no new world, so no repair either
          done: landed
        });
      }

      // How the flight past this question's mountain ends, with the patches left after it.
      function outcome(lives, news) {
        const r = S.results[S.idx], summit = fmt(S.ft[S.idx]), spare = fmt(S.alt - S.ft[S.idx]);
        return (r.crash ? `Clipped the ${summit} ft peak! ${lives > 0 ? "−1 patch" : "Out of patches."}`
          : r.correct ? `Cleared ${summit} ft with ${spare} ft to spare`
          : `Your height carried you over by ${spare} ft`) + (news ? `<div class="sf-news">${esc(news)}</div>` : "");
      }

      // The plane is past the mountain. Runs once per question, also when Next cuts the flight short.
      function landed() {
        if (!S || S.phase !== "fb") return;
        scene.setLabel(S.idx + 1 < S.ft.length && S.lives > 0 ? fmt(S.ft[S.idx + 1]) + " FT" : "");
        renderHud();
        const out = panel.querySelector("#sfOut");
        if (!out) return;
        out.style.color = S.results[S.idx].crash ? "var(--bad)" : "var(--good)";
        out.innerHTML = outcome(S.lives, S.news);
      }

      function next() {
        if (!S || S.phase !== "fb") return;
        if (scene.busy) { scene.finish(); S.msg = S.news; }   // its news would be gone before anyone could read it
        if (S.lives <= 0 || S.idx + 1 >= S.queue.length) return end();
        S.idx++;
        S.level = 0;
        S.opts = null;
        S.pen = { clue: false, letters: false, mc: false, wrong: 0, typos: 0 };
        S.phase = "q";
        renderQ();
      }

      // ---------- end ----------
      function end() {
        S.phase = "end";
        music(1);
        renderHud();
        sfx("fanfare");
        const crashedOut = S.lives <= 0;
        if (crashedOut) scene.fallBack({ index: scene.index });   // out of the sky, to the ground
        const res = S.results;
        const cleared = res.filter(r => !r.crash).length;
        const missed = res.filter(r => !r.correct);
        const total = res.reduce((s, r) => s + r.pts, 0);
        const avg = res.length ? Math.round(total / res.length) : 0;
        const rank = avg >= 450 ? "Ace Aviator" : avg >= 350 ? "Sky Captain" : avg >= 250 ? "Barnstormer" : avg >= 150 ? "Glider Pilot" : "Ground Crew";
        panel.innerHTML = `
          <h2 class="px-title">${crashedOut ? "Grounded" : "Finished"}: ${rank}</h2>
          <div class="sf-big">${fmt(total)} <small>points</small></div>
          <p class="sf-muted">${crashedOut ? `Out of patches after ${res.length} of ${S.queue.length} peaks.` : `All ${S.queue.length} peaks flown.`} You got as far as ${esc(inText(S.worlds[res.length - 1]))}.</p>
          <div class="sf-stats">
            <div class="sf-stat"><b>${fmt(S.alt)}</b><span class="px-label">ft altitude</span></div>
            <div class="sf-stat"><b>${new Set(S.worlds.slice(0, res.length)).size}</b><span class="px-label">places seen</span></div>
            <div class="sf-stat"><b>${avg}</b><span class="px-label">average accuracy</span></div>
            <div class="sf-stat"><b>${cleared}/${res.length}</b><span class="px-label">peaks cleared</span></div>
            <div class="sf-stat"><b>${res.filter(r => r.correct).length}</b><span class="px-label">correct</span></div>
            <div class="sf-stat"><b>${S.best}</b><span class="px-label">best streak</span></div>
          </div>
          <div class="sf-btns">
            <button class="px-btn primary" id="sfAgain">Play again</button>
            <button class="px-btn" id="sfSetup">Change flight</button>
            <button class="px-btn" id="sfHome">Back to modes</button>
          </div>
          <h3>Accuracy by peak</h3>
          <ul class="sf-list">${res.map((r, k) => `<li style="border-left-color:${r.crash ? "var(--bad)" : "var(--good)"}"><span class="sf-pts" style="color:${r.pts >= 400 ? "var(--good)" : r.pts > 0 ? "var(--accent-2)" : "var(--bad)"}">${r.pts}</span><span>${k + 1}. ${esc(r.q.q)} <span class="px-label">${label(r.pts)}${r.crash ? " · clipped" : r.correct ? "" : " · carried over"}</span></span></li>`).join("")}</ul>
          ${missed.length ? `<h3>Review what you missed</h3>
            <ul class="sf-list missed">${missed.map(r => `<li>${esc(r.q.q)}<span>${esc(r.q.a)}</span></li>`).join("")}</ul>`
            : `<p style="color:var(--good)">No misses. Clean flight!</p>`}`;
        const n = S.n;
        panel.querySelector("#sfAgain").addEventListener("click", () => start(n));
        panel.querySelector("#sfSetup").addEventListener("click", () => intro());
        panel.querySelector("#sfHome").addEventListener("click", () => api.home());
        panel.querySelector("#sfAgain").focus({ preventScroll: true });
        showTop();
      }

      // ---------- keyboard ----------
      function onKey(e) {
        if (!S) return;
        if (S.phase === "q") {
          if (e.key === "Escape") { e.preventDefault(); hint(); }
          else if (S.level >= 3 && /^[1-4]$/.test(e.key)) { e.preventDefault(); pick(+e.key - 1); }
        } else if (S.phase === "fb" && e.key === "Enter") {
          if (e.repeat) { e.preventDefault(); return; }
          e.preventDefault();
          next();
        }
      }
      document.addEventListener("keydown", onKey);
      intro();
      return function cleanup() {
        S = null;
        scene.stop();
        clearTimeout(tourTimer);
        cancelAnimationFrame(altRaf);
        document.removeEventListener("keydown", onKey);
      };
    }
  });
})();
