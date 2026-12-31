# cloudsea.js: a cloud sea of rounded banks (night brief 6). HELD, switch `cloudsea`, hand over at 0

Written 01:24 ET Dec 31 on build 110 files. Sky 6, 7 and low sky pictures are SECRET from Josh.

## What he will notice
Gliding from the storm belt up: banks of cloud that stand up from a low floor, sunlit tops, blue hollows, shapes toward the horizon. At dusk the tops light up on the sun's side. Near home: soft rollers, about as high as before.

## To merge
1. Copy cloudsea.js in. Script tag directly AFTER moods.js. It must also stay after world.js and all shoals*.js (shoals.js takes hold of billow's heights when it loads).
2. index.html HELD line: `cloudsea: 0`. His yes = 1.
No patch to any shared file. moods.js is unchanged. No save keys, ids, text, colliders or tick. Off: nothing runs.

## How
Swaps seaMesh's material and onBeforeRender (same slicing, taller boxes). One 512 picture made at load: height, slope x, slope z, openness. Drift clock is the same. Round the low sky (x 80..570, z -160..410) the height is the same 20 m + 8 m sum that shoals.js works out, and billow's copy in memory is refilled, so SH.sea() follows what is drawn. Heaps outside: up to 44 m taller, a quarter of that under home. The richer levels' own clouds keep the old picture.

## Cost
- Picture reads per dot: 9 before, 4 now. Draws and triangles: the same.
- Time for the sea alone in the test machine (software drawing, 960x540): sky 4 view 292 to 108 ms, low view 132 to 79 ms. Only the direction carries over to the Xbox, not the numbers.
- Load: about 0.1 s more here. Graphics memory: one 512 picture in place of one 512 picture at Lightest.
- Do not add a bias to its texture reads: that alone made it as slow as the old sea here.

## Tests (joshsave12, build 110, flora on in both)
- s70, s33, s37, s38, pe: same off and on. pe madeInPlay [] and errs [].
- s4 and s45 differ by a few ore and coins, no errors. Both are known to differ run to run (memory notes of earlier threads); I did not run off against off again.
- Shimmer (shim2.js, frame against its neighbours, off then on): gliding sky 4 0.279/0.287, sky 5 0.276/0.284, low 0.301/0.423. Turning, sky 4 2.32/2.69, low 1.31/1.83; it rises with the extra detail, no crawl seen in the numbers.
- Heights in the low sky, off then on: middle -43.2/-45.4, 90% -39.9/-40.8, highest -36.0/-36.8. So the sea there sits up to about 2 m lower.

## Three passes
First: straight sided banks looked like snowy mountains, ribs on slopes at dusk, flat near view. Then: bulging sides with a sharp foot, softened slopes, paler shade, blue hollows, near rollers shaded steeper.

## Weakest now
- At home at dusk the near sea has less contrast than the old one.
- Skies 6 and 7 by day: the brown light makes the banks look a little like dunes.

## Not checked
Xbox frame rate and motion. Richer picture levels. A flight watched as video (numbers only). Raft and ray roads played on the slightly lower sea.

md5 dd12a2a4bb7f5ac858a12730a914c9a9  -
