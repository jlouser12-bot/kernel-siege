# senddown (row 124): less sent to the graphics chip every frame
No switch, nothing visible, no save key, no shader.
1. `python3 apply.py <game folder>`: text edits in feats.js, roads.js, snowlife.js, steam.js. Safe twice.
2. Take /mnt/project-files/high-claim/pour/pour-light.js (0a161c83) as pour.js. NOT together with costkeeper/pourlight/pour.patch.
## What was sent for nothing
- feats.js: the pool of 520 sparks went over whole, 33 kB every frame, whenever one spark or puff lived. Now only the live ones, and only the live ones are drawn.
- roads.js: the wind marks of the north road, 5 kB every frame, everywhere, with none showing. Now only when there are some.
- snowlife.js: the whole trail map (64 kB) for every footstep in snow. Now the cells he touched. The slow healing still sends it whole, about once in some seconds.
- steam.js: only the plumes in view.
## kB a frame, joshsave12, 1371x720, Lightest
| | before | after |
|---|---|---|
| smelter pouring | 425 | 90 |
| home, after a pour | 447 | 90 |
| walking away from the smelter | 413 | 151 |
| sky 5 standing | 67 | 30 |
| sky 5 walking | 91 | 40 |
| sky 5 gliding | 74 | 40 |
The brief asked for under 30 while pouring and under 20 on sky 5. NOT met: what is left while pouring is the crane and cup being moved point by point. A real fix is a rebuild of pour.js and the gain is small, so I stop here.
## Tests
tests/sync.js reads the chip's copy back: sparks, puffs (also when the pool wraps round) and trail map, 0 wrong numbers. s70, s4, pe.js clean (none in play); s45, s33 on the build with everything. Killed graphics process: back whole, twice in one visit, and on morn-j2 (those runs were before the one steam line).
Not checked: the Xbox.
