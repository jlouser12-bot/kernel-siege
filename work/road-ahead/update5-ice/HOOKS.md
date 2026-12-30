# Glacier ice on the Lightway, and what to bring (for the build after 95, or in 95 if still open)

Base: ember-end.js = firstsight/fix2/ember-end.js (09:19Z). frost-data.js = mirror build 94.
Files here are whole and mine to replace; the same change is in the two .patch files (`patch -p1`). No hooks, no new ids, no save keys.

1. frost-data.js: three glacier rocks (frostl3, frostl6, frostl7), LAST in the list. Rock ids go by type, isle and place, so no saved id moves. Keep them last: a rock's shape goes by its number in the list.
2. ember-end.js wayOn(): when the Lightway holds him up, the text ends "Bring 4 aurora glass and 2 starmetal bars for its mirrors". It names only what is unmended and he is short of (3 spring salt too if that mirror is open). Nothing once he has it.

Checked on joshsave11, build 94 files + fix2:
- 27 minute replay past Ruin line and Colonnade cable, no errors. Waiting: 293 s before, 85 s after (30 s of the 85 is my bot melting bars ahead). The two "nothing left to mine" waits before the Ruin line are gone. Ruin line 18:37 -> 15:18, Colonnade 22:44 -> 19:24.
- 13 minute replay following the line: sets off with the bars, not sent home, Loom opens.
- 8 road bots finish. s70, s45, s4, s37 no errors; s38 same as without the change; s33 (run on build 93) differs only by the three extra rocks.
Not checked: Xbox; opening the save in an older build (nothing in the save format changed).
