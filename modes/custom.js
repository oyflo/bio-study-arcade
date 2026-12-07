// Gene Dive — featured "start here" mode.
// Each question is one dive with three levels of help:
//   1. Deep recall: type the answer from memory (+3)
//   2. Letter lab: guess the key word with green / yellow / gray letter feedback (+2)
//   3. Pick it: choose from four answers (+1)
// After every question the simple answer and clue are shown, so it teaches as it tests.
// Misses and multiple-choice-only answers come back later in the run for a review.
// Exam Dive is the same game on a practice exam (data/examN.js), with the exam's own choices and a grade at the end.
(function () {
  const ID = "custom";
  const MIX = window.CHAPTER_MIX;
  const PTS = { recall: 3, letters: 2, choice: 1, miss: 0 };
  const TIER = {
    recall: { name: "Deep recall", cls: "deep" },
    letters: { name: "Letter lab", cls: "mid" },
    choice: { name: "Picked it", cls: "shallow" },
    miss: { name: "Missed", cls: "miss" }
  };
  const MAX_GUESSES = 5;
  const REVIEW_GAP = 4;
  const MEDIUM = 25;                    // questions in a medium dive
  let BEST_KEY = "ch17-custom-best";  // set per chapter in mount()

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function norm(s) {
    return String(s).toLowerCase().replace(/₂/g, "2").replace(/[′’']/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
  }
  function lev(a, b) {
    const m = a.length, n = b.length;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[n];
  }
  // Short keywords ("one", "3", "rna", "cap", "cut") must match a whole word, not part of one,
  // so "none" does not count as "one". Numbers must match exactly. "rna"/"dna" may carry a
  // one-letter prefix (mRNA, tRNA, rRNA) or plural s. Other short words may take an ending (cuts).
  function shortHit(a, toks) {
    if (/^\d+$/.test(a)) return toks.some(t => t === a);
    if (a === "rna" || a === "dna") return toks.some(t => /^[a-z]?(rna|dna)s?$/.test(t) && t.replace(/s$/, "").endsWith(a));
    return toks.some(t => t.startsWith(a));
  }
  // Wrong answers that would still contain the keyword (answer-checking only, no new facts).
  // Per-chapter reject rules live in the data as q.reject (a regex source string).
  // q.rejectRaw is tested on the text as typed, for answers where capitals matter (Ww vs WW).
  function rejects(q, n, raw) {
    try { return (!!q.reject && new RegExp(q.reject, "i").test(n)) || (!!q.rejectRaw && new RegExp(q.rejectRaw).test(raw)); } catch (e) { return false; }
  }
  // Every keyword group must appear ("a|b" = either one). Small typos in long words are forgiven.
  function checkRecall(input, q) {
    const n = norm(input);
    if (!n) return { ok: false };
    if (rejects(q, n, String(input))) return { ok: false };
    const toks = n.split(" ");
    let fuzzy = false;
    for (const kw of q.keywords) {
      const alts = kw.split("|").map(norm).filter(Boolean);
      let hit = alts.some(a => (a.length <= 3 && a.indexOf(" ") < 0) ? shortHit(a, toks) : n.includes(a));
      if (!hit) {
        hit = alts.some(a => a.length >= 5 && a.indexOf(" ") < 0 &&
          toks.some(t => t.length >= a.length - 1 && lev(t.slice(0, a.length), a) <= 1));
        if (hit) fuzzy = true;
      }
      if (!hit) return { ok: false };
    }
    return { ok: true, fuzzy };
  }
  function scoreGuess(g, w) {
    const res = Array(w.length).fill("absent");
    const left = {};
    for (let i = 0; i < w.length; i++) {
      if (g[i] === w[i]) res[i] = "hit";
      else left[w[i]] = (left[w[i]] || 0) + 1;
    }
    for (let i = 0; i < w.length; i++) {
      if (res[i] !== "hit" && left[g[i]] > 0) { res[i] = "near"; left[g[i]]--; }
    }
    return res;
  }
  function loadBest() { try { return JSON.parse(localStorage.getItem(BEST_KEY)) || {}; } catch (e) { return {}; } }
  function saveBest(b) { try { localStorage.setItem(BEST_KEY, JSON.stringify(b)); } catch (e) {} }
  // Sound (sfx.js, see ART.md). Always guarded so a missing or broken SFX never breaks the game.
  function sfx(name) { try { window.SFX && window.SFX.play(name); } catch (e) {} }
  let lastType = 0;
  function typeSfx() { const t = Date.now(); if (t - lastType > 50) { lastType = t; sfx("type"); } }

  const CSS = `
.mode-custom .gd { max-width: 720px; margin: 0 auto; }
.mode-custom .gd-top { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; margin-bottom: 14px; font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 18px; text-transform: uppercase; letter-spacing: 1px; color: var(--muted); }
.mode-custom .gd-top > span { background: var(--panel); border: var(--line, 2px) solid var(--panel-2); box-shadow: var(--shadow, 4px 4px 0 #050a14); padding: 2px 10px; }
.mode-custom .gd-top b { color: var(--accent-2); font-weight: 400; font-size: 22px; }
.mode-custom .gd-gauge { flex: 1 1 100%; height: 16px; padding: 2px; background: var(--panel); border: var(--line, 2px) solid var(--accent); box-shadow: var(--shadow, 4px 4px 0 #050a14); }
.mode-custom .gd-gauge span { display: block; height: 100%; background: repeating-linear-gradient(90deg, var(--accent) 0 8px, transparent 8px 10px); image-rendering: pixelated; transition: width .4s steps(6); }
.mode-custom .gd-card { background: var(--panel); border: var(--line, 2px) solid var(--accent); border-radius: 0; box-shadow: var(--shadow, 4px 4px 0 #050a14); padding: 18px; }
.mode-custom .gd-card + .gd-card { margin-top: 14px; }
.mode-custom h2 { margin: 0 0 8px; font-family: var(--pixel, "VT323", ui-monospace, monospace); font-weight: 400; font-size: 40px; line-height: 1; text-transform: uppercase; letter-spacing: 2px; color: var(--text); text-shadow: -2px 0 var(--accent-3), 2px 0 var(--accent); }
.mode-custom h3 { margin: 0 0 10px; font-family: var(--pixel, "VT323", ui-monospace, monospace); font-weight: 400; font-size: 22px; text-transform: uppercase; letter-spacing: 1px; color: var(--accent); }
.mode-custom p { line-height: 1.5; }
.mode-custom .gd-muted { color: var(--muted); }
.mode-custom .gd-small { font-size: 14px; }
.mode-custom .gd-steps { display: grid; gap: 10px; margin: 14px 0; padding: 0; list-style: none; }
.mode-custom .gd-steps li { background: var(--panel-2); border: var(--line, 2px) solid var(--panel-2); border-left: 6px solid var(--accent); padding: 10px 12px; line-height: 1.4; }
.mode-custom .gd-steps li:nth-child(2) { border-left-color: var(--accent-2); }
.mode-custom .gd-steps li:nth-child(3) { border-left-color: var(--accent-3); }
.mode-custom .gd-steps b { color: var(--accent); font-family: var(--pixel, "VT323", ui-monospace, monospace); font-weight: 400; font-size: 20px; text-transform: uppercase; letter-spacing: 1px; }
.mode-custom .gd-row { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 16px; }
.mode-custom .gd-btn { min-height: 44px; padding: 6px 18px; border-radius: 0; border: var(--line, 2px) solid var(--accent); background: var(--panel-2); color: var(--text); font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 22px; font-weight: 400; text-transform: uppercase; letter-spacing: 1px; box-shadow: var(--shadow, 4px 4px 0 #050a14); cursor: pointer; }
.mode-custom .gd-btn:hover, .mode-custom .gd-btn:focus-visible { background: var(--panel); color: var(--accent); outline: 2px dashed var(--accent-2); outline-offset: 3px; }
.mode-custom .gd-btn:active { transform: translate(2px, 2px); box-shadow: none; }
.mode-custom .gd-btn.primary { background: var(--accent); color: var(--bg); border-color: var(--accent); }
.mode-custom .gd-btn.primary:hover, .mode-custom .gd-btn.primary:focus-visible { background: var(--accent-2); border-color: var(--accent-2); color: var(--bg); }
.mode-custom .gd-btn.ghosty { background: transparent; color: var(--muted); border-color: var(--muted); box-shadow: none; font-size: 19px; }
.mode-custom .gd-btn.ghosty:hover, .mode-custom .gd-btn.ghosty:focus-visible { color: var(--accent-3); border-color: var(--accent-3); }
.mode-custom .gd-tags { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.mode-custom .gd-tag { display: inline-block; font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 16px; line-height: 1.2; text-transform: uppercase; letter-spacing: 1px; padding: 1px 8px; border: var(--line, 2px) solid var(--muted); background: var(--panel-2); color: var(--muted); }
.mode-custom .gd-tag.gem { background: var(--accent-2); border-color: var(--accent-2); color: var(--bg); box-shadow: 2px 2px 0 #050a14; }
.mode-custom .gd-tag.review { background: var(--accent-3); border-color: var(--accent-3); color: var(--bg); box-shadow: 2px 2px 0 #050a14; }
.mode-custom .gd-q { font-size: 20px; font-weight: 700; line-height: 1.35; margin: 0 0 14px; }
.mode-custom .gd-ladder { display: flex; gap: 6px; margin-bottom: 14px; }
.mode-custom .gd-ladder span { flex: 1; text-align: center; font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 18px; text-transform: uppercase; letter-spacing: 1px; padding: 3px 4px; border: var(--line, 2px) solid var(--panel-2); background: var(--panel-2); color: var(--muted); }
.mode-custom .gd-ladder span.on { background: var(--accent); border-color: var(--accent); color: var(--bg); box-shadow: 3px 3px 0 #050a14; }
.mode-custom .gd-ladder span.done { text-decoration: line-through; opacity: .5; background: transparent; }
.mode-custom .gd-input { width: 100%; min-height: 48px; font: inherit; font-size: 17px; color: var(--text); background: var(--bg); border: var(--line, 2px) solid var(--muted); border-radius: 0; padding: 10px 12px; box-shadow: inset 3px 3px 0 #050a14; }
.mode-custom .gd-input:focus { outline: none; border-color: var(--accent); }
.mode-custom .gd-input::placeholder { color: var(--muted); }
.mode-custom .gd-note { margin: 0 0 12px; padding: 10px 12px; border-radius: 0; background: var(--panel-2); border-left: 6px solid var(--warn); font-size: 15px; }
.mode-custom .gd-clue { font-size: 17px; margin: 0 0 12px; }
.mode-custom .gd-clue b { color: var(--accent-2); font-family: var(--pixel, "VT323", ui-monospace, monospace); font-weight: 400; font-size: 22px; letter-spacing: 2px; }
.mode-custom .gd-grid { display: grid; gap: 8px; margin: 0 auto 14px; justify-content: center; }
.mode-custom .gd-line { display: grid; gap: 6px; }
.mode-custom .gd-tile { aspect-ratio: 1; display: flex; align-items: center; justify-content: center; border: var(--line, 2px) solid var(--panel-2); border-radius: 0; font-family: var(--pixel, "VT323", ui-monospace, monospace); font-weight: 400; font-size: clamp(20px, 6.5vw, 34px); line-height: 1; text-transform: uppercase; color: var(--text); background: var(--bg); box-shadow: 3px 3px 0 #050a14; }
.mode-custom .gd-tile.filled { border-color: var(--accent); color: var(--accent); }
.mode-custom .gd-tile.fresh { animation: gd-custom-pop .12s steps(2) both; }
.mode-custom .gd-tile.hit { background: var(--good); border-color: var(--good); color: var(--bg); }
.mode-custom .gd-tile.near { background: var(--warn); border-color: var(--warn); color: var(--bg); }
.mode-custom .gd-tile.absent { background: var(--panel-2); border-color: var(--panel-2); color: var(--muted); }
.mode-custom .gd-tile.flip { animation: gd-custom-flip .35s steps(4) both; }
@keyframes gd-custom-flip { 0% { transform: scaleY(0); } 100% { transform: scaleY(1); } }
@keyframes gd-custom-pop { 0% { transform: scale(.85); } 100% { transform: scale(1); } }
.mode-custom .gd-shake { animation: gd-custom-shake .3s steps(4); }
@keyframes gd-custom-shake { 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
.mode-custom .gd-kb { display: grid; gap: 6px; margin-top: 8px; user-select: none; -webkit-user-select: none; }
.mode-custom .gd-kbrow { display: flex; gap: 5px; justify-content: center; }
.mode-custom .gd-key { flex: 1 1 0; max-width: 44px; min-width: 0; height: 48px; border: var(--line, 2px) solid var(--panel-2); border-radius: 0; background: var(--panel-2); color: var(--text); font-family: var(--pixel, "VT323", ui-monospace, monospace); font-weight: 400; font-size: 22px; padding: 0; box-shadow: 2px 2px 0 #050a14; cursor: pointer; }
.mode-custom .gd-key:active { transform: translate(2px, 2px); box-shadow: none; }
.mode-custom .gd-key:focus-visible { outline: 2px dashed var(--accent-2); outline-offset: 1px; }
.mode-custom .gd-key.wide { max-width: 72px; flex-grow: 1.6; font-size: 17px; text-transform: uppercase; }
.mode-custom .gd-key.hit { background: var(--good); border-color: var(--good); color: var(--bg); }
.mode-custom .gd-key.near { background: var(--warn); border-color: var(--warn); color: var(--bg); }
.mode-custom .gd-key.absent { background: var(--bg); border-color: var(--bg); color: var(--muted); opacity: .6; }
.mode-custom .gd-opts { display: grid; gap: 10px; }
.mode-custom .gd-opt { text-align: left; min-height: 48px; padding: 12px 14px; border-radius: 0; border: var(--line, 2px) solid var(--panel-2); background: var(--panel-2); color: var(--text); font: inherit; font-size: 16px; line-height: 1.4; box-shadow: var(--shadow, 4px 4px 0 #050a14); cursor: pointer; }
.mode-custom .gd-opt:hover, .mode-custom .gd-opt:focus-visible { border-color: var(--accent); outline: none; }
.mode-custom .gd-opt:active { transform: translate(2px, 2px); box-shadow: none; }
.mode-custom .gd-opt .k { display: inline-block; min-width: 22px; margin-right: 10px; padding: 0 4px; text-align: center; background: var(--bg); border: var(--line, 2px) solid var(--accent); color: var(--accent); font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 18px; line-height: 1.1; }
.mode-custom .gd-result { font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 36px; font-weight: 400; line-height: 1.05; text-transform: uppercase; letter-spacing: 2px; margin: 0 0 6px; text-shadow: 3px 3px 0 #050a14; }
.mode-custom .gd-result.deep { color: var(--accent); }
.mode-custom .gd-result.mid { color: var(--accent-2); }
.mode-custom .gd-result.shallow { color: var(--accent-3); }
.mode-custom .gd-result.miss { color: var(--bad); }
.mode-custom .gd-answer { margin: 12px 0 0; padding: 12px 14px; border-radius: 0; background: var(--bg); border: var(--line, 2px) solid var(--panel-2); border-left: 6px solid var(--accent); }
.mode-custom .gd-answer .lbl { display: block; font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 17px; text-transform: uppercase; letter-spacing: 1px; color: var(--muted); margin-bottom: 4px; }
.mode-custom .gd-yours { margin-top: 10px; font-size: 15px; color: var(--muted); }
.mode-custom .gd-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 12px; margin: 14px 0; }
.mode-custom .gd-stat { background: var(--panel-2); border: var(--line, 2px) solid var(--panel-2); box-shadow: var(--shadow, 4px 4px 0 #050a14); padding: 10px; text-align: center; }
.mode-custom .gd-stat:first-child { border-color: var(--accent-2); }
.mode-custom .gd-stat b { display: block; font-family: var(--pixel, "VT323", ui-monospace, monospace); font-weight: 400; font-size: 40px; line-height: 1; color: var(--accent-2); }
.mode-custom .gd-stat span { font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 16px; text-transform: uppercase; letter-spacing: 1px; color: var(--muted); }
.mode-custom .gd-missed { list-style: none; padding: 0; margin: 0; display: grid; gap: 10px; }
.mode-custom .gd-missed li { background: var(--bg); border: var(--line, 2px) solid var(--panel-2); border-left: 6px solid var(--bad); padding: 10px 12px; }
.mode-custom .gd-missed li.shaky { border-left-color: var(--accent-3); }
.mode-custom .gd-missed .mq { font-weight: 600; margin-bottom: 4px; }
.mode-custom .gd-missed .ma { color: var(--accent); }
@media (max-width: 480px) {
  .mode-custom .gd-card { padding: 14px; }
  .mode-custom h2 { font-size: 34px; }
  .mode-custom .gd-q { font-size: 18px; }
  .mode-custom .gd-top { font-size: 16px; }
  .mode-custom .gd-ladder span { font-size: 15px; padding: 3px 2px; letter-spacing: 0; }
  .mode-custom .gd-key { height: 44px; font-size: 19px; }
  .mode-custom .gd-key.wide { font-size: 14px; }
  .mode-custom .gd-row .gd-btn { flex: 1 1 auto; }
  .mode-custom .gd-result { font-size: 30px; }
}
@media (prefers-reduced-motion: reduce) {
  .mode-custom .gd-tile, .mode-custom .gd-shake { animation: none !important; }
  .mode-custom .gd-gauge span { transition: none; }
}
`;

  function mount(el, api, opts, examNum) {
    const exam = examNum ? MIX.exam(examNum) : null;
    if (exam) {
      const shell = api;
      api = { data: exam, chapter: "exam" + examNum, chapters: [exam.ch], chapterLabel: exam.title, stats: () => shell.stats(exam.ch),
        record: shell.record, home: shell.home, shuffle: shell.shuffle };
      el.classList.add("mode-" + ID);      // same styles
    }
    const Q = api.data.questions;
    BEST_KEY = api.chapter === 17 ? "ch17-custom-best" : "bio-custom-best-ch" + api.chapter;
    const tooAlike = (a, b) => (a.notWith || []).includes(b.id) || (b.notWith || []).includes(a.id);
    const style = document.createElement("style");
    style.textContent = CSS;
    el.appendChild(style);
    const root = document.createElement("div");
    root.className = "gd";
    el.appendChild(root);

    const timers = [];
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

    // Today's golden question (double points), same all day.
    const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
    const gemId = Q[day % Q.length].id;

    let run = null; // run state
    let view = "start"; // start | recall | letters | choice | reveal | end
    let lt = null; // letter-lab state

    function weakOrder() {
      const st = api.stats();
      const weak = [], fresh = [], strong = [];
      api.shuffle(Q).forEach(q => {
        const r = st[q.id];
        if (!r) fresh.push(q);
        else if (r.wrong >= r.right) weak.push(q);
        else strong.push(q);
      });
      weak.sort((a, b) => (st[b.id].wrong - st[b.id].right) - (st[a.id].wrong - st[a.id].right));
      return { list: weak.concat(fresh, strong), weak: weak.length };
    }

    // ---------- start ----------
    function renderStart() {
      view = "start";
      const order = weakOrder();
      const best = loadBest();
      const medium = exam && Q.length > 2 * MEDIUM;      // a shorter run for a long exam
      const bests = ["full", "medium", "quick"].filter(k => best[k] != null).map(k => k + " " + best[k]);
      root.innerHTML = `
        <div class="gd-card">
          <h2>${exam ? examNames[examNum] : "Gene Dive"}</h2>
          <p class="gd-muted">${exam ? `Gene Dive on ${exam.title}: ${Q.length} questions on ${exam.scope}, with exam-style choices and a grade at the end.` : `Work through the concept check${api.chapters.length > 1 ? "s" : ""} for ${api.chapterLabel}.`} Each question gives you three chances, and each one gives more help than the last.</p>
          <ol class="gd-steps">
            <li><b>1. Deep recall (+3):</b> type the answer from memory. Small typos are OK.</li>
            <li><b>2. Letter lab (+2):</b> stuck? Guess the key word from a clue. Green = right spot, yellow = in the word, gray = not in it.</li>
            <li><b>3. Pick it (+1):</b> still stuck? Choose from ${exam ? "the exam-style" : "four"} answers.</li>
          </ol>
          <p class="gd-muted gd-small">You always see the correct answer afterwards. Questions you miss, or only get with the choices, come back later in the run for a review. Your weakest questions come first. Today's <span class="gd-tag gem">golden</span> question is worth double.</p>
          ${order.weak ? `<p class="gd-small">You have <b>${order.weak}</b> weak question${order.weak > 1 ? "s" : ""} from earlier sessions. They come first.</p>` : ""}
          <div class="gd-row">
            <button class="gd-btn primary" data-n="${Q.length}">Full dive (all ${Q.length})</button>
            ${medium ? `<button class="gd-btn" data-n="${MEDIUM}">Medium dive (${MEDIUM} mixed)</button>` : ""}
            <button class="gd-btn" data-n="8">Quick dive (8 weakest)</button>
          </div>
          ${bests.length ? `<p class="gd-muted gd-small">Best: ${bests.join(" · ")}</p>` : ""}
        </div>`;
      root.querySelectorAll("[data-n]").forEach(b => b.addEventListener("click", () => startRun(+b.dataset.n, order.list)));
      const first = root.querySelector(".gd-btn.primary");
      if (first) first.focus();
    }

    function startRun(n, list) {
      const mixed = n === MEDIUM;      // weakest first within each lab or chapter, spread evenly over them
      const picked = mixed && n < Q.length ? MIX.spread(list, n, l => l) : list.slice(0, n);
      run = {
        kind: n >= Q.length ? "full" : mixed ? "medium" : "quick",
        queue: picked.map(q => ({ q, review: false })),
        firstCount: picked.length,
        maxScore: picked.reduce((s, q) => s + PTS.recall * (q.id === gemId ? 2 : 1), 0),
        idx: 0, score: 0, streak: 0, bestStreak: 0,
        tiers: { recall: 0, letters: 0, choice: 0, miss: 0 },
        first: {},      // qid -> outcome on first try
        recovered: 0,
        typed: ""
      };
      sfx("start");
      beginItem();
    }

    function cur() { return run.queue[run.idx]; }

    function header(stageName) {
      const it = cur();
      const done = run.idx;
      const total = run.queue.length;
      const steps = ["recall", "letters", "choice"];
      const si = steps.indexOf(stageName);
      return `
        <div class="gd-top">
          <span>Question <b>${done + 1}</b> / ${total}</span>
          <span>Score <b>${run.score}</b></span>
          <span>Streak <b>${run.streak}</b></span>
          <div class="gd-gauge"><span style="width:${(done / total) * 100}%"></span></div>
        </div>
        <div class="gd-card">
          <div class="gd-tags">
            <span class="gd-tag">${MIX.videoLabel(it.q)}</span>
            ${it.review ? '<span class="gd-tag review">Review: practice, no points</span>' : ""}
            ${!it.review && it.q.id === gemId ? '<span class="gd-tag gem">Golden question ×2</span>' : ""}
          </div>
          <p class="gd-q">${esc(run.asked && it.q.ask ? it.q.ask : it.q.q)}</p>
          ${MIX.fig(it.q)}
          ${si >= 0 ? `<div class="gd-ladder">${steps.map((s, i) =>
            `<span class="${i === si ? "on" : i < si ? "done" : ""}">${["Recall +3", "Letters +2", "Pick +1"][i]}</span>`).join("")}</div>` : ""}`;
    }

    function beginItem() {
      run.typed = "";
      run.asked = false;      // true once the choices are up: some exam questions are worded differently with them
      renderRecall();
    }

    // ---------- stage 1: recall ----------
    function renderRecall() {
      view = "recall";
      root.innerHTML = header("recall") + `
          <form class="gd-recall" autocomplete="off">
            <input class="gd-input" type="text" placeholder="Type your answer…" aria-label="Your answer" autocapitalize="off" spellcheck="false">
            <div class="gd-row">
              <button class="gd-btn primary" type="submit">Check</button>
              <button class="gd-btn ghosty" type="button" data-help>I'm stuck, give me a clue</button>
            </div>
          </form>
        </div>`;
      const form = root.querySelector("form");
      const input = root.querySelector("input");
      input.focus();
      input.addEventListener("input", typeSfx);
      form.addEventListener("submit", e => {
        e.preventDefault();
        const v = input.value.trim();
        if (!v) { input.classList.remove("gd-shake"); void input.offsetWidth; input.classList.add("gd-shake"); return; }
        run.typed = v;
        const r = checkRecall(v, cur().q);
        if (r.ok) finish("recall", r.fuzzy ? "Close enough. We fixed a small typo." : "");
        else renderLetters("Your answer is missing a key idea. Try the letter clue.");
      });
      root.querySelector("[data-help]").addEventListener("click", () => renderLetters(""));
    }

    // ---------- stage 2: letter lab ----------
    function renderLetters(note) {
      view = "letters";
      sfx("hint");
      const word = cur().q.word.toUpperCase();
      lt = { word, guesses: [], current: "", keys: {}, note, locked: false };
      root.innerHTML = header("letters") + `
          ${note ? `<p class="gd-note">${esc(note)}</p>` : ""}
          <div class="gd-lt"></div>
        </div>`;
      drawLetters();
    }

    function clueHtml(q, filled) {
      const w = q.word.toUpperCase();
      const blank = filled ? `<b>${esc(w)}</b>` : `<b>${Array(w.length).fill("_").join(" ")}</b>`;
      return q.clue.indexOf("___") >= 0 ? esc(q.clue).replace("___", blank) : esc(q.clue) + (filled ? ` → <b>${esc(w)}</b>` : ` <span class="gd-muted">(${w.length} letters)</span>`);
    }

    function drawLetters(shake) {
      const box = root.querySelector(".gd-lt");
      if (!box) return;
      const q = cur().q;
      const n = lt.word.length;
      const rows = [];
      for (let r = 0; r < MAX_GUESSES; r++) {
        const g = lt.guesses[r];
        let cells = "";
        for (let i = 0; i < n; i++) {
          if (g) cells += r === lt.flipRow ? `<div class="gd-tile ${g.res[i]} flip" style="animation-delay:${i * 60}ms">${esc(g.word[i])}</div>` : `<div class="gd-tile ${g.res[i]}">${esc(g.word[i])}</div>`;
          else if (r === lt.guesses.length) {
            const ch = lt.current[i] || "";
            const fresh = lt.fresh && i === lt.current.length - 1 ? " fresh" : "";
            cells += `<div class="gd-tile ${ch ? "filled" + fresh : ""}">${esc(ch)}</div>`;
          } else cells += `<div class="gd-tile"></div>`;
        }
        rows.push(`<div class="gd-line ${shake && r === lt.guesses.length ? "gd-shake" : ""}" style="grid-template-columns:repeat(${n}, minmax(0, 46px))">${cells}</div>`);
      }
      lt.fresh = false;
      lt.flipRow = -1; // only the guess just entered flips; older rows stay still on redraw
      const hint = lt.guesses.length >= 3 ? `<p class="gd-muted gd-small">Hint: it starts with <b>${esc(lt.word[0])}</b>.</p>` : "";
      const kbRows = ["QWERTYUIOP", "ASDFGHJKL", "+ZXCVBNM-"];
      const kb = kbRows.map(row => `<div class="gd-kbrow">${row.split("").map(k => {
        if (k === "+") return `<button type="button" class="gd-key wide" data-k="ENTER">Enter</button>`;
        if (k === "-") return `<button type="button" class="gd-key wide" data-k="BACK" aria-label="Backspace">⌫</button>`;
        return `<button type="button" class="gd-key ${lt.keys[k] || ""}" data-k="${k}">${k}</button>`;
      }).join("")}</div>`).join("");
      box.innerHTML = `
        <p class="gd-clue">${clueHtml(q, false)}</p>
        <p class="gd-muted gd-small">Guess the ${n}-letter key word. ${MAX_GUESSES - lt.guesses.length} guess${MAX_GUESSES - lt.guesses.length === 1 ? "" : "es"} left.</p>
        ${hint}
        <div class="gd-grid">${rows.join("")}</div>
        <div class="gd-kb">${kb}</div>
        <div class="gd-row"><button type="button" class="gd-btn ghosty" data-skip>Show me choices instead</button></div>`;
      box.querySelectorAll(".gd-key").forEach(b => b.addEventListener("click", () => letterKey(b.dataset.k)));
      box.querySelector("[data-skip]").addEventListener("click", () => { if (!lt.locked) renderChoice("Here are the answers. Pick the right one."); });
    }

    function letterKey(k) {
      if (view !== "letters" || !lt || lt.locked) return;
      const n = lt.word.length;
      if (k === "BACK") { if (lt.current) typeSfx(); lt.current = lt.current.slice(0, -1); drawLetters(); return; }
      if (k === "ENTER") {
        if (lt.current.length !== n) { drawLetters(true); return; }
        const g = lt.current;
        const res = scoreGuess(g, lt.word);
        lt.guesses.push({ word: g, res });
        const rank = { absent: 1, near: 2, hit: 3 };
        for (let i = 0; i < n; i++) {
          const prev = lt.keys[g[i]];
          if (!prev || rank[res[i]] > rank[prev]) lt.keys[g[i]] = res[i];
        }
        lt.current = "";
        lt.flipRow = lt.guesses.length - 1;
        drawLetters();
        for (let i = 0; i < n; i++) later(() => sfx("pop"), i * 60);
        if (g === lt.word) { lt.locked = true; later(() => finish("letters", ""), 700); }
        else if (lt.guesses.length >= MAX_GUESSES) {
          lt.locked = true;
          later(() => renderChoice(`The word was ${lt.word}. Now pick the full answer.`), 900);
        }
        return;
      }
      if (/^[A-Z]$/.test(k) && lt.current.length < n) { lt.current += k; lt.fresh = true; typeSfx(); drawLetters(); }
    }

    // ---------- stage 3: pick it ----------
    function renderChoice(note) {
      view = "choice";
      run.asked = true;
      sfx("hint");
      const q = cur().q;
      const sameVid = api.shuffle(Q.filter(x => x.id !== q.id && x.video === q.video && !tooAlike(q, x)));
      const others = api.shuffle(Q.filter(x => x.id !== q.id && x.video !== q.video && window.CHAPTER_MIX.sameChapter(q, x) && !tooAlike(q, x)));
      const seen = new Set([q.a]);
      const distract = [];
      sameVid.slice(0, 2).concat(others, sameVid.slice(2)).forEach(x => {
        if (distract.length < 3 && !seen.has(x.a)) { seen.add(x.a); distract.push(x.a); }
      });
      const opts = api.shuffle(q.wrong ? [q.right].concat(q.wrong) : [q.a].concat(distract));
      run.opts = opts;
      root.innerHTML = header("choice") + `
          ${note ? `<p class="gd-note">${esc(note)}</p>` : ""}
          <div class="gd-opts">${opts.map((o, i) => `<button type="button" class="gd-opt" data-i="${i}"><span class="k">${i + 1}</span>${esc(o)}</button>`).join("")}</div>
          <p class="gd-muted gd-small">Tip: press 1–${opts.length} on a keyboard.</p>
        </div>`;
      root.querySelectorAll(".gd-opt").forEach(b => b.addEventListener("click", () => pick(+b.dataset.i)));
    }

    function pick(i) {
      if (view !== "choice") return;
      const chosen = run.opts[i];
      if (chosen == null) return;
      if (chosen === MIX.right(cur().q)) finish("choice", "");
      else finish("miss", "", chosen);
    }

    // ---------- outcome + reveal ----------
    function finish(outcome, note, wrongPick) {
      const it = cur();
      const q = it.q;
      const correct = outcome !== "miss";
      api.record(q.id, correct);
      let gained = 0;
      if (!it.review) {
        gained = PTS[outcome] * (q.id === gemId ? 2 : 1);
        run.score += gained;
        run.tiers[outcome]++;
        run.first[q.id] = outcome;
      } else if (outcome === "recall" || outcome === "letters") {
        run.recovered++;
        run.first[q.id + "_fixed"] = true;
      }
      if (correct) { run.streak++; run.bestStreak = Math.max(run.bestStreak, run.streak); }
      else run.streak = 0;
      sfx(outcome === "recall" ? "great" : correct ? "correct" : "wrong");

      let requeued = false;
      if (!it.review && (outcome === "miss" || outcome === "choice")) {
        const at = Math.min(run.idx + 1 + REVIEW_GAP, run.queue.length);
        run.queue.splice(at, 0, { q, review: true });
        requeued = true;
      }
      renderReveal(outcome, gained, note, wrongPick, requeued);
    }

    function renderReveal(outcome, gained, note, wrongPick, requeued) {
      view = "reveal";
      const it = cur();
      const q = it.q;
      const t = TIER[outcome];
      const msg = {
        recall: "You remembered it. Nice!",
        letters: "You got the key word.",
        choice: "Right answer, with a little help.",
        miss: "Not this time. Read the answer below."
      }[outcome];
      root.innerHTML = header("") + `
          <p class="gd-result ${t.cls}">${t.name}${it.review ? "" : ` · +${gained}`}</p>
          <p class="gd-muted" style="margin:0">${msg}${note ? " " + esc(note) : ""}</p>
          ${wrongPick ? `<p class="gd-yours">You picked: ${esc(wrongPick)}</p>` : ""}
          <div class="gd-answer"><span class="lbl">Answer</span>${esc(q.a)}</div>
          ${q.ask ? `<div class="gd-answer" style="border-left-color:var(--accent-3)"><span class="lbl">On the exam</span>${esc(q.ask)}<br><b>${esc(q.right)}</b></div>` : ""}
          <div class="gd-answer" style="border-left-color:var(--accent-2)"><span class="lbl">Key word clue</span>${clueHtml(q, true)}</div>
          ${run.typed ? `<p class="gd-yours">You wrote: “${esc(run.typed)}”</p>` : ""}
          ${requeued ? `<p class="gd-note" style="border-left-color:var(--accent-3);margin-top:12px">This one will come back in a few questions so you can try again.</p>` : ""}
          <div class="gd-row"><button type="button" class="gd-btn primary" data-next>${run.idx + 1 >= run.queue.length ? "See results" : "Next question"}</button></div>
        </div>`;
      const nb = root.querySelector("[data-next]");
      nb.addEventListener("click", next);
      nb.focus();
    }

    function next() {
      if (view !== "reveal") return;
      run.idx++;
      if (run.idx >= run.queue.length) renderEnd();
      else beginItem();
    }

    // ---------- end ----------
    function renderEnd() {
      view = "end";
      sfx("fanfare");
      const best = loadBest();
      const prevBest = best[run.kind];
      const isBest = prevBest == null || run.score > prevBest;
      if (isBest) { best[run.kind] = run.score; saveBest(best); }
      const missed = [], shaky = [];
      run.queue.forEach(it => {
        if (it.review) return;
        const o = run.first[it.q.id];
        if (o === "miss") missed.push(it.q);
        else if (o === "choice") shaky.push(it.q);
      });
      const pct = run.maxScore ? Math.round((run.score / run.maxScore) * 100) : 0;
      const right = run.firstCount - run.tiers.miss;
      const item = (q, cls) => `<li class="${cls}"><div class="mq">${esc(q.q)}</div><div class="ma">${esc(q.a)}</div>${run.first[q.id + "_fixed"] ? '<div class="gd-muted gd-small">You got it on the review. Good.</div>' : ""}</li>`;
      root.innerHTML = `
        <div class="gd-card">
          <h2>${exam ? "Exam complete" : "Dive complete"}</h2>
          <p class="gd-muted">${isBest && prevBest != null ? "New best score! " : ""}${pct >= 80 ? "Excellent. You know " + (exam ? "this exam" : api.chapters.length > 1 ? "these chapters" : "this chapter") + " well." : pct >= 50 ? "Good progress. Review the ones below, then dive again." : "Keep going. Every run moves your weak questions to the front."}</p>
          <div class="gd-stats">
            ${exam ? `<div class="gd-stat"><b>${Math.round(100 * right / run.firstCount)}%</b><span>grade: ${right} of ${run.firstCount} right</span></div>` : ""}
            <div class="gd-stat"><b>${run.score}</b><span>score of ${run.maxScore}</span></div>
            <div class="gd-stat"><b>${run.tiers.recall}</b><span>deep recall</span></div>
            <div class="gd-stat"><b>${run.tiers.letters}</b><span>letter lab</span></div>
            <div class="gd-stat"><b>${run.tiers.choice}</b><span>picked it</span></div>
            <div class="gd-stat"><b>${run.tiers.miss}</b><span>missed</span></div>
            <div class="gd-stat"><b>${run.bestStreak}</b><span>best streak</span></div>
          </div>
          ${run.recovered ? `<p class="gd-small">You fixed <b>${run.recovered}</b> question${run.recovered > 1 ? "s" : ""} on review.</p>` : ""}
        </div>
        ${missed.length ? `<div class="gd-card"><h3>Missed (${missed.length})</h3><ul class="gd-missed">${missed.map(q => item(q, "")).join("")}</ul></div>` : ""}
        ${shaky.length ? `<div class="gd-card"><h3>Needed the choices (${shaky.length})</h3><ul class="gd-missed">${shaky.map(q => item(q, "shaky")).join("")}</ul></div>` : ""}
        ${!missed.length && !shaky.length ? `<div class="gd-card"><p style="margin:0">No misses this run. Great work!</p></div>` : ""}
        <div class="gd-row">
          <button type="button" class="gd-btn primary" data-again>Play again</button>
          <button type="button" class="gd-btn" data-home>Back to modes</button>
        </div>`;
      root.querySelector("[data-again]").addEventListener("click", renderStart);
      root.querySelector("[data-home]").addEventListener("click", () => api.home());
      root.querySelector("[data-again]").focus();
    }

    // ---------- keyboard ----------
    function onKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = e.target && e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (view === "letters") {
        if (tag === "BUTTON" && (e.key === "Enter" || e.key === " ") && !e.target.classList.contains("gd-key")) return;
        if (e.key === "Enter") { e.preventDefault(); letterKey("ENTER"); }
        else if (e.key === "Backspace") { e.preventDefault(); letterKey("BACK"); }
        else if (/^[a-zA-Z]$/.test(e.key)) { e.preventDefault(); letterKey(e.key.toUpperCase()); }
      } else if (view === "choice") {
        if (/^[1-9]$/.test(e.key)) { e.preventDefault(); pick(+e.key - 1); }
      } else if (view === "reveal") {
        if (e.key === "Enter" && tag !== "BUTTON") { e.preventDefault(); next(); }
      }
    }
    document.addEventListener("keydown", onKey);

    renderStart();

    return function cleanup() {
      document.removeEventListener("keydown", onKey);
      timers.forEach(clearTimeout);
      view = "gone";
    };
  }

  window.registerMode({
    id: ID,
    name: "Gene Dive",
    tagline: "Start here. Every concept-check question: recall it, crack the key word letter by letter, or pick it. Missed ones come back for review, and your weakest questions come first.",
    inspiredBy: "farflung.game + nytimes.com/games/wordle + krillion.io",
    order: 1,
    mount
  });
  const examNames = { 2: "Lab Dive", 4: "Exam Dive" };
  window.registerMode({
    id: "exam4",
    exam: 4,
    name: examNames[4],
    tagline: "Gene Dive on the practice exam. Recall it, crack the key word, or pick from the exam's choices, then see your grade.",
    order: 1,
    mount: (el, api, opts) => mount(el, api, opts, 4)
  });
  window.registerMode({
    id: "lab2",
    exam: 2,
    name: examNames[2],
    tagline: "Gene Dive on the lab exam: respiration, photosynthesis, cell division and genetics, with pictures to identify and a grade at the end.",
    order: 1,
    mount: (el, api, opts) => mount(el, api, opts, 2)
  });

  // Shared with the multiplayer Gene Dive (modes/vs.js): same grading as the solo game.
  window.GeneDive = { checkRecall, scoreGuess, norm };
})();
