# Hero look (brief 3), switch HELD.herolook, handed over OFF

Base: the mirror at build 98 (its hero.js is still build 97's, md5 739f5d4e). New hero.js md5 a03b2e44c345ff8a0a6c1e18a0a02c60 (scarf second pass, 20:25 UTC Dec 30; replaces c87f8d83). Whole file, replaces hero.js. No other file changes, no patches, no save keys, same script tag position.

## What the switch does
hero.js now holds two builds behind one `if (window.HELD && HELD.herolook)`, read once at load.
- 0 or missing: the first block, which is build 97's hero.js unchanged line for line.
- 1: the second block. Same bones, same names (hero.pos, body, hips, torso, pack, head, aL/aR(.low), lL/lR(.low/.foot), pick, wings, scarf, animate, FOLD, WING_COLORS, setWingColor, setPlume, ignite, foldedWings, plume, feather, WM, setGear, packTiers, packPicks, pickLevels, light). Wings, colours, dive, glide, banking and camera code are copied unchanged.
To stage: add `herolook: 0` to the HELD line in index.html. Josh's yes flips it to 1.

## What is new with it on
1. Body is ONE skinned mesh (hero.skin) on the same Groups used as bones. Sleeves and trouser legs are single tubes that bend at elbow and knee; shaped coat with hem, placket, buttons, buckle; mitten hands with thumbs; boots with cuffs, toe caps and soles; brows, eye glints, smile, cheeks; eyes look into turns (hero.eyes); blink is a lid bone (hero.lidB), hero.lids is now an empty list.
2. Scarf is cloth: two tails, five points wide (the long one 30 cm across with a rounded end), a fuller two-roll wrap at the neck, held out a little to his right and behind when he stands so it shows beside the folded wings, lifted off his back in the air so it rides above the open wings, simulated in a frame that travels with him, kept off his head, chest and folded wings, and above the wings when they are open. One mesh. hero.scarves is now ONE entry {p: [], g: spare geometry, m: mesh}, so after.js's wear() and the files that hide s.m still work; the cloth already has uv (v along the length) and keeps material.color as the scarf red.
3. Motion: take-off starts folded and pushes off (visual only, the jump itself is untouched), landings give at the knees in proportion to the fall, speeding up and braking tip him, standing still he rests on one leg, looks about and now and then up at the sky.
Hidden plain copies of the left boot (on lL.low, lL.foot) and the yoke (on hero.pack) exist only so previews.js's show() and packAt() still have something to clone; visible = false, never drawn in the game.

## Cost (Lightest, joshsave11, lowest of 8 frames)
| | off | on |
|---|---|---|
| Hero pieces drawn | 23 | 9 |
| Hero triangles | 18,156 | 17,702 |
| Home n (m.js) | 928k/294, avg 1108k/403 | 928k/280, avg 1108k/382 |
| Home s | 752k/239, avg 957k/361 | 752k/225, avg 956k/340 |
| Home e | 807k/238, avg 997k/353 | 807k/224, avg 997k/332 |
| Home w | 889k/277, avg 1073k/390 | 888k/263, avg 1073k/369 |
So 14 fewer draws on a plain frame and 21 fewer on average (the shadow pass saves again). Shader programs: 73 against 70 (skinned body, its shadow version, the cloth); all three are made on the first frame because he is always drawn.

## Tests (th.js = t2.js plus TAG and ONLY; HT='{"herolook":1}' switches it on)
- On: s70 clean (704 menus), s45 clean (no errors, no NaN), s38, s4, s37 clean, s33 same output as off. Off: s70, s45 clean.
- Griffin g19 clean; g21, g22 give the same result off and on (their STOPPED line and the NaN bounding box warning are there with the switch off too). g20 needs its own driver (PONLY), not run. g23 same as off.
- tests/hp.js: picture strips (stand, walk, run, jump, land, glide, bank, dive, idle, mine) and the cost count. tests/hv.js: menu picture sources, riding pose, every wing colour and the fiery wings (no errors).
- Rebuild from parts: src/build.py (takes build 97's hero.js plus src/frag_*.js).

## Pictures (pending/)
herolook-before-after-standing.png, herolook-before-after-running.png, herolook-before-after-gliding.png. No secret content in them.

## Not checked
Nothing on the Xbox. Riding Skye for real with the new body was checked at 20:15 UTC (mounted with D-pad left on a grown Skye, flew, no errors, sits right). The scarf patterns from after.js (only that its code path has what it needs). The glide landing strip in hp.js drops him past the island edge, so the landing was judged from the jump strip.


Second pass numbers (Lightest, joshsave11): hero 9 draws, 18,106 triangles (old body 23 draws, 18,156). Re-run with the switch on after the scarf change: s70 clean (704), s45 clean, s38 ran, hv.js clean, g19 clean.

## Shaders made before play (third hand-over, 21:35 UTC Dec 30)
hero.js md5 12ed9c138f3082db01b65fa3a4f1a83b (replaces a03b2e44). One change: on the third frame of the title screen one shadow frame is drawn early into a 4 pixel scrap (shadowWarm), so the skinned shadow shader exists before he can move. His colour shaders were already made on the first frame. Counted with tests in skyelook/tests (pc.js on joshsave11, pc2.js on a copy where Skye has not hatched): with the switch on, no step of play makes a shader that the game with the switch off does not also make there.
