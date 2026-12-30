# The last climb and the ending (brief A2, item A7), plus the slide of sky 5. Built on build 84, then tested again on the mirror's build 87 (03:36 ET).

SECRET from Josh, all of it. No switch and no yes needed by the brief; the looks check comes first.

## Install
1. New file ember-quiet.js. Script tag directly after rewards.js, previews.js and ui.js, before qol.js: `<script src="ember-quiet.js?v=NN"></script>`. It needs ruins.js from update3-roads or live.
2. main.js: nothing to do, 87 already has the line in frame().
3. data.js.patch: two to-do lines now say to go up and fit the part.
4. frost.js.patch (sky 5): every third time the ice in the Jaw holds, it cracks and needs one clean chute fewer (4, 3, 2, 1). His best is 3. New save key S.road5.w.tries.

## What it is
The three engine parts keep their ids, costs and place at the workbench. A finished part now waits by the engine and counts once he fits it: he walks the mainspring round three turns, drives three pins home in time, then carries the heart up seven stones, one from each sky. Then a 21 second ending he can skip after 1.5 s, the old summit panel, and play goes on. The stones stay.
Help: after three missed pins the wheel slows; after three falls the stones stop and draw together; a fall off the rim while carrying wakes him beside the engine.
The old engine and camp meshes are removed from the scene by ember-quiet.js; game.js needs no change.

## Save: S.quiet { fit, spring, wind, gov, pins, falls }. ST.anchor now follows what is fitted. A save with S.seen.summit has everything fitted. Build 84 reads a half-wound save without trouble (tested), and counts bought parts the old way.
## For others: S.seen.summit is set by the summit panel as before (after.js, rewards l8 and far.js rely on it). Station `anchor` moved to the front of the engine. Window event hc-moment id 'summit', start and end. state.panel is 'ending' while it plays.

## Cost, Lightest, 1280x720, plain 87 against 87 with this (triangles / draw calls)
Home 955,314 / 242 against 955,270 / 242. Quiet sky on arrival 255,341 / 122 against 292,195 / 132; when done 246,649 / 121 against 304,019 / 152. Ending, widest view, measured on build 84 only: 1.0M / 347 at most.

## Tests on joshsave11, build 87 with this in
- The whole last sky by controller (tests/q8go.sh): start to finish by day; failing three times at pins and stones; skipping the ending. No errors; the panel opens, play goes on.
- The 8 road bots of skies 6 and 7 all finish; the two re-run on plain 87 gave the same results (s1 also counts the new stones in its highest platform).
- jaw.js (sky 5): the ice opens on the seventh weak ride, with 2 clean chutes.
- s70, s45, s38, s4, s37 clean; s33 output identical to plain 87.
- On build 84 only: the night run, a half-wound spring surviving a reload, build 84 opening that save, the summit event firing.
- NOT checked: the Xbox; the ending music heard together with the scene; a person's timing on the pins (a bot pressed them); HELD.folds switched on.

## Quality bar
1. pictures/: close (day-c_*, day-t_*), him in frame (day-w_*), night (night-*, taken on build 84), mid-animation (day-t_0 to t_5, day-e_*).
2. Holds up beside base2-yard and outpost-landing: same rounded shapes and mixed materials, more moving parts.
3. No bare boxes; trees and grass cleared under it, the big tree moved a few steps back.
4. Pins, weights, bar and stones overshoot and settle; strip t_0 to t_5.
5. Told by shape: the notch and its arrow, a pin that stands out, each stone's own mark.
6. Text in the normal corner notices; all readouts fade during the ending.
7. First pass weakest three: the far view was pale (now light draws itself down every cable), lower pins hid behind him (all three now in the upper half), the last stone carried him back up after the ending (fixed). Still plain: the undersides of the stones. The first-pass pictures were overwritten by later runs, so only the final set is here.
