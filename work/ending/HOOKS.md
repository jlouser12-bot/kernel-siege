# The last climb and the ending (brief A2, item A7), plus the slide of sky 5. Built on build 84, then second pass tested on build 89 with folds on.

SECRET from Josh, all of it. No switch and no yes needed by the brief; the looks check comes first.

## Install
1. New file ember-quiet.js. Script tag directly after rewards.js, previews.js and ui.js, before qol.js: `<script src="ember-quiet.js?v=NN"></script>`. It needs ruins.js from update3-roads or live.
2. main.js: nothing to do, 87 already has the line in frame().
3. data.js.patch: two to-do lines now say to go up and fit the part.
4. frost.js: already live in 89, nothing to do.

## What it is
The three engine parts keep their ids, costs and place at the workbench. A finished part now waits by the engine and counts once he fits it: he walks the mainspring round three turns, drives three pins home in time, then carries the heart up seven stones, one from each sky. Then a 23 second ending he can skip after 1.5 s, the old summit panel, and play goes on. The stones stay.
Help: after three missed pins the wheel slows; after three falls the stones stop and draw together; a fall off the rim while carrying wakes him beside the engine.
The old engine and camp meshes are removed from the scene by ember-quiet.js; game.js needs no change.

## Save: S.quiet { fit, spring, wind, gov, pins, falls }. ST.anchor now follows what is fitted. A save with S.seen.summit has everything fitted. Build 84 reads a half-wound save without trouble (tested), and counts bought parts the old way.
## For others: S.seen.summit is set by the summit panel as before (after.js, rewards l8 and far.js rely on it). Station `anchor` moved to the front of the engine. Window event hc-moment id 'summit', start and end. state.panel is 'ending' while it plays.

## Second pass (what the looks check asked for)
1. Wide view: by day the sky turns to the game's own dusk while the light runs (sunset and night looks blended, the clock is not touched) and turns back on the way home; at night it stays night. The lines are soft light with a slow pulse. They light in order from the summit down, each island gets a lamp as the light arrives, his own last and largest. The camera goes up and over, then holds the summit at the top and home at the bottom.
2. Night: the heart and stones no longer brighten at night, and his own lamp dims while he carries it. Face, wings and coat read.
3. Top stone: the camera turns to put him, the heart and the crown together, and he faces the crown. The right stick still works after two seconds. The first shot of the ending is closer.
Also: the beam was a flat strip and is now light; the lens island's thin marker and the day dial are hidden during the scene.

## Cost, Lightest, 1280x720, plain 89 against 89 with this (triangles / draw calls)
Home 950,297 / 243 both. Quiet sky on arrival 255,173 / 121 against 292,027 / 131; when done 246,337 / 117 against 303,715 / 148. Ending, highest of the frames read: 1.04M / 395, for a few seconds: about 9 percent more triangles than home and 150 more draw calls.

## Tests on joshsave11, build 89, folds on
- The last sky by controller: by day, by night, failing three times at pins and stones, skipping the ending. No errors, the panel opens, play goes on. After the final change (his lamp dimmed further at night) only the skip run and the picture runs were repeated.
- All 8 road bots finish. s70, s45, s38, s4, s37 clean; s33 identical to plain 89.
- Earlier builds only: half-wound spring surviving a reload, build 84 opening that save, the summit event firing (that code is unchanged).
- NOT checked: the Xbox, above all its frame rate in the wide view; the ending music together with the scene; a person's timing on the pins.

## Quality bar
1. pictures/second-pass: close, from where he stands, night, mid-animation. 2. Same shapes and materials as base2-yard and outpost-landing. 3. Ground cleared, nothing floating except the stones. 4. strip-six-frames.jpg. 5. Told by shape: notch and arrow, pin that stands out, each stone's mark; the lit lines read by brightness. 6. All readouts fade during the scene. 7. The three weakest are listed above; pictures/first-pass has the set before.
