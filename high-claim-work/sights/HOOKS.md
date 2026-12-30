# sights.js (brief E1), handed over 30 Dec, 03:2x ET. Base: build 90.

Three rare sights that come to him. No messages, rewards, buttons or pushing. SECRET from Josh: at most say he may notice something in the sky.
- `wanderer`: a very old turtle with a garden on its shell, a young one following.
- `cranes`: nine. They fall in beside him while he glides (about 34 s) and peel away; on the ground they cross in a V.
- `river`: 64 lantern jellies at night, parting around him.

## Merge
1. New file sights.js (md5 d1cd7520ece70ea25a64d67fd86e4255), script tag right after firsthour.js, before main.js.
2. sights.patch (md5 f975f86e61186656ea1675166e5aa9cf): audio.js (3 cues, their LIFT and GAP), griffin.js (Skye looks at what passes), index.html (HELD.sights: 1 and the tag). Applied cleanly to the mirror of 90.
3. mill-fix/mill-loop.patch: separate, a fault already in live 90 (see my earlier message). Not part of this piece.
Switch: HELD.sights. At 0: `sights` is null, no meshes, no save key.
Save key, additive: S.sights = { last, at }. A save written after a sight loads in 90 without this piece (with the mill fix in, because of that fault).
Test hooks: sights.begin('wanderer' | 'cranes' | 'river', besideHim), sights.end(), sights.due, sights.err, sights.on.

## Checked
| What | Result | Build |
|---|---|---|
| Timing, 20 simulated hours | 65 sights; first at 4.6 to 5.9 min, gaps 15.9 to 21.7 min, no repeats, none begun in a menu or while mining, 0 inside an island | 88 |
| Timing again, 10 simulated hours | 32 sights; first at 3.8 and 4.5 min, gaps 15.7 to 22.6 min, same zeros | 90 |
| Triangles / draw calls while present | turtles 23,751 / 2, cranes 10,494 / 1, river 20,480 / 1; nothing drawn between sights | 90 |
| CPU on the test machine | a step 0.009 to 0.054 ms; route planning in slices, worst 3 ms on 88, 4.6 and 9 ms on 90 with four tests running at once | 88, 90 |
| Built at load | 159 ms on the test machine (measured before the last trims) | 88 |
| Routes | found for all three at 16 places, home to the quiet sky | 88 |
| He flies at them | turtle fades out before 15 m; a jelly fades under 2.4 m; carried off ends it and hides all | 90 |
| Switch off | null, 0 meshes, no save key | 90 |
| s70, s45 | no errors | 90 |
| With the mill fix: s70, cost, load test | clean; s33 output identical to live 90 | 90 |
s38 on 90: see the last line of this file.

## Quality bar
1. Pictures at Lightest, 1280x720, in pending/: sights-close.jpg (studio view), sights-turtle-strip-day.jpg (him in frame), sights-turtle-strip-night-sky5.jpg, sights-cranes-strip-sky5.jpg, sights-cranes-beside-him-night.jpg, sights-lights-strip-night.jpg, sights-lights-strip-night-sky5.jpg. The close-ups and the turtle day strip are from build 90, the rest from 89 with the same sights.js.
2. Beside base2-yard.png and outpost-landing.png: that comparison is for your looks check.
3. Shape: each reads by outline alone (shell with trees, long neck and trailing legs, bell with ribbons).
4. Motion: the strips are six frames each (the night glide is four). Slow strokes, no curls.
5. Without color: sights-grey.jpg.
6. Screen text: none.
7. Second pass. Weakest three at first: the turtle flew so high he saw only its belly; the cranes peeled away behind the camera; the V was too wide and one bird touched an island. Fixed: lower path leaning toward him; they match his speed and bank off in view; tighter V, more clearance. First set: pending/sights-first-pass/.
Still weakest: from the ground the cranes are small for most of the crossing, and a tree can hide a sight if he stands under one.

## Not checked
Xbox frame rate. Nobody has listened to the three sounds. Cranes and river strips were not retaken on 90.
With both patches in, s38 on 90 is identical to live 90 (run at 03:2x ET).
