# Home project 3 (the old mill)

SECRET FROM JOSH: what the sails do, the snowman, the pond. Say only that a mill can be built. The pictures in secret/ are not for Josh; pending/old-mill*.png show only the building and are fine to show.
Built and tested on build 88 files with tests/joshsave11.json. One switch, 0 as handed over: HELD.mill.

## Put in
1. index.html: mill.js straight after windorgan.js (index.html.diff). Add mill: 0 to window.HELD.
2. previews.js: one guarded insert at the start of MODELS (previews.js.diff).
3. No other shared file changes. mill.js adds itself to saving.js's list, and wraps UI.open/close/render/input, moveCamera and missingFor at run time.
Needs loaded before it: core, data, world, game, gkit. Global names used: MILL, MILL_ON, YEAR, yearmill.
md5: 73533ea487064f3d961c694561df6448 mill.js

## What it is
- An eight sided timber windmill on the east rim, main local (22.6, 9), sails toward the yard. Three parts under Great works after the organ's last part (or the observatory's if the organ is off). Until the organ is finished it shows only as the unnamed outline on the savings page (tested in all four states; no message names it early).
- One tree at (18, 8) stood in front of the door: it is replanted at (25.2, 17.4) only while the mill stands. If something he built is in the footprint, parts one and three say what to take up first.
- SECRET: whichever sail he stops at the top is the time of year for the whole home sky, until he changes it. Blossom, high summer (home exactly as it is), leaf fall, first snow (needs part three). It rolls out from the mill while the camera watches (9 s, A skips). Heaps to run through, trees that shed when brushed, a snowman in three presses, the pond freezes and he slides, footprints. No ore, coin, speed or travel. Upper skies are untouched.
- How: one extra step in the shaders of MAT land, leaf, plant, grass and prop, skipped while it is high summer. With the switch off the shaders are not touched at all.

## Save keys
S.mill { shown, year, man, manAt, manYaw, seen, heaps, turns, at }, S.seen.mill, S.up.g_mill1 to 3. Switch off: none of it is read or written. The plain build 88 files load a save that has all of it and keep it.

## Prices
| Part | Coin | Bars |
|---|---|---|
| 1 tower | 20,000 | 150 stone, 140 iron, 70 copper |
| 2 sails | 32,000 | 16 glowsilk, 60 star iron, 60 bronze, 12 old gear |
| 3 last sail and cold store | 44,000 | 40 frostwool, 14 glacier, 12 pearl, 24 salt |
96,000 coin in all (observatory 28,000, organ 84,000). On joshsave11 he lacks only stone (34) of the bars.

## Cost at home, Lightest, 1280x720 (same view, everything of the mill hidden and shown)
19,881 triangles in the building. On screen with shadows +20k to +28k triangles, +2 to +3 draw calls in all four times of year from three spots. Snowman 4.3k and heaps 6.2k more, only when there.

## Tests (tests/)
y1 (gated behind the earlier projects, in the way, exact prices, order, stages, pad: X, D-pad, stick, A, B, all four, snowman, ice, footprints, heaps, walkway, coin unchanged): clean. yoff: nothing with the switch off, save data and shaders untouched. yre: finished mill in the snow loads standing (needs a save with it). c2: savings page rows.
Gate on build 88, switch on and off: s70 (704 menus on, 682 off, no errors), s45, s38, s4, s33, s37, no console errors; s33 and s37 identical on and off. s70 and s45 also with a finished mill standing in snow.
After the gate only the pictures on the sail cloth were lifted off the cloth; y1 was run again, clean.

## Quality bar
1 Pictures: pending/old-mill, -close, -yard (him in frame), -night, all setLevel(0,1). 2 Next to the observatory and organ: secret/leaf-fall.png has all three in one view. 3 Chamfered stones, lapped boards, shingles, six materials, footing sunk, grass cleared. 4 Six frames: pending/old-mill-stages.png and secret/roll-out-six-frames.png. 5 Grey: secret/grey.png; every sail differs by picture and by name on screen, snow, heaps and leaves by shape. Blossom and leaf fall look alike in grey from far above; up close petals and leaves differ. 6 Text at the left and lower right edges, gone while it rolls out.
7 Second pass, weakest three: a tree hid the door (replanted), the leaf picture read as a blob and pictures cut into the cloth (redrawn, lifted), autumn was olive and blossom mauve (recoloured). Also trimmed 27k to 20k triangles and dimmed snow near the lantern after dark. The first-pass pictures were overwritten; only the second set is here.
Still weakest: the back of the sails is plain, and some big ground plants stay summer green in the snow.

## Not checked
Sound by ear, frame rate, stick feel and full screen shader cost on the Xbox. The five shaders are bigger, so watch the first load and the first turn of the wheel. y1 is also clean with HELD.dig on. Not tested with HELD.homeground (new home ground): look at the court and trails under the snow if both go live.
