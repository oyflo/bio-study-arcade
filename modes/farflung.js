// "Gene Atlas Expedition" — inspired by the mechanics of farflung.game:
// a short run of prompts, you answer each by dropping a pin on a map,
// several answers can be right, and rarer right answers travel further.
// Here the "map" is a map of Chapter 17 answer words (from data.js), grouped
// into regions by lecture video. Every answer and word comes from data.js.
(function () {
  "use strict";

  var ID = "farflung";
  var P = ".mode-" + ID;

  // Extra right answers per question now come from each chapter's data (q.also).

  var TIERS = {
    uncharted: { name: "Uncharted", km: 1300 },
    elusive: { name: "Elusive", km: 850 },
    rare: { name: "Rare", km: 550 },
    uncommon: { name: "Uncommon", km: 300 },
    common: { name: "Common", km: 120 }
  };
  var TIER_ORDER = ["uncharted", "elusive", "rare", "uncommon", "common"];

  function pretty(w) {
    var special = { RNA: "RNA", RRNA: "rRNA", AUG: "AUG" };
    return special[w] || (w.charAt(0) + w.slice(1).toLowerCase());
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // Pixel-art restyle (ART.md): aerial map seen from the biplane. Water + pixel
  // islands (regions), signpost tiles, pixel flags for pins, VT323 numbers.
  var STEP = "polygon(0 8px,8px 8px,8px 0,calc(100% - 8px) 0,calc(100% - 8px) 8px,100% 8px,100% calc(100% - 8px),calc(100% - 8px) calc(100% - 8px),calc(100% - 8px) 100%,8px 100%,8px calc(100% - 8px),0 calc(100% - 8px))";
  var CSS = [
    P + " .ff-wrap{max-width:900px;margin:0 auto;display:flex;flex-direction:column;gap:14px}",
    P + " .ff-title{font-family:var(--pixel);font-size:40px;font-weight:400;line-height:1;margin:0;text-transform:uppercase;letter-spacing:2px;text-shadow:-2px 0 var(--accent-3),2px 0 var(--accent)}",
    P + " .ff-sub{color:var(--muted);margin:0;line-height:1.5;font-size:16px}",
    P + " .ff-panel{background:var(--panel);border:var(--line) solid var(--accent);border-radius:0;box-shadow:var(--shadow);padding:16px}",
    P + " .ff-rules{margin:0;padding-left:0;list-style:none;line-height:1.55;color:var(--text);font-size:16px}",
    P + " .ff-rules li{margin:4px 0;padding-left:20px;position:relative}",
    P + " .ff-rules li::before{content:'';position:absolute;left:2px;top:.55em;width:8px;height:8px;background:var(--accent-2);box-shadow:2px 2px 0 var(--mountain-dark)}",
    P + " .ff-opts{display:flex;flex-wrap:wrap;gap:16px;align-items:center}",
    P + " .ff-optgroup{display:flex;flex-direction:column;gap:6px}",
    P + " .ff-optlabel{font-family:var(--pixel);font-size:18px;color:var(--muted);text-transform:uppercase;letter-spacing:2px;line-height:1}",
    P + " .ff-seg{display:inline-flex;border:var(--line) solid var(--accent);box-shadow:var(--shadow);border-radius:0;overflow:hidden}",
    P + " .ff-seg button{background:var(--panel);border:0;border-radius:0;padding:6px 14px;color:var(--muted);font-family:var(--pixel);font-size:20px;text-transform:uppercase;letter-spacing:1px;cursor:pointer}",
    P + " .ff-seg button+button{border-left:var(--line) solid var(--panel-2)}",
    P + " .ff-seg button[aria-pressed=true]{background:var(--accent);color:var(--bg)}",
    P + " .ff-btn{font-family:var(--pixel);font-size:22px;text-transform:uppercase;letter-spacing:2px;border-radius:0;cursor:pointer}",
    P + " .ff-btn:disabled{opacity:.4;cursor:not-allowed}",
    P + " .ff-btn:focus-visible," + P + " .ff-tile:focus-visible," + P + " .ff-seg button:focus-visible," + P + " .ff-link:focus-visible{outline:var(--line) solid var(--accent-2);outline-offset:3px}",
    P + " .ff-tierkey{display:flex;flex-wrap:wrap;gap:8px}",
    P + " .ff-chip{display:inline-flex;align-items:center;gap:6px;font-family:var(--pixel);font-size:18px;line-height:1;padding:4px 9px;border-radius:0;border:var(--line) solid currentColor;background:var(--panel);text-transform:uppercase;letter-spacing:1px;white-space:nowrap}",
    P + " .t-common{color:var(--muted)}",
    P + " .t-uncommon{color:var(--good)}",
    P + " .t-rare{color:var(--accent)}",
    P + " .t-elusive{color:var(--accent-2)}",
    P + " .t-uncharted{color:var(--accent-3)}",
    // pixel flag icon (inline) — pole + notched pennant
    P + " .ff-flag{display:inline-block;position:relative;width:12px;height:16px;vertical-align:-2px;flex:0 0 auto;image-rendering:pixelated}",
    P + " .ff-flag::before{content:'';position:absolute;left:0;top:0;width:2px;height:16px;background:currentColor}",
    P + " .ff-flag::after{content:'';position:absolute;left:2px;top:0;width:10px;height:8px;background:var(--accent-3);clip-path:polygon(0 0,100% 0,70% 50%,100% 100%,0 100%)}",
    // HUD + route
    P + " .ff-hud{display:flex;align-items:center;gap:12px;flex-wrap:wrap}",
    P + " .ff-km{font-family:var(--pixel);font-size:34px;line-height:1;color:var(--accent-2);text-shadow:2px 2px 0 var(--mountain-dark);letter-spacing:1px}",
    P + " .ff-hud .ff-hint{font-family:var(--pixel);font-size:20px;text-transform:uppercase;letter-spacing:2px}",
    P + " .ff-clock{font-family:var(--pixel);font-size:22px;line-height:1;color:var(--text);margin-left:auto;padding:4px 10px;background:var(--panel);border:var(--line) solid var(--accent);box-shadow:var(--shadow);letter-spacing:1px}",
    P + " .ff-clock.low{color:var(--bad);border-color:var(--bad)}",
    P + " .ff-route{display:flex;align-items:center;flex:1 1 100%;gap:0;min-height:18px;flex-wrap:wrap;row-gap:4px}",
    P + " .ff-stop{width:14px;height:14px;border-radius:0;border:var(--line) solid var(--mountain);background:var(--panel);flex:0 0 auto;image-rendering:pixelated}",
    P + " .ff-stop.cur{border-color:var(--accent-2);background:var(--accent-2);box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--accent-2)}",
    P + " .ff-stop.hit{background:var(--accent);border-color:var(--accent)}",
    P + " .ff-stop.miss{background:var(--bad);border-color:var(--bad)}",
    P + " .ff-leg{flex:1 1 auto;height:4px;background:repeating-linear-gradient(90deg,var(--mountain) 0 4px,transparent 4px 8px)}",
    P + " .ff-leg.done{background:var(--accent)}",
    // prompt card
    P + " .ff-card{background:var(--panel);border:var(--line) solid var(--accent);box-shadow:var(--shadow);border-radius:0;padding:14px 18px;display:flex;flex-direction:column;gap:8px}",
    P + " .ff-cardtop{display:flex;justify-content:space-between;gap:10px;font-family:var(--pixel);font-size:18px;line-height:1;color:var(--muted);text-transform:uppercase;letter-spacing:2px}",
    P + " .ff-q{font-family:var(--font);font-size:20px;font-weight:700;line-height:1.35;margin:0;color:var(--text)}",
    P + " .ff-cluebar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;font-size:16px}",
    P + " .ff-link{background:none;border:0;padding:0;color:var(--accent-2);text-decoration:underline;text-underline-offset:3px;font-family:var(--pixel);font-size:20px;text-transform:uppercase;letter-spacing:1px;cursor:pointer}",
    P + " .ff-clue{color:var(--accent-2);font-family:var(--font);font-size:16px}",
    // map: sea seen from the air, with a drifting pixel cloud shadow
    P + " .ff-map{position:relative;overflow:hidden;border-radius:0;border:var(--line) solid var(--accent);box-shadow:var(--shadow);padding:16px;display:grid;grid-template-columns:1fr 1fr;gap:16px;image-rendering:pixelated;" +
      "background-color:var(--sky-top);background-image:linear-gradient(90deg,var(--sky-mid) 8px,transparent 8px),linear-gradient(90deg,var(--sky-mid) 4px,transparent 4px);background-size:64px 40px,48px 28px;background-position:12px 10px,40px 30px}",
    P + " .ff-map::after{content:'';position:absolute;top:30%;left:-120px;width:16px;height:8px;pointer-events:none;z-index:3;background:var(--cloud);opacity:.6;" +
      "box-shadow:16px 0 var(--cloud),32px 0 var(--cloud),48px 0 var(--cloud),8px -8px var(--cloud),24px -8px var(--cloud),40px -8px var(--cloud),24px -16px var(--cloud),0 8px var(--cloud-shade),16px 8px var(--cloud-shade),32px 8px var(--cloud-shade),48px 8px var(--cloud-shade),64px 0 var(--cloud);" +
      "animation:ffFarflungCloud 38s linear infinite}",
    "@keyframes ffFarflungCloud{from{transform:translateX(0)}to{transform:translateX(1200px)}}",
    // island = region: stepped pixel coastline (sand rim) around a grass field
    P + " .ff-region{position:relative;z-index:1;filter:drop-shadow(4px 0 0 var(--snow)) drop-shadow(-4px 0 0 var(--snow)) drop-shadow(0 4px 0 var(--snow)) drop-shadow(0 -4px 0 var(--snow)) drop-shadow(4px 4px 0 var(--mountain-dark))}",
    P + " .ff-island{background-color:var(--grass);background-image:linear-gradient(90deg,rgba(0,0,0,.08) 4px,transparent 4px),linear-gradient(rgba(0,0,0,.08) 4px,transparent 4px);background-size:24px 24px,24px 24px;background-position:6px 10px,14px 2px;padding:10px 12px 14px;display:flex;flex-direction:column;gap:10px;height:100%;box-sizing:border-box;clip-path:" + STEP + "}",
    P + " .ff-rname{align-self:flex-start;font-family:var(--pixel);font-size:18px;line-height:1;color:var(--text);background:var(--mountain-dark);padding:3px 8px;text-transform:uppercase;letter-spacing:2px;box-shadow:2px 2px 0 var(--bg)}",
    P + " .ff-tiles{display:flex;flex-wrap:wrap;gap:12px 10px}",
    // tile = signpost: navy board on a little post
    P + " .ff-tile{position:relative;margin-bottom:6px;background:var(--panel);color:var(--text);border:var(--line) solid var(--mountain-dark);border-radius:0;box-shadow:3px 3px 0 var(--mountain-dark);padding:6px 10px;font-family:var(--pixel);font-size:21px;line-height:1;letter-spacing:1px;min-height:40px;cursor:pointer;transition:transform .08s steps(2),border-color .08s,background .08s}",
    P + " .ff-tile::before{content:'';position:absolute;left:50%;bottom:-8px;width:4px;height:6px;margin-left:-2px;background:var(--mountain-dark)}",
    P + " .ff-tile:hover:not(:disabled){border-color:var(--accent);transform:translateY(-2px)}",
    P + " .ff-tile:active:not(:disabled){transform:translate(2px,2px);box-shadow:none}",
    P + " .ff-tile:disabled{cursor:default}",
    P + " .ff-tile.sel{border-color:var(--accent-2);background:var(--accent-2);color:var(--bg)}",
    // planted flag on the chosen signpost
    P + " .ff-tile.sel::after{content:'';position:absolute;top:-20px;right:-4px;width:14px;height:22px;pointer-events:none;" +
      "background:linear-gradient(var(--accent-3),var(--accent-3)) 2px 0/12px 9px no-repeat,linear-gradient(var(--bg),var(--bg)) 0 0/2px 22px no-repeat;" +
      "clip-path:polygon(0 0,100% 0,75% 20%,100% 41%,2px 41%,2px 100%,0 100%);animation:ffFarflungPlant .18s steps(3) both}",
    "@keyframes ffFarflungPlant{from{transform:translateY(-8px);opacity:0}to{transform:none;opacity:1}}",
    P + " .ff-tile.pin-hit{border-color:var(--good);background:var(--good);color:var(--bg)}",
    P + " .ff-tile.pin-hit::after{background:linear-gradient(var(--accent-2),var(--accent-2)) 2px 0/12px 9px no-repeat,linear-gradient(var(--bg),var(--bg)) 0 0/2px 22px no-repeat}",
    P + " .ff-tile.pin-miss{border-color:var(--bad);background:var(--bad);color:var(--bg)}",
    P + " .ff-tile.pin-miss::after{background:linear-gradient(var(--bg),var(--bg)) 2px 0/12px 9px no-repeat,linear-gradient(var(--bg),var(--bg)) 0 0/2px 22px no-repeat}",
    P + " .ff-tile.valid{border-style:dashed;border-color:currentColor;background:var(--panel)}",
    P + " .ff-tile.faded{opacity:.4}",
    P + " .ff-actions{display:flex;gap:12px;flex-wrap:wrap;align-items:center}",
    P + " .ff-hint{font-size:14px;color:var(--muted)}",
    P + " .ff-dropbar{position:sticky;bottom:0;z-index:5;background:var(--bg);padding:10px 0;border-top:var(--line) solid var(--accent)}",
    P + " .ff-dropbar .ff-flag::before{background:currentColor}",
    // camp (reveal)
    P + " .ff-camp{border-left-width:8px;border-left-color:var(--good);animation:ffFarflungIn .2s steps(3) both}",
    P + " .ff-camp.miss{border-color:var(--bad)}",
    P + " .ff-camphead{font-family:var(--pixel);font-size:28px;line-height:1.05;font-weight:400;text-transform:uppercase;letter-spacing:1px;margin:0 0 8px;color:var(--good)}",
    P + " .ff-camp.miss .ff-camphead{color:var(--bad)}",
    P + " .ff-answer{margin:0 0 12px;line-height:1.5;font-size:16px}",
    P + " .ff-validlist{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}",
    "@keyframes ffFarflungIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}",
    // end
    P + " .ff-big{font-family:var(--pixel);font-size:64px;line-height:1;font-weight:400;color:var(--accent-2);margin:0 0 6px;text-shadow:-3px 0 var(--accent-3),3px 0 var(--accent),4px 4px 0 var(--bg)}",
    P + " .ff-statrow{display:flex;flex-wrap:wrap;gap:8px}",
    P + " .ff-missed{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}",
    P + " .ff-missed li{background:var(--panel-2);border:var(--line) solid var(--mountain);border-radius:0;padding:10px 12px;line-height:1.45;font-size:16px}",
    P + " .ff-missed .mq{font-weight:700}",
    P + " .ff-missed .ma{color:var(--accent)}",
    "@media (max-width:640px){" +
      P + " .ff-map{grid-template-columns:1fr;padding:10px;gap:12px}" +
      P + " .ff-q{font-size:18px}" +
      P + " .ff-tile{font-size:19px;padding:6px 9px}" +
      P + " .ff-title{font-size:32px}" +
      P + " .ff-big{font-size:48px}" +
      P + " .ff-km{font-size:28px}" +
    "}",
    "@media (prefers-reduced-motion:reduce){" +
      P + " .ff-map::after{animation:none;left:60%}" +
      P + " .ff-tile.sel::after," + P + " .ff-camp{animation:none}" +
      P + " .ff-tile{transition:none}" +
    "}"
  ].join("\n");

  window.registerMode({
    id: ID,
    name: "Gene Atlas Expedition",
    tagline: "Pin the answer on a map of chapter key words. Many cards have more than one right answer, and rarer ones travel farther.",
    inspiredBy: "farflung.game",
    order: 2,
    mount: function (el, api) {
      var Q = api.data.questions;

      // ----- Build the map: unique answer words grouped by lecture video -----
      // With several chapters, every chapter has its own map and its own rarities: key(q, word) keeps them apart.
      var MIX = window.CHAPTER_MIX;
      function key(q, w) { return (q.ch || 0) + ":" + w; }
      var regions = {}; // video -> [word]
      var labels = {};  // video -> its name
      var maps = {};    // chapter (0 = the only one) -> [video]
      var seen = {};
      Q.forEach(function (q) {
        if (seen[key(q, q.word)]) return;
        seen[key(q, q.word)] = true;
        if (!regions[q.video]) {
          regions[q.video] = [];
          labels[q.video] = MIX.videoLabel(q);
          (maps[q.ch || 0] = maps[q.ch || 0] || []).push(q.video);
        }
        regions[q.video].push(q.word);
      });
      Object.keys(maps).forEach(function (c) { maps[c].sort(function (a, b) { return a - b; }); });

      // Valid answers per question + how many cards each word answers (rarity).
      var valid = {};
      var freq = {};
      Q.forEach(function (q) {
        var set = [q.word];
        (q.also || []).forEach(function (w) { if (seen[key(q, w)] && set.indexOf(w) < 0) set.push(w); });
        valid[q.id] = set;
        set.forEach(function (w) { freq[key(q, w)] = (freq[key(q, w)] || 0) + 1; });
      });
      function tierOf(q, w) {
        var set = valid[q.id];
        if (set.length >= 2 && freq[key(q, w)] === 1) {
          var ones = set.filter(function (x) { return freq[key(q, x)] === 1; });
          if (ones.length === 1) return "uncharted";
        }
        var f = freq[key(q, w)];
        if (f <= 1) return "elusive";
        if (f === 2) return "rare";
        if (f === 3) return "uncommon";
        return "common";
      }
      function sortedValid(q) {
        return valid[q.id].slice().sort(function (a, b) {
          return TIER_ORDER.indexOf(tierOf(q, a)) - TIER_ORDER.indexOf(tierOf(q, b));
        });
      }

      // ----- State -----
      var settings = { count: 5, clock: false };
      var S = null; // run state
      var clockTimer = null;
      var root = document.createElement("div");
      root.className = "ff-wrap";
      var style = document.createElement("style");
      style.textContent = CSS;
      el.appendChild(style);
      el.appendChild(root);

      function stopClock() { if (clockTimer) { clearInterval(clockTimer); clockTimer = null; } }
      function toTop() {
        var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        try { window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); } catch (e) {}
      }

      // ----- Start screen -----
      function renderStart() {
        stopClock();
        S = null;
        var tierKey = TIER_ORDER.map(function (k) {
          return '<span class="ff-chip t-' + k + '">' + TIERS[k].name + " · " + TIERS[k].km + " km</span>";
        }).join("");
        root.innerHTML =
          '<h2 class="ff-title px-title">Gene Atlas Expedition</h2>' +
          '<p class="ff-sub">Travel across a map of ' + (api.chapters.length > 1 ? "each chapter’s" : "this chapter’s") + ' answer words. Each stop is a concept-check question. Tap the word on the map that answers it, then drop your pin.</p>' +
          '<div class="ff-panel px-panel"><ul class="ff-rules">' +
            "<li>Some questions have <b>more than one</b> right word on the map.</li>" +
            "<li>Words that answer lots of questions (like RNA) are <b>Common</b> and only go a short way. Words that answer just one or two are rarer and go <b>farther</b>.</li>" +
            "<li>On a card with several answers, the one most specific word is <b>Uncharted</b>, the longest trip.</li>" +
            "<li>Stuck? Show the clue, but that stop only counts for half the distance.</li>" +
            "<li>A wrong pin goes nowhere: 0 km.</li>" +
          "</ul></div>" +
          '<div class="ff-tierkey">' + tierKey + "</div>" +
          '<div class="ff-panel px-panel ff-opts">' +
            '<div class="ff-optgroup"><span class="ff-optlabel">Stops</span><div class="ff-seg" data-opt="count">' +
              [5, 10, Q.length].filter(function (n, i, a) { return n <= Q.length && a.indexOf(n) === i; }).map(function (n) {
                return '<button type="button" data-v="' + n + '" aria-pressed="' + (settings.count === n) + '">' + (n === Q.length ? "All " + n : n) + "</button>";
              }).join("") +
            "</div></div>" +
            '<div class="ff-optgroup"><span class="ff-optlabel">Clock</span><div class="ff-seg" data-opt="clock">' +
              '<button type="button" data-v="0" aria-pressed="' + !settings.clock + '">Untimed</button>' +
              '<button type="button" data-v="1" aria-pressed="' + settings.clock + '">12 s per stop</button>' +
            "</div></div>" +
          "</div>" +
          '<div class="ff-actions"><button type="button" class="ff-btn px-btn primary" data-act="go">Take off →</button>' +
          '<span class="ff-hint">Keys: arrows move on the map, Enter picks a word, Enter again drops the pin.</span></div>';

        root.querySelectorAll(".ff-seg").forEach(function (seg) {
          seg.addEventListener("click", function (e) {
            var b = e.target.closest("button");
            if (!b) return;
            if (seg.dataset.opt === "count") settings.count = +b.dataset.v;
            else settings.clock = b.dataset.v === "1";
            seg.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
          });
        });
        root.querySelector('[data-act="go"]').addEventListener("click", startRun);
        root.querySelector('[data-act="go"]').focus();
      }

      // ----- Run -----
      function startRun() {
        var deck = api.shuffle(Q).slice(0, Math.min(settings.count, Q.length));
        S = {
          deck: deck, i: 0, km: 0,
          results: [], // {q, ok, word, tier, km, clue, timedOut}
          selected: null, revealed: false, clueShown: false,
          timeLeft: settings.clock ? deck.length * 12 : 0
        };
        if (settings.clock) {
          clockTimer = setInterval(function () {
            if (!S) return stopClock();
            S.timeLeft--;
            updateClock();
            if (S.timeLeft > 0 && S.timeLeft <= 5) sfx("tick");
            if (S.timeLeft <= 0) { stopClock(); timeUp(); }
          }, 1000);
        }
        renderStop();
        toTop();
      }

      function updateClock() {
        var c = root.querySelector(".ff-clock");
        if (!c || !S) return;
        var t = Math.max(0, S.timeLeft);
        c.textContent = "TIME " + Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
        c.classList.toggle("low", t <= 10);
      }

      function routeHTML() {
        if (S.deck.length > 40) return '<div class="ff-route" aria-hidden="true"></div>';   // too long to draw; "Stop 3 of 90" says it
        var parts = [];
        S.deck.forEach(function (q, idx) {
          var r = S.results[idx];
          var cls = r ? (r.ok ? "hit" : "miss") : (idx === S.i ? "cur" : "");
          if (idx > 0) parts.push('<span class="ff-leg ' + (S.results[idx - 1] ? "done" : "") + '"></span>');
          parts.push('<span class="ff-stop ' + cls + '" title="Stop ' + (idx + 1) + '"></span>');
        });
        return '<div class="ff-route" aria-hidden="true">' + parts.join("") + "</div>";
      }

      function renderStop() {
        var q = S.deck[S.i];
        S.selected = null; S.revealed = false; S.clueShown = false;
        var n = valid[q.id].length;
        var mapHTML = maps[q.ch || 0].map(function (v) {
          return '<div class="ff-region"><div class="ff-island"><span class="ff-rname">Isle ' + (v % MIX.STEP) + " · " + labels[v] + '</span><div class="ff-tiles">' +
            regions[v].map(function (w) {
              return '<button type="button" class="ff-tile" data-w="' + w + '">' + esc(pretty(w)) + "</button>";
            }).join("") + "</div></div></div>";
        }).join("");

        root.innerHTML =
          '<div class="ff-hud"><span class="ff-km">' + S.km.toLocaleString() + " km</span>" +
            '<span class="ff-hint">Stop ' + (S.i + 1) + " of " + S.deck.length + "</span>" +
            (settings.clock ? '<span class="ff-clock"></span>' : "") +
            routeHTML() + "</div>" +
          '<div class="ff-card"><div class="ff-cardtop"><span>' + MIX.videoLabel(q) + "</span><span>" +
            (n > 1 ? n + " answers on the map" : "1 answer on the map") + "</span></div>" +
            '<p class="ff-q">' + esc(q.q) + "</p>" +
            '<div class="ff-cluebar"><button type="button" class="ff-link" data-act="clue">Show clue (half distance)</button></div>' +
          "</div>" +
          '<div class="ff-map" role="group" aria-label="Answer map">' + mapHTML + "</div>" +
          '<div class="ff-actions ff-dropbar"><button type="button" class="ff-btn px-btn primary" data-act="drop" disabled><span class="ff-flag" aria-hidden="true"></span> Drop pin</button>' +
            '<span class="ff-hint" data-role="pick">Pick a word on the map.</span></div>' +
          '<div data-role="camp"></div>';
        updateClock();

        root.querySelector('[data-act="clue"]').addEventListener("click", showClue);
        root.querySelector(".ff-map").addEventListener("click", function (e) {
          var t = e.target.closest(".ff-tile");
          if (!t || S.revealed) return;
          if (S.selected === t.dataset.w) { drop(); return; } // tap again to drop
          select(t.dataset.w);
        });
        root.querySelector('[data-act="drop"]').addEventListener("click", drop);
        var first = root.querySelector(".ff-tile");
        if (first && window.matchMedia && window.matchMedia("(pointer:fine)").matches) first.focus();
      }

      function showClue() {
        if (!S || S.revealed || S.clueShown) return;
        S.clueShown = true;
        var bar = root.querySelector(".ff-cluebar");
        bar.innerHTML = '<span class="ff-clue">Clue: ' + esc(S.deck[S.i].clue) + "</span>";
      }

      function sfx(n) { try { window.SFX && window.SFX.play(n); } catch (e) {} }

      function select(w) {
        if (S.selected !== w) sfx("select");
        S.selected = w;
        root.querySelectorAll(".ff-tile").forEach(function (t) { t.classList.toggle("sel", t.dataset.w === w); });
        var d = root.querySelector('[data-act="drop"]');
        d.disabled = false;
        root.querySelector('[data-role="pick"]').textContent = "Pin on " + pretty(w) + ". Drop it, or tap/Enter again.";
      }

      function drop() {
        if (!S || S.revealed || !S.selected) return;
        var q = S.deck[S.i];
        var w = S.selected;
        var ok = valid[q.id].indexOf(w) >= 0;
        var tier = ok ? tierOf(q, w) : null;
        var km = ok ? TIERS[tier].km : 0;
        if (ok && S.clueShown) km = Math.round(km / 2);
        S.km += km;
        S.revealed = true;
        S.results[S.i] = { q: q, ok: ok, word: w, tier: tier, km: km, clue: S.clueShown };
        api.record(q.id, ok);
        sfx("pop");
        var big = ok && (tier === "uncharted" || tier === "elusive") && !S.clueShown;
        var at = S.i, run = S;
        setTimeout(function () { if (S === run && S.revealed && !S.ended && S.i === at) sfx(ok ? (big ? "great" : "correct") : "wrong"); }, 160);
        reveal(q, w, ok, tier, km);
      }

      function reveal(q, w, ok, tier, km) {
        var set = valid[q.id];
        root.querySelectorAll(".ff-tile").forEach(function (t) {
          var tw = t.dataset.w;
          t.disabled = true;
          t.classList.remove("sel");
          if (tw === w) t.classList.add(ok ? "pin-hit" : "pin-miss", "sel");
          else if (set.indexOf(tw) >= 0) t.classList.add("valid", "t-" + tierOf(q, tw));
          else t.classList.add("faded");
        });
        root.querySelector('[data-act="drop"]').disabled = true;
        root.querySelector('[data-act="clue"]') && (root.querySelector('[data-act="clue"]').disabled = true);
        root.querySelector('[data-role="pick"]').textContent = "";
        var kmEl = root.querySelector(".ff-km");
        if (kmEl) kmEl.textContent = S.km.toLocaleString() + " km";
        var r = root.querySelector(".ff-route");
        if (r) r.outerHTML = routeHTML();

        var head = ok
          ? TIERS[tier].name + " find! +" + km + " km" + (S.clueShown ? " (clue used, half distance)" : "")
          : pretty(w) + " doesn't answer this one. 0 km.";
        var list = sortedValid(q).map(function (x) {
          var t = tierOf(q, x);
          return '<span class="ff-chip t-' + t + '">' + (x === w ? '<span class="ff-flag" aria-hidden="true"></span>' : "") + esc(pretty(x)) + " · " + TIERS[t].name + "</span>";
        }).join("");
        var last = S.i >= S.deck.length - 1;
        var camp = root.querySelector('[data-role="camp"]');
        camp.innerHTML =
          '<div class="ff-panel px-panel ff-camp ' + (ok ? "" : "miss") + '">' +
            '<p class="ff-camphead">' + esc(head) + "</p>" +
            '<p class="ff-answer"><b>Answer:</b> ' + esc(q.a) + "</p>" +
            '<div class="ff-optlabel" style="margin-bottom:6px">Right words on the map</div>' +
            '<div class="ff-validlist">' + list + "</div>" +
            '<button type="button" class="ff-btn px-btn primary" data-act="next">' + (last ? "Finish expedition →" : "Next stop →") + "</button>" +
          "</div>";
        var nb = camp.querySelector('[data-act="next"]');
        nb.addEventListener("click", next);
        nb.focus();
        if (camp.scrollIntoView) camp.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }

      function next() {
        if (!S || !S.revealed) return;
        if (S.i >= S.deck.length - 1) { stopClock(); renderEnd(false); return; }
        S.i++;
        sfx("whoosh");
        renderStop();
        toTop();
      }

      function timeUp() {
        if (!S) return;
        // Unanswered stops are listed as missed, but not recorded (they weren't answered).
        for (var k = 0; k < S.deck.length; k++) {
          if (!S.results[k]) S.results[k] = { q: S.deck[k], ok: false, word: null, tier: null, km: 0, timedOut: true };
        }
        renderEnd(true);
      }

      // ----- End screen -----
      function renderEnd(timedOut) {
        stopClock();
        sfx("fanfare");
        var res = S.results.filter(Boolean);
        var hits = res.filter(function (r) { return r.ok; });
        var missed = res.filter(function (r) { return !r.ok; });
        var maxKm = S.deck.reduce(function (sum, q) {
          return sum + Math.max.apply(null, valid[q.id].map(function (w) { return TIERS[tierOf(q, w)].km; }));
        }, 0);
        var pct = maxKm ? S.km / maxKm : 0;
        var rank = pct >= 0.85 ? "Legendary explorer" : pct >= 0.6 ? "Seasoned navigator" : pct >= 0.35 ? "Trail scout" : "Day-tripper";
        var counts = {};
        hits.forEach(function (r) { counts[r.tier] = (counts[r.tier] || 0) + 1; });
        var chips = TIER_ORDER.filter(function (k) { return counts[k]; }).map(function (k) {
          return '<span class="ff-chip t-' + k + '">' + counts[k] + " × " + TIERS[k].name + "</span>";
        }).join("");

        root.innerHTML =
          '<h2 class="ff-title px-title">' + (timedOut ? "Out of time! Expedition over" : "Expedition complete") + "</h2>" +
          '<div class="ff-panel px-panel">' +
            '<p class="ff-big">' + S.km.toLocaleString() + " km</p>" +
            '<p class="ff-sub">' + rank + " · " + hits.length + " of " + S.deck.length + " stops right · best possible " + maxKm.toLocaleString() + " km</p>" +
            (chips ? '<div class="ff-statrow" style="margin-top:10px">' + chips + "</div>" : "") +
          "</div>" +
          '<div class="ff-panel px-panel">' +
            (missed.length
              ? '<div class="ff-optlabel" style="margin-bottom:8px">Missed stops (' + missed.length + ")</div>" +
                '<ul class="ff-missed">' + missed.map(function (r) {
                  return '<li><div class="mq">' + esc(r.q.q) + "</div>" +
                    (r.timedOut ? '<div class="ff-hint">Time ran out before this stop</div>'
                      : '<div class="ff-hint">You pinned: ' + esc(pretty(r.word)) + "</div>") +
                    '<div class="ma">' + esc(r.q.a) + "</div></li>";
                }).join("") + "</ul>"
              : '<p class="ff-sub" style="margin:0">No missed stops. Every pin landed!</p>') +
          "</div>" +
          '<div class="ff-actions">' +
            '<button type="button" class="ff-btn px-btn primary" data-act="again">Fly again</button>' +
            '<button type="button" class="ff-btn px-btn alt" data-act="settings">Change settings</button>' +
            '<button type="button" class="ff-btn px-btn alt" data-act="home">Back to modes</button>' +
          "</div>";
        root.querySelector('[data-act="again"]').addEventListener("click", startRun);
        root.querySelector('[data-act="settings"]').addEventListener("click", renderStart);
        root.querySelector('[data-act="home"]').addEventListener("click", function () { api.home(); });
        root.querySelector('[data-act="again"]').focus({ preventScroll: true });
        toTop();
        S.revealed = true;
        S.ended = true;
      }

      // ----- Keyboard: arrow keys move on the map, Enter selects / drops / continues -----
      function moveFocus(dir) {
        var tiles = Array.prototype.slice.call(root.querySelectorAll(".ff-tile"));
        if (!tiles.length) return;
        var cur = document.activeElement;
        var idx = tiles.indexOf(cur);
        if (idx < 0) { tiles[0].focus(); return; }
        if (dir === "left" || dir === "right") {
          var ni = (idx + (dir === "right" ? 1 : -1) + tiles.length) % tiles.length;
          tiles[ni].focus();
          return;
        }
        var a = cur.getBoundingClientRect();
        var ax = a.left + a.width / 2, ay = a.top + a.height / 2;
        var best = null, bestScore = Infinity;
        tiles.forEach(function (t) {
          if (t === cur) return;
          var b = t.getBoundingClientRect();
          var bx = b.left + b.width / 2, by = b.top + b.height / 2;
          var dy = by - ay;
          if (dir === "down" ? dy <= 4 : dy >= -4) return;
          var score = Math.abs(dy) + Math.abs(bx - ax) * 2;
          if (score < bestScore) { bestScore = score; best = t; }
        });
        if (best) best.focus();
      }

      function onKey(e) {
        if (!S || S.ended || !root.isConnected) return;
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        var k = e.key;
        var onTile = document.activeElement && document.activeElement.classList && document.activeElement.classList.contains("ff-tile");
        if (!S.revealed) {
          if (k === "ArrowLeft" || k === "ArrowRight" || k === "ArrowUp" || k === "ArrowDown") {
            e.preventDefault();
            moveFocus(k.replace("Arrow", "").toLowerCase());
          } else if (k === "Enter" && !onTile && S.selected && (!document.activeElement || document.activeElement.tagName !== "BUTTON")) {
            e.preventDefault();
            drop();
          }
          // Enter/Space on a focused tile triggers its click (select, or drop if already selected).
        } else if (k === "Enter") {
          // Let focused controls (the Next button, the shell's Modes button, etc.)
          // handle Enter themselves; only advance when focus is on nothing in particular.
          var ae = document.activeElement;
          var onCtl = ae && ae !== document.body && /^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(ae.tagName);
          var nb = root.querySelector('[data-act="next"]');
          if (nb && !onCtl) { e.preventDefault(); next(); }
        }
      }
      document.addEventListener("keydown", onKey);

      renderStart();

      return function cleanup() {
        stopClock();
        document.removeEventListener("keydown", onKey);
        S = null;
      };
    }
  });
})();
