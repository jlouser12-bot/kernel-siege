# The load check (for the last build)
Fine in play, broken after loading. Three programs, need ~/g/tests saves (joshsave12.json, full.json) one folder up.
- gen.py writes variants.json: his save (and one with everything built) in 121 half-done states.
- run.js <game> variants.json <part> <of> [name filter], OUT=file: loads each, lets the page run by itself through its first picture, then looks round where he stands and in the yard, walks, puts ores through the crate, reads the words. Flags: DARK OR EMPTY, WHITE, PICTURE STOPS, STANDSTILL, BAD NUMBER, SHAPE GONE, WORDS, CANNOT WALK, ERROR. 4 parts side by side, about 25 minutes.
- same.js <game> <part> <of> [filter]: buys and builds, notes every station and shape at home, saves, loads, compares. Skye walking and him sitting down show as differences: they are not faults.
- real.js <game> <save>: nobody holds the clock, three pictures of the crate.
LESSONS: let the page draw its first pictures BEFORE you freeze it (slim.js packs shapes then). A broken picture is not black but one flat dark purple: test the spread, not only the brightness.
PROOF it works: build 126 without the fix, garden with iron, fails 8 of 8 looks; fixed build passes.
