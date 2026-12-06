// How modes/vs.js talks to a room. window.NET hands out "adapters" with one shape:
//   { kind: "lan" | "host" | "guest", code?, request(method, path, body, { signal, timeoutMs }) -> { ok, status, json },
//     onClosed(cb), close() }
// "lan"   fetch() to server.py, as always.
// "host"  this browser runs the room itself (engine.js) and answers guests over WebRTC data channels.
// "guest" requests travel to the host's browser over a WebRTC data channel.
// PeerJS (and its free public matchmaking server) is only loaded when someone creates or joins an online room.
// Nothing here trusts the other side: the host treats guests as hostile and guests treat the host as hostile.
(function () {
  const SITE = "https://oyflo.github.io/bio-study-arcade/";
  const PEERJS_URL = "https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.5/peerjs.min.js";
  const PEERJS_SRI = "sha512-XEKeWX+mI3Ov+tg2evDlVQFzVOIp4T8J3cNcCEPaEUGpxJV3eZaN8rHuvnFPvQpGJBHPmrozJDMpm2xcDvtmyQ==";
  const ID_PREFIX = "biostudyarcade-v1-";
  const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ";   // no I, L, O (look like 1 and 0), same as server.py
  // Only used to find each other's address. There is no relay: PeerJS's free one does not work.
  const ICE = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun.cloudflare.com:3478" }] };

  const LIB_MS = 15000;          // loading PeerJS
  const BROKER_MS = 12000;       // reaching the matchmaking server
  const CONNECT_MS = 15000;      // guest: opening the channel to the host
  const REDIAL_MS = 7000;        // guest: one reconnect attempt
  const RETRY_MS = 20000;        // guest: keep retrying this long after a drop
  const SILENT_MS = 7000;        // guest: a request timed out and nothing arrived for this long = dropped
  const LINGER_MS = 400;         // let the last message (leave / closed) go out before tearing down
  const MAX_PLAYERS = 8;
  // Host limits on guests
  const MAX_CONNS = 12;
  const MAX_REFUSALS = 4;        // extra connections that are told "full" instead of being left to time out
  const MAX_MSG = 64 * 1024;
  const RATE = 25, BURST = 50;   // requests per second per connection, and how many may come at once
  const SIZE_COST = 2500;        // a message also costs one more request per this many bytes (real ones are tiny)
  const MAX_DROPPED = 500;       // over-limit messages before the connection is cut
  const OPEN_MS = 20000;         // a connection that never opens is forgotten
  const IDLE_MS = 180000;        // an open connection that never asks for anything is cut (guests poll constantly)
  const ORPHAN_MS = 120000;      // a guest who never came back leaves the room (guests retry for 20 s, then by hand)
  const MAX_BUFFERED = 1024 * 1024;
  const MAX_RESULTS = 200;       // newest answers sent with a race's results
  // PeerJS's JSON channel refuses messages of 16300 bytes or more, so bigger replies go out in pieces:
  // { id, i, n, s } where the n strings s joined together are the JSON of the normal reply.
  const PIECE_OVER = 15000, PIECE_CHARS = 5000, MAX_PIECES = 100;
  const GUEST_MAX_MSG = 64 * 1024, GUEST_RATE = 400, GUEST_SIZE_COST = 4000;

  const ROUTES = new Set(["GET /api/info", "GET /api/state", "POST /api/join", "POST /api/start", "POST /api/settings",
    "POST /api/progress", "POST /api/answer", "POST /api/lobby", "POST /api/leave"]);

  const MSG = {
    noRoom: "No room with that code. Check the letters, or ask the host if their tab is still open.",
    broker: "Can't reach the matchmaking service that connects players. Check your internet connection and try again.",
    blocked: "This network blocks direct connections. Try another Wi-Fi or a phone hotspot, on your side or the host's.",
    noRtc: "This page can't make direct connections to other players here. Open the game at its own address instead:",
    noLib: "Couldn't load the online play library. Check your internet connection and try again.",
    hostLeft: "The host left, so the room closed.",
    lost: "Lost the connection to the host, and it didn't come back. Join again with the same code if the room is still open.",
    full: "That room is full.",
    dropped: "The connection to the host dropped. Reconnecting…",
    closed: "You are not in a room any more."
  };

  // kind: "no-room" | "broker" | "blocked" | "no-webrtc" | "library" | "full" | "dropped" | "host-left" | "lost" | "closed"
  function netError(kind, message, link) {
    const e = new Error(message);
    e.name = "NetError"; e.kind = kind;
    if (link) e.link = link;
    return e;
  }
  function abortError() {
    try { return new DOMException("Aborted", "AbortError"); }
    catch (e) { const x = new Error("Aborted"); x.name = "AbortError"; return x; }
  }
  // Inside another site's frame (a claude.ai artifact, for example) the frame's rules block the connection.
  function framed() { try { return window.self !== window.top; } catch (e) { return true; } }
  function outsideError(kind, message) { return framed() ? netError("no-webrtc", MSG.noRtc, SITE) : netError(kind, message); }
  function checkWebRTC() {
    const R = window.RTCPeerConnection;
    if (typeof R !== "function" || !R.prototype || typeof R.prototype.createDataChannel !== "function") throw netError("no-webrtc", MSG.noRtc, SITE);
  }
  function quiet(fn) { try { return fn(); } catch (e) { return undefined; } }
  function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
  function isObj(x) { return !!x && typeof x === "object" && !Array.isArray(x); }

  function randomBytes(n) { return crypto.getRandomValues(new Uint8Array(n)); }
  function newCode() {
    let out = "";
    while (out.length < 6) {
      for (const b of randomBytes(16)) if (b < 230 && out.length < 6) out += LETTERS[b % 23];   // 230 = 23 * 10: no bias
    }
    return out;
  }
  function cleanCode(c) { return String(c == null ? "" : c).trim().toUpperCase(); }
  function validCode(c) { return /^[ABCDEFGHJKMNPQRSTUVWXYZ]{6}$/.test(c); }
  function newGuestId() { return "biostudyarcade-g-" + Array.from(randomBytes(12), b => b.toString(16).padStart(2, "0")).join(""); }

  // Keeps the adapter's onClosed callbacks: each fires once, also when added after the fact.
  function closedHook() {
    const cbs = [];
    let info = null;
    return {
      add(cb) { if (typeof cb !== "function") return; if (info) quiet(() => cb(info)); else cbs.push(cb); },
      fire(i) { if (info) return; info = i; cbs.splice(0).forEach(cb => quiet(() => cb(i))); }
    };
  }

  // ---- LAN: server.py ---------------------------------------------------------
  function lan() {
    return {
      kind: "lan",
      async request(method, path, body, opts) {
        const o = opts || {};
        const c = new AbortController();
        const onAbort = () => c.abort();
        if (o.signal) { if (o.signal.aborted) c.abort(); else o.signal.addEventListener("abort", onAbort); }
        const timer = o.timeoutMs ? setTimeout(onAbort, o.timeoutMs) : 0;
        try {
          let r;
          if (method === "GET") {
            const qs = Object.keys(body || {}).map(k => encodeURIComponent(k) + "=" + encodeURIComponent(body[k])).join("&");
            r = await fetch(path + (qs ? "?" + qs : ""), { signal: c.signal, cache: "no-store" });
          } else {
            r = await fetch(path, {
              method, keepalive: !!o.keepalive, headers: { "Content-Type": "application/json" },
              body: JSON.stringify(body || {}), signal: c.signal
            });
          }
          const json = await r.json().catch(() => null);
          return { ok: r.ok, status: r.status, json };
        } finally {
          clearTimeout(timer);
          if (o.signal) o.signal.removeEventListener("abort", onAbort);
        }
      },
      onClosed() {},
      close() {}
    };
  }

  // ---- PeerJS ------------------------------------------------------------------
  let libPromise = null;
  function loadPeerJS() {
    if (typeof window.Peer === "function") return Promise.resolve();
    if (!libPromise) {
      libPromise = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        const fail = () => { clearTimeout(timer); s.remove(); libPromise = null; reject(outsideError("library", MSG.noLib)); };
        const timer = setTimeout(fail, LIB_MS);
        s.src = PEERJS_URL; s.integrity = PEERJS_SRI; s.crossOrigin = "anonymous"; s.async = true;
        s.onload = () => { if (typeof window.Peer !== "function") { fail(); return; } clearTimeout(timer); resolve(); };
        s.onerror = fail;
        document.head.appendChild(s);
      });
    }
    return libPromise;
  }
  // Give up waiting when the user presses Cancel (the work itself may finish in the background).
  function withSignal(p, signal) {
    if (!signal) return p;
    if (signal.aborted) { p.catch(() => {}); return Promise.reject(abortError()); }
    return new Promise((resolve, reject) => {
      const onAbort = () => reject(abortError());
      signal.addEventListener("abort", onAbort);
      p.then(resolve, reject).then(() => signal.removeEventListener("abort", onAbort));
    });
  }

  // Register with the matchmaking server under `id`. Rejects with .type set to PeerJS's error type.
  function openPeer(id, signal, takesCalls) {
    return new Promise((resolve, reject) => {
      if (signal && signal.aborted) { reject(abortError()); return; }
      let peer = null, done = false, timer = 0;
      const finish = err => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        if (signal) signal.removeEventListener("abort", onAbort);
        if (!err) { resolve(peer); return; }
        quiet(() => peer && peer.destroy());
        reject(err);
      };
      const onAbort = () => finish(abortError());
      const failed = type => {
        const e = type === "browser-incompatible" ? netError("no-webrtc", MSG.noRtc, SITE) : outsideError("broker", MSG.broker);
        e.type = type;
        return e;
      };
      if (signal) signal.addEventListener("abort", onAbort);
      timer = setTimeout(() => finish(failed("timeout")), BROKER_MS);
      try {
        peer = new window.Peer(id, { debug: 0, config: ICE });
        // Anyone who knows this id can dial it. Only the host takes calls (hostOnline listens for them); a guest
        // hangs up. A made-up serialization ("constructor") gives an object without close(), and PeerJS would
        // then fail in destroy() and leave every other connection open.
        peer.on("connection", c => {
          if (typeof c.close !== "function") c.close = () => {};
          else if (!takesCalls) quiet(() => c.close());
        });
        peer.on("call", c => quiet(() => c.close()));
        peer.on("open", () => finish(null));
        peer.on("error", e => finish(failed(e && e.type)));
        peer.on("close", () => finish(failed("closed")));
      } catch (e) { finish(failed("browser-incompatible")); }
    });
  }

  // Check size and rate before PeerJS parses a message, and keep a bad one from throwing inside PeerJS.
  // Returns false if this PeerJS build has no such method (then the caller checks after parsing).
  function screen(conn, maxBytes, admit) {
    const orig = conn._handleDataMessage;
    if (typeof orig !== "function") return false;
    conn._handleDataMessage = function (ev) {
      try {
        const d = ev && ev.data;
        const size = typeof d === "string" ? d.length : (d && (d.byteLength || d.size)) || 0;
        if (!admit(size) || size > maxBytes) return undefined;
        return orig.call(this, ev);
      } catch (e) { return undefined; }
    };
    return true;
  }
  function tokenBucket(rate, burst, sizeCost) {
    let tokens = burst, at = Date.now();
    return size => {
      const cost = 1 + size / sizeCost;
      const now = Date.now();
      tokens = Math.min(burst, tokens + Math.max(0, now - at) / 1000 * rate);
      at = now;
      if (tokens < cost) return false;
      tokens -= cost;
      return true;
    };
  }

  // ---- Host: the room lives in this tab ------------------------------------------
  async function hostOnline(opts) {
    const signal = opts && opts.signal;
    checkWebRTC();
    if (!window.RoomEngine) throw netError("library", "The game didn't load completely. Reload this page and try again.");
    await withSignal(loadPeerJS(), signal);
    let peer = null, code = "";
    for (let i = 0; i < 6 && !peer; i++) {
      code = newCode();
      try { peer = await openPeer(ID_PREFIX + code, signal, true); }
      catch (e) { if (e.type !== "unavailable-id") throw e; }   // someone has that code: pick another
    }
    if (!peer) throw netError("broker", MSG.broker);

    const engine = window.RoomEngine.create({ now: () => Date.now() / 1000, random: Math.random, code, maxPlayers: MAX_PLAYERS, fixedHost: true });
    const hook = closedHook();
    const conns = new Set();        // { conn, pids, refused, seen, dropped, openTimer }
    const owner = new Map();        // guest pid -> the connection that may use it. Never holds the host's own pid.
    const orphans = new Map();      // guest pid -> timer, while its connection is gone
    let closed = false, retryTimer = 0, retryWait = 1000;

    function engineCall(method, path, body) {
      try {
        const r = engine.handle(method, path, body);
        if (r && Number.isInteger(r.status)) return { status: r.status, json: r.json === undefined ? null : r.json };
      } catch (e) { quiet(() => console.error("room engine:", e)); }
      return { status: 500, json: { error: "Server error" } };
    }

    function rawSend(c, msg) {
      const conn = c.conn;
      if (!conn.open) return;
      const dc = conn.dataChannel;
      const waiting = ((dc && dc.bufferedAmount) || 0) + (Number(conn.bufferSize) || 0) * 16000;
      if (waiting > MAX_BUFFERED) return;         // a guest that can't keep up misses replies; it asks again
      conn.send(msg);
    }
    function reply(c, id, status, json) {
      quiet(() => {
        if (json && Array.isArray(json.results) && json.results.length > MAX_RESULTS) json = Object.assign({}, json, { results: json.results.slice(-MAX_RESULTS) });
        const msg = { id, status, json };
        const text = JSON.stringify(msg);
        if (text.length * 3 < PIECE_OVER || new TextEncoder().encode(text).length < PIECE_OVER) { rawSend(c, msg); return; }
        const n = Math.ceil(text.length / PIECE_CHARS);
        for (let i = 0; i < n; i++) rawSend(c, { id, i, n, s: text.slice(i * PIECE_CHARS, (i + 1) * PIECE_CHARS) });
      });
    }

    function leaveFor(pid) {
      clearTimeout(orphans.get(pid)); orphans.delete(pid);
      owner.delete(pid);
      engineCall("POST", "/api/leave", { code, pid });
    }
    function bind(c, pid) {
      const old = owner.get(pid);
      if (old && old !== c) old.pids.delete(pid);
      clearTimeout(orphans.get(pid)); orphans.delete(pid);
      owner.set(pid, c);
      c.pids.add(pid);
    }
    // A pid is a 128-bit secret only its player knows, so showing it on a new connection proves who they are.
    function mayUse(c, pid) {
      if (typeof pid !== "string" || !owner.has(pid)) return false;
      if (owner.get(pid) === c) return true;
      if (c.pids.size) return false;              // one player per connection
      bind(c, pid);
      return true;
    }

    function onMessage(c, m) {
      if (closed || c.refused || !isObj(m) || m.v !== 1) return;
      const id = m.id;
      if (!(Number.isSafeInteger(id) || (typeof id === "string" && id.length > 0 && id.length <= 40))) return;
      if (typeof m.method !== "string" || typeof m.path !== "string") return;
      c.seen = Date.now();
      const body = m.body == null ? {} : m.body;
      if (!isObj(body)) { reply(c, id, 400, { error: "Bad request." }); return; }
      const route = m.method + " " + m.path;
      if (route === "POST /api/create") { reply(c, id, 403, { error: "Only the host can do that." }); return; }
      if (!ROUTES.has(route)) { reply(c, id, 404, { error: "Unknown endpoint" }); return; }
      if (route === "POST /api/join") {
        const before = Array.from(c.pids);
        before.forEach(pid => { c.pids.delete(pid); leaveFor(pid); });   // one player per connection
        const r = engineCall(m.method, m.path, body);
        if (r.status === 200 && r.json && typeof r.json.pid === "string") bind(c, r.json.pid);
        reply(c, id, r.status, r.json);
        return;
      }
      if (route !== "GET /api/info" && !mayUse(c, body.pid)) {
        if (route === "GET /api/state") reply(c, id, 404, { error: "Room not found. It may have closed." });
        else reply(c, id, 403, { error: "You are not in this room." });
        return;
      }
      const r = engineCall(m.method, m.path, body);
      if (route === "POST /api/leave" && r.status === 200) { c.pids.delete(body.pid); owner.delete(body.pid); }
      reply(c, id, r.status, r.json);
    }

    function forget(c) {
      if (!conns.delete(c)) return;
      clearTimeout(c.openTimer);
      quiet(() => c.conn.close());
      c.pids.forEach(pid => {
        if (owner.get(pid) !== c || closed) return;
        clearTimeout(orphans.get(pid));
        orphans.set(pid, setTimeout(() => { if (owner.get(pid) === c) leaveFor(pid); }, ORPHAN_MS));
      });
    }

    function onConnection(conn) {
      quiet(() => {
        // The guest picks the serialization; anything but plain JSON is refused before it is parsed.
        if (closed || conn.serialization !== "json" || conns.size >= MAX_CONNS + MAX_REFUSALS) { conn.on("error", () => {}); conn.close(); return; }
        const taken = Array.from(conns).filter(x => !x.refused).length;
        const c = { conn, pids: new Set(), refused: taken >= MAX_CONNS, seen: Date.now(), dropped: 0, openTimer: 0 };
        conns.add(c);
        const take = tokenBucket(RATE, BURST, SIZE_COST);
        const admit = size => {
          if (take(size)) return true;
          if (++c.dropped > MAX_DROPPED) forget(c);
          return false;
        };
        const screened = screen(conn, MAX_MSG, admit);
        c.openTimer = setTimeout(() => { if (!conn.open) forget(c); }, OPEN_MS);
        conn.on("open", () => {
          if (!c.refused) return;
          quiet(() => conn.send({ t: "full" }));
          setTimeout(() => forget(c), LINGER_MS);
        });
        conn.on("data", m => {
          try {
            if (!screened) { const size = JSON.stringify(m).length; if (!admit(size) || size > MAX_MSG) return; }
            onMessage(c, m);
          } catch (e) { /* a malformed message is dropped */ }
        });
        conn.on("close", () => forget(c));
        conn.on("error", () => { if (!conn.open) forget(c); });
      });
    }
    const sweep = setInterval(() => {
      const now = Date.now();
      Array.from(conns).forEach(c => { if (now - c.seen > IDLE_MS) forget(c); });
    }, 15000);

    // The matchmaking server is only needed for new guests. If it drops, keep playing and keep coming back.
    function brokerRetry() {
      if (closed || retryTimer) return;
      adapter.reachable = false;
      retryTimer = setTimeout(async () => {
        retryTimer = 0;
        if (closed) return;
        retryWait = Math.min(30000, retryWait * 2);
        if (!peer.destroyed) {
          if (!peer.disconnected) { if (peer.open) { adapter.reachable = true; retryWait = 1000; } return; }
          quiet(() => peer.reconnect());          // "open" or another "disconnected" follows
          setTimeout(() => { if (!closed && !peer.open) { if (!peer.disconnected) quiet(() => peer.disconnect()); brokerRetry(); } }, BROKER_MS);
          return;
        }
        try {
          const p = await openPeer(ID_PREFIX + code, null, true);
          if (closed) { quiet(() => p.destroy()); return; }
          peer = p; wire(p); adapter.reachable = true; retryWait = 1000;
        } catch (e) { brokerRetry(); }
      }, retryWait);
    }
    function nudge() {                            // back online / tab visible again: don't wait out the delay
      if (closed || adapter.reachable) return;
      retryWait = 1000;
      clearTimeout(retryTimer); retryTimer = 0;
      brokerRetry();
    }
    function wire(p) {
      p.on("connection", conn => { if (p === peer) onConnection(conn); });
      p.on("open", () => { if (p === peer && !closed) { adapter.reachable = true; retryWait = 1000; } });
      p.on("disconnected", () => { if (p === peer) brokerRetry(); });
      p.on("close", () => { if (p === peer) brokerRetry(); });
      p.on("error", () => {});                    // per-guest failures and broker drops; the events above handle them
    }

    const adapter = {
      kind: "host",
      code,
      reachable: true,            // false while new guests can't find this room
      request(method, path, body, o) {
        if (closed) return Promise.reject(netError("closed", MSG.closed));
        if (o && o.signal && o.signal.aborted) return Promise.reject(abortError());
        // copied, so the engine and the screen never share objects
        const r = engineCall(method, path, JSON.parse(JSON.stringify(body || {})));
        return Promise.resolve({ ok: r.status >= 200 && r.status < 300, status: r.status, json: r.json });
      },
      onClosed(cb) { hook.add(cb); },
      close() {
        if (closed) return;
        closed = true;
        clearInterval(sweep); clearTimeout(retryTimer);
        orphans.forEach(clearTimeout); orphans.clear();
        window.removeEventListener("online", nudge);
        document.removeEventListener("visibilitychange", nudge);
        conns.forEach(c => { clearTimeout(c.openTimer); quiet(() => { if (c.conn.open) c.conn.send({ t: "closed" }); }); });
        setTimeout(() => quiet(() => peer.destroy()), LINGER_MS);
      }
    };
    wire(peer);
    window.addEventListener("online", nudge);
    document.addEventListener("visibilitychange", nudge);
    if (signal && signal.aborted) { adapter.close(); throw abortError(); }
    return adapter;
  }

  // ---- Guest: the room lives in someone else's tab -----------------------------------
  function openConn(peer, code, signal, ms) {
    return new Promise((resolve, reject) => {
      if (signal && signal.aborted) { reject(abortError()); return; }
      let conn = null, done = false, timer = 0;
      const finish = err => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        if (signal) signal.removeEventListener("abort", onAbort);
        quiet(() => { peer.off("error", onPeerError); peer.off("disconnected", onGone); });
        if (!err) { resolve(conn); return; }
        quiet(() => conn && conn.close());
        reject(err);
      };
      const onAbort = () => finish(abortError());
      const blocked = () => finish(netError("blocked", MSG.blocked));
      const onGone = () => finish(outsideError("broker", MSG.broker));
      const onPeerError = e => {
        const type = e && e.type;
        if (type === "peer-unavailable") finish(netError("no-room", MSG.noRoom));
        else if (type === "webrtc") blocked();
        else onGone();
      };
      if (signal) signal.addEventListener("abort", onAbort);
      timer = setTimeout(blocked, ms);
      try {
        peer.on("error", onPeerError);
        peer.on("disconnected", onGone);
        conn = peer.connect(ID_PREFIX + code, { reliable: true, serialization: "json" });
        if (!conn) { onGone(); return; }
        conn.on("open", () => finish(null));
        conn.on("error", blocked);
        conn.on("close", blocked);
      } catch (e) { blocked(); }
    });
  }

  async function joinOnline(rawCode, opts) {
    const signal = opts && opts.signal;
    const code = cleanCode(rawCode);
    if (!validCode(code)) throw netError("no-room", MSG.noRoom);
    checkWebRTC();
    await withSignal(loadPeerJS(), signal);

    const hook = closedHook();
    const pending = new Map();      // request id -> { resolve, reject, timer, off, parts }
    const life = new AbortController();
    let peer = null, conn = null, closed = false, seq = 0, lastRx = 0;
    let ending = null;              // why the other side ended it, for anyone who asks afterwards

    async function dial(sig, ms) {
      if (!peer || peer.destroyed || peer.disconnected || !peer.open) {
        const old = peer;
        peer = null;
        quiet(() => old && old.destroy());
        peer = await openPeer(newGuestId(), sig);
      }
      return openConn(peer, code, sig, ms);
    }
    function settle(id, fn) {
      const p = pending.get(id);
      if (!p) return;
      pending.delete(id);
      clearTimeout(p.timer);
      p.off();
      fn(p);
    }
    function failAll(err) { Array.from(pending.keys()).forEach(id => settle(id, p => p.reject(err))); }
    function shut() {
      closed = true;
      life.abort();
      const p = peer;
      setTimeout(() => quiet(() => p && p.destroy()), LINGER_MS);
    }
    function end(reason, message) {
      if (closed) return;
      shut();
      ending = netError(reason, message);
      failAll(ending);
      hook.fire({ reason, message });
    }

    function onMessage(m) {
      if (closed || !isObj(m)) return;
      lastRx = Date.now();
      if (m.t === "closed") { end("host-left", MSG.hostLeft); return; }
      if (m.t === "full") { end("full", MSG.full); return; }
      const p = pending.get(m.id);
      if (!p) return;                             // late, or never asked for
      if (typeof m.s === "string") {              // one piece of a big reply; they arrive in order
        if (!Number.isInteger(m.n) || m.n < 1 || m.n > MAX_PIECES || m.i !== p.parts.length || m.s.length > PIECE_CHARS) return;
        p.parts.push(m.s);
        if (p.parts.length < m.n) return;
        let whole = null;
        try { whole = JSON.parse(p.parts.join("")); } catch (e) { whole = null; }
        if (!isObj(whole)) return;
        m = { id: m.id, status: whole.status, json: whole.json };
      }
      if (!Number.isInteger(m.status) || m.status < 100 || m.status > 599) return;
      settle(m.id, q => q.resolve({ ok: m.status >= 200 && m.status < 300, status: m.status, json: m.json === undefined ? null : m.json }));
    }
    function adopt(c) {
      conn = c;
      lastRx = Date.now();
      const admit = tokenBucket(GUEST_RATE, GUEST_RATE * 2, GUEST_SIZE_COST);
      const screened = screen(c, GUEST_MAX_MSG, admit);
      c.on("data", m => { if (c === conn && (screened || admit(0))) quiet(() => onMessage(m)); });
      c.on("close", () => lost(c));
      c.on("error", () => { if (!c.open) lost(c); });
    }
    async function lost(c) {
      if (closed || c !== conn) return;
      conn = null;
      quiet(() => c.close());
      failAll(netError("dropped", MSG.dropped));
      const until = Date.now() + RETRY_MS;
      let gone = false;                           // the host's tab is no longer registered at all
      const giveUp = setTimeout(() => { if (!closed && !conn) end(gone ? "host-left" : "lost", gone ? MSG.hostLeft : MSG.lost); }, RETRY_MS);
      while (!closed && Date.now() < until) {
        try {
          const next = await dial(life.signal, REDIAL_MS);
          if (closed) { quiet(() => next.close()); return; }
          clearTimeout(giveUp);
          adopt(next);
          return;
        } catch (e) { if (e && e.kind) gone = e.kind === "no-room"; }
        await sleep(800);
      }
    }

    try { adopt(await dial(signal, CONNECT_MS)); }
    catch (e) { closed = true; quiet(() => peer && peer.destroy()); throw e; }

    return {
      kind: "guest",
      code,
      request(method, path, body, o) {
        const opt = o || {};
        return new Promise((resolve, reject) => {
          if (closed) { reject(ending || netError("closed", MSG.closed)); return; }
          if (opt.signal && opt.signal.aborted) { reject(abortError()); return; }
          if (!conn || !conn.open || pending.size > 64) { reject(netError("dropped", MSG.dropped)); return; }
          const id = ++seq, via = conn;
          const onAbort = () => settle(id, p => p.reject(abortError()));
          if (opt.signal) opt.signal.addEventListener("abort", onAbort);
          const timer = setTimeout(() => {
            settle(id, p => p.reject(abortError()));
            if (Date.now() - lastRx > SILENT_MS) lost(via);    // the channel looks open but nothing comes back
          }, opt.timeoutMs || 10000);
          pending.set(id, { resolve, reject, timer, parts: [], off: () => { if (opt.signal) opt.signal.removeEventListener("abort", onAbort); } });
          try { via.send({ v: 1, id, method, path, body: body || {} }); }
          catch (e) { settle(id, p => p.reject(netError("dropped", MSG.dropped))); }
        });
      },
      onClosed(cb) { hook.add(cb); },
      close() {
        if (closed) return;
        shut();
        failAll(abortError());
      }
    };
  }

  window.NET = { SITE, lan, hostOnline, joinOnline, cleanCode, validCode };
})();
