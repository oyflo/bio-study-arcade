// Head-to-Head + Gene Dive Multiplayer: race other people's computers. If server.py is serving this page, rooms
// live there and everyone on the same Wi-Fi joins (LAN). If not, rooms are online: the host's browser runs the
// room (engine.js) and guests connect to it directly (net.js). Everything below talks to either one through `net`.
// Online, the other side is a stranger's browser: every state goes through safeState() before it is used.
// One shared client registers two mode cards (see PROTOCOL.md): "vs" starts on the quick quiz,
// "vsdive" starts on Summit Race (single-player Gene Dive per question, every solve climbs a plane
// toward the peak, opponents' screens are shown live without their text). The host can switch the
// game type and chapter (or a practice exam, data/examN.js) in the lobby and again on the results screen. The older synchronized "dive"
// game is still understood if a server runs one, but is no longer offered.
(function () {
  const MIX = window.CHAPTER_MIX;   // chapters.js: several chapters at once
  const NAME_KEY = "ch17-vs-name";
  // Pairs of questions whose answers are too alike (or partly right for each other) to be used
  // as each other's wrong choices. Listed once; applied both ways.
  //  2/11 pre-mRNA IS what transcription makes; 2/17 rRNA is made by transcription;
  //  3/17, 3/14 "protein" appears in both; 12/13 cap + tail is part of processing; 14/17 RNA + protein.
  const ALIKE_PAIRS = [[2, 11], [2, 17], [3, 17], [3, 14], [12, 13], [14, 17]];
  void ALIKE_PAIRS; // now stored per chapter as `notWith` in data/chNN.js
  function tooAlike(a, b) { return (a.notWith || []).includes(b.id) || (b.notWith || []).includes(a.id); }
  const NEAR_PEAK = 0.75;     // share of the peak at which the race gets tense (music, red edges)
  const REVEAL_MS = 5000;     // matches REVEAL_SECS in server.py
  const POLL_TIMEOUT_MS = 4000;
  const POST_TIMEOUT_MS = 6000;
  const MAX_QUESTIONS = 40;   // server.py valid_questions limit
  const MAX_GUESSES = 5;      // letter lab, same as solo Gene Dive
  const GAMES = ["quiz", "race"];                 // offered in the UI
  const KNOWN_GAMES = ["quiz", "dive", "race"];   // understood when a server reports them
  const GAME_NAME = { quiz: "Quick quiz", dive: "Gene Dive", race: "Summit Race" };
  const SECS = { quiz: [10, 15, 20, 30], dive: [30, 45, 60, 90] };
  const SECS_DEFAULT = { quiz: 15, dive: 60 };
  const EXAM_SECS = 30;                           // exam questions take longer to read
  const STEP_NAME = { 1: "Recall", 2: "Letters", 3: "Pick", 0: "Gave up" };
  // Summit Race (PROTOCOL.md v2 + v3). Same rules and wording as solo Gene Dive (modes/custom.js).
  const SPACE_PEAK = 10000;      // the long Space race: a miss only falls to the start of the world you are in
  const PEAKS = [1000, 1500, 2500, SPACE_PEAK];
  const PEAK_DEFAULT = 1500;
  const STAGES = [[0, "Earth", "on Earth"], [2500, "Space", "in space"], [4000, "Moon", "on the Moon"], [6000, "Mars", "on Mars"], [8000, "Titan", "on Titan"]];   // STAGE_STARTS in server.py and engine.js
  const CLIMB = { recall: 300, letters: 200, choice: 100 };
  const RACE_TIER = {
    recall: { name: "Deep recall", cls: "deep" },
    letters: { name: "Letter lab", cls: "mid" },
    choice: { name: "Picked it", cls: "shallow" },
    miss: { name: "Missed", cls: "miss" }
  };
  /** The stage of the race at this altitude: { at: where a complete miss lands, name, where }. Short races have only one. */
  function stageOf(peak, alt) {
    const st = (peak === SPACE_PEAK ? STAGES : STAGES.slice(0, 1)).filter(x => x[0] <= alt).pop() || STAGES[0];
    return { at: st[0], name: st[1], where: st[2] };
  }
  /** The scenery world at this altitude. earth: three Earth ranges, one for each third of the way up (in the Space race, up to 2,500 ft). */
  const SPACE_WORLDS = [[8000, "titan"], [6000, "mars"], [4000, "moon"], [3250, "orbit"], [2500, "edge"]];
  function worldAt(peak, alt, earth) {
    const far = peak === SPACE_PEAK && SPACE_WORLDS.find(w => alt >= w[0]);
    return far ? far[1] : earth[Math.min(2, Math.floor(alt / (peak === SPACE_PEAK ? STAGES[1][0] : peak) * 3))];
  }
  function fmtFt(n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function peakName(p) { return fmtFt(p) + " ft" + (p === SPACE_PEAK ? " (space)" : ""); }
  const TYPING_PING_MS = 1000;   // at most one "typing" progress post per second (never text or length)

  // On GitHub Pages (user.github.io/repo/), link to the repo's download; elsewhere just name the folder.
  function repoLink() {
    const u = /^([a-z0-9-]+)\.github\.io$/i.exec(location.hostname);
    const r = /^\/([A-Za-z0-9._-]+)\//.exec(location.pathname);
    return u && r
      ? `<a href="https://github.com/${u[1]}/${r[1]}/archive/refs/heads/main.zip" style="color:var(--accent)">download the game</a>, unzip it,`
      : "get the game's folder (the one with server.py in it),";
  }
  // Same instructions on the "no server" help, collapsed under the online entry screen.
  function lanHelp(title) {
    return `<p><strong>On the host computer</strong>, ${repoLink()} then open a terminal in that folder and run:</p>
            <pre>python3 server.py</pre>
            <p class="vs-muted">It prints an address like <span class="vs-url">http://192.168.1.20:8000/</span>. Everyone on the same Wi-Fi opens that address in a browser, picks ${esc(title)}, and joins with the room code. If the Mac asks whether Python may accept incoming connections, choose Allow.</p>`;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function sfx(name) { try { window.SFX && window.SFX.play(name); } catch (e) {} }
  let lastType = 0;
  function typeSfx() { const t = Date.now(); if (t - lastType > 50) { lastType = t; sfx("type"); } }

  // Tiny pixel biplane (16x10 grid), body in the player's color, prop/struts/wheels in text color.
  const PLANE_COLORS = ["var(--accent-2)", "var(--accent-3)", "var(--accent)", "var(--good)", "var(--bad)", "var(--snow, var(--text))", "var(--grass, var(--good))", "var(--sky-mid, var(--accent))"];
  function planeIdx(name) {
    let h = 0; const n = String(name || "");
    for (let i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) >>> 0;
    return h % PLANE_COLORS.length;
  }
  function planeColor(name) { return PLANE_COLORS[planeIdx(name)]; }
  // The scenery needs a plain colour instead of var(): read the token, so a rival's plane matches their little SVG plane.
  function planeHex(name) {
    const v = getComputedStyle(document.documentElement).getPropertyValue(/--[\w-]+/.exec(planeColor(name))[0]).trim();
    return /^#[0-9a-f]{6}$/i.test(v) ? v : "#7d93b8";
  }
  function plane(name) {
    const c = planeColor(name);
    return `<svg class="vs-plane" viewBox="0 0 16 10" aria-hidden="true" focusable="false"><g fill="${c}">` +
      `<rect x="3" y="1" width="10" height="1"/><rect x="0" y="2" width="2" height="2"/><rect x="1" y="4" width="12" height="2"/><rect x="3" y="6" width="10" height="1"/></g>` +
      `<g fill="var(--text)"><rect x="5" y="2" width="1" height="2"/><rect x="10" y="2" width="1" height="2"/><rect x="7" y="3" width="1" height="1"/><rect x="13" y="4" width="1" height="2"/>` +
      `<rect x="14" y="2" width="1" height="6" opacity=".7"/><rect x="6" y="7" width="1" height="1"/><rect x="10" y="7" width="1" height="1"/></g>` +
      `<g fill="var(--bg)"><rect x="6" y="8" width="1" height="1"/><rect x="10" y="8" width="1" height="1"/><rect x="2" y="5" width="11" height="1" opacity=".35"/></g></svg>`;
  }

  // Rules are written against ".mode-vs " and rewritten below so they apply under both mode cards
  // (".mode-vs" and ".mode-vsdive"), scoped to the shared inner wrapper .vs-wrap.
  const WRAP = ":is(.mode-vs, .mode-vsdive, .mode-vsexam4, .mode-vslab2) .vs-wrap";
  const CSS_SRC = `
  .mode-vs h2 { margin: 0 0 8px; font-family: var(--pixel, var(--mono)); font-weight: 400; font-size: 34px; letter-spacing: 2px; text-transform: uppercase; line-height: 1; }
  .mode-vs .vs-panel { background: var(--panel); border: var(--line, 2px) solid var(--accent); border-radius: 0; box-shadow: var(--shadow, 4px 4px 0 #050a14); padding: 20px; margin-bottom: 18px; }
  .mode-vs .vs-muted { color: var(--muted); font-size: 15px; line-height: 1.5; }
  .mode-vs .vs-lbl { font-family: var(--pixel, var(--mono)); font-size: 18px; letter-spacing: 2px; text-transform: uppercase; color: var(--muted); margin: 0 0 6px; }
  .mode-vs .vs-row { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin-top: 14px; }
  .mode-vs input[type=text] { font: inherit; font-size: 16px; background: var(--bg); color: var(--text); border: var(--line, 2px) solid var(--panel-2); border-radius: 0; padding: 10px 12px; min-width: 0; flex: 1 1 160px; }
  .mode-vs input[type=text]:focus { outline: none; border-color: var(--accent); }
  .mode-vs .vs-code-in { font-family: var(--pixel, var(--mono)) !important; font-size: 26px !important; padding: 4px 12px !important; text-transform: uppercase; letter-spacing: 6px; flex: 0 1 130px; text-align: center; }
  .mode-vs .vs-code-in.six { flex: 0 1 170px; }
  .mode-vs .vs-share { font-size: 15px !important; color: var(--accent) !important; flex: 1 1 220px !important; }
  .mode-vs .vs-note { border-left: 6px solid var(--accent-2); background: var(--bg); padding: 10px 12px; margin: 16px 0 0; font-size: 15px; line-height: 1.5; }
  .mode-vs .vs-note p { margin: 0; } .mode-vs .vs-note p + p { margin-top: 6px; }
  .mode-vs .vs-lan { margin-top: 16px; }
  .mode-vs .vs-lan summary { font-family: var(--pixel, var(--mono)); font-size: 19px; letter-spacing: 1px; color: var(--muted); cursor: pointer; }
  .mode-vs .vs-lan summary:focus-visible { outline: var(--line, 2px) solid var(--accent-2); outline-offset: 3px; }
  .mode-vs .vs-err a { color: var(--accent); word-break: break-all; }
  .mode-vs .vs-btn { font-family: var(--pixel, var(--mono)); font-size: 22px; letter-spacing: 2px; text-transform: uppercase; background: var(--accent); color: var(--bg); border: var(--line, 2px) solid var(--accent); border-radius: 0; box-shadow: var(--shadow, 4px 4px 0 #050a14); padding: 6px 18px; min-height: 44px; cursor: pointer; }
  .mode-vs .vs-btn.alt { background: var(--panel-2); color: var(--text); border-color: var(--accent); }
  .mode-vs .vs-btn.ghosty { background: transparent; color: var(--muted); border-color: var(--muted); box-shadow: none; font-size: 19px; }
  .mode-vs .vs-btn.ghosty:hover:not(:disabled) { color: var(--accent-3); border-color: var(--accent-3); }
  .mode-vs .vs-btn:active:not(:disabled) { transform: translate(2px, 2px); box-shadow: none; }
  .mode-vs .vs-btn:disabled { opacity: .5; cursor: default; }
  .mode-vs .vs-btn:focus-visible, .mode-vs .vs-choice:focus-visible, .mode-vs .vs-seg button:focus-visible, .mode-vs .vs-chs button:focus-visible, .mode-vs .vs-key:focus-visible { outline: var(--line, 2px) solid var(--accent-2); outline-offset: 3px; }
  .mode-vs .vs-err { color: var(--bad); font-size: 15px; min-height: 20px; margin-top: 8px; }
  .mode-vs .vs-codebox { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
  .mode-vs .vs-code { font-family: var(--pixel, var(--mono)); font-weight: 400; font-size: 84px; line-height: .9; letter-spacing: 14px; color: var(--accent-2); text-shadow: -3px 0 var(--accent-3), 3px 0 var(--accent), 4px 6px 0 var(--bg); padding: 6px 16px 10px 20px; background: var(--bg); border: var(--line, 2px) solid var(--accent-2); }
  .mode-vs .vs-url { font-family: var(--pixel, var(--mono)); font-size: 19px; color: var(--accent); word-break: break-all; }
  .mode-vs pre { background: var(--bg); border: var(--line, 2px) solid var(--panel-2); border-radius: 0; padding: 10px 12px; overflow-x: auto; font-family: var(--pixel, var(--mono)); font-size: 20px; }
  .mode-vs .vs-seg { display: inline-flex; flex-wrap: wrap; border: var(--line, 2px) solid var(--accent); box-shadow: var(--shadow, 4px 4px 0 #050a14); }
  .mode-vs .vs-seg button { font-family: var(--pixel, var(--mono)); font-size: 20px; background: var(--panel-2); color: var(--text); border: 0; border-right: var(--line, 2px) solid var(--panel); border-radius: 0; padding: 4px 14px; min-height: 40px; min-width: 44px; cursor: pointer; }
  .mode-vs .vs-seg button:last-child { border-right: 0; }
  .mode-vs .vs-seg button.on { background: var(--accent-3); color: var(--bg); }
  .mode-vs .vs-chs { display: flex; flex-wrap: wrap; gap: 6px; flex: 1 1 300px; }
  .mode-vs .vs-chs button { font-family: var(--pixel, var(--mono)); font-size: 20px; background: var(--panel-2); color: var(--text); border: var(--line, 2px) solid var(--accent); border-radius: 0; box-shadow: 2px 2px 0 #050a14; padding: 0 6px; min-height: 40px; min-width: 44px; cursor: pointer; }
  .mode-vs .vs-chs button.on { background: var(--accent-3); border-color: var(--accent-3); color: var(--bg); transform: translate(2px, 2px); box-shadow: none; }
  .mode-vs .vs-danger { position: fixed; inset: 0; z-index: 900; pointer-events: none; opacity: 0; transition: opacity .4s; --d: .6;
    /* a deeper red than --bad, which turns pink over the bright sky */
    box-shadow: inset 0 0 0 6px #d90416, inset 0 0 0 12px rgba(217, 4, 22, .6), inset 0 0 90px 12px rgba(217, 4, 22, .85); }
  .mode-vs .vs-danger.on { opacity: var(--d); animation: vs-danger 1.6s ease-in-out infinite; }
  .mode-vs .vs-danger.on.hot { animation-duration: 1s; }
  @keyframes vs-danger { 50% { opacity: calc(var(--d) * .55); } }
  @media (prefers-reduced-motion: reduce) { .mode-vs .vs-danger.on, .mode-vs .vs-danger.on.hot { animation: none; } }
  .mode-vs .vs-chtitle { font-size: 16px; font-weight: 700; }
  .mode-vs .vs-next { font-family: var(--pixel, var(--mono)); font-size: 21px; letter-spacing: 1px; color: var(--accent-2); line-height: 1.2; overflow-wrap: anywhere; }
  .mode-vs .vs-label { font-family: var(--pixel, var(--mono)); font-size: 18px; letter-spacing: 2px; text-transform: uppercase; color: var(--muted); min-width: 120px; }
  .mode-vs .vs-players { list-style: none; padding: 0; margin: 10px 0 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
  .mode-vs .vs-players li { display: flex; align-items: center; gap: 10px; background: var(--panel-2); border: var(--line, 2px) solid var(--bg); padding: 6px 12px; min-height: 44px; }
  .mode-vs .vs-players li.me { border-color: var(--accent); }
  .mode-vs .vs-rank { font-family: var(--pixel, var(--mono)); font-size: 22px; color: var(--muted); min-width: 26px; }
  .mode-vs .vs-players li:first-child .vs-rank { color: var(--accent-2); }
  .mode-vs .vs-plane { width: 40px; height: 26px; flex: none; image-rendering: pixelated; shape-rendering: crispEdges; }
  .mode-vs .vs-dot .vs-plane { width: 22px; height: 14px; }
  .mode-vs .vs-players .vs-pname { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 16px; }
  .mode-vs .vs-tag { font-family: var(--pixel, var(--mono)); font-size: 15px; letter-spacing: 1px; text-transform: uppercase; padding: 0 6px; border: var(--line, 2px) solid var(--muted); color: var(--muted); background: var(--bg); }
  .mode-vs .vs-tag.s1 { border-color: var(--accent); color: var(--accent); }
  .mode-vs .vs-tag.s2 { border-color: var(--accent-2); color: var(--accent-2); }
  .mode-vs .vs-tag.s3 { border-color: var(--accent-3); color: var(--accent-3); }
  .mode-vs .vs-score { font-family: var(--pixel, var(--mono)); font-size: 26px; color: var(--accent-2); min-width: 48px; text-align: right; }
  .mode-vs .vs-ok, .mode-vs .vs-no { font-family: var(--pixel, var(--mono)); font-size: 20px; letter-spacing: 1px; }
  .mode-vs .vs-ok { color: var(--good); } .mode-vs .vs-no { color: var(--bad); }
  .mode-vs .vs-top { display: flex; justify-content: space-between; gap: 10px; flex-wrap: wrap; font-family: var(--pixel, var(--mono)); font-size: 19px; letter-spacing: 1px; text-transform: uppercase; color: var(--muted); margin-bottom: 8px; }
  .mode-vs #vsSecs { color: var(--accent-2); font-size: 24px; line-height: 1; }
  .mode-vs .vs-timer { position: relative; height: 18px; background: var(--bg); border: var(--line, 2px) solid var(--accent); padding: 2px; margin-bottom: 18px; }
  .mode-vs .vs-timer span { display: block; height: 100%; width: 100%; background: var(--accent-2); }
  .mode-vs .vs-timer.low span { background: var(--accent-3); }
  .mode-vs .vs-timer.reveal span { background: var(--muted); }
  .mode-vs .vs-timer::after { content: ""; position: absolute; inset: 2px; pointer-events: none; background: repeating-linear-gradient(90deg, transparent 0 calc(5% - 3px), var(--bg) calc(5% - 3px) 5%); }
  .mode-vs .vs-note-btn { margin-left: 8px; min-height: 36px; padding: 2px 12px; font-size: 18px; }
  .mode-vs .vs-q { font-size: 21px; font-weight: 700; line-height: 1.35; margin: 0 0 16px; overflow-wrap: anywhere; }
  .mode-vs .vs-choice > span:last-child, .mode-vs .vs-answer, .mode-vs .vs-miss li { min-width: 0; overflow-wrap: anywhere; }
  .mode-vs .vs-choices { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .mode-vs .vs-choice { font-family: var(--font); font-size: 16px; text-align: left; color: var(--text); background: var(--panel-2); border: var(--line, 2px) solid var(--accent); border-radius: 0; box-shadow: var(--shadow, 4px 4px 0 #050a14); padding: 12px 14px; min-height: 64px; line-height: 1.35; display: flex; gap: 12px; align-items: flex-start; cursor: pointer; }
  .mode-vs .vs-choice:hover:not(:disabled) { border-color: var(--accent-2); background: color-mix(in srgb, var(--accent) 12%, var(--panel-2)); }
  .mode-vs .vs-choice:active:not(:disabled) { transform: translate(2px, 2px); box-shadow: none; }
  .mode-vs .vs-choice:disabled { cursor: default; }
  .mode-vs .vs-choice .vs-k { font-family: var(--pixel, var(--mono)); font-size: 20px; line-height: 1; padding: 1px 6px; background: var(--bg); color: var(--accent); border: var(--line, 2px) solid var(--accent); flex: none; }
  .mode-vs .vs-choice.picked { border-color: var(--accent-3); transform: translate(2px, 2px); box-shadow: none; }
  .mode-vs .vs-choice.picked .vs-k { color: var(--accent-3); border-color: var(--accent-3); }
  .mode-vs .vs-choice.right { border-color: var(--good); background: color-mix(in srgb, var(--good) 22%, var(--panel-2)); }
  .mode-vs .vs-choice.right .vs-k { color: var(--good); border-color: var(--good); }
  .mode-vs .vs-choice.wrong { border-color: var(--bad); background: color-mix(in srgb, var(--bad) 18%, var(--panel-2)); }
  .mode-vs .vs-choice.wrong .vs-k { color: var(--bad); border-color: var(--bad); }
  .mode-vs .vs-answer { margin-top: 16px; padding: 12px 14px; border: var(--line, 2px) solid var(--accent); border-left-width: 8px; background: var(--bg); }
  .mode-vs .vs-dots { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
  .mode-vs .vs-dot { display: inline-flex; align-items: center; gap: 6px; font-family: var(--pixel, var(--mono)); font-size: 17px; padding: 1px 8px; border: var(--line, 2px) solid var(--panel-2); background: var(--bg); color: var(--muted); }
  .mode-vs .vs-dot.in { border-color: var(--accent-3); color: var(--text); }
  .mode-vs .vs-dot.s1 { border-color: var(--accent); color: var(--text); }
  .mode-vs .vs-dot.s2 { border-color: var(--accent-2); color: var(--text); }
  .mode-vs .vs-dot.s3 { border-color: var(--accent-3); color: var(--text); }
  .mode-vs .vs-dot.ok { border-color: var(--good); color: var(--good); }
  .mode-vs .vs-dot b { font-weight: 400; text-transform: uppercase; letter-spacing: 1px; }
  .mode-vs .vs-podium { font-family: var(--pixel, var(--mono)); font-weight: 400; font-size: 52px; line-height: 1; letter-spacing: 2px; text-transform: uppercase; color: var(--accent-2); text-shadow: -2px 0 var(--accent-3), 2px 0 var(--accent); margin: 4px 0 10px; }
  .mode-vs .vs-miss { margin: 8px 0 0; padding-left: 18px; }
  .mode-vs .vs-miss li { margin-bottom: 8px; line-height: 1.4; }
  .mode-vs .vs-pop { animation: vs-pixel-pop .35s steps(4) both; }
  .mode-vs .vs-ladder { display: flex; gap: 6px; margin: 0 0 14px; }
  .mode-vs .vs-ladder span { flex: 1; text-align: center; font-family: var(--pixel, var(--mono)); font-size: 18px; text-transform: uppercase; letter-spacing: 1px; padding: 3px 4px; border: var(--line, 2px) solid var(--panel-2); background: var(--panel-2); color: var(--muted); }
  .mode-vs .vs-ladder span.on { background: var(--accent); border-color: var(--accent); color: var(--bg); box-shadow: 3px 3px 0 #050a14; }
  .mode-vs .vs-ladder span.done { text-decoration: line-through; opacity: .5; background: transparent; }
  .mode-vs .vs-msg { margin: 0 0 12px; padding: 10px 12px; background: var(--panel-2); border-left: 6px solid var(--warn); font-size: 15px; }
  .mode-vs .vs-msg:empty { display: none; }
  .mode-vs .vs-recall input[type=text] { width: 100%; flex: none; min-height: 48px; font-size: 17px; border-color: var(--muted); }
  .mode-vs .vs-recall input[type=text]:focus { border-color: var(--accent); }
  .mode-vs .vs-clue { font-size: 17px; margin: 0 0 12px; overflow-wrap: anywhere; }
  .mode-vs .vs-clue b { color: var(--accent-2); font-family: var(--pixel, var(--mono)); font-weight: 400; font-size: 22px; letter-spacing: 2px; }
  .mode-vs .vs-grid { display: grid; gap: 8px; margin: 0 auto 14px; justify-content: center; }
  .mode-vs .vs-line { display: grid; gap: 6px; }
  .mode-vs .vs-tile { aspect-ratio: 1; display: flex; align-items: center; justify-content: center; border: var(--line, 2px) solid var(--panel-2); font-family: var(--pixel, var(--mono)); font-size: clamp(18px, 5.5vw, 30px); line-height: 1; text-transform: uppercase; color: var(--text); background: var(--bg); box-shadow: 3px 3px 0 #050a14; }
  .mode-vs .vs-tile.filled { border-color: var(--accent); color: var(--accent); }
  .mode-vs .vs-tile.hit { background: var(--good); border-color: var(--good); color: var(--bg); }
  .mode-vs .vs-tile.near { background: var(--warn); border-color: var(--warn); color: var(--bg); }
  .mode-vs .vs-tile.absent { background: var(--panel-2); border-color: var(--panel-2); color: var(--muted); }
  .mode-vs .vs-tile.flip { animation: vs-pixel-flip .35s steps(4) both; }
  .mode-vs .vs-kb { display: grid; gap: 6px; margin-top: 8px; user-select: none; -webkit-user-select: none; }
  .mode-vs .vs-kbrow { display: flex; gap: 5px; justify-content: center; }
  .mode-vs .vs-key { flex: 1 1 0; max-width: 44px; min-width: 0; height: 46px; border: var(--line, 2px) solid var(--panel-2); border-radius: 0; background: var(--panel-2); color: var(--text); font-family: var(--pixel, var(--mono)); font-size: 22px; padding: 0; box-shadow: 2px 2px 0 #050a14; cursor: pointer; }
  .mode-vs .vs-key:active { transform: translate(2px, 2px); box-shadow: none; }
  .mode-vs .vs-key.wide { max-width: 72px; flex-grow: 1.6; font-size: 17px; text-transform: uppercase; }
  .mode-vs .vs-key.hit { background: var(--good); border-color: var(--good); color: var(--bg); }
  .mode-vs .vs-key.near { background: var(--warn); border-color: var(--warn); color: var(--bg); }
  .mode-vs .vs-key.absent { background: var(--bg); border-color: var(--bg); color: var(--muted); opacity: .6; }
  .mode-vs .vs-shake { animation: vs-pixel-shake .3s steps(4); }
  .mode-vs .vs-solved { font-family: var(--pixel, var(--mono)); font-size: 34px; line-height: 1.05; text-transform: uppercase; letter-spacing: 2px; color: var(--accent); margin: 0 0 6px; }
  .mode-vs .vs-solved.s2 { color: var(--accent-2); } .mode-vs .vs-solved.s3 { color: var(--accent-3); } .mode-vs .vs-solved.s0 { color: var(--bad); }
  .mode-vs .rc-top { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; margin-bottom: 14px; font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 18px; text-transform: uppercase; letter-spacing: 1px; color: var(--muted); }
  .mode-vs .rc-top > span { background: var(--panel); border: var(--line, 2px) solid var(--panel-2); box-shadow: var(--shadow, 4px 4px 0 #050a14); padding: 2px 10px; }
  .mode-vs .rc-top b { color: var(--accent-2); font-weight: 400; font-size: 22px; }
  .mode-vs .rc-gauge { flex: 1 1 100%; height: 16px; padding: 2px; background: var(--panel); border: var(--line, 2px) solid var(--accent); box-shadow: var(--shadow, 4px 4px 0 #050a14); }
  .mode-vs .rc-gauge span { display: block; height: 100%; background: repeating-linear-gradient(90deg, var(--accent) 0 8px, transparent 8px 10px); image-rendering: pixelated; transition: width .4s steps(6); }
  .mode-vs .rc-card { background: var(--panel); border: var(--line, 2px) solid var(--accent); border-radius: 0; box-shadow: var(--shadow, 4px 4px 0 #050a14); padding: 18px; }
  .mode-vs .rc-card + .rc-card { margin-top: 14px; }
  .mode-vs .rc-muted { color: var(--muted); }
  .mode-vs .rc-small { font-size: 14px; }
  .mode-vs .rc-row { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 16px; }
  .mode-vs .rc-btn { min-height: 44px; padding: 6px 18px; border-radius: 0; border: var(--line, 2px) solid var(--accent); background: var(--panel-2); color: var(--text); font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 22px; font-weight: 400; text-transform: uppercase; letter-spacing: 1px; box-shadow: var(--shadow, 4px 4px 0 #050a14); cursor: pointer; }
  .mode-vs .rc-btn:hover, .mode-vs .rc-btn:focus-visible { background: var(--panel); color: var(--accent); outline: 2px dashed var(--accent-2); outline-offset: 3px; }
  .mode-vs .rc-btn:active { transform: translate(2px, 2px); box-shadow: none; }
  .mode-vs .rc-btn.primary { background: var(--accent); color: var(--bg); border-color: var(--accent); }
  .mode-vs .rc-btn.primary:hover, .mode-vs .rc-btn.primary:focus-visible { background: var(--accent-2); border-color: var(--accent-2); color: var(--bg); }
  .mode-vs .rc-btn.ghosty { background: transparent; color: var(--muted); border-color: var(--muted); box-shadow: none; font-size: 19px; }
  .mode-vs .rc-btn.ghosty:hover, .mode-vs .rc-btn.ghosty:focus-visible { color: var(--accent-3); border-color: var(--accent-3); }
  .mode-vs .rc-tags { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
  .mode-vs .rc-tag { display: inline-block; font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 16px; line-height: 1.2; text-transform: uppercase; letter-spacing: 1px; padding: 1px 8px; border: var(--line, 2px) solid var(--muted); background: var(--panel-2); color: var(--muted); }
  .mode-vs .rc-tag.gem { background: var(--accent-2); border-color: var(--accent-2); color: var(--bg); box-shadow: 2px 2px 0 #050a14; }
  .mode-vs .rc-tag.review { background: var(--accent-3); border-color: var(--accent-3); color: var(--bg); box-shadow: 2px 2px 0 #050a14; }
  .mode-vs .rc-q { font-size: 20px; font-weight: 700; line-height: 1.35; margin: 0 0 14px; }
  .mode-vs .rc-ladder { display: flex; gap: 6px; margin-bottom: 14px; }
  .mode-vs .rc-ladder span { flex: 1; text-align: center; font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 18px; text-transform: uppercase; letter-spacing: 1px; padding: 3px 4px; border: var(--line, 2px) solid var(--panel-2); background: var(--panel-2); color: var(--muted); }
  .mode-vs .rc-ladder span.on { background: var(--accent); border-color: var(--accent); color: var(--bg); box-shadow: 3px 3px 0 #050a14; }
  .mode-vs .rc-ladder span.done { text-decoration: line-through; opacity: .5; background: transparent; }
  .mode-vs input.rc-input { width: 100%; flex: none; min-height: 48px; font: inherit; font-size: 17px; color: var(--text); background: var(--bg); border: var(--line, 2px) solid var(--muted); border-radius: 0; padding: 10px 12px; box-shadow: inset 3px 3px 0 #050a14; }
  .mode-vs .rc-race .rc-q, .mode-vs .rc-race .rc-input { scroll-margin: 110px 0 76px; }   /* clear of the top bar, with the Check button below */
  .mode-vs input.rc-input:focus { outline: none; border-color: var(--accent); }
  .mode-vs .rc-input::placeholder { color: var(--muted); }
  .mode-vs .rc-note { margin: 0 0 12px; padding: 10px 12px; border-radius: 0; background: var(--panel-2); border-left: 6px solid var(--warn); font-size: 15px; }
  .mode-vs .rc-clue { font-size: 17px; margin: 0 0 12px; }
  .mode-vs .rc-clue b { color: var(--accent-2); font-family: var(--pixel, "VT323", ui-monospace, monospace); font-weight: 400; font-size: 22px; letter-spacing: 2px; }
  .mode-vs .rc-grid { display: grid; gap: 8px; margin: 0 auto 14px; justify-content: center; }
  .mode-vs .rc-line { display: grid; gap: 6px; }
  .mode-vs .rc-tile { aspect-ratio: 1; display: flex; align-items: center; justify-content: center; border: var(--line, 2px) solid var(--panel-2); border-radius: 0; font-family: var(--pixel, "VT323", ui-monospace, monospace); font-weight: 400; font-size: clamp(20px, 6.5vw, 34px); line-height: 1; text-transform: uppercase; color: var(--text); background: var(--bg); box-shadow: 3px 3px 0 #050a14; }
  .mode-vs .rc-tile.filled { border-color: var(--accent); color: var(--accent); }
  .mode-vs .rc-tile.fresh { animation: rc-pop .12s steps(2) both; }
  .mode-vs .rc-tile.hit { background: var(--good); border-color: var(--good); color: var(--bg); }
  .mode-vs .rc-tile.near { background: var(--warn); border-color: var(--warn); color: var(--bg); }
  .mode-vs .rc-tile.absent { background: var(--panel-2); border-color: var(--panel-2); color: var(--muted); }
  .mode-vs .rc-tile.flip { animation: rc-flip .35s steps(4) both; }
  @keyframes rc-flip { 0% { transform: scaleY(0); } 100% { transform: scaleY(1); } }
  @keyframes rc-pop { 0% { transform: scale(.85); } 100% { transform: scale(1); } }
  .mode-vs .rc-shake { animation: rc-shake .3s steps(4); }
  @keyframes rc-shake { 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
  .mode-vs .rc-kb { display: grid; gap: 6px; margin-top: 8px; user-select: none; -webkit-user-select: none; }
  .mode-vs .rc-kbrow { display: flex; gap: 5px; justify-content: center; }
  .mode-vs .rc-key { flex: 1 1 0; max-width: 44px; min-width: 0; height: 48px; border: var(--line, 2px) solid var(--panel-2); border-radius: 0; background: var(--panel-2); color: var(--text); font-family: var(--pixel, "VT323", ui-monospace, monospace); font-weight: 400; font-size: 22px; padding: 0; box-shadow: 2px 2px 0 #050a14; cursor: pointer; }
  .mode-vs .rc-key:active { transform: translate(2px, 2px); box-shadow: none; }
  .mode-vs .rc-key:focus-visible { outline: 2px dashed var(--accent-2); outline-offset: 1px; }
  .mode-vs .rc-key.wide { max-width: 72px; flex-grow: 1.6; font-size: 17px; text-transform: uppercase; }
  .mode-vs .rc-key.hit { background: var(--good); border-color: var(--good); color: var(--bg); }
  .mode-vs .rc-key.near { background: var(--warn); border-color: var(--warn); color: var(--bg); }
  .mode-vs .rc-key.absent { background: var(--bg); border-color: var(--bg); color: var(--muted); opacity: .6; }
  .mode-vs .rc-opts { display: grid; gap: 10px; }
  .mode-vs .rc-opt { text-align: left; min-height: 48px; padding: 12px 14px; border-radius: 0; border: var(--line, 2px) solid var(--panel-2); background: var(--panel-2); color: var(--text); font: inherit; font-size: 16px; line-height: 1.4; box-shadow: var(--shadow, 4px 4px 0 #050a14); cursor: pointer; }
  .mode-vs .rc-opt:hover, .mode-vs .rc-opt:focus-visible { border-color: var(--accent); outline: none; }
  .mode-vs .rc-opt:active { transform: translate(2px, 2px); box-shadow: none; }
  .mode-vs .rc-opt .k { display: inline-block; min-width: 22px; margin-right: 10px; padding: 0 4px; text-align: center; background: var(--bg); border: var(--line, 2px) solid var(--accent); color: var(--accent); font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 18px; line-height: 1.1; }
  .mode-vs .rc-result { font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 36px; font-weight: 400; line-height: 1.05; text-transform: uppercase; letter-spacing: 2px; margin: 0 0 6px; text-shadow: 3px 3px 0 #050a14; }
  .mode-vs .rc-result.deep { color: var(--accent); }
  .mode-vs .rc-result.mid { color: var(--accent-2); }
  .mode-vs .rc-result.shallow { color: var(--accent-3); }
  .mode-vs .rc-result.miss { color: var(--bad); }
  .mode-vs .rc-answer { margin: 12px 0 0; padding: 12px 14px; border-radius: 0; background: var(--bg); border: var(--line, 2px) solid var(--panel-2); border-left: 6px solid var(--accent); }
  .mode-vs .rc-answer .lbl { display: block; font-family: var(--pixel, "VT323", ui-monospace, monospace); font-size: 17px; text-transform: uppercase; letter-spacing: 1px; color: var(--muted); margin-bottom: 4px; }
  .mode-vs .rc-yours { margin-top: 10px; font-size: 15px; color: var(--muted); }

  /* ---- Summit Race: shared scene + my Gene Dive panel (copied from modes/custom.js, rc- prefix) + opponents ---- */
  .mode-vs .rc-race { display: grid; grid-template-columns: minmax(0, 1fr) 260px; grid-template-areas: "scene scene" "me opp" "foot foot"; gap: 14px; align-items: start; }
  .mode-vs .rc-scene { grid-area: scene; position: relative; border: var(--line, 2px) solid var(--accent); box-shadow: var(--shadow, 4px 4px 0 #050a14); background: var(--bg); }
  .mode-vs .rc-view { position: relative; overflow: hidden; container-type: inline-size; }
  .mode-vs .rc-view canvas { display: block; width: 100%; height: auto; image-rendering: pixelated; image-rendering: crisp-edges; }
  .mode-vs .rc-view.rc-shake canvas { animation: rc-shake .3s steps(4); }
  .mode-vs .rc-ruler { position: absolute; top: 0; right: 0; bottom: 0; width: max(5.3125%, 43px); background: var(--bg); border-left: var(--line, 2px) solid var(--panel-2); pointer-events: none; font-family: var(--pixel, var(--mono)); font-size: clamp(10px, 1.5cqw, 15px); line-height: 1; letter-spacing: 0; color: var(--muted); }
  .mode-vs .rc-track { position: absolute; left: 10px; right: 0; top: 7%; bottom: 7%; border-left: 2px solid var(--muted); }
  .mode-vs .rc-track > * { position: absolute; }
  .mode-vs .rc-tick { left: 0; width: 4px; font-style: normal; height: 2px; margin-bottom: -1px; background: currentColor; }
  .mode-vs .rc-tick b { position: absolute; left: 6px; top: 1px; transform: translateY(-50%); font-weight: 400; white-space: nowrap; }
  .mode-vs .rc-tick small { display: block; font-size: .85em; }
  .mode-vs .rc-tick.stage { color: var(--text); } .mode-vs .rc-tick.top { color: var(--accent-2); }
  .mode-vs .rc-mark { left: -8px; width: 6px; height: 6px; margin-bottom: -3px; transition: bottom .5s steps(10); }
  .mode-vs .rc-mark.away { opacity: .45; }
  .mode-vs .rc-mark.me { left: -11px; width: 10px; height: 8px; margin-bottom: -4px; background: var(--accent-2); box-shadow: 0 0 0 1px var(--bg); z-index: 1; }
  .mode-vs .rc-banner { position: absolute; left: 0; right: 0; bottom: 8%; text-align: center; pointer-events: none; font-family: var(--pixel, var(--mono)); font-size: clamp(16px, 3.4cqw, 34px); line-height: 1.1; letter-spacing: 1px; text-transform: uppercase; }
  .mode-vs .rc-banner span { display: inline-block; max-width: 86%; padding: 2px 14px; overflow-wrap: anywhere; background: var(--panel); border: var(--line, 2px) solid var(--accent); box-shadow: var(--shadow, 4px 4px 0 #050a14); color: var(--accent-2); }
  .mode-vs .rc-banner.late { animation: rc-late 1.9s steps(1) both; }
  @keyframes rc-late { 0% { opacity: 0; } 100% { opacity: 1; } }
  @container (max-width: 560px) { .mode-vs .rc-tick small { display: none; } }
  .mode-vs .rc-hud { display: flex; flex-wrap: wrap; gap: 6px; padding: 6px; background: var(--panel); border-bottom: var(--line, 2px) solid var(--accent); font-family: var(--pixel, var(--mono)); font-size: 17px; letter-spacing: 1px; text-transform: uppercase; }
  .mode-vs .rc-hud span { background: var(--panel); color: var(--text); border: var(--line, 2px) solid var(--panel-2); padding: 0 8px; box-shadow: 2px 2px 0 #050a14; }
  .mode-vs .rc-hud b { color: var(--accent-2); font-weight: 400; }
  .mode-vs .rc-me { grid-area: me; min-width: 0; }
  .mode-vs .rc-opps { grid-area: opp; min-width: 0; }
  .mode-vs .rc-olist { display: grid; gap: 10px; align-content: start; min-width: 0; }
  .mode-vs .rc-foot { grid-area: foot; display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
  .mode-vs .rc-foot .vs-btn { min-height: 36px; padding: 2px 12px; font-size: 18px; }
  .mode-vs .rc-toast { margin: 0 0 12px; padding: 8px 12px; background: var(--bg); border: var(--line, 2px) solid var(--panel-2); border-left: 6px solid var(--accent); font-size: 15px; line-height: 1.4; overflow-wrap: anywhere; animation: rc-toast 6s steps(12) both; }
  .mode-vs .rc-toast .lbl { font-family: var(--pixel, var(--mono)); font-size: 16px; text-transform: uppercase; letter-spacing: 1px; color: var(--muted); margin-right: 6px; }
  @keyframes rc-toast { 0% { opacity: 0; } 5% { opacity: 1; } 85% { opacity: 1; } 100% { opacity: 0; } }
  .mode-vs .rc-wait { font-family: var(--pixel, var(--mono)); font-size: 22px; letter-spacing: 1px; text-transform: uppercase; color: var(--muted); }
  .mode-vs .rc-opt-k { display: inline-block; min-width: 22px; margin-right: 10px; padding: 0 4px; text-align: center; background: var(--bg); border: var(--line, 2px) solid var(--accent); color: var(--accent); font-family: var(--pixel, var(--mono)); font-size: 18px; line-height: 1.1; }
  .mode-vs .rc-opp { position: relative; background: var(--panel); border: var(--line, 2px) solid var(--panel-2); box-shadow: var(--shadow, 4px 4px 0 #050a14); padding: 8px 10px 10px; min-width: 0; }
  .mode-vs .rc-opp.away { opacity: .55; }
  .mode-vs .rc-opp.ok { border-color: var(--good); }
  .mode-vs .rc-opp.bad { border-color: var(--bad); animation: rc-shake .3s steps(4); }
  .mode-vs .rc-ohead { display: flex; align-items: center; gap: 6px; min-width: 0; }
  .mode-vs .rc-ohead .vs-plane { width: 28px; height: 18px; opacity: .75; }
  .mode-vs .rc-oname { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 15px; font-weight: 700; }
  .mode-vs .rc-orank { font-family: var(--pixel, var(--mono)); font-size: 18px; color: var(--accent-2); }
  .mode-vs .rc-ometa { display: flex; align-items: center; gap: 6px; margin: 6px 0; font-family: var(--pixel, var(--mono)); font-size: 15px; letter-spacing: 1px; text-transform: uppercase; color: var(--muted); }
  .mode-vs .rc-ometa .vs-tag { font-size: 14px; }
  .mode-vs .rc-ometa .rc-ostreak { margin-left: auto; }
  .mode-vs .rc-ometa .rc-ostreak b { color: var(--accent-2); font-weight: 400; }
  .mode-vs .rc-oscreen { background: var(--bg); border: var(--line, 2px) solid var(--panel-2); padding: 6px; min-height: 56px; display: grid; gap: 5px; align-content: center; }
  .mode-vs .rc-ofield { height: 22px; border: var(--line, 2px) solid var(--muted); background: var(--panel); box-shadow: inset 2px 2px 0 #050a14; display: flex; align-items: center; gap: 3px; padding: 0 6px; }
  .mode-vs .rc-ofield.on { border-color: var(--accent); }
  .mode-vs .rc-caret { width: 2px; height: 12px; background: var(--muted); animation: rc-caret 1s steps(1) infinite; }
  @keyframes rc-caret { 50% { opacity: 0; } }
  .mode-vs .rc-typing { display: inline-flex; gap: 3px; align-items: center; }
  .mode-vs .rc-typing i { width: 5px; height: 5px; background: var(--accent); animation: rc-dot .9s steps(2) infinite; }
  .mode-vs .rc-typing i:nth-child(2) { animation-delay: .15s; } .mode-vs .rc-typing i:nth-child(3) { animation-delay: .3s; }
  @keyframes rc-dot { 0% { transform: translateY(0); opacity: 1; } 50% { transform: translateY(-3px); opacity: .5; } }
  .mode-vs .rc-otries { display: flex; flex-wrap: wrap; gap: 3px; min-height: 6px; }
  .mode-vs .rc-otries i { width: 6px; height: 6px; background: var(--bad); }
  .mode-vs .rc-orows { display: grid; gap: 2px; justify-content: start; }
  .mode-vs .rc-orow { display: flex; gap: 2px; }
  .mode-vs .rc-orow i { width: 10px; height: 10px; background: var(--panel); border: 1px solid var(--panel-2); }
  .mode-vs .rc-orow i.hit { background: var(--good); border-color: var(--good); }
  .mode-vs .rc-orow i.near { background: var(--warn); border-color: var(--warn); }
  .mode-vs .rc-orow i.miss { background: var(--panel-2); border-color: var(--muted); }
  .mode-vs .rc-orow.live i { border-color: var(--accent); }
  .mode-vs .rc-opicks { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
  .mode-vs .rc-opicks i { height: 16px; background: var(--panel-2); border: var(--line, 2px) solid var(--accent-3); }
  .mode-vs .rc-oalt { margin-top: 8px; height: 10px; padding: 1px; background: var(--bg); border: var(--line, 2px) solid var(--accent); }
  .mode-vs .rc-oalt span { display: block; height: 100%; background: repeating-linear-gradient(90deg, var(--accent) 0 6px, transparent 6px 8px); transition: width .4s steps(6); }
  .mode-vs .rc-oaltn { font-family: var(--pixel, var(--mono)); font-size: 15px; letter-spacing: 1px; color: var(--muted); margin-top: 2px; text-transform: uppercase; }
  .mode-vs .rc-oflash { position: absolute; right: 6px; top: 34px; font-family: var(--pixel, var(--mono)); font-size: 20px; letter-spacing: 1px; white-space: nowrap; text-transform: uppercase; padding: 0 8px; border: var(--line, 2px) solid currentColor; background: var(--panel); box-shadow: 2px 2px 0 #050a14; animation: rc-flash 1.8s steps(6) both; }
  .mode-vs .rc-oflash.ok { color: var(--good); } .mode-vs .rc-oflash.bad { color: var(--bad); }
  @keyframes rc-flash { 0% { transform: scale(.6); opacity: 0; } 15% { transform: scale(1.1); opacity: 1; } 30% { transform: none; } 85% { opacity: 1; } 100% { opacity: 0; } }
  .mode-vs .rc-solo { font-size: 15px; color: var(--muted); line-height: 1.45; }
  .mode-vs .vs-players .rc-pname { min-width: 3.5em; }
  .mode-vs .rc-psub { display: block; font-family: var(--pixel, var(--mono)); font-size: 14px; letter-spacing: 1px; text-transform: uppercase; color: var(--muted); overflow: hidden; text-overflow: ellipsis; }
  .mode-vs .rc-ptags { display: contents; }
  .mode-vs .rc-podium { display: flex; justify-content: center; align-items: flex-end; gap: 10px; margin: 8px 0 14px; }
  .mode-vs .rc-pod { flex: 0 1 150px; min-width: 0; text-align: center; }
  .mode-vs .rc-pod .vs-plane { width: 48px; height: 30px; }
  .mode-vs .rc-pod .nm { display: block; font-size: 15px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .mode-vs .rc-pod .ft { display: block; font-family: var(--pixel, var(--mono)); font-size: 18px; color: var(--accent-2); }
  .mode-vs .rc-pod .blk { margin-top: 4px; background: var(--panel-2); border: var(--line, 2px) solid var(--accent); box-shadow: var(--shadow, 4px 4px 0 #050a14); font-family: var(--pixel, var(--mono)); font-size: 34px; color: var(--accent-2); display: flex; align-items: flex-start; justify-content: center; padding-top: 4px; }
  .mode-vs .rc-pod.p1 .blk { height: 84px; border-color: var(--accent-2); } .mode-vs .rc-pod.p2 .blk { height: 60px; } .mode-vs .rc-pod.p3 .blk { height: 42px; }
  .mode-vs .rc-hist { list-style: none; padding: 0; margin: 10px 0 0; display: grid; gap: 8px; }
  .mode-vs .rc-hist li { background: var(--bg); border: var(--line, 2px) solid var(--panel-2); border-left: 6px solid var(--good); padding: 8px 12px; overflow-wrap: anywhere; }
  .mode-vs .rc-hist li.miss { border-left-color: var(--bad); } .mode-vs .rc-hist li.s3 { border-left-color: var(--accent-3); } .mode-vs .rc-hist li.s2 { border-left-color: var(--accent-2); }
  .mode-vs .rc-hist .hq { font-weight: 600; margin-bottom: 2px; } .mode-vs .rc-hist .ha { color: var(--accent); }
  .mode-vs .rc-hist .ht { font-family: var(--pixel, var(--mono)); font-size: 16px; letter-spacing: 1px; text-transform: uppercase; color: var(--muted); }
  .mode-vs .rc-all { margin-top: 16px; }
  .mode-vs .rc-all summary { font-family: var(--pixel, var(--mono)); font-size: 19px; letter-spacing: 1px; color: var(--muted); cursor: pointer; }
  .mode-vs .rc-all summary:focus-visible { outline: var(--line, 2px) solid var(--accent-2); outline-offset: 3px; }
  .mode-vs .rc-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 10px; margin: 12px 0; }
  .mode-vs .rc-stat { background: var(--panel-2); border: var(--line, 2px) solid var(--panel-2); box-shadow: var(--shadow, 4px 4px 0 #050a14); padding: 8px; text-align: center; }
  .mode-vs .rc-stat b { display: block; font-family: var(--pixel, var(--mono)); font-weight: 400; font-size: 34px; line-height: 1; color: var(--accent-2); }
  .mode-vs .rc-stat span { font-family: var(--pixel, var(--mono)); font-size: 15px; text-transform: uppercase; letter-spacing: 1px; color: var(--muted); }
  @media (min-width: 821px) and (max-height: 860px) {   /* short windows: rivals beside the picture, so the answer field fits below it */
    .mode-vs .rc-race { grid-template-rows: auto 1fr auto; grid-template-areas: "scene opp" "me opp" "foot foot"; }
  }
  @media (max-width: 820px) {
    .mode-vs .rc-race { grid-template-columns: minmax(0, 1fr); grid-template-areas: "scene" "me" "opp" "foot"; }
    .mode-vs .rc-olist { grid-auto-flow: column; grid-auto-columns: minmax(170px, 1fr); overflow-x: auto; padding-bottom: 6px; }
    .mode-vs .rc-hud { font-size: 14px; } .mode-vs .rc-hud span { padding: 0 4px; }
  }
  @media (max-width: 480px) {
    .mode-vs .rc-card { padding: 14px; }
    .mode-vs .rc-q { font-size: 18px; }
    .mode-vs .rc-top { font-size: 16px; }
    .mode-vs .rc-ladder span { font-size: 15px; padding: 3px 2px; letter-spacing: 0; }
    .mode-vs .rc-key { height: 44px; font-size: 19px; }
    .mode-vs .rc-key.wide { font-size: 14px; }
    .mode-vs .rc-row .rc-btn { flex: 1 1 auto; }
    .mode-vs .rc-result { font-size: 30px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .mode-vs .rc-tile, .mode-vs .rc-shake, .mode-vs .rc-opp.bad, .mode-vs .rc-toast, .mode-vs .rc-oflash, .mode-vs .rc-typing i, .mode-vs .rc-caret, .mode-vs .rc-view.rc-shake canvas, .mode-vs .rc-banner.late { animation: none !important; }
    .mode-vs .rc-gauge span, .mode-vs .rc-oalt span, .mode-vs .rc-mark { transition: none; }
  }
  @keyframes vs-pixel-pop { from { transform: scale(.8); } to { transform: none; } }
  @keyframes vs-pixel-flip { 0% { transform: scaleY(0); } 100% { transform: scaleY(1); } }
  @keyframes vs-pixel-shake { 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
  @media (prefers-reduced-motion: reduce) { .mode-vs .vs-pop, .mode-vs .vs-tile.flip, .mode-vs .vs-shake { animation: none; } }
  @media (max-width: 520px) {
    .mode-vs .vs-panel { padding: 14px; }
    .mode-vs .vs-choices { grid-template-columns: minmax(0, 1fr); }
    .mode-vs .vs-code { font-size: 60px; letter-spacing: 10px; }
    .mode-vs .vs-podium { font-size: 38px; }
    .mode-vs .vs-q { font-size: 18px; }
    .mode-vs .vs-label { min-width: 0; flex-basis: 100%; }
    .mode-vs .vs-players li { gap: 6px; padding: 6px 8px; }
    .mode-vs .vs-players .vs-plane { width: 30px; height: 19px; }
    .mode-vs .vs-rank { min-width: 14px; }
    .mode-vs .vs-score { min-width: 0; font-size: 22px; }
    .mode-vs .vs-tag { font-size: 13px; padding: 0 3px; }
    .mode-vs .rc-final li { flex-wrap: wrap; }
    .mode-vs .rc-ptags { display: flex; gap: 6px; order: 1; flex: 0 0 100%; padding-left: 56px; box-sizing: border-box; }
    .mode-vs .rc-ptags:empty { display: none; }
    .mode-vs .vs-ladder span { font-size: 15px; padding: 3px 2px; letter-spacing: 0; }
    .mode-vs .vs-key { height: 42px; font-size: 19px; }
  }`;
  const CSS = `${WRAP} { max-width: 720px; margin: 0 auto; }\n${WRAP}.vs-wide { max-width: 1080px; }\n` + CSS_SRC.replace(/\.mode-vs /g, WRAP + " ");

  // Can this question be played as a dive? (server.py rejects the whole set otherwise)
  function diveReady(q) {
    return /^[A-Z]{3,11}$/.test(String(q.word || "").toUpperCase()) && typeof q.clue === "string" && q.clue.length > 0 &&
      Array.isArray(q.keywords) && q.keywords.some(k => typeof k === "string" && k.trim());
  }
  function eligible(data, game) {
    const all = (data && Array.isArray(data.questions)) ? data.questions : [];
    return game === "dive" || game === "race" ? all.filter(diveReady) : all;
  }
  // server.py caps each keyword group (KEYWORD_MAX) and the reject regex (REJECT_MAX); real chapter
  // data reaches ~280 / ~420 chars, so these match the server, not PROTOCOL.md's older 120 / 300.
  const KEYWORD_MAX = 600, REJECT_MAX = 1200;
  // Keep the alternatives ("a|b|c") that fit, in case a group is ever longer than the server allows.
  // The client grades recall with the full local data when it has it (see diveInfo), so this
  // only matters for a client whose chapter files differ from the host's.
  function trimKeyword(k) {
    const alts = String(k).split("|");
    let out = "";
    for (const a of alts) {
      const next = out ? out + "|" + a : a;
      if (next.length > KEYWORD_MAX) break;
      out = next;
    }
    return out || String(k).slice(0, KEYWORD_MAX);
  }

  // Pick the questions to play. A mix of chapters is dealt evenly, so a long chapter doesn't crowd out a short one.
  function deal(data, game, count, shuffle) {
    const list = eligible(data, game), n = Math.min(count, MAX_QUESTIONS);
    return data.nums || data.exam ? MIX.spread(list, n, shuffle) : shuffle(list).slice(0, n);
  }

  function buildQuestions(data, count, shuffle, game) {
    const all = data.questions;
    const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    return deal(data, game, count, shuffle).map(q => {
      const pool = shuffle(all.filter(o => o.id !== q.id && MIX.sameChapter(q, o) && norm(o.a) !== norm(q.a) && !tooAlike(q, o)));
      const wrong = [];
      for (const o of pool) { if (wrong.length < 3 && !wrong.some(w => norm(w) === norm(o.a))) wrong.push(o.a); }
      const choices = shuffle([MIX.right(q)].concat(q.wrong || wrong));
      const out = { qid: q.id, q: q.ask || q.q, a: q.a, choices, correct: choices.indexOf(MIX.right(q)) };
      if (game === "dive") Object.assign(out, diveFields(q));
      return out;
    });
  }

  function diveFields(q) {
    return {
      word: String(q.word).toUpperCase(),
      clue: String(q.clue).slice(0, 300),
      keywords: q.keywords.filter(k => typeof k === "string" && k.trim()).slice(0, 8).map(trimKeyword),
      reject: typeof q.reject === "string" && q.reject.length <= REJECT_MAX ? q.reject : null
    };
  }

  // Summit Race deck: every playable question of the chapter, or up to MAX_QUESTIONS of a mix (the server cycles it until someone
  // reaches the peak). Wrong choices follow solo Gene Dive exactly: two from the same video first,
  // then other videos, never a notWith partner, no repeated answer text.
  function buildRaceDeck(data, shuffle) {
    const Q = data.questions;
    return deal(data, "race", MAX_QUESTIONS, shuffle).map(q => {
      const sameVid = shuffle(Q.filter(x => x.id !== q.id && x.video === q.video && !tooAlike(q, x)));
      const others = shuffle(Q.filter(x => x.id !== q.id && x.video !== q.video && MIX.sameChapter(q, x) && !tooAlike(q, x)));
      const seen = new Set([q.a]);
      const distract = [];
      sameVid.slice(0, 2).concat(others, sameVid.slice(2)).forEach(x => {
        if (distract.length < 3 && !seen.has(x.a)) { seen.add(x.a); distract.push(x.a); }
      });
      const choices = shuffle([MIX.right(q)].concat(q.wrong || distract));
      return Object.assign({ qid: q.id, q: q.q, a: q.a, choices, correct: choices.indexOf(MIX.right(q)) }, diveFields(q));
    });
  }

  // ---- Online: never trust the other browser ------------------------------------------
  // Rebuilds a state from known fields only, with every value coerced, whitelisted and bounded, so a
  // hostile host can't inject markup, break a screen or freeze the page with huge data. Returns null if
  // it isn't a usable state. `reject` (a regex) is dropped on purpose: recall is graded with this page's
  // own chapter data when the question matches (localQ), else with the keywords alone.
  const STATUSES = ["lobby", "question", "reveal", "done", "racing"];
  const MAX_PEERS = 12, MAX_RESULTS = 400;
  function sInt(v, lo, hi, dflt) { return typeof v === "number" && isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : dflt; }
  function sStr(v, max) { return typeof v === "string" ? v.slice(0, max).replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, "") : ""; }
  function sName(v) { return Array.from(sStr(v, 64).replace(/\s+/g, " ").trim()).slice(0, 16).join("") || "Player"; }
  function sStep(v) { return v === 0 || v === 1 || v === 2 || v === 3 ? v : null; }
  function sList(v, max) { return Array.isArray(v) ? v.slice(0, max) : []; }
  function sObj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : null; }
  function sGame(v) { return KNOWN_GAMES.includes(v) ? v : "quiz"; }
  function sChapter(v) { return Number.isInteger(v) && v > 0 && v < 100 ? v : null; }
  function safeTiles(v) { return sList(v, 6).map(r => sList(r, 11).map(c => c === "hit" || c === "near" ? c : "miss")); }
  function safeLast(v) {
    const l = sObj(v);
    return l && { correct: l.correct === true, pts: sInt(l.pts, 0, 1000, 0), step: sStep(l.step), delta: sInt(l.delta, -1e5, 1e5, 0), alt: sInt(l.alt, 0, 1e5, 0),
      n: sInt(l.n, 0, 1e9, 0), agoMs: sInt(l.agoMs, 0, 1e9, 0) };
  }
  function safeQuestion(v, open) {
    const q = sObj(v);
    if (!q) return null;
    const choices = sList(q.choices, 6).map(c => sStr(c, 300));
    if (choices.length < 2) return null;
    const word = sStr(q.word, 20).toUpperCase();
    const out = {
      qid: sInt(q.qid, 0, 1e6, 0), q: sStr(q.q, 300), choices, word: /^[A-Z]{3,11}$/.test(word) ? word : "", clue: sStr(q.clue, 300),
      keywords: sList(q.keywords, 8).filter(k => typeof k === "string").map(k => sStr(k, KEYWORD_MAX)), reject: null
    };
    if (!open) { out.correct = sInt(q.correct, -1, 5, -1); out.a = sStr(q.a, 300); }
    return out;
  }
  function safeState(raw, code) {
    const j = sObj(raw);
    if (!j || !Array.isArray(j.players)) return null;
    const status = STATUSES.includes(j.status) ? j.status : "unknown";
    const game = sGame(j.game), race = game === "race";
    const s = {
      code, status, game, isHost: j.isHost === true, count: sInt(j.count, 0, MAX_QUESTIONS, 0), secs: sInt(j.secs, 0, 90, 0),
      chapter: sChapter(j.chapter), chapterTitle: sStr(j.chapterTitle, 80), lanUrl: "", peak: PEAKS.includes(j.peak) ? j.peak : PEAK_DEFAULT, next: null,
      players: sList(j.players, MAX_PEERS).map(sObj).filter(Boolean).map(p => {
        const o = { name: sName(p.name), me: p.me === true, host: p.host === true, away: p.away === true, winner: p.winner === true, score: sInt(p.score, 0, 1e6, 0),
          answered: p.answered === true, stage: sStep(p.stage) };
        if (race) Object.assign(o, { alt: sInt(p.alt, 0, 1e5, 0), typing: p.typing === true, tiles: safeTiles(p.tiles), tries: sInt(p.tries, 0, 20, 0),
          solved: sInt(p.solved, 0, 1e6, 0), misses: sInt(p.misses, 0, 1e6, 0), streak: sInt(p.streak, 0, 1e6, 0) });
        if (p.last !== undefined) o.last = safeLast(p.last);
        return o;
      })
    };
    const n = sObj(j.next);
    if (n) s.next = { game: sGame(n.game), chapter: sChapter(n.chapter), chapterTitle: sStr(n.chapterTitle, 80), count: sInt(n.count, 1, MAX_QUESTIONS, 10), secs: sInt(n.secs, 0, 90, 15),
      peak: PEAKS.includes(n.peak) ? n.peak : PEAK_DEFAULT };
    if (status === "question" || status === "reveal") {
      s.question = safeQuestion(j.question, status === "question");
      if (!s.question || !Number.isInteger(j.qi)) return null;
      s.qi = sInt(j.qi, 0, MAX_QUESTIONS, 0);
      s.remainingMs = sInt(j.remainingMs, 0, 120000, 0);
      const a = sObj(j.myAnswer);
      s.myAnswer = a && { correct: a.correct === true, pts: sInt(a.pts, 0, 1000, 0), step: sStep(a.step), choice: Number.isInteger(a.choice) ? sInt(a.choice, 0, 5, 0) : null };
    }
    if (status === "racing") {
      const m = sObj(j.me);
      const q = m && safeQuestion(m.question, true);
      if (!q || !Number.isInteger(m.pos) || m.pos < 0) return null;
      s.me = { pos: sInt(m.pos, 0, 1e9, 0), alt: sInt(m.alt, 0, 1e5, 0), streak: sInt(m.streak, 0, 1e6, 0), golden: m.golden === true, review: m.review === true, question: q };
    }
    if (status === "done") {
      s.results = sList(j.results, MAX_RESULTS).map(sObj).filter(Boolean).map(r => ({
        qid: sInt(r.qid, 0, 1e6, 0), q: sStr(r.q, 300), a: sStr(r.a, 300), correct: r.correct === true, step: sStep(r.step), delta: sInt(r.delta, -1e5, 1e5, 0),
        golden: r.golden === true, review: r.review === true }));
      if (race) { s.winner = j.winner ? sName(j.winner) : ""; s.winnerMe = j.winnerMe === true; }
    }
    return s;
  }
  // Replies to POSTs: the few fields the screens read.
  function safeReply(raw) {
    const j = sObj(raw) || {}, out = {};
    if (typeof j.error === "string") out.error = sStr(j.error, 160);
    if (typeof j.pid === "string" && j.pid.length <= 80) out.pid = j.pid;
    ["correct", "golden", "review", "requeued", "won"].forEach(k => { if (typeof j[k] === "boolean") out[k] = j[k]; });
    if (typeof j.delta === "number") out.delta = sInt(j.delta, -1e5, 1e5, 0);
    if (typeof j.alt === "number") out.alt = sInt(j.alt, 0, 1e5, 0);
    if (typeof j.a === "string") out.a = sStr(j.a, 300);
    return out;
  }

  function makeMount(defaultGame, exam) {
    const TITLE = exam ? (exam === 2 ? "Lab Dive Multiplayer" : "Exam Dive Multiplayer") : defaultGame === "race" ? "Gene Dive Multiplayer" : "Head-to-Head";
    return function mount(el, api, opts) {
      const style = document.createElement("style");
      style.textContent = CSS;
      el.appendChild(style);
      const root = document.createElement("div");
      root.className = "vs-wrap";
      el.appendChild(root);
      const danger = document.createElement("div");   // red screen edges while a rival is close to the peak
      danger.className = "vs-danger";
      danger.setAttribute("aria-hidden", "true");
      const edge = document.createElement("div");     // its own wrapper: root's contents are replaced on every redraw
      edge.className = "vs-wrap";
      edge.appendChild(danger);
      el.appendChild(edge);

      let alive = true;
      let session = null;          // { code, pid }; a new object per room, compared by identity
      let state = null;
      let lastKey = "";
      let pollTimer = null, barTimer = null;
      let deadline = 0, phaseMs = 1;
      let recorded = new Set();    // qi values already sent to api.record this game
      let firstQ = null;           // first qi this client saw while it was open, this game (null = none yet)
      let openQ = { k: "", at: 0 };  // the question on screen, and since when
      let sent = null;             // { step, text } the answer this player gave to it
      let prevStatus = "";
      // Host's choices for the next game. count is a number or "all".
      const settings = { game: GAMES.includes(defaultGame) ? defaultGame : "quiz", exam: exam || 0, chapters: api.chapters.slice(), latest: api.chapters[0], several: api.chapters.length > 1, count: 10, secsBy: { quiz: exam ? EXAM_SECS : SECS_DEFAULT.quiz, dive: SECS_DEFAULT.dive }, peak: PEAK_DEFAULT };
      let lanUrl = "";
      let peaksHere = PEAKS;       // an older server.py doesn't know the Space race
      let inFlight = null;         // AbortController of the poll in flight
      let entering = false;        // create/join request in flight
      let starting = false;        // start request in flight
      let pending = null;          // { qi, choice } / { qi, step, choice? } answer sent but not yet confirmed by a poll
      let offline = false;
      let lastPhase = "";          // "status:qi" last seen, for sounds
      let lastTick = "";           // "qi:sec" of the last timer tick sound
      let hostSettled = false;     // as host: adopted the room's "next" or published ours
      let pushing = false, pushDirty = false;
      let gameNo = 0;              // bumps on every new game, so dive state never leaks between games
      let dive = null;             // this client's progress on the current dive question
      const diveCache = {};        // qi -> { word, clue } of the current game, for the reveal
      // Summit Race
      let race = null;             // my current question: view recall | letters | choice | reveal | wait
      let raceSeen = false;        // this game showed the race screen (so a new game resets it)
      let raceTimers = [];
      let oppSeen = {};            // opponent key -> { n, until, ok, delta, streak } for the ✓/✗ flash
      let scene = null;            // the picture (scenery.js), or null
      let mine = null;             // what my plane shows: { pos, alt, qid } plus this race's { peak, earth (its 3 ranges), firsts (world -> its first mountain) }
      let rivals = {};             // rival key -> { alt, above, fall (tumbling until) }, in the order they showed up
      let answers = 0;             // answer replies so far: a poll sent before the newest one is out of date about me
      let finale = null;           // someone won: { until } keeps the race on screen for the last approach
      let histOpen = false;        // results: the list of all answers is unfolded
      let lastIntensity = null;    // last MUSIC.setIntensity value sent
      let stingerFor = -1;         // gameNo whose win/lose stinger already played
      let expectRace = false;      // host just started a race: an old server would have started a quiz instead
      let lobbyErr = "";           // shown in the lobby (e.g. this server doesn't know Summit Race)
      let typingAt = 0;            // last typing ping sent
      let prog = null, progBusy = false;   // latest race progress body waiting to be sent
      let toast = null;            // { a, until } answer of my previous question
      let endArm = 0, giveArm = 0; // two-click confirms (time armed)
      let lastPass = 0;            // last "whoosh" for an overtake
      // Where the room lives (net.js). LAN: one adapter for good. Online: one per room, null in between.
      let online = false;          // no server.py here, so rooms run between browsers
      let net = window.NET ? window.NET.lan() : null;
      let connecting = null;       // AbortController while an online room is being opened
      let joinCode = opts && typeof opts.joinCode === "string" ? opts.joinCode : "";   // prefilled from a #join- link
      let lostSession = null;      // { code, pid } of an online room whose connection died, to pick up where we left off
      let leaveArm = 0, leaveKey = "", leaveTimer = 0;   // two-click confirm for the online host (time armed, which button)
      let copied = 0, copyTimer = 0;      // "Copied" / "select and copy" note under the share link
      let copyNote = "";

      function savedName() { try { return localStorage.getItem(NAME_KEY) || ""; } catch (e) { return ""; } }
      function saveName(n) { try { localStorage.setItem(NAME_KEY, n); } catch (e) {} }

      function hosting() { return online && !!net && net.kind === "host"; }
      function offlineMsg() { return online ? "The connection to the host dropped. Reconnecting…" : "Can't reach the game server. Retrying…"; }
      function friendly(e) {
        if (online) {
          if (e && e.name === "AbortError") return "The host took too long to answer. Try again.";
          return (e && (e.name === "NetError" || e.status) && e.message) || "Something went wrong. Try again.";
        }
        if (e && e.name === "AbortError") return "The server took too long to answer. Try again.";
        if (e instanceof TypeError) return "Can't reach the game server. Is it still running?";
        return (e && e.message) || "Something went wrong.";
      }

      async function post(path, body) {
        const r = await net.request("POST", path, body, { timeoutMs: POST_TIMEOUT_MS });
        const j = online ? safeReply(r.json) : r.json || {};
        if (!r.ok) { const err = new Error(j.error || "Server error (" + r.status + ")"); err.status = r.status; throw err; }
        return j;
      }

      function sendLeave(s) {
        if (!s || !net) return;
        try { net.request("POST", "/api/leave", s, { keepalive: true }).catch(() => {}); } catch (e) {}
      }
      // Online only: hang up. For the host this closes the room (net.js tells the guests).
      function hangUp() {
        if (connecting) { connecting.abort(); connecting = null; }
        if (!online || !net) return;
        const a = net;
        net = null;
        try { a.close(); } catch (e) {}
      }

      // Replace the screen, keeping keyboard focus on the same control if it is still there.
      function swap(html) {
        const a = document.activeElement;
        let sel = null;
        if (a && root.contains(a) && a.dataset && a.dataset.act) {
          sel = `[data-act="${a.dataset.act}"]` + (a.dataset.v ? `[data-k="${a.dataset.k}"][data-v="${a.dataset.v}"]` : "") + (a.dataset.i ? `[data-i="${a.dataset.i}"]` : "");
        }
        root.innerHTML = html;
        if (sel) { const b = root.querySelector(sel); if (b && !b.disabled) b.focus(); }
      }

      // ---- settings helpers ----------------------------------------------------
      let built = { key: "", data: null };      // the last mix built
      function chapterData() {
        const key = settings.exam ? "exam" + settings.exam : settings.chapters.join();
        if (built.key !== key) built = { key, data: settings.exam ? MIX.exam(settings.exam) : MIX.build(settings.chapters) || api.data };
        return built.data;
      }
      // What the room is told. A mix has no single number: its title says which chapters, and its question ids
      // carry their chapter (chapters.js). An exam works the same way.
      function chapterBody() {
        const one = !settings.exam && settings.chapters.length === 1;
        return { chapter: one ? settings.chapters[0] : null, chapterTitle: String(chapterData().title || "").slice(0, 80) };
      }
      // "Chapter 9", "Chapters 9, 12", "Practice Exam 4" or "" from a room's state. Rebuilt from the numbers, never shown as sent.
      function chapterLabel(s, short) {
        const ex = typeof s.chapter === "number" ? 0 : MIX.examOf(s.chapterTitle);
        if (ex) return esc(short ? window.EXAMS[ex].short : window.EXAMS[ex].title);
        const nums = typeof s.chapter === "number" ? [s.chapter] : MIX.parse(s.chapterTitle);
        return !nums.length ? "" : esc(short ? "Ch " + MIX.ranges(nums) : MIX.label(nums));
      }
      function secsNow() { return settings.secsBy[settings.game] || SECS_DEFAULT.quiz; }
      function poolSize() { return Math.min(MAX_QUESTIONS, eligible(chapterData(), settings.game).length); }
      function countNow() { const n = poolSize(); return settings.count === "all" ? n : Math.min(Number(settings.count) || 10, n); }
      function isRaceSet() { return settings.game === "race"; }
      function settingsBody(sess) {
        const b = { ...sess, game: settings.game, ...chapterBody(), count: countNow() };
        if (isRaceSet()) b.peak = settings.peak; else b.secs = secsNow();
        return b;
      }
      // Send the host's choices so the others can see what's next. Serialised so they arrive in order.
      async function pushSettings() {
        if (pushing) { pushDirty = true; return; }
        pushing = true;
        try {
          do {
            pushDirty = false;
            const sess = session;
            if (!alive || !sess || !state || !state.isHost) break;
            try { await post("/api/settings", settingsBody(sess)); } catch (e) { /* older server: no settings endpoint */ }
          } while (pushDirty && alive);
        } finally { pushing = false; }
      }
      // A client that becomes host (created the room, or took over) picks up what the old host chose.
      function adoptNext(n) {
        if (!n || typeof n !== "object") return false;
        if (GAMES.includes(n.game)) settings.game = n.game;
        else if (n.game === "dive") settings.game = "race";      // the synchronized dive is no longer offered
        const chs = typeof n.chapter === "number" ? MIX.clean([n.chapter]) : MIX.parse(n.chapterTitle);
        const ex = typeof n.chapter === "number" ? 0 : MIX.examOf(n.chapterTitle);
        if (ex || chs.length) settings.exam = ex;
        if (chs.length) { settings.chapters = chs; settings.latest = chs[0]; settings.several = chs.length > 1; }
        if (typeof n.secs === "number" && SECS[settings.game] && SECS[settings.game].includes(n.secs)) settings.secsBy[settings.game] = n.secs;
        if (peaksHere.includes(n.peak)) settings.peak = n.peak;
        if (typeof n.count === "number" && n.count > 0) settings.count = n.count >= poolSize() ? "all" : n.count;
        return true;
      }
      function nextLine(n, s) {
        if (!n || typeof n !== "object") {
          return s && KNOWN_GAMES.includes(s.game) ? `Game: ${esc(GAME_NAME[s.game])}` : "";
        }
        const parts = [];
        parts.push(esc(GAME_NAME[n.game] || GAME_NAME.quiz));
        if (typeof n.chapter === "number") parts.push(`Chapter ${esc(n.chapter)}${n.chapterTitle ? ": " + esc(n.chapterTitle) : ""}`);
        else if (chapterLabel(n)) parts.push(chapterLabel(n));
        if (n.game === "race") {
          parts.push("Peak " + esc(peakName(typeof n.peak === "number" ? n.peak : PEAK_DEFAULT)));
        } else {
          if (typeof n.count === "number") parts.push(`${esc(n.count)} question${n.count === 1 ? "" : "s"}`);
          if (typeof n.secs === "number") parts.push(`${esc(n.secs)}s each`);
        }
        return "Next: " + parts.join(" · ");
      }

      // ---- 1. Is the LAN server here? ---------------------------------------
      root.innerHTML = `<div class="px-panel vs-panel"><p class="vs-muted">Looking for the game server…</p></div>`;
      const ctrl = new AbortController();
      (net ? net.request("GET", "/api/info", null, { signal: ctrl.signal, timeoutMs: 2500 }) : Promise.reject(new Error("net.js missing")))
        .then(r => {
          if (!alive) return;
          const j = r.ok ? r.json : null;
          if (j && j.ok === true) { readInfo(j); showEntry(); } else showNoServer();
        })
        .catch(() => { if (alive) showNoServer(); });
      function readInfo(j) {
        lanUrl = typeof j.lanUrl === "string" ? j.lanUrl : location.origin + "/";
        peaksHere = PEAKS.filter(p => p !== SPACE_PEAK || (Array.isArray(j.peaks) && j.peaks.includes(p)));
        if (!peaksHere.includes(settings.peak)) settings.peak = PEAK_DEFAULT;
      }

      // No server.py behind this page: play online instead.
      function showNoServer() {
        if (!alive) return;
        online = true;
        net = null;
        if (window.NET && window.RoomEngine) { showEntry(); return; }
        root.innerHTML = `
          <div class="px-panel vs-panel">
            <h2 class="px-title">${esc(TITLE)}</h2>
            <p class="vs-muted">Part of the game didn't load, so online rooms aren't available. Reload the page to try again, or play on one Wi-Fi:</p>
            ${lanHelp(TITLE)}
            <div class="vs-row"><button class="px-btn vs-btn alt" data-act="home">Back to modes</button></div>
          </div>`;
      }

      // ---- 2. Name + create / join -------------------------------------------
      function showEntry(err) {
        stopPolling();
        hangUp();
        clearTimeout(leaveTimer); if (leaveUndo) leaveUndo();
        copied = 0;
        session = null; state = null; lastKey = ""; pending = null; offline = false; starting = false;
        hostSettled = false; dive = null;
        resetRace(); stopScene(); root.classList.remove("vs-wide");
        if (!alive) return;
        setMusic(0);
        const blurb = exam
          ? `Summit Race on ${window.EXAMS[exam].title}: type the answer (+300 ft), crack the key word (+200 ft), or pick from exam-style choices (+100 ft). A miss drops your plane back to the start (in the 10,000 ft space race, only to the start of the world you are in). First to the peak wins. You see everyone's progress live, but never what they type.`
          : defaultGame === "race"
          ? "Summit Race: Gene Dive against classmates, plus a biplane race: every right answer flies past one more mountain. Each question is the same Gene Dive you know: recall it from memory (+300 ft), crack the key word in the letter lab (+200 ft), or pick from four (+100 ft). A miss drops your plane back to the start (in the 10,000 ft space race, only to the start of the world you are in). First to the peak wins. You see everyone's progress live, but never what they type."
          : "Everyone answers the same concept-check question at the same time. A right answer is worth 100 points plus up to 100 more for speed, and a streak adds a small bonus.";
        if (online) { showOnlineEntry(blurb, err); return; }
        root.innerHTML = `
          <div class="px-panel vs-panel">
            <h2 class="px-title">${esc(TITLE)}</h2>
            <p class="vs-muted">${esc(blurb)}</p>
            <div class="vs-row"><span class="vs-label">Your name</span><input type="text" id="vsName" maxlength="16" placeholder="e.g. Sam" value="${esc(savedName())}"></div>
            <div class="vs-row"><button class="px-btn vs-btn" data-act="create">Create a room</button></div>
            <div class="vs-row"><span class="vs-label">Or join</span><input type="text" id="vsCode" class="vs-code-in" maxlength="4" placeholder="CODE" autocomplete="off"><button class="px-btn vs-btn alt" data-act="join">Join</button></div>
            <div class="vs-err" id="vsErr">${esc(err || "")}</div>
            <p class="vs-muted">Others on this Wi-Fi open <span class="vs-url">${esc(lanUrl)}</span></p>
          </div>`;
        const code = root.querySelector("#vsCode");
        code.addEventListener("keydown", e => { if (e.key === "Enter") act("join"); });
      }

      // err: a message, or a net.js error (which may carry a link to the game's own site)
      function showOnlineEntry(blurb, err) {
        const msg = err && typeof err === "object" ? friendly(err) : err || "";
        const link = err && typeof err === "object" && err.link === window.NET.SITE ? ` <a href="${esc(err.link)}" target="_blank" rel="noopener">${esc(err.link)}</a>` : "";
        root.innerHTML = `
          <div class="px-panel vs-panel">
            <h2 class="px-title">${esc(TITLE)}</h2>
            <p class="vs-muted">${esc(blurb)}</p>
            <div class="vs-row"><span class="vs-label">Your name</span><input type="text" id="vsName" maxlength="16" placeholder="e.g. Sam" value="${esc(savedName())}"></div>
            <div class="vs-row"><button class="px-btn vs-btn${joinCode ? " alt" : ""}" data-act="create">Create a room</button></div>
            <div class="vs-row"><span class="vs-label">Or join</span><input type="text" id="vsCode" class="vs-code-in six" maxlength="6" placeholder="CODE" aria-label="6-letter room code" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(joinCode)}"><button class="px-btn vs-btn${joinCode ? "" : " alt"}" data-act="join">Join</button></div>
            <div class="vs-err" id="vsErr" role="alert">${esc(msg)}${link}</div>
            <div class="vs-note">
              <p>Play with friends anywhere. The room runs in the host's browser, so the host has to keep this tab open.</p>
              <p>Players' browsers connect directly, so people in a room can see each other's IP address. Play with people you know.</p>
            </div>
            <details class="vs-lan"><summary>No internet? Host on one Wi-Fi instead</summary>
              ${lanHelp(TITLE)}
            </details>
          </div>`;
        // preventDefault: the same Enter would otherwise press the Cancel button that takes the focus
        const enterJoins = e => { if (e.key === "Enter") { e.preventDefault(); if (!e.repeat) act("join"); } };
        root.querySelector("#vsCode").addEventListener("keydown", enterJoins);
        // From a shared link the code is already there, so Enter after the name joins too.
        if (joinCode) root.querySelector("#vsName").addEventListener("keydown", enterJoins);
      }

      function showConnecting(title, note) {
        root.innerHTML = `
          <div class="px-panel vs-panel">
            <h2 class="px-title">${esc(title)}</h2>
            <p class="vs-muted" role="status">${esc(note)}</p>
            <div class="vs-row"><button class="px-btn vs-btn alt" data-act="cancel">Cancel</button></div>
          </div>`;
        const b = root.querySelector('[data-act="cancel"]');
        if (b) b.focus();
      }

      // Online create / join: open the connection first, then the same create / join request as on LAN.
      async function enterOnline(code) {
        if (connecting || session) return;
        const name = nameValue();
        const ctl = connecting = new AbortController();
        const mine = () => alive && connecting === ctl;
        let a = null;
        if (code) joinCode = code;
        showConnecting(code ? "Connecting to " + code : "Opening a room", code ? "Finding the host's browser. This can take up to 30 seconds." : "Getting a room code…");
        try {
          a = code ? await window.NET.joinOnline(code, { signal: ctl.signal }) : await window.NET.hostOnline({ signal: ctl.signal });
          if (!mine()) { a.close(); return; }
          // Same room as the one whose connection just died: take our old seat back if the host still has it.
          let pid = "";
          const old = lostSession;
          lostSession = null;
          if (code && old && old.code === code) {
            const r = await a.request("GET", "/api/state", { code, pid: old.pid }, { timeoutMs: POST_TIMEOUT_MS, signal: ctl.signal });
            if (r.ok) pid = old.pid;
          }
          if (!pid) {
            const r = await a.request("POST", code ? "/api/join" : "/api/create", code ? { code, name } : { name }, { timeoutMs: POST_TIMEOUT_MS, signal: ctl.signal });
            const j = safeReply(r.json);
            if (!r.ok || !j.pid) { const e = new Error(j.error || "The host's game gave an answer this page doesn't understand."); e.status = r.status; throw e; }
            pid = j.pid;
          }
          if (!mine()) { a.request("POST", "/api/leave", { code: a.code, pid }, {}).catch(() => {}); a.close(); return; }
          connecting = null;
          net = a;
          const sess = beginSession(a.code, pid);
          a.onClosed(info => {
            if (!alive || session !== sess) return;
            if (info.reason === "lost") lostSession = { code: sess.code, pid: sess.pid };
            else forgetCode();
            showEntry(info.message);
          });
          if (session === sess) startPolling();
        } catch (e) {
          if (a) a.close();
          if (!mine()) return;          // cancelled, or left the mode
          connecting = null;
          showEntry(e);
        }
      }

      // Done with that room. Also drop its #join- link, or opening the same link again here would do nothing.
      function forgetCode() {
        joinCode = "";
        if (/^#join-/i.test(location.hash)) try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
      }

      function nameValue() {
        const n = (root.querySelector("#vsName") || {}).value || "";
        const clean = n.trim().slice(0, 16);
        if (clean) saveName(clean);
        return clean || "Player";
      }

      function beginSession(code, pid) {
        session = { code, pid };
        recorded = new Set(); firstQ = null; prevStatus = ""; pending = null; offline = false; lastPhase = ""; lastTick = "";
        hostSettled = false; dive = null; gameNo++; resetRace(); lobbyErr = ""; expectRace = false;
        return session;
      }

      async function enter(path, body) {
        if (entering || session) return;          // ignore double clicks / create-then-join
        entering = true;
        root.querySelectorAll('[data-act="create"],[data-act="join"]').forEach(b => { b.disabled = true; });
        try {
          const j = await post(path, body);
          try { const r = await net.request("GET", "/api/info", null, { timeoutMs: 2500 }); if (r.ok && r.json) readInfo(r.json); } catch (e) { /* server.py may have been restarted since; not vital */ }
          if (!alive) { sendLeave({ code: j.code, pid: j.pid }); return; }   // user left the mode meanwhile
          beginSession(j.code, j.pid);
          startPolling();
        } catch (e) {
          if (!alive) return;
          const errEl = root.querySelector("#vsErr");
          if (errEl) errEl.textContent = friendly(e);
          root.querySelectorAll('[data-act="create"],[data-act="join"]').forEach(b => { b.disabled = false; });
        } finally { entering = false; }
      }

      // ---- 3. Polling + rendering --------------------------------------------
      function startPolling() {
        stopPolling();
        if (!alive) return;
        poll(); pollTimer = setInterval(poll, 400); barTimer = setInterval(drawBar, 100);
      }
      function stopPolling() {
        clearInterval(pollTimer); clearInterval(barTimer); pollTimer = barTimer = null;
        if (inFlight) { inFlight.abort(); inFlight = null; }
      }

      async function poll() {
        if (!alive || !session || inFlight) return;
        const sess = session;
        const c = new AbortController();
        inFlight = c;
        const seen = answers;
        try {
          const r = await net.request("GET", "/api/state", sess, { signal: c.signal, timeoutMs: POLL_TIMEOUT_MS });
          if (!alive || session !== sess) return;  // left, or switched rooms, while this was in flight
          if (r.status === 404 || r.status === 403) { showEntry(online ? "You are no longer in that room. Join again if it is still open." : (r.json && r.json.error) || "Lost the room."); return; }
          const j = online ? safeState(r.json, sess.code) : r.json;
          if (!r.ok || !j || !Array.isArray(j.players)) throw new Error("bad response");
          if (offline) {                       // back online: redraw to clear the retry note
            offline = false; lastKey = "";
            const f = root.querySelector(".rc-foot"); if (f) f._k = "";
          }
          onState(j, seen !== answers);
        } catch (e) {
          if (alive && session === sess) {
            offline = true;
            setNote(offlineMsg(), true);
          }
        } finally {
          if (inFlight === c) inFlight = null;
        }
      }

      function isDive(s) { return !!s && s.game === "dive"; }

      // stale: asked for before my newest answer was in, so it may still show me one question back.
      function onState(j, stale) {
        // A new game started (Play again, or a restart straight from the results): forget the old one.
        if (j.status === "lobby" || (prevStatus === "done" && j.status !== "done") || (!stale && restarted(j))) {
          if (recorded.size || firstQ !== null || dive || raceSeen) gameNo++;
          recorded = new Set(); firstQ = null; dive = null;
          for (const k in diveCache) delete diveCache[k];
          if (raceSeen) resetRace();
        }
        // The host asked for a race but an older server.py (no "race") started a quick quiz instead.
        if (expectRace && (j.status === "racing" || j.game === "race")) expectRace = false;
        else if (expectRace && j.isHost && (j.status === "question" || j.status === "reveal") && j.game !== "race") {
          expectRace = false;
          lobbyErr = "This game server is an older version that doesn't know Summit Race, so it started a quick quiz instead. Restart server.py from the latest ch17-study folder, or pick Quick quiz.";
          const sess = session;
          post("/api/lobby", sess).catch(() => {}).then(() => { if (session === sess && alive) poll(); });
        }
        // Sounds on phase changes (presentation only).
        const phase = j.status + ":" + j.qi;
        if (phase !== lastPhase) {
          if (j.status === "question") sfx("whoosh");
          else if (j.status === "reveal" && lastPhase !== "") {
            if (isDive(j)) {
              // Recall / letter-lab solves already got their sound; picks are graded by the server.
              const m = j.myAnswer;
              if (m && m.step === 3) sfx(m.correct ? "correct" : "wrong");
              else if (!m && played(j.qi)) sfx("wrong");
            } else if (j.myAnswer) sfx(j.myAnswer.correct ? "correct" : "wrong");
            else if (played(j.qi)) sfx("wrong");
          } else if (j.status === "done" && (prevStatus === "reveal" || prevStatus === "question")) sfx("fanfare");
          lastPhase = phase;
        }
        // Host hand-off / room creation: adopt the room's "next" settings, or publish ours.
        if (!j.isHost) hostSettled = false;
        else if (!hostSettled && (j.status === "lobby" || j.status === "done")) {
          hostSettled = true;
          if (!adoptNext(j.next)) { state = j; pushSettings(); }
        }
        prevStatus = j.status;
        if (j.status === "question" && firstQ === null) firstQ = j.qi;
        if (j.status === "question" && openQ.k !== questionKey(j)) { openQ = { k: questionKey(j), at: Date.now() }; sent = null; }
        if (pending && (j.status !== "question" || j.qi !== pending.qi || j.myAnswer)) pending = null;
        state = j;
        if (typeof j.remainingMs === "number") {
          deadline = performance.now() + j.remainingMs;
          phaseMs = j.status === "question" ? j.secs * 1000 : Math.max(REVEAL_MS, j.remainingMs);
        }
        if (j.status === "question" && isDive(j) && j.question) ensureDive(j);
        maybeRecord(j);
        if (!stale && mine && !(race && race.pending)) syncMine(j);
        render();
      }

      function maybeRecord(s) {
        if (s.status !== "reveal" || !s.question || recorded.has(s.qi)) return;
        // Only count questions this player actually saw (not ones that were already open or over when they joined).
        if (!played(s.qi) && !s.myAnswer) return;
        recorded.add(s.qi);
        const mine = s.myAnswer;
        // Games from before chapters existed carry no chapter number; record nothing rather than guess.
        if (typeof s.chapter !== "number" && !MIX.find(s.question.qid)) return;
        const correct = online && !hosting() ? checkedResult(s) : !!(mine && mine.correct);
        if (correct !== null) record(s.question, correct, s.chapter);
      }

      // Someone else's browser must not write this player's saved progress: grade what was really answered here
      // against this page's own data. null = don't record (nothing was answered, or it flashed by).
      const MIN_OPEN_MS = 5000;
      function questionKey(s) { return gameNo + "|" + s.qi + "|" + (s.question ? s.question.qid : ""); }
      function ownGrade(local, step, text) { return step === 1 || step === 2 || (step !== 0 && text === MIX.right(local)); }
      function checkedResult(s) {
        const local = localQ(s.chapter, s.question);
        if (!local || openQ.k !== questionKey(s)) return null;
        const was = openQ, mine = sent;
        openQ = { k: "", at: 0 }; sent = null;       // one result per question shown
        if (s.myAnswer) return mine ? ownGrade(local, mine.step, mine.text) : null;
        return Date.now() - was.at >= MIN_OPEN_MS ? false : null;
      }

      // Online, only questions this page really has count toward saved progress.
      function record(q, correct, chapter) {
        if (online && !localQ(chapter, q)) return;
        try { api.record(q.qid, correct, chapter); } catch (e) {}
      }

      function setNote(msg, withLeave) {
        const n = root.querySelector("#vsNote");
        if (!n) return;
        n.textContent = msg;
        if (withLeave && !root.querySelector('[data-act="leave"]')) {
          const b = document.createElement("button");
          b.className = "px-btn vs-btn alt vs-note-btn"; b.dataset.act = "leave"; b.textContent = leaveLabel("Leave room");
          n.appendChild(document.createTextNode(" ")); n.appendChild(b);
        }
      }

      function drawBar() {
        const bar = root.querySelector(".vs-timer span");
        if (!bar) return;
        const left = Math.max(0, deadline - performance.now());
        // Chunky: the bar drops one 5% segment at a time.
        bar.style.width = Math.min(100, Math.ceil((left / phaseMs) * 20) * 5) + "%";
        const secs = Math.ceil(left / 1000);
        const isQ = !!(state && state.status === "question");
        const tb = bar.parentNode;
        if (tb) tb.classList.toggle("low", isQ && secs <= 3);
        if (isQ && secs >= 1 && secs <= 3) {
          const tk = state.qi + ":" + secs;
          if (tk !== lastTick) { lastTick = tk; sfx("tick"); }
        }
        const s = root.querySelector("#vsSecs");
        if (s) s.textContent = (state && state.status === "reveal" ? "Next in " : "") + secs + "s";
      }

      function played(qi) { return firstQ !== null && qi >= firstQ; }

      function myAnswerFor(s) {
        if (s.myAnswer) return s.myAnswer;
        if (!(pending && s.status === "question" && pending.qi === s.qi)) return null;
        return "step" in pending ? { step: pending.step, choice: pending.choice } : { choice: pending.choice };
      }

      function render() {
        const s = state;
        if (!s || !alive) return;
        if (s.status === "racing") { renderRace(s); return; }
        if (holdFinale(s)) return;
        const raceOver = !!scene || root.classList.contains("vs-wide");
        if (raceOver) { stopScene(); root.classList.remove("vs-wide"); lastKey = ""; }
        setMusic(s.status === "question" || s.status === "reveal" ? 1 : 0);   // in-game music, calm between rounds
        const key = JSON.stringify([s.status, s.qi, s.isHost, s.game || "", s.next || null, myAnswerFor(s),
          s.players.map(p => [p.name, p.score, p.answered, p.away, p.host, p.me, p.stage == null ? null : p.stage, p.alt, p.solved, p.misses, p.winner]),
          settings, starting, dive ? [dive.id, dive.stage] : 0, s.winner || "", s.peak || 0, Array.isArray(s.results) ? s.results.length : -1, lobbyErr, hosting() && net.reachable]);
        if (key === lastKey) return;
        lastKey = key;
        if (s.status === "lobby") renderLobby(s);
        else if (s.status === "question") { if (isDive(s) && dive) renderDive(s); else renderQuestion(s); }
        else if (s.status === "reveal") { if (isDive(s)) renderDiveReveal(s); else renderReveal(s); }
        else if (s.status === "done" && s.game === "race") renderRaceDone(s);
        else if (s.status === "done") renderDone(s);
        else renderUnknown(s);
        if (raceOver) window.scrollTo(0, 0);      // the results start with who won; later redraws stay where they are
        drawBar();
      }

      function stepTag(st) {
        return STEP_NAME[st] != null ? `<span class="vs-tag s${esc(st)}">${esc(STEP_NAME[st])}</span>` : "";
      }

      function playerList(s, withLast) {
        const dv = isDive(s);
        return `<ul class="vs-players">${s.players.map((p, i) => {
          const last = withLast && p.last && typeof p.last === "object" ? p.last : null;
          let lastHtml = "";
          if (last) {
            const tag = dv ? stepTag(last.step) : "";
            lastHtml = last.correct ? `${tag}<span class="vs-ok">+${Number(last.pts) || 0}</span>`
              : dv && last.step === 0 ? tag : `${dv && last.step === 3 ? '<span class="vs-tag s3">Wrong pick</span>' : tag}<span class="vs-no">✗</span>`;
          }
          return `
          <li class="${p.me ? "me" : ""}">
            <span class="vs-rank">${i + 1}</span>${plane(p.name)}
            <span class="vs-pname">${esc(p.name)}</span>
            ${p.host ? '<span class="vs-tag">host</span>' : ""}
            ${p.me ? '<span class="vs-tag">you</span>' : ""}
            ${p.away ? '<span class="vs-tag">away</span>' : ""}
            ${lastHtml}
            ${withLast && p.last === null ? '<span class="vs-no">no answer</span>' : ""}
            <span class="vs-score">${esc(p.score)}</span>
          </li>`;
        }).join("")}</ul>`;
      }

      function seg(name, opts, cur, label) {
        return `<span class="vs-seg">${opts.map(o => `<button data-act="set" data-k="${name}" data-v="${esc(o)}" class="${String(o) === String(cur) ? "on" : ""}" aria-pressed="${String(o) === String(cur)}">${esc(label ? label(o) : o)}</button>`).join("")}</span>`;
      }

      function chapterChips() {
        const nums = Object.keys(window.CHAPTERS || {}).map(Number).filter(n => !isNaN(n)).sort((a, b) => a - b);
        const on = n => settings.chapters.includes(n);
        return `<span class="vs-chs">${nums.map(n => `<button data-act="set" data-k="chapter" data-v="${n}" class="${on(n) ? "on" : ""}" aria-pressed="${on(n)}" title="Chapter ${n}: ${esc(window.CHAPTERS[n].title)}">${n}</button>`).join("")}</span>`;
      }

      // Game type, chapter, count and seconds: shared by the lobby and the results screen.
      function hostControls() {
        const data = chapterData();
        const pool = poolSize();
        const counts = [5, 10, 20].filter(n => n < pool).concat(["all"]);
        const curCount = settings.count === "all" || Number(settings.count) >= pool ? "all" : settings.count;
        const isRace = settings.game === "race";
        const left = data.questions.length - eligible(data, settings.game).length;
        return `
          <div class="vs-row"><span class="vs-label">Game</span>${seg("game", GAMES, settings.game, g => GAME_NAME[g])}</div>
          <div class="vs-row"><span class="vs-label">Study</span>${seg("exam", [0].concat(Object.keys(window.EXAMS || {}).map(Number)), settings.exam, n => n ? window.EXAMS[n].title : "Chapters")}</div>
          ${settings.exam ? `<div class="vs-row"><span class="vs-label"></span><span class="vs-chtitle">${pool < data.questions.length ? `${esc(pool)} of ${data.questions.length}` : esc(pool)} exam questions, ${esc(data.scope)}</span></div>` : `
          <div class="vs-row"><span class="vs-label">${settings.several ? "Chapters" : "Chapter"}</span>${chapterChips()}</div>
          <div class="vs-row"><span class="vs-label"></span><span class="vs-seg"><button data-act="set" data-k="several" data-v="toggle" class="${settings.several ? "on" : ""}" aria-pressed="${settings.several}">Pick several</button><button data-act="set" data-k="several" data-v="all">All</button></span></div>
          <div class="vs-row"><span class="vs-label"></span><span class="vs-chtitle">${data.nums ? esc(data.title) : `Chapter ${esc(settings.chapters[0])}: ${esc(data.title)}`}</span></div>`}
          ${isRace ? `
          <div class="vs-row"><span class="vs-label">Peak</span>${seg("peak", peaksHere, settings.peak, peakName)}</div>
          ${peaksHere.includes(SPACE_PEAK) ? "" : '<p class="vs-muted">There is also a 10,000 ft space race. To get it, restart server.py on the host computer.</p>'}
          <p class="vs-muted">Gene Dive on ${data.exam ? `${pool < data.questions.length ? esc(pool) : "all " + esc(pool)} questions of ${esc(data.title)}` : data.nums ? `${esc(pool)} questions mixed from these chapters` : `all ${esc(pool)} questions of this chapter`}, cycling until someone reaches the peak. Recall +300 ft, letter lab +200 ft, pick +100 ft, and one golden question climbs double. ${settings.peak === SPACE_PEAK
            ? "You fly from Earth into space, then past the Moon and Mars to Titan. A miss drops you back to the start of the world you are in, never further. This is a long race: plan on about 35 right answers, or more if you use the clues."
            : "A miss drops you back to the start."}</p>`
          : `
          <div class="vs-row"><span class="vs-label">Questions</span>${seg("count", counts, curCount, o => o === "all" ? `${pool < data.questions.length ? "Max" : "All"} (${pool})` : o)}</div>
          <div class="vs-row"><span class="vs-label">Seconds each</span>${seg("secs", SECS[settings.game] || SECS.quiz, secsNow())}</div>`}
          ${(settings.game === "dive" || isRace) && left > 0 ? `<p class="vs-muted">${left} question${left === 1 ? "" : "s"} in ${data.nums ? "these chapters" : "this chapter"} can't be played as a dive and ${left === 1 ? "is" : "are"} left out.</p>` : ""}`;
      }

      // Online lobby: the link friends open, and who has to stay.
      function shareLink(code) {
        const here = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : window.NET.SITE;
        return here + "#join-" + code;
      }
      function copyStatus() { return copied && Date.now() - copied < 4000 ? copyNote : ""; }
      function shareHtml(s) {
        return `
            <div class="vs-row"><input type="text" class="vs-share" id="vsLink" readonly aria-label="Link to this room" value="${esc(shareLink(s.code))}"><button class="px-btn vs-btn alt" data-act="copy">Copy link</button></div>
            <p class="vs-muted" id="vsCopied" role="status" style="min-height:1.5em;margin:6px 0 0">${esc(copyStatus())}</p>
            <p class="vs-muted">Send the link to your friends. They can also open the game, choose any multiplayer game, and type the code.</p>
            ${hosting() ? `<div class="vs-note"><p>Keep this tab open. The room runs in your browser, so it closes for everyone if you leave or reload.</p>${net.reachable ? "" : "<p>The matchmaking service dropped. Everyone here can keep playing, but new players can't join until it reconnects.</p>"}</div>` : ""}`;
      }
      function copyLink() {
        if (!session) return;
        const link = shareLink(session.code);
        const say = msg => {
          if (!alive) return;
          copied = Date.now(); copyNote = msg;
          const n = root.querySelector("#vsCopied");
          if (n) n.textContent = msg;
          clearTimeout(copyTimer);
          copyTimer = setTimeout(() => { const el = root.querySelector("#vsCopied"); if (el) el.textContent = copyStatus(); }, 4100);
        };
        const byHand = () => {          // no clipboard access: try the old way, else leave the link selected
          const inp = root.querySelector("#vsLink");
          let ok = false;
          if (inp) { try { inp.focus(); inp.select(); ok = document.execCommand("copy"); } catch (e) { ok = false; } }
          say(ok ? "Link copied." : "Couldn't copy it for you. The link is selected, so copy it yourself.");
        };
        let p = null;
        try { p = navigator.clipboard && navigator.clipboard.writeText(link); } catch (e) { p = null; }
        if (p && typeof p.then === "function") p.then(() => say("Link copied."), byHand); else byHand();
      }

      // ---- leaving as the online host closes the room for everyone: ask once more ----
      const LEAVE_ASK = "Sure? Ends the room for all";
      let leaveUndo = null;
      function leaveArmed(key) { return hosting() && leaveKey === key && Date.now() - leaveArm < 3000; }
      function leaveLabel(base, key) { return leaveArmed(key || "leave") ? LEAVE_ASK : base; }
      // True if this click may go ahead; the first click of an online host only changes the button.
      function confirmLeave(btn) {
        const key = (btn && ((btn.dataset && btn.dataset.act) || btn.id)) || "leave";
        if (!hosting() || !session) return true;
        if (leaveArmed(key)) return Date.now() - leaveArm > 400;    // a double click is still the first click
        const base = btn && btn.textContent;
        clearTimeout(leaveTimer);
        if (leaveUndo) leaveUndo();               // another button was armed: put its label back
        leaveArm = Date.now(); leaveKey = key;
        const ask = key === "homeBtn" ? "End room?" : LEAVE_ASK;   // the page header is narrow on phones
        if (btn) btn.textContent = ask;
        leaveUndo = () => { leaveUndo = null; leaveArm = 0; leaveKey = ""; if (btn && btn.textContent === ask) btn.textContent = base; };
        leaveTimer = setTimeout(() => {
          if (leaveUndo) leaveUndo();
          if (alive && state && session) { lastKey = ""; const f = root.querySelector(".rc-foot"); if (f) f._k = ""; render(); }
        }, 3000);
        return false;
      }

      function renderLobby(s) {
        swap(`
          <div class="px-panel vs-panel">
            <p class="vs-lbl">Room code</p>
            <div class="vs-codebox"><div class="vs-code px-title">${esc(s.code)}</div>${plane(s.code)}</div>
            ${online ? shareHtml(s) : `<p class="vs-muted">Others on this Wi-Fi open <span class="vs-url">${esc(s.lanUrl)}</span>, choose any multiplayer game, and enter the code.</p>`}
          </div>
          <div class="px-panel vs-panel">
            <p class="vs-lbl">Pilots (${s.players.length})</p>
            ${playerList(s, false)}
            ${s.isHost ? `
              ${hostControls()}
              <div class="vs-row"><button class="px-btn vs-btn" data-act="start" ${starting ? "disabled" : ""}>${starting ? "Starting…" : "Start game"}</button><button class="px-btn vs-btn alt" data-act="leave">${leaveLabel("Leave")}</button></div>
              ${s.players.length < 2 ? '<p class="vs-muted">Waiting for someone to join. You can also start alone to practice.</p>' : ""}`
            : `${nextLine(s.next, s) ? `<p class="vs-next">${nextLine(s.next, s)}</p>` : ""}
              <p class="vs-muted">Waiting for the host to start…</p><div class="vs-row"><button class="px-btn vs-btn alt" data-act="leave">${leaveLabel("Leave")}</button></div>`}
            <div class="vs-err" id="vsErr">${esc(lobbyErr)}</div>
            <div class="vs-muted" id="vsNote"></div>
          </div>`);
      }

      function header(s) {
        return `<div class="vs-top"><span>Question ${Number(s.qi) + 1} / ${Number(s.count)}</span><span id="vsSecs"></span><span>${isDive(s) ? "Gene Dive · " : ""}${chapterLabel(s, true) ? chapterLabel(s, true) + " · " : ""}Room ${esc(s.code)}</span></div>
          <div class="vs-timer ${s.status === "reveal" ? "reveal" : ""}"><span></span></div>`;
      }

      function renderQuestion(s) {
        const q = s.question, mine = myAnswerFor(s);
        swap(`
          <div class="px-panel vs-panel">
            ${header(s)}
            <p class="vs-q">${esc(q.q)}</p>
            ${MIX.fig(localQ(s.chapter, q))}
            <div class="vs-choices">${q.choices.map((c, i) => `
              <button class="vs-choice ${mine && mine.choice === i ? "picked" : ""}" data-act="answer" data-i="${i}" ${mine ? "disabled" : ""}>
                <span class="vs-k">${i + 1}</span><span>${esc(c)}</span></button>`).join("")}</div>
            <div class="vs-dots">${s.players.map(p => `<span class="vs-dot ${p.answered ? "in" : ""}">${plane(p.name)}${esc(p.name)}${p.answered ? " ✓" : ""}</span>`).join("")}</div>
            <div class="vs-muted" id="vsNote">${mine ? "Locked in. Waiting for the others…" : `Press 1–${Math.min(q.choices.length, 9)} or tap an answer.`}</div>
          </div>`);
      }

      function renderReveal(s) {
        const q = s.question, mine = s.myAnswer;
        const verdict = mine ? (mine.correct ? `<span class="vs-ok">Right! +${Number(mine.pts) || 0}</span>` : '<span class="vs-no">Not quite.</span>')
          : played(s.qi) ? '<span class="vs-no">Time ran out.</span>' : '<span class="vs-muted">You joined after this question started.</span>';
        swap(`
          <div class="px-panel vs-panel">
            ${header(s)}
            <p class="vs-q">${esc(q.q)}</p>
            ${MIX.fig(localQ(s.chapter, q))}
            <div class="vs-choices">${q.choices.map((c, i) => `
              <button class="vs-choice ${i === q.correct ? "right" : ""} ${mine && mine.choice === i && i !== q.correct ? "wrong" : ""}" disabled>
                <span class="vs-k">${i + 1}</span><span>${esc(c)}</span></button>`).join("")}</div>
            <div class="vs-answer"><strong>${verdict}</strong><br>${esc(q.a)}</div>
          </div>
          <div class="px-panel vs-panel"><p class="vs-lbl">Scores</p>${playerList(s, true)}<div class="vs-muted" id="vsNote">${s.qi + 1 >= s.count ? "Final results in a moment…" : "Next question in a moment…"}</div></div>`);
      }

      // ---- Gene Dive: recall -> letter lab -> pick ------------------------------
      function gd() { return window.GeneDive || null; }

      // Word, clue and grading data for the current question. Recall is graded with this
      // client's own chapter data when it matches (full keyword lists), else with what the server sent.
      function diveInfo(s) {
        const q = s.question || {};
        const local = localQ(s.chapter, q);
        const w = String((typeof q.word === "string" && q.word) || (local && local.word) || "").toUpperCase();
        const clue = typeof q.clue === "string" ? q.clue : local && typeof local.clue === "string" ? local.clue : "";
        const kws = local && Array.isArray(local.keywords) ? local.keywords : Array.isArray(q.keywords) ? q.keywords : [];
        const grade = {
          keywords: kws.filter(k => typeof k === "string" && k.trim()),
          reject: local ? local.reject : typeof q.reject === "string" ? q.reject : null
        };
        return { word: /^[A-Z]{3,11}$/.test(w) ? w : "", clue, grade };
      }

      function ensureDive(s) {
        const q = s.question;
        const id = gameNo + "|" + s.qi + "|" + q.qid + "|" + (Array.isArray(q.choices) ? q.choices.join("\u0001") : "");
        if (dive && dive.id === id) return;
        const info = diveInfo(s);
        dive = { id, qi: s.qi, stage: 1, typed: "", msg: "", info, lt: { guesses: [], current: "", keys: {}, locked: false, flipRow: -1 }, solvedNote: "" };
        diveCache[s.qi] = { word: info.word, clue: info.clue };
        if (!s.myAnswer) postProgress(1);
      }

      function postProgress(stage) {
        const sess = session, s = state;
        if (!sess || !s || s.status !== "question") return;
        post("/api/progress", { ...sess, qi: s.qi, stage }).catch(() => { /* older server, or the round just closed */ });
      }

      function setStage(n, msg) {
        if (!dive || !state || state.status !== "question" || myAnswerFor(state)) return;
        if (n === 2 && (!dive.info.word || !gd())) { n = 3; msg = "No letter clue for this one. Pick the right answer."; }
        if (n <= dive.stage) return;
        dive.stage = n;
        dive.msg = msg || "";
        sfx("hint");
        postProgress(n);
        lastKey = ""; render();
      }

      function clueHtml(info, filled) {
        const w = info.word, c = info.clue || "";
        if (!c) return w && filled ? `<b>${esc(w)}</b>` : "";
        const blank = filled ? `<b>${esc(w)}</b>` : `<b>${Array(w.length).fill("_").join(" ")}</b>`;
        return c.indexOf("___") >= 0 ? esc(c).replace("___", blank) : esc(c) + (filled && w ? ` → <b>${esc(w)}</b>` : w ? ` <span class="vs-muted">(${w.length} letters)</span>` : "");
      }

      function stageChip(p) {
        if (p.answered) return { cls: "ok", label: "✓" };
        if (p.stage === 1 || p.stage === 2 || p.stage === 3) return { cls: "s" + p.stage, label: STEP_NAME[p.stage] };
        return { cls: "", label: "…" };
      }
      function chipsHtml(s) {
        return s.players.map(p => { const c = stageChip(p); return `<span class="vs-dot ${c.cls}">${plane(p.name)}${esc(p.name)} <b>${esc(c.label)}</b></span>`; }).join("");
      }

      function ladder(stage, doneAll) {
        return `<div class="vs-ladder">${[1, 2, 3].map(n => `<span class="${doneAll ? "done" : n === stage ? "on" : n < stage ? "done" : ""}">${n}. ${esc(STEP_NAME[n])}</span>`).join("")}</div>`;
      }

      function renderDive(s) {
        const q = s.question, mine = myAnswerFor(s);
        const vk = dive.id + "|" + (mine ? "answered:" + mine.step + (typeof mine.pts === "number" ? ":pts" : "") : "stage:" + dive.stage);
        const box = root.querySelector(".vs-dive");
        const note = mine ? "Waiting for the others…" : dive.stage === 1 ? "Type it from memory for the most points. Wrong tries are free." : dive.stage === 2 ? "Type letters on your keyboard or tap them. Enter checks a guess." : `Press 1–${Math.min(q.choices.length, 9)} or tap an answer.`;
        if (box && box.dataset.vk === vk) {           // same screen: only refresh the live chips (keeps typed text)
          const chips = root.querySelector("#vsChips");
          if (chips) chips.innerHTML = chipsHtml(s);
          if (!offline) { const n = root.querySelector("#vsNote"); if (n && n.textContent !== note) n.textContent = note; }
          return;
        }
        let body = "";
        if (mine) {
          const st = mine.step;
          const pts = typeof mine.pts === "number" ? ` +${mine.pts}` : "";
          const title = st === 1 ? "Deep recall!" + pts : st === 2 ? "Cracked it!" + pts : st === 3 ? "Locked in" : "Gave up";
          const line = st === 1 ? (dive.solvedNote || "You answered from memory.")
            : st === 2 ? `You found the key word <b>${esc(dive.info.word)}</b> in the letter lab.`
            : st === 3 ? `You picked answer ${Number(mine.choice) + 1}. It's graded at the reveal.`
            : "No points this time. The answer shows in a moment.";
          body = `${ladder(3, true)}<p class="vs-solved s${esc(st)} vs-pop">${esc(title)}</p><p>${line}</p>`;
        } else if (dive.stage === 1) {
          body = `${ladder(1)}
            <p class="vs-msg" id="vsDiveMsg">${esc(dive.msg)}</p>
            <form class="vs-recall" id="vsRecallForm" autocomplete="off">
              <input type="text" id="vsRecall" placeholder="Type your answer…" aria-label="Your answer" autocapitalize="off" spellcheck="false" maxlength="300" value="${esc(dive.typed)}">
              <div class="vs-row">
                <button class="px-btn vs-btn" type="submit">Check</button>
                <button class="px-btn vs-btn alt" type="button" data-act="stuck">I'm stuck</button>
                <button class="px-btn vs-btn ghosty" type="button" data-act="giveup">Give up</button>
              </div>
            </form>`;
        } else if (dive.stage === 2) {
          body = `${ladder(2)}
            <p class="vs-msg" id="vsDiveMsg">${esc(dive.msg)}</p>
            <div id="vsLab"></div>
            <div class="vs-row">
              <button class="px-btn vs-btn alt" type="button" data-act="tochoice">Show me choices</button>
              <button class="px-btn vs-btn ghosty" type="button" data-act="giveup">Give up</button>
            </div>`;
        } else {
          body = `${ladder(3)}
            <p class="vs-msg" id="vsDiveMsg">${esc(dive.msg)}</p>
            <div class="vs-choices">${q.choices.map((c, i) => `
              <button class="vs-choice" data-act="dpick" data-i="${i}">
                <span class="vs-k">${i + 1}</span><span>${esc(c)}</span></button>`).join("")}</div>
            <div class="vs-row"><button class="px-btn vs-btn ghosty" type="button" data-act="giveup">Give up</button></div>`;
        }
        swap(`
          <div class="px-panel vs-panel vs-dive" data-vk="${esc(vk)}">
            ${header(s)}
            <p class="vs-q">${esc(q.q)}</p>
            ${body}
            <div class="vs-dots" id="vsChips">${chipsHtml(s)}</div>
            <div class="vs-muted" id="vsNote">${esc(note)}</div>
          </div>`);
        if (!mine && dive.stage === 2) drawLab();
        if (!mine && dive.stage === 1) {
          const inp = root.querySelector("#vsRecall");
          const a = document.activeElement;
          if (inp && (!a || a === document.body || !root.contains(a))) { try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); } }
        }
      }

      function drawLab(shake) {
        const box = root.querySelector("#vsLab");
        if (!box || !dive) return;
        const lt = dive.lt, w = dive.info.word, n = w.length;
        const rows = [];
        for (let r = 0; r < MAX_GUESSES; r++) {
          const g = lt.guesses[r];
          let cells = "";
          for (let i = 0; i < n; i++) {
            if (g) cells += `<div class="vs-tile ${g.res[i]}${r === lt.flipRow ? " flip" : ""}"${r === lt.flipRow ? ` style="animation-delay:${i * 60}ms"` : ""}>${esc(g.word[i])}</div>`;
            else if (r === lt.guesses.length) { const ch = lt.current[i] || ""; cells += `<div class="vs-tile ${ch ? "filled" : ""}">${esc(ch)}</div>`; }
            else cells += `<div class="vs-tile"></div>`;
          }
          rows.push(`<div class="vs-line ${shake && r === lt.guesses.length ? "vs-shake" : ""}" style="grid-template-columns:repeat(${n}, minmax(0, 42px))">${cells}</div>`);
        }
        lt.flipRow = -1;
        const left = MAX_GUESSES - lt.guesses.length;
        const hint = lt.guesses.length >= 3 ? `<p class="vs-muted">Hint: it starts with <b>${esc(w[0])}</b>.</p>` : "";
        const kb = ["QWERTYUIOP", "ASDFGHJKL", "+ZXCVBNM-"].map(row => `<div class="vs-kbrow">${row.split("").map(k => {
          if (k === "+") return `<button type="button" class="vs-key wide" data-act="lk" data-k="lab" data-v="ENTER">Enter</button>`;
          if (k === "-") return `<button type="button" class="vs-key wide" data-act="lk" data-k="lab" data-v="BACK" aria-label="Backspace">⌫</button>`;
          return `<button type="button" class="vs-key ${lt.keys[k] || ""}" data-act="lk" data-k="lab" data-v="${k}">${k}</button>`;
        }).join("")}</div>`).join("");
        box.innerHTML = `
          <p class="vs-clue">${clueHtml(dive.info, false)}</p>
          <p class="vs-muted">Guess the ${n}-letter key word. ${left} guess${left === 1 ? "" : "es"} left.</p>
          ${hint}
          <div class="vs-grid">${rows.join("")}</div>
          <div class="vs-kb">${kb}</div>`;
      }

      function labKey(k) {
        if (!dive || dive.stage !== 2 || !state || state.status !== "question" || myAnswerFor(state)) return;
        const lt = dive.lt, w = dive.info.word, n = w.length;
        const G = gd();
        if (lt.locked || !G || !w) return;
        if (k === "BACK") { if (lt.current) typeSfx(); lt.current = lt.current.slice(0, -1); drawLab(); return; }
        if (k === "ENTER") {
          if (lt.current.length !== n) { drawLab(true); return; }
          const g = lt.current;
          let res;
          try { res = G.scoreGuess(g, w); } catch (e) { res = null; }
          if (!Array.isArray(res)) return;
          lt.guesses.push({ word: g, res });
          const rank = { absent: 1, near: 2, hit: 3 };
          for (let i = 0; i < n; i++) {
            const prev = lt.keys[g[i]];
            if (!prev || rank[res[i]] > rank[prev]) lt.keys[g[i]] = res[i];
          }
          lt.current = "";
          lt.flipRow = lt.guesses.length - 1;
          drawLab();
          sfx("pop");
          if (g === w) { lt.locked = true; sfx("correct"); diveAnswer(2); }
          else if (lt.guesses.length >= MAX_GUESSES) {
            lt.locked = true;
            setStage(3, `The word was ${w}. Now pick the full answer.`);
          }
          return;
        }
        if (/^[A-Z]$/.test(k) && lt.current.length < n) { lt.current += k; typeSfx(); drawLab(); }
      }

      function doRecall() {
        if (!dive || dive.stage !== 1 || !state || state.status !== "question" || myAnswerFor(state)) return;
        const inp = root.querySelector("#vsRecall");
        const raw = inp ? inp.value : "";
        dive.typed = raw;
        const v = raw.trim();
        const shake = () => { if (inp) { inp.classList.remove("vs-shake"); void inp.offsetWidth; inp.classList.add("vs-shake"); } };
        if (!v) { shake(); return; }
        const G = gd();
        let r = { ok: false };
        if (G && dive.info.grade.keywords.length) { try { r = G.checkRecall(v, dive.info.grade) || { ok: false }; } catch (e) { r = { ok: false }; } }
        if (r.ok) {
          dive.solvedNote = r.fuzzy ? "Close enough. A small typo was forgiven." : "You answered from memory.";
          sfx("great");
          diveAnswer(1);
          return;
        }
        sfx("crash");
        shake();
        dive.msg = "Not quite. Your answer is missing a key idea. Try again, or press I'm stuck for a clue.";
        const m = root.querySelector("#vsDiveMsg");
        if (m) m.textContent = dive.msg;
        if (inp) { try { inp.select(); } catch (e) {} }
      }

      async function diveAnswer(step, choice) {
        const s = state;
        if (!s || s.status !== "question" || !isDive(s) || myAnswerFor(s)) return;
        const sess = session;
        if (!sess) return;
        const qi = s.qi;
        pending = { qi, step };
        sent = { step, text: choice != null ? s.question.choices[choice] : "" };
        if (choice != null) pending.choice = choice;
        if (step === 3) sfx("select");
        else if (step === 0) sfx("crash");
        lastKey = ""; render();
        const body = { ...sess, qi, step };
        if (choice != null) body.choice = choice;
        try {
          await post("/api/answer", body);
        } catch (e) {
          if (session !== sess || !alive) return;
          pending = null;
          // Still open? Let them send it again (re-entering the solved word, or another pick).
          if (dive && step === 2 && dive.lt.locked && dive.lt.guesses.length) {
            const g = dive.lt.guesses.pop(); dive.lt.current = g.word; dive.lt.locked = false;
          }
          if (dive) dive.msg = friendly(e);
          lastKey = ""; render();
          setNote(friendly(e), offline);
          return;
        }
        if (session === sess) poll();
      }

      function renderDiveReveal(s) {
        const q = s.question || {}, mine = s.myAnswer;
        const cached = diveCache[s.qi] || {};
        const info = { word: cached.word || String(q.word || "").toUpperCase(), clue: cached.clue || (typeof q.clue === "string" ? q.clue : "") };
        let verdict;
        if (mine && typeof mine === "object") {
          const pts = Number(mine.pts) || 0;
          verdict = mine.correct ? `<span class="vs-ok">${esc(STEP_NAME[mine.step] || "Right")}! +${pts}</span>`
            : mine.step === 0 ? '<span class="vs-no">You gave up.</span>'
            : '<span class="vs-no">Wrong pick.</span>';
        } else verdict = played(s.qi) ? '<span class="vs-no">Time ran out.</span>' : '<span class="vs-muted">You joined after this question started.</span>';
        const picked = mine && mine.step === 3 && typeof mine.choice === "number" && Array.isArray(q.choices) ? q.choices[mine.choice] : null;
        const clue = info.clue || info.word ? clueHtml(info, true) : "";
        swap(`
          <div class="px-panel vs-panel">
            ${header(s)}
            <p class="vs-q">${esc(q.q)}</p>
            <div class="vs-answer"><strong>${verdict}</strong><br>${esc(q.a)}
              ${clue ? `<p class="vs-clue" style="margin:10px 0 0">${clue}</p>` : ""}
              ${picked != null && !mine.correct ? `<p class="vs-muted" style="margin:8px 0 0">You picked: ${esc(picked)}</p>` : ""}
            </div>
          </div>
          <div class="px-panel vs-panel"><p class="vs-lbl">Scores</p>${playerList(s, true)}<div class="vs-muted" id="vsNote">${s.qi + 1 >= s.count ? "Final results in a moment…" : "Next question in a moment…"}</div></div>`);
      }

      function renderDone(s) {
        const me = s.players.find(p => p.me) || { score: 0 };
        const place = s.players.filter(p => p.score > me.score).length + 1;   // ties share a place
        const tied = s.players.filter(p => p.score === me.score).length > 1;
        const all = Array.isArray(s.results) ? s.results : [];
        // Only review questions this player was there for (a mid-game joiner didn't miss the earlier ones).
        // server.py already trims results to those; if it sent every question, trim by what this client saw.
        const mineRes = all.length === s.count ? all.filter((r, i) => played(i) || r.correct) : all;
        const missed = mineRes.filter(r => !r.correct);
        const label = s.players.length === 1 ? "Solo run complete"
          : !mineRes.length ? "Game over"
          : place === 1 ? (tied ? "Tied for first!" : "You win!")
          : `You placed #${place}${tied ? " (tie)" : ""}`;
        const review = !mineRes.length ? "You joined after this game finished."
          : missed.length ? `Review: ${missed.length} you missed`
          : `You got ${mineRes.length >= s.count ? "every question" : `all ${mineRes.length} questions you played`} right.`;
        let diveSummary = "";
        if (isDive(s) && mineRes.length) {
          const c = { 1: 0, 2: 0, 3: 0 };
          mineRes.forEach(r => { if (r.correct && c[r.step] != null) c[r.step]++; });
          diveSummary = `<p class="vs-next">Recall ${c[1]} · Letters ${c[2]} · Pick ${c[3]} · Missed ${missed.length}</p>`;
        }
        swap(`
          <div class="px-panel vs-panel">
            <p class="vs-lbl">Final standings${isDive(s) ? " · Gene Dive" : ""}${chapterLabel(s) ? " · " + chapterLabel(s) : ""}</p>
            <div class="vs-podium vs-pop">${label}</div>
            ${playerList(s, false)}
          </div>
          <div class="px-panel vs-panel">
            <strong>${review}</strong>
            ${diveSummary}
            ${mineRes.length && mineRes.length < s.count ? `<p class="vs-muted">You joined partway through, so this covers the ${mineRes.length} question${mineRes.length === 1 ? "" : "s"} you played.</p>` : ""}
            ${missed.length ? `<ul class="vs-miss">${missed.map(r => `<li>${esc(r.q)}<br><span class="vs-muted">${esc(r.a)}</span></li>`).join("")}</ul>` : ""}
          </div>
          ${nextRoundHtml(s)}`);
      }

      // ---- Summit Race: solo Gene Dive per question + a shared climb to the peak -------------
      // My panel copies modes/custom.js (same steps, wording, letter lab and pick rules); the server
      // keeps the altitude, the per-player question queue (reviews) and the golden question.
      // The picture is scenery.js. It is each player's own: every right answer of mine flies past exactly one mountain.
      const RW = 640, RW_PHONE = 448, RH = 220;   // less of the sky on a phone, so planes and names stay readable
      const LONG_LIST = 20;                                       // more answers than this: the results list is folded
      const FINALE_MS = { me: 3600, other: 2600, still: 1500 };   // how long the race stays up after the win (still: reduced motion)

      function music(fn, arg) { try { const M = window.MUSIC; if (M && typeof M[fn] === "function") M[fn](arg); } catch (e) {} }
      function setMusic(n) { if (n === lastIntensity) return; lastIntensity = n; music("setIntensity", n); }
      function raceLater(fn, ms) { const t = setTimeout(fn, ms); raceTimers.push(t); return t; }
      function resetRace() {
        raceTimers.forEach(clearTimeout); raceTimers = [];
        race = null; raceSeen = false; oppSeen = {}; prog = null; typingAt = 0; toast = null; endArm = 0; giveArm = 0;
        mine = null; rivals = {}; finale = null; histOpen = false;
      }
      function pct(a, b) { return b > 0 ? Math.max(0, Math.min(100, (Number(a) || 0) / b * 100)) : 0; }
      function peakOf(s) { return s && typeof s.peak === "number" && s.peak > 0 ? s.peak : PEAK_DEFAULT; }
      // Me in a state: pos = questions answered, alt = height. A finished race may carry no `me`, only the player list.
      function meIn(s) {
        if (s && s.me && typeof s.me.pos === "number") return { pos: s.me.pos, alt: Number(s.me.alt) || 0 };
        const p = s && s.players.find(x => x.me);
        return p ? { pos: (Number(p.solved) || 0) + (Number(p.misses) || 0), alt: Number(p.alt) || 0 } : { pos: 0, alt: 0 };
      }
      // My height: the answer's reply knows it before the next poll does.
      function myAlt(s) { const m = meIn(s); return mine && mine.pos > m.pos ? mine.alt : m.alt; }
      function altOf(p, s) { return p.me ? myAlt(s) : Number(p.alt) || 0; }
      function myStage() { return stageOf(peakOf(state), myAlt(state)); }
      function myStreak(s) { return s && s.me && typeof s.me.streak === "number" ? s.me.streak : 0; }
      // Stable keys for players (the server sends names, not ids); duplicate names get #2, #3…
      function playerKeys(players) {
        const seen = Object.create(null);
        return players.map(p => { if (p.me) return "@me"; const n = String(p.name); seen[n] = (seen[n] || 0) + 1; return n + "#" + seen[n]; });
      }
      function localQ(chapter, q) {
        const m = q ? MIX.find(q.qid) : null;      // a question from a mix names its own chapter
        if (m) return m.q.q === q.q || (m.q.ask && m.q.ask === q.q) ? m.q : null;
        const ch = window.CHAPTERS && typeof chapter === "number" ? window.CHAPTERS[chapter] : null;
        return ch && Array.isArray(ch.questions) && q ? ch.questions.find(x => x.id === q.qid && x.q === q.q) || null : null;
      }
      // Grade with this client's own chapter data when it matches (full keyword lists), else the server's copy.
      function raceInfo(q, local) {
        const w = String((typeof q.word === "string" && q.word) || (local && local.word) || "").toUpperCase();
        const clue = typeof q.clue === "string" && q.clue ? q.clue : local && typeof local.clue === "string" ? local.clue : "";
        const kws = local && Array.isArray(local.keywords) ? local.keywords : Array.isArray(q.keywords) ? q.keywords : [];
        return {
          word: /^[A-Z]{3,11}$/.test(w) ? w : "", clue,
          grade: { keywords: kws.filter(k => typeof k === "string" && k.trim()), reject: local ? local.reject : typeof q.reject === "string" ? q.reject : null,
            rejectRaw: local ? local.rejectRaw : null }
        };
      }

      // ---- my question ----
      function raceKey(s) { return gameNo + "|" + s.me.pos + "|" + s.me.question.qid; }
      function syncRace(s) {
        const me = s.me;
        if (!me || !me.question || typeof me.pos !== "number") return;
        if (race && (race.view === "reveal" || race.pending)) return;   // finish the reveal first
        const k = raceKey(s);
        if (race && race.key === k) return;                              // same question (or still waiting for the next)
        const q = me.question;
        const local = localQ(s.chapter, q);
        const n = Array.isArray(q.choices) ? q.choices.length : 0;
        race = {
          key: k, pos: me.pos, q, local, info: raceInfo(q, local), golden: !!me.golden, review: !!me.review,
          view: "recall", typed: "", lastTyped: "", tries: 0, note: "", lt: null,
          order: api.shuffle(Array.from({ length: n }, (_, i) => i)),   // fresh order each time, like solo Gene Dive
          pending: false, result: null
        };
        giveArm = 0;
      }
      function raceLive() { return !!(race && !race.pending && session && state && state.status === "racing"); }
      function stageNum() { return race && race.view === "letters" ? 2 : race && race.view === "choice" ? 3 : 1; }

      // Progress for the opponents' live view: stage, wrong-try count, tile COLOURS, typing pings.
      // Never the text, never its length. One request at a time; the newest state wins.
      function postProg(typing) {
        if (!race || !session || !state || state.status !== "racing") return;
        if (race.view !== "recall" && race.view !== "letters" && race.view !== "choice") return;
        const lt = race.lt;
        const body = {
          ...session, pos: race.pos, stage: stageNum(), tries: Math.min(20, race.tries),
          tiles: lt ? lt.guesses.slice(0, 6).map(g => g.res.slice(0, 11).map(c => c === "hit" ? "hit" : c === "near" ? "near" : "miss")) : []
        };
        if (typing) body.typing = true;
        prog = body;
        pumpProg();
      }
      async function pumpProg() {
        if (progBusy) return;
        progBusy = true;
        try {
          while (prog && alive) {
            const b = prog; prog = null;
            try { await post("/api/progress", b); } catch (e) { /* the question moved on, or an older server */ }
          }
        } finally { progBusy = false; }
      }
      function typingPing() {
        const now = Date.now();
        if (now - typingAt < TYPING_PING_MS) return;
        typingAt = now;
        postProg(true);
      }

      function rRecall() {
        if (!raceLive() || race.view !== "recall") return;
        const inp = root.querySelector("#rcRecall");
        const raw = inp ? inp.value : race.typed;
        race.typed = raw;
        const v = raw.trim();
        const shake = () => { if (inp) { inp.classList.remove("rc-shake"); void inp.offsetWidth; inp.classList.add("rc-shake"); } };
        if (!v) { shake(); return; }
        race.lastTyped = v;
        const G = gd();
        let r = { ok: false };
        if (G && race.info.grade.keywords.length) { try { r = G.checkRecall(v, race.info.grade) || { ok: false }; } catch (e) { r = { ok: false }; } }
        if (r.ok) { raceAnswer(1, "recall", { note: r.fuzzy ? "Close enough. We fixed a small typo." : "" }); return; }
        race.tries = Math.min(20, race.tries + 1);
        sfx("wrong");
        shake();
        race.note = "Your answer is missing a key idea. Try again, or press “I'm stuck” for a letter clue.";
        const n = root.querySelector('.rc-me [data-r="note"]');
        if (n) { n.textContent = race.note; n.hidden = false; }
        const t = root.querySelector('.rc-me [data-r="tries"]');
        if (t) t.textContent = triesLine();
        if (inp) { try { inp.select(); } catch (e) {} }
        postProg();
      }
      function triesLine() { return race && race.tries ? `Wrong tries: ${race.tries}` : ""; }

      function rLetters(note) {
        if (!raceLive() || race.view !== "recall") return;
        if (!race.info.word || !gd()) { rChoice("No letter clue for this one. Pick the right answer."); return; }
        race.view = "letters";
        race.note = note || "";
        sfx("hint");
        race.lt = { word: race.info.word, guesses: [], current: "", keys: {}, locked: false, flipRow: -1, fresh: false };
        postProg();
        refreshMine();
      }
      function rChoice(note) {
        if (!raceLive() || (race.view !== "recall" && race.view !== "letters")) return;
        race.view = "choice";
        race.asked = true;      // some exam questions are worded differently with their choices
        race.note = note || "";
        sfx("hint");
        postProg();
        refreshMine();
      }

      function giveLabel() { return giveArm && Date.now() - giveArm < 3000 ? `Sure? You fall to ${fmtFt(myStage().at)} ft` : "Give up"; }
      function rGiveUp() {
        if (!raceLive() || race.view === "reveal" || race.view === "wait") return;
        const now = Date.now();
        if (myAlt(state) > myStage().at && !(giveArm && now - giveArm < 3000)) {   // a give-up costs height: confirm
          giveArm = now;
          root.querySelectorAll('[data-act="rgiveup"]').forEach(b => { b.textContent = giveLabel(); });
          raceLater(() => {
            if (giveArm && Date.now() - giveArm >= 2900) { giveArm = 0; root.querySelectorAll('[data-act="rgiveup"]').forEach(b => { b.textContent = "Give up"; }); }
          }, 3000);
          return;
        }
        giveArm = 0;
        raceAnswer(0, "miss", {});
      }

      function drawLetters(shake) {
        const box = root.querySelector(".rc-me .rc-lt");
        if (!box || !race || !race.lt) return;
        const lt = race.lt, n = lt.word.length;
        const rows = [];
        for (let r = 0; r < MAX_GUESSES; r++) {
          const g = lt.guesses[r];
          let cells = "";
          for (let i = 0; i < n; i++) {
            if (g) cells += r === lt.flipRow ? `<div class="rc-tile ${g.res[i]} flip" style="animation-delay:${i * 60}ms">${esc(g.word[i])}</div>` : `<div class="rc-tile ${g.res[i]}">${esc(g.word[i])}</div>`;
            else if (r === lt.guesses.length) {
              const ch = lt.current[i] || "";
              const fresh = lt.fresh && i === lt.current.length - 1 ? " fresh" : "";
              cells += `<div class="rc-tile ${ch ? "filled" + fresh : ""}">${esc(ch)}</div>`;
            } else cells += `<div class="rc-tile"></div>`;
          }
          rows.push(`<div class="rc-line ${shake && r === lt.guesses.length ? "rc-shake" : ""}" style="grid-template-columns:repeat(${n}, minmax(0, 46px))">${cells}</div>`);
        }
        lt.fresh = false;
        lt.flipRow = -1;   // only the guess just entered flips; older rows stay still on redraw
        const hint = lt.guesses.length >= 3 ? `<p class="rc-muted rc-small">Hint: it starts with <b>${esc(lt.word[0])}</b>.</p>` : "";
        const kb = ["QWERTYUIOP", "ASDFGHJKL", "+ZXCVBNM-"].map(row => `<div class="rc-kbrow">${row.split("").map(k => {
          if (k === "+") return `<button type="button" class="rc-key wide" data-act="rlk" data-v="ENTER">Enter</button>`;
          if (k === "-") return `<button type="button" class="rc-key wide" data-act="rlk" data-v="BACK" aria-label="Backspace">⌫</button>`;
          return `<button type="button" class="rc-key ${lt.keys[k] || ""}" data-act="rlk" data-v="${k}">${k}</button>`;
        }).join("")}</div>`).join("");
        const left = MAX_GUESSES - lt.guesses.length;
        box.innerHTML = `
          <p class="rc-clue">${clueHtml(race.info, false)}</p>
          <p class="rc-muted rc-small">Guess the ${n}-letter key word. ${left} guess${left === 1 ? "" : "es"} left.</p>
          ${hint}
          <div class="rc-grid">${rows.join("")}</div>
          <div class="rc-kb">${kb}</div>
          <div class="rc-row"><button type="button" class="rc-btn ghosty" data-act="rtochoice">Show me choices instead</button><button type="button" class="rc-btn ghosty" data-act="rgiveup">${esc(giveLabel())}</button></div>`;
      }

      function rKey(k) {
        if (!raceLive() || race.view !== "letters" || !race.lt || race.lt.locked) return;
        const it = race, lt = it.lt, n = lt.word.length, G = gd();
        if (k === "BACK") { if (lt.current) { typeSfx(); typingPing(); } lt.current = lt.current.slice(0, -1); drawLetters(); return; }
        if (k === "ENTER") {
          if (lt.current.length !== n) { drawLetters(true); return; }
          const g = lt.current;
          let res = null;
          try { res = G && G.scoreGuess(g, lt.word); } catch (e) { res = null; }
          if (!Array.isArray(res)) return;
          lt.guesses.push({ word: g, res });
          const rank = { absent: 1, near: 2, hit: 3 };
          for (let i = 0; i < n; i++) {
            const prev = lt.keys[g[i]];
            if (!prev || rank[res[i]] > rank[prev]) lt.keys[g[i]] = res[i];
          }
          lt.current = "";
          lt.flipRow = lt.guesses.length - 1;
          drawLetters();
          for (let i = 0; i < n; i++) raceLater(() => sfx("pop"), i * 60);
          postProg();
          if (g === lt.word) { lt.locked = true; raceLater(() => { if (race === it && it.view === "letters") raceAnswer(2, "letters", {}); }, 700); }
          else if (lt.guesses.length >= MAX_GUESSES) {
            lt.locked = true;
            raceLater(() => { if (race === it && it.view === "letters") rChoice(`The word was ${lt.word}. Now pick the full answer.`); }, 900);
          }
          return;
        }
        if (/^[A-Z]$/.test(k) && lt.current.length < n) { lt.current += k; lt.fresh = true; typeSfx(); typingPing(); drawLetters(); }
      }

      function rPick(i) {
        if (!raceLive() || race.view !== "choice") return;
        const oi = race.order[i];
        if (oi == null || !Array.isArray(race.q.choices) || race.q.choices[oi] == null) return;
        sfx("select");
        raceAnswer(3, "choice", { choice: oi, chosen: race.q.choices[oi] });
      }

      async function raceAnswer(step, outcome, extra) {
        const s = state, sess = session, it = race;
        if (!it || it.pending || !sess || !s || s.status !== "racing" || it.view === "reveal" || it.view === "wait") return;
        it.pending = true;
        giveArm = 0;
        const prevAlt = myAlt(s);
        root.querySelectorAll(".rc-me button, .rc-me input").forEach(b => { b.disabled = true; });
        const body = { ...sess, pos: it.pos, step };
        if (step === 3) body.choice = extra.choice;
        let j;
        try {
          j = await post("/api/answer", body);
        } catch (e) {
          if (race !== it || !alive || session !== sess) return;
          it.pending = false;
          if (e && e.status === 409) {          // the server already moved on (race over, or a stale question)
            race = null;
            setRaceNote(friendly(e));
            poll();
            return;
          }
          // Still open: let them send it again (re-enter the solved word, pick again…).
          if (step === 2 && it.lt && it.lt.locked) { const g = it.lt.guesses.pop(); it.lt.current = g ? g.word : ""; it.lt.locked = false; }
          it.note = friendly(e);
          refreshMine();
          return;
        }
        answers++;
        if (race !== it || !alive || session !== sess) return;
        it.pending = false;
        j = j || {};
        const correct = typeof j.correct === "boolean" ? j.correct : step === 1 || step === 2;
        if (typeof j.golden === "boolean") it.golden = j.golden;
        if (typeof j.review === "boolean") it.review = j.review;
        it.result = {
          outcome: correct ? outcome : "miss", correct, step,
          delta: Number(j.delta) || 0, alt: typeof j.alt === "number" ? j.alt : correct ? prevAlt : stageOf(peakOf(s), prevAlt).at,
          fell: !correct && prevAlt > stageOf(peakOf(s), prevAlt).at, won: !!j.won, requeued: !!j.requeued,
          a: typeof j.a === "string" && j.a ? j.a : it.local && it.local.a ? it.local.a : "",
          wrongPick: step === 3 && !correct ? extra.chosen : "", note: extra.note || ""
        };
        it.view = "reveal";
        const own = online ? localQ(s.chapter, it.q) : null;
        if (typeof s.chapter === "number" || MIX.find(it.q.qid)) record(it.q, own ? ownGrade(own, step, extra.chosen) : correct, s.chapter);
        sfx(correct ? (outcome === "recall" ? "great" : "correct") : "wrong");
        if (correct && it.result.delta > 0) raceLater(() => sfx("climb"), 220);
        else if (it.result.fell) raceLater(() => sfx("crash"), 220);
        moveMine(it.pos + 1, it.result.alt, correct);   // now; the next poll only confirms it
        showRivals(state);
        refreshMine();
        showScene();
        poll();
      }

      function rNext() {
        if (!race || race.view !== "reveal") return;
        const r = race.result;
        toast = r && r.a ? { a: r.a } : null;
        race.view = "wait";
        if (state && state.status === "racing") renderRace(state);
        poll();
      }

      function setRaceNote(msg) {
        const n = root.querySelector(".rc-foot #vsNote");
        if (n) n.textContent = msg || "";
      }

      // ---- my panel ----
      function topHtml(s) {
        const alt = myAlt(s), peak = peakOf(s);
        return `<div class="rc-top">
            <span>Question <b>${race ? race.pos + 1 : "–"}</b></span>
            <span>Altitude <b data-r="alt">${fmtFt(alt)}</b> / ${fmtFt(peak)} ft</span>
            <span>Streak <b data-r="streak">${myStreak(s)}</b></span>
            <div class="rc-gauge"><span data-r="gauge" style="width:${pct(alt, peak)}%"></span></div>
          </div>`;
      }
      function updateTop(s, box) {
        const a = box.querySelector('[data-r="alt"]'), st = box.querySelector('[data-r="streak"]'), g = box.querySelector('[data-r="gauge"]');
        const alt = fmtFt(myAlt(s)), sk = String(myStreak(s)), w = pct(myAlt(s), peakOf(s)) + "%";
        if (a && a.textContent !== alt) a.textContent = alt;
        if (st && st.textContent !== sk) st.textContent = sk;
        if (g && g.style.width !== w) g.style.width = w;
      }
      function cardHead(stage) {
        const it = race, loc = it.local, mult = it.golden ? 2 : 1;
        const steps = ["recall", "letters", "choice"], si = steps.indexOf(stage);
        return `<div class="rc-card">
            <div class="rc-tags">
              ${loc ? `<span class="rc-tag">${esc(MIX.tag((MIX.find(it.q.qid) || {}).ch, loc))}</span>` : ""}
              ${it.review ? '<span class="rc-tag review">Review</span>' : ""}
              ${it.golden ? '<span class="rc-tag gem">Golden question ×2</span>' : ""}
            </div>
            <p class="rc-q">${esc(it.asked && loc && loc.ask ? loc.ask : it.q.q)}</p>
            ${MIX.fig(loc)}
            ${si >= 0 ? `<div class="rc-ladder">${steps.map((st, i) =>
              `<span class="${i === si ? "on" : i < si ? "done" : ""}">${["Recall", "Letters", "Pick"][i]} +${CLIMB[st] * mult} ft</span>`).join("")}</div>` : ""}`;
      }
      function mineHtml(s) {
        if (!race) return `<div class="rc-card"><p class="rc-wait">${s.me && s.me.question ? "Next question…" : "Getting your question…"}</p></div>`;
        const it = race;
        if (it.view === "wait") return topHtml(s) + `<div class="rc-card"><p class="rc-wait">Next question…</p></div>`;
        if (it.view === "recall") {
          let t = "";
          if (toast && toast.a) { t = `<div class="rc-toast" role="status"><span class="lbl">Last answer</span>${esc(toast.a)}</div>`; toast = null; raceLater(() => { const el = root.querySelector(".rc-me .rc-toast"); if (el) el.remove(); }, 6000); }
          return t + topHtml(s) + cardHead("recall") + `
              <p class="rc-note" data-r="note" ${it.note ? "" : "hidden"}>${esc(it.note)}</p>
              <form class="rc-recall" id="rcRecallForm" autocomplete="off">
                <input class="rc-input" id="rcRecall" type="text" placeholder="Type your answer…" aria-label="Your answer" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="300" value="${esc(it.typed)}">
                <div class="rc-row">
                  <button class="rc-btn primary" type="submit">Check</button>
                  <button class="rc-btn ghosty" type="button" data-act="rstuck">I'm stuck, give me a clue</button>
                  <button class="rc-btn ghosty" type="button" data-act="rgiveup">${esc(giveLabel())}</button>
                </div>
              </form>
              <p class="rc-muted rc-small" data-r="tries">${esc(triesLine())}</p>
            </div>`;
        }
        if (it.view === "letters") {
          return topHtml(s) + cardHead("letters") + `
              ${it.note ? `<p class="rc-note">${esc(it.note)}</p>` : ""}
              <div class="rc-lt"></div>
            </div>`;
        }
        if (it.view === "choice") {
          const ch = Array.isArray(it.q.choices) ? it.q.choices : [];
          return topHtml(s) + cardHead("choice") + `
              ${it.note ? `<p class="rc-note">${esc(it.note)}</p>` : ""}
              <div class="rc-opts">${it.order.map((oi, i) => `<button type="button" class="rc-opt" data-act="rpick" data-i="${i}"><span class="k">${i + 1}</span>${esc(ch[oi])}</button>`).join("")}</div>
              <p class="rc-muted rc-small">Tip: press 1–${Math.min(it.order.length, 9)} on a keyboard.</p>
              <div class="rc-row"><button type="button" class="rc-btn ghosty" data-act="rgiveup">${esc(giveLabel())}</button></div>
            </div>`;
        }
        // reveal: same card as solo Gene Dive, with the climb instead of points
        const r = it.result || { outcome: "miss", correct: false, delta: 0 };
        const t = RACE_TIER[r.outcome] || RACE_TIER.miss;
        const msg = {
          recall: "You remembered it. Nice!",
          letters: "You got the key word.",
          choice: "Right answer, with a little help.",
          miss: r.step === 0 ? "You gave up on this one. Read the answer below." : "Not this time. Read the answer below."
        }[r.outcome];
        const climb = r.correct ? ` · +${fmtFt(r.delta)} ft` : r.fell ? (r.alt > 0 ? ` · back to ${fmtFt(r.alt)} ft` : " · fell to the start") : "";
        const hasClue = it.info.clue || it.info.word;
        return topHtml(s) + cardHead("") + `
            <p class="rc-result ${t.cls}">${esc(t.name)}${climb}</p>
            <p class="rc-muted" style="margin:0">${esc(msg)}${r.fell && r.alt > 0 ? ` You are back at the first mountain ${stageOf(peakOf(s), r.alt).where}.` : ""}${r.note ? " " + esc(r.note) : ""}</p>
            ${r.won ? '<p class="rc-note" style="border-left-color:var(--good);margin-top:12px">You reached the peak!</p>' : ""}
            ${r.wrongPick ? `<p class="rc-yours">You picked: ${esc(r.wrongPick)}</p>` : ""}
            ${r.a ? `<div class="rc-answer"><span class="lbl">Answer</span>${esc(r.a)}</div>` : ""}
            ${it.local && it.local.ask ? `<div class="rc-answer" style="border-left-color:var(--accent-3)"><span class="lbl">On the exam</span>${esc(it.local.ask)}<br><b>${esc(it.local.right)}</b></div>` : ""}
            ${hasClue ? `<div class="rc-answer" style="border-left-color:var(--accent-2)"><span class="lbl">Key word clue</span>${clueHtml(it.info, true)}</div>` : ""}
            ${it.lastTyped ? `<p class="rc-yours">You wrote: “${esc(it.lastTyped)}”</p>` : ""}
            ${r.requeued ? '<p class="rc-note" style="border-left-color:var(--accent-3);margin-top:12px">This one will come back in a few questions so you can try again.</p>' : ""}
            <div class="rc-row"><button type="button" class="rc-btn primary" data-act="${r.won ? "rdone" : "rnext"}">${r.won ? "See the results" : "Next question"}</button></div>
          </div>`;
      }
      function renderMine(s, force) {
        const box = root.querySelector(".rc-race .rc-me");
        if (!box || !s) return;
        const vk = race ? race.key + "|" + race.view : "none|" + !!(s.me && s.me.question);
        if (!force && box.dataset.vk === vk) { updateTop(s, box); return; }
        box.dataset.vk = vk;
        box.innerHTML = mineHtml(s);
        if (race && race.pending) box.querySelectorAll("button, input").forEach(b => { b.disabled = true; });
        if (!race) return;
        const focusIn = el => { if (!el) return; try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } };
        if (race.view === "recall") {
          const a = document.activeElement;
          if (!a || a === document.body || !/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) {
            const inp = box.querySelector("#rcRecall");
            focusIn(inp);
            showScene();                         // what matters most comes last: the picture, the answer field, the question
            inp.scrollIntoView({ block: "nearest" });
            box.querySelector(".rc-q").scrollIntoView({ block: "nearest" });
          }
        } else if (race.view === "letters") drawLetters();
        else if (race.view === "reveal") focusIn(box.querySelector('[data-act="rnext"], [data-act="rdone"]'));
      }
      function refreshMine() {
        if (!state || (state.status !== "racing" && !finale)) return;
        if (finale && state.winnerMe !== true) return;         // someone else won while my answer was on its way: keep that card
        renderMine(state, true);
        if (finale) return;
        updateRaceMusic(state);
      }
      function updateRaceMusic(s) {
        const v = race ? race.view : "recall";
        let n = v === "letters" ? 2 : v === "choice" ? 3 : 1;
        const peak = peakOf(s);
        if (s.players.some(p => altOf(p, s) >= NEAR_PEAK * peak)) n = Math.min(4, n + 1);
        setMusic(n);
        setDanger(Math.max(0, ...s.players.filter(p => !p.me && !p.away).map(p => (Number(p.alt) || 0) / peak)));
      }
      // Red edges from NEAR_PEAK up, stronger and faster the closer the leading rival gets. 0 turns them off.
      function setDanger(best) {
        const on = best >= NEAR_PEAK;
        danger.classList.toggle("on", on);
        danger.classList.toggle("hot", best >= 0.9);
        if (on) danger.style.setProperty("--d", (0.55 + 0.45 * Math.min(1, (best - NEAR_PEAK) / (1 - NEAR_PEAK))).toFixed(2));
      }

      // ---- opponents' live mini-screens (no text: stage, typing dots, tries, tile colours, blank picks) ----
      function oppCard(p, k, rank, peak, now) {
        const o = oppSeen[k];
        const flashing = !!(o && o.until > now);
        const st = p.stage === 2 || p.stage === 3 ? p.stage : 1;
        const tries = Math.max(0, Math.min(20, Number(p.tries) || 0));
        const typing = p.typing === true && !p.away;
        const dots = '<span class="rc-typing" aria-hidden="true"><i></i><i></i><i></i></span>';
        const triesHtml = `<div class="rc-otries">${"<i></i>".repeat(tries)}</div>`;
        let screen;
        if (st === 1) screen = `<div class="rc-ofield ${typing ? "on" : ""}">${typing ? dots : '<span class="rc-caret"></span>'}</div>${triesHtml}`;
        else if (st === 2) {
          const rows = Array.isArray(p.tiles) ? p.tiles.filter(Array.isArray).slice(0, 6) : [];
          const len = rows.length ? Math.min(11, rows[0].length) : 0;
          let h = rows.map(r => `<div class="rc-orow">${r.slice(0, 11).map(c => `<i class="${c === "hit" || c === "near" || c === "miss" ? c : ""}"></i>`).join("")}</div>`).join("");
          if (len && rows.length < MAX_GUESSES) h += `<div class="rc-orow ${typing ? "live" : ""}">${"<i></i>".repeat(len)}</div>`;
          screen = (rows.length ? `<div class="rc-orows">${h}</div>` : "") +
            `<div class="rc-ofield ${typing ? "on" : ""}">${typing ? dots : '<span class="rc-caret"></span>'}</div>${tries ? triesHtml : ""}`;
        } else screen = `<div class="rc-opicks"><i></i><i></i><i></i><i></i></div>`;
        const streak = typeof p.streak === "number" ? p.streak : o ? o.streak : 0;
        const alt = Number(p.alt) || 0;
        const flash = flashing ? `<div class="rc-oflash ${o.ok ? "ok" : "bad"}">${o.ok ? `✓ +${fmtFt(o.delta)} ft` : o.delta < 0 ? `✗ fell ${fmtFt(-o.delta)} ft` : "✗ missed"}</div>` : "";
        return {
          cls: `rc-opp${p.away ? " away" : ""}${flashing ? (o.ok ? " ok" : " bad") : ""}`,
          html: `<div class="rc-ohead">${plane(p.name)}<span class="rc-oname">${esc(p.name)}</span>${p.host ? '<span class="vs-tag">host</span>' : ""}${p.away ? '<span class="vs-tag">away</span>' : ""}<span class="rc-orank">#${rank}</span></div>
            <div class="rc-ometa"><span class="vs-tag s${st}">${esc(STEP_NAME[st])}</span><span class="rc-ostreak">Streak <b>${esc(streak)}</b></span></div>
            <div class="rc-oscreen" aria-hidden="true">${screen}</div>
            <div class="rc-oalt"><span style="width:${pct(alt, peak)}%"></span></div>
            <div class="rc-oaltn">${fmtFt(alt)} / ${fmtFt(peak)} ft</div>${flash}`
        };
      }
      function renderOpps(s) {
        const list = root.querySelector(".rc-race .rc-olist");
        if (!list) return;
        const keys = playerKeys(s.players);
        const peak = peakOf(s), now = Date.now();
        const alts = s.players.map(p => altOf(p, s)), order = Object.keys(rivals);
        const items = [];
        s.players.forEach((p, i) => {
          if (p.me) return;
          const k = keys[i];
          const last = p.last && typeof p.last === "object" ? p.last : null;
          const id = last ? (typeof last.n === "number" ? last.n : last.at) : null;
          let o = oppSeen[k];
          const flash = () => { o.until = now + 1800; o.ok = !!last.correct; o.delta = Number(last.delta) || 0; o.streak = last.correct ? o.streak + 1 : 0; };
          if (!o) {
            o = oppSeen[k] = { id, until: 0, ok: false, delta: 0, streak: 0 };
            if (last && typeof last.agoMs === "number" && last.agoMs < 1500) flash();
          } else if (id !== o.id) { o.id = id; if (last) flash(); }
          const rank = alts.filter(a => a > alts[i]).length + 1;
          items.push({ k, card: oppCard(p, k, rank, peak, now), order: order.indexOf(k) });
        });
        items.sort((a, b) => (a.order < 0 ? 1e9 : a.order) - (b.order < 0 ? 1e9 : b.order));
        if (!items.length) {
          items.push({ k: "_solo", card: { cls: "rc-opp", html: `<p class="rc-solo" style="margin:0">No rivals yet. Classmates can join any time with code <b>${esc(s.code)}</b>. They start at the base, and their live screens show up here.</p>` } });
        }
        const known = Object.keys(oppSeen);          // people come and go: forget the ones long gone
        if (known.length > 100) known.forEach(k => { if (!items.some(x => x.k === k)) delete oppSeen[k]; });
        const have = new Map();
        Array.from(list.children).forEach(c => { have.set(c.dataset.k, c); });
        const want = new Set(items.map(x => x.k));
        have.forEach((c, k) => { if (!want.has(k)) c.remove(); });
        items.forEach((x, idx) => {
          let el = have.get(x.k);
          if (!el) { el = document.createElement("div"); el.dataset.k = x.k; }
          if (list.children[idx] !== el) list.insertBefore(el, list.children[idx] || null);
          if (el._h !== x.card.html) { el._h = x.card.html; el.innerHTML = x.card.html; }
          if (el.className !== x.card.cls) el.className = x.card.cls;
        });
      }

      // ---- the picture (scenery.js), with the altitude ruler over its right edge ----
      const rmq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
      function reducedMotion() { return !!rmq && rmq.matches; }
      function startScene(wrap, s) {
        stopScene();
        const peak = peakOf(s), me = meIn(s), q = s.me && s.me.question;
        // Everyone starts with the same question and the same order of choices, so a room shares one seed, also for late joiners.
        // Someone coming back in the middle of a race can't know it and gets a seed of their own.
        const seed = [s.code, peak].concat(me.pos === 0 && q ? [q.qid, q.q].concat(q.choices) : []).join("|");
        mine = { pos: -1, alt: 0, qid: null, peak, earth: ["alps", "desert", "autumn"], firsts: {} };
        const canvas = wrap.querySelector("canvas"), w = canvas.clientWidth < 480 ? RW_PHONE : RW;
        canvas.style.width = `min(100%, calc((100% - 43px) / ${1 - 34 / w}))`;   // the ruler covers the picture's last 34 px; on a phone it is wider than that
        try {
          mine.earth = Array.from(new Set(window.SCENERY.journey(30, seed))).slice(0, 3);
          scene = window.SCENERY.create(canvas, { w, h: RH, seed, ruler: true, tag: "YOU", reduced: reducedMotion, world: worldAt(peak, me.alt, mine.earth) });
        } catch (e) { scene = null; canvas.hidden = true; }      // the race works without its picture
        const ticks = peak === SPACE_PEAK ? STAGES.map(st => [st[0], st[1], "stage"]) : [0, 1, 2, 3].map(i => [peak * i / 4, "", ""]);
        wrap.querySelector(".rc-ruler").innerHTML = `<div class="rc-track">${ticks.concat([[peak, "", "top"]]).map(t =>
          `<i class="rc-tick ${t[2]}" style="bottom:${pct(t[0], peak)}%"><b>${t[1] ? esc(t[1]) + (t[0] ? `<small>${t[0]}</small>` : "") : t[0]}</b></i>`).join("")}</div>`;
        placeMine(me);
      }
      function showScene() {                     // scroll up if the top of the picture is hidden above or behind the top bar
        const v = root.querySelector(".rc-view"), bar = document.querySelector(".topbar");
        if (!v) return;
        const d = v.getBoundingClientRect().top - (bar ? bar.getBoundingClientRect().bottom : 0) - 8;
        if (d < 0) window.scrollBy(0, d);
      }
      function stopScene() {
        setDanger(0);
        if (scene) scene.stop();
        scene = null;
      }
      function setGoal() { if (scene) scene.setGoal({ frac: mine.alt / mine.peak, label: "PEAK " + fmtFt(mine.peak) + " FT" }); }
      // About how many mountains lie below this height. Only for a player who comes back in the middle of a race.
      function guessIndex(alt) { return Math.ceil(alt / 250); }
      // Put my plane where it belongs, without any flying: late joiners, reconnects, a new round.
      function placeMine(me) {
        mine.pos = me.pos; mine.alt = me.alt; mine.qid = null;
        if (!scene) return;
        const at = stageOf(mine.peak, me.alt).at, world = worldAt(mine.peak, me.alt, mine.earth);
        mine.firsts = { [worldAt(mine.peak, at, mine.earth)]: guessIndex(at) };
        setGoal();
        if (me.alt > at) { scene.reset({ world, index: guessIndex(me.alt) - 1 }); scene.fly({}); scene.finish(); }   // in the air, one mountain behind it
        else scene.reset({ world, index: guessIndex(at) });
      }
      // One answer of mine: a right one flies past exactly one mountain, a miss falls back to the start of the stage.
      function moveMine(pos, alt, correct) {
        if (!mine) return;
        const fell = alt < mine.alt, climb = alt - mine.alt;
        mine.pos = pos; mine.alt = alt; mine.qid = null;
        if (!scene) return;
        const world = worldAt(mine.peak, alt, mine.earth);
        scene.finish();
        if (correct) {
          const next = alt >= mine.peak ? scene.world : world;   // the last flight goes straight to the flag
          if (next !== scene.world) mine.firsts[next] = scene.index + 1;
          scene.fly({ next, margin: climb * 8 });
        } else if (fell) {
          if (mine.firsts[world] == null) mine.firsts[world] = guessIndex(alt);
          scene.fallBack({ index: Math.min(mine.firsts[world], scene.index), world });
        } else {                                                 // nothing to lose here: only a bump
          const v = root.querySelector(".rc-view");
          if (v) { v.classList.remove("rc-shake"); void v.offsetWidth; v.classList.add("rc-shake"); }
        }
        setGoal();
      }
      // A poll that is up to date about me. My answers already moved the plane, so this only finds something when a reply got lost.
      function syncMine(s) {
        if ((s.status !== "racing" && s.status !== "done") || s.game !== "race") return;
        const me = meIn(s);
        if (me.pos === mine.pos + 1) moveMine(me.pos, me.alt, me.alt > mine.alt);
        else if (me.pos !== mine.pos || me.alt !== mine.alt) placeMine(me);
        if (s.me && s.me.question) mine.qid = s.me.question.qid;
      }
      // The next round began so fast that this page never saw the end of the last one.
      function restarted(j) {
        if (!mine || (race && race.pending) || j.status !== "racing" || !j.me || !j.me.question) return false;
        return j.me.pos < mine.pos || peakOf(j) !== mine.peak || (j.me.pos === mine.pos && mine.qid !== null && j.me.question.qid !== mine.qid);
      }
      // Rivals stand relative to me: 300 ft in a 1,500 ft race is about half way to the edge, and small gaps still show in the Space race.
      function relOf(d, peak) { return Math.sign(d) * Math.min(1, 1.3 * Math.pow(Math.abs(d) / peak, 0.6)); }
      function showRivals(s) {
        if (!mine) return;
        const keys = playerKeys(s.players), me = myAlt(s), peak = mine.peak, now = Date.now(), live = {};
        let passed = false;
        s.players.forEach((p, i) => {
          if (p.me) return;
          const k = keys[i], alt = Math.max(0, Number(p.alt) || 0), above = alt > me;
          const r = live[k] = rivals[k] || { alt, above, fall: 0 };
          if (alt < r.alt) r.fall = now + 1000;
          if (above !== r.above && (alt > 0 || me > 0)) passed = true;
          Object.assign(r, { alt, above, name: p.name, away: !!p.away, won: s.status === "done" && !!p.winner });
        });
        const order = Object.keys(rivals).filter(k => live[k]);
        Object.keys(live).forEach(k => { if (!order.includes(k)) order.push(k); });
        rivals = {};
        order.forEach(k => { rivals[k] = live[k]; });
        if (passed && now - lastPass > 800) { lastPass = now; sfx("whoosh"); }

        // whoever won is shown at the flag, which stands nearer the higher I am
        const list = order.map(k => { const r = rivals[k]; return { key: k, name: r.name, color: planeHex(r.name), rel: r.won ? 0.8 - 0.25 * me / peak : relOf(r.alt - me, peak), away: r.away, fall: r.fall > now }; });
        const key = JSON.stringify([list, me]);
        if (key === mine.shown) return;
        mine.shown = key;
        // A crowd would not fit behind me: the picture shows the nearest ones (and the winner), the ruler everyone.
        if (scene) scene.setRivals(list.slice().sort((a, b) => rivals[b.key].won - rivals[a.key].won || Math.abs(a.rel) - Math.abs(b.rel)).slice(0, scene.w < RW ? 6 : 7));
        const track = root.querySelector(".rc-track");
        if (track) {
          const have = {};
          track.querySelectorAll(".rc-mark").forEach(m => { have[m.dataset.k] = m; });
          const mark = (k, alt, cls, color) => {
            let m = have[k];
            delete have[k];
            if (!m) { m = document.createElement("i"); m.dataset.k = k; track.appendChild(m); }
            m.className = "rc-mark " + cls;
            m.style.bottom = pct(alt, peak) + "%";
            if (color) m.style.background = color;
          };
          list.forEach(r => mark(r.key, rivals[r.key].alt, r.away ? "away" : "", r.color));
          mark("@me", me, "me", "");
          Object.keys(have).forEach(k => have[k].remove());
        }
        const canvas = root.querySelector(".rc-view canvas");
        if (canvas) canvas.setAttribute("aria-label", `Race to the peak, ${fmtFt(peak)} ft. ` + s.players.map(p => `${p.me ? "You" : p.name}: ${fmtFt(altOf(p, s))} ft`).join(". "));
      }

      // ---- the win: the race stays up for a moment, so everyone sees the last approach ----
      function winTitle(s) { return s.winnerMe === true ? "You reached the peak!" : typeof s.winner === "string" && s.winner ? `${s.winner} reached the peak` : "Race over"; }
      function playStinger(iWon) {
        if (stingerFor === gameNo || !raceSeen) return;      // only for a race this client was in
        stingerFor = gameNo;
        sfx("fanfare");
        if (iWon) raceLater(() => sfx("great"), 450);
        music("stinger", iWon ? "win" : "lose");
      }
      // True while the finished race should still be on screen. Only the picture waits: the room has moved on already.
      function holdFinale(s) {
        const wrap = root.querySelector(".rc-race");
        if (s.status !== "done" || s.game !== "race" || !mine || !wrap || wrap.dataset.g !== String(gameNo)) return false;
        const iWon = s.winnerMe === true;
        if (!finale) {
          const ms = reducedMotion() ? FINALE_MS.still : iWon ? FINALE_MS.me : FINALE_MS.other;
          finale = { until: Date.now() + ms };
          raceLater(render, ms + 20);
          playStinger(iWon);
          setMusic(0);
          setDanger(0);
          const b = document.createElement("div");
          b.className = "rc-banner" + (iWon ? " late" : "");
          b.setAttribute("role", "status");
          b.innerHTML = `<span>${esc(winTitle(s))}</span>`;
          wrap.querySelector(".rc-view").appendChild(b);
          const box = wrap.querySelector(".rc-me");
          if (!iWon) box.innerHTML = `<div class="rc-card"><p class="rc-result mid">${esc(winTitle(s))}</p><div class="rc-row"><button type="button" class="rc-btn primary" data-act="rdone">See the results</button></div></div>`;
          const end = wrap.querySelector('[data-act="rend"]');
          if (end) end.remove();
          showScene();
        }
        if (Date.now() >= finale.until) return false;
        showRivals(s);
        renderOpps(s);
        return true;
      }

      // ---- the race screen: built once per game, then patched every poll ----
      function renderRace(s) {
        raceSeen = true;
        let wrap = root.querySelector(".rc-race");
        if (!wrap || wrap.dataset.g !== String(gameNo)) {
          stopScene();
          root.classList.add("vs-wide");
          lastKey = "";
          root.innerHTML = `<div class="rc-race" data-g="${gameNo}">
              <div class="rc-scene"><div class="rc-hud"></div><div class="rc-view"><canvas width="${RW}" height="${RH}" role="img" aria-label="Race to the peak"></canvas><div class="rc-ruler" aria-hidden="true"></div></div></div>
              <div class="rc-me"></div>
              <div class="rc-opps"><p class="vs-lbl">Rivals · live</p><div class="rc-olist"></div></div>
              <div class="rc-foot"></div>
            </div>`;
          wrap = root.querySelector(".rc-race");
          startScene(wrap, s);
          window.scrollTo(0, 0);
        }
        if (s.me && s.me.question) syncRace(s);
        showRivals(s);
        const space = peakOf(s) === SPACE_PEAK;
        const hud = `<span>${space ? "Space race" : "Summit Race"}</span><span>Peak <b>${fmtFt(peakOf(s))}</b> ft</span>${space ? `<span>World <b>${esc(myStage().name)}</b></span>` : ""}${chapterLabel(s, true) ? `<span>${chapterLabel(s, true)}</span>` : ""}<span>Room ${esc(s.code)}</span>`;
        const hudEl = wrap.querySelector(".rc-hud");
        if (hudEl && hudEl._h !== hud) { hudEl._h = hud; hudEl.innerHTML = hud; }
        renderOpps(s);
        renderMine(s, false);
        const fk = [s.isHost, offline, endArm && Date.now() - endArm < 3000].join("|");
        const foot = wrap.querySelector(".rc-foot");
        if (foot && foot._k !== fk) {
          foot._k = fk;
          foot.innerHTML = `<button class="px-btn vs-btn alt" data-act="leave">${leaveLabel("Leave race")}</button>
            ${s.isHost ? `<button class="px-btn vs-btn ghosty" data-act="rend">${endArm && Date.now() - endArm < 3000 ? "Sure? Ends it for everyone" : "End race"}</button>` : ""}
            <span class="vs-muted" id="vsNote">${offline ? offlineMsg() : ""}</span>`;
        }
        updateRaceMusic(s);
      }

      function raceKeyDown(e) {
        if (!race || race.pending) return;
        if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
        const tag = e.target && e.target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if (race.view === "letters") {
          if (tag === "BUTTON" && (e.key === "Enter" || e.key === " ") && !e.target.classList.contains("rc-key")) return;
          if (e.key === "Enter") { e.preventDefault(); if (!e.repeat) rKey("ENTER"); }
          else if (e.key === "Backspace") { e.preventDefault(); rKey("BACK"); }
          else if (/^[a-zA-Z]$/.test(e.key)) { e.preventDefault(); rKey(e.key.toUpperCase()); }
        } else if (race.view === "choice") {
          if (/^[1-9]$/.test(e.key) && !e.repeat) { e.preventDefault(); rPick(Number(e.key) - 1); }
        } else if (race.view === "reveal") {
          if (e.key === "Enter" && tag !== "BUTTON" && !e.repeat) { e.preventDefault(); rNext(); }
        }
      }

      // ---- winner screen ----
      function nextRoundHtml(s) {
        const nl = nextLine(s.next, null);
        return `
          <div class="px-panel vs-panel">
            <p class="vs-lbl">Next round</p>
            ${s.isHost ? `
              ${hostControls()}
              <div class="vs-row">
                <button class="px-btn vs-btn" data-act="startnext" ${starting ? "disabled" : ""}>${starting ? "Starting…" : "Start next round"}</button>
                <button class="px-btn vs-btn alt" data-act="again">Back to lobby</button>
              </div>`
            : `${nl ? `<p class="vs-next">${nl}</p>` : ""}<p class="vs-muted">Waiting for the host to pick the next round…</p>`}
            <div class="vs-row">
              <button class="px-btn vs-btn alt" data-act="leave">${leaveLabel("Leave room")}</button>
              <button class="px-btn vs-btn alt" data-act="home">${leaveLabel("Back to modes", "home")}</button>
            </div>
            <div class="vs-err" id="vsErr">${esc(lobbyErr)}</div>
            <div class="vs-muted" id="vsNote"></div>
          </div>`;
      }
      function renderRaceDone(s) {
        const peak = peakOf(s);
        const players = s.players.slice().sort((a, b) => (b.winner ? 1 : 0) - (a.winner ? 1 : 0) || (Number(b.alt) || 0) - (Number(a.alt) || 0));
        const iWon = s.winnerMe === true;
        playStinger(iWon);
        setMusic(0);
        const title = winTitle(s);
        const pod = (p, place) => p ? `<div class="rc-pod p${place}">${plane(p.name)}<span class="nm">${esc(p.name)}${p.me ? " (you)" : ""}</span><span class="ft">${fmtFt(p.alt)} ft</span><div class="blk">${place}</div></div>` : "";
        const res = Array.isArray(s.results) ? s.results : [];
        const c = { 1: 0, 2: 0, 3: 0, miss: 0 };
        let best = 0, run = 0;
        res.forEach(r => { if (r.correct) { if (c[r.step] != null) c[r.step]++; run++; best = Math.max(best, run); } else { c.miss++; run = 0; } });
        const meP = s.players.find(p => p.me) || {};
        const total = Math.max(res.length, (Number(meP.solved) || 0) + (Number(meP.misses) || 0)), cut = res.length < total;   // a room only keeps the newest few hundred
        const all = `<ol class="rc-hist">${res.map((r, i) => {
          const cls = !r.correct ? "miss" : r.step === 3 ? "s3" : r.step === 2 ? "s2" : "";
          const d = Number(r.delta) || 0;
          const tag = !r.correct ? `${r.step === 0 ? "Gave up" : "Missed"}${d < 0 ? ` · fell ${fmtFt(-d)} ft` : ""}`
            : `${({ 1: "Deep recall", 2: "Letter lab", 3: "Picked it" })[r.step] || "Solved"} · +${fmtFt(d)} ft`;
          return `<li class="${cls}"><div class="ht">${total - res.length + i + 1}. ${esc(tag)}${r.golden ? " · golden" : ""}${r.review ? " · review" : ""}</div><div class="hq">${esc(r.q)}</div><div class="ha">${esc(r.a)}</div></li>`;
        }).join("")}</ol>`;
        // A long race asks the same questions again and again: show each missed one once, and fold the full list away.
        let hist = all;
        if (res.length > LONG_LIST) {
          const by = new Map();
          res.forEach(r => {
            const k = r.qid + "|" + r.q, o = by.get(k) || { r, n: 0, miss: 0, last: true };
            o.n++; if (!r.correct) o.miss++;
            o.last = r.correct;
            by.set(k, o);
          });
          const missed = Array.from(by.values()).filter(o => o.miss).sort((a, b) => a.last - b.last || b.miss - a.miss);
          hist = `<p class="vs-lbl" style="margin-top:16px">${missed.length ? `Questions you missed (${missed.length} of ${by.size})` : `You never missed any of the ${by.size} questions.`}</p>
            ${missed.length ? `<ol class="rc-hist">${missed.map(o => `<li class="${o.last ? "" : "miss"}"><div class="ht">Missed ${o.miss} of ${o.n}${o.last ? " · right the last time" : ""}</div><div class="hq">${esc(o.r.q)}</div><div class="ha">${esc(o.r.a)}</div></li>`).join("")}</ol>` : ""}
            <details class="rc-all"${histOpen ? " open" : ""}><summary>${cut ? "Last" : "All"} ${res.length} answers in order</summary>${all}</details>`;
        }
        swap(`
          <div class="px-panel vs-panel">
            <p class="vs-lbl">${peak === SPACE_PEAK ? "Space race" : "Summit Race"} · peak ${fmtFt(peak)} ft${chapterLabel(s) ? " · " + chapterLabel(s) : ""}</p>
            <div class="vs-podium vs-pop">${esc(title)}</div>
            <div class="rc-podium">${pod(players[1], 2)}${pod(players[0], 1)}${pod(players[2], 3)}</div>
            <ul class="vs-players rc-final">${players.map((p, i) => `
              <li class="${p.me ? "me" : ""}">
                <span class="vs-rank">${i + 1}</span>${plane(p.name)}
                <span class="vs-pname rc-pname">${esc(p.name)}<small class="rc-psub">${esc(Number(p.solved) || 0)} solved · ${esc(Number(p.misses) || 0)} missed</small></span>
                <span class="rc-ptags">${[p.winner && "peak", p.host && "host", p.me && "you", p.away && "away"].filter(Boolean).map(t => `<span class="vs-tag${t === "peak" ? " s2" : ""}">${t}</span>`).join("")}</span>
                <span class="vs-score">${fmtFt(p.alt)}</span>
              </li>`).join("")}</ul>
          </div>
          <div class="px-panel vs-panel">
            <p class="vs-lbl">Your climb</p>
            ${res.length ? `
              <div class="rc-stats">
                <div class="rc-stat"><b>${c[1]}</b><span>deep recall</span></div>
                <div class="rc-stat"><b>${c[2]}</b><span>letter lab</span></div>
                <div class="rc-stat"><b>${c[3]}</b><span>picked it</span></div>
                <div class="rc-stat"><b>${c.miss}</b><span>missed</span></div>
                <div class="rc-stat"><b>${best}</b><span>best streak</span></div>
              </div>
              ${cut ? `<p class="vs-muted">These numbers and the list cover your last ${res.length} answers, out of ${total}.</p>` : ""}
              ${hist}` : '<p class="vs-muted">You didn\'t answer any questions in this race.</p>'}
          </div>
          ${nextRoundHtml(s)}`);
      }

      function renderUnknown(s) {
        swap(`
          <div class="px-panel vs-panel">
            <h2 class="px-title">Unknown game screen</h2>
            <p class="vs-muted">${online ? "The host's game sent a screen this page doesn't know. You may have different versions: everyone reloads the page, then the host makes a new room." : `The game server sent a screen this page doesn't know (${esc(s.status)}${s.game ? ", game " + esc(s.game) : ""}). The server and this page may be different versions: reload this page, or restart server.py from the latest ch17-study folder.`}</p>
            <div class="vs-row"><button class="px-btn vs-btn alt" data-act="leave">Leave room</button><button class="px-btn vs-btn alt" data-act="home">Back to modes</button></div>
            <div class="vs-muted" id="vsNote"></div>
          </div>`);
      }

      // ---- 4. Actions ---------------------------------------------------------
      function showError(msg) {
        if (!alive) return;
        const el = root.querySelector("#vsErr");
        if (el) el.textContent = msg; else setNote(msg);
      }

      async function startGame(btn, fromDone) {
        if (starting) return;
        const sess = session;
        const data = chapterData();
        const game = settings.game;
        const questions = game === "race" ? buildRaceDeck(data, api.shuffle) : buildQuestions(data, countNow(), api.shuffle, game);
        if (!questions.length) { showError(`${data.nums || data.exam ? data.title : "Chapter " + settings.chapters[0]} has no questions for ${GAME_NAME[game]}.`); return; }
        starting = true; if (btn) { btn.disabled = true; btn.textContent = "Starting…"; }
        let err = null;
        lobbyErr = "";
        try {
          if (fromDone) { try { await post("/api/settings", settingsBody(sess)); } catch (e) { /* older server */ } }
          if (session === sess && alive) {
            const base = { ...sess, game, ...chapterBody(), questions };
            await post("/api/start", game === "race" ? { ...base, peak: settings.peak } : { ...base, secs: secsNow() });
            if (game === "race") expectRace = true;
          }
        } catch (e) { err = e; }
        starting = false;
        if (session !== sess || !alive) return;
        lastKey = ""; render();                 // re-enable the Start button
        if (err) showError(friendly(err)); else poll();
      }

      async function act(name, btn) {
        if (!alive) return;
        if (name === "home") { if (confirmLeave(btn)) api.home(); return; }
        if (name === "cancel") { if (connecting) showEntry(); return; }
        if (online && !session) {
          if (name === "create") return enterOnline("");
          if (name === "join") {
            const code = window.NET.cleanCode((root.querySelector("#vsCode") || {}).value);
            if (!window.NET.validCode(code)) { showError(code.length === 6 && /^[A-Z]+$/.test(code) ? "Room codes never use I, L or O. Check the letters." : "Enter the 6-letter room code."); return; }
            return enterOnline(code);
          }
          return;
        }
        if (name === "create") return enter("/api/create", { name: nameValue() });
        if (name === "join") {
          const code = ((root.querySelector("#vsCode") || {}).value || "").trim().toUpperCase();
          if (!/^[A-Z]{4}$/.test(code)) { showError("Enter the 4-letter room code."); return; }
          return enter("/api/join", { code, name: nameValue() });
        }
        const sess = session;
        if (!sess) return;
        if (name === "leave") {
          if (!confirmLeave(btn)) return;
          forgetCode();
          sendLeave(sess); showEntry(); return;
        }
        if (name === "copy") { copyLink(); return; }
        if (name === "set") {
          const k = btn.dataset.k, v = btn.dataset.v;
          if (k === "game") {
            if (!GAMES.includes(v)) return;
            settings.game = v;
          } else if (k === "exam") {
            const n = Number(v);
            if (n && !(window.EXAMS && window.EXAMS[n])) return;
            if (!!n !== !!settings.exam) settings.secsBy.quiz = n ? EXAM_SECS : SECS_DEFAULT.quiz;
            settings.exam = n;
          } else if (k === "chapter") {
            const n = Number(v);
            if (!window.CHAPTERS || !window.CHAPTERS[n]) return;
            if (!settings.several || !settings.chapters.includes(n)) settings.latest = n;
            if (!settings.several) settings.chapters = [n];
            else if (!settings.chapters.includes(n)) settings.chapters = MIX.clean(settings.chapters.concat(n));
            else if (settings.chapters.length > 1) settings.chapters = settings.chapters.filter(x => x !== n);
          } else if (k === "several") {
            if (v === "all") { settings.several = true; settings.chapters = MIX.clean(Object.keys(window.CHAPTERS)); }
            else { settings.several = !settings.several; if (!settings.several) settings.chapters = [settings.chapters.includes(settings.latest) ? settings.latest : settings.chapters[0]]; }
          } else if (k === "count") {
            settings.count = v === "all" ? "all" : Number(v) || 10;
          } else if (k === "secs") {
            const n = Number(v);
            if (!SECS[settings.game] || !SECS[settings.game].includes(n)) return;
            settings.secsBy[settings.game] = n;
          } else if (k === "peak") {
            const n = Number(v);
            if (!PEAKS.includes(n)) return;
            settings.peak = n;
          } else return;
          lobbyErr = "";
          lastKey = ""; render();
          if (state && state.isHost && (state.status === "lobby" || state.status === "done")) pushSettings();
          return;
        }
        if (name === "start") return startGame(btn, false);
        if (name === "startnext") return startGame(btn, true);
        if (name === "answer") {
          if (!state || state.status !== "question" || myAnswerFor(state)) return;
          const qi = state.qi, choice = Number(btn.dataset.i);
          pending = { qi, choice };
          sent = { step: 3, text: state.question.choices[choice] };
          sfx("select");
          root.querySelectorAll(".vs-choice").forEach(b => { b.disabled = true; });
          btn.classList.add("picked");
          setNote("Locked in. Waiting for the others…");
          try {
            await post("/api/answer", { ...sess, qi, choice });
          } catch (e) {
            if (session !== sess) return;
            pending = null;
            // Let them try again if the question is still open; a 409 means the round already closed.
            if (state && state.status === "question" && state.qi === qi && !state.myAnswer) {
              root.querySelectorAll(".vs-choice").forEach(b => { b.disabled = false; b.classList.remove("picked"); });
            }
            setNote(friendly(e), offline);
            return;
          }
          if (session === sess) poll();
          return;
        }
        if (name === "stuck") { setStage(2, ""); return; }
        if (name === "tochoice") { if (dive && !dive.lt.locked) setStage(3, "Here are four answers. Pick the right one."); return; }
        if (name === "lk") { labKey(btn.dataset.v); return; }
        if (name === "dpick") {
          if (!dive || dive.stage !== 3) return;
          const i = Number(btn.dataset.i);
          if (!state || !state.question || !Array.isArray(state.question.choices) || !(i >= 0 && i < state.question.choices.length)) return;
          return diveAnswer(3, i);
        }
        if (name === "giveup") { if (dive) return diveAnswer(0); return; }
        if (name === "rstuck") { rLetters(""); return; }
        if (name === "rtochoice") { if (race && race.lt && !race.lt.locked) rChoice("Here are four answers. Pick the right one."); return; }
        if (name === "rlk") { rKey(btn.dataset.v); return; }
        if (name === "rpick") { rPick(Number(btn.dataset.i)); return; }
        if (name === "rgiveup") { rGiveUp(); return; }
        if (name === "rnext") { rNext(); return; }
        if (name === "rdone") { if (finale) { finale.until = 0; render(); } else poll(); return; }
        if (name === "rend") {
          if (!state || !state.isHost || state.status !== "racing") return;
          if (!(endArm && Date.now() - endArm < 3000)) {
            endArm = Date.now();
            renderRace(state);
            raceLater(() => { if (state && state.status === "racing") renderRace(state); }, 3100);
            return;
          }
          endArm = 0;
          btn.disabled = true;
          try { await post("/api/lobby", sess); }
          catch (e) { if (session === sess) { setRaceNote(friendly(e)); btn.disabled = false; } return; }
          if (session === sess) poll();
          return;
        }
        if (name === "again") {
          if (btn) btn.disabled = true;
          try { await post("/api/lobby", sess); }
          catch (e) { if (session === sess) { showError(friendly(e)); if (btn) btn.disabled = false; } return; }
          if (session === sess) poll();
          return;
        }
      }

      function onClick(e) {
        const b = e.target.closest("[data-act]");
        if (b && root.contains(b) && !b.disabled) act(b.dataset.act, b);
      }
      function onToggle(e) { if (e.target && e.target.classList.contains("rc-all")) histOpen = e.target.open; }   // survives a redraw
      function onSubmit(e) {
        if (e.target && e.target.id === "vsRecallForm") { e.preventDefault(); doRecall(); }
        else if (e.target && e.target.id === "rcRecallForm") { e.preventDefault(); rRecall(); }
      }
      function onInput(e) {
        if (e.target && e.target.id === "vsRecall" && dive) { dive.typed = e.target.value; typeSfx(); }
        else if (e.target && e.target.id === "rcRecall" && race && race.view === "recall") { race.typed = e.target.value; typeSfx(); typingPing(); }
      }
      function onKey(e) {
        if (alive && session && state && state.status === "racing") { raceKeyDown(e); return; }
        if (!alive || !session || !state || state.status !== "question" || myAnswerFor(state)) return;
        if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
        const tgt = e.target;
        const typing = tgt && (/^(INPUT|TEXTAREA|SELECT)$/.test(tgt.tagName) || tgt.isContentEditable);
        if (isDive(state)) {
          if (!dive || typing) return;
          if (dive.stage === 2) {
            if (tgt && tgt.tagName === "BUTTON" && (e.key === "Enter" || e.key === " ") && !tgt.classList.contains("vs-key")) return;
            if (e.key === "Enter") { e.preventDefault(); if (!e.repeat) labKey("ENTER"); }
            else if (e.key === "Backspace") { e.preventDefault(); labKey("BACK"); }
            else if (/^[a-zA-Z]$/.test(e.key) && !e.repeat) { e.preventDefault(); labKey(e.key.toUpperCase()); }
            return;
          }
          if (dive.stage === 3 && !e.repeat && /^[1-9]$/.test(e.key)) {
            const b = root.querySelector(`.vs-choice[data-act="dpick"][data-i="${Number(e.key) - 1}"]`);
            if (b && !b.disabled) { e.preventDefault(); act("dpick", b); }
          }
          return;
        }
        if (e.repeat || typing) return;
        if (!/^[1-9]$/.test(e.key)) return;
        const b = root.querySelector(`.vs-choice[data-i="${Number(e.key) - 1}"]`);
        if (b && !b.disabled) { e.preventDefault(); act("answer", b); }
      }
      // Closing or reloading the tab: leave the room so the host role moves on and nobody waits on a ghost.
      function onPageHide() { if (session) { sendLeave(session); showEntry(); } else if (connecting) showEntry(); }
      // The online host is about to close or reload the tab with others in the room: let the browser ask first.
      function onBeforeUnload(e) { if (session && hosting() && state && state.players.length > 1) { e.preventDefault(); e.returnValue = ""; } }
      root.addEventListener("click", onClick);
      root.addEventListener("toggle", onToggle, true);   // toggle doesn't bubble
      root.addEventListener("submit", onSubmit);
      root.addEventListener("input", onInput);
      document.addEventListener("keydown", onKey);
      window.addEventListener("pagehide", onPageHide);
      window.addEventListener("beforeunload", onBeforeUnload);

      function cleanup() {
        const s = session;
        alive = false;
        try {
          ctrl.abort();
          clearTimeout(leaveTimer); clearTimeout(copyTimer);
          stopPolling();
          document.removeEventListener("keydown", onKey);
          window.removeEventListener("pagehide", onPageHide);
          window.removeEventListener("beforeunload", onBeforeUnload);
          root.removeEventListener("click", onClick);
          root.removeEventListener("toggle", onToggle, true);
          root.removeEventListener("submit", onSubmit);
          root.removeEventListener("input", onInput);
          stopScene();
          raceTimers.forEach(clearTimeout); raceTimers = [];
        } catch (e) {}
        session = null; state = null; dive = null; race = null; prog = null;
        sendLeave(s);
        hangUp();
      }
      // For the shell (index.html): ask before the Modes button ends an online room, and take a #join- link
      // that arrives while this mode is open.
      cleanup.confirmLeave = btn => confirmLeave(btn);
      cleanup.join = code => {
        if (session || connecting) { setNote("You are already in a room. Leave it first to join another."); return true; }
        joinCode = code;
        if (online) showEntry();
        return true;
      };
      return cleanup;
    };
  }

  window.registerMode({
    id: "vs",
    name: "Head-to-Head",
    tagline: "Race friends online or on the same Wi-Fi. Everyone gets the same question on the same clock; the fastest right answer scores the most.",
    inspiredBy: "multiplayer quiz nights",
    order: 5,
    mount: makeMount("quiz")
  });
  window.registerMode({
    id: "vsdive",
    name: "Gene Dive Multiplayer",
    tagline: "Summit Race: Gene Dive against friends, online or on the same Wi-Fi. Every solve flies your biplane past one more mountain, a miss drops it back, first to the peak wins. The longest race goes to space. Watch rivals' progress live, never what they type.",
    inspiredBy: "Gene Dive + krillion.io",
    order: 6,
    mount: makeMount("race")
  });
  window.registerMode({
    id: "vsexam4",
    exam: 4,
    name: "Exam Dive Multiplayer",
    tagline: "Race friends up the mountain on the practice exam, online or on the same Wi-Fi. First to the peak wins.",
    order: 2,
    mount: makeMount("race", 4)
  });
  window.registerMode({
    id: "vslab2",
    exam: 2,
    name: "Lab Dive Multiplayer",
    tagline: "Race friends up the mountain on the lab exam, online or on the same Wi-Fi. First to the peak wins.",
    order: 2,
    mount: makeMount("race", 2)
  });
})();
