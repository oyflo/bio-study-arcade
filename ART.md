# Art + sound contract (Krillion-inspired pixel style, original work)

Reference look (krillion.io, studied 2026-12-05): chunky pixel art; VT323 pixel font; bright pixel-cloud day sky
with a soft pixel sun; faint CRT scanlines over everything; title text with a pink/cyan chromatic offset;
deep-navy boxes with 2px cyan borders and hard (no-blur) offset shadows; UPPERCASE letter-spaced labels;
square corners. Do NOT copy its name, logo, krill/fish sprites or text — only the style.
Our theme is the SKY (a Wright-brothers-style biplane flying over mountains), not the ocean.

## Tokens (defined in style.css :root — use these, never hard-code colors)
Old names are kept so existing code still works:
  --bg #0b1526 (page under the sky)  --panel #0d1830  --panel-2 #16294a  --text #e8f1ff  --muted #7d93b8
  --accent #4de3ff (cyan)  --accent-2 #ffd76a (sun yellow)  --accent-3 #ff5d8f (pink)
  --good #6ee7a0  --warn #ffd76a  --bad #ff5d6c  --radius 0px
  --font: system-ui stack (body copy, long answers)   --mono / --pixel: "VT323", ui-monospace, monospace
New:
  --sky-top #4f9fe0  --sky-mid #8cc8f0  --sky-bot #d8eefa  --cloud #ffffff  --cloud-shade #c9e3f5
  --mountain #3b5a7a  --mountain-dark #24405e  --snow #f4f8ff  --grass #5fae6b
  --line 2px (border width)  --shadow 4px 4px 0 #050a14 (hard pixel shadow)

## Shared classes (style.css; any mode may use them)
  .px-panel   navy box, 2px cyan border, hard shadow
  .px-btn     VT323, uppercase, letter-spaced, square, 2px border, hard shadow, pressed = translate(2px,2px)+no shadow
  .px-btn.primary  cyan fill, navy text      .px-btn.danger  pink border
  .px-label   small uppercase letter-spaced VT323 in --muted
  .px-title   big VT323 title with pink/cyan chromatic offset (text-shadow -2px 0 pink, 2px 0 cyan)
  .px-chip    small bordered tag
Body text that is long (questions, answers) stays in --font at >= 16px for readability; headings, labels,
buttons, scores, timers, keys use --pixel. image-rendering: pixelated on any pixel art.

## Sound (sfx.js, loaded before modes) — 8-bit synthesized with WebAudio, no audio files
  window.SFX.play(name)  names: "click" "select" "type" "correct" "great" (big win, 450-500 pts) "wrong"
     "hint" "whoosh" (plane passes) "climb" (rising tone) "crash" (bump) "tick" (timer) "pop" "fanfare" (end of round) "start"
  window.SFX.muted (bool), SFX.toggle(); remembered in localStorage "bio-sfx-muted". A speaker button in the top bar.
  AudioContext is created lazily on the first user gesture; every call is wrapped so it never throws.
  Modes call it guarded:  window.SFX && SFX.play("correct")
  The shell plays "click" for its own buttons (chapter chips, mode cards, home). Modes play their own game sounds
  and should NOT add a generic click to every button (avoid doubled sounds).

## Mountains and worlds (scenery.js, loaded before modes) — one flight scene for the mountain games
  window.SCENERY draws the plane, the mountains and every world, pixel by pixel on a small canvas. No image files.
  Modes never draw on that canvas. They put their text over it in HTML.
  SCENERY.WORLDS[id]             { name, kind: "earth" | "sky" | "space" | "planet", ... } sky bands, haze, rocks, ground, props
  SCENERY.journey(total, seed)   one world id per mountain; more than 30 mountains leave Earth
  SCENERY.mountain(world, i, seed)   { shape, h, ... }; h < 0.75 is a short one
  SCENERY.create(canvas, opts)   a scene with its own loop. Call scene.stop() in the mode's cleanup.
    opts: w, h (448x252 solo, 640x220 race), seed, world, reduced: () => bool, onEvent(name, data)
  scene.fly({ hit, margin, next, done })   flies past exactly one mountain. hit clips it, next is the world after it.
    Events: "hit" and "pass" { index }, "world" { world }. Play sounds and change lives there, not on timers.
    scene.finish() ends the move at once; events and done() still come, once each and in order.
    scene.reset() drops a move without its done().
  scene.setHeights(i => h)       heights that match the game's own numbers: the higher number must look taller than its neighbor
  scene.setCruise(ft)            how far I am above (+) or below (-) the next summit while waiting. Call it before fly(); null = fixed height
  scene.setLabel("1,040 FT")     the sign over the next summit
  HUD zones at 448x252: the top 34 rows stay free of suns, planets and labels, 45% of the width on the left and 25% on the right.
  Colors: the plane, flags, title cards and the Alps' sky use the tokens above. Other worlds keep their own palettes in WORLDS.
    New worlds: 5-tone rocks (at least 2 sets), banded sky, distance fades into `haze`. No gradients, no smooth curves.
  Reduced motion: no shake, bob, streaks or tumble; moves are short slides and worlds change with a plain cut.
