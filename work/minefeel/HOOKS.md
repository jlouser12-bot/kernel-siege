# minefeel.js: breaking rock feels heavier (brief P1). HELD, for Josh's own yes
Name: HELD.minefeel. Base: build 88 (feats.js 98b69acf, folds on). md5 fb990f3b9ccd6b1ca87ecfbbdb5742de (round 2).

## Merge (index.html only, no other shared file)
1. Add `minefeel: 0` to the HELD line.
2. `<script src="minefeel.js?v=NN"></script>` right after feats.js (load order loupe, feats, minefeel).
On his yes: flip to 1, add a news row ("Rocks crack and come apart when you break them, differently in each sky").
Switching off later loses nothing: no save keys, no ids, no catalog rows.

## What it does
Damaged rocks crack from where he struck, pieces work loose and some drop. The breaking blow holds the pick about 0.06 s (pose only, no time added), then the rock's own pieces fall and crumble. Sky 1 lumps, 2 slabs that slide, 3 staves that topple, 4 crystal that snaps, 5 a rind off a core, 6 to 8 their own ways (SECRET). Tunables: MINEFEEL at the top.
A damaged rock no longer shrinks as it is hit; the cracks and lost pieces show the damage instead.
Wraps hitNode, updateMining, spawnChunk. Shapes are cut in small steps as he walks up. A shape not cut in time looks as it does today.

## Checks on build 88, tests/joshsave11.json
- eq0 + eq1 (picks 0 to 10 by every rock type each can break in 14 blows or fewer): blows, frames per rock and pieces identical off and on.
- s70, s38, s33, s37: same output off and on. s45, s4: no errors; small number differences, and s4 differs by the same amounts between two runs with the line OFF (chance). s45 off against off was not repeated.
- On build 87: folds on and off clean (s70, s45, eq1). Pickup time 0.54 s against 0.54 to 0.55 s.
- holes.js: 1,097 of 1,098 pieces closed; one copper piece has a small gap.
- Not run: together with HELD.dig; on the console; sound was not listened to.

## Cost (build 87 copy, Lightest)
Idle: nothing. While mining, extra triangles average 1.0k to 4.2k by rock. OVER THE BRIEF'S +5k FOR A MOMENT on a break: peaks 4.1k to 12.2k (brass 12.2k, pearl 10k, copper 9.2k). Draws +3 to +4. Work: median 0.1 ms a frame, slowest single frame 14 ms (cutting a new shape, software test with other tests running).

## Quality bar
1. Pictures at Lightest, 1280x720, his save: close up, his own view, night, mid-break. Yes.
2. Side by side with base2-yard and outpost-landing: not composed as one picture.
3. Shape: pieces solid, broken faces have grain and bands. On steep edges a piece can overhang for under a second.
4. Motion: pieces fall, hit, settle, crumble.
5. Grey: second-pass/grey.png; told apart by how they break.
6. Screen text: none.
7. Second pass, three weakest fixed: hollow pieces closed; staves stood and slabs hovered, now they topple and lie flat; broken crystal faces flared white, now matte. Sets in first-pass/ and second-pass/. Night glare in the pictures is his lantern and is there with the line off (night-off-on.jpg).

## Tests
Run from a folder with the game in ../game: HELD='{"minefeel":1}' SAVE=joshsave11.json node tm.js eq0.js

## Round 2: nothing new prepared in play (md5 fb990f3b, checked on builds 90 and 92)
- First frame, before the title screen shows: all 8 slots made, prop, crystal and depth materials drawn once shrunk to nothing, chips and dust uploaded. Then, on the title screen, every rock shape within 30 m of where he starts is cut at 5 ms a frame (10 shapes, about 120 frames). Later shapes are still cut on approach at 1.6 ms a frame.
- Count (tests/prog.js), one rock per sky, all 8: this file has 3 programs from the title screen on, never more. The TOTAL still rises in play, but with the line off too: build 90 off 57 at title, 60 in play, 64 to 66 later; on, exactly 3 higher at every step compared (home, second to fifth sky). Skies 6 to 8 were counted with the line on only. So the first-hit programs that remain are the game's own.
- Geometries: pools no longer arrive on the first break. A new rock shape still adds one on approach.
- Load, off and on in turn, 4 each, software drawing: 16.4 s off, 16.8 s on. Runs vary by about 1 s, so read it as roughly half a second or less. Not measured on the console.
- Frame time while mining: no measurable difference; this file's part is 0.3 ms median, 6 ms worst.
- Checks on 90: eq0, eq1 identical; s70, s38, s33, s37 same; s45, s4 no errors, small differences. On 92: eq0 identical, s70 clean, count repeated for skies 1 and 2, pictures looked at.
- If he presses A before the shapes are done, the rest are cut on approach as before. A change of picture level was not tested for new programs.
