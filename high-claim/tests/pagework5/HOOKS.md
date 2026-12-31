# pagework5: less work per picture on sky 5 (for build 132, nothing live)
`python3 apply.py <copy of the game folder>`: thirteen swaps in streams, roads, frostroads, frost, game, moods, bestx, qol, world. Built on 131 (base-md5.txt). If one place is not found exactly once, nothing is written. No new file, no script tag. `HELD.trim5 = 0` turns the larger ones off (1, 2, 3, 6, 7).

## What Josh notices
At best a slightly steadier picture on the main snow island. Nothing looks different.

## What changed
1. Wind stream wisps, sinking air wisps and the light beams between the ice mirrors were drawn twice per picture, with a full material set-up each time. Now once.
2. A mirror's beam out of view is not drawn.
3. The seven rings on each of the three posts on frost1 are one shape (21 draws to 3). A ring earned shows within 8 pictures.
4. Rocks standing still are passed over.
5. The sky mood skips islands too far off to count.
6. The X prompt asks only the places near him instead of about 500. The short list is made anew every 10 pictures and after 2 m.
7. The "At base" words are rewritten when something changed, and every 15 pictures otherwise.
8. groundAt() tells far islands apart from a list of numbers. Islands may bob, but must never move SIDEWAYS (checked: none does in 60 s). A new island is picked up by itself.

## Measured (this computer, joshsave13, 131 beside this, best of paired runs, milliseconds of page work)
| place | draws | step + draw, run 1 | run 2 |
|---|---|---|---|
| frost1 | 219 to 196 | 7.34 to 6.71 | 6.09 to 5.59 |
| frostw2 | 206 to 204 | 5.59 to 5.26 | 5.39 to 5.31 |
| frostn4 | 122 to 115 | 5.06 to 5.23 | too noisy to use |
So: about 8 per cent on frost1, 1 to 6 on frostw2, nothing provable on frostn4. It does not bring back the whole rise since 104.

## Checked
s70 726 pages, s45, s37, s4, s33 clean; pel: nothing made in play. s38 ran to its end with no error line. Forty places beside 131: the same, except where rocks, animals or an island's late dressing differ from run to run (131 against itself does that too); "shoal1" was cut off by a time limit in one run and was not compared. Three lost pictures at home, frost2 hoist, frost3 by night and on a line: whole. tests/ck5.js: rings follow the save, same place picked at 494 spots as 131, ground the same apart from bobbing. Fits with for-132/pagework in either order (same result) and after _joined/join.sh; that bundle started and passed ck5.
NOT checked: the Xbox; the full test set on the whole bundle.

## Where the rest is
three.js itself, about 7 thousandths of a millisecond per 1 draw x 200 draws, is still the largest part. On the snow islands 60 to 80 draws are far islands, two each (ground, and its dressing). Joining those two would save perhaps 35 draws, but costs memory, which matters for the picture drops. Not started.
