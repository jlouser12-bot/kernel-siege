# The last climb and the ending (brief A2, item A7), plus the slide of sky 5. Built and tested on build 84 with ruins/update3-roads in place.

SECRET from Josh, all of it. No switch and no yes needed by the brief; the looks check comes first.

## Install
1. New file ember-quiet.js. Script tag directly after rewards.js, previews.js and ui.js, before qol.js: `<script src="ember-quiet.js?v=NN"></script>`. It needs ruins.js from update3-roads or live.
2. main.js.patch: the one line in frame(), the same line as in ruins/update3-roads. Without it the ending draws at a quarter of the frame rate.
3. data.js.patch: two to-do lines now say to go up and fit the part.
4. frost.js.patch (sky 5): every third time the ice in the Jaw holds, it cracks and needs one clean chute fewer (4, 3, 2, 1). His best is 3. New save key S.road5.w.tries.

## What it is
The three engine parts keep their ids, costs and place at the workbench. A finished part now waits by the engine and counts once he fits it: he walks the mainspring round three turns, drives three pins home in time, then carries the heart up seven stones, one from each sky. Then a 21 second ending he can skip after 1.5 s, the old summit panel, and play goes on. The stones stay.
Help: after three missed pins the wheel slows; after three falls the stones stop and draw together; a fall off the rim while carrying wakes him beside the engine.
The old engine and camp meshes are removed from the scene by ember-quiet.js; game.js needs no change.

## Save: S.quiet { fit, spring, wind, gov, pins, falls }. ST.anchor now follows what is fitted. A save with S.seen.summit has everything fitted. Build 84 reads a half-wound save without trouble (tested), and counts bought parts the old way.
## For others: S.seen.summit is set by the summit panel as before (after.js, rewards l8 and far.js rely on it). Station `anchor` moved to the front of the engine. Window event hc-moment id 'summit', start and end. state.panel is 'ending' while it plays.

## Cost, Lightest, 1280x720, build 84 against this
Home 1,306,970 / 336 against 1,306,964 / 336. Quiet sky on arrival 390,677 / 152 against 424,179 / 162; when done 391,969 / 152 against 443,427 / 183. Ending, widest view: 1.0M / 347 at most, under what home draws.

## Tests on joshsave11
- q8play.js plays it all by controller: start to finish; failing three times at pins and stones; skipping the ending; at night. No errors; the panel opens, play goes on.
- A half-wound spring survives a reload. jaw.js: the ice opens on the seventh weak ride (2 clean).
- s70, s45, s38, s4, s37 clean, s33 as live plus dsend. Same results as the road update.
- NOT checked: the Xbox; the ending music together with the scene; a player's real timing on the pins (a bot pressed them).

## Quality bar
1. pictures/: close (c_*, t_*), from where he stands (k_arrive, w_*), night (w_*, e_* are the night run), mid-animation (t_0 to t_5, e_*).
2. Holds up beside base2-yard and outpost-landing: same rounded shapes and mixed materials, more moving parts.
3. No bare boxes; trees and grass cleared under it, the big tree moved a few steps back.
4. Pins, weights, bar and stones overshoot and settle; strip t_0 to t_5.
5. Told by shape: the notch and its arrow, a pin that stands out, each stone's own mark.
6. Text in the normal corner notices; all readouts fade during the ending.
7. First pass weakest three: the far view was pale (now light draws itself down every cable), lower pins hid behind him (all three now in the upper half), the last stone carried him back up after the ending (fixed). Still plain: the undersides of the stones.
