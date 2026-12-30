# minefeel.js: breaking rock feels heavier (brief P1). HELD, for Josh's own yes
Name: HELD.minefeel. Base: build 88 (feats.js 98b69acf, folds on). md5 051bf0ecd2c0509c74ab71e732971ac3.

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
