# after.js: brief B5, one long goal after the ending (SECRET from Josh)

Status: finished, tested on build 85. Needs no yes from Josh and no HELD switch: it is off until `S.seen.summit`. Do not name it in the news row or in any message. If a row is needed: "Something for after the ending."

## What it is
THE HIGH TOWN (id g_city). After the ending a side note and Maren point to an old chain on the home island's south-west rim. Hauling it brings a round, empty town up from under the cloud. It climbs one sky at a time with him aboard. At each sky one building is paid for in part deliveries and goes up piece by piece; two people move in each time. Each building does something new: inn (sleep, tunes, dancing), harbour (boat race), big wheel (ride), glasshouse (lanterns), weaver (scarf patterns), clock hall (real game time, bell, book of his climb), flower works (sky flowers), wheelhouse (he steers the whole town). Finishes with a festival. No ore, no new roads, no movement button.

## Put it in
1. Copy after.js.
2. index.html: `<script src="after.js?v=NN"></script>` on its own line after qol.js and before audio.js (it must be before main.js).
Nothing else changes in any shared file. md5 3f0d8d114864c1b1e1d803d2d17b069f

Wrapped at run time, only after the ending: groundAt, UI.build, craft, step, clearDist (camera stops at house walls), MAREN[3], the g_city row, feats.models.g_city. If you rename one of those, tell this thread.

## Save
One key `S.town` {st, at, paid, coin, seen, on, free, scarf, pen, races, rides, slept, lan, helm}, plus S.seen.townHint, and S.up.g_city = 1 at the end. Older builds ignore them. Nothing is written before the ending.

## Cost at home, Lightest (change in the whole-frame count, 8 directions)
| State | Triangles | Draw calls |
|---|---|---|
| Before the ending | 0 | 0 |
| Town elsewhere, home view | about 1k (the bell post) | 1 |
| First building, moored at home | 11k to 18k in 3 directions, about 0 in 5 | 3 to 7 |
| Finished, moored at home | 24k to 27k in 3 directions, about 0 in 5 | 5 to 9 |
OVER THE BRIEF: 20k triangles and 5 calls were asked; the three directions that look at the finished town cost more. Part of that is noise from the moving scene (the count of the far copy itself is about 23k in 3 calls). It only applies if he parks the finished town at home. Aboard and close it is about 105k, away from the home islands, where the rest of the frame is about 0.6M lighter than at home.

## Hours to finish (estimate, not measured)
50,000 coin; 216 road-end ore at 4 a rock = 54 rocks across ten road ends, about 50 min with the flying; about 110 rocks of high-sky ore at 20 to 25 s each, about 40 min; coin from surplus bars (starmetal sells at 700, his lifetime rate is 1,900 an hour in all), 45 to 90 min; trips, buildings and people about 30 min. About 3 hours, likely range 2.5 to 4.5. Old ores come from the drills. His stock when he reaches the ending is the big unknown.

## Checks (joshsave11, build 85 plus after.js)
- real.js, real save not at the ending: no meshes, stations, save keys, text or row change after 20 s and at the rim. PASS
- f2.js: all eight buildings: part payment, reload half built, finish, reload, cast off with him aboard. PASS
- f1.js: hint, chain, rise, dock. h2.js: bell from home, plank walked with the stick, fall, reload in mid trip (lands docked), bundle carried. PASS
- h1.js: every menu with the controller, sleep, book, lanterns, scarf. p5, p6: wheel, race, helm, islands stop the town, reload while steering free. PASS
- cam.js: 96 camera angles from every doorway, his view never blocked by a wall. PASS
- s70 748 menus no errors; s45 no errors; both also with the town present. s4, s33, s37, s38 identical to unmodified 85.
- NOT checked: the Xbox itself (frame rate aboard, sound of the tunes), landing a ridden griffin on the town, a fallen star or drum on deck in every case (a star that lands on the town stays in the air up to 80 s if he sails off).

## Quality bar
1. Pictures at his level: pictures/day.jpg (each building with him in frame), night.jpg, sv.jpg (from home), going-up.jpg (mid-animation), sx.jpg (far copy), festival.jpg.
2. Side by side with base2-yard and outpost-landing: my own judgment is level with both; please judge from the pictures.
3. Shape: bevelled stone and timber, curved shingles, brass and glass, no bare boxes left close up.
4. Motion: buildings rise in eased pieces with overshoot (going-up.jpg), plank drops and settles, wheel never stops dead, people walk, work, wave and dance. Checked as frame strips, not as video.
5. Without colour: pictures/day-grey.jpg. Sails, pennants, flags and scarf weaves differ by pattern.
6. Text: side notes at the edge, ordinary menus.
7. Second pass, three weakest: (a) sky flowers opened out of sight and glowed like sparks: now always open ahead of where he looks, no glow, clear shapes (first-pass/sk.jpg, flowers.jpg); (b) townsfolk and walls filled the camera: people right against it step out, camera stops at walls (first-pass/sw.jpg, festival.jpg); (c) the helm view was pinned behind a lump of brass: round compass, and the camera swings behind him (first-pass/sr.jpg, helm.jpg).

## Seen in passing, not mine
rewards.js note reads "The frost crown are done" (also ruins, ember drift, quiet sky): should be "is done" for frost crown, ember drift, quiet sky.

## Air to keep clear
Home dock: centred (-36, 36), radius 19, height -14 to +16; rim from (-20, 20) to (-25, 25). The other seven docks and the way between them are DOCKS and LEGS near the top of after.js; check them before adding an island near a hub.
