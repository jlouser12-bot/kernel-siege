# madeit: show off what he just made (brief 2)
Built on build 105, moved onto the build 107 mirror and rechecked there (s70, s37, s4, own test, pe.js: 112 programs at title and end). s45, s38, s33 were run on 105 only. LIVE item: switch goes in at 1.

## Files
- made.js (new, md5 9e78026573452135e4f4be8415686e3c). Touches no other file.

## Patches (index.html only)
1. HELD line: add `madeit: 1` next to `skyeflies: 1`.
2. Script tag right before saving.js (after news.js, qol.js, after.js, audio.js): `<script src="made.js?v=NNN"></script>`

## News line (suggestion)
"Leave the workbench after making something and you hold it up for a moment. Move to skip."

## What it does
- Wraps craft(). When no menu is open and he stands quietly, one moment of 2.1 to 2.9 s: right hand up, the thing turns once, a soft band of light slides over it, he looks at it then at you, then it goes where it belongs (grip, wings, back, feet, belt, its place in the yard, Skye if close; lines and great works roll into a plan for his belt).
- Several made in one visit: the most valuable in his hand, up to four small around it, one moment.
- Any stick, button, trigger or key ends it (fade 0.16 s) and works on the same press. Never in the air, gliding, riding, or during casket, hoist, gate or lens scenes. If he moves off it is dropped, never shown later.
- Hoist, gate, lens, organ, mill and other own-scene works: only the rolled plan. n_cable7 (Frost mast): nothing.
- Fanfare volume follows size (.4 to 1).
- At night his lantern light (hero.light position only) is moved in front of him and put back after.
- Switch 0: madeit is null, no mesh, no tick, no wrap. No save keys either way.

## Cost
- Two meshes, fixed size (19,800 corners each), made at load, drawn as specks on the title, hidden otherwise. MAT.prop, no new shader.
- While it lasts: lowest frame +0 to +2 draws, up to about 5k triangles (10k with shadow). Otherwise 0. About 30 KB a frame uploaded while it plays (light band).

## Tests (joshsave12, all clean)
- s70 no errors, s37 [], s4 and s33 identical with the switch off and on, s45 and s38 ran without errors.
- crash/tests/pe.js: madeInPlay [], 103 programs at title and end.
- tests/made_t.js: off = nothing; 18 things over all tabs, three at once = one moment, skip by stick, jump, trigger and look within .17 s, B still held does not skip it, field craft, in the air = nothing, Skye close, joints and lantern back to rest.
- tests/made_pe.js: no shader or texture made by a moment (same counts as a control run without it).
- Both heroes (herolook 0 and 1), day and night. Pictures: pending/made-it-play-camera.png, pending/made-it-strips.png

## Not checked
- The Xbox. Sound by ear. The first time a field craft shows something nobody previewed, its shape is worked out then: usually a few ms, worst seen 37 ms here (pack tiers).
