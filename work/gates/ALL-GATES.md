# One command for all gates

    python3 tests/gates/gates.py <build folder> <folder that is live now>
    python3 tests/gates/gates.py <copy of it> <live> --held '{"flora":1,"cloudsea":1,"cabin":1}'     switches for the new folder only
    python3 tests/gates/gates.py <build folder> --fast          two minutes, while still working on something

Copy the folder `tests/gates/` to your own disk first (the shared folder is slow and the pictures go into `gates/out/`). Copy the build too, after checking the time in its READ-ME, so that nobody changes it under you. Needs node with playwright and python3 with Pillow. Nothing is written into the builds.

Full run: 7 to 8 minutes for a new pair, 3 to 4 when the other folder was measured before (results are kept in /tmp/gates by the content of the folder; a changed file means a new run). Four pages at a time; `PAGES=3` on a slower machine.

It prints one line per gate: `ok`, `LOOK` (different from the other folder, somebody must judge it) or `FAULT` (do not release). The last lines say STOP or No fault, and the exit code is 1 on STOP.

| Line | What it does |
|---|---|
| files | FAULT: a tag without its file, or a file that cannot be read. LOOK: tags lost against the other folder, unused files, different version numbers |
| did not finish | only shown when a page broke off or took too long |
| page errors | any error in any of the pages below |
| menu pages s70 | opens every menu page and row |
| every rock there s37 | no rock missing from the list |
| places reachable s33 | stations and line ends against the other folder. Many are "bad" on every build, only new ones count |
| cable rides s38 | rides every line both ways. Until 06:50 it listed farLine (twice) and kilnLine: the test's fault (line not bought, a nearer station), corrected; all 74 rides arrive on 131 |
| random play s45 | sixteen rounds with every upgrade |
| opening by stick s4 | a new game played by stick to the first craft |
| shaders in play pe | nothing may be made during play that the title did not make |
| menus fit 1280x672 | nothing cut or overlapping at his screen size |
| save chain | seven saves: load, a minute of play, every menu, save, load again; upgrades, coin, stock and pack may not shrink |
| pictures | fifteen fixed views on skies 1 to 5, menus hidden, old left and new right |
| cost of the views | draws and triangles at the same views |

Tried 31 Dec, 06:04 to 06:38 ET: 129 and 130 have no fault. Between them one view of fifteen differs, the striped stone on belt1 that 130 moved on purpose; draws are level. On a copy broken on purpose (one upgrade and 5 coin lost on saving, one error in the map, one rock taken away) it reported all three.

FOUND WHILE DOING IT: the save check used tonight (`lastcheck/tests/g1.js`) compared the loaded save with the file just written, so a fault in WRITING would not have shown. The copy here compares with the game as it was before saving. 130 was run again with it on all seven saves: nothing lost.

NOT COVERED: Xbox, controller, sound, real frame rate, saving to his account, updating while he plays, skies 6 to 8 in the pictures, hours of play.
"Took longer" or "did not finish" with a timeout and nothing else is usually a busy machine: run again, finished pages are not repeated.

## 131 and the version waiting for his yes (06:41 to 06:52 ET)
- 131 as live against 130: no fault, fifteen views alike, no view heavier.
- 131 with flora, cloudsea and cabin on, against 131: no fault, save chain clean on seven saves. Six views differ, five of them by the new plants and clouds as meant (skies 4 and 5), the sixth is home with the birds and belt pieces elsewhere. Heavier: crest1 by 12 draws and 55,000 triangles, sky 5 from the air at evening by 21 draws and 86,000 triangles (348,000 in all; the busiest home view has 704,000 to 745,000).
- These views do not go into the cabin; its own tests are in pending/READY-ON-YES.md.
- The corrected ride test was run on 131 with the three switches off, not with them on.

## The for-132 pieces joined (06:53 to 07:03 ET)
On a copy of 131: every folder with an apply.py except benchfirst and benchquick, plus `threesounds: 1`. No fault, 74 of 74 rides, save chain clean on seven saves, fifteen views alike, no view heavier (+4 draws in all).
- LOOK at files: camplast gives camp.js the version `131c`, the other scripts have another number. Harmless, give all the same number when it is built.
- Until 07:03 the files line said ok whatever it found. Corrected. By that corrected line 129 has one unused file (loosepile.js, no tag), nothing broken.
