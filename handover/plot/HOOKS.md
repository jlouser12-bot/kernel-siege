# The builders' plot (brief 8), switch HELD.plot, LIVE item: hand over at 1

Base: next/ of 02:08 (build 110). Base md5: projects.js 056fcbcfe8f5d79e2c752c02f8b9de66, firsthour.js 23bccd4234531d0c85b87321f6f37c13.
1. Replace projects.js (3ab5bbf89b7a6c14c580bd1a7f0d769d) and firsthour.js (40256b2caf7fccaaf49188f0d53b880f). Script tags unchanged, no shared file touched.
2. index.html: add `plot: 1` to the HELD line. 0 or missing = as before (m3.js and g12.js read the same with it on and off).

## A real fault found on the way
Great works shows three open rows. On sky 5 the three hoist parts take all three, so THE OBSERVATORY WAS NOT ON THE PAGE AT ALL on Josh's save: he could not have built it. That is also why its first-hour line never fired (it needed the row to be open, and him to have just closed that page).
With plot on, trackView('project') is wrapped in projects.js: once ST.cable6 is built, the home project's next part always has a row of its own (a fourth). Below that sky nothing changes. The savings bar (saving.js) then works on it as before.

## What he sees
- West rise: pegs and rope, a first course of stone round bare earth, sheer legs with a striped pennant, a sign with a drawing and a lantern, pallets of iron, tin and copper in each metal's own bar shape, a strongbox of coin. They fill with what he owns; nothing is taken, and the X line says so.
- X at the sign opens Great works on that part. Built: plot gone, building stands.
- First time home within 25 m of it, one line at the edge: "The pegs and the first stones by your yard are for an observatory. You have the metal, and are 772 coin short." Same one-in-five-minutes rule.
- The next project gets its plot after the one before is finished, and only while he is away from home or at load, so nothing is made in front of him.

## Checks (on next/, build 110, unless said)
- joshsave12: stock 0, half, full, bought: right each time; pe.js madeInPlay [], errs []. Fresh save: no plot. morn-j2: the plot of the one project left on that save (it is not a save with everything built, as the brief says).
- On 109: s70 0 errors, s45 0 falls 0 errors, s38, s33, s37, s4 ran without errors. Line test fl.js says it once.
- Cost at home, average of 24 frames: door 1,154,727 to 1,165,829 triangles, 324.4 to 326.1 calls. The mesh is 5,820 triangles in one draw; the sun's shadow pass draws it a second time, so the frame goes up by about 11k and not the brief's 6k.
- NOT checked: the Xbox. From one spot by his door the sun clock hides the sign's face; the pennant, legs, stones and pallets show.

## Save keys
None new (firsthour's said.scope as before).
