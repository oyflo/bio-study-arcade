// Bio Study Arcade: the journey. Shared mountain scenery for Summit Flight and Summit Race (window.SCENERY).
// Original pixel art, drawn pixel by pixel into one small frame buffer: no image files, no anti-aliasing.
// All shapes come from a seed and all motion from the `now` handed to step(), so every frame is reproducible.
// done() of fly() / fallBack() always comes, also in a hidden tab (a timer finishes the move). Only reset() drops a running move
// without calling its done().
(function () {
  "use strict";
  const root = typeof window !== "undefined" ? window : this;

  // ------------------------------------------------------------------ numbers
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const mod = (a, n) => ((a % n) + n) % n;
  function hash(a, b, c) {                       // -> unsigned 32 bit
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1440662683) | 0;
    h = Math.imul(h ^ (h >>> 15), 2246822519);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h = Math.imul(h ^ (h >>> 16), 2246822519);
    return (h ^ (h >>> 13)) >>> 0;
  }
  const rnd = (a, b, c) => hash(a, b, c) / 4294967296;
  function seedOf(s) {
    if (typeof s === "number" && isFinite(s)) return Math.floor(s) | 0;
    const t = String(s == null ? 1 : s);
    let h = 2166136261;
    for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
    return h | 0;
  }
  function stream(seed) { let n = 0; return () => rnd(seed, ++n, 77); }
  function n1(x, s) {                            // 1D value noise 0..1
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f), a = rnd(i, s, 3);
    return a + (rnd(i + 1, s, 3) - a) * u;
  }
  function n2(x, y, s) {                         // 2D value noise 0..1
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = rnd(i, j, s), b = rnd(i + 1, j, s), c = rnd(i, j + 1, s), d = rnd(i + 1, j + 1, s);
    return lerp(a + (b - a) * u, c + (d - c) * u, v);
  }
  function n2p(x, y, p, s) {                     // the same, repeating every p cells
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const i0 = mod(i, p), i1 = mod(i + 1, p), j0 = mod(j, p), j1 = mod(j + 1, p);
    const a = rnd(i0, j0, s), b = rnd(i1, j0, s), c = rnd(i0, j1, s), d = rnd(i1, j1, s);
    return lerp(a + (b - a) * u, c + (d - c) * u, v);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // ------------------------------------------------------------------ colours
  function rgb(c) {
    if (Array.isArray(c)) return c;
    let m = /^#([0-9a-f]{6})$/i.exec(c);
    if (m) { const v = parseInt(m[1], 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
    m = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(c);
    if (m) return [1, 2, 3].map(i => parseInt(m[i] + m[i], 16));
    m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(c);
    if (m) return [1, 2, 3].map(i => Math.round(+m[i]));
    return [232, 241, 255];
  }
  const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const pack = c => ((255 << 24) | (c[2] & 255) << 16 | (c[1] & 255) << 8 | (c[0] & 255)) >>> 0;
  const P = c => pack(rgb(c));
  const mixP = (a, b, t) => pack(mixc(rgb(a), rgb(b), t));
  function over(d, s, a) {                       // packed s over packed d
    const r = (d & 255) + (((s & 255) - (d & 255)) * a | 0);
    const g = (d >> 8 & 255) + (((s >> 8 & 255) - (d >> 8 & 255)) * a | 0);
    const b = (d >> 16 & 255) + (((s >> 16 & 255) - (d >> 16 & 255)) * a | 0);
    return (0xff000000 | b << 16 | g << 8 | r) >>> 0;
  }
  // Tokens of style.css (the values here are only fallbacks).
  const TOKENS = {
    skyTop: ["--sky-top", "#4f9fe0"], skyMid: ["--sky-mid", "#8cc8f0"], skyBot: ["--sky-bot", "#d8eefa"],
    cloud: ["--cloud", "#ffffff"], cloudShade: ["--cloud-shade", "#c9e3f5"],
    mountain: ["--mountain", "#3b5a7a"], mountainDark: ["--mountain-dark", "#24405e"], snow: ["--snow", "#f4f8ff"],
    grass: ["--grass", "#5fae6b"], bg: ["--bg", "#0b1526"], panel: ["--panel", "#0d1830"], text: ["--text", "#e8f1ff"],
    muted: ["--muted", "#7d93b8"], accent: ["--accent", "#4de3ff"], sun: ["--accent-2", "#ffd76a"], pink: ["--accent-3", "#ff5d8f"],
    good: ["--good", "#6ee7a0"], bad: ["--bad", "#ff5d6c"]
  };
  function readTokens(extra) {
    const C = {};
    let cs = null;
    try { cs = root.getComputedStyle && root.document ? root.getComputedStyle(root.document.documentElement) : null; } catch (e) { cs = null; }
    Object.keys(TOKENS).forEach(k => {
      let v = "";
      try { v = cs ? String(cs.getPropertyValue(TOKENS[k][0]) || "").trim() : ""; } catch (e) { v = ""; }
      C[k] = /^(#|rgb)/i.test(v) ? v : TOKENS[k][1];
    });
    if (extra) Object.keys(extra).forEach(k => { if (extra[k]) C[k] = extra[k]; });
    return C;
  }

  // ------------------------------------------------------------------ worlds
  // sky: bands from the zenith to the horizon. haze: what distance fades into. rocks: 2+ palettes, each with
  // r (5 tones, light to dark), a (a second 5-tone rock for strata) and cap (3 tones). ground g: 4 tones + x: 2 accents.
  // beds (instead of a): five colours for painted strata. layered: the journey shows one of these ranges early on.
  const snowA = ["#f8fcff", "#cfe2f5", "#98b8dc"];
  const WORLDS = {
    alps: {
      name: "Alpine Range", kind: "earth",
      sky: ["@skyTop", "#60abe5", "#74b8ea", "@skyMid", "#a3d3f3", "#bee1f6", "@skyBot"], haze: "#bcdcf2", hazeK: 1,
      rocks: [
        { r: ["#a9bdd3", "#7b95b3", "#577394", "#3d5775", "#2a3f5a"], a: ["#bccbdc", "#8ea5c0", "#67809f", "#4a6482", "#334a66"], cap: snowA },
        { r: ["#c9beb4", "#9d9391", "#746e76", "#544f5e", "#3b3848"], a: ["#dcd2c6", "#b3a8a2", "#878086", "#625d6b", "#464253"], cap: snowA },
        { r: ["#9db9b4", "#6f918f", "#4f7073", "#385459", "#273d44"], a: ["#b3cbc4", "#83a4a0", "#5f8183", "#446266", "#2f494f"], cap: snowA }],
      veg: ["#6aa861", "#43805a", "#2d6050"], vegV: 0.26, caps: ["snow", "snow", "snow", "none"], tall: { a: ["classic", "jagged", "horn"], b: ["twin", "needle", "wedge"] }, low: { a: ["dome", "horn"], b: ["twin", "strata"] },
      prop: "pine", propC: ["#3f8058", "#265443", "#1c4038"], ground: "grass", g: ["#8ccb76", "#72b96c", "#5aa565", "#478e5d"], x: ["#a9d98a", "#3b7a55"],
      far: [["peaks", 0.17, "#a9cbe6"], ["peaks", 0.11, "#8fb6d6"]], sun: { x: 0.63, y: 0.2, r: 9, c: ["@sun", "#fff3c4"] }, clouds: ["@cloud", "@cloudShade"], cloudN: 5
    },
    desert: {
      name: "Red Mesa", kind: "earth",
      sky: ["#3c8fc0", "#58a4c6", "#7db9c9", "#a8ccc4", "#d2dbba", "#f0dfb0", "#f8d7a0"], haze: "#f2d3a4", hazeK: 1,
      rocks: [
        { r: ["#f4ad6c", "#dc844e", "#b9613f", "#8d4536", "#653131"], a: ["#fbd9a6", "#e9b782", "#c79066", "#996851", "#6f4941"], cap: ["#fde6bd", "#eac293", "#b98a6c"] },
        { r: ["#e39a82", "#c07066", "#975158", "#6f3c4b", "#4d2b3d"], a: ["#f6cfb0", "#dca58c", "#b27a72", "#85565d", "#5e3c49"], cap: ["#fbe0c6", "#dfb09c", "#a97a7a"] },
        { r: ["#f3c777", "#dba055", "#b87a44", "#8d593b", "#663f33"], a: ["#e8935c", "#c76e47", "#a0523f", "#783d38", "#552c30"], cap: ["#fdeab8", "#e8c88c", "#b99666"] }],
      caps: ["none"], bands: 1, layered: 1, tall: { a: ["mesa", "arch", "pillar"], b: ["strata", "needle", "slab", "hoodoo"] }, low: { a: ["mesa", "dome"], b: ["strata", "slab"] },
      prop: "cactus", propC: ["#5f9c62", "#356a4c", "#27503f"], ground: "sand", g: ["#f5cf8c", "#eabb74", "#dca662", "#c98f54"], x: ["#fbe0a8", "#b67a4a"],
      far: [["buttes", 0.15, "#eec79b"], ["buttes", 0.1, "#e2ae82"]], sun: { x: 0.62, y: 0.21, r: 10, c: ["#fff3cf", "#ffe29a"] }, clouds: ["#fdf3dc", "#ecd9b8"], cloudN: 2, wisps: 1
    },
    autumn: {
      name: "Autumn Hills", kind: "earth",
      sky: ["#5f93b8", "#79a9c2", "#97bdc9", "#b8cfca", "#d8dec6", "#efe3bd", "#f7e0b0"], haze: "#eadcb9", hazeK: 1,
      rocks: [
        { r: ["#b9a28a", "#927a69", "#6d5a54", "#4e4145", "#362f37"], cap: snowA, veg: ["#f4b04a", "#d97b32", "#a44c2c"] },
        { r: ["#a8a39a", "#7f7b78", "#5c5a5e", "#424147", "#2e2f37"], cap: snowA, veg: ["#ea8446", "#c4502f", "#8a332d"] },
        { r: ["#b5a68c", "#8c7f6a", "#675e54", "#494442", "#322f33"], cap: snowA, veg: ["#e9cf5a", "#bfa23c", "#837a36"] }],
      veg: ["#f4b04a", "#d97b32", "#a44c2c"], vegV: 0.8, caps: ["none"], tall: { a: ["dome", "classic", "horn"], b: ["twin", "hump", "wedge"] }, low: { a: ["dome"], b: ["hump", "wedge"] },
      prop: "tree", propC: ["#f7c463", "#c25a2e", "#5a3a30"], ground: "grass", g: ["#d9c468", "#c5ad57", "#ab944b", "#8f7d43"], x: ["#f0d98a", "#a85f35"],
      far: [["hills", 0.14, "#d9c9a4"], ["hills", 0.09, "#cba777"]], sun: { x: 0.63, y: 0.22, r: 10, c: ["#fff0c0", "#ffd98a"] }, clouds: ["#fdf8ea", "#e6dcc6"], cloudN: 4, bits: "leaf"
    },
    volcano: {
      name: "Fire Ridge", kind: "earth",
      sky: ["#241b33", "#3a2340", "#572d49", "#7c394c", "#a84b4a", "#d26944", "#ee9149"], haze: "#b9584b", hazeK: 0.92,
      rocks: [
        { r: ["#8f7a86", "#665463", "#473848", "#302533", "#1f1824"], a: ["#a06a62", "#774a4c", "#54343c", "#39232d", "#261820"], cap: ["#c9bcc0", "#93838d", "#62535f"] },
        { r: ["#a06c5f", "#764a48", "#533339", "#38232c", "#24171f"], a: ["#8f7a86", "#665463", "#473848", "#302533", "#1f1824"], cap: ["#d2b8a8", "#9b7d78", "#664d52"] },
        { r: ["#b0a394", "#83776f", "#5c5252", "#3f373b", "#29242a"], a: ["#8a5a58", "#653f43", "#482c33", "#311e26", "#21151b"], cap: ["#e0d2bc", "#a8988a", "#706460"] }],
      caps: ["lava", "lava", "none"], glow: ["#ffe27a", "#ff7a2e"], tall: { a: ["volcano", "jagged"], b: ["vtwin", "needle"] }, low: { a: ["volcano"], b: ["strata", "vtwin"] },
      prop: "rock", propC: ["#6b5664", "#2c212d", "#1d1620"], ground: "cracks", g: ["#5a4550", "#493743", "#3a2b37", "#2c202b"], x: ["#ff8a36", "#c9402c"], crackW: 0.05,
      far: [["peaks", 0.15, "#8f424b"], ["peaks", 0.1, "#6f3546"]], clouds: ["#7a4350", "#5a3144"], cloudN: 4, bits: "ember", plume: "smoke", cover: ["#a87c80", "#43293c"]
    },
    ice: {
      name: "Frozen Reach", kind: "earth",
      sky: ["#1d3a66", "#2b5482", "#41739d", "#6196b6", "#8ab8cc", "#b5d8df", "#daeeee"], haze: "#b4d6e2", hazeK: 1,
      rocks: [
        { r: ["#f0fdff", "#c0e8f5", "#86c4e0", "#5596c0", "#396d9a"], a: ["#d6f4fb", "#9fd6ea", "#6aafd2", "#4581ae", "#305d88"], cap: ["#ffffff", "#dff3fb", "#a5cfe6"] },
        { r: ["#c9f5ee", "#8fd6d6", "#5aaab8", "#3b7f98", "#295c78"], a: ["#e6fcf6", "#b4e8e4", "#7cc4cb", "#5298aa", "#377288"], cap: ["#ffffff", "#d8f2f0", "#9acbd2"] },
        { r: ["#b9c4e4", "#8a9aca", "#6276ad", "#46578c", "#313f6b"], a: ["#d2dbf1", "#a3b1da", "#788bbf", "#576a9d", "#3d4e7b"], cap: ["#ffffff", "#d8e6fa", "#a2b9e2"] }],
      caps: ["snow", "none", "snow"], tall: { a: ["jagged", "shard", "horn"], b: ["needle", "twin", "wedge"] }, low: { a: ["mesa", "dome"], b: ["twin", "strata"] },
      prop: "shard", propC: ["#f4feff", "#7cc0dd", "#4a8ab4"], ground: "snow", g: ["#f5fcff", "#e2f2f9", "#cbe3ef", "#b0d0e3"], x: ["#ffffff", "#86b4d2"],
      far: [["peaks", 0.16, "#a2c8da"], ["buttes", 0.07, "#8ab6cf"]], aurora: ["#7af0c0", "#5cc8d8"], stars: 26, clouds: ["#e6f5fa", "#b9d9e6"], cloudN: 2, wisps: 1, bits: "snow"
    },
    dusk: {
      name: "Dusk Peaks", kind: "earth",
      sky: ["#1b1b45", "#2d2459", "#4b2f6d", "#743d7c", "#a6507f", "#d86f7b", "#f6a277"], haze: "#b8627f", hazeK: 0.95,
      rocks: [
        { r: ["#b596c6", "#8568a4", "#5d4a82", "#423563", "#2c2449"], a: ["#cda9cc", "#9a77ad", "#6d558b", "#4d3d6b", "#34294f"], cap: ["#ffe4d6", "#e6aebf", "#a679ad"] },
        { r: ["#e09aa0", "#b06f87", "#80506f", "#5a3857", "#3d2743"], a: ["#f0b6ab", "#c78694", "#946079", "#69445f", "#482f4a"], cap: ["#fff0dc", "#f0bfc0", "#ac82a6"] },
        { r: ["#9fb4dc", "#7189b8", "#4f6492", "#384870", "#262f50"], a: ["#b8c6e6", "#869ac6", "#5f74a2", "#44557f", "#2f3a5c"], cap: ["#fff0ea", "#e6c4d8", "#9d93c4"] }],
      veg: ["#5d5590", "#443f74", "#302c58"], vegV: 0.2, caps: ["snow", "none", "snow"], tall: { a: ["horn", "classic", "jagged"], b: ["needle", "twin", "wedge"] }, low: { a: ["dome", "mesa"], b: ["hump", "strata"] },
      prop: "pine", propC: ["#4d4780", "#2b2752", "#1f1c40"], ground: "grass", g: ["#6a5a94", "#564b82", "#443d6e", "#353059"], x: ["#8f74a8", "#2a264c"],
      far: [["peaks", 0.16, "#a1567e"], ["hills", 0.1, "#7f4678"]], sun: { x: 0.66, y: 0.46, r: 19, c: ["#ffd98a", "#ffb274"], cut: 1 }, stars: 40, clouds: ["#c06488", "#8f4a7d"], cloudN: 4, wisps: 1
    },
    jade: {
      name: "Jade Pillars", kind: "earth",
      sky: ["#2f8a97", "#4c9fa4", "#6fb5af", "#95cabb", "#bbdcc6", "#daebd0", "#eff5da"], haze: "#c3e0cc", hazeK: 1.15,
      rocks: [
        { r: ["#d0cfb4", "#a3a791", "#778072", "#545f59", "#3a4546"], a: ["#e2dec2", "#b9b99f", "#8b917e", "#646e64", "#46524f"], cap: ["#a6d86a", "#5fac5c", "#37805a"] },
        { r: ["#d6b99c", "#ab8d78", "#80695f", "#5c4b4b", "#403538"], a: ["#e8d0b2", "#c1a48a", "#947c6e", "#6c5a56", "#4b4041"], cap: ["#c3dc66", "#84b24c", "#4d8550"] },
        { r: ["#b4c4c4", "#86999c", "#5f7278", "#435459", "#2e3c42"], a: ["#c8d6d2", "#9aacac", "#70848a", "#4f6268", "#37474e"], cap: ["#e6e27c", "#a3b552", "#5c8a50"] }],
      veg: ["#86c862", "#4d9a5a", "#2f7052"], vegV: 0.2, caps: ["moss"], tall: { a: ["pillar", "jagged"], b: ["needle", "hump"] }, low: { a: ["dome", "pillar"], b: ["hump"] },
      prop: "tree", propC: ["#9bd46a", "#3c8a54", "#285f48"], ground: "grass", g: ["#7cc482", "#62b07a", "#4d9a72", "#3c8468"], x: ["#a8dc8c", "#2f6f5c"],
      far: [["spires", 0.2, "#afd6c4"], ["spires", 0.13, "#8fc2b2"]], sun: { x: 0.62, y: 0.2, r: 9, c: ["#fffbe0", "#f6f3c0"] }, clouds: ["#f8fdf0", "#cfe6d6"], cloudN: 3, wisps: 1
    },
    rainbow: {                                   // beds of five colours, the sky and the ground stay quiet
      name: "Rainbow Peaks", kind: "earth", layered: 1,
      sky: ["#6796bd", "#7fa8c8", "#98b9d1", "#b1cad8", "#c9d9dc", "#dfe5dc", "#eeecda"], haze: "#d9dfd8", hazeK: 0.95,
      rocks: [                                   // beds: the two main colours first, then the thin ones
        { r: ["#eb9a7a", "#c9583f", "#9c403c", "#703039", "#4c2434"], beds: ["#c9543e", "#f2dcaa", "#e2a040", "#43a59c", "#84589e"], cap: ["#fff8e4", "#f2dcaa", "#c4a68c"] },
        { r: ["#93d0c2", "#469e98", "#35787f", "#2b5767", "#263d52"], beds: ["#419e97", "#f0ddb2", "#cf6545", "#9b528c", "#e6b456"], cap: ["#fff8e4", "#f0ddb2", "#bda890"] },
        { r: ["#c6a0cc", "#8a5aa0", "#674383", "#4b3266", "#34254b"], beds: ["#85579c", "#eec07a", "#e2806a", "#78c0ac", "#f6e6c0"], cap: ["#fff8e4", "#f6e6c0", "#c0a4a6"] },
        { r: ["#f2cd85", "#dc9c3e", "#ae703a", "#7d4c38", "#553334"], beds: ["#df9f3e", "#b8483e", "#f5e4b8", "#5b7fb4", "#4ba392"], cap: ["#fff8e4", "#f5e4b8", "#c8a67e"] }],
      caps: ["none"], tall: { a: ["classic", "arch", "horn"], b: ["slab", "twin", "strata"] }, low: { a: ["dome", "mesa"], b: ["slab", "hump"] },
      prop: "tuft", propC: ["#a3a866", "#6f7c50", "#4f5c46"], ground: "grass", g: ["#c3bf96", "#b4b189", "#a3a17e", "#8f8f74"], x: ["#d2cda4", "#868a68"],
      far: [["hills", 0.14, "#bccbd0"], ["hills", 0.09, "#b3bab0"]], sun: { x: 0.63, y: 0.2, r: 9, c: ["#fffbe6", "#fbeec0"] }, clouds: ["#fbfbf2", "#d6dfdd"], cloudN: 3, wisps: 1
    },
    // --- leaving home ---
    edge: {
      name: "Edge of Space", kind: "sky",
      sky: ["#040718", "#071029", "#0b1a42", "#122b66", "#1f4a94", "#3f80c6", "#8fd0f0"], haze: "#5b97d2", hazeK: 1.12, curve: 0.11,
      rocks: [
        { r: ["#bcd2f2", "#8aa6d8", "#5d7ab4", "#40588f", "#2a3c6a"], a: ["#d2e2f8", "#a0b8e2", "#7290c4", "#506aa0", "#364a7a"], cap: ["#ffffff", "#d3e5fb", "#93b3e2"] },
        { r: ["#c9bfe6", "#988cc6", "#6d62a0", "#4d457c", "#34305c"], a: ["#dcd4f0", "#aea4d4", "#8278b0", "#5d568c", "#403a6a"], cap: ["#ffffff", "#e0dcfa", "#a9a0dc"] },
        { r: ["#b6e6ec", "#7fbfd0", "#548fae", "#3a6888", "#274864"], a: ["#cdf0f2", "#98d0dc", "#68a2bc", "#487a98", "#305672"], cap: ["#ffffff", "#d6f4fa", "#93cfe0"] }],
      caps: ["snow"], tall: { a: ["classic", "jagged", "horn"], b: ["needle", "twin"] }, low: { a: ["jagged", "classic"], b: ["twin"] },
      prop: "none", propC: ["#ffffff", "#93b3e2", "#5d7ab4"], ground: "cloud", g: ["#ffffff", "#dcebfa", "#b4d0ee", "#8db2de"], x: ["#ffffff", "#7a9fd2"],
      far: [["puffs", 0.05, "#a9cbee"], ["puffs", 0.02, "#c6def5"]], stars: 90, gear: 1, mist: 1.5, limb: ["#d6f2ff", "#8fd0f0"]
    },
    orbit: {
      name: "Earth Orbit", kind: "space",
      sky: ["#04060e", "#050812", "#060a17", "#080d1e", "#0a1126"], haze: "#1c2c52", hazeK: 1.1, curve: 0.3, float: 1,
      rocks: [
        { r: ["#d6c2a8", "#a58f7f", "#77675f", "#524749", "#352f36"], a: ["#b7a18d", "#8a776b", "#635651", "#443c3e", "#2c272d"], cap: ["#c8f4ff", "#7fc8e4", "#4a8ab4"] },
        { r: ["#b4bfd2", "#8492ac", "#5d6a86", "#424c66", "#2b334a"], a: ["#cbd4e2", "#9ba8be", "#707e98", "#505b76", "#363f57"], cap: ["#ffe9a8", "#e0b45c", "#a2743c"] },
        { r: ["#e0a98e", "#b07a66", "#80554c", "#583a3a", "#39272b"], a: ["#c9c0b4", "#9a9088", "#6e6662", "#4b4548", "#302d33"], cap: ["#d8ffe8", "#86d8b4", "#4a9886"] }],
      caps: ["none", "snow", "none"], tall: { a: ["jagged", "classic"], b: ["twin", "needle"] }, low: { a: ["dome"], b: ["twin"] }, craters: 5,
      prop: "none", propC: ["#c8f4ff", "#7fc8e4", "#4a8ab4"], ground: "earth", g: ["#4a9be2", "#3684d0", "#2a6cb8", "#20579c"], x: ["#6db36a", "#f4faff"],
      far: [], stars: 150, gear: 2, milky: 1, limb: ["#bfeaff", "#5fb2ee"], debris: 1
    },
    moon: {
      name: "The Moon", kind: "planet",
      sky: ["#04050b", "#05060e", "#070912", "#090b17", "#0c0f1d"], haze: "#4a4e66", hazeK: 1.05,
      rocks: [
        { r: ["#f2f2f4", "#c6c7d0", "#9294a3", "#626577", "#404356"], a: ["#dcdce2", "#acaebb", "#7c7f90", "#535667", "#36394a"], cap: snowA },
        { r: ["#ece2d2", "#bfb4a8", "#8c8480", "#5f5a5f", "#403e48"], a: ["#d4c9bb", "#a69c94", "#787170", "#514d53", "#36343e"], cap: snowA },
        { r: ["#d6dfee", "#a6b3cb", "#7885a1", "#525d78", "#363f57"], a: ["#f0eee8", "#c3c0bd", "#918e90", "#636168", "#42414c"], cap: ["#f8fcff", "#cfe2f5", "#98b8dc"] }],
      caps: ["none"], tall: { a: ["classic", "jagged", "horn"], b: ["twin", "crater", "wedge"] }, low: { a: ["dome", "mesa"], b: ["crater", "hump"] }, craters: 6,
      prop: "rock", propC: ["#dcdce4", "#6c6f82", "#4a4d60"], ground: "craters", g: ["#cdced6", "#b7b8c3", "#a0a2b0", "#888a9b"], x: ["#eeeef2", "#6b6d80"],
      far: [["hills", 0.11, "#5d6077"], ["hills", 0.07, "#777a8e"]], stars: 130, gear: 2, body: { kind: "earth", x: 0.68, y: 0.27, r: 17 }
    },
    mars: {
      name: "Mars", kind: "planet",
      sky: ["#6b3f3a", "#8a5344", "#a96a50", "#c5845e", "#dba070", "#ebb984", "#f3cf9c"], haze: "#dfa577", hazeK: 1,
      rocks: [
        { r: ["#f09a62", "#cb6a40", "#9e4931", "#733329", "#4d2324"], a: ["#f7bf8c", "#da9260", "#b06a48", "#814a39", "#58332e"], cap: ["#fff0e2", "#f0cfb8", "#c59a88"] },
        { r: ["#d67f66", "#ab5749", "#803c3a", "#5b2a2f", "#3d1d25"], a: ["#eda27c", "#c87658", "#9a5344", "#6f3a36", "#4b282b"], cap: ["#fff0e2", "#f0cfb8", "#c59a88"] },
        { r: ["#e6b27a", "#c08654", "#93613f", "#6a4432", "#482e28"], a: ["#cf6f46", "#a54e37", "#79382e", "#562828", "#3a1c20"], cap: ["#fff0e2", "#f0cfb8", "#c59a88"] }],
      caps: ["none", "none", "frost"], bands: 1, tall: { a: ["mesa", "arch", "jagged"], b: ["strata", "volcano2", "slab"] }, low: { a: ["shield", "mesa"], b: ["strata", "crater"] }, craters: 2,
      prop: "rock", propC: ["#e08a58", "#7c382b", "#552625"], ground: "sand", g: ["#e28a56", "#d17647", "#bb633c", "#a05134"], x: ["#f0a06c", "#8a422e"],
      far: [["shield", 0.16, "#cf9069"], ["buttes", 0.09, "#b9714f"]], sun: { x: 0.62, y: 0.2, r: 5, c: ["#eaf6ff", "#c7dbe8"] }, gear: 2, moons: 1, wisps: 1, clouds: ["#eec39a", "#d9a27a"], cloudN: 2, bits: "dust"
    },
    venus: {
      name: "Venus", kind: "planet",
      sky: ["#7a5a18", "#97701f", "#b48829", "#cda03a", "#e0b751", "#eeca6c", "#f7db8c"], haze: "#e2bd5e", hazeK: 1.3,
      rocks: [
        { r: ["#b8a25c", "#8b7742", "#635434", "#463b2a", "#2f2822"], a: ["#cdb86c", "#a08b50", "#75643c", "#53462f", "#393026"], cap: ["#fff3b8", "#e6cf7a", "#a8904c"] },
        { r: ["#c08a58", "#92633f", "#694532", "#4a3028", "#321f1e"], a: ["#d6a268", "#a9784a", "#7d5639", "#593c2d", "#3c2823"], cap: ["#fff3b8", "#e6cf7a", "#a8904c"] },
        { r: ["#a9a878", "#7d7d58", "#595a42", "#3f4032", "#2a2c26"], a: ["#c9c088", "#9c9462", "#726b48", "#514b36", "#37332a"], cap: ["#fff3b8", "#e6cf7a", "#a8904c"] }],
      caps: ["frost", "lava", "none"], glow: ["#ffe07a", "#f0642c"], tall: { a: ["volcano", "classic"], b: ["hump", "vtwin"] }, low: { a: ["shield", "dome"], b: ["hump"] },
      prop: "rock", propC: ["#9c8548", "#50402c", "#352a22"], ground: "cracks", g: ["#cf8f49", "#b5753c", "#965c33", "#73442a"], x: ["#ffa63c", "#a83f20"], crackW: 0.045,
      far: [["shield", 0.19, "#cf9d4a"], ["shield", 0.1, "#a8703a"]], gear: 2, clouds: ["#f7e08e", "#d8b658"], cloudN: 5, wisps: 1, bits: "dust", ceiling: ["#b98a30", "#946a24", "#70501c", "#503816"]
    },
    io: {
      name: "Io", kind: "planet",
      sky: ["#07060e", "#0a0812", "#0e0b17", "#130f1b", "#1b141e"], haze: "#5e4c38", hazeK: 0.85,
      rocks: [
        { r: ["#fff3a0", "#ecd058", "#c49f3c", "#8f6f32", "#5f4828"], a: ["#ffb25c", "#df7f3c", "#ac5930", "#7a3e2a", "#522a22"], cap: ["#fffdf0", "#f2e8c4", "#b8a888"] },
        { r: ["#f7c98a", "#d89a56", "#a87040", "#784d34", "#50332a"], a: ["#fff0a4", "#e4cc64", "#b89c46", "#846d38", "#59482c"], cap: ["#fffdf0", "#f2e8c4", "#b8a888"] },
        { r: ["#d8dc9c", "#a9b068", "#7c8450", "#575f40", "#3a4030"], a: ["#ffd27a", "#e09e48", "#ac7036", "#7a4e2e", "#523426"], cap: ["#fffdf0", "#f2e8c4", "#b8a888"] }],
      caps: ["lava", "frost", "none"], glow: ["#fff0a0", "#ff5f2a"], bands: 0.6, tall: { a: ["volcano", "jagged"], b: ["twin", "strata", "wedge"] }, low: { a: ["shield", "volcano"], b: ["strata", "crater"] },
      prop: "rock", propC: ["#e6c855", "#7d5f30", "#553f26"], ground: "lake", g: ["#f3df78", "#e2c85e", "#cfad4c", "#b59040"], x: ["#3a2430", "#e8582c"], lakeV: 0.3,
      far: [["hills", 0.1, "#6f5a3a"], ["peaks", 0.07, "#927542"]], stars: 100, gear: 2, body: { kind: "jupiter", x: 0.75, y: 0.35, r: 43 }, plume: "fountain"
    },
    europa: {
      name: "Europa", kind: "planet",
      sky: ["#03060f", "#050a18", "#081024", "#0c1932", "#132644"], haze: "#4b7396", hazeK: 0.85,
      rocks: [
        { r: ["#f2fafc", "#c9deea", "#97b7ca", "#698da6", "#476880"], a: ["#e0b49a", "#b98468", "#8d5f50", "#674540", "#483234"], cap: ["#ffffff", "#e4f2f8", "#a9c8da"] },
        { r: ["#d9f4f6", "#a4d4dc", "#6fa8b8", "#4a7d94", "#335a72"], a: ["#c99a86", "#a06e5e", "#785049", "#573b3c", "#3c2b30"], cap: ["#ffffff", "#e4f2f8", "#a9c8da"] },
        { r: ["#e8e4f4", "#b8b4d6", "#8884b0", "#5f5d8a", "#424166"], a: ["#d8a8a0", "#ac786f", "#825554", "#5e3f44", "#412e36"], cap: ["#ffffff", "#eeeafa", "#b8b4da"] }],
      caps: ["none", "snow"], bands: 0.35, tall: { a: ["shard", "jagged", "horn"], b: ["needle", "strata", "wedge"] }, low: { a: ["mesa", "dome"], b: ["strata", "hump"] },
      prop: "shard", propC: ["#ffffff", "#8fc0d4", "#5588a4"], ground: "cracks", g: ["#eef6f9", "#dbe9f0", "#c4d9e4", "#a9c5d5"], x: ["#a8644e", "#c48e78"], crackW: 0.06, flat: 1,
      far: [["hills", 0.06, "#5c86a6"], ["shards", 0.08, "#7fa6bf"]], stars: 120, gear: 2, body: { kind: "jupiter", x: 0.67, y: 0.27, r: 19 }, plume: "geyser"
    },
    titan: {
      name: "Titan", kind: "planet",
      sky: ["#4a2a14", "#683c1a", "#875022", "#a5662b", "#c07f38", "#d69849", "#e6b062"], haze: "#c98b43", hazeK: 1.1,
      rocks: [
        { r: ["#c9b08c", "#98806a", "#6c5a54", "#4a3f44", "#312b34"], a: ["#b08a5c", "#846244", "#5d4538", "#41302e", "#2b2126"], cap: ["#ffe9b8", "#e8bd7c", "#a87c58"] },
        { r: ["#96a09a", "#6d7878", "#4c575c", "#353f48", "#242c36"], a: ["#b4a68a", "#86796a", "#5e5652", "#423e41", "#2c2b31"], cap: ["#ffe9b8", "#e8bd7c", "#a87c58"] },
        { r: ["#dca070", "#ae7048", "#804f38", "#59382f", "#3b2727"], a: ["#c9b494", "#998670", "#6d5f56", "#4c4342", "#322d32"], cap: ["#ffe9b8", "#e8bd7c", "#a87c58"] }],
      caps: ["frost", "none"], bands: 0.5, tall: { a: ["horn", "classic", "mesa"], b: ["twin", "strata", "wedge"] }, low: { a: ["dome", "mesa"], b: ["hump", "strata"] },
      prop: "rock", propC: ["#b89468", "#57423c", "#3a2d30"], ground: "lake", g: ["#b98546", "#a4723c", "#8d6035", "#744e2e"], x: ["#2b4450", "#e8bd72"], lakeV: 0.42,
      far: [["hills", 0.11, "#bb7f3e"], ["hills", 0.08, "#a06a36"]], gear: 2, body: { kind: "saturn", x: 0.68, y: 0.26, r: 16, haze: 0.4 }, clouds: ["#dba553", "#b98038"], cloudN: 3, wisps: 1, bits: "rain"
    },
    pluto: {
      name: "Pluto", kind: "planet",
      sky: ["#03040c", "#050816", "#081022", "#0c1a36", "#143052", "#235078", "#4a86ac"], haze: "#4c7a9e", hazeK: 1.08,
      rocks: [
        { r: ["#e0bfa4", "#b08a78", "#80605c", "#594347", "#3b2f38"], a: ["#f0dcc2", "#c7ab98", "#957c76", "#6a5759", "#483c44"], cap: ["#fffaf0", "#f0dfcf", "#b7a6ac"] },
        { r: ["#b8c4d4", "#8794aa", "#5f6c84", "#434e66", "#2d364c"], a: ["#d2dae4", "#a1acbe", "#748198", "#535f78", "#39435b"], cap: ["#fffaf0", "#f0dfcf", "#b7a6ac"] },
        { r: ["#d9939a", "#a86874", "#7a4a5a", "#553544", "#392634"], a: ["#e8c4bc", "#bb9492", "#8b6a70", "#624b55", "#43353f"], cap: ["#fffaf0", "#f0dfcf", "#b7a6ac"] }],
      caps: ["snow", "snow", "none"], tall: { a: ["jagged", "classic", "horn"], b: ["twin", "needle", "wedge"] }, low: { a: ["dome"], b: ["twin", "crater"] }, craters: 2,
      prop: "rock", propC: ["#f6ead8", "#8a7474", "#5c4c54"], ground: "cells", g: ["#f8eedd", "#ecdfcd", "#dccdbd", "#c4b4aa"], x: ["#a88c86", "#ffffff"], crackW: 0.05,
      far: [["peaks", 0.1, "#4f7796"], ["peaks", 0.06, "#7c93a2"]], stars: 120, gear: 2, body: { kind: "charon", x: 0.67, y: 0.25, r: 13 }
    },
    // --- invented worlds ---
    crystal: {
      name: "Prisma", kind: "planet", alien: 1,
      sky: ["#150c38", "#22124f", "#341c69", "#4b2a84", "#68409f", "#8b5cb8", "#b584d0"], haze: "#7d58b4", hazeK: 0.95,
      rocks: [
        { r: ["#e2fdff", "#8ceaf4", "#48bcdc", "#2f82b8", "#265a90"], a: ["#8c7cc4", "#6656a0", "#4a3e7e", "#342c5e", "#231f44"], cap: ["#ffffff", "#c9faff", "#7cd8ec"] },
        { r: ["#ffe6fb", "#ff9fe0", "#dc62bc", "#a03f9a", "#6c2c78"], a: ["#8c7cc4", "#6656a0", "#4a3e7e", "#342c5e", "#231f44"], cap: ["#ffffff", "#ffd0f2", "#e88cd2"] },
        { r: ["#f2ffe0", "#b4f2a0", "#68cc8c", "#3e9680", "#2c6a70"], a: ["#8c7cc4", "#6656a0", "#4a3e7e", "#342c5e", "#231f44"], cap: ["#ffffff", "#dcffc8", "#98e6a4"] }],
      caps: ["none"], tall: { a: ["shard", "jagged"], b: ["geode", "needle"] }, low: { a: ["shard"], b: ["geode"] },
      prop: "shard", propC: ["#d6fbff", "#58c4e0", "#ff8fdc"], ground: "cells", g: ["#6a54a4", "#58458f", "#47387a", "#382c64"], x: ["#8ceaf4", "#2a2050"], crackW: 0.045,
      far: [["shards", 0.18, "#7450aa"], ["shards", 0.12, "#5e4298"]], stars: 60, gear: 2, body: { kind: "ringed", x: 0.67, y: 0.25, r: 13 }, bits: "spark"
    },
    twinsuns: {
      name: "Twin Suns", kind: "planet", alien: 1,
      sky: ["#16505f", "#226873", "#3a8484", "#62a192", "#95bd9c", "#c9d4a2", "#f3dfa2"], haze: "#b5c69c", hazeK: 1.05,
      rocks: [
        { r: ["#f2a3a0", "#c8707f", "#984d6b", "#6c3657", "#482541"], a: ["#fbe3c0", "#e2b49c", "#b68484", "#865e6c", "#5d4054"], cap: ["#fff3d6", "#f0cdb0", "#b98f94"] },
        { r: ["#b79ad6", "#8a6cb4", "#634a8f", "#46346c", "#2f234c"], a: ["#f0cfc4", "#caa0aa", "#9a758f", "#705470", "#4c3a54"], cap: ["#fff3d6", "#f0cdb0", "#b98f94"] },
        { r: ["#f0c57e", "#c8935c", "#996a4c", "#6e4a42", "#4a3238"], a: ["#d98a86", "#b0616a", "#83465a", "#5d3249", "#3f2237"], cap: ["#fff3d6", "#f0cdb0", "#b98f94"] }],
      caps: ["none"], bands: 1, tall: { a: ["arch", "pillar", "mesa"], b: ["hoodoo", "strata", "needle", "slab"] }, low: { a: ["dome", "mesa"], b: ["strata", "slab"] },
      prop: "cactus", propC: ["#4fb0a0", "#256a70", "#1b505a"], ground: "sand", g: ["#f0c0a0", "#e2a890", "#cf9084", "#b57a7c"], x: ["#fbd9b4", "#9a6472"],
      far: [["buttes", 0.17, "#a5b596"], ["spires", 0.12, "#b79a90"]], sun: { x: 0.64, y: 0.21, r: 11, c: ["#fff6cc", "#ffe08a"] }, sun2: { x: 0.725, y: 0.31, r: 6, c: ["#ffd0b0", "#ff9a7a"] }, gear: 2, clouds: ["#e9f0cc", "#b8cfae"], cloudN: 2, wisps: 1
    },
    fungus: {
      name: "Mycelia", kind: "planet", alien: 1,
      sky: ["#0e2430", "#14343c", "#1e4a48", "#2f6556", "#4b8364", "#76a474", "#abc88a"], haze: "#6b9a74", hazeK: 1.05,
      rocks: [
        { r: ["#f6e9cc", "#d2bf9e", "#a08f78", "#70645c", "#4b4344"], a: ["#ff9a7c", "#e25a58", "#b03a4e", "#7a2a42", "#521f34"], cap: ["#ffffff", "#ffe6c8", "#f2c08c"] },
        { r: ["#e6e4ea", "#b8b4c6", "#878299", "#5d596f", "#3e3b4e"], a: ["#8ceadc", "#48b8c4", "#3086a6", "#285e84", "#20425f"], cap: ["#ffffff", "#d2fff0", "#8ce8d0"] },
        { r: ["#f0e2d8", "#c8b2ac", "#988180", "#6a595e", "#473c44"], a: ["#f0b4ff", "#bf78e0", "#8c50b4", "#613a86", "#42285c"], cap: ["#ffffff", "#ffe0ff", "#dca6f0"] }],
      caps: ["none"], tall: { a: ["mushroom", "dome"], b: ["shelf", "morel"] }, low: { a: ["mushroom"], b: ["shelf"] }, veg: ["#8fcf7a", "#4f9c6c", "#2f6c5c"], vegV: 0.12,
      prop: "shroom", propC: ["#ffb08c", "#f0e0c4", "#7a3a4a"], ground: "grass", g: ["#5f9c6c", "#4b8662", "#3a7058", "#2c5a4e"], x: ["#a6e08a", "#24483f"],
      far: [["caps", 0.18, "#5a8a6e"], ["caps", 0.12, "#437560"]], gear: 2, body: { kind: "pale", x: 0.66, y: 0.24, r: 11 }, stars: 24, bits: "spore", wisps: 1, clouds: ["#8fba86", "#6a9a76"], cloudN: 2
    },
    skyreef: {
      name: "Sky Reef", kind: "planet", alien: 1,
      sky: ["#43389a", "#5a48ac", "#7a5cbc", "#9f74c8", "#c592d0", "#e6b3d4", "#fbd5d6"], haze: "#d3a3d2", hazeK: 1.05, float: 1, curve: 0.05,
      rocks: [
        { r: ["#c6b2d8", "#9481b4", "#695a8e", "#4b406c", "#332c4e"], a: ["#dccbe4", "#ad9ac6", "#7f6fa2", "#5b4f7e", "#3f375c"], cap: ["#a8f0c0", "#58c4a4", "#33908c"], veg: ["#a8f0c0", "#58c4a4", "#33908c"] },
        { r: ["#e6b8a8", "#b98684", "#8a606c", "#614456", "#432f42"], a: ["#f4d2ba", "#cfa198", "#9e767e", "#715566", "#4e3b4e"], cap: ["#ffe08c", "#f0a860", "#b87452"], veg: ["#ffe08c", "#f0a860", "#b87452"] },
        { r: ["#a8c6dc", "#7698b8", "#527292", "#3b5370", "#283a52"], a: ["#c2dae6", "#90b0c8", "#6688a4", "#4a657f", "#334760"], cap: ["#ffc0dc", "#ee84b8", "#b0588e"], veg: ["#ffc0dc", "#ee84b8", "#b0588e"] }],
      caps: ["moss"], tall: { a: ["classic", "pillar"], b: ["twin", "needle"] }, low: { a: ["dome"], b: ["hump"] }, veg: ["#a8f0c0", "#58c4a4", "#33908c"], vegV: 0.2,
      prop: "tree", propC: ["#c2ffd0", "#45ac98", "#3a4a78"], ground: "cloud", g: ["#fff2f2", "#fadbe6", "#ecc0dc", "#d6a3d0"], x: ["#ffffff", "#bb8cc6"],
      far: [["puffs", 0.07, "#dcaed6"], ["puffs", 0.03, "#efcbe0"]], sun: { x: 0.64, y: 0.22, r: 9, c: ["#fffbe6", "#ffe9c0"] }, gear: 2, clouds: ["#fff0f4", "#e6bede"], cloudN: 5, stars: 20, falls: 1
    }
  };
  const EARTH = Object.keys(WORLDS).filter(k => WORLDS[k].kind === "earth");
  const LAYERED = EARTH.filter(k => WORLDS[k].layered);
  const NAMED = ["moon", "mars", "venus", "io", "europa", "titan", "pluto"];
  const ALIEN = Object.keys(WORLDS).filter(k => WORLDS[k].alien);
  const worldId = id => (Object.prototype.hasOwnProperty.call(WORLDS, id) ? id : "alps");

  function shuffled(list, seed) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = hash(seed, i, 51) % (i + 1), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  // ------------------------------------------------------------------ the journey
  function journey(total, seed) {
    total = Math.max(0, Math.floor(Number(total) || 0));
    const sd = seedOf(seed), out = [], R = stream(sd ^ 0x5bd1);
    const add = (id, n) => { for (let i = 0; i < n; i++) out.push(id); };
    let bag = [], last = "", round = 0;
    const biome = (list, salt) => {
      if (!bag.length) {
        bag = shuffled(list, sd + salt + 97 * round);
        if (bag[0] === last) bag.push(bag.shift());
        if (!round++ && !bag.slice(0, 3).some(k => LAYERED.includes(k))) {       // one of the first three ranges is strongly layered
          const i = hash(sd, 3, 52) % 3, j = bag.indexOf(LAYERED[hash(sd, 4, 52) % LAYERED.length]), t = bag[i]; bag[i] = bag[j]; bag[j] = t;
        }
      }
      return last = bag.shift();
    };
    const earth = n => {                         // n mountains in runs of 3-5
      while (n > 0) {
        const len = n <= 5 ? n : Math.min(n - 3, 3 + Math.floor(R() * (n <= 12 ? 2 : 3)));
        add(biome(EARTH, 0), len); n -= len;
      }
    };
    if (total <= 30) { earth(total); return out; }
    const home = 10 + Math.floor(R() * 3);
    add(biome(EARTH, 0), 4); add(biome(EARTH, 0), home - 4 > 6 ? 4 : 3); add(biome(EARTH, 0), home - out.length);
    const rest = [["edge", 3], ["orbit", 4], ["moon", 25 - home - 7]];
    if (rest[2][1] < 6) rest[2][1] = 6; else if (rest[2][1] > 8) rest[2][1] = 8;
    let k = 0;
    bag = []; last = "";
    while (out.length < total) {
      let id, n;
      if (k < rest.length) { id = rest[k][0]; n = rest[k][1]; }
      else { const j = k - rest.length + 1; id = j < NAMED.length ? NAMED[j] : biome(ALIEN, 7); n = 7 + (R() < 0.5 ? 1 : 0); }
      k++;
      const left = total - out.length - n;
      if (left < 3) n = total - out.length;      // no world shorter than three mountains
      add(id, n);
    }
    return out;
  }

  // ------------------------------------------------------------------ one mountain
  // Every third mountain is a short one: in each group of three it is the 2nd or the 3rd, so two never follow each other and
  // the first of a run is tall. Even and odd mountains draw from different silhouettes, so neighbours never look alike.
  function mountain(world, i, seed) {
    const id = worldId(world), W = WORLDS[id], sd = seedOf(seed);
    i = Math.max(0, Math.floor(Number(i) || 0));
    const g = Math.floor(i / 3), short = i % 3 === 1 + (hash(g, sd, 11) & 1);
    const cls = (i & 1) ? "b" : "a", list = (short ? W.low : W.tall)[cls];
    const shape = list[((i >> 1) + (hash(sd, 5, 2) & 7)) % list.length];
    const r = rnd(i, sd, 21);
    const m = {
      shape, short, world: id, index: i,
      h: Math.round((short ? 0.48 + r * 0.2 : 0.84 + r * 0.16) * 100) / 100,
      rock: (i + (W.rocks.length > 2 ? Math.floor(i / 4) : 0) + (hash(sd, 9, 4) & 7)) % W.rocks.length,   // never the same twice in a row
      cap: W.caps[(i + Math.floor(i / 4) + (hash(sd, 8, 1) & 7)) % W.caps.length],
      bands: W.bands ? 5 + hash(i, sd, 31) % 5 : 0,
      prop: W.prop, flip: !!(hash(i, sd, 41) & 1), seed: hash(i, sd, 61) >>> 1
    };
    if (i === 0) m.h = Math.max(m.h, 0.9);
    return m;
  }

  // ---------- silhouettes: a list of parts, front one first. Units: x in half widths (-1..1), heights in mountain heights (0..1)
  const WIDTH = {                                // half width / full mountain height
    classic: 0.57, twin: 0.58, mesa: 0.5, strata: 0.56, volcano: 0.58, volcano2: 0.62, vtwin: 0.6, jagged: 0.58, dome: 0.54, hump: 0.56, shield: 0.66, needle: 0.44,
    crater: 0.6, arch: 0.56, slab: 0.62, pillar: 0.42, hoodoo: 0.42, shard: 0.46, geode: 0.5, mushroom: 0.5, shelf: 0.46, morel: 0.4, goal: 0.9, horn: 0.58, wedge: 0.5
  };
  const BEDS = 1024;                             // rows of a bed table; it spans 4 mountain heights
  const bedTones = c => [["#fff4d8", 0.46], ["#fff4d8", 0.06], ["#6a2f52", 0.3], ["#3f2450", 0.54], ["#281b3e", 0.72]].map(t => mixc(rgb(c), rgb(t[0]), t[1]));
  function bedPicker(R, n) {                     // colours 0-1 for the thick beds, the rest for the thin ones, never the same twice in a row
    let was = -1;
    return thick => { let c = thick ? (R() < 0.82 ? +(R() < 0.45) : 2 + Math.floor(R() * (n - 2))) : 2 + Math.floor(R() * (n - 2)); if (c === was) c = (c + 1) % n; return was = c; };
  }
  function buildSpec(m, h) {
    const W = WORLDS[m.world], R = stream(m.seed), parts = [], f = m.flip ? -1 : 1;
    const S = () => hash(m.seed, parts.length, 5) & 65535;
    const cone = (x, top, wl, wr, c, o) => parts.push(Object.assign({ t: "cone", x: x * f, h: top, wl: f > 0 ? wl : wr, wr: f > 0 ? wr : wl, c: c || 1.12, k: 3.2, rough: 0.05, s: S() }, o));
    const mesa = (x, top, wt, wb, tal, o) => parts.push(Object.assign({ t: "mesa", x: x * f, h: top, wt, wb, tal, s: S(), base: 0 }, o));
    const dome = (x, top, w, e, o) => parts.push(Object.assign({ t: "dome", x: x * f, h: top, w, e, s: S() }, o));
    const prism = (x, top, w, lean, o) => parts.push(Object.assign({ t: "prism", x: x * f, h: top, w, lean: lean * f, s: S() }, o));
    const capm = (x, top, w, o) => parts.push(Object.assign({ t: "cap", x: x * f, h: top, w, s: S() }, o));
    const a = R(), b = R(), c = R();
    switch (m.shape) {
      case "classic":
        cone(0.5 + a * 0.08, 0.42 + b * 0.1, 0.42, 0.46, 1.05);
        cone(-0.56, 0.33 + c * 0.1, 0.42, 0.42, 1.05);
        cone(0, 1, 0.86, 0.86, 1.2, { main: 1 });
        break;
      case "horn":                              // one leaning tooth
        cone(0.52, 0.34 + b * 0.1, 0.5, 0.42, 1.05);
        cone(-0.5, 0.4 + c * 0.08, 0.44, 0.34, 1.05);
        cone(0.06, 1, 0.5, 0.92, 1.36, { main: 1, k: 3.8 });
        cone(-0.12, 0.8, 0.62, 0.5, 0.96);
        break;
      case "wedge":                             // a tilted slab: a long ramp up to a cliff
        cone(0.62, 0.26 + a * 0.08, 0.34, 0.32, 1.05);
        cone(0.3, 1, 1.22, 0.4, 0.94, { main: 1, k: 4.6, slab: 1 });
        break;
      case "twin":
        cone(0.02, 0.36 + a * 0.08, 0.36, 0.4, 1.02);
        cone(-0.3, 1, 0.62, 0.6, 1.16, { main: 1 });
        cone(0.36, 0.76 + b * 0.1, 0.58, 0.6, 1.14);
        break;
      case "jagged":
        cone(0.08, 0.5, 0.34, 0.34, 1);
        cone(-0.52, 0.5 + a * 0.12, 0.4, 0.34, 1.05);
        cone(0.58, 0.56 + b * 0.1, 0.34, 0.4, 1.05);
        cone(-0.14, 1, 0.42, 0.38, 1.12, { main: 1 });
        cone(0.28, 0.82, 0.4, 0.42, 1.08);
        cone(-0.4, 0.7, 0.4, 0.4, 1.05);
        break;
      case "needle":
        cone(0.1, 0.3, 0.8, 0.8, 1.1, { skirt: 1 });
        cone(-0.36, 0.6 + a * 0.1, 0.26, 0.24, 0.72);
        cone(0.4, 0.5 + b * 0.12, 0.24, 0.28, 0.72);
        cone(0.02, 1, 0.34, 0.36, 0.78, { main: 1, k: 4 });
        cone(0.24, 0.76, 0.3, 0.28, 0.74);
        break;
      case "volcano": case "volcano2": case "crater": {
        const low = m.shape === "crater";
        parts.push({ t: "vol", x: 0, h: 1, w: 0.98, rim: low ? 0.5 : m.shape === "volcano2" ? 0.26 : 0.2, dip: low ? 0.2 : 0.12, c: low ? 1.1 : 1.35, s: S(), main: 1 });
        break;
      }
      case "vtwin":
        parts.push({ t: "vol", x: 0.42 * f, h: 0.62 + a * 0.08, w: 0.56, rim: 0.2, dip: 0.1, c: 1.3, s: S() });
        parts.push({ t: "vol", x: -0.22 * f, h: 1, w: 0.76, rim: 0.17, dip: 0.1, c: 1.35, s: S(), main: 1 });
        break;
      case "mesa":
        if (a < 0.6) mesa(0.66, 0.44 + b * 0.14, 0.15, 0.34, 0.4);
        mesa(-0.06, 1, 0.5 + c * 0.1, 0.92, 0.36, { main: 1 });
        break;
      case "arch": {                            // rock you can look through. holes: [middle, half width, height]
        const free = a < 0.45, two = a > 0.76, w = free ? 0.4 - a * 0.14 : 0.37;
        parts.push({ t: "arch", x: 0, h: 1, w: free ? 0.76 : 0.84, f, drop: free ? 0.1 : two ? 0.16 : 0.26, e: free ? 2.5 : 5, s: S(), main: 1,
          holes: free ? [[(0.04 + b * 0.06) * f, w, 0.7 + c * 0.05]] : two ? [[0.3 * f, 0.31, 0.62 + c * 0.05], [-0.4 * f, 0.16, 0.4 + b * 0.08]] : [[(0.12 + b * 0.12) * f, w, 0.62 + c * 0.05]] });
        break;
      }
      case "slab": {                            // a stack of beds, tilted as one: a long ramp, a stepped end
        const dip = 0.4 + b * 0.18, slab = (x, top, w, o) => {
          const D = [0], hard = [], l = [], e = [], col = [], pick = bedPicker(R, 5), m0 = dip * w / top;
          let k = 0, edge = 0.42, from = -0.44 - R() * 0.12;
          while (D[k] < 2.2) {
            hard[k] = (k & 1) ^ 1; l[k] = from; e[k] = edge; col[k] = pick(hard[k]);
            D[k + 1] = D[k] + (hard[k] ? 0.085 + R() * 0.07 : 0.035 + R() * 0.035) / Math.sqrt(top);
            edge += hard[k] ? 0.045 : 0.012; from -= hard[k] ? 0.03 + R() * 0.2 : 0.02; k++;
          }
          parts.push(Object.assign({ t: "slab", x: x * f, h: top, w, f, m: m0, D, hard, l, e, col, s: S() }, o));
        };
        if (c > 0.2) slab(-0.28 - c * 0.28, 0.34 + a * 0.16, 0.38 + a * 0.14);
        slab(0.04, 1, 0.96, { main: 1 });
        break;
      }
      case "strata": {
        const n = 3 + (a * 2.2 | 0);
        for (let k = 0; k < n; k++) {
          const top = 0.28 + 0.72 * Math.pow((k + 1) / n, 0.9) - (k === n - 1 ? 0 : 0.04), w = 0.92 - 0.72 * (k / n) - 0.06 * (k > 0 ? 1 : 0);
          mesa((b - 0.5) * 0.16 * k, k === n - 1 ? 1 : top - 0.1, w, w + 0.08, 0.1, { main: k === n - 1 ? 1 : 0, tier: k });
        }
        break;
      }
      case "pillar":
        mesa(-0.6, 0.54 + a * 0.12, 0.16, 0.26, 0.1, { round: 0.7 });
        mesa(0.56, 0.7 + b * 0.1, 0.17, 0.28, 0.1, { round: 0.7 });
        mesa(-0.04, 1, 0.3, 0.46, 0.1, { main: 1, round: 0.8 });
        cone(0, 0.24, 0.96, 0.96, 1.1, { skirt: 1 });
        break;
      case "hoodoo":
        [[-0.6, 0.56, 0.14], [0.58, 0.68, 0.15], [0, 1, 0.22]].forEach((q, k) => {
          mesa(q[0], q[1], q[2] * 1.45, q[2] * 1.45, 0, { base: q[1] - 0.13, round: 0.5, main: k === 2 ? 1 : 0 });
          mesa(q[0], q[1] - 0.12, q[2] * 0.8, q[2] * 1.5, 0.3);
        });
        cone(0, 0.2, 0.98, 0.98, 1.1, { skirt: 1 });
        break;
      case "dome":
        if (a < 0.5) dome(0.52, 0.5, 0.48, 0.62);
        dome(-0.06, 1, 0.92, 0.6, { main: 1, cut: a >= 0.5 ? (0.16 + b * 0.14) * f : 0 });   // a whole one with a child, or a half dome with a sheer face
        break;
      case "hump":
        dome(0.4, 0.5 + a * 0.12, 0.58, 0.8);
        dome(-0.3, 1, 0.66, 0.86, { main: 1 });
        dome(0.16, 0.74, 0.58, 0.85);
        break;
      case "shield":
        parts.push({ t: "vol", x: 0, h: 1, w: 1, rim: 0.22, dip: 0.07, c: 0.95, bulge: 1, s: S(), main: 1 });
        break;
      case "shard":
        prism(-0.3, 0.5, 0.13, -0.34); prism(0.34, 0.44, 0.13, 0.4);
        prism(0.03, 1, 0.22, 0.1, { main: 1 });
        prism(-0.2, 0.76, 0.18, -0.3); prism(0.3, 0.7, 0.17, 0.34);
        cone(0, 0.2, 0.95, 0.95, 1.1, { skirt: 1, alt: W.alien ? 1 : 0 });
        break;
      case "geode":
        prism(0.16, 0.6, 0.12, 0.22); prism(-0.2, 0.7, 0.14, -0.2);
        prism(0, 1, 0.17, 0.02, { main: 1 }); prism(0.34, 0.8, 0.13, 0.3); prism(-0.4, 0.58, 0.12, -0.36);
        mesa(0, 0.42, 0.56, 0.96, 0.8, { alt: 1 });
        break;
      case "mushroom":
        capm(0.6, 0.5 + a * 0.1, 0.3, { stem: 0.1, ch: 0.2 });
        capm(-0.06, 1, 0.68, { main: 1, stem: 0.2, ch: 0.4 });
        capm(-0.66, 0.64, 0.28, { stem: 0.08, ch: 0.2 });
        break;
      case "shelf":
        capm(0.02, 0.46, 0.92, { stem: 0, ch: 0.2 });
        capm(0.1, 0.72, 0.68, { stem: 0, ch: 0.2 });
        capm(-0.04, 1, 0.48, { main: 1, stem: 0.24, ch: 0.24 });
        break;
      case "morel":
        dome(-0.6, 0.4, 0.28, 0.5, { alt: 1 });
        parts.push({ t: "morel", x: 0, h: 1, w: 0.52, s: S(), main: 1 });
        capm(0.6, 0.5, 0.34, { stem: 0.1, ch: 0.22 });
        break;
      case "goal":
        cone(0.2, 0.34, 0.3, 0.32, 1.02);
        cone(-0.3, 0.46, 0.34, 0.3, 1.04);
        cone(0.46, 0.5, 0.36, 0.42, 1.08);
        cone(0, 1, 0.8, 0.8, 1.28, { main: 1, k: 4.4 });
        cone(-0.56, 0.4, 0.42, 0.4, 1.06);
        break;
      default:
        cone(0, 1, 0.9, 0.9, 1.15, { main: 1 });
    }
    const q = W.rocks[m.rock % W.rocks.length], blk = ["#000000", "#000000", "#000000"];
    const pal = [blk[0]].concat(q.r, q.cap || snowA, q.a || q.r, q.veg || W.veg || q.r.slice(1, 4), W.glow || ["#ffe27a", "#ff7a2e"], W.propC || blk, [q.r[4]], [(q.cap || snowA)[0]], ...(q.beds || []).map(bedTones)).map(rgb);
    const spec = { m, h, parts, pal, W, hw: (WIDTH[m.shape] || 0.6) * (0.82 + 0.18 * h), craters: [], bands: m.bands, cap: m.cap, under: W.float ? 0.34 + a * 0.12 : 0, mips: {}, off: 0 };
    const mp = parts.find(p => p.main); if (mp) spec.off = (mp.x + (mp.t === "slab" ? SLABX * mp.w * mp.f : 0)) * spec.hw;       // the summit stands on the flight line, not the middle of the foot
    if (q.beds) {                                // painted mountains: uneven beds from far below the foot to far above the summit
      const bold = R() < 0.62 && !/mesa|strata/.test(m.shape), pick = bedPicker(R, 5);
      spec.beds = new Uint8Array(BEDS);
      for (let y = 0, k = 0; y < BEDS; k++) { const thick = !(k & 1) || R() < 0.2, c = pick(thick), y1 = y + (thick ? 0.065 + R() * 0.095 : 0.024 + R() * 0.03) * BEDS / 4; for (; y < y1 && y < BEDS; y++) spec.beds[y] = c; }
      spec.tilt = (bold ? 0.2 + R() * 0.22 : R() * 0.08) * (R() < 0.5 ? -1 : 1); spec.fold = bold ? 0.12 : 0.2; spec.rel = 0;
    }
    if (W.craters && !/mesa|strata|needle|arch|slab/.test(m.shape)) {
      for (let k = 0; k < W.craters; k++) spec.craters.push([(R() - 0.5) * 1.3, 0.08 + R() * 0.5, 0.045 + R() * 0.07]);
    }
    return spec;
  }

  // height of one part over u, in mountain heights (or -1 outside)
  function partTop(p, u) {
    let d = u - p.x;
    if (p.t === "cone") {
      d = Math.abs(d) / (d < 0 ? p.wl : p.wr);
      if (d >= 1) return -1;
      return p.h * Math.pow(1 - d, p.c) + (n1(u * 11 + 40, p.s) - 0.5) * p.rough * Math.min(1, d * 6) + (n1(u * 27, p.s + 1) - 0.5) * p.rough * 0.6 * Math.min(1, d * 6);
    }
    if (p.t === "mesa") {
      d = Math.abs(d) + (n1(u * 14 + 9, p.s) - 0.5) * 0.03;
      if (d < p.wt) {
        const e = d / p.wt, r = p.round ? (1 - Math.sqrt(Math.max(0, 1 - Math.pow(e, 3)))) * p.round * 0.2 : e > 0.88 ? 0.025 : 0;
        return p.h - r - (n1(u * 8, p.s) > 0.62 ? 0.018 : 0);
      }
      if (d >= p.wb || p.tal <= 0) return -1;
      const tl = p.h * p.tal;
      return tl * Math.pow(1 - (d - p.wt) / (p.wb - p.wt), 1.15);
    }
    if (p.t === "vol") {
      d = Math.abs(d) / p.w;
      if (d >= 1) return -1;
      const edge = (d - p.rim) / (1 - p.rim);
      if (d < p.rim) return p.h - p.dip * 0.22 * (1 - Math.pow(d / p.rim, 2)) - (n1(u * 30, p.s) > 0.6 ? 0.015 : 0);
      if (p.bulge) return p.h * Math.pow(1 - edge * edge, p.c) + (n1(u * 12, p.s) - 0.5) * 0.015;
      return p.h * Math.pow(1 - edge, p.c) + (n1(u * 13, p.s) - 0.5) * 0.035 * Math.min(1, edge * 5);
    }
    if (p.t === "dome") {
      d = Math.abs(d) / p.w;
      if (d >= 1) return -1;
      const top = p.h * Math.pow(1 - d * d, p.e) + (n1(u * 9, p.s) - 0.5) * 0.035;
      if (!p.cut) return top;
      const e = (u - p.x - p.cut) * (p.cut < 0 ? -1 : 1) + (n1(u * 24, p.s + 3) - 0.5) * 0.02;   // past the edge it drops to a heap of fallen rock
      return e <= 0 ? top : Math.min(top, Math.max(p.h * (1 - e * 4.6), 0.56 * p.h * Math.pow(Math.max(0, 1 - d), 0.8) + (n1(u * 17, p.s + 4) - 0.5) * 0.05));
    }
    if (p.t === "arch") {
      d = (u - p.x) * p.f; const e = Math.abs(d) / p.w, foot = 0.2 * Math.pow(Math.max(0, 1 - Math.max(0, e - 0.86) / 0.33), 1.3);
      if (e >= 1.19) return -1;
      return Math.max(foot + (n1(u * 17, p.s + 4) - 0.5) * 0.02, e >= 1 ? 0 : p.h * Math.pow(1 - Math.pow(e, p.e), 1 / 2.6) - p.drop * smooth((d + 0.25) / 0.95) - (n1(u * 8, p.s) > 0.6 ? 0.022 : 0) - n1(u * 15, p.s + 1) * 0.02);
    }
    if (p.t === "slab") {
      d = (u - p.x) * p.f / p.w;
      let top = slabFoot(p, d);
      for (let k = 0; k < p.hard.length; k++) if (d >= p.l[k] && d < p.e[k]) { top = Math.max(top, d < SLABX ? 1 - (SLABX - d) * p.m - p.D[k] : 1 - p.D[k] / (1 + 0.2 * p.m) - (k ? 0 : (d - SLABX) * 0.2)); break; }
      return top <= 0 ? -1 : p.h * (top - (n1(u * 19, p.s) > 0.6 ? 0.012 : 0));
    }
    if (p.t === "prism") {                       // only used for the outline: sampled in inPrism
      return p.h;
    }
    return p.h;
  }
  const SLABX = 0.32;                            // the corner of a slab: the ramp and its long face on one side, the broken end on the other
  const slabFoot = (p, d) => Math.max(0.3 * Math.pow(Math.max(0, 1 - Math.abs(d - 0.5) / 0.48), 1.2), 0.2 * Math.pow(Math.max(0, 1 - Math.abs(d + 0.5) / 0.46), 1.1)) + (n1(d * 15 + 30, p.s + 2) - 0.5) * 0.03;
  function inHole(p, u, v) {                     // 2: open, 1: the dark inner side of the opening, 0: rock
    for (let k = 0; k < p.holes.length; k++) {
      const H = p.holes[k], wob = (n1(v * 8 + k * 9, p.s + 5) - 0.5) * 0.07, at = (x, y) => { x = Math.abs(x - H[0] - wob) / (H[1] * (0.84 + 0.16 * Math.min(1, v / H[2] * 2))); y = Math.max(0, y) / (H[2] + (n1(u * 9, p.s + 6) - 0.5) * 0.05); return x < 1 && y < 1 && Math.pow(x, 2.3) + Math.pow(y, 2.6) < 1; };
      if (at(u, v)) return at(u - 0.085, v + 0.035) ? 2 : 1;
    }
    return 0;
  }
  function inside(p, u, v, top) {
    if (p.t === "prism") {
      const x = u - p.x - p.lean * v * 0.9, tip = p.h - p.w * 1.35;
      const w = v > tip ? p.w * (1 - (v - tip) / (p.h - tip)) : p.w * (0.82 + 0.18 * v / p.h);
      return v < p.h && Math.abs(x + (v > tip ? (v - tip) * 0.1 : 0)) < w;
    }
    if (p.t === "cap") {
      const x = (u - p.x) / p.w, b = p.h - p.ch;
      if (v >= b) { const e = (v - b) / p.ch; return v < p.h && Math.abs(x) < Math.pow(Math.max(0, 1 - e * e), 0.5); }
      if (v > b - p.ch * 0.16 && Math.abs(x) < 0.9) return true;
      return p.stem > 0 && Math.abs(u - p.x + Math.sin(v * 5 + p.s) * 0.02) < p.stem * (1 + 0.7 * Math.pow(1 - v / b, 3));
    }
    if (p.t === "morel") {
      const b = p.h * 0.34, x = Math.abs(u - p.x);
      if (v > b) { const e = (v - b) / (p.h - b); return v < p.h && x < p.w * (e < 0.3 ? 0.8 + e * 0.67 : Math.sqrt(Math.max(0, 1 - Math.pow((e - 0.3) / 0.7, 2.2)))) + (n1(v * 22, p.s) - 0.5) * 0.05; }
      return x < p.w * (0.42 + 0.35 * Math.pow(1 - v / b, 2));
    }
    if (v >= top || (p.base && v < p.base)) return false;
    return !(p.holes && inHole(p, u, v) === 2);
  }

  const toneOf = L => (L > 0.82 ? 1 : L > 0.56 ? 2 : L > 0.36 ? 3 : L > 0.17 ? 4 : 5);
  const rock = (sp, u, v, alt, t) => (sp.beds ? 23 + 5 * sp.beds[clamp((v * sp.h + sp.tilt * u + (n1(u * 2.4 + 7, sp.m.seed & 4095) - 0.5) * sp.fold + sp.rel + 1.5) * BEDS / 4 | 0, 0, BEDS - 1)] : alt ? 8 : 0) + t;
  // colour index of a point: 1-5 rock, 6-8 cap, 9-13 second rock, 14-16 plants, 17-18 glow, 24-48 the five colours of painted beds
  function shade(sp, p, u, v, top) {
    const s = p.s, big = sp.big;
    let L, alt = !!p.alt, cap = 0, A = 0, bare = false, dy = clamp((p.h - v) / p.h, 0, 1);
    const below = top - v;
    sp.rel = 0;
    if (p.t === "cone" || (p.t === "vol" && !p.bulge)) {
      const w = p.t === "vol" ? p.w : u < p.x ? p.wl : p.wr, sp0 = p.t === "vol" ? p.rim * 0.8 : 0.05;
      A = (u - p.x) / (w * (Math.pow(dy, p.c > 1 ? 1 / p.c : 1) * (1 - sp0) + sp0));
      if (p.t === "vol") {                                                                     // look into the crater: a tilted ellipse behind the front rim
        const X = (u - p.x) / (p.rim * p.w), Y = (p.h - v) / p.dip;
        if (Math.abs(X) < 0.94 && Y < Math.sqrt(1 - X * X) * 0.95 + (n1(u * 26, s) - 0.5) * 0.16) {
          if (sp.cap === "lava") return Y > 0.62 * Math.sqrt(1 - X * X) ? 17 : Y > 0.4 * Math.sqrt(1 - X * X) ? 18 : X > 0.2 ? 4 : 5;
          return X > 0.35 ? 3 : X > -0.1 ? 4 : 5;
        }
      }
      const ridge = 0.04 + (n1(dy * 5.5, s + 2) - 0.5) * 0.62 * Math.min(1, dy * 3.2);
      const k = p.k || 3.4, bend = (n1(dy * 4, s + 5) - 0.5) * 0.5, gq = x => n2(x * k + 20 + bend, dy * 1.1, s) * 0.66 + n2(x * k * 2.3 + 9 + bend * 2, dy * 1.7, s + 7) * 0.34, g0 = gq(A), g1 = gq(A + 0.16);
      const der = (g1 - g0) * Math.min(1, 0.25 + dy * 2.4);
      L = (A < ridge ? 0.69 : 0.265) + der * 1.15;
      if (big && A < ridge) L += (n2(A * 9 + 5, dy * 6, s + 4) - 0.5) * 0.12;
      if (p.skirt) L = (u < p.x ? 0.6 : 0.36) + der;
      cap = (g0 - 0.5) * 0.34; sp.rel = ((g0 - 0.5) * 0.26 * Math.min(1, dy * 3) * (1.15 - dy * 0.6) + Math.abs(A - ridge) * dy * 0.1) * Math.min(1, w * 1.3);      // beds bend around spurs and gullies
    } else if (p.t === "mesa") {
      const tl = p.h * p.tal, x = (u - p.x) / p.wt;
      if (v < tl && Math.abs(u - p.x) > p.wt * 0.0) {                                          // scree at the foot
        const e = n1(u * 16, s + 1) * 0.1;
        if ((v < tl * (0.72 + e * 2) || Math.abs(x) > 1) && !(sp.W.veg && v * sp.h < sp.W.vegV * 0.9)) {
          A = (u - p.x) / (p.wb * (1.15 - v / p.h));
          L = (A < 0.12 ? 0.64 : 0.3) + (n2(A * 13 + 9, dy * 2.5, s) - 0.5) * 0.5 + (n2(u * 36, v * 30, s + 3) - 0.5) * 0.22;
          if (sp.bands) alt = bandAlt(sp, u, v) && L < 0.62;
          return rock(sp, u, v, alt, toneOf(L));
        }
      }
      const face = 0.3 + (n1(v * 9, s + 3) - 0.5) * 0.16;
      L = x < -0.72 ? 0.84 : x < face ? 0.64 : 0.28;
      L += (n2(u * 26 * (p.wt > 0.4 ? 1 : 1.5), v * 2.2, s + 6) - 0.5) * 0.5;                   // vertical flutes
      if (below < 0.05 && !p.round) L = x < face ? 0.95 : 0.46;                                 // sunlit cap rock
      if (p.tier != null && below < 0.03) L = x < 0.55 ? 1 : 0.5;
      A = x; cap = (n1(u * 13, s + 8) - 0.5) * 0.2;
    } else if (p.t === "dome" || p.bulge) {
      const x = (u - p.x) / p.w;
      A = x / Math.max(0.2, Math.sqrt(Math.max(0.02, 1 - v / p.h)));
      const X5 = A * 3.4 + 20 + (n1(v * 4, s + 5) - 0.5), g0 = n2(X5, v * 2, s) * 0.7 + n2(X5 * 2.4, v * 3, s + 1) * 0.3, g1 = n2(X5 + 0.6, v * 2 + 0.1, s) * 0.7 + n2(X5 * 2.4 + 0.9, v * 3, s + 1) * 0.3;
      L = 0.62 - A * 0.4 + (g1 - g0) * 0.62 + (v / p.h - 0.5) * 0.14;
      if (below < 0.03 && A < 0.1) L += 0.16;
      cap = (g0 - 0.5) * 0.3; sp.rel = (g0 - 0.5) * 0.18;
      if (p.cut) {                                                                               // the face: flutes from top to bottom, then scree
        const sg = p.cut < 0 ? -1 : 1, e = (u - p.x - p.cut) * sg + 0.1 + v * 0.06 + (n1(v * 9, s + 8) - 0.5) * 0.05, sc = 0.5 * p.h * Math.max(0, 1 - e * 0.9) + (n1(u * 13, s + 9) - 0.5) * 0.12;
        if (e > 0 && v > sc) { bare = true; L = (sg > 0 ? 0.27 : 0.84) + (n2(u * 30, v * 2.4, s + 6) - 0.5) * (sg > 0 ? 0.42 : 0.6); }
        else if (e > 0) L = (sg > 0 ? 0.4 : 0.66) + (n2(u * 15, v * 13, s + 7) - 0.5) * 0.5;
      }
      if (p.bulge && Math.abs(u - p.x) < p.rim * p.w && v > p.h - p.dip * 0.75) return 5;
    } else if (p.t === "arch") {
      const x = (u - p.x) / p.w, foot = 0.17 * Math.pow(Math.max(0, 1 - Math.abs(Math.abs(x) - 0.75) / 0.5), 0.8) + (n1(u * 14, s + 7) - 0.5) * 0.08;
      if (v < foot) { L = (x < 0 && x > -0.6 || x > 0.8 ? 0.34 : 0.62) + (n2(u * 13 + 9, v * 9, s) - 0.5) * 0.5 + (n2(u * 36, v * 30, s + 3) - 0.5) * 0.22; return rock(sp, u, v, sp.bands && L < 0.62 && bandAlt(sp, u, v), toneOf(L)); }
      const side = 0.66 + (n1(v * 9, s + 3) - 0.5) * 0.2;
      L = (x < -0.8 ? 0.86 : x < side ? 0.63 : 0.27) + (n2(u * 22, v * 2.4, s + 6) - 0.5) * (sp.bands ? 0.2 : 0.46);   // faint flutes where level beds cross them: no plaid
      if (inHole(p, u, v)) L = 0.2 + (n2(u * 30, v * 6, s + 8) - 0.5) * 0.3;
      else if (inHole(p, u - 0.03, v)) L = 0.95;                                                  // the far edge catches the light
      else if (below < 0.045) L = x < side ? 0.95 : 0.46;
      cap = (n1(u * 13, s + 8) - 0.5) * 0.22;
    } else if (p.t === "slab") {
      const d = (u - p.x) * p.f / p.w, y = v / p.h, ec = SLABX + (1 - y) * 0.2 + (n1(y * 12, s + 3) - 0.5) * 0.05, end = d > ec;
      if (y < slabFoot(p, d) * 0.92 + (n1(d * 21, s + 7) - 0.5) * 0.1) { L = (u < p.x + p.w * 0.35 ? 0.62 : 0.34) + (n2(u * 13 + 9, v * 7, s) - 0.5) * 0.5 + (n2(u * 36, v * 30, s + 3) - 0.5) * 0.22; return rock(sp, u, v, sp.bands && L < 0.62 && bandAlt(sp, u, v), toneOf(L)); }
      const q = 1 - (SLABX - Math.min(d, ec)) * p.m - y + (n1(d * 5, s + 4) - 0.5) * 0.02;         // depth below the ramp
      let k = 0; while (k < p.hard.length - 1 && q >= p.D[k + 1]) k++;
      const thick = p.D[k + 1] - p.D[k], fr = (q - p.D[k]) / thick, at = d + q * 0.4, j = Math.floor(at * 15 + n1(at * 4, s + k) * 3);
      L = end ? (p.f > 0 ? 0.27 : 0.86) : p.f > 0 ? 0.66 : 0.5;
      if (p.hard[k]) { L += (rnd(j, k, s) - 0.5) * 0.3; if ((q - p.D[k]) * p.h < 0.016) L += 0.34; else if (fr > 0.86) L -= 0.16; }
      else L -= fr < 0.5 ? 0.3 : 0.14;                                                             // soft beds lie back, in the shade of the next hard one
      if (below < 0.02 && !end) L = 1;
      return (sp.beds ? 23 + 5 * p.col[k] : p.hard[k] && p.col[k] !== 1 ? 0 : 8) + toneOf(L);
    } else if (p.t === "prism") {
      const x = (u - p.x - p.lean * v * 0.9) / p.w, tip = p.h - p.w * 1.35, e1 = v > tip ? -0.3 + (v - tip) * 1.4 : -0.3, e2 = v > tip ? 0.42 - (v - tip) * 1.6 : 0.42;
      L = x < e1 ? 0.7 : x < e2 ? 0.48 : 0.25;
      if (Math.abs(x - e1) < 0.07) L = 1;
      if (v > tip && x < e2 && x >= e1) L += 0.2;
      const gl = n1((v * 2.2 + x * 0.35) * 5, s);
      if (gl > 0.74 && x < e2) L += 0.22;
      if (v < 0.3) L -= (0.3 - v) * 0.5;
      return toneOf(L);
    } else if (p.t === "cap") {
      const x = (u - p.x) / p.w, b = p.h - p.ch;
      if (v >= b) {
        const e = (v - b) / p.ch, sx = x / Math.max(0.15, Math.sqrt(1 - e * e));
        L = 0.6 - sx * 0.36 + (e - 0.4) * 0.28;
        for (let k = 0; k < 7; k++) {                                                            // spots
          const a = rnd(s, k, 8) * 1.7 - 0.85, h = 0.12 + rnd(s, k, 9) * 0.7, r = 0.07 + rnd(s, k, 10) * 0.08;
          const X = (x - a * Math.sqrt(1 - h * h)) / r, Y = (e - h) * p.ch / (p.w * r * 0.8) * (sp.asp || 1);
          if (X * X + Y * Y < 1) return L > 0.45 ? 6 : L > 0.3 ? 7 : 8;
        }
        return 8 + toneOf(L);
      }
      if (v > b - p.ch * 0.16) return Math.floor((u + 4) * 46) % 2 ? 13 : 12;                    // gills under the rim
      const st = (u - p.x) / (p.stem || 1);
      L = (st < -0.35 ? 0.9 : st < 0.25 ? 0.62 : 0.3) - (b - v < p.ch * 0.5 ? 0.24 : 0) + (n2(u * 30, v * 2, s) - 0.5) * 0.16;
      return toneOf(L);
    } else if (p.t === "morel") {
      const b = p.h * 0.34, x = (u - p.x) / p.w;
      if (v > b) {
        const q = Math.abs(n2(x * 4.2 + v * 1.5, v * 8, s) - 0.5);
        L = 0.66 - x * 0.45; if (q < 0.07) L += 0.3; else if (q > 0.22) L -= 0.3;
        return 8 + toneOf(L);
      }
      return toneOf(0.6 - x * 0.7);
    }
    // craters
    for (let k = 0; k < sp.craters.length; k++) {
      const c = sp.craters[k], X = (u - c[0]) / c[2], Y = (v - c[1]) / (c[2] * 0.85) * (sp.asp || 1), d = X * X + Y * Y;
      if (d < 1) { if (d > 0.58) L += X + Y < 0 ? 0.2 : -0.05; else L = X - Y * 0.6 > 0.16 ? 0.62 : 0.2; break; }
    }
    if (sp.bands && !alt) alt = bandAlt(sp, u, v);
    const t = toneOf(L);
    if (sp.cap === "lava" && p.t === "vol") {                                                    // streams of lava
      for (let k = 0; k < 3; k++) {
        const a = (rnd(s, k, 12) - 0.5) * 1.3, len = 0.4 + rnd(s, k, 13) * 0.55, wob = (n1(dy * 9, s + k) - 0.5) * 0.24;
        const d = Math.abs(A - a - wob) * (0.1 + dy);
        if (dy < len && d < 0.03 * (1.25 - dy / len)) return d < 0.012 ? 17 : 18;
      }
    }
    const el = v * sp.h;                                                                          // absolute height
    if (sp.cap === "snow" || sp.cap === "frost") {
      const line = sp.cap === "snow" ? Math.max(0.5, sp.h * 0.62) : sp.h * 0.83;
      if (el > line + cap && !p.skirt) return t <= 2 ? 6 : t === 3 ? 7 : 8;
      if (el > line - 0.14 + cap * 1.6 && t === 1) return 6;
    } else if (sp.cap === "moss") {
      const lim = p.t === "mesa" ? 0.07 + cap * 0.6 : 0.09 + cap * 0.7;
      if (below < Math.max(0.03, lim)) return below < 0.025 && L > 0.4 ? 6 : L > 0.42 ? 7 : 8;
    }
    if (sp.mixed && !bare && el > 0.16 && v < 0.96) {                                             // wooded worlds: crags break through the trees, with a lit edge on top
      const K = (x, y) => n2(x * 5.2 + 60, y * 6.5 + x * 1.6, (s & 255) + 31) * 0.72 + n2(x * 15, y * 13, (s & 255) + 32) * 0.28, k0 = K(u, v * sp.h);
      if (k0 > 0.66) { bare = true; L = (L > 0.48 ? 0.6 : 0.3) + (n2(u * 34, v * 5, s + 33) - 0.5) * 0.4; if (K(u, v * sp.h + 0.03) < 0.66) L += 0.3; return toneOf(L); }
    }
    if (sp.W.veg && !bare) {
      const line = sp.W.vegV + (n1(u * 8 + 3, sp.m.seed & 1023) - 0.5) * 0.16 - (p.t === "cone" ? Math.abs(cap) * 0.3 : 0);
      if (el < line) {
        const cw = sp.cw, ch = Math.max(2, cw * 0.8), X = sp.cx + 4000.5, Y = sp.cy + 0.5, rx = Math.floor(X / cw), ry = Math.floor(Y / ch);
        let o = 0.5, q = L * 0.6 - 0.02;           // deep between the trees
        if (cw < 4) { o = rnd(rx, ry, 5); q = L * 0.72 + 0.12 + (o - 0.5) * 0.3; }
        else find: for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {                    // round tree tops, the front one wins, lit from the upper left
          const a = rnd(rx + i, ry + j, 5), dx = (X - (rx + i + 0.25 + a * 0.5) * cw) / cw, dyy = (Y - (ry + j + 0.2 + rnd(rx + i, ry + j, 6) * 0.6) * ch) / cw, r = 0.5 + a * 0.2;
          if (dx * dx + dyy * dyy < r * r) { o = rnd(ry + j, rx + i, 7); q = L * 0.7 + 0.14 + (o - 0.5) * 0.2 + (dyy - dx * 0.7) * 0.42; break find; }
        }
        if (sp.mixed && o > 0.8 && cw > 2) return q > 0.5 ? 19 : 20;
        return q > 0.62 ? 14 : q > 0.36 ? 15 : 16;
      }
    }
    return rock(sp, u, v, alt, t);
  }
  function bandAlt(sp, u, v) {
    if (sp.m.shape === "wedge") v -= (u - sp.parts[1].x) * 0.42 * (sp.m.flip ? -1 : 1);   // its layers tilt with the slab
    const q = v * sp.h * (sp.bands + 3) + (n1(u * 3.2 + 7, sp.m.seed & 4095) - 0.5) * 0.55 + u * 0.12 * (sp.m.flip ? 1 : -1);
    const k = Math.floor(q), fr = q - k, r = hash(k, sp.m.seed, 71) & 3;
    return r === 0 ? fr < 0.75 : r === 1 ? fr < 0.32 : r === 2 ? fr > 0.55 : false;
  }

  // ---------- rasterise one mountain at one size. { w, h, ox, oy, d } : d[y * w + x] = colour index, (ox, oy) = middle of the base
  function raster(sp, size) {                    // size = pixels of a full-height mountain
    const Hm = sp.h * size, hw = Math.max(3, sp.hw * size), under = sp.under * Hm, pad = Math.ceil(size * 0.07) + 3;
    const w = Math.ceil(hw) * 2 + 3, up = Math.ceil(Hm) + pad, h = up + Math.ceil(under || size * 0.065) + 2, ox = (w - 1) >> 1, oy = up;
    const d = new Uint8Array(w * h), n = sp.parts.length, tops = new Float32Array(n), prof = new Int16Array(w);
    sp.big = size > 70; sp.cw = Math.max(2, Math.round(size / 26)); sp.mixed = sp.W.vegV > 0.5; sp.cx = 0; sp.cy = 0; sp.asp = Hm / hw;
    for (let x = 0; x < w; x++) {
      const u = (x - ox) / hw;
      let hi = 0;
      for (let k = 0; k < n; k++) hi = Math.max(hi, tops[k] = partTop(sp.parts[k], u));
      const from = Math.max(0, oy - Math.ceil(hi * Hm) - 1);
      let first = -1, low = -1;
      for (let y = from; y < oy; y++) {
        const v = (oy - y - 0.5) / Hm;
        for (let k = 0; k < n; k++) {
          const p = sp.parts[k];
          if (!inside(p, u, v, tops[k])) continue;
          sp.cx = x - ox; sp.cy = oy - y;
          d[y * w + x] = shade(sp, p, u, v, tops[k]);
          if (first < 0) first = y;
          low = k;
          break;
        }
      }
      if (under > 0) {                           // floating rock: a rough keel below
        const q = Math.max(0, 1 - Math.abs(u) / 0.97), dp = under * Math.pow(q, 0.8) * (0.55 + 0.75 * n1(u * 7 + 5, sp.m.seed & 8191)) * (n1(u * 17, 9) * 0.3 + 0.8);
        const rim = low < 0 ? 0 : Math.round((Math.sqrt(Math.max(0, 1 - u * u)) * 0.035 + n1(u * 11 + 3, sp.m.seed & 8191) * 0.06 + (n1(u * 31, 5) - 0.5) * 0.02) * size);
        for (let y = oy; y < oy + dp && y < h; y++) {
          if (y < oy + rim) { sp.cx = x - ox; sp.cy = oy - y; d[y * w + x] = y === oy + rim - 1 && size > 60 ? 4 : shade(sp, sp.parts[low], u, 0.5 / Hm, tops[low]); continue; }
          if (!d[(oy - 1) * w + x] && y < oy + 2) { if (q <= 0) break; }
          const v = (y - oy) / Math.max(1, under), L = 0.5 - u * 0.34 - v * 0.42 + (n2(u * 8 + 3, v * 3, 7) - 0.5) * 0.6 - (y < oy + rim + size * 0.025 ? 0.22 : 0);   // in the shade of the rim
          d[y * w + x] = toneOf(clamp(L, 0.05, 0.6));
        }
      }
      else if (d[(oy - 1) * w + x]) {            // the foot bows towards the viewer and is never a straight cut
        const b = Math.round((Math.sqrt(Math.max(0, 1 - u * u)) * 0.045 + (n1(u * 9 + 3, sp.m.seed & 8191) - 0.5) * 0.026) * size);
        for (let y = oy; y < Math.min(h, oy + b); y++) { sp.cx = x - ox; sp.cy = oy - y; d[y * w + x] = shade(sp, sp.parts[low], u, sp.beds ? (oy - y - 0.5) / Hm : 0.5 / Hm, tops[low]); }
      }
      prof[x] = first < 0 ? 0 : oy - first;
    }
    if (sp.W.prop && sp.W.prop !== "none") addProps(sp, { w, h, ox, oy, d, prof, hw, Hm }, size);
    let px = ox, py = 0;                         // the summit
    for (let x = 0; x < w; x++) if (prof[x] > py || (prof[x] === py && Math.abs(x - ox) < Math.abs(px - ox))) { py = prof[x]; px = x; }
    let a = px; while (a + 1 < w && prof[a + 1] >= py - 1) a++;
    let b = px; while (b > 0 && prof[b - 1] >= py - 1) b--;
    px = (a + b) >> 1;
    return { w, h, ox, oy, d, prof, size, px: px - ox, py: prof[px] };
  }
  function addProps(sp, g, size) {
    const k = size / 150, kind = sp.W.prop, R = stream(sp.m.seed ^ 0x77);
    const put = (x, y, w, h, c) => {
      for (let j = Math.max(0, y); j < Math.min(g.oy, y + h); j++) for (let i = Math.max(0, x); i < Math.min(g.w, x + w); i++) g.d[j * g.w + i] = c;
    };
    const n = { pine: 22, tree: sp.W.vegV > 0.5 ? 0 : 14, cactus: 6, tuft: 13, rock: 7, shard: 7, shroom: 8 }[kind] || 0, list = [];
    for (let i = 0; i < n; i++) {
      const u = (R() * 2 - 1) * 0.93, q = R(), z = 0.7 + R() * 0.6;
      const x = Math.round(g.ox + u * g.hw), top = g.prof[clamp(x, 0, g.w - 1)];
      const lim = kind === "pine" ? 0.3 * size : kind === "tree" && sp.W.vegV > 0.5 ? 0.7 * size : 0.14 * size;
      let v = Math.min(top, q * lim);
      if (kind === "cactus" || kind === "tuft" || kind === "shroom" || kind === "rock" && /mesa|strata|pillar|hoodoo|arch|slab/.test(sp.m.shape)) {
        v = /mushroom|shelf|morel/.test(sp.m.shape) ? 0 : q * (kind === "tuft" ? 0.08 : 0.03) * size;
        const e = Math.max(2, Math.round(size * 0.02)), flat = x > e && x < g.w - e - 1 && Math.abs(g.prof[x - e] - top) < 2 && Math.abs(g.prof[x + e] - top) < 2;
        if (kind !== "shroom" && kind !== "tuft" && sp.m.shape !== "arch" && i & 1 && flat && top > 0.1 * g.Hm && top < 0.9 * g.Hm) v = top;                // up on a step of the outline
      }
      list.push([x, Math.round(g.oy - v), z]);
    }
    list.sort((a, b) => a[1] - b[1]);
    list.forEach(([x, y, z]) => {
      if (kind === "pine") {
        const H = Math.max(2, Math.round(10 * k * z)), W2 = H * 0.3;
        for (let j = 0; j < H; j++) { const hw = Math.round(((j % 3) * 0.28 + j / H) * W2 * 0.85); put(x - hw, y - H + j, hw + 1, 1, 19); put(x, y - H + j, hw + 1, 1, 20); }
      } else if (kind === "tree") {
        const r = Math.max(1, Math.round(3.4 * k * z));
        put(x, y - r, 1, r, 21);
        for (let j = -r; j <= r; j++) { const hw = Math.floor(Math.sqrt(r * r - j * j) + 0.3); put(x - hw, y - 2 * r + j, hw * 2 + 1, 1, 20); if (j < r * 0.3) put(x - hw, y - 2 * r + j, Math.max(1, hw + (j < 0 ? 1 : 0)), 1, 19); }
      } else if (kind === "cactus") {
        const H = Math.round(9 * k * z);
        if (H < 4) return;
        const t = Math.max(1, Math.round(1.8 * k));
        put(x, y - H, t, H, 19); put(x + t - (t > 1 ? 1 : 0), y - H, 1, H, 20);
        put(x - 2 * t, y - Math.round(H * 0.6), t * 2, 1, 19); put(x - 2 * t, y - Math.round(H * 0.85), 1, Math.round(H * 0.3), 19);
        put(x + t, y - Math.round(H * 0.45), t * 2, 1, 20); put(x + 3 * t - 1, y - Math.round(H * 0.7), 1, Math.round(H * 0.3), 20);
      } else if (kind === "tuft") {               // low round bushes at the foot
        const r = Math.round(2.6 * k * z);
        if (r < 1) return;
        put(x - r, y - r, r * 2 + 1, r, 20); put(x - r + 1, y - r - 1, r * 2 - 1, 1, 19); put(x - r, y - r, r, Math.max(1, r >> 1), 19); put(x - r + 1, y - 1, r * 2, 1, 21);
      } else if (kind === "rock") {
        const r = Math.round(3 * k * z);
        if (r < 1) return;
        put(x - r, y - r, r * 2, r, 20); put(x - r + 1, y - r - 1, Math.max(1, r * 2 - 2), 1, 19); put(x - r, y - r, r, Math.max(1, r >> 1), 19);
      } else if (kind === "shard") {
        const H = Math.round(11 * k * z), w2 = Math.max(1, Math.round(1.6 * k));
        if (H < 3) return;
        for (let j = 0; j < H; j++) { const hw = Math.min(w2, j); put(x - hw, y - H + j, hw + 1, 1, 19); put(x + 1, y - H + j, hw, 1, 20); }
      } else if (kind === "shroom") {
        const H = Math.round(8 * k * z), r = Math.round(3.4 * k * z);
        if (H < 3) return;
        put(x, y - H + 1, Math.max(1, Math.round(1.4 * k)), H - 1, 20);
        for (let j = 0; j < r; j++) { const hw = Math.round(Math.sqrt(r * r - (r - j) * (r - j)) + 0.4); put(x - hw, y - H - r + 1 + j, hw * 2 + 1, 1, 19); }
        put(x - r + 1, y - H, r * 2 - 1, 1, 21);
      }
    });
    if (kind !== "rock") for (let x = 0; x < g.w; x++) for (let y = Math.max(0, g.oy - g.prof[x] - 14); y < g.oy; y++) if (g.d[y * g.w + x]) { g.prof[x] = Math.max(g.prof[x], g.oy - y); break; }
  }

  // ---------- ground textures, 128 x 128, repeating: 0-3 tones, 4-5 accents
  const texCache = {};
  function groundTex(id) {
    if (texCache[id]) return texCache[id];
    const W = WORLDS[id], N = 128, t = new Uint8Array(N * N), kind = W.ground, s = hash(id.length, id.charCodeAt(0), id.charCodeAt(1)) & 4095;
    const CELL = kind === "cells" || kind === "cracks" ? 8 : 4, pts = [];
    for (let j = 0; j < CELL; j++) for (let i = 0; i < CELL; i++) pts.push([(i + 0.15 + rnd(i, j, s) * 0.7) * N / CELL, (j + 0.15 + rnd(i, j, s + 1) * 0.7) * N / CELL, rnd(i, j, s + 2)]);
    const wrapd = (a, b) => { let d = a - b; if (d > N / 2) d -= N; else if (d < -N / 2) d += N; return d; };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const a = n2p(x / 16, y / 16, 8, s), b = n2p(x / 4, y / 4, 32, s + 9), n = a * 0.68 + b * 0.32;
      let c = n > 0.62 ? 0 : n > 0.46 ? 1 : n > 0.33 ? 2 : 3;
      if (kind === "grass") { const r = hash(x >> 1, y, s); if (r % 41 === 0) c = 5; else if (r % 37 === 0) c = 4; }
      else if (kind === "sand") {
        const w = mod(y + (n2p(x / 16, y / 32, 8, s + 3) * 34) + x * 0, 16) / 16;
        c = w < 0.16 ? 4 : w < 0.5 ? 0 : w < 0.82 ? 1 : 2; if (a < 0.32 && c < 2) c++;
      } else if (kind === "snow") { c = n > 0.56 ? 0 : n > 0.42 ? 1 : n > 0.3 ? 2 : 3; if (hash(x, y, s) % 97 === 0) c = 4; }
      else if (kind === "cloud") { const m = n2p(x / 8, y / 8, 16, s + 5) * 0.6 + a * 0.4, m2 = n2p(x / 8, (y + 3) / 8, 16, s + 5) * 0.6 + a * 0.4; c = m - m2 > 0.045 ? 0 : m > 0.52 ? 1 : m > 0.38 ? 2 : 3; }
      else if (kind === "cells" || kind === "cracks") {
        let d1 = 1e9, d2 = 1e9, id1 = 0;
        for (let k = 0; k < pts.length; k++) { const X = wrapd(x + (b - 0.5) * 5, pts[k][0]), Y = wrapd(y + (a - 0.5) * 7, pts[k][1]), q = Math.sqrt(X * X + Y * Y); if (q < d1) { d2 = d1; d1 = q; id1 = k; } else if (q < d2) d2 = q; }
        const e = (d2 - d1) / (N / CELL);
        if (kind === "cells") c = pts[id1][2] > 0.66 ? 0 : pts[id1][2] > 0.3 ? 1 : 2;
        if (e < W.crackW) c = 4; else if (e < W.crackW * 2.4) c = kind === "cells" ? 3 : 5;
        if (kind === "cracks" && !W.flat && a > 0.55 && e < W.crackW * 2.4) c = 3;                // not every crack is open
      } else if (kind === "craters") {
        for (let k = 0; k < pts.length; k++) {
          const r = 3 + pts[k][2] * pts[k][2] * 11, X = wrapd(x, pts[k][0]), Y = wrapd(y, pts[k][1]), q = Math.sqrt(X * X + Y * Y) / r;
          if (q < 1) { c = q > 0.72 ? 4 : X > r * 0.12 ? 1 : 5; break; }
        }
      } else if (kind === "lake") { const m = a * 0.8 + b * 0.2; if (m < W.lakeV) c = m > W.lakeV - 0.035 ? 5 : (id === "titan" && (hash(x >> 2, y, s) % 23 === 0)) ? 5 : 4; }
      else if (kind === "earth") { const m = n2p(x / 16, y / 16, 8, s + 4) * 0.75 + b * 0.25, q = n2p(x / 10.667, y / 8, 12, s + 8) * 0.7 + b * 0.3; c = n > 0.5 ? 1 : 2; if (m > 0.56) c = 4; if (q > 0.6) c = 5; }
      t[y * N + x] = c;
    }
    return texCache[id] = t;
  }

  // ---------- far ridges: one repeating line of heights 0..1 per kind
  const RN = 1024, ridgeCache = {};
  function ridge(kind, s) {
    const key = kind + s;
    if (ridgeCache[key]) return ridgeCache[key];
    const a = new Float32Array(RN);
    const n1p = (x, p, q) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(rnd(mod(i, p), q, 3), rnd(mod(i + 1, p), q, 3), u); };
    const bumps = (n, fn) => { for (let k = 0; k < n; k++) { const c = (k + rnd(k, s, 1) * 0.8) * RN / n, w = RN / n * (0.5 + rnd(k, s, 2) * 0.6), h = 0.45 + rnd(k, s, 3) * 0.55; for (let x = 0; x < RN; x++) { let d = Math.abs(x - c); d = Math.min(d, RN - d) / w; const v = fn(d, h, k); if (v > a[x]) a[x] = v; } } };
    if (kind === "shards") bumps(40, (d, h) => (d < 0.34 ? h * (1 - Math.pow(d / 0.34, 1.6) * 0.5) : 0));
    else if (kind === "peaks") bumps(22, (d, h) => (d < 1 ? h * Math.pow(1 - d, 1.1) : 0));
    else if (kind === "spires") bumps(26, (d, h) => (d < 0.6 ? h * Math.pow(1 - d / 0.6, 0.35) : 0));
    else if (kind === "caps") bumps(20, (d, h) => (d < 0.12 ? h : d < 0.62 ? h * (0.72 + 0.28 * Math.sqrt(1 - d * d / 0.39)) : 0));
    else if (kind === "buttes") bumps(13, (d, h) => (d < 0.4 ? h : d < 0.5 ? h * 0.5 : d < 0.85 ? h * 0.5 * (0.85 - d) / 0.35 : 0));
    else if (kind === "shield") bumps(4, (d, h) => (d < 1 ? (d < 0.1 ? 0.9 * h : h * (1 - d)) : 0));
    else if (kind === "puffs") bumps(40, (d, h) => (d < 1 ? h * Math.sqrt(1 - d * d) : 0));
    else for (let x = 0; x < RN; x++) a[x] = 0.25 + 0.75 * n1p(x / 64, 16, s);
    for (let x = 0; x < RN; x++) a[x] = clamp(a[x] * 0.86 + 0.1 + (n1p(x / 8, 128, s + 4) - 0.5) * (kind === "peaks" ? 0.14 : 0.06), 0.04, 1);
    return ridgeCache[key] = a;
  }

  // ---------- bitmap letters (columns, lowest bit on top)
  const FONT = {};
  ("0 3E 41 41 3E|1 42 7F 40|2 42 61 51 49 46|3 21 41 45 4B 31|4 18 14 12 7F 10|5 27 45 45 45 39|6 3C 4A 49 49 30|7 01 71 09 05 03|8 36 49 49 49 36|9 06 49 49 29 1E|" +
   "A 7E 11 11 11 7E|B 7F 49 49 49 36|C 3E 41 41 41 22|D 7F 41 41 22 1C|E 7F 49 49 49|F 7F 09 09 09|G 3E 41 49 49 7A|H 7F 08 08 08 7F|I 41 7F 41|J 20 40 41 3F|K 7F 08 14 22 41|L 7F 40 40 40|M 7F 02 0C 02 7F|" +
   "N 7F 04 08 10 7F|O 3E 41 41 41 3E|P 7F 09 09 09 06|Q 3E 41 51 21 5E|R 7F 09 19 29 46|S 46 49 49 49 31|T 01 01 7F 01 01|U 3F 40 40 40 3F|V 1F 20 40 20 1F|W 3F 40 38 40 3F|X 63 14 08 14 63|Y 07 08 70 08 07|Z 61 51 49 45 43|" +
   ", 80 60|. 60 60|- 08 08 08|! 5F|? 02 01 51 09 06|' 03|: 36|/ 60 18 06 01|+ 08 08 3E 08 08|% 23 13 08 64 62|( 1C 22 41|) 41 22 1C|& 36 49 55 22 50|# 14 7F 14 7F 14|_ 40 40 40 40|= 14 14 14 14|* 14 08 3E 08 14|\" 03 00 03").split("|")
    .forEach(g => { const a = g.split(" "); FONT[a[0]] = a.slice(1).map(x => parseInt(x, 16)); });
  function glyphs(t) {                           // null when the text has signs the font lacks
    t = String(t == null ? "" : t);
    try { t = t.normalize("NFD").replace(/[̀-ͯ]/g, ""); } catch (e) { /* old engine */ }
    t = t.replace(/[‘’]/g, "'").replace(/[–—−]/g, "-").toUpperCase();
    for (const c of t) if (c !== " " && !Object.prototype.hasOwnProperty.call(FONT, c)) return null;
    return t;
  }
  function textW(t, k) { let w = 0; for (const c of t) w += (c === " " ? 3 : FONT[c].length) + 1; return Math.max(0, w - 1) * k; }

  // ------------------------------------------------------------------ the scene
  const DZ = 0.66, ZP = 1 - DZ / 2, FAR = 9;      // depth between two mountains; depth of the plane: half way to the next one
  const SIZES = [1 / ZP];                       // the sizes a mountain has at rest (plus the one right below the plane)
  for (let w = 1; w <= FAR; w++) SIZES.push(1 / (1 + (w - 1) * DZ));
  const CARD = 1500, PASS = 2200, HITX = 300, CHANGE = 1200, FALL = 1300;

  function create(canvas, opts) {
    opts = opts || {};
    const manual = !!opts.manual;
    const W = Math.max(64, Math.round(opts.w || 448)), H = Math.max(64, Math.round(opts.h || 252));
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");
    const reduced = () => { try { return !!(opts.reduced && opts.reduced()); } catch (e) { return false; } };
    let img = null;
    try { img = ctx && ctx.createImageData ? ctx.createImageData(W, H) : null; } catch (e) { img = null; }
    const good = !!(img && img.data && img.data.buffer && img.data.length === W * H * 4);
    const F = good ? new Uint32Array(img.data.buffer, img.data.byteOffset || 0, W * H) : new Uint32Array(W * H);
    const rulerW = opts.ruler ? 34 : 0;
    // camera: x = VX - K / z, y = HY + (camera height - height) / z; the next mountain rests at z = 1, the plane flies at z = ZP
    const PX = Math.round(W * 0.24), HY = Math.round(H * 0.643), VX = Math.round(W * 1.06) - rulerW, K = (VX - PX) * ZP, M = H * 0.595, E0 = H * 0.2;
    const RISE = 0.07, CRUISE = Math.round(H * 0.5), GROUNDY = Math.round(HY + E0 / ZP) - 9;
    const LK = opts.labelScale || (H < 240 || opts.ruler ? 1 : 2);      // pixel size of the label over the summit and of the small line on the title card
    const YMIN = opts.tag ? (H < 240 ? 34 : 50) : (H < 240 ? 30 : 52), HIGH = YMIN - 5, LABEL_MIN = opts.top != null ? opts.top : opts.ruler || opts.goal !== undefined || H < 240 ? 3 : 37;

    let C = readTokens(opts.palette), tokensAt = 0;
    let seed = seedOf(opts.seed), world = worldId(opts.world), index = 0;
    let cam = 0;                                 // the next mountain has number cam + 0 at depth w = 1
    let E = E0, py = CRUISE, pitch = 0, grounded = false, runwayCam = null;
    let last = null, clock = 0, move = null, card = null, shake = 0, raf = 0, dead = false;
    let heightFn = null, spare = null, label = "", goal = null, marks = {}, rivals = [], smoke = [], rng = stream(seed ^ 991), texts = [];
    let specs = new Map(), skyBuf = null, skyFor = "", trail = 0;
    const warned = {};

    const call = (fn, ...a) => {
      if (typeof fn !== "function") return;
      if (manual) { fn(...a); return; }
      try { fn(...a); } catch (e) { try { console.error("scenery callback", e); } catch (_) { /* no console */ } }
    };
    const emit = (name, data) => call(opts.onEvent, name, data);

    // ---- mountains
    const hOf = (i, id = world) => {
      if (heightFn) { let h = NaN; try { h = Number(heightFn(i)); } catch (e) { if (manual) throw e; } if (isFinite(h) && h > 0) return clamp(h, 0.35, 1.08); }
      return mountain(id, i, seed).h;
    };
    function specOf(i) {
      const h = Math.round(hOf(i) * 100) / 100, key = world + "|" + i + "|" + h;
      let sp = specs.get(key);
      if (!sp) {
        sp = buildSpec(mountain(world, i, seed), h);
        specs.set(key, sp);
        if (specs.size > 40) specs.delete(specs.keys().next().value);
      }
      return sp;
    }
    function mip(sp, s, rough) {
      let best = 0, bd = 1e9;
      for (let k = 0; k < SIZES.length; k++) {
        if (rough && k !== 1 && k !== 4) continue;
        const q = Math.abs(Math.log(s / SIZES[k]));
        if (q < bd) { bd = q; best = k; }
      }
      return sp.mips[best] || (sp.mips[best] = raster(sp, M * SIZES[best]));
    }
    // where mountain number i stands when the camera is at c
    const liftOf = w => (w.float ? M * RISE - 6 : 0);                          // floating worlds: how far a foot hangs above the ground, at size 1
    const bobOf = (w, i, q) => (w.float && !reduced() ? Math.sin(clock / 1300 + i * 2.1) * 2.2 * q.s * smooth((q.w - 0.85) / 0.15) : 0);   // still while the plane is over it
    const Q = { w: 0, s: 0, x: 0 };
    function place(i, c) {
      const w = i - c + 1;
      let z = 1 + (w - 1) * DZ;
      let x;
      if (w < 0.5) { const q = (0.5 - w) * 2; z = ZP - DZ / 2 * q; x = VX - K / z - W * 0.16 * q * q; z += 0.17 * q * q; if (q > 1) x = -9999; }
      else x = VX - K / z;
      Q.w = w; Q.s = 1 / z; Q.x = x;
      return Q;
    }

    // ---- frame buffer tools
    function rect(x, y, w, h, c) {
      x = Math.round(x); y = Math.round(y);
      const x1 = Math.min(W, x + w), y1 = Math.min(H, y + h); if (x < 0) x = 0; if (y < 0) y = 0;
      for (let j = y; j < y1; j++) { const o = j * W; for (let i = x; i < x1; i++) F[o + i] = c; }
    }
    function rectA(x, y, w, h, c, a) {
      x = Math.round(x); y = Math.round(y);
      const x1 = Math.min(W, x + w), y1 = Math.min(H, y + h); if (x < 0) x = 0; if (y < 0) y = 0;
      for (let j = y; j < y1; j++) { const o = j * W; for (let i = x; i < x1; i++) F[o + i] = over(F[o + i], c, a); }
    }
    function text(t, x, y, c, k, align, a, line) {   // y = top; line: an outline at scale 2 too; returns the width
      k = k || 1;
      const g = glyphs(t), dark = P(C.bg);
      if (!g) {                                  // letters outside the pixel font: let the browser draw them
        const size = 10 * k, w = String(t).length * 5 * k;
        texts.push([String(t), Math.round(x), Math.round(y), c, size, align || "left", a == null ? 1 : a]);
        return w;
      }
      const m = textMask(g, k, line || k === 1), w = textW(g, k), al = a == null ? 1 : a;
      x = Math.round(align === "center" ? x - w / 2 : align === "right" ? x - w : x) - 1; y = Math.round(y) - 1;
      for (let j = Math.max(0, -y); j < m.h && y + j < H; j++) for (let i = Math.max(0, -x); i < m.w && x + i < W; i++) {
        const q = m.d[j * m.w + i], o = (y + j) * W + x + i;
        if (q) F[o] = al < 1 ? over(F[o], q === 2 ? c : dark, al) : q === 2 ? c : dark;
      }
      return w;
    }
    let maskN = 0, masks = {};
    function textMask(g, k, line) {              // 2 = letter, 1 = shadow and outline; the letters start at (1, 1)
      const key = (line ? "o" : "") + k + g;
      if (masks[key]) return masks[key];
      if (++maskN > 120) { maskN = 1; masks = {}; }
      const w = textW(g, k) + 2 + k, h = 8 * k + 2 + k, d = new Uint8Array(w * h), box = (x, y, v) => { for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) if (d[(y + j) * w + x + i] < v) d[(y + j) * w + x + i] = v; };
      let cx = 1;
      for (const ch of g) {
        const f = ch === " " ? null : FONT[ch];
        if (f) for (let i = 0; i < f.length; i++) for (let j = 0; j < 8; j++) {
          if (!(f[i] >> j & 1)) continue;
          const x = cx + i * k, y = 1 + j * k;
          box(x, y, 2); box(x + k, y + k, 1);
          if (line) { box(x - 1, y, 1); box(x + 1, y, 1); box(x, y - 1, 1); box(x, y + 1, 1); }
        }
        cx += ((f ? f.length : 3) + 1) * k;
      }
      return masks[key] = { w, h, d };
    }

    // ---- sky: painted once per world
    const col = c => rgb(typeof c === "string" && c[0] === "@" ? C[c.slice(1)] : c);
    function paintSky(id) {
      const w = WORLDS[id], B = new Uint32Array(W * H), bands = w.sky.map(col), n = bands.length, end = HY + 8;
      for (let y = 0; y < H; y++) {
        const q = Math.min(n - 1, Math.pow(Math.min(1, y / end), 0.86) * n), k = Math.floor(q), fr = q - k;
        const a = pack(bands[k]), b = pack(bands[Math.min(n - 1, k + 1)]), mid = fr > 1 - 2.2 * n / end;
        for (let x = 0; x < W; x++) B[y * W + x] = mid && ((x >> 1) + y & 1) ? b : a;           // one dithered seam between bands
      }
      const set = (x, y, c, a) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) B[y * W + x] = a == null || a >= 1 ? c : over(B[y * W + x], c, a); };
      const S = hash(seed, id.length, id.charCodeAt(0));
      if (w.milky) for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) { const d = Math.abs(y - (H * 0.5 - x * 0.22)) / (H * 0.16), v = n2(x / 22, y / 12, 5) - d * 0.55; if (v > 0.5) set(x, y, P("#3b3a6e"), 0.28); else if (v > 0.34) set(x, y, P("#27305c"), 0.3); }
      for (let k = 0; k < (w.stars || 0) * W / 448; k++) {
        const x = rnd(S, k, 1) * W, y = Math.pow(rnd(S, k, 2), w.kind === "earth" ? 2 : 1.1) * HY * (w.kind === "earth" ? 0.6 : 0.98), b = rnd(S, k, 3);
        const c = P(b > 0.9 ? "#ffe9c0" : b > 0.75 ? "#bfe6ff" : "#ffffff");
        set(x, y, c, 0.3 + b * 0.6);
        if (b > 0.93) { set(x - 1, y, c, 0.35); set(x + 1, y, c, 0.35); set(x, y - 1, c, 0.35); set(x, y + 1, c, 0.35); }
      }
      if (w.aurora) for (let k = 0; k < 2; k++) {
        const c = P(w.aurora[k]);
        for (let x = Math.floor(W * 0.28); x < W; x++) {
          const q = x >> 1, fade = Math.round(smooth((x / W - 0.28) * 5) * 4) / 4, base = H * (0.27 + k * 0.05) + Math.sin(q / 21 + k * 2) * 9 + Math.sin(q / 8) * 2, len = 14 + n1(q / 2.5, 5 + k) * 26;
          for (let y = 0; y < len; y++) set(x, base - y, c, Math.ceil((1 - y / len) * 4) / 4 * 0.42 * fade);
        }
      }
      const aside = LK > 1 ? 0.05 : 0;             // suns make room for the big label over the next summit
      [w.sun, w.sun2].forEach(u => {
        if (!u) return;
        const cx = Math.round((W - rulerW) * (u.y < 0.4 ? u.x + aside : u.x)), cy = Math.round(H * u.y), r = u.r, c = u.c.map(col), glow = r + Math.max(3, r * 0.45);
        for (let y = -Math.ceil(glow); y <= glow; y++) for (let x = -Math.ceil(glow); x <= glow; x++) {
          const d = x * x + y * y;
          if (d <= r * r + r * 0.4) { if (u.cut && y > 0 && (y % 6 === 4 || (y > r * 0.6 && y % 3 === 1))) continue; set(cx + x, cy + y, pack(y > r * 0.35 ? c[1] : c[0])); }
          else if (d <= glow * glow) set(cx + x, cy + y, pack(c[0]), 0.28);
        }
      });
      if (w.moons) { const mx = Math.round((W - rulerW) * (0.7 + aside)), my = Math.round(H * 0.17); for (let y = -3; y <= 3; y++) for (let x = -4; x <= 4; x++) if (x * x * 0.7 + y * y <= 9) set(mx + x, my + y + 2, P(x - y > 1 ? "#a98066" : "#dcb894")); }
      if (w.body) paintBody(set, w.body, w);
      return B;
    }
    function paintBody(set, b, w) {
      const cx = Math.round((W - rulerW) * b.x), cy = Math.round(H * b.y), r = b.r, hz = b.haze || 0, skyc = rgb(w.haze);
      const put = (x, y, c, a) => set(cx + x, cy + y, hz ? pack(mixc(rgb(c), skyc, hz)) : P(c), a);
      const ring = (front, r0, r1, flat, cs) => {
        for (let y = -Math.ceil(r1 * flat); y <= r1 * flat; y++) {
          if (front ? y < 0 : y >= 0) continue;
          for (let x = -Math.ceil(r1); x <= r1; x++) {
            const yy = y, d = Math.sqrt(x * x + (yy / flat) * (yy / flat));
            if (d < r0 || d > r1) continue;
            const q = (d - r0) / (r1 - r0);
            if (q > 0.62 && q < 0.72) continue;
            put(x, yy - Math.round(x * 0.16), cs[q < 0.3 ? 1 : q < 0.62 ? 0 : 2]);
          }
        }
      };
      const rings = b.kind === "saturn" ? ["#f3dcae", "#c9a878", "#a98a66"] : b.kind === "ringed" ? ["#ffd0f2", "#b48ae0", "#7cd8ec"] : null;
      if (rings) ring(false, r * 1.35, r * 2.25, 0.28, rings);
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
        if (x * x + y * y > r * r + r * 0.5) continue;
        const nx = x / r, ny = y / r, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), L = -nx * 0.62 - ny * 0.3 + nz * 0.72;
        let c;
        const lat = ny + nx * 0.12, lon = Math.asin(clamp(nx, -1, 1));
        if (b.kind === "earth") {
          const m = n2(lon * 2.6 + 4, lat * 3 + 3, 12), q = n2(lon * 3.2 + 8, lat * 7, 15);
          c = q > 0.64 || Math.abs(lat) > 0.86 ? "#f4faff" : m > 0.54 ? "#5fb26a" : "#2f86d8";
        } else if (b.kind === "jupiter") {
          const q = lat * 5.2 + (n2(lon * 5 + 2, lat * 9, 4) - 0.5) * 0.7, k = Math.floor(q + 20) % 4;
          c = ["#f0dcbc", "#c98f68", "#e6c49c", "#a86a50"][k];
          const X = (nx - 0.22) / 0.2, Y = (ny - 0.34) / 0.1; if (X * X + Y * Y < 1) c = X * X + Y * Y > 0.55 ? "#f0dcbc" : "#c4523e";
        } else if (b.kind === "saturn") c = ["#f0d49c", "#dcb67c", "#e8c88e", "#c99f6a"][Math.floor(lat * 4.6 + 20) % 4];
        else if (b.kind === "ringed") c = ["#8ceaf4", "#58b8e0", "#6cd0ea"][Math.floor(lat * 4 + 21) % 3];
        else if (b.kind === "charon") c = ny < -0.62 ? "#9a6a5c" : n2(nx * 3 + 4, ny * 3 + 4, 8) > 0.55 ? "#b4b4bc" : "#94949e";
        else c = n2(nx * 3 + 4, ny * 3 + 4, 3) > 0.56 ? "#e6f0c4" : "#cfe0a8";
        const a = rgb(c), t = L > 0.5 ? 0 : L > 0.22 ? 0.26 : L > -0.05 ? 0.55 : 0.82;
        const dk = rgb(w.sky[0][0] === "@" ? "#0b1526" : w.sky[Math.min(2, w.sky.length - 1)]);
        const f = mixc(a, dk, t);
        set(cx + x, cy + y, pack(hz ? mixc(f, skyc, hz) : f));
      }
      if (b.kind === "earth") for (let k = 0; k < 360; k += 2) { const a = k * Math.PI / 180, x = Math.cos(a) * (r + 1.2), y = Math.sin(a) * (r + 1.2); if (x * 0.62 + y * 0.3 < 1) set(cx + Math.round(x), cy + Math.round(y), P("#8fd4ff"), 0.45); }
      if (rings) ring(true, r * 1.35, r * 2.25, 0.28, rings);
    }

    // ---- world layers
    function drawFar(w) {
      w.far.forEach((f, k) => {
        const a = ridge(f[0], 11 + k * 7), c = P(f[2]), c2 = mixP(f[2], w.haze, 0.35), amp = f[1] * H * (1 - (E - E0) / H * 0.5), off = cam * (k ? 15 : 7) + k * 300 + hash(seed, 3, 3) % 512;
        for (let x = 0; x < W; x++) {
          const h = Math.round(a[(Math.floor(x + off) % RN + RN) % RN] * amp), y0 = HY - h + curveY(x, w);
          for (let y = Math.max(0, y0); y <= Math.min(H - 1, HY + curveY(x, w)); y++) F[y * W + x] = HY - y < h * 0.3 ? c2 : c;
        }
      });
    }
    let curveFor = "", curves = new Int16Array(W);
    function curveY(x, w) {
      if (!w.curve) return 0;
      if (curveFor !== w.name) { curveFor = w.name; const cx = W * 0.56; for (let i = 0; i < W; i++) { const d = (i - cx) / W; curves[i] = Math.round(d * d * w.curve * H * 1.6); } }
      return curves[x];
    }
    const groundPal = new Uint32Array(6 * 8);
    function drawGround(w, id) {
      const tex = groundTex(id), hz = rgb(w.haze), tones = w.g.concat(w.x).map(rgb), flat = w.ground === "earth" ? 0.4 : w.ground === "cloud" ? 0.75 : 1;
      for (let l = 0; l < 8; l++) {              // 0 = horizon
        const t = Math.pow(1 - l / 7, 1.4) * 0.72 * (w.kind === "planet" && w.stars > 50 ? 0.75 : 1) * (w.ground === "earth" ? 0.5 : 1), mid = tones[1];
        for (let k = 0; k < 6; k++) groundPal[l * 6 + k] = pack(mixc(mixc(tones[k], mid, l < 2 ? 0.8 : l < 4 ? 0.45 : l < 5 ? 0.2 : 0), hz, t));
      }
      const oy = w.ground === "earth" ? Math.round(H * 0.16) : 0, zoff = cam * DZ * 80;
      const limb = w.limb ? w.limb.map(P) : null;
      for (let y = HY; y < H; y++) {
        const o = y * W;
        if (!w.curve) {
          const dy = y - HY + 0.5, s = dy / E, z = 1 / s * flat, l = clamp(Math.floor(Math.sqrt(dy / (H - HY)) * 8.2), 0, 7), p = l * 6;
          const st = s < 0.34 ? 0.25 : s < 0.75 ? 0.5 : 1, tz = (Math.floor((z * 80 + zoff) * st) & 127) << 7, k = st / (s * 5);
          let tx = -VX * k + 4096;
          for (let x = 0; x < W; x++, tx += k) F[o + x] = groundPal[p + tex[tz | (tx & 127)]];
        }
      }
      if (w.curve) for (let x = 0; x < W; x++) {  // round worlds: the same per column, bent down at the sides
        const top = HY + oy + curveY(x, w);
        if (limb) for (let k = 1; k <= 5; k++) { const y = top - k; if (y >= 0 && y < H) F[y * W + x] = over(F[y * W + x], k < 2 ? limb[0] : limb[1], k < 2 ? 0.9 : k < 4 ? 0.45 : 0.2); }
        for (let y = top; y < H; y++) {
          const dy = y - top + 0.5, s = dy / (w.ground === "earth" ? E * 1.0 : E), l = clamp(Math.floor(Math.sqrt(dy / (H - HY)) * 8.2), 0, 7);
          const st = s < 0.34 ? 0.25 : s < 0.75 ? 0.5 : 1, tz = (Math.floor(((1 / s) * 80 * flat + zoff * flat) * st) & 127) << 7;
          if (w.ground === "earth") F[y * W + x] = groundPal[Math.min(7, 2 + (dy >> 3)) * 6 + tex[(Math.floor(Math.pow(dy, 0.8) * 1.5) & 127) << 7 | ((x - W / 2) * (0.42 - dy * 0.0012) + cam * 9 + 4096 & 127)]];
          else F[y * W + x] = groundPal[l * 6 + tex[tz | ((x - VX) * st / (s * 5) * flat + 4096 & 127)]];
        }
      }
    }
    function drawCloudSea(w) {                   // rows of cloud tops from the horizon to the viewer, sliding along the flight line
      const a = ridge("puffs", 3), hz = rgb(w.haze), step = 0.2, n = 15, off = mod(cam * DZ / step, 1), id0 = Math.floor(cam * DZ / step), t = reduced() ? 0 : clock * 0.0016;
      for (let k = n; k >= 0; k--) {
        const z = 0.46 + Math.pow(k + 1 - off, 1.28) * step, s = 1 / z, far = clamp(1 - s / 1.5, 0, 1), m = far * far * 0.72, amp = 13 * s, row = id0 + k + 1;
        const y = HY + E * s * 0.97, c0 = pack(mixc(rgb(w.g[0]), hz, m)), c1 = pack(mixc(rgb(w.g[1]), hz, m)), c2 = pack(mixc(rgb(w.g[2]), hz, m)), c3 = pack(mixc(rgb(w.g[3]), hz, m));
        const ro = hash(row, 4, seed) & 1023, iq = 0.62 / (s + 0.12), lit = Math.max(1, Math.round(2.2 * s)), b = Math.max(1, Math.round(5 * s)), d = Math.max(2, Math.round(11 * s));
        for (let x = 0; x < W; x++) {
          const q = (x - VX) * iq + ro + t * s, i = Math.floor(q), h = a[i & 1023], up = h - a[(i + 26) & 1023];
          const top = Math.max(0, Math.round(y - h * amp) + curveY(x, w) + soy);
          for (let j = top; j < H; j++) { const e = j - top; F[j * W + x] = e < (up > -0.02 ? lit * 2 : lit) ? c0 : e < b + (up > 0 ? b : 0) ? c1 : e < d ? c2 : c3; }
        }
      }
    }
    function cloudAt(x, y, w, c, sh, a) {        // the cloud of modes/krillion.js, in any size
      const u = Math.max(1, w / 26), r = (X, Y, A, B, q) => (a < 1 ? rectA(x + X, y + Y, Math.round(A), Math.round(B), q, a) : rect(x + X, y + Y, Math.round(A), Math.round(B), q));
      r(0, 6 * u, w, 5 * u, c); r(w * 0.14, 3 * u, w * 0.4, 3 * u, c); r(w * 0.4, 0, w * 0.34, 6 * u, c); r(w * 0.08, 5 * u, w * 0.86, u, c);
      r(w * 0.04, 10 * u, w * 0.92, Math.max(1, u), sh); r(w * 0.74, 8 * u, w * 0.2, 2 * u, sh); r(w * 0.16, 8 * u, w * 0.2, 1 * u, sh);
    }
    function drawCeiling(w) {                    // Venus: a lid of rolling clouds that never opens, the nearest rows on top
      const a = ridge("puffs", 3), t = reduced() ? 0 : clock * 0.004, n = w.ceiling.length;
      w.ceiling.forEach((q, k) => {
        const c = P(q), lit = mixP(q, w.sky[6], 0.42 - k * 0.07), f = 1 + k * 0.7, base = H * (0.2 - k * 0.058), amp = H * (0.05 + k * 0.008), iq = Math.min(1.9, 3.1 / f), off = cam * 34 * f + t * f + k * 317;
        for (let x = 0; x < W; x++) {
          const i = Math.floor((x + off) * iq), h = a[i & 1023], y1 = Math.round(base + h * amp), e = a[i + 12 & 1023] > h ? 3 : 1;
          for (let y = k === n - 1 ? 0 : Math.max(0, Math.round(base - H * 0.075)); y < y1; y++) F[y * W + x] = y >= y1 - e ? lit : c;
        }
      });
    }
    function drawClouds(w, front) {
      if (!w.clouds) return;
      const c = pack(col(w.clouds[0])), sh = pack(col(w.clouds[1])), t = reduced() ? 0 : clock, n = Math.round((w.cloudN || 0) * W / 448);
      for (let k = 0; k < n; k++) {
        const f = 0.35 + rnd(k, seed, 81) * 0.6, span = W + 120, cw = (14 + f * 30) * (w.cloudS || 1);
        const x = mod(rnd(k, seed, 82) * span - cam * 60 * f - t * 0.0035 * f, span) - 70, y = H * (0.15 + rnd(k, seed, 83) * 0.3) + (E - E0) * 0.25 * f;
        if (w.wisps) { const q = Math.round(cw * 1.5); rectA(x, y, q, 2, c, 0.6); rectA(x + q * 0.2, y - 2, q * 0.5, 2, c, 0.6); rectA(x + q * 0.35, y + 2, q * 0.8, 1, sh, 0.6); }
        else cloudAt(Math.round(x), Math.round(y), Math.round(cw), c, sh, 0.92);
      }
    }

    // ---- mountains
    const NC = 49;                               // most colours of one mountain, see shade()
    const pals = new Uint32Array(NC * 4);
    function drawSpec(sp, g, r, xm, yb, haze, w, gone) {
      const hz = rgb(w.haze), mist = mixc(hz, rgb(w.g[0]), w.ground === "cloud" ? 0.75 : 0.18), ms = w.mist || 1, lit = haze * 0.5;
      for (let l = 0; l < 4; l++) for (let k = 1; k < sp.pal.length; k++) {
        let c = sp.pal[k]; const glow = k === 17 || k === 18;
        c = mixc(c, hz, glow ? lit : haze);
        pals[l * NC + k] = pack(l ? mixc(c, mist, Math.min(0.92, l * 0.13 * ms * (0.6 + haze))) : c);
      }
      const x0 = Math.max(0, Math.floor(xm - g.ox * r)), x1 = Math.min(W, Math.ceil(xm + (g.w - g.ox) * r)), y0 = Math.max(0, Math.floor(yb - g.oy * r)), y1 = Math.min(H, Math.ceil(yb + (g.h - g.oy) * r));
      const ir = 1 / r, mh = g.size * r * 0.3, one = Math.abs(r - 1) < 0.004, gw = g.w;
      for (let y = y0; y < y1; y++) {
        const sy = one ? y - yb + g.oy : Math.floor((y + 0.5 - yb) * ir + g.oy);
        if (sy < 0 || sy >= g.h) continue;
        const el = yb - y, fl = w.float ? 0 : clamp((mh - el) / mh * 3.6, 0, 3.4), o = y * W, so = sy * gw;
        const l0 = Math.floor(fl), fr = (fl - l0) * 16;
        for (let x = x0; x < x1; x++) {
          const sx = one ? x - xm + g.ox : (x + 0.5 - xm) * ir + g.ox | 0;
          if (sx < 0 || sx >= gw) continue;
          const q = g.d[so + sx];
          if (!q || gone && BAYER[(y >> 1 & 3) << 2 | x >> 1 & 3] < gone * 16) continue;
          const l = fl > 0 ? Math.min(3, l0 + (BAYER[(y & 3) << 2 | x & 3] < fr ? 1 : 0)) : 0;
          F[o + x] = pals[l * NC + q];
        }
      }
    }
    const hazeOf = (w, W_) => clamp((1 - Math.exp(-0.36 * Math.max(0, (w - 1) * DZ))) * 1.12 * W_.hazeK, 0, 0.93);
    let sox = 0, soy = 0;                        // shake offset
    const summit = { x: 0, y: 0, i: -1 }, drawn = [];
    function drawMountains(w, gEase) {
      const rough = !!(move && move.kind === "fall"), hide = goal ? smooth((gEase - 0.972) / 0.018) : 0;
      summit.i = -1; drawn.length = 0;
      for (let i = Math.floor(cam) + FAR; i >= Math.max(0, Math.floor(cam)); i--) {
        const q = place(i, cam), ww = q.w, s = q.s, x = q.x;
        if (ww <= 0 || ww > FAR) continue;
        const mineNow = !!move && move.i === i, gone = hide > 0 && (mineNow ? move.ghost : i >= index) ? hide : 0;   // at the goal nothing else stands in the way
        if (gone >= 1) continue;
        const sp = specOf(i), g = mip(sp, s, rough), r = s * M / g.size;
        const xm = Math.round(x - sp.off * M * s) + sox, yb = Math.round(HY + (E - liftOf(w)) * s + curveLift(w, x) + bobOf(w, i, q)) + soy;
        const haze = hazeOf(ww, w), fade = ww > FAR - 1 ? ww - (FAR - 1) : 0;
        if (!w.float && !gone) footing(sp, g, r, xm, yb, haze, w);
        drawSpec(sp, g, r, xm, yb, lerp(haze, 0.97, fade), w, gone);
        if (ww < 1.6) drawn.push({ i, g, r, xm, yb, gone, flag: null });
        if (gone) continue;
        if (w.falls && sp.m.shape !== "needle") waterfall(g, r, xm, yb, s, haze, w, i);
        const tx = xm + g.px * r, ty = yb - g.py * r;
        if (w.plume && (/^v/.test(sp.m.shape) || w.plume === "geyser" && sp.m.short) && sp.m.shape !== "volcano2") plume(w, tx, ty, s, haze, i);
        if (i === index || marks[i]) {
          const c = marks[i] === "ok" ? C.good : marks[i] === "hit" ? C.bad : C.pink, fh = Math.round(9 * clamp(s, 0.6, 1.2));
          if (ww < 2.2) { flag(tx, ty, fh, c); if (ww < 1.6) drawn[drawn.length - 1].flag = [Math.round(tx), Math.round(ty - fh), fh]; }
          if (i === index) { summit.x = tx; summit.y = ty - fh; summit.i = i; }
        }
        if (w.clouds && !w.wisps && ww > 1.4 && ww < 2.4 || w.kind === "earth" && ww > 2.6 && ww < 3.4) lowMist(w, ww, s, i);
      }
    }
    const curveLift = (w, x) => (w.curve ? curveY(clamp(Math.round(x), 0, W - 1), w) * (w.float ? 0.35 : 1) : 0);
    function flag(x, y, h, c) {
      const wv = reduced() ? 0 : Math.floor(clock / 260) % 2;
      rect(x, y - h, 1, h + 1, P(WORLDS[world].stars > 50 ? C.text : C.bg)); rect(x + 1, y - h, 6, 3, P(c)); rect(x + 7, y - h + wv, 1, 2, P(c)); rect(x + 1, y - h + 3, 5, 1, mixP(c, "#000000", 0.3));
    }
    function footing(sp, g, r, xm, yb, haze, w) {  // a soft shadow that ties the foot of the mountain to the ground
      const hw = g.ox * r, c = mixP(w.g[3], w.haze, clamp(haze * 1.1, 0, 0.9)), n = Math.max(1, Math.round(5 * r * g.size / M));
      for (let k = 0; k < n; k++) { const q = Math.round(hw * (1.04 - k * k / (n * n) * 0.5)); rectA(xm - q + k * 2, yb + k, q * 2, 1, c, 0.55 - 0.4 * k / n); }
    }
    function lowMist(w, ww, s, i) {               // a thin bank of mist between two mountains
      const c = P(w.haze), t = reduced() ? 0 : clock * 0.002, y = HY + E * s * 0.62;
      for (let k = 0; k < 4; k++) {
        const len = Math.round((60 + rnd(i, k, 5) * 80) * (s + 0.3)), x = VX - K * s - len * 0.5 + (rnd(i, k, 6) - 0.5) * 170 * s + Math.sin(t / 9 + k * 2 + i) * 5;
        rectA(x, y - k * 4 * s, len, Math.max(1, Math.round(2.6 * s)), c, 0.4); rectA(x + len * 0.15, y - k * 4 * s - 1, len * 0.5, 1, c, 0.4);
      }
    }
    function waterfall(g, r, xm, yb, s, haze, w, i) {   // over the rim of the island, through the air, into the clouds
      const side = rnd(i, seed, 7) < 0.5 ? -1 : 1;
      if (g.rim == null || g.rimS !== side) { let x = side < 0 ? 0 : g.w - 1; while (x > 0 && x < g.w - 1 && !g.d[(g.oy - 1) * g.w + x]) x -= side; g.rim = x - side * Math.round(g.size * 0.09); g.rimS = side; }
      const n = Math.max(1, Math.round(3 * s)), x = Math.round(xm + (g.rim - g.ox) * r) - (n >> 1), len = Math.round(50 * s), y0 = yb - Math.max(1, Math.round(2 * s)), t = reduced() ? 0 : Math.floor(clock / 60);
      const c = mixP("#ffffff", w.haze, haze), c2 = mixP("#a9e2f4", w.haze, haze), c3 = mixP("#6fbfe0", w.haze, haze);
      for (let j = 0; j < len; j++) for (let k = 0; k < n; k++) rect(x + k, y0 + j, 1, 1, (j - t + k * 5 + i & 15) < 4 || k === 0 && n > 1 && (j - t & 7) ? c : k === n - 1 && n > 1 ? c3 : c2);
      rect(x - (side > 0 ? 3 : 0) * s, y0 - 1, n + 3 * s | 0, Math.max(1, Math.round(s)), c2); rect(x, y0, n, 1, c);
      for (let k = 0; k < 5; k++) { const z = Math.max(1, Math.round((2 + rnd(k, 3, 7) * 3) * s)), q = reduced() ? 0 : Math.sin(clock / 260 + k * 2.2) * 1.2 * s; rect(x + n / 2 - z / 2 + (k - 2) * 2.6 * s, y0 + len - z * 0.6 + q, z + 1, z, k & 1 ? c2 : c); }
    }
    function plume(w, x, y, s, haze, i) {
      const t = reduced() ? 4000 : clock;
      if (w.plume === "smoke") {
        for (let k = 0; k < 8; k++) {
          const a = mod(t / 5200 + k / 8 + rnd(i, 1, 1), 1), sz = Math.max(1, Math.round((3 + a * 9) * s)), q = mixP(a < 0.22 ? "#e2683a" : a < 0.5 ? "#6b4c5a" : "#86606a", w.haze, clamp(haze + a * 0.2, 0, 0.9));
          rectA(x - sz / 2 - a * 26 * s + Math.sin(a * 7 + k) * 2 * s, y - 1 - a * 34 * s - sz / 2, sz, sz, q, 0.85 - a * 0.65);
        }
      } else {
        const gy = w.plume === "geyser", c = mixP(gy ? "#eafaff" : "#cfe4f4", w.haze, haze * 0.6), n = gy ? 26 : 44, top = (gy ? 30 : 34) * s, wide = (gy ? 7 : 25) * s;
        for (let k = 0; k < n; k++) {
          const a = mod(t / 2600 + k / n, 1), dir = rnd(k, i, 4) * 2 - 1, X = dir * wide * a, Y = top * 4 * a * (1 - a) * (1 - Math.abs(dir) * 0.35), sz = Math.max(1, Math.round((gy ? 1.6 : 1.8) * s));
          rectA(x + X, y - Y, sz, sz, c, 0.85 * (1 - a * 0.7));
        }
      }
    }

    // ---- the goal summit (race)
    const GK = [[0, 0.845, 0.2, 5, 0.6], [0.5, 0.785, 0.31, 8, 0.43], [0.9, 0.7, 0.45, 16, 0.2], [0.97, 0.655, 0.49, 22, 0.12], [1, 0, 0.42, 104, 0]];   // frac, x, height over the horizon / H, foot, haze
    const goalStop = f => (f >= 1 ? 1 : f < 0.9 ? f : 0.9 + (f - 0.9) * 0.65);   // short of the top it waits (below 0.965) behind the next mountain
    let goalSpec = null, goalKey = "";
    const goalPt = { x: 0, y: 0 };
    function goalAt(f) {
      let k = 0; while (k < GK.length - 2 && f > GK[k + 1][0]) k++;
      const a = GK[k], b = GK[k + 1], t = clamp((f - a[0]) / (b[0] - a[0]), 0, 1), e = k === 3 ? smooth(t) : t;
      const xb = b[1] ? b[1] * (W - rulerW) : PX + 31;
      return { x: lerp(a[1] * (W - rulerW), xb, e), h: lerp(a[2], b[2], e) * H, foot: lerp(a[3], b[3], e), haze: lerp(a[4], b[4], e) };
    }
    function drawGoal(w, f) {
      const key = world + seed;
      if (goalKey !== key) {
        goalKey = key;
        const m = { shape: "goal", world, index: -1, h: 1, rock: 0, cap: /lava|moss|none/.test(WORLDS[world].caps[0]) ? "frost" : "snow", bands: WORLDS[world].bands ? 7 : 0, prop: "none", flip: false, seed: 4242 + (seed & 1023) };
        goalSpec = buildSpec(m, 1); goalSpec.under = 0; goalSpec.craters = []; goalSpec.W = Object.assign({}, goalSpec.W, { veg: null, prop: "none" }); goalSpec.hw = 1.0;
      }
      const p = goalAt(f), size = p.h + p.foot - (E - E0) * 0.25 * f, sizes = [52, 76, 112, 150, 196];
      let best = 0; sizes.forEach((v, k) => { if (Math.abs(Math.log(size / v)) < Math.abs(Math.log(size / sizes[best]))) best = k; });
      const g = goalSpec.mips["g" + best] || (goalSpec.mips["g" + best] = raster(goalSpec, sizes[best]));
      const yb = Math.round(HY + p.foot) + soy, xm = Math.round(p.x) + sox, r = size / sizes[best];
      drawSpec(goalSpec, g, r, xm, yb, p.haze * (w.hazeK || 1), Object.assign({}, w, { float: 0 }));
      goalPt.x = xm + g.px * r; goalPt.y = yb - g.py * r;
      return p;
    }
    function goalFlag(f) {
      const h = Math.round(lerp(11, 20, f)), x = Math.round(goalPt.x), y = Math.round(goalPt.y), wv = reduced() ? 0 : Math.floor(clock / 240) % 2, n = Math.round(lerp(8, 13, f)), hh = Math.round(lerp(5, 7, f));
      rect(x - 1, y - h, 1, h + 1, P(C.bg)); rect(x, y - h, 1, h + 1, P(C.text));
      rect(x + 1, y - h, n, hh, P(C.bg)); rect(x + 1, y - h, n - 1, hh - 1, P(C.pink)); rect(x + n, y - h + 1 + wv, 2, hh - 3, P(C.pink)); rect(x + 1, y - h + hh - 2, n - 1, 1, mixP(C.pink, "#000000", 0.3)); rect(x + 3, y - h + 1, 2, 2, P(C.sun));
      const l = glyphs(goal.label);
      if (l !== "") {
        const lw = l ? textW(l, 1) : String(goal.label).length * 5, cx = clamp(x + (f > 0.985 ? lw / 2 + 20 : 4), lw / 2 + 3, W - rulerW - lw / 2 - 4);
        text(goal.label, cx, Math.max(3, f > 0.985 ? y - h - 1 : y - h - 11), P(C.text), 1, "center");
      }
    }

    // ---- planes (the Wright-style biplane of modes/krillion.js)
    const sprites = {};
    const SW = 64, SH = 48, SX = 34, SY = 24;
    function sprite(palKey, pal, frame, gear, size, outline) {
      const key = palKey + "|" + frame + "|" + gear + "|" + size + "|" + outline;
      if (sprites[key]) return sprites[key];
      const b = new Uint32Array(SW * SH), dark = P(C.bg), sn = P(C.snow), cs = P(C.cloudShade), f = frame & 1;
      const r = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = SX + x + i, Y = SY + y + j; if (X >= 0 && Y >= 0 && X < SW && Y < SH) b[Y * SW + X] = c; } };
      if (size === 0) {
        r(-17, -6, 3, 5, pal.body); r(-17, -6, 1, 5, pal.bodyS); r(-19, -1, 6, 1, pal.wingS);
        r(-15, -2, 25, 3, pal.body); r(-15, 1, 25, 1, pal.bodyS);
        r(-8, 2, 20, 2, pal.wing); r(-8, 4, 20, 1, pal.wingS);
        r(-6, -6, 1, 8, dark); r(8, -6, 1, 8, dark);
        r(-10, -9, 23, 2, pal.wing); r(-10, -7, 23, 1, pal.wingS);
        r(-1, -5, 3, 3, P("#f0c39a")); r(-1, -6, 3, 2, P(C.mountainDark)); r(1, -4, 1, 1, P(C.accent));
        r(-4, -3, 3, 1, sn);
        if (f) { r(-7, -4, 3, 1, sn); r(-9, -5, 2, 1, sn); } else { r(-7, -3, 3, 1, sn); r(-9, -2, 2, 1, sn); }
        r(10, -2, 2, 4, dark);
        if (f) r(12, -7, 1, 13, sn); else { r(12, -2, 1, 4, sn); r(12, -6, 1, 1, cs); r(12, 4, 1, 1, cs); }
        r(-1, 5, 1, 2, dark); r(-2, 7, 3, 2, dark);
        if (gear >= 1) {                           // glass helmet
          const gl = P("#bff4ff");
          r(-2, -6, 1, 4, gl); r(3, -6, 1, 4, gl); r(-1, -7, 4, 1, gl); r(2, -6, 1, 1, P("#ffffff")); r(-1, -2, 4, 1, P("#8fa6c0"));
        }
        if (gear >= 2) {                           // two thrusters and their flames
          const n = [5, 8, 6, 9][frame & 3], m1 = P("#c3d0e2"), m2 = P("#73839e"), y1 = P("#fff3b0"), y2 = P("#ffb03c"), y3 = P("#ff6a3c");
          r(-16, 2, 7, 2, m1); r(-16, 4, 7, 1, m2); r(-18, 2, 2, 3, m2);
          r(-18 - n, 3, n, 1, y3); r(-18 - Math.round(n * 0.7), 2, Math.round(n * 0.7), 3, y2); r(-18 - Math.round(n * 0.4), 3, Math.round(n * 0.4), 1, y1);
        }
      } else if (size === 1) {                     // three quarters
        r(-12, -4, 2, 3, pal.body); r(-13, -1, 4, 1, pal.wingS); r(-10, -1, 17, 2, pal.body); r(-10, 1, 17, 1, pal.bodyS);
        r(-5, 2, 13, 1, pal.wing); r(-5, 3, 13, 1, pal.wingS); r(-4, -4, 1, 6, dark); r(5, -4, 1, 6, dark);
        r(-7, -6, 16, 1, pal.wing); r(-7, -5, 16, 1, pal.wingS); r(-1, -3, 2, 2, P("#f0c39a")); r(-1, -4, 2, 1, P(C.mountainDark)); r(-5, f ? -3 : -2, 3, 1, sn);
        r(7, -1, 1, 3, dark); if (f) r(8, -5, 1, 9, sn); else r(8, -1, 1, 3, sn); r(-1, 4, 2, 2, dark);
        if (gear >= 2) { const n = [3, 5, 4, 6][frame & 3]; r(-11, 2, 4, 2, P("#93a3bc")); r(-11 - n, 2, n, 1, P("#ffb03c")); r(-11 - (n >> 1), 3, n >> 1, 1, P("#ff6a3c")); }
      } else {                                     // half
        r(-8, -3, 2, 2, pal.body); r(-7, -1, 12, 2, pal.body); r(-7, 0, 12, 1, pal.bodyS); r(-3, 1, 9, 1, pal.wing); r(-4, -4, 10, 1, pal.wing);
        r(-2, -3, 1, 4, dark); r(3, -3, 1, 4, dark); r(0, -2, 1, 1, P("#f0c39a")); r(5, f ? -3 : -1, 1, f ? 6 : 2, sn); r(0, 2, 1, 1, dark);
        if (gear >= 2) r(-9 - (frame & 1) * 2, 1, 2 + (frame & 1) * 2, 1, P("#ffb03c"));
      }
      if (outline) {                               // a dark contour keeps the plane readable on every sky
        const o = b.slice();
        for (let y = 1; y < SH - 1; y++) for (let x = 1; x < SW - 1; x++) { const i = y * SW + x; if (!o[i] && x > SX - 20 && (o[i - 1] || o[i + 1] || o[i - SW] || o[i + SW])) b[i] = outline === 2 ? P("#3f5c90") : dark; }
      }
      return sprites[key] = b;
    }
    function blit(b, x, y, ang, a, probe) {
      x = Math.round(x); y = Math.round(y);
      const put = probe || ((X, Y, c) => { if (X >= 0 && Y >= 0 && X < W && Y < H) F[Y * W + X] = a < 1 ? over(F[Y * W + X], c, a) : c; });
      if (Math.abs(ang) < 0.5) {                   // small pitch: shear whole columns, so the pixels stay clean
        const t = Math.tan(ang);
        for (let i = 0; i < SW; i++) { const dy = Math.round((i - SX) * t); for (let j = 0; j < SH; j++) { const c = b[j * SW + i]; if (c) put(x + i - SX, y + j - SY + dy, c); } }
        return;
      }
      const cs = Math.cos(ang), sn = Math.sin(ang);
      for (let j = -30; j <= 30; j++) for (let i = -34; i <= 34; i++) {
        const u = Math.round(i * cs + j * sn) + SX, v = Math.round(-i * sn + j * cs) + SY;
        if (u < 0 || v < 0 || u >= SW || v >= SH) continue;
        const c = b[v * SW + u]; if (c) put(x + i, y + j, c);
      }
    }
    const mine = () => ({ wing: P(C.sun), wingS: mixP(C.sun, "#000000", 0.28), body: P(C.pink), bodyS: mixP(C.pink, "#000000", 0.3) });
    function drawMe(w, high) {
      const R = reduced(), bob = !R && !move && !grounded ? Math.round(Math.sin(clock / 380) * 1.4) : 0, fr = R || (grounded && !move) ? (R ? 0 : Math.floor(clock / 110) % 4) : Math.floor(clock / 55) % 4;
      const y = py + bob + soy, x = PX + sox;
      if (!high && !grounded && !(goal && goal.t > 0.972) && !w.float && w.kind !== "sky") {   // shadow on the ground far below
        const gy = HY + E / ZP; if (gy < H - 1) { rectA(x - 11, gy, 22, 2, P(w.g[3]), 0.45); rectA(x - 7, gy + 2, 14, 1, P(w.g[3]), 0.3); }
      }
      blit(sprite("me", mine(), fr, w.gear || 0, 0, w.stars > 50 ? 2 : 1), x, y, pitch, 1);
      if (opts.tag) text(opts.tag, x, y - 20, P(C.sun), 1, "center");
    }

    // ---- rivals
    let laidFor = "";
    const layKey = () => world + index + "|" + grounded + "|" + (goal ? goal.frac + goal.label : "") + "|" + label;
    function layoutRivals() {
      laidFor = layKey();
      const w = WORLDS[world], low = GROUNDY + 14, wide = t => { const g = glyphs(t); return g ? textW(g, 1) : t.length * 5; };
      const boxes = [[PX, low / 2, 48, low, 90]];                             // x, y, w, h, price[, price per pixel]: my plane and the column it climbs through
      const sp = specOf(index), g = mip(sp, 1);                                // the next summit with its flag and label
      if (!(goal && goal.frac >= 1)) {
        const x = Math.round(VX - K - sp.off * M) + g.px, y = HY + E0 - liftOf(w) - g.py + curveLift(w, VX - K);
        boxes.push([x, y - 1, Math.max(50, label ? wide(label) * LK + 8 : 0), 54, 90], [x, y + g.py / 2, sp.hw * M * 1.1, g.py, 48, 0]);   // and, if there is room, its face
      }
      if (goal) {
        const p = goalAt(goal.frac), at = goal.frac >= 1, lw = wide(goal.label), h = lerp(11, 20, goal.frac);
        boxes.push([clamp(p.x + (at ? lw / 2 + 10 : 4), lw / 2 + 3, W - rulerW - lw / 2 - 4), HY - p.h - h / 2 - 2, lw + (at ? 24 : 8), h + 24, 70]);
      }
      const list = rivals.slice().sort((a, b) => Math.abs(a.rel) - Math.abs(b.rel) || (a.key < b.key ? -1 : 1));
      const L = 26, Rr = W - rulerW - 30, B = Math.round(H * 0.86), planeW = [34, 24, 18];
      let row = 0, free = PX - 24;               // rivals who wait on the ground like me: on the runway behind me, the next rows further back on the field
      list.forEach(r => {
        const u = clamp(r.rel, -1, 1), tw = wide(r.tag);
        r.parked = false;
        if (grounded && Math.abs(u) < 0.02) {
          let bw = Math.max(planeW[row], tw) + 4;
          if (free - bw < 1) { row++; free = PX + 18; bw = Math.max(planeW[row] || 0, tw) + 4; }
          if (row < 3) {
            r.parked = true; r.size = row; r.top = [21, 18, 16][row]; r.tx = Math.min(free - bw / 2, PX - 6); r.ty = GROUNDY - [0, 28, 52][row];
            free = r.tx - bw / 2; boxes.push([r.tx, r.ty - 5, bw, [30, 25, 22][row], 90]);
            if (r.x == null) { r.x = r.tx; r.y = r.ty; }
            return;
          }
        }
        r.size = u > 0.55 ? 2 : u > 0.12 ? 1 : 0;
        const pw = planeW[r.size], bw = Math.max(pw, tw) + 4, bh = [30, 25, 22][r.size], up = 5, T = r.top = [21, 18, 16][r.size];
        const bx = u >= 0 ? PX + Math.pow(u, 0.8) * (Rr - PX) : PX + u * (PX - L), by = CRUISE - u * H * (u > 0 ? 0.3 : 0.18);
        let best = null, bc = 1e9;
        for (let k = 0; k < 17; k++) for (let j = -8; j <= 8; j++) {       // nearest free spot, keeping "ahead" and "behind" true
          const dy = (k & 1 ? -1 : 1) * ((k + 1) >> 1) * 11, x = clamp(bx + j * 14, Math.max(bw / 2 + 2, L), Math.min(Rr, W - rulerW - bw / 2 - 2)), y = clamp(by + dy, T, B);
          let cost = Math.abs(x - bx) * 0.9 + Math.abs(y - by) * 0.8;
          const wrong = X => u > 0.04 && X < PX + 4 || u < -0.04 && X > PX - 4;
          if (wrong(x)) cost += 300;
          if (r.tx != null) cost += (Math.abs(x - r.tx) + Math.abs(y - r.ty)) * 0.25 + ((x < PX) !== (r.tx < PX) && !wrong(r.tx) ? 45 : 0);   // no needless moving about, least of all across my path
          for (const b of boxes) { const ox = (b[2] + bw) / 2 - Math.abs(b[0] - x), oy = (b[3] + bh) / 2 - Math.abs(b[1] - (y - up)); if (ox > 0 && oy > 0) cost += b[4] + Math.min(ox, oy) * (b[5] == null ? 12 : b[5]); }
          if (cost < bc) { bc = cost; best = [x, y]; }
        }
        boxes.push([best[0], best[1] - up, bw, bh, 50]);
        r.tx = best[0]; r.ty = best[1];
        if (r.x == null) { r.x = r.tx; r.y = r.ty; }
      });
    }
    function setRivals(list) {
      const old = {}; rivals.forEach(r => { old[r.key] = r; });
      const seen = {};
      rivals = (Array.isArray(list) ? list : []).filter(q => q && q.key != null && !seen[q.key] && (seen[q.key] = 1)).map(q => {
        const r = old[q.key] || { key: String(q.key), x: null, y: null, spin: null, was: false, color: "" };
        r.tag = String(q.name == null ? "" : q.name).slice(0, 9); r.rel = clamp(Number(q.rel) || 0, -1, 1); r.away = !!q.away;
        if (q.color !== r.color || !r.pal) {
          r.color = q.color; const c = q.color || "#7d93b8", d = C.mountainDark;
          r.pal = { wing: mixP(c, d, 0.05), wingS: mixP(c, d, 0.4), body: mixP(c, "#000000", 0.24), bodyS: mixP(c, "#000000", 0.46) };
        }
        if (q.fall && !r.was) r.spin = 0;
        r.was = !!q.fall;
        return r;
      });
      layoutRivals();
    }
    function stepRivals(dt) {
      if (!rivals.length) return;
      if (laidFor !== layKey()) layoutRivals();
      const R = reduced(), k = R ? 1 : 1 - Math.exp(-dt / 320);
      rivals.forEach(r => { r.x += (r.tx - r.x) * k; r.y += (r.ty - r.y) * k; if (r.spin != null) { r.spin += dt / 950; if (r.spin >= 1 || R) r.spin = null; else if (rng() < dt / 60) puff(r.x, r.y, 3); } });
    }
    function drawRivals(w) {
      rivals.forEach((r, k) => {
        const R = reduced(), fr = R ? 0 : Math.floor((clock + k * 37) / 60) % 4, bob = R || r.parked ? 0 : Math.round(Math.sin(clock / 400 + k * 1.7) * 1.2), q = r.spin == null ? 0 : r.spin;
        const rise = grounded ? 0 : Math.min(0, py - CRUISE) * (move ? 0.35 : goal && goal.t > 0.972 ? 0 : 0.35);   // they climb along a little
        const y = Math.max(Math.min(r.y, r.top), r.y + rise) + bob + Math.sin(q * Math.PI) * 26 + soy, x = r.x + sox; r.yy = y;
        blit(sprite("r" + r.color, r.pal, fr, w.gear || 0, r.size, w.stars > 50 ? 2 : 1), x, y, q * Math.PI * 4, r.away ? 0.4 : 0.88);
        text(r.tag, x, y - [19, 16, 14][r.size], P(C.text), 1, "center", r.away ? 0.5 : 1);
      });
    }

    // ---- small stuff in the air
    function puff(x, y, n) { if (smoke.length < 90) for (let k = 0; k < (n || 1); k++) smoke.push({ x: x + (rng() - 0.5) * 12, y: y + (rng() - 0.5) * 10, s: 2 + Math.floor(rng() * 4), l: 1, vx: -0.02 - rng() * 0.04, vy: -0.012 - rng() * 0.02, hot: rng() < 0.3 }); }
    function drawSmoke() {
      const a = P(C.cloudShade), b = P(C.muted), c = P("#4a5064"), h = P("#ff9a3c");
      smoke.forEach(p => { const z = Math.round(p.s * (1.5 - p.l * 0.5)); rectA(p.x - z / 2, p.y - z / 2, z, z, p.hot && p.l > 0.75 ? h : p.l > 0.6 ? c : p.l > 0.3 ? b : a, clamp(p.l * 1.4, 0, 0.9)); });
    }
    function drawBits(w) {
      if (!w.bits || reduced()) return;
      const k0 = { leaf: ["#f0a040", 14, 0.018, 0.012], ember: ["#ffb04a", 20, 0.012, -0.02], snow: ["#ffffff", 40, 0.02, 0.018], dust: ["#ffe6c0", 22, 0.05, 0.002], rain: ["#f0c27a", 16, 0.004, 0.02], spark: ["#d6fbff", 18, 0.004, -0.004], spore: ["#d8ffa8", 26, 0.006, -0.006] }[w.bits];
      if (!k0) return;
      const c = P(k0[0]), n = Math.round(k0[1] * W / 448);
      for (let k = 0; k < n; k++) {
        const f = 0.5 + rnd(k, 1, 91), x = mod(rnd(k, 2, 91) * W - clock * k0[2] * f - cam * 120 * f, W), y = mod(rnd(k, 3, 91) * H + clock * k0[3] * f + (w.bits === "spore" || w.bits === "leaf" ? Math.sin(clock / 700 + k) * 5 : 0), H);
        const a = w.bits === "spark" || w.bits === "spore" || w.bits === "ember" ? 0.35 + 0.5 * Math.abs(Math.sin(clock / 500 + k * 2)) : 0.6;
        if (w.bits === "dust") rectA(x, y, 5, 1, c, 0.35); else if (w.bits === "rain") rectA(x, y, 1, 3, c, 0.4); else rectA(x, y, w.bits === "leaf" || f > 1.2 ? 2 : 1, f > 1.2 && w.bits !== "leaf" ? 2 : 1, c, a);
      }
    }
    function drawSpace(w) {
      if (w.stars && !reduced()) for (let k = 0; k < 9; k++) {                        // a few twinkling stars
        const x = Math.round(rnd(k, seed, 95) * W), y = Math.round(34 + rnd(k, seed, 96) * HY * 0.5), q = mod(clock / 1700 + k * 0.37, 1);
        if (q < 0.16 && w.kind !== "earth") { rectA(x - 1, y, 3, 1, P("#ffffff"), 0.7); rectA(x, y - 1, 1, 3, P("#ffffff"), 0.7); }
      }
      if (w.debris) for (let k = 0; k < 12; k++) {                                    // small rocks at different depths
        const f = 0.3 + rnd(k, 5, 97) * 0.9, z = 1 + Math.round(f * 2.4), x = mod(rnd(k, 6, 97) * (W + 40) - cam * 170 * f - (reduced() ? 0 : clock * 0.003 * f), W + 40) - 20, y = H * 0.2 + rnd(k, 7, 97) * H * 0.62;
        rect(x, y, z + 1, z, mixP("#8c7e76", w.haze, 0.75 - f * 0.5)); rect(x, y, Math.max(1, z - 1), 1, mixP("#d6c2a8", w.haze, 0.6 - f * 0.4));
      }
    }
    function drawRunway(w) {
      if (runwayCam == null) return;
      const d = cam - runwayCam, f = d * 560, y = HY + E / ZP, k = 1;
      if (f > W || y > H + 12) return;
      const x0 = -14 - f, len = PX + 76, a = P("#4c5468"), b = P("#3a4154"), l = P("#f4f0dc");
      rect(x0, y - 3, len * k, 11, a); rect(x0, y + 6, len, 2, b); rect(x0 + 2, y - 4, len - 4, 1, P("#667088"));
      for (let x = 8; x < len - 12; x += 20) rect(x0 + x, y + 1, 10, 1, l);
      for (let j = 0; j < 3; j++) rect(x0 + len - 9, y - 2 + j * 3, 6, 1, l);
      const on = reduced() || Math.floor(clock / 500) % 2; for (let x = 16; x < len; x += 40) rect(x0 + x, y - 6, 2, 2, P(on ? C.sun : "#a98a4a"));
    }
    function drawCard() {
      if (!card) return;
      const w = WORLDS[card.world], a = card.t, o = reduced() ? 1 : smooth(a / 180) * (1 - smooth((a - CARD + 200) / 200)), name = glyphs(w.name) || "", k = 2, tw = textW(name, k), sub = card.back ? "BACK TO" : w.kind === "earth" ? "NEW RANGE" : w.kind === "planet" ? "NEW WORLD" : w.kind === "space" ? "INTO SPACE" : "LEAVING EARTH", bw = Math.max(tw, textW(sub, LK)) + 30, bh = 24 + 9 * LK;
      if (o <= 0.02) return;
      const cy = Math.round(H * 0.8), hh = Math.max(2, Math.round(bh * o)), x = Math.round((W - rulerW) / 2 - bw / 2), y = cy - (hh >> 1);
      rectA(x + 4, y + 4, bw, hh, P("#050a14"), 0.6); rect(x, y, bw, hh, P(C.accent)); if (hh > 4) rect(x + 2, y + 2, bw - 4, hh - 4, P(C.panel));
      if (o > 0.95) {
        const mx = x + bw / 2, ny = y + 5 + 9 * LK;
        text(sub, mx, y + 5, P(C.sun), LK, "center");
        text(name, mx - 1, ny, P(C.pink), k, "center"); text(name, mx + 1, ny, P(C.accent), k, "center"); text(name, mx, ny, P(C.text), k, "center");
      }
    }

    // ---- transitions between worlds: cover 0..1..0, the world is swapped while the picture is covered
    function drawCover(m) {
      const t = m.ct, style = m.style, w = WORLDS[m.next];
      if (style === "warp") {
        const a = t < 0.5 ? smooth(t / 0.36) : 1 - smooth((t - 0.6) / 0.4), lim = a * 17, c0 = P("#04060e");
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (BAYER[(y >> 1 & 3) << 2 | x >> 1 & 3] < lim - 0.5) F[y * W + x] = c0;
        const n = 80, cs = ["#ffffff", "#9fe8ff", "#ffd0ec", "#ffe9a8"].map(P);
        for (let k = 0; k < n; k++) {
          const z = 0.4 + rnd(k, 3, 88), len = Math.round(W * 0.34 * z * a * a) + 1, x = mod(rnd(k, 1, 88) * (W + 200) - m.ct * W * 3.4 * z, W + 200) - 100, y = rnd(k, 2, 88) * H;
          if (rnd(k, 4, 88) < a * 1.2) rectA(x, y, len, z > 1.1 ? 2 : 1, cs[k & 3], 0.25 + 0.6 * a);
        }
      } else {                                   // a bank of clouds sweeps over: along the flight path, or down when climbing away from Earth
        const vert = style !== "bank", body = w.cover ? rgb(w.cover[0]) : mixc(rgb(w.clouds ? col(w.clouds[0]) : w.g[0]), rgb(w.haze), 0.1), hz = rgb(w.cover ? w.cover[1] : w.haze), puffs = ridge("puffs", 3);
        const c1 = pack(body), c2 = pack(mixc(body, hz, 0.25)), c3 = pack(mixc(body, hz, 0.46)), c4 = pack(mixc(body, hz, 0.68));
        const span = vert ? H : W, len = span * 1.35, e0 = Math.round(style === "rise" ? lerp(-len - 70, span + 70, t) : lerp(span + 70, -len - 70, t));
        const gap = 40, N_ = Math.ceil(H / gap) + 3, ox = vert ? 0 : e0, oy = vert ? mod(e0, gap * 8) - gap * 8 : 0, lump = (q, k) => Math.max(0.3, puffs[(q & 1023)]) * k;
        const lo = new Int16Array(vert ? W : H), hi = new Int16Array(lo.length);
        for (let j = 0; j < lo.length; j++) { lo[j] = e0 - Math.round(lump(j * 0.5 + 90, 52)); hi[j] = e0 + len + Math.round(lump(j * 0.46 + 600, 52)); }
        for (let x = 0; x < W; x++) {
          if (vert ? hi[x] < 0 || lo[x] > H : e0 - 60 > x || e0 + len + 60 < x) continue;
          let k = vert ? Math.floor(-oy / gap) - 1 : -1, next = -999, top = 0;                  // rows of round tops, lit from above
          const kTop = q => q * gap + oy - Math.round(lump((x - ox) * (0.4 + (mod(q, 3)) * 0.12) + mod(q, 8) * 211 + 4096, 46)) + 26;
          top = kTop(k); next = kTop(k + 1);
          for (let y = 0; y < H; y++) {
            while (y >= next) { k++; top = next; next = kTop(k + 1); }
            const i = vert ? y : x, j = vert ? x : y;
            if (i < lo[j] || i > hi[j]) continue;
            const d = vert && i - lo[j] < 5 || !vert && i - lo[j] < 4 ? 0 : y - top;
            F[y * W + x] = d < 5 ? c1 : d < 17 ? c2 : d < 33 ? c3 : c4;
          }
        }
      }
    }
    const styleOf = (a, b) => { const A = WORLDS[a].kind, B = WORLDS[b].kind; return A === "earth" && B === "earth" ? "bank" : B === "sky" ? "rise" : B === "earth" ? "land" : "warp"; };

    // ------------------------------------------------------------------ moves
    const ease = p => smooth(clamp(p, 0, 1));
    const N = 64;
    function buildPath(m) {                      // the plane's height for 65 moments of the pass, always clear of the mountain
      const sp = specOf(m.i), g = mip(sp, 1), w = WORLDS[world], lift0 = liftOf(w), Hm = g.py, s = 1 / ZP;
      m.gap = 17 + 19 * (1 - Math.exp(-clamp(Number(m.margin) || 0, 0, 20000) / 2600));
      const top = YMIN + (m.hit ? 14 : 0) + Math.round(6 * Math.exp(-(Number(m.margin) || 0) / 2600));
      m.E1 = Math.max(E0 * 1.12, (top + 10 + m.gap - HY) / s + Hm + lift0);
      const req = new Float32Array(N + 1), hit = new Float32Array(N + 1), foot = new Float32Array(N + 1);   // highest plane centre over everything; the height where it touches the upper rock; like req for the lower slopes only
      for (let j = 0; j <= N; j++) {
        const p = j / N, q = place(m.i, m.c0 + ease(p)), e = camE(m, p);
        let hi = -1e9, lo = -1e9, a = 1e9, b = 1e9, c = 1e9;
        const Y = v => HY + (e - lift0 - v) * q.s + curveLift(w, q.x);
        for (let x = PX - 21; x <= PX + 15; x += 1) {
          const u = Math.round((x - q.x) / q.s + sp.off * M) + g.ox;
          if (u < 0 || u >= g.w || !g.prof[u]) continue;
          const t = g.prof[u], d = (u - g.ox - g.px) * q.s, f = d > -3 && d < 11 ? t + 11 / q.s : t;                  // the flag counts as rock
          if (f > hi) hi = f; if (t < Hm * 0.6 && t > lo) lo = t;
          if (t >= Hm * 0.6 && x >= PX - 8 && x <= PX + 12) { const v = Y(t) - (x < PX - 2 || x > PX ? 4 : 8); if (v < a) { c = b; b = a; a = v; } else if (v < b) { c = b; b = v; } else if (v < c) c = v; }   // three columns deep
        }
        req[j] = hi > -1e8 ? Y(hi) - 17 : 1e9; hit[j] = c; foot[j] = lo > -1e8 ? Y(lo) - 12 : 1e9;
      }
      const mid = Math.round(N / 2), sumY = HY + (m.E1 - lift0 - Hm) * s, yPass = Math.max(YMIN - 6, sumY - 10 - m.gap), end = m.end = restY();
      const base = new Float32Array(N + 1), wide = new Float32Array(N + 1), path = m.path = new Float32Array(N + 1);
      for (let j = 0; j <= N; j++) { const p = j / N; base[j] = p < 0.5 ? lerp(m.y0, yPass, smooth(p / 0.44)) : lerp(yPass, end, smooth((p - 0.56) / 0.44)); }
      for (let j = 0; j <= N; j++) { let v = 1e9; for (let k = -4; k <= 4; k++) v = Math.min(v, req[clamp(j + k, 0, N)]); wide[j] = Math.min(v, base[j]); }
      for (let j = 0; j <= N; j++) { let v = 0; const n = Math.min(4, j, N - j); for (let k = -n; k <= n; k++) v += wide[j + k]; path[j] = Math.max(Math.min(12, YMIN), Math.min(v / (2 * n + 1), req[j])); }   // the window narrows at both ends: no jolt there
      if (m.hit) {                               // aim a little below the summit and find where the nose meets the rock
        const aim = sumY + Math.max(9, Hm * 0.13), low = m.low = new Float32Array(N + 1);
        m.pc = 0.47;
        for (let j = 0; j <= N; j++) { let v = lerp(m.y0, aim, smooth(j / N / 0.4)); for (let k = -3; k <= 3; k++) v = Math.min(v, foot[clamp(j + k, 0, N)]); wide[j] = v; }
        for (let j = 0; j <= N; j++) { let v = 0; const n = Math.min(3, j, N - j); for (let k = -n; k <= n; k++) v += wide[j + k]; low[j] = v / (2 * n + 1); }
        for (let j = Math.ceil(N * 0.28); j <= mid; j++) if (hit[j] < low[j] - 1) { m.pc = j / N; break; }
        m.yc = sample(low, m.pc);
      }
    }
    const sample = (a, p) => { const q = clamp(p, 0, 1) * N, k = Math.min(N - 1, Math.floor(q)); return lerp(a[k], a[k + 1], q - k); };
    const camE = (m, p) => lerp(E0, m.E1, Math.pow(Math.sin(Math.PI * clamp(p, 0, 1)), 1.4));
    function cruiseY(i, id) {                    // setCruise: above mountain i when I fly higher than it, below its summit when I fly lower
      if (spare == null) return CRUISE;
      const w = WORLDS[id], top = HY + E0 - liftOf(w) - hOf(i, id) * M + curveLift(w, VX - K);
      return spare < 0 ? Math.max(CRUISE, top + 18) : Math.max(HIGH, Math.min(CRUISE, top - 24 - 34 * (1 - Math.exp(-spare / 1500))));
    }
    const restY = (i, id) => {                   // where the plane waits before mountain i: the one after the running flight, or the next one
      if (i == null) { const f = move && move.kind === "fly"; i = f ? move.i + 1 : index; id = f ? move.next : world; }
      const c = cruiseY(i, id), g = goal ? smooth((goal.t - 0.966) / 0.034) : 0; return lerp(c, g ? HY - H * GK[4][2] - 5 : c, g);
    };

    function fly(o) {
      o = o || {};
      for (let k = 0; move && k < 50; k++) finish();
      const R = reduced(), next = o.next == null ? world : worldId(o.next), change = next !== world;
      const m = move = {
        kind: "fly", i: index, hit: !!o.hit, margin: o.margin, next, change, done: o.done, t: 0, pt: 0, y0: py, c0: cam, p0: 0, ghost: !!goal && goal.t > 0.975, reduced: R, passed: false, struck: false, swapped: false,
        dur: R ? 400 : PASS + (o.hit ? HITX : 0), change_ms: change && !R ? CHANGE : 0, style: styleOf(world, next), ct: 0
      };
      safely(() => buildPath(m));
      if (!m.path) { m.end = CRUISE; m.E1 = E0 * 1.5; m.path = new Float32Array(N + 1).fill(CRUISE * 0.6); m.path[N] = CRUISE; m.low = m.path; m.pc = 0.4; m.yc = m.path[20]; }
      grounded = false;
      guard(m);
    }
    function guard(m) {                          // frames stop in a hidden tab: a timer still brings the move to its end
      if (manual || typeof root.setTimeout !== "function") return;
      const hidden = !!(root.document && root.document.hidden);
      root.setTimeout(() => { if (move === m && !dead) safely(finish); }, m.dur + (m.change_ms || 0) + (hidden ? 0 : 1500));
    }
    const onHide = () => { if (move && !dead && root.document.hidden) safely(finish); };
    function safely(fn) { if (manual) return fn(); try { return fn(); } catch (e) { if (!warned.e) { warned.e = 1; try { console.error("scenery", e); } catch (_) { /* no console */ } } } }
    function strike(m) { m.struck = true; marks[m.i] = "hit"; if (!m.reduced) { shake = 1; puff(PX + 12, py, 14); } emit("hit", { index: m.i }); }
    function pass(m) { m.passed = true; if (marks[m.i] !== "hit") marks[m.i] = "ok"; index = m.i + 1; emit("pass", { index: m.i }); }
    function swap(m) {
      m.swapped = true; world = m.next; marks = {}; runwayCam = null; smoke = [];
      card = { world, t: 0 }; emit("world", { world });
    }
    function end(m) {
      if (move !== m) return;
      move = null; E = E0; if (m.reduced || m.kind === "fall") pitch = 0;
      if (m.kind === "fall") { cam = index; py = grounded ? GROUNDY : restY(); } else { cam = m.i + 1; py = restY(); }
      Object.keys(marks).forEach(k => { if (+k < index - 2) delete marks[k]; });
      call(m.done);
    }
    function finish() {
      const m = move;
      if (!m) return;
      m.t = 1e9;
      advance(m);
    }
    function advance(m) {                        // put the world where move m is at m.t; each event fires once, in order
      const R = m.reduced;
      if (m.kind === "fall") return advanceFall(m);
      const p = clamp(m.t / m.dur, 0, 1);
      if (m.hit) {
        const t1 = m.pc * PASS, stun = R ? 0 : HITX, tt = R ? p * PASS : m.t, u = tt < t1 ? tt / PASS : tt < t1 + stun ? m.pc : (tt - stun) / PASS, k = R ? 1 : clamp((tt - t1 - stun * 0.4) / 420, 0, 1);
        const back = tt >= t1 && tt < t1 + stun ? Math.sin(Math.PI * (tt - t1) / stun) * 0.035 : 0;
        cam = m.c0 + ease(u) - back; E = camE(m, u);
        if (tt < t1 && !m.struck) { py = sample(m.low, u); pitch = -0.16 * Math.sin(Math.PI * clamp(u / 0.3, 0, 1)); }
        else {
          py = lerp(m.yc, sample(m.path, u), smooth(k)) + (restY() - m.end) * smooth((u - 0.5) / 0.5) - (R ? 0 : Math.sin(Math.PI * k) * 7);
          const tu = (tt - t1) / 900;
          pitch = R ? 0 : tu < 1 ? -Math.PI * 2 * smooth(tu) : Math.sin((tt - t1 - 900) / 90) * 0.14 * Math.max(0, 1 - (tt - t1 - 900) / 700);
          if (!m.struck) strike(m);
        }
        if (move !== m) return;
        if (!m.passed && u >= 0.5) pass(m);
      } else {
        const a = sample(m.path, p), b = sample(m.path, p + 0.02);
        cam = m.c0 + ease(p); E = camE(m, p); py = a + (restY() - m.end) * smooth((p - 0.5) / 0.5);
        const want = R ? 0 : clamp((b - a) * 0.12, -0.3, 0.2); pitch += (want - pitch) * (1 - Math.exp(-Math.max(0, m.t - m.pt) / 55)); m.pt = m.t;
        if (!m.passed && p >= 0.5) pass(m);
      }
      if (move !== m || p < 1) return;
      if (!m.passed) pass(m);
      if (move !== m) return;
      if (m.t > 1e8) pitch = 0;                   // finish(): level at once
      if (m.change) {
        if (!m.landed) { m.landed = true; m.p0 = pitch; }
        cam = m.i + 1; E = E0;
        m.ct = m.change_ms ? clamp((m.t - m.dur) / m.change_ms, 0, 1) : 1;
        py = restY() - (m.style === "rise" || m.style === "warp" ? Math.sin(Math.PI * m.ct) * H * 0.06 : 0);
        pitch = m.p0 * (1 - smooth(m.ct * 4)) - (m.style === "bank" || R ? 0 : 0.14 * Math.sin(Math.PI * m.ct));
        if (!m.swapped && m.ct >= 0.5) swap(m);
        if (move !== m || m.ct < 1) return;
      }
      end(m);
    }
    function fallBack(o) {
      o = o || {};
      for (let k = 0; move && k < 50; k++) finish();
      const to = Math.max(0, Math.floor(Number(o.index) || 0)), next = o.world == null ? world : worldId(o.world), R = reduced(), solid = !WORLDS[next].float && WORLDS[next].kind !== "sky";
      const gap = index - to, k = clamp(gap, 2, 6);
      move = { kind: "fall", to, next, change: next !== world, done: o.done, t: 0, dur: R ? 350 : FALL, reduced: R, c0: cam, y0: py, span: k, jump: gap !== k || next !== world, solid, swapped: false, y1: solid ? GROUNDY : restY(to, next), i: -1 };
      if (!R) { shake = 0.7; puff(PX, py, 8); }
      guard(move);
    }
    function advanceFall(m) {
      const p = clamp(m.t / m.dur, 0, 1), e = smooth(p), R = m.reduced;
      if (!m.swapped && p >= 0.5) {
        m.swapped = true; index = m.to; marks = {};
        if (m.change) { world = m.next; card = { world, t: 0, back: 1 }; emit("world", { world }); if (move !== m) return; }
        runwayCam = m.solid ? m.to : null;
      }
      cam = R ? (p < 0.5 ? m.c0 : m.to) : p < 0.5 ? m.c0 - m.span * e : m.to + m.span * (1 - e);
      E = E0;
      py = p < 0.8 ? lerp(m.y0, m.y1, Math.pow(p / 0.8, 2)) - (R ? 0 : Math.sin(Math.PI * p / 0.8) * 10) : m.y1 - (R ? 0 : Math.abs(Math.sin((p - 0.8) / 0.2 * Math.PI)) * 7);
      pitch = R || p > 0.8 ? 0 : p / 0.8 * Math.PI * 4;
      if (p >= 1) { grounded = m.solid; end(m); }
    }
    function reset(o) {
      o = o || {};
      move = null; card = null; shake = 0; smoke = []; marks = {}; pitch = 0; E = E0;
      if (o.seed !== undefined) { seed = seedOf(o.seed); specs.clear(); skyFor = ""; rng = stream(seed ^ 991); }
      if (o.world !== undefined) world = worldId(o.world);
      index = cam = Math.max(0, Math.floor(Number(o.index) || 0));
      const w = WORLDS[world];
      grounded = !w.float && w.kind !== "sky"; runwayCam = grounded ? cam : null;
      if (goal) goal.t = goal.frac;
      py = grounded && !(goal && goal.t > 0.97) ? GROUNDY : restY();
    }
    function setGoal(g) {
      if (!g) { goal = null; return; }
      const f = goalStop(clamp(Number(g.frac) || 0, 0, 1));
      if (!goal) goal = { t: f, frac: f, label: "" };
      goal.frac = f; goal.label = g.label == null ? goal.label : String(g.label);
    }

    // ------------------------------------------------------------------ one frame
    function update(t) {
      let dt = last == null ? 0 : Math.max(0, t - last);
      last = t;
      if (!manual) dt = Math.min(dt, 120);       // a hidden tab does not skip the flight
      clock += dt;
      if (tokensAt === 0 && clock > 350) { tokensAt = 1; const c = JSON.stringify(C); C = readTokens(opts.palette); if (JSON.stringify(C) !== c) { skyFor = ""; Object.keys(sprites).forEach(k => delete sprites[k]); } }   // style.css may load late
      if (card && (card.t += dt) > CARD) card = null;
      shake = Math.max(0, shake - dt / 480);
      const R = reduced();
      if (smoke.length) { smoke.forEach(p => { p.x += p.vx * dt * (move ? 2.6 : 1); p.y += p.vy * dt; p.l -= dt / 850; }); smoke = smoke.filter(p => p.l > 0); }
      if (goal) { goal.t += (goal.frac - goal.t) * (R ? 1 : 1 - Math.exp(-dt / 520)); const q = dt * 0.000012; goal.t += clamp(goal.frac - goal.t, -q, q); if (Math.abs(goal.frac - goal.t) < 0.0002) goal.t = goal.frac; }
      stepRivals(dt);
      const m = move;
      if (m) {
        m.t += dt;
        advance(m);
        if (move === m && !R && (m.struck || m.kind === "fall")) { trail += dt; while (trail > 45) { trail -= 45; if (m.kind === "fall" ? m.t < m.dur * 0.85 : m.t < m.dur) puff(PX - 12, py, 1); } }
      } else if (!grounded) {
        const y = restY(); py = R ? y : py + (y - py) * (1 - Math.exp(-dt / 260)); pitch *= Math.exp(-dt / 120);
      } else if (goal && goal.t > 0.97) grounded = false;
    }
    function draw() {
      const w = WORLDS[world], R = reduced();
      texts = [];
      sox = soy = 0;
      if (shake > 0 && !R) { const q = Math.floor(clock / 34); sox = Math.round((rnd(q, 1, 99) - 0.5) * 7 * shake); soy = Math.round((rnd(q, 2, 99) - 0.5) * 6 * shake); }
      const key = world + seed;
      if (skyFor !== key) { skyBuf = paintSky(world); skyFor = key; }
      F.set(skyBuf);
      drawSpace(w);
      const gt = goal ? goal.t : 0;
      if (w.ceiling) drawCeiling(w);
      if (!w.wisps && w.cloudN > 6) drawClouds(w);
      drawFar(w);
      if (w.clouds && !(w.cloudN > 6 && !w.wisps)) drawClouds(w);
      if (w.ground === "cloud") drawCloudSea(w); else drawGround(w, world);
      if (goal) drawGoal(w, gt);
      drawMountains(w, gt);
      if (goal) goalFlag(gt);
      drawBits(w);
      drawRunway(w);
      drawRivals(w);
      drawSmoke();
      drawMe(w);
      if (label && !move && summit.i === index && !(goal && gt > 0.97)) {
        const g = glyphs(label), lw = g ? textW(g, LK) : label.length * 5 * LK;
        text(label, clamp(summit.x + 1, Math.max(lw / 2 + 3, PX + 24 + lw / 2), W - rulerW - lw / 2 - 4), clamp(summit.y - 3 - 7 * LK, LABEL_MIN, H - 12), P(C.text), LK, "center", 1, true);
      }
      if (move && move.kind === "fly" && move.change && move.ct > 0 && move.ct < 1 && !R) { if (move.ct > 0.3) groundTex(move.next); drawCover(move); drawMe(w, 1); }            // the plane stays in view
      if (move && move.kind === "fall" && move.jump && !R) {                          // speed lines hide the jump back
        const a = 1 - Math.abs(move.t / move.dur - 0.5) * 3.2, c = P(w.haze);
        if (a > 0) for (let y = 0; y < H; y++) { const n = n1(y / 5, Math.floor(clock / 40)); if (n < a * 1.15) for (let x = 0; x < W; x++) F[y * W + x] = over(F[y * W + x], c, Math.min(0.9, a)); }
        if (a > 0) drawMe(w, 1);
      }
      drawCard();
      if (good) ctx.putImageData(img, 0, 0);
      else if (ctx && ctx.putImageData && img) ctx.putImageData(img, 0, 0);
      if (texts.length && ctx && ctx.fillText) texts.forEach(q => {
        ctx.save(); ctx.globalAlpha = q[6]; ctx.font = q[4] + "px VT323, ui-monospace, monospace"; ctx.textAlign = q[5]; ctx.textBaseline = "top";
        ctx.fillStyle = C.bg; [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]].forEach(d => ctx.fillText(q[0], q[1] + d[0], q[2] - 2 + d[1])); ctx.fillStyle = "rgb(" + (q[3] & 255) + "," + (q[3] >> 8 & 255) + "," + (q[3] >> 16 & 255) + ")"; ctx.fillText(q[0], q[1], q[2] - 2); ctx.restore();
      });
      if (!move) prewarm();
    }
    function prewarm() {                         // while cruising, paint one picture per frame that the next flight will need
      for (let k = 0; k <= FAR; k++) {
        const sp = specOf(index + k), list = k === 0 ? [0, 1] : [k, k + 1 <= FAR ? k + 1 : k];
        for (const z of list) if (!sp.mips[z]) { sp.mips[z] = raster(sp, M * SIZES[z]); return; }
      }
    }
    function step(t) {
      t = Number(t) || 0;
      if (manual) { update(t); draw(); return; }
      safely(() => update(t));
      safely(draw);
    }
    const loop = t => { if (dead) return; raf = root.requestAnimationFrame(loop); step(t); };

    const scene = {
      step, reset, fly, finish, fallBack, setRivals, setGoal,
      setHeights(fn) { heightFn = typeof fn === "function" ? fn : null; },
      // How many ft I am above (+) or below (-) the summit the plane waits for next: it then waits above or below it in the picture too.
      // Call it right before fly(), for the mountain after that flight. null: always the same height (the race).
      setCruise(ft) { spare = ft == null || !isFinite(ft) ? null : Number(ft); },
      setLabel(t) { label = t == null ? "" : String(t); },
      stop() { dead = true; if (raf && root.cancelAnimationFrame) root.cancelAnimationFrame(raf); raf = 0; if (!manual && root.document && root.document.removeEventListener) root.document.removeEventListener("visibilitychange", onHide); },
      get index() { return index; }, get world() { return world; }, get busy() { return !!move; },
      get plane() { return { x: PX, y: py, pitch }; },
      get others() { return rivals.map(r => ({ key: r.key, x: r.x, y: r.yy == null ? r.y : r.yy })); },
      clearance() {                              // for tests: empty pixels between the plane and the mountain below it (negative = overlap)
        let best = 1e9; const w = WORLDS[world];
        for (let i = Math.max(0, Math.floor(cam)); i <= Math.floor(cam) + 2; i++) {
          const q = place(i, cam); if (q.w <= 0) continue;
          const sp = specOf(i), g = mip(sp, 1);
          for (let x = PX - 19; x <= PX + 13; x++) { const u = Math.round((x - q.x) / q.s + sp.off * M) + g.ox; if (u >= 0 && u < g.w && g.prof[u]) best = Math.min(best, HY + (E - liftOf(w) - g.prof[u]) * q.s + curveLift(w, q.x) - (py + 9)); }
        }
        return best;
      },
      look: i => mip(specOf(i), 1),              // for tests: the picture of mountain i at full size
      overlap() {                                // for tests: pixels of my plane, as drawn last, on the rock and on the flag of the mountains around it
        const n = { rock: 0, flag: 0, faded: drawn.some(m => m.gone > 0) };
        blit(sprite("me", mine(), 0, 0, 0, 0), PX + sox, py + soy, pitch, 1, (X, Y) => drawn.forEach(m => {
          const sx = Math.floor((X + 0.5 - m.xm) / m.r + m.g.ox), sy = Math.floor((Y + 0.5 - m.yb) / m.r + m.g.oy), f = m.flag;
          if (sx >= 0 && sy >= 0 && sx < m.g.w && sy < m.g.h && m.g.d[sy * m.g.w + sx]) n.rock++;
          if (f && X >= f[0] && X < f[0] + (Y < f[1] + 4 ? 8 : 1) && Y >= f[1] && Y < f[1] + f[2]) n.flag++;
        }));
        return n;
      },
      w: W, h: H
    };
    reset({ index: opts.index });
    if (opts.goal) setGoal(opts.goal);
    if (!manual && root.requestAnimationFrame) raf = root.requestAnimationFrame(loop);
    if (!manual && root.document && root.document.addEventListener) root.document.addEventListener("visibilitychange", onHide);
    return scene;
  }

  root.SCENERY = { WORLDS, journey, mountain, create };
})();
