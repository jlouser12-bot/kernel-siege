# dress.js: ground dressing for skies 4 to 7 (brief 2 of plans/next-round)

Thread "Dress the upper skies". Written 2026-12-30 about 16:00 ET against the mirror at build 99. Switch `HELD.dress`, hand over OFF.
SECRET from Josh: everything about skies 6 and 7 (files with SECRET in the name). He is shown skies 4 and 5 only.

## What he will notice (skies 4 and 5 only may be told)
- Sky 4, crystal heights: still pools in pebble banks, wind-worn ring stones with a hole through them, heather mounds, arching bellstalks, glass ferns.
- Sky 5, frost crown: tall snow-laden firs, wind-shaped snow drifts, patches of bare ice with reeds round them, snowy bushes, fallen logs, frost ferns.
- Sky 6 (secret): paved court fragments, fallen column drums and blocks, broken gates, dark cypresses, moss and plume grass.
- Sky 7 (secret): basalt column organs and hexagon plates, scorched ground, cinder mounds, dead snags, fireweed and ash grass.
- Nothing can be mined, bumped into or collected. It is scenery only. No ore-like veins, nuggets or glints, no glow beyond the game's own night light on plants.

## To merge
1. Copy `dress.js` to the game folder. md5 is at the end of this file.
2. index.html: add `<script src="dress.js?v=NN"></script>` right after the ember-end.js tag (before feats.js). It must load after world.js, core.js, post.js, ruins*.js and ember*.js.
3. index.html HELD line: add `dress: 0`.
4. No other file is changed. No save keys, no ids, no colliders, no stations, no nodes.

## How it works (short)
- One IIFE. Returns at once unless `HELD.dress` is on, so with the switch off there is no global and no mesh (tested).
- Waits for the first weld and cull pass (`CULL.ran`). Then, one island at a time, nearest first, within 200 m, over four frames: build the kit for that sky once, survey what stands on the island, lay pieces out in free space, then repaint the ground under patches and add two meshes (stone on MAT.land, plants on an own swaying material). Both are children of `isl.group`, `userData.dress = 1`, `castShadow = false`.
- It only dresses islands whose key starts with ruin, ember, frost or crest, that are in his world and shown. Home, skies 1 to 3 and sky 8 are never touched.
- Ground repaint changes only top-facing vertex colours of the island's own land mesh (normal.y at least .62) and hides or tints grass tufts under hard patches. `DRESS.redo()` or a drop restores both exactly (tested: zero values differ).
- It rebuilds an island if stations or colliders on it change (he builds something), so pieces never sit inside a new machine.
- The keeper: it reads the lowest draw and triangle count of recent frames and pulls its own view distance in (down to about 46 m stone, 21 m plants) when a view is over `DRESS.maxCalls` 238 or `DRESS.maxTris` 740k, and lets it back out when there is room. Normal distances are 210 m stone, 95 m plants.
- A new sky is dressed by adding one entry to `DRESS.themes` (key test and a lay function) and `DRESS.kits` (shapes). `DRESS.stats()` gives counts and the slowest build step.

## Cost (Lightest, 1280x720, lowest of 8 frames, off then on)
Home, all six tour views: exactly the same off and on (928k/294, 751k/248, 802k/239, 889k/280, 921k/294, 922k/305).
Skies 1 to 3 and the views near home: same within 2k triangles and 1 draw.

Skies 4 and 5 (joshsave11, tests/ctour.js). Measured on the version just before the keeper was made quicker, so these are the worse case:

| spot | off | on | change |
|---|---|---|---|
| i6 | 466k/183 | 467k/185 | +0k/+2 |
| i7 | 694k/271 | 695k/273 | +0k/+2 (already over 240 when off) |
| i8 | 439k/226 | 451k/229 | +11k/+3 |
| i9 | 304k/190 | 316k/193 | +11k/+3 |
| i12 | 306k/196 | 309k/199 | +2k/+3 |
| i21 | 93k/59 | 95k/61 | +2k/+2 |
| i30 | 158k/87 | 170k/89 | +11k/+2 |
| i36 | 107k/66 | 109k/68 | +2k/+2 |
| i39 | 313k/142 | 340k/150 | +27k/+8 |
| i40 | 404k/245 | 467k/266 | +62k/+21 (already over 240 when off; the keeper had not settled in this run, see below) |
| i42-late | 211k/128 | 219k/131 | +7k/+3 |
| i49 | 302k/151 | 331k/156 | +28k/+5 |
| i58 | 159k/66 | 178k/68 | +19k/+2 |
| i65 | 892k/292 | 911k/298 | +19k/+6 (already over both limits when off) |
| i97 | 763k/222 | 767k/223 | +3k/+1 |

Skies 6 and 7 (morn-j2, tests/ctour2.js, final version, 150 frames of settling per spot): see tests/cost-sky6-7-SECRET.md. Summary: every view that was under 750k/240 when off stays under it, except j66 (240 off, 244 on). j75 was 347 draws off and is 358 on. Largest rise in any view: +69k triangles, +20 draws (j93, 191 to 211 draws, about ten dressed islands in view).

Per island: 2 draws; 1k to 23k triangles, the biggest islands up to about 35k (cap `min(46000, 9000 + R * 2600)`).

Honest reading against the brief's budget: the per-island rule (+2 draws, +60k) holds. The per-view rule (750k/240) holds wherever the view was under it before, bar j66 by 4 draws. Views that were already over the limit before my work stay over, by 2 to 11 draws more, because the island he stands on and its near neighbours keep their dressing. If that is not acceptable, lower the keeper floor (`.22` in the keeper line) or `DRESS.maxCalls`.

## Tested (all headless, software drawing, on copies of his saves)
- tests/own.js, switch off: no `DRESS` global, 0 dress meshes, no errors. Switch on (builds 97 and 99; on 99 also with moods and isles on): islands dressed, no shadows cast, no colliders added (same count before and after), no save keys, nothing on other skies, drop restores every ground colour, rebuild gives the same result again.
- Gate tests s70, s38, s4, s33, s37: identical output off and on. s45 (random play bot) differs between any two runs, also off against off, so it proves nothing either way; no errors in it.
- Road bots from ember/tests-all (e1, n1, s1, d1, n2, x7, y7, w7, g7, m0): all finish with the same results off and on, `errs: []`. Only the order of two low-stock toasts differed. These ran on the first-pass version; the second pass changed shapes and counts only, not placement rules.
- Pictures at Lightest: day, night, with him in frame, close up, and one sheet without colour (shapes still read).

## NOT checked
- His Xbox: frame rate, and how long a build step takes there. In the slow test machine the slowest single step was 16 to 63 ms (one island takes four such frames, then nothing until the next island). If he feels a hitch when arriving at a new sky, raise the split (more steps) or lower `DRESS.reach`.
- Memory on the console. About 200k to 330k triangles of dressing are kept at most (30 islands, `DRESS.keep`).
- The final keeper version was only counted on skies 6 and 7; the sky 4 and 5 table above is from the version before.
- The road bots were not rerun after the second pass or on build 99.
- Play by hand. Nothing here was walked by a person.

## Pictures
- pending/dress-sky4-before-after.jpg, dress-sky5-before-after.jpg, dress-sky5-night-before-after.jpg: for Josh's card.
- pending/dress-SECRET-sky6-7-before-after.jpg, dress-SECRET-sky6-7-night.jpg: coordinator's check only.
- dress/pictures/first-pass and second-pass: both sets, the grey check, and one sheet with moods and isles on as well.
- Known weak spots, my own view: the ruins cypress is a plain dark spindle; ember dressing is the quietest of the four (cinders and snags are small against that ground); the dark streaks in the sky over crystal islands are not mine (they are there with the switch off).

## Second pass (what changed after my own first pictures)
Frost reeds read as grey spears: shorter, paler, bigger white plumes, fewer. Bellstalks too big: about 0.7 size. Violet colour wash on sky 4 was a flat blotch: much fainter. Pools appeared on only 4 islands: they need less room now. Tall pieces were almost never placed: they are placed first now. Too many draws in busy views: shorter view distances and the keeper.

## md5
08c267b0f13c66a3940673271e61d3e9  dress.js (470 lines, 76914 bytes)
