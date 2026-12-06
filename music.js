/* Procedural 8-bit background music, synthesized with WebAudio (no audio files). See PROTOCOL.md "Music".
   window.MUSIC.start(), stop(), setIntensity(0..4), stinger("win"|"lose"), pause(), resume(),
   MUSIC.muted, MUSIC.toggle()  (remembered in localStorage "bio-music-muted", separate from SFX).
   Two 8-bar loops, both with a written melody. Changes land on the next bar line.
     0    menus and lobbies: C major at 92 BPM, bass + soft melody + pad
     1    normal in-game music: the same tune at 160 BPM with drums, arpeggio and counter-melody
     2-4  the intense version, in A minor (172, 184, 196 BPM): galloping bass, a kick on every beat and snare
          rolls; 3 adds a buzzing bass and a low second lead, 4 adds double-time snares and an alarm.
   The AudioContext is created on the first user gesture. Every entry point is wrapped so it never throws. */
(function () {
  var KEY = "bio-music-muted";
  var MASTER = 0.06;                       // well under the SFX master (0.15)
  var TEMPO = [92, 160, 172, 184, 196];
  var AHEAD = 0.12;                        // seconds scheduled ahead on the AudioContext clock
  var TICK_MS = 25;

  // ---- the tune ------------------------------------------------------------
  // Chord per bar: bass root (MIDI), pad triad, arpeggio notes (4).
  var PROG = [
    { bass: 48, pad: [60, 64, 67], arp: [60, 64, 67, 72] },   // C
    { bass: 43, pad: [59, 62, 67], arp: [59, 62, 67, 71] },   // G
    { bass: 45, pad: [60, 64, 69], arp: [57, 60, 64, 69] },   // Am
    { bass: 41, pad: [60, 65, 69], arp: [57, 60, 65, 69] },   // F
    { bass: 48, pad: [60, 64, 67], arp: [60, 64, 67, 72] },   // C
    { bass: 43, pad: [59, 62, 67], arp: [59, 62, 67, 71] },   // G
    { bass: 41, pad: [60, 65, 69], arp: [57, 60, 65, 69] },   // F
    { bass: 43, pad: [59, 62, 65], arp: [59, 62, 65, 67] }    // G7
  ];
  // Lead melody: 8 eighth-note slots per bar. MIDI note, 0 = rest, -1 = hold the previous note.
  var MEL = [
    [72, 76, 79, -1, 76, -1, 74, 72],
    [74, -1, 71, -1, 67, -1, 0, 71],
    [72, -1, 76, -1, 81, -1, 79, 76],
    [77, -1, 76, 74, 72, -1, 0, 0],
    [72, 76, 79, -1, 84, -1, 83, 79],
    [81, -1, 79, -1, 74, -1, 76, 77],
    [77, -1, 81, -1, 79, 77, 76, 74],
    [74, -1, -1, -1, 71, -1, 74, -1]
  ];
  // Counter-melody (level 1): two half notes per bar, under the lead.
  var COUNTER = [[67, 64], [62, 67], [69, 64], [65, 69], [67, 72], [71, 67], [69, 65], [67, 71]];
  var ARP_PAT = [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 1, 2, 1];
  var BASS_PAT = [0, 0, 12, 0, 0, 0, 12, 7];   // per eighth note, semitones over the root

  // The intense tune (levels 2-4): Am Am F G | Am Dm E E7
  var HOT_PROG = [
    { bass: 45, arp: [57, 60, 64, 69] },   // Am
    { bass: 45, arp: [57, 60, 64, 67] },   // Am7
    { bass: 41, arp: [57, 60, 65, 69] },   // F
    { bass: 43, arp: [59, 62, 67, 71] },   // G
    { bass: 45, arp: [57, 60, 64, 69] },   // Am
    { bass: 38, arp: [57, 62, 65, 69] },   // Dm
    { bass: 40, arp: [56, 59, 64, 68] },   // E
    { bass: 40, arp: [56, 59, 62, 64] }    // E7, pulls back to Am
  ];
  var HOT_MEL = [
    [81, -1, 76, 81, 84, -1, 83, 81],
    [79, -1, 76, -1, 72, 76, 79, 76],
    [77, -1, 81, 77, 84, -1, 81, 77],
    [79, -1, 83, 79, 86, -1, 83, 79],
    [81, -1, 84, 81, 88, -1, 86, 84],
    [86, -1, 81, -1, 77, 81, 86, 84],
    [83, -1, 80, 83, 88, -1, 86, 83],
    [80, -1, 83, -1, 86, 83, 80, 76]
  ];
  var GALLOP = [1, 0, 1, 1];                   // sixteenths in each beat: dum, da-da

  // ---- state ---------------------------------------------------------------
  var ctx = null, master = null, bus = null, duck = null, lp = null, noiseBuf = null, waves = {};
  var gestured = false, wanted = false, paused = false, timer = null, suspendT = null;
  var muted = false;
  try { muted = localStorage.getItem(KEY) === "1"; } catch (e) {}
  var level = 0, pending = 0, bpm = TEMPO[0];
  var step = 0, bar = 0, nextTime = 0;
  var stats = { notes: 0, steps: 0, bars: 0, ticks: 0, stingers: 0, layers: "", errors: 0, lastError: "" };

  function AC() { return window.AudioContext || window.webkitAudioContext || null; }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function clampLevel(n) { n = Math.round(Number(n)); return isFinite(n) ? Math.max(0, Math.min(4, n)) : 0; }
  function err(e) { stats.errors++; stats.lastError = String(e && e.message || e); }

  function ensure() {
    try {
      if (!ctx) {
        var C = AC();
        if (!C) return null;
        ctx = new C();
        master = ctx.createGain(); master.gain.value = MASTER;
        lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 6500; lp.Q.value = 0.5;
        bus = ctx.createGain(); bus.gain.value = 0;          // fades for start / stop / mute / pause
        duck = ctx.createGain(); duck.gain.value = 1;        // dips under stingers
        duck.connect(bus); bus.connect(lp); lp.connect(master); master.connect(ctx.destination);
        waves.p12 = pulse(0.125); waves.p25 = pulse(0.25);
      }
      if (ctx.state === "suspended" && !paused && ctx.resume) { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); }
      return ctx;
    } catch (e) { err(e); return null; }
  }

  // NES-style pulse wave with the given duty cycle (falls back to a square wave)
  function pulse(duty) {
    try {
      var n = 32, re = new Float32Array(n), im = new Float32Array(n);
      for (var i = 1; i < n; i++) re[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * duty);
      return ctx.createPeriodicWave(re, im);
    } catch (e) { return null; }
  }

  function noise() {
    if (noiseBuf) return noiseBuf;
    var len = Math.floor(ctx.sampleRate);
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return noiseBuf;
  }

  function ramp(param, to, secs) {
    var t = ctx.currentTime;
    param.cancelScheduledValues(t);
    param.setValueAtTime(param.value, t);
    param.linearRampToValueAtTime(to, t + secs);
  }

  // ---- voices --------------------------------------------------------------
  // one oscillator note: attack, decay to a sustain level, release at t + dur
  function note(dest, midi, t, dur, wave, vol, attack) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    if (typeof wave === "string") o.type = wave;
    else if (wave) o.setPeriodicWave(wave);
    else o.type = "square";
    o.frequency.setValueAtTime(hz(midi), t);
    var a = t + (attack || 0.005);
    var d = Math.max(a + 0.005, t + Math.min(0.12, dur * 0.5));
    var hold = Math.max(d, t + dur - 0.02);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, a);
    g.gain.exponentialRampToValueAtTime(vol * 0.65, d);
    g.gain.setValueAtTime(vol * 0.65, hold);
    g.gain.exponentialRampToValueAtTime(0.0001, hold + 0.06);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(hold + 0.08);
    stats.notes++;
  }

  function hat(t, vol, open) {
    var s = ctx.createBufferSource(); s.buffer = noise();
    var f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 7000;
    var g = ctx.createGain(), len = open ? 0.12 : 0.035;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(f); f.connect(g); g.connect(duck);
    s.start(t, Math.random() * 0.5); s.stop(t + len + 0.02);
    stats.notes++;
  }

  function kick(t, vol) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    o.connect(g); g.connect(duck);
    o.start(t); o.stop(t + 0.2);
    stats.notes++;
  }

  function snare(t, vol) {
    var s = ctx.createBufferSource(); s.buffer = noise();
    var f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1900; f.Q.value = 0.8;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    s.connect(f); f.connect(g); g.connect(duck);
    s.start(t, Math.random() * 0.5); s.stop(t + 0.15);
    var o = ctx.createOscillator(), og = ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(200, t);
    o.frequency.exponentialRampToValueAtTime(120, t + 0.06);
    og.gain.setValueAtTime(vol * 0.8, t);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    o.connect(og); og.connect(duck);
    o.start(t); o.stop(t + 0.09);
    stats.notes++;
  }

  // ---- sequencer -----------------------------------------------------------
  function melody(tune, t, sd, play) {
    var slot = step >> 1, m = tune[bar][slot], n = 1;
    if ((step & 1) || m <= 0) return;
    while (slot + n < 8 && tune[bar][slot + n] === -1) n++;
    play(m, sd * 2 * n);
  }

  function scheduleStep(t, sd) {
    if (level === 0) calmStep(t, sd);
    else if (level === 1) gameStep(t, sd);
    else hotStep(t, sd, level);
  }

  function calmStep(t, sd) {
    var s = step, ch = PROG[bar], i;
    if (s === 0 || s === 8) note(duck, ch.bass, t, sd * 7.5, "triangle", 0.36);
    if (s === 0) for (i = 0; i < ch.pad.length; i++) note(duck, ch.pad[i], t, sd * 15, "triangle", 0.055, 0.25);
    melody(MEL, t, sd, function (m, len) { note(duck, m, t, len * 0.9, "triangle", 0.28); });
  }

  function gameStep(t, sd) {
    var s = step, ch = PROG[bar], even = (s & 1) === 0;
    if (even) note(duck, ch.bass + BASS_PAT[s >> 1], t, sd * 1.4, "triangle", 0.36);
    melody(MEL, t, sd, function (m, len) { note(duck, m, t, len * 0.85, waves.p25, 0.13); });
    note(duck, ch.arp[ARP_PAT[s]] + 12, t, sd * 0.8, waves.p12, 0.06);
    hat(t, even ? 0.11 : 0.06, s === 14);
    if (s === 0 || s === 8 || s === 10) kick(t, 0.42);
    if (s === 4 || s === 12) snare(t, 0.22);
    if (bar === 7 && s >= 14) snare(t, 0.15);              // fill into the next loop
    if (s === 0 || s === 8) note(duck, COUNTER[bar][s >> 3], t, sd * 7, "square", 0.05);
  }

  function hotStep(t, sd, L) {
    var s = step, q = s & 3, ch = HOT_PROG[bar];
    if (GALLOP[q]) {
      var b = ch.bass + (q === 3 ? 12 : 0);
      note(duck, b, t, sd * (q === 0 ? 1.5 : 0.8), "triangle", 0.36);
      if (L >= 3) note(duck, b, t, sd * (q === 0 ? 1.3 : 0.7), "sawtooth", 0.07);
    }
    melody(HOT_MEL, t, sd, function (m, len) {
      note(duck, m, t, len * 0.8, waves.p25, 0.13);
      if (L >= 3) note(duck, m - 12, t, len * 0.8, "square", 0.05);
    });
    note(duck, ch.arp[ARP_PAT[s]] + 12, t, sd * 0.7, waves.p12, 0.06);
    hat(t, q === 2 ? 0.13 : 0.07, q === 2 && L >= 3);
    if (q === 0) kick(t, 0.42);
    var roll = (bar === 3 && s >= 12) || (bar === 7 && s >= 8);
    if (roll) snare(t, 0.1 + 0.015 * (s - 8));             // rises into the next half
    else if (s === 4 || s === 12 || (L >= 4 && (s === 7 || s === 10 || s === 15))) snare(t, s === 4 || s === 12 ? 0.24 : 0.1);
    if (L >= 4 && q === 0) note(duck, s & 4 ? 89 : 88, t, sd * 1.6, "square", 0.035);   // alarm: E6, F6
  }

  function layerNames(L) {
    return L === 0 ? "calm" : L === 1 ? "game" : "intense" + (L >= 3 ? "+buzz+low lead" : "") + (L >= 4 ? "+alarm" : "");
  }

  function tick() {
    try {
      if (!ctx || !timer) return;
      stats.ticks++;
      var now = ctx.currentTime;
      if (nextTime < now - 0.25) nextTime = now + 0.05;    // fell behind (throttled tab): skip, don't burst
      var guard = 0;
      while (nextTime < now + AHEAD && guard++ < 64) {
        if (step === 0) {                                    // bar line: intensity changes land here
          if (pending !== level) level = pending;
          stats.bars++;
          stats.layers = layerNames(level);
        }
        bpm += (TEMPO[level] - bpm) * 0.22;                  // glide toward the new tempo over the bar
        if (Math.abs(TEMPO[level] - bpm) < 0.05) bpm = TEMPO[level];
        var sd = 60 / bpm / 4;
        scheduleStep(nextTime, sd);
        stats.steps++;
        nextTime += sd;
        step++;
        if (step >= 16) { step = 0; bar = (bar + 1) % PROG.length; }
      }
    } catch (e) { err(e); }
  }

  function shouldRun() { return wanted && !muted && !paused && gestured; }

  function update() {
    try {
      if (shouldRun()) {
        if (!ensure()) return;
        if (suspendT) { clearTimeout(suspendT); suspendT = null; }
        if (!timer) {
          if (nextTime < ctx.currentTime + 0.02) nextTime = ctx.currentTime + 0.05;
          ramp(bus.gain, 1, 0.25);
          timer = setInterval(tick, TICK_MS);
          tick();
        }
      } else if (timer) {
        clearInterval(timer); timer = null;
        if (ctx) ramp(bus.gain, 0, 0.08);
        if (paused && ctx && ctx.suspend) {
          suspendT = setTimeout(function () {
            suspendT = null;
            try { if (paused && ctx.state === "running") { var p = ctx.suspend(); if (p && p.catch) p.catch(function () {}); } } catch (e) {}
          }, 150);
        }
      }
    } catch (e) { err(e); }
  }

  function unlock() {
    try {
      gestured = true;
      if (wanted && !muted && !paused) { ensure(); update(); }
      else if (ctx) ensure();
    } catch (e) { err(e); }
  }
  try {
    window.addEventListener("pointerdown", unlock, true);
    window.addEventListener("keydown", unlock, true);
    window.addEventListener("touchstart", unlock, true);
  } catch (e) {}

  // ---- stingers ------------------------------------------------------------
  function stinger(kind) {
    if (muted || paused || !gestured || !ensure()) return;
    var t = ctx.currentTime + 0.03, i, total;
    if (kind === "win") {
      var up = [67, 72, 76, 79];
      for (i = 0; i < up.length; i++) note(master, up[i], t + i * 0.08, 0.08, waves.p25, 0.3);
      note(master, 84, t + 0.32, 0.75, waves.p25, 0.3);
      note(master, 76, t + 0.32, 0.75, "square", 0.12);
      note(master, 48, t, 0.3, "triangle", 0.5);
      note(master, 60, t + 0.32, 0.75, "triangle", 0.5);
      total = 1.2;
    } else {
      var down = [67, 66, 65];
      for (i = 0; i < down.length; i++) note(master, down[i], t + i * 0.22, 0.2, waves.p25, 0.26);
      var o = ctx.createOscillator(), g = ctx.createGain(), t2 = t + 0.66;
      if (waves.p25) o.setPeriodicWave(waves.p25); else o.type = "square";
      o.frequency.setValueAtTime(hz(64), t2);
      o.frequency.exponentialRampToValueAtTime(hz(57), t2 + 0.7);
      g.gain.setValueAtTime(0.0001, t2);
      g.gain.linearRampToValueAtTime(0.26, t2 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.75);
      o.connect(g); g.connect(master); o.start(t2); o.stop(t2 + 0.8);
      note(master, 40, t2, 0.7, "triangle", 0.45);
      stats.notes++;
      total = 1.45;
    }
    stats.stingers++;
    // dip the loop under the stinger, then bring it back
    var d = duck.gain, now = ctx.currentTime;
    d.cancelScheduledValues(now);
    d.setValueAtTime(d.value, now);
    d.linearRampToValueAtTime(0.2, now + 0.05);
    d.setValueAtTime(0.2, now + total);
    d.linearRampToValueAtTime(1, now + total + 0.8);
  }

  function setMuted(v) {
    muted = !!v;
    try { localStorage.setItem(KEY, muted ? "1" : "0"); } catch (e) {}
    update();
  }

  window.MUSIC = {
    start: function () { try { wanted = true; update(); } catch (e) { err(e); } },
    stop: function () {
      try { wanted = false; update(); step = 0; bar = 0; } catch (e) { err(e); }
    },
    setIntensity: function (n) {
      try {
        pending = clampLevel(n);
        if (!timer) { level = pending; bpm = TEMPO[level]; }   // not playing: take effect at once
      } catch (e) { err(e); }
    },
    stinger: function (kind) { try { stinger(kind === "win" ? "win" : "lose"); } catch (e) { err(e); } },
    pause: function () { try { paused = true; update(); } catch (e) { err(e); } },
    resume: function () {
      try {
        paused = false;
        if (ctx && ctx.state === "suspended" && ctx.resume) { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); }
        update();
      } catch (e) { err(e); }
    },
    toggle: function () { try { setMuted(!muted); } catch (e) { err(e); } return muted; },
    get muted() { return muted; },
    set muted(v) { try { setMuted(v); } catch (e) { err(e); } },
    get intensity() { return pending; },
    get playing() { return !!timer; },
    debug: function () {
      return {
        playing: !!timer, wanted: wanted, muted: muted, paused: paused, gestured: gestured,
        ctx: ctx ? ctx.state : "none", level: level, pending: pending, bpm: Math.round(bpm * 10) / 10,
        bar: bar, step: step, notes: stats.notes, steps: stats.steps, bars: stats.bars, ticks: stats.ticks,
        stingers: stats.stingers, layers: stats.layers, errors: stats.errors, lastError: stats.lastError
      };
    }
  };
})();
