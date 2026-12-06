// Summit Flight: a Wright-brothers-style biplane climbs over ever-taller sky mountains.
// Krillion-inspired (krillion.io) recall game: type answers from memory, forgiving autocorrect,
// step-by-step hints. Each answer earns 50-500 accuracy points (steps of 50) = feet of climb.
// Original pixel art drawn on a 320x180 canvas; sounds via window.SFX (see ART.md).
(function () {
  const ID = "krillion";
  const STEP_FT = 260;          // peak i (0-based) = (i + 1) * STEP_FT
  const LIVES = 3;
  const SPACING = 260;          // world px between mountains
  const W = 320, H = 180, GROUND = 166, PLANE_SX = 64;

  const CSS = `
.mode-${ID} .sf-wrap { max-width: 720px; margin: 0 auto; display: grid; gap: 14px; }
.mode-${ID} .sf-scene { position: relative; border: var(--line, 2px) solid var(--accent); box-shadow: var(--shadow); background: var(--sky-mid); line-height: 0; }
.mode-${ID} .sf-scene canvas { display: block; width: 100%; height: auto; aspect-ratio: 320 / 180; image-rendering: pixelated; image-rendering: crisp-edges; }
.mode-${ID} .sf-scene.sf-shake { animation: krillion-sf-shake .35s steps(4); }
@keyframes krillion-sf-shake { 0%,100% { transform: translate(0,0); } 25% { transform: translate(-4px,2px); } 50% { transform: translate(4px,-2px); } 75% { transform: translate(-2px,0); } }
.mode-${ID} .sf-hud { position: absolute; left: 0; top: 0; right: 13%; display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; padding: 6px 8px; pointer-events: none; line-height: 1; font-family: var(--pixel); text-transform: uppercase; letter-spacing: 1px; color: var(--text); text-shadow: 2px 2px 0 #050a14; }
.mode-${ID} .sf-alt { font-size: 24px; color: var(--accent-2); }
.mode-${ID} .sf-alt small { font-size: 15px; color: var(--text); }
.mode-${ID} .sf-mtn { font-size: 18px; text-align: right; }
.mode-${ID} .sf-lives { display: flex; gap: 4px; margin-top: 5px; align-items: center; font-size: 14px; }
.mode-${ID} .sf-patch { width: 12px; height: 12px; background: var(--accent-3); box-shadow: inset -3px -3px 0 rgba(0,0,0,.3), 2px 2px 0 #050a14; }
.mode-${ID} .sf-patch.gone { background: transparent; border: 2px dashed var(--muted); box-shadow: none; width: 12px; height: 12px; }
.mode-${ID} .sf-panel { padding: 18px; }
.mode-${ID} .px-title { margin: 0 0 6px; }
.mode-${ID} .sf-muted { color: var(--muted); font-size: 16px; line-height: 1.5; margin: 6px 0; }
.mode-${ID} .sf-rules { margin: 12px 0; padding-left: 20px; font-size: 16px; line-height: 1.55; }
.mode-${ID} .sf-scale { display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0; }
.mode-${ID} .sf-btns { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
.mode-${ID} .sf-btns .px-btn, .mode-${ID} form .px-btn { min-height: 44px; padding: 8px 16px; }
.mode-${ID} .sf-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
.mode-${ID} .sf-q { font-family: var(--font); font-size: 20px; font-weight: 600; line-height: 1.4; margin: 4px 0 12px; }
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
.mode-${ID} .sf-big { font-family: var(--pixel); font-size: 54px; line-height: 1; color: var(--accent-2); text-shadow: 3px 3px 0 #050a14; }
.mode-${ID} .sf-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 12px 0; }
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
  .mode-${ID} .sf-alt { font-size: 18px; }
  .mode-${ID} .sf-alt small, .mode-${ID} .sf-mtn { font-size: 14px; }
  .mode-${ID} .sf-patch, .mode-${ID} .sf-patch.gone { width: 9px; height: 9px; }
  .mode-${ID} form { flex-wrap: wrap; }
  .mode-${ID} form input[type=text], .mode-${ID} form .px-btn { flex: 1 1 100%; }
  .mode-${ID} .sf-btns .px-btn { flex: 1 1 auto; }
  .mode-${ID} .sf-stat b { font-size: 22px; }
  .mode-${ID} .sf-big { font-size: 42px; }
}
@media (prefers-reduced-motion: reduce) {
  .mode-${ID} .sf-scene.sf-shake, .mode-${ID} .sf-shakeq { animation: none; }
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

  // ---------- colors (read from ART.md tokens; canvas cannot use var()) ----------
  function readColors() {
    const cs = getComputedStyle(document.documentElement);
    const g = (n, f) => (cs.getPropertyValue(n) || "").trim() || f;
    return {
      skyTop: g("--sky-top", "#4f9fe0"), skyMid: g("--sky-mid", "#8cc8f0"), skyBot: g("--sky-bot", "#d8eefa"),
      cloud: g("--cloud", "#ffffff"), cloudShade: g("--cloud-shade", "#c9e3f5"),
      mountain: g("--mountain", "#3b5a7a"), mountainDark: g("--mountain-dark", "#24405e"), snow: g("--snow", "#f4f8ff"),
      grass: g("--grass", "#5fae6b"), bg: g("--bg", "#0b1526"), panel: g("--panel", "#0d1830"), panel2: g("--panel-2", "#16294a"),
      text: g("--text", "#e8f1ff"), muted: g("--muted", "#7d93b8"), accent: g("--accent", "#4de3ff"),
      sun: g("--accent-2", "#ffd76a"), pink: g("--accent-3", "#ff5d8f"), good: g("--good", "#6ee7a0"), bad: g("--bad", "#ff5d6c")
    };
  }
  function mix(a, b, t) {
    const p = h => { const m = /^#([0-9a-f]{6})$/i.exec(h); if (!m) return null; const v = parseInt(m[1], 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
    const A = p(a), B = p(b);
    if (!A || !B) return a;
    return "rgb(" + A.map((x, i) => Math.round(x + (B[i] - x) * t)).join(",") + ")";
  }

  window.registerMode({
    id: ID,
    name: "Summit Flight",
    tagline: "Fly a rickety biplane over ever-taller sky peaks. Recall answers from memory: accuracy (50-500) is your climb.",
    inspiredBy: "krillion.io",
    order: 4,
    mount(el, api) {
      const style = document.createElement("style");
      style.textContent = CSS;
      el.appendChild(style);
      const wrap = document.createElement("div");
      wrap.className = "sf-wrap";
      wrap.innerHTML = `<div class="sf-scene"><canvas width="${W}" height="${H}" aria-label="Biplane flying toward the next mountain peak" role="img"></canvas>
        <div class="sf-hud" aria-live="off"><div><div class="sf-alt"></div><div class="sf-lives"></div></div><div class="sf-mtn"></div></div></div>
        <div class="px-panel sf-panel"></div>`;
      el.appendChild(wrap);
      const sceneEl = wrap.querySelector(".sf-scene");
      const canvas = wrap.querySelector("canvas");
      const ctx = canvas.getContext("2d");
      const hudAlt = wrap.querySelector(".sf-alt");
      const hudLives = wrap.querySelector(".sf-lives");
      const hudMtn = wrap.querySelector(".sf-mtn");
      const panel = wrap.querySelector(".sf-panel");

      const all = api.data.questions;
      const rmq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
      const reduced = () => !!(rmq && rmq.matches);
      const sfx = name => { try { window.SFX && window.SFX.play(name); } catch (e) {} };
      const music = n => { try { window.MUSIC && window.MUSIC.setIntensity(n); } catch (e) {} };
      let C = readColors();
      let S = null;
      let raf = 0;
      let lastType = 0;
      const timers = [];
      const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };

      // ---------- scene state ----------
      const sc = {
        peaks: [], marks: [], target: 0, px: 0, alt: 0, view: 600, shake: 0, smoke: [], anim: null,
        clouds: [], lives: LIVES, prop: 0
      };
      for (let i = 0; i < 9; i++) {
        sc.clouds.push({ x: Math.random() * 720, y: 8 + Math.random() * 80, w: 18 + Math.floor(Math.random() * 22), f: i % 3 === 0 ? 0.15 : i % 3 === 1 ? 0.3 : 0.5 });
      }
      const mx = i => 250 + i * SPACING;
      const ppf = () => (GROUND - 30) / sc.view;
      const ftToY = ft => GROUND - ft * ppf();
      function halfW(i) { return Math.max(46, Math.min(92, sc.peaks[i] * ppf() * 0.75)); }
      function heightAt(i, x) { // ft of mountain i at world x
        const d = Math.abs(x - mx(i)), hw = halfW(i);
        return d >= hw ? 0 : sc.peaks[i] * (1 - d / hw);
      }
      function resetScene(peaks) {
        sc.peaks = peaks; sc.marks = []; sc.target = 0; sc.px = mx(0) - 190; sc.alt = 0; sc.smoke = []; sc.anim = null; sc.shake = 0;
        sc.lives = LIVES;
        sc.view = Math.max(peaks[0] || 300, 300) * 1.4 + 120;
      }

      // ---------- drawing ----------
      function rect(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); }
      function drawCloud(x, y, w) {
        x = Math.round(x); y = Math.round(y);
        const h1 = Math.floor(w * 0.45);
        rect(x, y + 6, w, 6, C.cloud);
        rect(x + 4, y + 2, Math.floor(w * 0.45), 5, C.cloud);
        rect(x + Math.floor(w * 0.4), y, h1, 7, C.cloud);
        rect(x + 2, y + 4, w - 4, 3, C.cloud);
        rect(x, y + 11, w, 1, C.cloudShade);
        rect(x + w - 6, y + 8, 6, 3, C.cloudShade);
      }
      function drawPlane(x, y, t, blink) {
        if (blink) return;
        x = Math.round(x); y = Math.round(y);
        const wing = C.sun, wingS = mix(C.sun, "#000000", 0.28), body = C.pink, bodyS = mix(C.pink, "#000000", 0.3), dark = C.bg;
        const f = Math.floor(t / 70) % 2;
        // tail fin + tailplane
        rect(x - 17, y - 6, 3, 5, body); rect(x - 17, y - 6, 1, 5, bodyS);
        rect(x - 19, y - 1, 6, 1, wingS);
        // fuselage
        rect(x - 15, y - 2, 25, 3, body); rect(x - 15, y + 1, 25, 1, bodyS);
        // lower wing
        rect(x - 8, y + 2, 20, 2, wing); rect(x - 8, y + 4, 20, 1, wingS);
        // struts
        rect(x - 6, y - 6, 1, 8, dark); rect(x + 8, y - 6, 1, 8, dark);
        // upper wing
        rect(x - 10, y - 9, 23, 2, wing); rect(x - 10, y - 7, 23, 1, wingS);
        // pilot: leather cap, face, goggles, scarf
        rect(x - 1, y - 5, 3, 3, "#f0c39a");
        rect(x - 1, y - 6, 3, 2, C.mountainDark);
        rect(x + 1, y - 4, 1, 1, C.accent);
        rect(x - 4, y - 3, 3, 1, C.snow);
        if (f) { rect(x - 7, y - 4, 3, 1, C.snow); rect(x - 9, y - 5, 2, 1, C.snow); }
        else { rect(x - 7, y - 3, 3, 1, C.snow); rect(x - 9, y - 2, 2, 1, C.snow); }
        // engine + propeller
        rect(x + 10, y - 2, 2, 4, dark);
        if (f) rect(x + 12, y - 7, 1, 13, C.snow); else { rect(x + 12, y - 2, 1, 4, C.snow); rect(x + 12, y - 6, 1, 1, C.cloudShade); rect(x + 12, y + 4, 1, 1, C.cloudShade); }
        // landing gear
        rect(x - 1, y + 5, 1, 2, dark); rect(x - 2, y + 7, 3, 2, dark);
      }
      function drawMountain(i, camX) {
        const sx0 = mx(i) - camX;
        const pk = sc.peaks[i] * ppf(), hw = halfW(i);
        if (sx0 + hw < 0 || sx0 - hw > W) return;
        const snowLine = pk * 0.7;
        for (let sx = Math.max(0, Math.floor(sx0 - hw)); sx < Math.min(W, Math.ceil(sx0 + hw)); sx++) {
          let h = pk * (1 - Math.abs(sx + 0.5 - sx0) / hw);
          h = Math.floor(h / 2) * 2;
          if (h <= 0) continue;
          const top = GROUND - h;
          const right = sx >= sx0;
          rect(sx, top, 1, h, right ? C.mountainDark : C.mountain);
          const jag = ((sx >> 1) % 3) * 2;
          const sd = h - snowLine + jag;
          if (sd > 0) rect(sx, top, 1, Math.min(h, sd), right ? C.cloudShade : C.snow);
        }
        // peak label + flag
        const apexY = Math.round(GROUND - pk);
        const mark = sc.marks[i];
        if (i === sc.target || mark) {
          const col = mark === "ok" ? C.good : mark === "hit" ? C.bad : C.pink;
          rect(sx0, apexY - 9, 1, 9, C.bg);
          rect(sx0 + 1, apexY - 9, 5, 3, col);
        }
        if (i === sc.target && !mark) {
          const txt = fmt(sc.peaks[i]) + " FT";
          ctx.font = "10px VT323, monospace";
          ctx.textBaseline = "bottom";
          const tw = ctx.measureText(txt).width;
          const tx = Math.round(Math.min(W - 20 - tw, Math.max(2, sx0 - tw / 2)));
          const ty = Math.max(12, apexY - 11);
          ctx.fillStyle = C.bg; ctx.fillText(txt, tx + 1, ty + 1);
          ctx.fillStyle = C.text; ctx.fillText(txt, tx, ty);
        }
      }
      function drawGauge() {
        const x = 304, top = 10, bot = 158, h = bot - top;
        const nextPk = sc.peaks[sc.target] || sc.peaks[sc.peaks.length - 1] || 300;
        const gmax = Math.max(nextPk, sc.alt) * 1.2 || 300;
        rect(x - 2, top - 2, 14, h + 4, C.bg);
        rect(x, top, 10, h, C.panel2);
        const fh = Math.round(h * Math.min(1, sc.alt / gmax));
        rect(x + 2, bot - fh, 6, fh, C.accent);
        for (let k = 1; k < 6; k++) rect(x, top + Math.round(h * k / 6), 3, 1, C.muted);
        const py = Math.round(bot - h * Math.min(1, nextPk / gmax));
        rect(x - 3, py, 16, 2, C.bad);
        const ay = Math.round(bot - fh);
        rect(x - 5, ay - 1, 4, 3, C.sun);
      }
      function draw(now) {
        const camX = sc.px - PLANE_SX;
        ctx.save();
        if (sc.shake > 0 && !reduced()) ctx.translate(Math.round((Math.random() - 0.5) * 4 * sc.shake), Math.round((Math.random() - 0.5) * 3 * sc.shake));
        // sky bands (pixel-stepped gradient)
        const bands = [C.skyTop, mix(C.skyTop, C.skyMid, 0.4), mix(C.skyTop, C.skyMid, 0.75), C.skyMid, mix(C.skyMid, C.skyBot, 0.5), C.skyBot];
        const bh = Math.ceil(GROUND / bands.length);
        bands.forEach((c, k) => rect(-4, k * bh, W + 8, bh + 1, c));
        // sun
        const sunX = 262, sunY = 48; // below the HUD text so the peak readout stays legible
        for (let dy = -9; dy <= 9; dy++) {
          const half = Math.floor(Math.sqrt(81 - dy * dy));
          rect(sunX - half, sunY + dy, half * 2, 1, dy > 4 ? mix(C.sun, "#ff9b3d", 0.35) : C.sun);
        }
        // clouds (parallax)
        const drift = reduced() ? 0 : now * 0.004;
        sc.clouds.forEach(c => {
          const sx = (((c.x - camX * c.f - drift * c.f * 2) % 760) + 760) % 760 - 60;
          drawCloud(sx, c.y, c.w);
        });
        // far hills (parallax)
        const far = mix(C.mountain, C.skyBot, 0.55);
        for (let sx = 0; sx < W; sx += 2) {
          const wx = sx + camX * 0.3;
          const h = Math.floor((18 + 9 * Math.sin(wx / 23) + 6 * Math.sin(wx / 9.7)) / 2) * 2;
          rect(sx, GROUND - h, 2, h, far);
        }
        // mountains
        for (let i = 0; i < sc.peaks.length; i++) drawMountain(i, camX);
        // ground
        rect(-4, GROUND, W + 8, H - GROUND + 4, C.grass);
        const gd = mix(C.grass, "#000000", 0.25);
        for (let sx = -(((camX % 12) + 12) % 12); sx < W; sx += 12) { rect(sx, GROUND, 2, 2, gd); rect(sx + 6, GROUND + 6, 3, 2, gd); }
        rect(-4, GROUND, W + 8, 1, mix(C.grass, "#ffffff", 0.3));
        // smoke
        sc.smoke.forEach(s => { const a = Math.max(0, s.life); rect(s.x - camX, s.y, s.s, s.s, a > 0.5 ? C.cloudShade : C.muted); });
        // plane
        const bob = (sc.alt > 0 && !sc.anim && !reduced()) ? Math.round(Math.sin(now / 380) * 1.2) : 0;
        const blink = sc.anim && sc.anim.phase === "hop" && Math.floor(now / 90) % 2 === 0;
        drawPlane(PLANE_SX, ftToY(sc.alt) - 9 + bob, now, blink);
        ctx.restore();
        drawGauge();
      }

      // ---------- animation ----------
      function update(now) {
        const dt = sc.lastT ? Math.min(50, now - sc.lastT) : 16;
        sc.lastT = now;
        // view scale eases toward what we need to see
        const nextPk = sc.peaks[Math.min(sc.target, sc.peaks.length - 1)] || 0;
        const want = Math.max(nextPk, sc.alt, 200) * 1.3 + 120;
        sc.view += (want - sc.view) * (reduced() ? 1 : Math.min(1, dt * 0.004));
        if (sc.shake > 0) sc.shake = Math.max(0, sc.shake - dt / 400);
        sc.smoke.forEach(s => { s.y -= dt * 0.02; s.x -= dt * 0.01; s.life -= dt / 900; });
        sc.smoke = sc.smoke.filter(s => s.life > 0);
        const a = sc.anim;
        if (!a) return;
        const t = now - a.t0;
        const R = reduced();
        if (a.phase === "fly") {
          const dur = R ? 450 : 2300;
          const p = Math.min(1, t / dur);
          sc.px = a.fromX + (a.toX - a.fromX) * p;
          const cp = Math.min(1, p / 0.35);
          sc.alt = a.fromAlt + (a.toAlt - a.fromAlt) * (1 - Math.pow(1 - cp, 3));
          if (a.crash) {
            const nose = sc.px + 12;
            if (sc.alt + 4 / ppf() < heightAt(a.i, nose) || nose >= mx(a.i) - 4) return doCrash(now);
          } else if (!a.whooshed && sc.px + 12 >= mx(a.i)) {
            a.whooshed = true; sfx("whoosh"); sc.marks[a.i] = "ok";
          }
          if (p >= 1) endAnim();
        } else if (a.phase === "stun") {
          if (t >= (R ? 80 : 420)) { a.phase = "hop"; a.t0 = now; }
          if (!R && Math.random() < 0.4) puff();
        } else if (a.phase === "hop") {
          const dur = R ? 250 : 850;
          const u = Math.min(1, t / dur);
          sc.px = a.cx + (a.x2 - a.cx) * u;
          sc.alt = a.calt + (a.peak + 80 - a.calt) * Math.sin(Math.PI * u);
          if (!R && Math.random() < 0.3) puff();
          if (u >= 1) { a.phase = "glide"; a.t0 = now; a.gx = sc.px; a.galt = sc.alt; }
        } else if (a.phase === "glide") {
          const dur = R ? 150 : 600;
          const u = Math.min(1, t / dur);
          sc.px = a.gx + (a.endX - a.gx) * u;
          sc.alt = a.galt + (a.toAlt - a.galt) * u;
          if (u >= 1) endAnim();
        }
      }
      function puff() { sc.smoke.push({ x: sc.px - 14, y: ftToY(sc.alt) - 10 + Math.random() * 4, s: 2 + Math.floor(Math.random() * 3), life: 1 }); }
      function doCrash(now) {
        const a = sc.anim;
        a.phase = "stun"; a.t0 = now;
        a.cx = sc.px; a.calt = sc.alt; a.peak = sc.peaks[a.i];
        a.x2 = mx(a.i) + halfW(a.i) * (1 - Math.min(1, a.calt / a.peak)) + 14;
        a.endX = Math.max(a.toX, a.x2 + 10);
        sc.marks[a.i] = "hit";
        sc.shake = 1;
        sc.lives = Math.max(0, sc.lives - 1);
        renderHud();
        for (let k = 0; k < 6; k++) puff();
        sfx("crash");
        if (!reduced()) { sceneEl.classList.remove("sf-shake"); void sceneEl.offsetWidth; sceneEl.classList.add("sf-shake"); }
      }
      function startFly(i, toAlt, crash, onDone) {
        sc.anim = { phase: "fly", t0: performance.now(), i, fromX: sc.px, toX: mx(i) + 70, endX: mx(i) + 70, fromAlt: sc.alt, toAlt, crash, onDone };
        if (toAlt > sc.alt) sfx("climb");
      }
      function endAnim() {
        const a = sc.anim;
        if (!a) return;
        sc.anim = null;
        sc.px = a.endX; sc.alt = a.toAlt;
        if (a.crash) { if (sc.marks[a.i] !== "hit") { sc.marks[a.i] = "hit"; sc.lives = Math.max(0, sc.lives - 1); } }
        else sc.marks[a.i] = "ok";
        sc.target = a.i + 1;
        renderHud();
        if (a.onDone) a.onDone();
      }
      function loop(now) {
        update(now);
        const ra = Math.round(sc.alt);
        if (ra !== sc.hudAlt) { sc.hudAlt = ra; hudAlt.innerHTML = `${fmt(ra)} <small>FT</small>`; }
        draw(now);
        raf = requestAnimationFrame(loop);
      }

      // ---------- HUD ----------
      function renderHud() {
        sc.hudAlt = Math.round(sc.alt);
        hudAlt.innerHTML = `${fmt(sc.hudAlt)} <small>FT</small>`;
        if (S && S.phase !== "intro") {
          hudLives.innerHTML = `<span>Patches</span>` + Array.from({ length: LIVES }, (_, k) => `<i class="sf-patch${k < sc.lives ? "" : " gone"}"></i>`).join("");
          const tgt = Math.min(sc.target, sc.peaks.length - 1);
          hudMtn.innerHTML = S.phase === "end" ? (S.crashedOut ? "Grounded" : "Landed") : `Peak ${tgt + 1}/${sc.peaks.length}<br>${fmt(sc.peaks[tgt])} ft`;
        } else { hudLives.innerHTML = ""; hudMtn.textContent = "Ready"; }
      }

      function pickQueue(n) {
        const st = api.stats() || {};
        const score = q => { const r = st[q.id] || { right: 0, wrong: 0 }; return r.right - r.wrong * 1.5; };
        return api.shuffle(all).sort((a, b) => score(a) - score(b)).slice(0, n);
      }

      // ---------- intro ----------
      function intro() {
        S = { phase: "intro" };
        music(1);
        resetScene([STEP_FT, STEP_FT * 2, STEP_FT * 3, STEP_FT * 4]);
        renderHud();
        const n10 = Math.min(10, all.length);
        panel.innerHTML = `
          <h2 class="px-title">Summit Flight</h2>
          <p class="sf-muted">Each question is a mountain, and every peak is taller than the last. Answer from memory: your accuracy score is how many feet your biplane climbs.</p>
          <ul class="sf-rules">
            <li>Type your answer and press Enter. Small typos get autocorrected (−50 each).</li>
            <li>Stuck? Esc takes the next hint: clue (−100), first letter (−100), then 4 choices (keys 1-4, worth 150 at most).</li>
            <li>Each wrong attempt costs 50. Three misses and you are on the choices.</li>
            <li>Too low at a peak and you clip it, losing an engine patch. Lose all ${LIVES} and the flight is over.</li>
          </ul>
          <div class="sf-scale">
            <span class="px-chip">500 Perfect</span><span class="px-chip">400+ Sharp</span><span class="px-chip">300+ Solid</span>
            <span class="px-chip">200+ Steady</span><span class="px-chip">100+ Shaky</span><span class="px-chip">50 Scraped by</span>
          </div>
          <p class="px-label">Peaks rise ${STEP_FT} ft each. Your weakest questions come first.</p>
          <div class="sf-btns">
            <button class="px-btn primary" data-n="${n10}">Take off: ${n10} peaks</button>
            ${all.length > n10 ? `<button class="px-btn" data-n="${all.length}">Full range: all ${all.length}</button>` : ""}
          </div>`;
        panel.querySelectorAll("[data-n]").forEach(b => b.addEventListener("click", () => start(+b.dataset.n)));
        panel.querySelector("[data-n]").focus();
      }

      function start(n) {
        const queue = pickQueue(n);
        S = { phase: "q", queue, idx: 0, n, results: [], level: 0, pen: null, opts: null, msg: "", streak: 0, best: 0 };
        resetScene(queue.map((_, i) => (i + 1) * STEP_FT));
        S.pen = { clue: false, letters: false, mc: false, wrong: 0, typos: 0 };
        sfx("start");
        renderHud();
        renderQ();
      }

      // ---------- question ----------
      function renderQ() {
        const q = S.queue[S.idx];
        music(1 + Math.min(2, Math.floor((3 * S.idx) / Math.max(1, S.queue.length)))); // thirds of the flight: 1..3
        const prev = accuracy(S.pen).score;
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
          <div class="sf-top"><span class="px-label">Peak ${S.idx + 1} / ${S.queue.length} · ${fmt(sc.peaks[S.idx])} ft</span><span class="px-chip">Worth up to ${prev}</span></div>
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
        const i = S.idx;
        const newAlt = sc.alt + pts;
        const crash = newAlt < sc.peaks[i];
        if (correct) { S.streak++; S.best = Math.max(S.best, S.streak); } else S.streak = 0;
        S.results.push({ q, correct, pts, crash });
        if (correct) sfx(pts >= 450 ? "great" : "correct"); else sfx("wrong");
        const livesAfter = sc.lives - (crash ? 1 : 0);
        const over = livesAfter <= 0 || i + 1 >= S.queue.length;
        const color = !correct ? "var(--bad)" : pts >= 400 ? "var(--good)" : pts >= 200 ? "var(--accent-2)" : "var(--accent-3)";
        panel.innerHTML = `
          <div class="sf-top"><span class="px-label">Peak ${i + 1} / ${S.queue.length} · ${fmt(sc.peaks[i])} ft</span></div>
          <div class="sf-q">${esc(q.q)}</div>
          <div class="sf-fb ${correct ? "good" : "bad"}">
            <div class="sf-acc" style="color:${color}">${correct ? `Accuracy ${pts} · ${label(pts)}` : info.gaveUp ? "Gave up · 0" : "Missed · 0"}</div>
            ${correct ? `<p class="sf-muted" style="margin-top:4px">${acc.parts.length ? acc.parts.join(", ") : "No deductions. Clean recall!"}</p>` : ""}
            ${correct && info.typos ? `<p class="sf-muted">Autocorrect accepted "${esc(info.typed.trim())}".</p>` : ""}
            ${!correct && info.picked ? `<p class="sf-muted">You picked: ${esc(info.picked)}</p>` : ""}
            <p><b>Answer:</b> ${esc(q.a)}</p>
          </div>
          <div class="sf-out" id="sfOut" role="status">Flying…</div>
          <div class="sf-btns"><button class="px-btn primary" id="sfNext">${over ? "See results" : "Next peak"} (Enter)</button></div>`;
        panel.querySelector("#sfNext").addEventListener("click", next);
        panel.querySelector("#sfNext").focus();
        startFly(i, newAlt, crash, () => {
          const out = panel.querySelector("#sfOut");
          if (!out || !S || S.phase !== "fb") return;
          if (crash) {
            out.style.color = "var(--bad)";
            out.textContent = sc.lives > 0 ? `Clipped the ${fmt(sc.peaks[i])} ft peak! −1 patch (${sc.lives} left)` : `Clipped the ${fmt(sc.peaks[i])} ft peak! Out of patches.`;
          } else {
            out.style.color = "var(--good)";
            out.textContent = `Cleared ${fmt(sc.peaks[i])} ft with ${fmt(newAlt - sc.peaks[i])} ft to spare`;
          }
        });
      }

      function next() {
        if (!S || S.phase !== "fb") return;
        if (sc.anim) endAnim();
        if (sc.lives <= 0 || S.idx + 1 >= S.queue.length) return end();
        S.idx++;
        S.level = 0;
        S.opts = null;
        S.pen = { clue: false, letters: false, mc: false, wrong: 0, typos: 0 };
        S.phase = "q";
        renderHud();
        renderQ();
      }

      // ---------- end ----------
      function end() {
        S.phase = "end";
        music(1);
        sc.target = sc.peaks.length; // no next peak label
        S.crashedOut = sc.lives <= 0 && S.results.length < S.queue.length;
        renderHud();
        sfx("fanfare");
        const res = S.results;
        const cleared = res.filter(r => !r.crash).length;
        const missed = res.filter(r => !r.correct);
        const crashedOut = S.crashedOut;
        const avg = res.length ? Math.round(res.reduce((s, r) => s + r.pts, 0) / res.length) : 0;
        const rank = avg >= 450 ? "Ace Aviator" : avg >= 350 ? "Sky Captain" : avg >= 250 ? "Barnstormer" : avg >= 150 ? "Glider Pilot" : "Ground Crew";
        panel.innerHTML = `
          <h2 class="px-title">${crashedOut ? "Grounded" : "Landed"}: ${rank}</h2>
          <div class="sf-big">${fmt(sc.alt)} ft</div>
          <p class="sf-muted">${crashedOut ? `Out of patches after ${res.length} of ${S.queue.length} peaks.` : `All ${S.queue.length} peaks flown.`} Average accuracy ${avg}.</p>
          <div class="sf-stats">
            <div class="sf-stat"><b>${cleared}/${res.length}</b><span class="px-label">peaks cleared</span></div>
            <div class="sf-stat"><b>${res.filter(r => r.correct).length}</b><span class="px-label">correct</span></div>
            <div class="sf-stat"><b>${S.best}</b><span class="px-label">best streak</span></div>
          </div>
          <h3>Accuracy by peak</h3>
          <ul class="sf-list">${res.map((r, k) => `<li style="border-left-color:${r.crash ? "var(--bad)" : "var(--good)"}"><span class="sf-pts" style="color:${r.pts >= 400 ? "var(--good)" : r.pts > 0 ? "var(--accent-2)" : "var(--bad)"}">${r.pts}</span><span>${k + 1}. ${esc(r.q.q)} <span class="px-label">${label(r.pts)}${r.crash ? " · clipped" : ""}</span></span></li>`).join("")}</ul>
          ${missed.length ? `<h3>Review what you missed</h3>
            <ul class="sf-list missed">${missed.map(r => `<li>${esc(r.q.q)}<span>${esc(r.q.a)}</span></li>`).join("")}</ul>`
            : `<p style="color:var(--good)">No misses. Clean flight!</p>`}
          <div class="sf-btns">
            <button class="px-btn primary" id="sfAgain">Play again</button>
            <button class="px-btn" id="sfSetup">Change flight</button>
            <button class="px-btn" id="sfHome">Back to modes</button>
          </div>`;
        const n = S.n;
        panel.querySelector("#sfAgain").addEventListener("click", () => start(n));
        panel.querySelector("#sfSetup").addEventListener("click", () => intro());
        panel.querySelector("#sfHome").addEventListener("click", () => api.home());
        panel.querySelector("#sfAgain").focus();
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
      const onScheme = () => { C = readColors(); };
      if (rmq && rmq.addEventListener) rmq.addEventListener("change", onScheme);
      later(() => { C = readColors(); }, 300); // pick up style.css tokens if it loaded late

      intro();
      raf = requestAnimationFrame(loop);

      return function cleanup() {
        cancelAnimationFrame(raf);
        raf = 0;
        timers.forEach(clearTimeout);
        document.removeEventListener("keydown", onKey);
        if (rmq && rmq.removeEventListener) rmq.removeEventListener("change", onScheme);
        sc.anim = null;
        S = null;
      };
    }
  });
})();
