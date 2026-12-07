/* Room engine: a JavaScript port of server.py's multiplayer room logic. No DOM, no network.
   Online play runs this in the host's browser (net.js carries the requests); LAN play still uses server.py.
   Keep the two in step: the same request must give the same status and JSON.

   const eng = RoomEngine.create({ now, random, code, maxPlayers, fixedHost, newPid });
     now()      seconds as a float            (default: the clock)
     random()   [0, 1), picks the golden question (default: Math.random)
     code       this room's code              (required; one engine runs one room)
     maxPlayers default 8
     fixedHost  default true: the creator is always the host, and the room closes when they leave.
                false = server.py's rule (an away or leaving host hands over to someone present)
     newPid()   default: 128 random bits as hex
   eng.handle(method, path, body) -> { status, json }   never throws; json shares nothing with the room
                                                        (body: a JSON value; null or missing = no body)
   eng.hasRoom() -> bool                                false before create and after the room closes

   On purpose different from server.py: GET /api/state takes {code, pid} as its body, lanUrl is always "",
   /api/create works once, and fixedHost / code / maxPlayers / pids are as above.
   A race keeps only each player's newest MAX_HISTORY answers for the results list (totals still count them all).
   JSON numbers in JS can't tell 1.0 from 1, so 1.0 counts as an integer here. */
(function () {
  "use strict";
  const REVEAL_SECS = 5;          // how long the answer stays up between questions
  const ACTIVE_SECS = 8;          // a player not seen for this long stops holding up the round
  const HOST_AWAY_SECS = 20;      // (fixedHost off) a host not seen for this long hands the role over
  const GHOST_SECS = 300;         // when a room is full, players not seen for this long make room
  const ROOM_TTL = 3 * 3600;      // a room idle this long is deleted
  const MAX_BODY = 64 * 1024;
  const GAMES = ["quiz", "dive", "race"];
  const SECS_OPTIONS = { quiz: [10, 15, 20, 30], dive: [30, 45, 60, 90], race: [30, 45, 60, 90] };  // race ignores secs
  const SECS_DEFAULT = { quiz: 15, dive: 60, race: 60 };
  const DIVE_BASE = [0, 300, 200, 100];   // by step: points for recall / letter lab / picking
  const RACE_CLIMB = [0, 300, 200, 100];  // by step: ft for recall / letter lab / correct pick; golden x2
  const PEAKS = [1000, 1500, 2500, 10000];                        // 10000 = the long "Space race"
  const STAGE_STARTS = { 10000: [0, 2500, 4000, 6000, 8000] };    // ft where a miss lands, by peak; any other peak: only 0
  const PEAK_DEFAULT = 1500;
  const REVIEW_GAP = 4;           // a miss or pick-only answer comes back this many questions later
  const MAX_HISTORY = 400;        // answers kept per racer: a guest giving up nonstop must not grow memory or results
  const TYPING_SECS = 1.5;        // "typing" shows this long after the last typing ping
  const TILE_COLOURS = ["hit", "near", "miss"];
  const WORD_RE = /^[A-Z]{3,11}$/;
  const KEYWORD_MAX = 600;
  const REJECT_MAX = 1200;
  const POST_PATHS = ["/api/join", "/api/start", "/api/answer", "/api/lobby", "/api/leave",
    "/api/settings", "/api/progress"];

  // ---------- Python semantics ----------

  const isInt = Number.isInteger;                 // false for booleans, strings, null
  const isStr = (x) => typeof x === "string";
  const isDict = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
  const orNull = (x) => (x === undefined ? null : x);

  // what str.split() / str.strip() treat as whitespace (JS's \s differs: \x1c-\x1f, \x85, U+FEFF)
  const WS = "\\t-\\r\\x1c-\\x20\\x85\\xa0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000";
  const WS_ONE = new RegExp("[" + WS + "]");
  function strip(s) {             // a loop, not /ws+$/: that regex is quadratic on a long run of spaces
    let a = 0, b = s.length;
    while (a < b && WS_ONE.test(s[a])) a++;
    while (b > a && WS_ONE.test(s[b - 1])) b--;
    return s.slice(a, b);
  }

  // len() and s[:n] count characters, not UTF-16 units, so an emoji is never cut in half
  const len = (s) => Array.from(s).length;
  const head = (s, n) => (s.length <= n ? s : Array.from(s).slice(0, n).join(""));

  function pyNum(x) {
    // not for 1e21 and up: written out, 64 KB of "1e+308" would become megabytes
    if (isInt(x) && Math.abs(x) < 1e21) return BigInt(x).toString();
    if (Math.abs(x) >= 1e-4) return String(x);
    return x.toExponential().replace(/e-(\d)$/, "e-0$1");
  }

  function pyRepr(x) {
    if (x === null) return "None";
    if (typeof x === "boolean") return x ? "True" : "False";
    if (typeof x === "number") return pyNum(x);
    if (Array.isArray(x)) return "[" + x.map(pyRepr).join(", ") + "]";
    if (isDict(x)) return "{" + Object.keys(x).map((k) => pyRepr(k) + ": " + pyRepr(x[k])).join(", ") + "}";
    const quote = x.includes("'") && !x.includes('"') ? '"' : "'";
    let out = "";
    for (const c of x) {
      if (c === quote || c === "\\") out += "\\" + c;
      else if (c === "\n") out += "\\n";
      else if (c === "\r") out += "\\r";
      else if (c === "\t") out += "\\t";
      else if (c === " " || !/[\p{C}\p{Z}]/u.test(c)) out += c;
      else {
        const n = c.codePointAt(0), h = n.toString(16);
        out += n < 256 ? "\\x" + h.padStart(2, "0") : n < 65536 ? "\\u" + h.padStart(4, "0") : "\\U" + h.padStart(8, "0");
      }
    }
    return quote + out + quote;
  }

  /** str(x or "") for any JSON value. */
  function text(x) {
    if (isStr(x)) return x;
    if (x === undefined || x === null || x === false || x === 0) return "";
    if (typeof x === "object" && Object.keys(x).length === 0) return "";
    return pyRepr(x);
  }

  /** Python 3 round(): halves go to the even neighbour. */
  function roundHalfEven(x) {
    const f = Math.floor(x), d = x - f;
    return d > 0.5 || (d === 0.5 && f % 2 !== 0) ? f + 1 : f;
  }

  function utf8Len(s) {
    let n = 0;
    for (const c of s) { const p = c.codePointAt(0); n += p < 0x80 ? 1 : p < 0x800 ? 2 : p < 0x10000 ? 3 : 4; }
    return n;
  }

  // ---------- input validation ----------

  const DROP = /^[\p{Cc}\p{Cs}\u202a-\u202e\u2066-\u2069]$/u;

  /** Whitespace runs become one space; control characters and bidi overrides (they can scramble the scoreboard)
      are dropped; at most 16 characters. One character at a time, stopping at 16: a huge name costs little, and
      Safari's regex engine misses a lone surrogate that sits before U+FEFF. */
  function cleanName(raw) {
    let out = "", n = 0, gap = false;
    for (const c of text(raw)) {
      if (WS_ONE.test(c)) { gap = true; continue; }
      if (gap && n > 0) { out += " "; n++; }
      gap = false;
      if (n >= 16) break;
      if (!DROP.test(c)) { out += c; n++; }
    }
    return strip(out) || "Player";
  }

  const pickGame = (g) => (GAMES.includes(g) ? g : "quiz");
  const pickSecs = (game, secs) => (SECS_OPTIONS[game].includes(secs) ? secs : SECS_DEFAULT[game]);
  const pickChapter = (ch) => (isInt(ch) && ch > 0 && ch < 100 ? ch : null);
  const pickPeak = (peak) => (PEAKS.includes(peak) ? peak : PEAK_DEFAULT);
  /** Where a complete miss at alt lands: the highest stage start not above it. */
  const stageStart = (peak, alt) => Math.max(...(STAGE_STARTS[peak] || [0]).filter((s) => s <= alt));
  const pickTitle = (t) => head(text(t), 80);

  /** word/clue/keywords/reject for a Gene Dive question, or null if any is bad. */
  function validDiveFields(q) {
    const { word, clue, keywords: kws } = q, reject = orNull(q.reject);
    if (!isStr(word) || !WORD_RE.test(word)) return null;
    if (!isStr(clue) || len(clue) > 300) return null;
    if (!Array.isArray(kws) || kws.length < 1 || kws.length > 8
        || !kws.every((k) => isStr(k) && len(k) <= KEYWORD_MAX)) return null;
    if (reject !== null && (!isStr(reject) || len(reject) > REJECT_MAX)) return null;
    return { word, clue, keywords: kws.slice(), reject };
  }

  function validQuestions(raw, game) {
    if (!Array.isArray(raw) || raw.length < 1 || raw.length > 40) return null;
    const out = [];
    for (const q of raw) {
      if (!isDict(q)) return null;
      const ch = q.choices, cor = q.correct;
      if (!Array.isArray(ch) || ch.length < 2 || ch.length > 6 || !ch.every(isStr)) return null;
      if (!isInt(cor) || cor < 0 || cor >= ch.length) return null;
      const item = {
        qid: isInt(q.qid) ? q.qid : 0,
        q: head(text(q.q), 300),
        a: head(text(q.a), 300),
        choices: ch.map((c) => head(c, 300)),
        correct: cor,
      };
      if (game !== "quiz") {
        const extra = validDiveFields(q);
        if (!extra) return null;
        Object.assign(item, extra);
      }
      out.push(item);
    }
    return out;
  }

  // Python's JSON parser gives up (400) at about this nesting; here it also keeps a hostile body from
  // overflowing the stack, which is slow
  const MAX_DEPTH = 900;
  const tooDeep = (x, left) => x !== null && typeof x === "object"
    && (left === 0 || Object.values(x).some((v) => tooDeep(v, left - 1)));

  /** The request body as server.py's read_json would see it: a private plain copy, or {error: [status, message]}. */
  function readBody(body) {
    if (body === undefined || body === null) return { d: {} };
    let s, d;
    try { s = tooDeep(body, MAX_DEPTH) ? undefined : JSON.stringify(body); } catch (e) { s = undefined; }
    if (s === undefined) return { error: [400, "Bad request."] };
    if (s.length > MAX_BODY || (s.length * 3 > MAX_BODY && utf8Len(s) > MAX_BODY)) return { error: [413, "Request too large."] };
    try { d = JSON.parse(s); } catch (e) { d = null; }
    return isDict(d) ? { d } : { error: [400, "Bad request."] };
  }

  // ---------- room helpers ----------

  const newPlayer = (name, now) => ({
    name: cleanName(name), score: 0, streak: 0, answers: new Map(), seen: now, fromQi: 0, stage: null, race: null,
  });
  const resetPlayer = (p) => Object.assign(p, { score: 0, streak: 0, answers: new Map(), fromQi: 0, stage: null });
  const isActive = (p, now) => now - p.seen < ACTIVE_SECS;

  /** Someone who is still here, else anyone. */
  function pickHost(room, now) {
    for (const [pid, p] of room.players) if (isActive(p, now)) return pid;
    return room.players.keys().next().value;
  }

  /** Advance the room's state machine based on the clock. */
  function tick(room, now) {
    if (!room.fixedHost) {
      const host = room.players.get(room.host);
      if (!host || now - host.seen >= HOST_AWAY_SECS) {
        const next = pickHost(room, now);
        if (isActive(room.players.get(next), now)) room.host = next;
      }
    }
    if (room.status === "question") {
      const active = [...room.players.values()].filter((p) => isActive(p, now));
      const allIn = active.length > 0 && active.every((p) => p.answers.has(room.qi));
      if (now >= room.qStart + room.secs || allIn) {
        room.status = "reveal";
        room.revealStart = now;
        for (const p of room.players.values()) if (!p.answers.has(room.qi)) p.streak = 0;
      }
    }
    if (room.status === "reveal" && now >= room.revealStart + REVEAL_SECS) {
      room.qi += 1;
      if (room.qi >= room.questions.length) room.status = "done";
      else { room.status = "question"; room.qStart = now; }
    }
  }

  // ---------- Summit Race ----------

  /** A player's fresh race state. queue holds {i: deck index, review}, the current question first (server.py keeps
      the finished ones too); pos counts the questions done, history the newest MAX_HISTORY of them. */
  const raceState = () => ({
    queue: [], pos: 0, alt: 0, stage: 1, tiles: [], tries: 0, typingAt: 0,
    solved: 0, misses: 0, streak: 0, history: [], last: null,
  });

  /** Append whole passes of the shared deck (same order for everyone) until queue[upto] exists. */
  function raceFill(r, n, upto) {
    while (r.queue.length <= upto) for (let i = 0; i < n; i++) r.queue.push({ i, review: false });
  }

  function raceJoin(room, p) {
    p.race = raceState();
    raceFill(p.race, room.questions.length, REVIEW_GAP + 1);
  }

  /** Race progress for the caller's CURRENT question: stage, tile colours, wrong tries, typing ping.
      Colours and counts only: letters, typed text and its length are never accepted or stored. */
  function raceProgress(room, me, d, now) {
    const { pos, stage, typing } = d, tiles = orNull(d.tiles), tries = orNull(d.tries);
    if (!isInt(pos) || ![1, 2, 3].includes(stage)) return [400, { error: "Bad request." }];
    if (tiles !== null && !(Array.isArray(tiles) && tiles.length <= 6
        && tiles.every((row) => Array.isArray(row) && row.length <= 11 && row.every((c) => TILE_COLOURS.includes(c))))) {
      return [400, { error: "Bad tiles." }];
    }
    if (tries !== null && !(isInt(tries) && tries >= 0 && tries <= 20)) return [400, { error: "Bad tries." }];
    const r = me.race;
    if (room.status !== "racing" || !r || pos !== r.pos) return [409, { error: "That question is already over." }];
    r.stage = stage;
    if (tiles !== null) r.tiles = tiles.map((row) => row.slice());
    if (tries !== null) r.tries = tries;
    if (typing === true && stage !== 3) r.typingAt = now;
    return [200, { ok: true }];
  }

  /** Race answer for the caller's current question.
      step 1 recall / 2 letter lab (client graded) climb 300 / 200; step 3 pick (graded here) climbs 100 or is a
      complete miss; step 0 gave up = complete miss. The golden question climbs double.
      A complete miss falls to the start of the current stage (stageStart): alt 0 except in the Space race.
      Misses and pick-only answers come back REVIEW_GAP questions later (once; review copies don't requeue). */
  function raceAnswer(room, pid, me, d, now) {
    const { pos, step, choice } = d;
    if (!isInt(pos) || ![0, 1, 2, 3].includes(step)) return [400, { error: "Bad request." }];
    const r = me.race;
    if (room.status !== "racing" || !r) return [409, { error: "The race is over." }];
    if (pos !== r.pos) return [409, { error: "That question is already done." }];
    const deck = room.questions;
    const it = r.queue[0], q = deck[it.i];
    if (step === 3 && !(isInt(choice) && choice >= 0 && choice < q.choices.length)) return [400, { error: "Bad choice." }];
    const correct = step === 1 || step === 2 || (step === 3 && choice === q.correct);
    const golden = it.i === room.golden && !it.review;
    let delta;
    if (correct) {
      delta = RACE_CLIMB[step] * (golden ? 2 : 1);
      r.alt = Math.min(room.peak, r.alt + delta);
      r.solved += 1;
      r.streak += 1;
    } else {
      const start = stageStart(room.peak, r.alt);
      delta = start - r.alt;       // complete miss: back to the start of the stage
      r.alt = start;
      r.misses += 1;
      r.streak = 0;
    }
    let requeued = false;
    if (!it.review && (!correct || step === 3)) {
      const at = 1 + REVIEW_GAP;
      raceFill(r, deck.length, at);
      // tiny decks: skip it if the next pass brings the same question back sooner anyway
      if (!r.queue.slice(1, at + 1).some((e) => e.i === it.i)) {
        r.queue.splice(at, 0, { i: it.i, review: true });
        requeued = true;
      }
    }
    r.history.push({
      i: it.i, step, correct, delta, alt: r.alt, golden, review: it.review, requeued,
      choice: step === 3 ? choice : null,
    });
    if (r.history.length > MAX_HISTORY) r.history.shift();
    r.pos = pos + 1;
    r.last = { step, correct, delta, alt: r.alt, golden, review: it.review, at: now, n: r.pos };
    r.queue.shift();
    r.stage = 1; r.tiles = []; r.tries = 0; r.typingAt = 0;
    raceFill(r, deck.length, REVIEW_GAP + 1);
    const won = r.alt >= room.peak;
    if (won) {                     // first to the peak wins
      room.status = "done";
      room.winner = pid;
      room.winnerName = me.name;
    }
    return [200, {
      ok: true, correct, delta, alt: r.alt, won, golden, review: it.review, requeued,
      a: q.a, correctChoice: q.correct,
    }];
  }

  /** State for game "race" in status "racing" / "done". Never sends anyone's typed text. */
  function raceView(room, pid, now, out) {
    const racing = room.status === "racing", deck = room.questions;
    out.players = [...room.players].map(([id, p]) => {
      const r = p.race || raceState();
      return {
        name: p.name,
        me: id === pid,
        host: id === room.host,
        away: !isActive(p, now),
        winner: id === room.winner,
        alt: r.alt,
        score: r.alt,
        stage: racing ? r.stage : null,
        typing: racing && r.stage !== 3 && now - r.typingAt < TYPING_SECS,
        tiles: racing ? r.tiles : [],
        tries: racing ? r.tries : 0,
        solved: r.solved,
        misses: r.misses,
        streak: r.streak,
        answers: r.pos,
        last: r.last && { ...r.last, agoMs: Math.max(0, Math.trunc((now - r.last.at) * 1000)) },
      };
    }).sort((a, b) => b.winner - a.winner || b.alt - a.alt || b.solved - a.solved);
    out.serverNow = now;
    const me = room.players.get(pid);
    if (racing && !me.race) raceJoin(room, me);   // safety net: anyone in a running race gets a lane
    const r = me.race || raceState();
    if (racing) {
      const it = r.queue[0], q = deck[it.i];
      out.me = {
        pos: r.pos, alt: r.alt, stage: r.stage, tiles: r.tiles, tries: r.tries,
        streak: r.streak, solved: r.solved, misses: r.misses,
        review: it.review, golden: it.i === room.golden && !it.review,
        // no correct index and no answer text while the question is open
        question: {
          qid: q.qid, q: q.q, choices: q.choices, word: q.word, clue: q.clue, keywords: q.keywords, reject: q.reject,
        },
      };
    } else {
      out.me = {
        pos: r.pos, alt: r.alt, stage: null, streak: r.streak, solved: r.solved, misses: r.misses, question: null,
      };
    }
    out.lastReveal = null;
    if (r.history.length) {
      const h = r.history[r.history.length - 1], q = deck[h.i];
      out.lastReveal = {
        qid: q.qid, q: q.q, a: q.a, clue: q.clue, word: q.word, choices: q.choices, correctChoice: q.correct,
        choice: h.choice, correct: h.correct, step: h.step, delta: h.delta, alt: h.alt,
        golden: h.golden, review: h.review, requeued: h.requeued, n: r.pos,
      };
    }
    if (room.status === "done") {
      out.winner = room.winnerName;
      out.winnerMe = room.winner === pid;
      out.results = r.history.map((h) => ({
        qid: deck[h.i].qid, q: deck[h.i].q, a: deck[h.i].a,
        correct: h.correct, step: h.step, delta: h.delta, golden: h.golden, review: h.review,
      }));
    }
    return out;
  }

  // ---------- quiz and synchronized dive ----------

  function view(room, pid, now) {
    const me = room.players.get(pid), st = room.status, qi = room.qi;
    const dive = room.game === "dive", inDeck = qi < room.questions.length;
    const out = {
      code: room.code,
      status: st,
      isHost: pid === room.host,
      players: [],
      count: room.questions.length,
      secs: room.secs,
      chapter: room.chapter,
      chapterTitle: room.chapterTitle,
      lanUrl: "",
      game: room.game,
      next: room.next,
      peak: room.peak,
    };
    if (room.game === "race" && (st === "racing" || st === "done")) return raceView(room, pid, now, out);
    out.players = [...room.players].map(([id, p]) => {
      const entry = {
        name: p.name,
        score: p.score,
        me: id === pid,
        host: id === room.host,
        away: !isActive(p, now),
        answered: st === "question" ? p.answers.has(qi) : null,
      };
      if (dive && st === "question") entry.stage = p.stage && p.stage.qi === qi ? p.stage.stage : null;
      if ((st === "reveal" || st === "done") && inDeck) {
        const a = p.answers.get(qi);
        entry.last = !a ? null : dive ? { correct: a.correct, pts: a.pts, step: a.step } : { correct: a.correct, pts: a.pts };
      }
      return entry;
    }).sort((a, b) => b.score - a.score);
    if ((st === "question" || st === "reveal") && inDeck) {
      const q = room.questions[qi];
      out.qi = qi;
      out.question = { qid: q.qid, q: q.q, choices: q.choices };
      if (dive) Object.assign(out.question, { word: q.word, clue: q.clue, keywords: q.keywords, reject: q.reject });
      out.myAnswer = me.answers.get(qi) || null;
      let end = room.qStart + room.secs;
      if (st === "reveal") {
        out.question.correct = q.correct;
        out.question.a = q.a;
        end = room.revealStart + REVEAL_SECS;
      }
      out.remainingMs = Math.max(0, Math.trunc((end - now) * 1000));
    }
    if (st === "done") {
      // only the questions this player was around for (late joiners didn't miss the rest)
      out.results = [];
      for (let i = me.fromQi; i < room.questions.length; i++) {
        const q = room.questions[i], a = me.answers.get(i);
        const e = { qid: q.qid, q: q.q, a: q.a, correct: !!a && a.correct };
        if (dive) e.step = a ? a.step : null;
        out.results.push(e);
      }
    }
    return out;
  }

  /** Quiz: {qi, choice}. Dive: {qi, step, choice?}, step 1 recall / 2 letter lab (client graded), 3 pick, 0 gave up. */
  function answer(room, me, d, now) {
    const { qi, step, choice } = d, dive = room.game === "dive";
    if (!isInt(qi)) return [400, { error: "Bad question number." }];
    if (room.status !== "question" || qi !== room.qi) return [409, { error: "Too late for that question." }];
    const q = room.questions[qi];
    if (dive && ![0, 1, 2, 3].includes(step)) return [400, { error: "Bad step." }];
    if ((!dive || step === 3) && !(isInt(choice) && choice >= 0 && choice < q.choices.length)) {
      return [400, { error: "Bad choice." }];
    }
    if (me.answers.has(qi)) return [200, { ok: true }];
    const correct = dive && step !== 3 ? step !== 0 : choice === q.correct;
    let pts = 0;
    if (correct) {
      const left = Math.max(0, room.qStart + room.secs - now);
      me.streak += 1;
      pts = (dive ? DIVE_BASE[step] : 100) + roundHalfEven(100 * left / room.secs) + 10 * Math.min(me.streak - 1, 5);
    } else {
      me.streak = 0;
    }
    me.score += pts;
    const ans = { correct, pts };
    if (dive) { ans.step = step; me.stage = null; }
    if (!dive || step === 3) ans.choice = choice;
    me.answers.set(qi, ans);
    tick(room, now);
    return [200, { ok: true }];
  }

  // ---------- the engine ----------

  function randomPid() {
    const b = new Uint8Array(16), c = globalThis.crypto;
    if (c && c.getRandomValues) c.getRandomValues(b);
    else for (let i = 0; i < b.length; i++) b[i] = Math.floor(Math.random() * 256);
    return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  }

  function create(opts) {
    const o = opts || {};
    const clock = o.now || (() => Date.now() / 1000);
    const random = o.random || Math.random;
    const newPid = o.newPid || randomPid;
    const roomCode = String(o.code || "").toUpperCase();
    if (!roomCode) throw new Error("RoomEngine.create needs a room code");
    const maxPlayers = o.maxPlayers || 8;
    const fixedHost = o.fixedHost !== false;
    let room = null, created = false;

    function join(d, now) {
      if (room.players.size >= maxPlayers) {
        // make room by dropping players whose tab has been gone a long time
        for (const [id, p] of [...room.players]) {
          if (now - p.seen > GHOST_SECS && !(fixedHost && id === room.host)) room.players.delete(id);
        }
        if (!room.players.has(room.host) && room.players.size) room.host = pickHost(room, now);
      }
      if (room.players.size >= maxPlayers) return [400, { error: "That room is full." }];
      const me = newPlayer(d.name, now), pid = newPid(), st = room.status;
      room.players.set(pid, me);
      if (room.players.size === 1) room.host = pid;
      // questions before this one weren't theirs to miss
      me.fromQi = st === "question" ? room.qi : st === "reveal" ? room.qi + 1 : st === "done" ? room.questions.length : 0;
      if (st === "racing") raceJoin(room, me);    // mid-race joiners start at the base with their own queue
      return [200, { code: roomCode, pid }];
    }

    function start(d, now) {
      const game = pickGame(d.game), race = game === "race";
      const qs = validQuestions(d.questions, game);
      if (!qs) return [400, { error: "Bad question set." }];
      const set = {
        game, questions: qs, qi: 0, chapter: pickChapter(d.chapter), chapterTitle: pickTitle(d.chapterTitle),
        secs: race ? 0 : pickSecs(game, d.secs), status: race ? "racing" : "question",
      };
      if (race) {
        set.peak = pickPeak(d.peak);
        set.golden = Math.min(qs.length - 1, Math.floor(random() * qs.length));
        set.winner = null;
        set.winnerName = "";
      } else {
        set.qStart = now;
      }
      Object.assign(room, set);
      for (const p of room.players.values()) {
        resetPlayer(p);
        if (race) raceJoin(room, p);
      }
      return [200, { ok: true }];
    }

    function post(path, d, now) {
      if (room && now - room.touched > ROOM_TTL) room = null;

      if (path === "/api/create") {
        if (created) return [400, { error: "This room was already created." }];
        const host = newPlayer(d.name, now), pid = newPid();
        room = {
          code: roomCode, fixedHost, host: pid, status: "lobby", touched: now,
          questions: [], qi: 0, qStart: 0, revealStart: 0, secs: 15, game: "quiz", next: null,
          chapter: null, chapterTitle: "", peak: PEAK_DEFAULT, golden: null, winner: null, winnerName: "",
          players: new Map([[pid, host]]),
        };
        created = true;
        return [200, { code: roomCode, pid }];
      }
      if (!POST_PATHS.includes(path)) return [404, { error: "Unknown endpoint" }];
      if (!room || !isStr(d.code) || strip(d.code).toUpperCase() !== roomCode) return [404, { error: "No room with that code." }];
      room.touched = now;
      if (path === "/api/join") return join(d, now);

      const pid = d.pid, me = room.players.get(pid);       // a Map with string keys: any other type finds nobody
      if (!me) return [403, { error: "You are not in this room." }];
      me.seen = now;
      tick(room, now);
      const isHost = pid === room.host, race = room.game === "race";

      if (path === "/api/start" || path === "/api/settings") {
        const starting = path === "/api/start";
        if (!isHost) return [403, { error: starting ? "Only the host can start." : "Only the host can do that." }];
        if (room.status !== "lobby" && room.status !== "done") return [400, { error: "Game already running." }];
        if (starting) return start(d, now);
        const game = pickGame(d.game);
        room.next = {
          game,
          chapter: pickChapter(d.chapter),
          chapterTitle: pickTitle(d.chapterTitle),
          count: isInt(d.count) && d.count >= 1 && d.count <= 40 ? d.count : 10,
          secs: pickSecs(game, d.secs),
          peak: pickPeak(d.peak),
        };
        return [200, { ok: true }];
      }

      if (path === "/api/progress") {
        if (race) return raceProgress(room, me, d, now);
        const { qi, stage } = d;
        if (!isInt(qi) || ![1, 2, 3].includes(stage)) return [400, { error: "Bad request." }];
        if (room.status !== "question" || qi !== room.qi) return [409, { error: "Too late for that question." }];
        if (!me.answers.has(qi)) me.stage = { qi, stage };
        return [200, { ok: true }];
      }

      if (path === "/api/answer") return race ? raceAnswer(room, pid, me, d, now) : answer(room, me, d, now);

      if (path === "/api/lobby") {
        if (!isHost) return [403, { error: "Only the host can do that." }];
        Object.assign(room, { status: "lobby", questions: [], qi: 0, winner: null, winnerName: "" });
        for (const p of room.players.values()) resetPlayer(p).race = null;
        return [200, { ok: true }];
      }

      // /api/leave
      room.players.delete(pid);
      if (!room.players.size || (fixedHost && isHost)) {
        room = null;
      } else {
        if (isHost) room.host = pickHost(room, now);
        tick(room, now);           // the leaver may have been the last one the round was waiting on
      }
      return [200, { ok: true }];
    }

    function get(path, body) {
      if (path === "/api/info") return [200, { ok: true, lanUrl: "", peaks: PEAKS }];
      if (path !== "/api/state") return [404, { error: "Unknown endpoint" }];
      const { code, pid } = isDict(body) ? body : {};
      const me = room && isStr(code) && code.toUpperCase() === roomCode && room.players.get(pid);
      if (!me) return [404, { error: "Room not found. It may have closed." }];
      const now = clock();
      me.seen = room.touched = now;
      tick(room, now);
      return [200, view(room, pid, now)];
    }

    function dispatch(method, path, body) {
      if (method === "GET") return get(path, body);
      if (method !== "POST") return [404, { error: "Unknown endpoint" }];
      const { d, error } = readBody(body);
      return error ? [error[0], { error: error[1] }] : post(path, d, clock());
    }

    return {
      handle(method, path, body) {
        try {
          const [status, obj] = dispatch(method, path, body);
          return { status, json: JSON.parse(JSON.stringify(obj)) };   // a copy: callers can't reach the room
        } catch (e) {
          return { status: 500, json: { error: "Server error" } };
        }
      },
      hasRoom: () => room !== null,
    };
  }

  (typeof window !== "undefined" ? window : globalThis).RoomEngine = { create };
})();
