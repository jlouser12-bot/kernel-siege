# flora.js: each sky grows its own plants (night brief 5). HELD, switch `flora`, hand over at 0

Written 00:45 ET Dec 31 on build 107 files. SECRET from Josh: everything about skies 6 and 7. He is shown skies 4 and 5 only.

## What he will notice
- Sky 5: trees bowed under snow, bare iced trees with icicles, frozen willows, snow-laden firs, frost rosettes, low ice flowers, snowy cushions, thin frosted grass. No orange or red trees, blue mushrooms or daisies left.
- Sky 4: the same kind of round tree with hanging blossom (lilac, rose, pale blue), silver spruces, pointed glass-cap mushrooms, slim bells.
- SECRET sky 6: flat-topped pines, silver olives, cypresses, lamp vines, poppies, straw. SECRET sky 7: dragon trees, burnt trees, flame trees, fire pods, ash grass.
- Every kind differs by outline, not only by colour. Sky 8, the Shoals, home and skies 1 to 3 are left as they are.

## To merge
1. Copy flora.js in. Script tag directly BEFORE world.js (after homeground.js).
2. Apply world-and-dress.patch: one added line in scatterOne() of world.js, one changed list in dress.js (so its survey treats the new grass and flowers as grass and flowers).
3. index.html HELD line: `flora: 0`. His yes = 1.
No save keys, ids, text, colliders, tick, materials or shaders. Off: FLORA is null.

## How
Plants keep their spots, sizes, colliders, trunk line and order of random numbers. Just before a batch becomes a mesh, FLORA.dress(shape, batch) returns that sky's shape. The sky comes from the island's key, not its height. Anything else drawn through scatter() (ruins.js, ember.js) is covered. A new sky = one entry in MAKE, TINT and SKY.

## Cost (Lightest, 1280x720, lowest of 4 frames; build 106; off -> on)
```
p-c1         321k/162 -> 306k/162  -4.6%
p-c2         388k/189 -> 372k/189  -4.1%
p-c3         431k/208 -> 420k/208  -2.6%
p-c4         174k/88 -> 166k/89  -4.0%
p-c5         408k/199 -> 392k/198  -3.9%
p-f1         435k/226 -> 415k/225  -4.5%
p-f2         422k/238 -> 404k/236  -4.2%
p-f3         464k/276 -> 447k/275  -3.7%
p-f4         287k/190 -> 274k/175  -4.4%
p-f5         404k/228 -> 585k/346  +44.9%
p-f6         260k/158 -> 252k/160  -3.2%
p-c6         243k/138 -> 240k/136  -1.2%
p-r1         547k/309 -> 524k/309  -4.2%
p-r2         479k/229 -> 460k/229  -3.9%
p-r3         355k/184 -> 343k/184  -3.4%
p-r4         468k/230 -> 451k/230  -3.7%
p-r5         334k/188 -> 326k/187  -2.5%
p-e1         525k/241 -> 508k/241  -3.3%
p-e2         252k/154 -> 244k/154  -3.1%
p-e3         455k/235 -> 419k/234  -7.9%
p-e4         251k/157 -> 245k/157  -2.7%
p-e5         251k/135 -> 246k/138  -1.9%
```
p-f5 is a sampling artefact: only frames with a shadow pass were caught in one run. Frame by frame at that spot (tests/f5.js, eight frames, five times): without shadow pass 402-411k/220-258 (18 frames) off, 386-393k/220-254 (18 frames) on; with it 610-628k/338-387 (22 frames) off, 580-594k/331-386 (22 frames) on. Shapes: a few single ones are a little heavier than what they replace (largest +68 triangles on a sky 7 fir, +80 on a sky 5 far copy); no view measured is heavier overall.

## Tests (joshsave12)
- Build 106, off and on: s70, s38, s4, s33, s37 print the same; s45 no errors either way.
- Build 107: pe.js 0 shader programs made in play, off and on; s70 off and on; s45, s33, s37 on. s38 and s4 were NOT rerun on 107.
- Positions: every plant spot, station, canopy and ground height the same off and on. Four storm belt rocks (storm 1,-8; tin 0,0; dig -2,-5; pit 3,-9) and their colliders differ, but the same four move between two loads with it OFF: the game puts them somewhere new on each load.
- Home: three seeded views differ no more off to on than off to off.
- Pictures checked by eye: the before and after sheets in pending/ (day and night), the shape sheets, near and far copies side by side.

## Second pass (weakest three, fixed)
1. Hanging blossom looked like dripping paint: now beaded, tapering strings. 2. Olive crowns looked like boulders: now many small tufts. 3. Snow on the bare tree sat like lily pads: now lies along the limb. Also: snow boughs hung to eye level (raised), dotted cushions looked like beetles (gone), far crowns floated over their trunks (limbs added), frost bell too bright at night (dimmed).

## Not checked
- Xbox frame rate and memory. The road bots and the late save's gate tests with flora on. Richer picture levels.
- Trees still hide him now and then (brief 3 owns that). If its see-through piece looks trees up by shape (TREES, pineGeo) it also needs FLORA.KITS[sky].t0, t1, t2 and pine.
- The ground of sky 7 stays olive under the ash grass; I left ground colours alone.

md5
c4fd1b131b8ac0b8e1d897a008a49c19  flora.js
29da656f5a536ed124238c789ab6b861  world-and-dress.patch

## 04:58 ET Dec 31 (row 226): leaves on the sky 4 trees. md5 0586e1e984cb62a23459bdb35ba2181b
Tonight's canopy.js gave his other trees leafy edges, and beside them the sky 4 trees of this file looked like smooth balloons. Their crowns and spruces now carry the same leaf marks and up to 300 small leaves each, in the same material. Copy flora.js over the one in the build; nothing else changes, and with flora: 0 nothing changes at all. The version before is flora-before-leaves.js.
