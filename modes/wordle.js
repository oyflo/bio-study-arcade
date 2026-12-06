// Mode: "Codon Cracker" — guess the key answer word letter by letter.
// Mechanics borrowed from the classic six-try word grid (green / yellow / gray letter feedback
// and an on-screen keyboard). Words come only from data.js and have variable length.
(function () {
  window.registerMode({
    id: "wordle",
    name: "Codon Cracker",
    tagline: "Read the clue, then crack the hidden answer word in 6 tries. Green = right spot, yellow = in the word.",
    inspiredBy: "nytimes.com/games/wordle",
    order: 3,
    mount(el, api) {
      const TRIES = 6;
      const ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
      const timers = [];
      const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
      const sfx = name => { try { window.SFX && window.SFX.play(name); } catch (e) {} };
      const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

      // ---------- styles ----------
      const style = document.createElement("style");
      style.textContent = `
.mode-wordle .cc-wrap { max-width: 560px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
.mode-wordle .cc-top { display: flex; justify-content: space-between; align-items: center; font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 18px; text-transform: uppercase; letter-spacing: 1px; color: var(--muted); gap: 8px; flex-wrap: wrap; }
.mode-wordle .cc-top b { color: var(--accent); font-weight: normal; }
.mode-wordle .cc-clue, .mode-wordle .cc-intro, .mode-wordle .cc-end, .mode-wordle .cc-reveal { background: var(--panel); border: var(--line, 2px) solid var(--accent); border-radius: 0; box-shadow: var(--shadow, 4px 4px 0 #050a14); }
.mode-wordle .cc-clue { padding: 14px 16px; }
.mode-wordle .cc-clue .cc-label { font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 16px; text-transform: uppercase; letter-spacing: 2px; color: var(--accent-2); }
.mode-wordle .cc-clue .cc-cluetext { font-family: var(--font); font-size: 19px; font-weight: 700; margin: 4px 0 6px; line-height: 1.35; color: var(--text); }
.mode-wordle .cc-clue .cc-q { font-family: var(--font); font-size: 16px; color: var(--muted); line-height: 1.4; }
.mode-wordle .cc-grid { display: grid; gap: 6px; justify-content: center; padding: 0 4px 4px 0; }
.mode-wordle .cc-row { display: grid; grid-template-columns: repeat(var(--n), var(--t)); gap: 6px; }
.mode-wordle .cc-grid { --t: min(56px, calc((min(100vw, 560px) - 52px - (var(--n) - 1) * 6px) / var(--n)), max(30px, calc((100vh - 450px) / 6))); }
@supports (width: 1cqw) {
  .mode-wordle .cc-wrap { container-type: inline-size; }
  .mode-wordle .cc-grid { --t: min(56px, calc((100cqw - 10px - (var(--n) - 1) * 6px) / var(--n)), max(30px, calc((100vh - 450px) / 6))); }
}
.mode-wordle .cc-tile { width: var(--t); height: var(--t); box-sizing: border-box; border: var(--line, 2px) solid var(--panel-2); border-radius: 0; display: flex; align-items: center; justify-content: center; font-family: var(--pixel, "VT323", ui-monospace, monospace); font-weight: normal; font-size: calc(var(--t) * 0.72); line-height: 1; text-transform: uppercase; background: var(--bg); color: var(--text); user-select: none; box-shadow: 3px 3px 0 #050a14; image-rendering: pixelated; }
.mode-wordle .cc-tile.filled { border-color: var(--accent); animation: wordle-pop .12s steps(2, end); }
.mode-wordle .cc-tile.flip { animation: wordle-flip .44s linear both; }
.mode-wordle .cc-tile.hit { background: var(--good); border-color: var(--text); color: var(--bg); }
.mode-wordle .cc-tile.near { background: var(--accent-2); border-color: var(--text); color: var(--bg); }
.mode-wordle .cc-tile.miss { background: var(--panel-2); border-color: var(--panel-2); color: var(--muted); }
.mode-wordle .cc-row.shake { animation: wordle-shake .4s steps(1, end); }
.mode-wordle .cc-row.win .cc-tile { animation: wordle-hop .5s steps(1, end) both; }
.mode-wordle .cc-row.win .cc-tile:nth-child(2) { animation-delay: .06s; }
.mode-wordle .cc-row.win .cc-tile:nth-child(3) { animation-delay: .12s; }
.mode-wordle .cc-row.win .cc-tile:nth-child(4) { animation-delay: .18s; }
.mode-wordle .cc-row.win .cc-tile:nth-child(5) { animation-delay: .24s; }
.mode-wordle .cc-row.win .cc-tile:nth-child(n+6) { animation-delay: .3s; }
@keyframes wordle-pop { 0% { transform: scale(.88); } 100% { transform: scale(1); } }
@keyframes wordle-flip { 0% { transform: scaleY(1); } 12.5% { transform: scaleY(1); } 25% { transform: scaleY(.6); } 37.5% { transform: scaleY(.25); } 50% { transform: scaleY(.08); } 62.5% { transform: scaleY(.25); } 75% { transform: scaleY(.6); } 87.5% { transform: scaleY(1); } 100% { transform: scaleY(1); } }
@keyframes wordle-shake { 0%,100% { transform: translateX(0); } 20%,60% { transform: translateX(-6px); } 40%,80% { transform: translateX(6px); } }
@keyframes wordle-hop { 0%,100% { transform: translateY(0); } 25% { transform: translateY(-6px); } 50% { transform: translateY(-12px); } 75% { transform: translateY(-6px); } }
.mode-wordle .cc-tile.flip { animation-timing-function: steps(1, end); }
.mode-wordle .cc-toast { min-height: 24px; text-align: center; font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 22px; text-transform: uppercase; letter-spacing: 2px; color: var(--accent-2); text-shadow: 2px 2px 0 #050a14; }
.mode-wordle .cc-kb { display: flex; flex-direction: column; gap: 7px; user-select: none; touch-action: manipulation; padding: 0 3px 3px 0; }
.mode-wordle .cc-kbrow { display: flex; justify-content: center; gap: 5px; }
.mode-wordle .cc-key { flex: 1 1 0; max-width: 44px; min-width: 0; height: 52px; border: var(--line, 2px) solid var(--muted); border-radius: 0; background: var(--panel-2); color: var(--text); font-family: var(--pixel, "VT323", ui-monospace, monospace); font-weight: normal; font-size: 24px; line-height: 1; text-transform: uppercase; padding: 0; box-shadow: 3px 3px 0 #050a14; cursor: pointer; }
.mode-wordle .cc-key.wide { max-width: 72px; flex: 1.6 1 0; font-size: 18px; letter-spacing: 1px; }
.mode-wordle .cc-key:hover { border-color: var(--accent); }
.mode-wordle .cc-key:active { transform: translate(2px, 2px); box-shadow: none; }
.mode-wordle .cc-key.hit { background: var(--good); border-color: var(--good); color: var(--bg); }
.mode-wordle .cc-key.near { background: var(--accent-2); border-color: var(--accent-2); color: var(--bg); }
.mode-wordle .cc-key.miss { background: var(--bg); border-color: var(--panel-2); color: var(--muted); opacity: .7; }
.mode-wordle .cc-reveal { border-left-width: 8px; padding: 14px 16px; display: flex; flex-direction: column; gap: 8px; }
.mode-wordle .cc-reveal.lost { border-color: var(--bad); }
.mode-wordle .cc-reveal h3 { margin: 0; font-family: var(--pixel, "VT323", ui-monospace, monospace); font-weight: normal; font-size: 24px; text-transform: uppercase; letter-spacing: 1px; }
.mode-wordle .cc-reveal .cc-word { font-family: var(--pixel, "VT323", ui-monospace, monospace); color: var(--accent); letter-spacing: 3px; }
.mode-wordle .cc-reveal.lost .cc-word { color: var(--accent-3); }
.mode-wordle .cc-reveal p { margin: 0; line-height: 1.45; font-family: var(--font); font-size: 16px; }
.mode-wordle .cc-reveal .cc-qq { color: var(--muted); }
.mode-wordle .cc-btn { font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 22px; text-transform: uppercase; letter-spacing: 1px; border: var(--line, 2px) solid var(--accent); border-radius: 0; background: var(--accent); color: var(--bg); padding: 8px 16px; box-shadow: var(--shadow, 4px 4px 0 #050a14); cursor: pointer; }
.mode-wordle .cc-btn.alt { background: var(--panel-2); color: var(--text); }
.mode-wordle .cc-btn:active { transform: translate(2px, 2px); box-shadow: none; }
.mode-wordle .cc-btns { display: flex; gap: 10px; flex-wrap: wrap; }
.mode-wordle .cc-intro, .mode-wordle .cc-end { padding: 20px; display: flex; flex-direction: column; gap: 14px; }
.mode-wordle .cc-intro h2, .mode-wordle .cc-end h2 { margin: 0; font-family: var(--pixel, "VT323", ui-monospace, monospace); font-weight: normal; font-size: 40px; text-transform: uppercase; letter-spacing: 2px; line-height: 1; }
.mode-wordle .cc-intro p { margin: 0; color: var(--muted); line-height: 1.5; font-family: var(--font); font-size: 16px; }
.mode-wordle .cc-legend { display: flex; gap: 14px; flex-wrap: wrap; font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 18px; text-transform: uppercase; letter-spacing: 1px; color: var(--muted); align-items: center; }
.mode-wordle .cc-legend .cc-tile { --t: 32px; }
.mode-wordle .cc-legend span.item { display: flex; gap: 8px; align-items: center; }
.mode-wordle .cc-score { font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 22px; text-transform: uppercase; letter-spacing: 1px; color: var(--muted); }
.mode-wordle .cc-score b { color: var(--accent-2); font-weight: normal; }
.mode-wordle .cc-big { font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 56px; line-height: 1; color: var(--accent); text-shadow: -2px 0 var(--accent-3), 2px 0 var(--accent); }
.mode-wordle .cc-dist { display: flex; flex-direction: column; gap: 5px; font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 20px; }
.mode-wordle .cc-dist div { display: flex; align-items: center; gap: 8px; }
.mode-wordle .cc-dist .bar { background: var(--accent-3); color: var(--bg); padding: 0 6px; border: var(--line, 2px) solid var(--text); box-shadow: 2px 2px 0 #050a14; min-width: 22px; text-align: right; }
.mode-wordle .cc-end h3 { font-family: var(--pixel, "VT323", ui-monospace, monospace); font-weight: normal; font-size: 24px; text-transform: uppercase; letter-spacing: 1px; color: var(--accent-2); }
.mode-wordle .cc-missed { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.mode-wordle .cc-missed li { background: var(--panel-2); border: var(--line, 2px) solid var(--panel-2); border-left: 6px solid var(--bad); border-radius: 0; padding: 10px 12px; line-height: 1.4; font-family: var(--font); }
.mode-wordle .cc-missed .mq { font-weight: 700; }
.mode-wordle .cc-missed .ma { color: var(--muted); font-size: 16px; }
.mode-wordle .cc-missed .mw { font-family: var(--pixel, "VT323", ui-monospace, monospace); color: var(--accent-2); font-size: 20px; letter-spacing: 1px; text-transform: uppercase; }
.mode-wordle .cc-perfect { margin: 0; font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 24px; color: var(--good); text-transform: uppercase; letter-spacing: 1px; }
@media (max-width: 420px) {
  .mode-wordle .cc-key { height: 48px; font-size: 20px; }
  .mode-wordle .cc-key.wide { font-size: 15px; }
  .mode-wordle .cc-kbrow { gap: 4px; }
  .mode-wordle .cc-clue .cc-cluetext { font-size: 17px; }
  .mode-wordle .cc-intro h2, .mode-wordle .cc-end h2 { font-size: 32px; }
}
@media (prefers-reduced-motion: reduce) {
  .mode-wordle .cc-tile.filled, .mode-wordle .cc-tile.flip, .mode-wordle .cc-row.shake, .mode-wordle .cc-row.win .cc-tile { animation: none; }
}
`;
      el.appendChild(style);

      const root = document.createElement("div");
      root.className = "cc-wrap";
      el.appendChild(root);

      // ---------- state ----------
      let state = "intro"; // intro | play | busy | reveal | end
      let round = [], idx = 0, results = [];
      let target = "", guesses = [], current = "", keyState = {};

      // Standard two-pass scoring: exact matches first, then yellows from leftover letter counts.
      function score(guess, answer) {
        const res = new Array(answer.length).fill("miss");
        const left = {};
        for (let i = 0; i < answer.length; i++) {
          if (guess[i] === answer[i]) res[i] = "hit";
          else left[answer[i]] = (left[answer[i]] || 0) + 1;
        }
        for (let i = 0; i < answer.length; i++) {
          if (res[i] === "hit") continue;
          const ch = guess[i];
          if (left[ch] > 0) { res[i] = "near"; left[ch]--; }
        }
        return res;
      }
      const rank = { miss: 1, near: 2, hit: 3 };

      // ---------- intro ----------
      function intro() {
        state = "intro";
        root.innerHTML = `
          <div class="cc-intro">
            <h2 class="px-title">Codon Cracker</h2>
            <p>Each puzzle is one concept-check question. Read the clue and type the hidden answer word.
            The grid is as wide as the word (3 to 11 letters). You get ${TRIES} tries. Any letters are allowed.</p>
            <div class="cc-legend">
              <span class="item"><span class="cc-tile hit">A</span> right letter, right spot</span>
              <span class="item"><span class="cc-tile near">U</span> in the word, wrong spot</span>
              <span class="item"><span class="cc-tile miss">G</span> not in the word</span>
            </div>
            <div class="cc-btns">
              <button class="cc-btn px-btn primary" data-n="8">Quick round (8 words)</button>
              <button class="cc-btn alt px-btn" data-n="${api.data.questions.length}">Full set (all ${api.data.questions.length})</button>
            </div>
          </div>`;
        root.querySelectorAll("[data-n]").forEach(b => b.addEventListener("click", () => start(+b.dataset.n)));
      }

      let lastN = 8;
      function start(n) {
        lastN = n;
        round = api.shuffle(api.data.questions).slice(0, n);
        idx = 0; results = [];
        loadPuzzle();
      }

      // ---------- puzzle ----------
      function loadPuzzle() {
        const q = round[idx];
        target = String(q.word).toUpperCase().replace(/[^A-Z]/g, "");
        guesses = []; current = ""; keyState = {};
        state = "play";
        // Hide the full question while guessing if it would give the word away.
        const showQ = q.q.toUpperCase().indexOf(target) === -1;
        const n = target.length;
        let grid = "";
        for (let r = 0; r < TRIES; r++) {
          grid += `<div class="cc-row" data-r="${r}">`;
          for (let c = 0; c < n; c++) grid += `<div class="cc-tile"></div>`;
          grid += `</div>`;
        }
        const kb = ROWS.map((row, i) => {
          let keys = row.split("").map(k => `<button class="cc-key" data-k="${k}">${k}</button>`).join("");
          if (i === 2) keys = `<button class="cc-key wide" data-k="ENTER">ENTER</button>${keys}<button class="cc-key wide" data-k="BACK" aria-label="Backspace">⌫</button>`;
          return `<div class="cc-kbrow">${keys}</div>`;
        }).join("");
        const solved = results.filter(r => r.solved).length;
        root.innerHTML = `
          <div class="cc-top"><span>Word <b>${idx + 1}</b> of ${round.length}</span><span><b>${n}</b> letters</span><span>Cracked <b>${solved}</b></span></div>
          <div class="cc-clue">
            <div class="cc-label px-label">Clue</div>
            <div class="cc-cluetext">${esc(q.clue)}</div>
            <div class="cc-q">${showQ ? "Question: " + esc(q.q) : "The full question is shown after you finish this word."}</div>
          </div>
          <div class="cc-grid" style="--n:${n}">${grid}</div>
          <div class="cc-toast" aria-live="polite"></div>
          <div class="cc-slot"></div>
          <div class="cc-kb">${kb}</div>`;
        if (idx > 0) toTop();
        root.querySelectorAll(".cc-key").forEach(b => {
          b.addEventListener("mousedown", e => e.preventDefault()); // keep focus off keys
          b.addEventListener("click", () => press(b.dataset.k));
        });
      }

      const reduceMotion = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      // A new word / the end screen replaces the content; jump back up so the clue or title is not hidden.
      const toTop = () => { if (window.scrollY > 0) window.scrollTo(0, 0); };

      function rowEl(r) { return root.querySelector(`.cc-row[data-r="${r}"]`); }

      function drawCurrent() {
        const row = rowEl(guesses.length);
        if (!row) return;
        const tiles = row.children;
        for (let i = 0; i < tiles.length; i++) {
          const ch = current[i] || "";
          tiles[i].textContent = ch;
          tiles[i].classList.toggle("filled", !!ch);
        }
      }

      function toast(msg, ms) {
        const t = root.querySelector(".cc-toast");
        if (!t) return;
        t.textContent = msg;
        if (ms) later(() => { if (t.textContent === msg) t.textContent = ""; }, ms);
      }

      function press(k) {
        if (state === "reveal") { if (k === "ENTER") next(); return; }
        if (state !== "play") return;
        if (k === "ENTER") return submit();
        if (k === "BACK") { current = current.slice(0, -1); drawCurrent(); return; }
        if (/^[A-Z]$/.test(k) && current.length < target.length) { current += k; drawCurrent(); sfx("type"); }
      }

      function submit() {
        if (current.length !== target.length) {
          const row = rowEl(guesses.length);
          row.classList.remove("shake"); void row.offsetWidth; row.classList.add("shake");
          toast(`Need exactly ${target.length} letters`, 1600);
          return;
        }
        const guess = current;
        const res = score(guess, target);
        const r = guesses.length;
        guesses.push(guess); current = "";
        state = "busy";
        const tiles = rowEl(r).children;
        const step = 160;
        for (let i = 0; i < tiles.length; i++) {
          later(() => {
            tiles[i].classList.add("flip");
            later(() => { tiles[i].classList.remove("filled"); tiles[i].classList.add(res[i]); sfx("pop"); }, 220);
          }, i * step);
        }
        later(() => {
          // update keyboard colors (best state wins)
          for (let i = 0; i < guess.length; i++) {
            const ch = guess[i];
            if (!keyState[ch] || rank[res[i]] > rank[keyState[ch]]) keyState[ch] = res[i];
          }
          root.querySelectorAll(".cc-key").forEach(b => {
            const s = keyState[b.dataset.k];
            b.classList.remove("hit", "near", "miss");
            if (s) b.classList.add(s);
          });
          const won = guess === target;
          if (won) { rowEl(r).classList.add("win"); sfx(guesses.length <= 2 ? "great" : "correct"); finishWord(true); }
          else if (guesses.length >= TRIES) { sfx("wrong"); finishWord(false); }
          else { sfx("wrong"); state = "play"; toast(TRIES - guesses.length + " tries left", 1400); }
        }, tiles.length * step + 300);
      }

      function finishWord(solved) {
        const q = round[idx];
        api.record(q.id, solved);
        results.push({ q, solved, tries: solved ? guesses.length : null });
        state = "reveal";
        const praise = ["Genius!", "Brilliant!", "Great!", "Nice!", "Good!", "Phew!"];
        toast(solved ? praise[guesses.length - 1] : "Out of tries", 0);
        const slot = root.querySelector(".cc-slot");
        const last = idx >= round.length - 1;
        slot.innerHTML = `
          <div class="cc-reveal ${solved ? "" : "lost"}">
            <h3>${solved ? "Cracked in " + guesses.length + "/" + TRIES : "The word was"} <span class="cc-word">${esc(target)}</span></h3>
            <p class="cc-qq">${esc(q.q)}</p>
            <p>${esc(q.a)}</p>
            <div class="cc-btns"><button class="cc-btn px-btn primary" data-act="next">${last ? "See results" : "Next word"} (Enter)</button></div>
          </div>`;
        slot.querySelector("[data-act=next]").addEventListener("click", next);
        const kb = root.querySelector(".cc-kb");
        if (kb) kb.style.display = "none";
        slot.scrollIntoView && slot.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "nearest" });
      }

      function next() {
        if (state !== "reveal") return;
        idx++;
        if (idx >= round.length) end(); else loadPuzzle();
      }

      // ---------- end ----------
      function end() {
        state = "end";
        sfx("fanfare");
        const solved = results.filter(r => r.solved);
        const points = solved.reduce((s, r) => s + (TRIES + 1 - r.tries), 0);
        const missed = results.filter(r => !r.solved);
        const dist = [];
        for (let t = 1; t <= TRIES; t++) dist.push(solved.filter(r => r.tries === t).length);
        const maxD = Math.max(1, ...dist);
        root.innerHTML = `
          <div class="cc-end">
            <h2 class="px-title">Round complete</h2>
            <div class="cc-score"><span class="cc-big">${solved.length}/${results.length}</span> words cracked &middot; <b>${points}</b> points</div>
            <div class="cc-dist">
              ${dist.map((d, i) => `<div><span>${i + 1}</span><span class="bar" style="width:${Math.max(8, (d / maxD) * 80)}%">${d}</span></div>`).join("")}
            </div>
            ${missed.length ? `<h3 style="margin:0">Review these (${missed.length})</h3>
            <ul class="cc-missed">${missed.map(r => `<li><div class="mq">${esc(r.q.q)}</div><div class="ma">${esc(r.q.a)}</div><div class="mw">Word: ${esc(String(r.q.word).toUpperCase())}</div></li>`).join("")}</ul>`
            : `<p class="cc-perfect">No misses. Perfect round!</p>`}
            <div class="cc-btns">
              <button class="cc-btn px-btn primary" data-act="again">Play again</button>
              <button class="cc-btn alt px-btn" data-act="home">Back to modes</button>
            </div>
          </div>`;
        toTop();
        root.querySelector("[data-act=again]").addEventListener("click", () => start(lastN));
        root.querySelector("[data-act=home]").addEventListener("click", () => api.home());
      }

      // ---------- physical keyboard ----------
      function onKey(e) {
        if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
        if (state !== "play" && state !== "reveal") return;
        const k = e.key;
        if (k === "Enter") {
          // Let Enter activate a focused control outside this game (e.g. the shell's "Modes" button).
          const t = e.target;
          if (t && t.closest && t.closest("button, a, input, textarea, select") && !el.contains(t)) return;
          e.preventDefault(); press("ENTER");
        }
        else if (k === "Backspace") { e.preventDefault(); press("BACK"); }
        else if (/^[a-zA-Z]$/.test(k)) { press(k.toUpperCase()); }
      }
      document.addEventListener("keydown", onKey);

      intro();

      return function cleanup() {
        document.removeEventListener("keydown", onKey);
        timers.forEach(clearTimeout);
        timers.length = 0;
      };
    }
  });
})();
