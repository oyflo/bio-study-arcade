/* 8-bit sound effects, synthesized with WebAudio (no audio files). See ART.md.
   window.SFX.play(name), SFX.muted, SFX.toggle(). Never throws. */
(function () {
  var KEY = "bio-sfx-muted";
  var MASTER = 0.15;
  var ctx = null, master = null, noiseBuf = null, gestured = false;
  var muted = false;
  try { muted = localStorage.getItem(KEY) === "1"; } catch (e) {}

  function AC() { return window.AudioContext || window.webkitAudioContext || null; }

  function ensure() {
    try {
      if (!ctx) {
        var C = AC();
        if (!C) return null;
        ctx = new C();
        master = ctx.createGain();
        master.gain.value = MASTER;
        master.connect(ctx.destination);
      }
      if (ctx.state === "suspended" && ctx.resume) { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); }
      return ctx;
    } catch (e) { return null; }
  }

  function unlock() { gestured = true; ensure(); }
  try {
    window.addEventListener("pointerdown", unlock, true);
    window.addEventListener("keydown", unlock, true);
    window.addEventListener("touchstart", unlock, true);
  } catch (e) {}

  function noise() {
    if (noiseBuf) return noiseBuf;
    var len = Math.floor(ctx.sampleRate * 1);
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return noiseBuf;
  }

  // one oscillator note with a short attack/decay envelope
  function tone(freq, at, dur, type, vol, slideTo) {
    var t = ctx.currentTime + at;
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || "square";
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    var v = vol == null ? 0.6 : vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.005);
    g.gain.setValueAtTime(v, t + Math.max(0.006, dur * 0.6));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.02);
  }

  // filtered noise burst; filter frequency can sweep through f1 -> f2
  function hiss(at, dur, vol, ftype, f0, f1, f2) {
    var t = ctx.currentTime + at;
    var s = ctx.createBufferSource(); s.buffer = noise();
    var f = ctx.createBiquadFilter(); f.type = ftype || "lowpass"; f.Q.value = ftype === "bandpass" ? 2 : 0.7;
    f.frequency.setValueAtTime(f0, t);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.5);
    if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + dur);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.05, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t); s.stop(t + dur + 0.02);
  }

  function seq(notes, step, type, vol, len) {
    for (var i = 0; i < notes.length; i++) tone(notes[i], i * step, len || step * 0.95, type, vol);
  }

  var SOUNDS = {
    click:   function () { tone(880, 0, 0.035, "square", 0.45); },
    select:  function () { tone(660, 0, 0.05, "square", 0.5); tone(990, 0.05, 0.07, "square", 0.5); },
    type:    function () { tone(1250, 0, 0.022, "square", 0.25); },
    correct: function () { seq([523, 659, 784], 0.07, "square", 0.5); tone(1047, 0.21, 0.16, "square", 0.45); },
    great:   function () {
      seq([523, 659, 784, 1047], 0.06, "square", 0.5);
      tone(1319, 0.24, 0.3, "square", 0.45); tone(262, 0, 0.5, "triangle", 0.6);
      tone(1568, 0.3, 0.22, "triangle", 0.35);
    },
    wrong:   function () { tone(220, 0, 0.3, "sawtooth", 0.45, 98); tone(233, 0.02, 0.28, "square", 0.25, 104); },
    hint:    function () { tone(880, 0, 0.1, "triangle", 0.6, 1320); tone(1320, 0.11, 0.12, "triangle", 0.5, 1760); },
    whoosh:  function () { hiss(0, 0.45, 0.9, "bandpass", 350, 2200, 500); },
    climb:   function () { tone(220, 0, 0.35, "square", 0.4, 880); tone(110, 0, 0.35, "triangle", 0.4, 440); },
    crash:   function () { hiss(0, 0.42, 1, "lowpass", 1800, 600, 120); tone(120, 0, 0.3, "square", 0.45, 40); },
    tick:    function () { tone(1500, 0, 0.016, "square", 0.3); },
    pop:     function () { tone(400, 0, 0.07, "square", 0.45, 1300); },
    fanfare: function () {
      seq([392, 523, 659, 784], 0.11, "square", 0.45);
      tone(1047, 0.44, 0.9, "square", 0.4); tone(784, 0.44, 0.9, "square", 0.25);
      tone(131, 0, 0.44, "triangle", 0.6); tone(262, 0.44, 0.95, "triangle", 0.6);
    },
    start:   function () { seq([392, 523, 659, 784], 0.055, "square", 0.45); tone(1047, 0.22, 0.12, "square", 0.4); }
  };

  window.SFX = {
    play: function (name) {
      try {
        if (muted) return;
        var fn = SOUNDS[name];
        if (!fn) return;
        if (!ctx && !gestured) return;        // no AudioContext before the first user gesture
        if (!ensure()) return;
        fn();
      } catch (e) {}
    },
    toggle: function () {
      muted = !muted;
      try { localStorage.setItem(KEY, muted ? "1" : "0"); } catch (e) {}
      return muted;
    },
    get muted() { return muted; },
    set muted(v) {
      muted = !!v;
      try { localStorage.setItem(KEY, muted ? "1" : "0"); } catch (e) {}
    },
    names: Object.keys(SOUNDS)
  };
})();
