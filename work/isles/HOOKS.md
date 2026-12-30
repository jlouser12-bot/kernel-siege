# isles.js: the view while flying (brief 4, switch HELD.isles)

UPDATE 15:35 ET Dec 30 (coordinator's ask): islands below y 75 that are not `solo` (the home island, its neighbours, the reefs and the low far islands) now get the new body and NO hanging pieces, so they carry exactly the triangles they carry today. Home with tests/m.js, off then on, run twice with the same result: n 928k/294 and 928k/294, s 752k/239 and 752k/239, e 807k/238 and 807k/238, w 889k/277 and 884k/276. New md5 c6342807b8df1b8b649fef7b629af895. Island bodies in the whole world are now 628,600 to 649,036 triangles (+3.3 percent, all of it from y 75 up and the Far Light). Rechecked on this file with the switch on: ig.js checksum 3813872337 (same as off), s70 704 menus no errors, s45 clean, s38 identical to off. The two wide views of home taken from far outside it (iv5.js: from below 858k off and 862k on, from the side 696k and 706k) still differ by a few thousand, because higher islands with their pieces are in those frames; the m.js tour, which is the plan's budget, is level. The home rows in the table below are from before this change.

Built on the build 97 mirror, 2026-12-30 afternoon. One new file, no patch to any shared file except the script tag and the HELD line.

## What it does
Every island's sides and underside are rebuilt inside the island's own mesh at load:
- a turf (or snow) lip that laps over the rim, with a shaded undercut beneath it;
- three stacked rock tiers with level ceilings, soft strata bands, split columns, a root of broken rock;
- moss, dust or snow painted on what faces up, a dark seam under each shelf;
- a few hanging pieces merged into the same mesh: roots (skies 1 to 3), crystal shards (sky 4), icicles (sky 5), cut blocks (sky 6), nothing (sky 7), shards (sky 8), and one to four small turf-capped crumbs low beside the root;
- rock colour per sky (FLAV table at the top of the file; picked by island height with the same bands world.js uses, or by `isl.flavour` if set).

## What it does not touch
- No vertex at or above the rim moves, and those keep their normals. One colour-only change above the rim: the rounded shoulder (upper half, t over 0.9, normal.y at most 0.62), bare rock before, is tinted with the island's own top colour.
- The height map the game walks on is made by makeIsland before this file runs. Check: tests/ig.js samples groundAt and each island's own map at 288,626 points; checksum identical off and on (joshsave11 3813872337, morn-j2 1118325108).
- No new mesh, material, draw call, tick, save key or text. Island positions, sizes, outline(), cables untouched.
- With HELD.isles 0 or missing the file returns at its first line (`isleLook` is null).

## Wiring
1. Script tag directly after world.js (before hero.js): `<script src="isles.js?v=NN"></script>`. It must be early: it reworks the islands world.js made, then wraps `makeIsland` so islands made by later files (ruins.js, ember.js, far.js, a new sky) are reworked in a microtask when that file has finished. Do NOT put it late in the list: see "Found on the way".
2. HELD line in index.html: add `isles: 0` (1 to switch on).
Nothing else. No patch to world.js was needed.

## Joins with other threads
- dress.js (brief 2): agreed by message. It repaints top colours during play after the first weld, only on normal.y >= 0.62, and restores them; isles.js reads the plain top colours at load. No call between the two files. Its meshes are children of isl.group with userData.dress; isles.js only ever takes isl.group.children[0] at the moment the island is made, which is the land mesh.
- New sky layer: told. Islands made with makeIsland are picked up. `isl.flavour = 'frost'` (or any FLAV key) set in the same script picks the rock; or add an entry to `isleLook.FLAV`.
- post.js: new BufferAttributes are created (version 0, non-indexed), so weld() still welds every island. Not checked by me beyond the tests passing; WELD.n could be compared off and on if in doubt.

## Cost (Lightest, 1280 x 720, joshsave11, lowest of 4 frames, tests/iv3.js; off then on)
Island bodies in the whole world: 628,600 to 658,846 triangles (+4.8 percent; the brief allows +15 per island). Draw calls: no change (differences of 1 to 3 below are frame-to-frame noise in both directions).

| View | Off | On |
|---|---|---|
| home, tests/m.js n | 928k/294 | 933k/294 |
| home s | 752k/239 | 754k/239 |
| home e | 807k/238 | 810k/238 |
| home w | 889k/277 | 887k/276 |
| home from below | 858k/358 | 868k/358 |
| home from the side | 696k/358 | 703k/358 |
| reef side | 266k/143 | 270k/143 |
| storm belt side | 231k/135 | 233k/135 |
| sky 4 glide | 329k/174 | 333k/174 |
| sky 4 close | 262k/148 | 265k/148 |
| glide down from sky 4 | 555k/203 | 562k/201 |
| under sky 5 | 143k/121 | 144k/121 |
| sky 5 side | 424k/251 | 430k/251 |
| sky 5 close | 325k/213 | 329k/213 |
| far views 1 to 6 | 735k/259, 166k/63, 434k/226, 412k/186, 460k/191, 756k/265 | 738k/258, 171k/63, 440k/226, 419k/186, 469k/191, 767k/263 |
| sky 6, 7, 8, Far Light (morn-j2) | 556k/264, 532k/282, 326k/160, 68k/60 | 554k/262, 536k/281, 329k/160, 69k/60 |

FIXED IN THE UPDATE AT THE TOP. As first handed over: the plan says home gets no more triangles. Home views gain 2k to 10k (about 0.5 to 1 percent), zero draw calls. The steady frames thread has the table and can send it back; the cheap fix would be to drop the hanging pieces on the home island and its neighbours.

Load time: the rework took 0.9 to 1.1 s for all 144 islands in the test machine's software browser, against roughly 60 ms per island that makeIsland itself takes there (so about a sixth on top of island building). One-off at load, nothing per frame. NOT measured on the Xbox.

## Tests (all on the final file, md5 below)
- tests/ig.js: walkable ground identical, off and on, two saves (see above).
- s70 (704 menus, no errors), s45 (no NaN, no falls, no errors), s38 (output identical off and on), s33 and s37 (identical off and on), s4 (no errors; its pack numbers differ run to run with the switch off as well, so it cannot show a difference).
- tests/att.js lists things sitting against an island's side or underside; three spots looked at before and after, nothing left floating.
- Run: `cd tests && HT='{"isles":1}' SAVE=joshsave11.json node t2.js ig.js` (t2.js reads HELD_TEST from HT). Pictures: `node t2.js iv3.js 1280 720` (iv4.js for the later skies with morn-j2.json), then pair.py.

## Quality bar, line by line
1. Pictures at his level: yes, Lightest 1280 x 720, his newest save; 26 before and after pairs, day, dusk and night.
2. Side by side: every picture is a before and after pair of the same view.
3. Shape: smooth shading throughout (one shared normal per corner, no crease); no boxes except the small cut blocks of sky 6, which are meant to be cut stone. Faces do not overlap: hanging pieces start inside the body.
4. Motion: none. Nothing moves.
5. Reads without colour: scenery only, nothing to tell apart.
6. Screen text: none.
7. Second pass done twice. Weakest three after the first: a zigzag quilt pattern on the rock bands (fixed: wider, softer bands, no crease), loose rocks that looked like pills and then like marker arrows (now small turf-capped crumbs, fewer), bodies that had lost a third of their depth and far frost islands that faded into the sky (deepened, frost rock darkened). Still the weakest today: the crumbs are simple shapes; the strata edges are a little wavy where the mesh is coarse; small step islands (R under 4) change little.

## Not done
- Far tops (brief item 3): looked at six far views; trees and landmarks already read at distance on build 97, so nothing was added and post.js cull rules were left alone.
- Still water (brief item 4): the home pond already has depth shading and a foam shore in its shader, and home is off limits this round. Nothing done.
- Nothing ran on the Xbox.

## Found on the way (not mine to fix)
- qol.js line 240 reads `state` inside a loop that can start before main.js has run. With a slow script between qol.js and main.js (my first placement of isles.js, about 3 s) the page showed "The game could not start. state is not defined (qol.js:240)" over a game that was in fact running. A slow connection could do the same on the live build. A `typeof state === 'undefined'` guard there would close it.
- On morn-j2 an island at about (150, 226, -327) shows grass with no body, with the switch off as well.

## Files
- isles.js, md5 c6342807b8df1b8b649fef7b629af895, 20 KB
- tests/: ig.js, iv.js (shot body), iv3.js, iv4.js (view lists), att.js, pair.py, t2.js, cost-a.txt, cost-b.txt
- pictures/ (coordinator): home, home-side, reef, belt, steps, night, glide-down, far1 to far6, far-dusk, and SECRET-skies-6-to-8-before-after.jpg (not for Josh)
- pending/ (skies 4 and 5, fit for Josh's card): isles-glide-before-after.jpg, isles-glide-dusk-before-after.jpg, isles-frost-under-before-after.jpg, isles-frost-under-dusk-before-after.jpg, isles-frost-side-before-after.jpg, isles-frost-close-before-after.jpg, isles-crest-close-before-after.jpg, isles-far-before-after.jpg
