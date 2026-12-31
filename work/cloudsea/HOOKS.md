# cloudsea.js: heaps of cloud in the cloud sea (night brief 6, second making). HELD, switch `cloudsea`, hand over at 0

Replaces the first version from 01:24 ET, which the coordinator turned back because it read as hills. 01:44 ET Dec 31, built on build 111 files. Sky 6, 7 and low sky pictures are SECRET from Josh.

## What he will notice
Out on the wing, from the storm belt up: separate round heaps of cloud standing out of the cloud floor, with small ones leaning on big ones. White tops, blue or violet shade, soft edges and feet. From home, nothing changes.

## To merge
1. Copy cloudsea.js in. Script tag directly after moods.js (it needs world.js, isles, cables and post.js before it).
2. index.html HELD line: `cloudsea: 0`. His yes = 1.
No shared file is patched. No save keys, ids, text or colliders. Off: nothing runs.

## How
The sea itself is untouched, so home and the low sky's rides keep the heights they had. The heaps are two instanced meshes (near and far) that share one 512 picture made at load: four cloud shapes from about 180 balls each. They drift with the sea on a patch that wraps, and thin away near home, near the low sky, under low islands and low cables. renderFrame is wrapped once to choose the heaps in view. They are drawn before every other see-through thing, far to near.

## Cost (joshsave12, 960x540, flora on in both)
- Home: same draws, same triangles. The heaps are switched off while he is within 70 m of the yard and below 35 m.
- Elsewhere: +1 or +2 draws and +1k to +17k triangles in 25 views.
- Load: about 0.13 s here, one 1 MB picture, one more shader made behind the title. pe madeInPlay [] and errs [].
- Drawing time was not measured for this version. The heaps are drawn over the sea, so they are extra work.

## Tests (build 111, off against on)
- s70, s33, s37, s38 the same. s45 and s4 clean but differ by some ore and coins; off was not run against off.
- After those runs nothing in cloudsea.js changed.
- Shimmer (shim3.js, gliding, off/on): sky 4 0.279/0.287, sky 5 0.276/0.292, dusk 0.239/0.252, low 0.300/0.311.

## Not checked
Xbox. Richer picture levels (they draw their own sea; the heaps would stand in it). Flying straight through a heap: he can, nothing stops him, and I did not film it.

md5 3e2f9bea21c6d451c63ceeeee97b0590  -
