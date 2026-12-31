# One clear goal (brief 4), switch HELD.onegoal, LIVE item: hand over at 1

Second hand-over (looks check fix), checked on build 107. Built on build 106 (qol.js, ember-end.js and game.js there are the same as in 105).
1. Replace **qol.js** and **ember-end.js** TOGETHER. Script tags unchanged.
2. Apply **game.js.patch** (one block, lowHint: which rocks are marked and what the short-of line says).
3. index.html: add `onegoal: 1` to the HELD line. 0 or missing = build 106 as it was (goal line, menus and markers read the same).

md5: qol.js 1cc1841c026c805ae9815426c33bda28, ember-end.js 20220c5121d9b6b2a773492a8e045a6b, game.js.patch bb715e8a406c769b91fe1f9e20749a5a

## What he sees
- Bottom left, 16 px at 1280 x 720 (was 10), the step's name 19 px, two lines, at most 38vw (was 34vw): "To the ruins, step 2 of 6: Hoist winding drum" / "You can make it at home. After it: 59 glacier ice".
- Inside one sky's climb, a step he can make this minute (melting included) is named before one he still has to dig for. On his save that is the winding drum: he owns everything for it and the old line never said so.
- Then "Get 11 glacier ice for it, 59 for the whole way (12 rocks)". Count is his pack, stock and smelter taken off, melting included. The planner's "about 70" was before the 11 he owns.
- Ore from his last fall is counted: "Get 14 northlight for it: 10 lie where you fell".
- The short-of line, the marked rocks, "For what is next", the pause To do and Skye's "has its eye on" all follow the same step. A short-of line about a finished step leaves the box when the goal moves on.
- Pause menu: To do says the whole way in words (what to carry home, bars to melt). Great work and Closest lines go while there is a way on; Ready to make / Quick build leave out side things that would eat what the climb needs. New row "Goal line" on/off (his old to-do switch, for the line that now shows in play).
- Trade post "Keep N" also keeps what the rest of this climb asks for.
- Skies before the crystal heights, and after the last work: old rules, untouched.

## Choices made
- The home project (observatory) is no longer named in the goal line while there is a way on. Before, it could be named when a sale would finish it, while the markers named the climb. Its plot (brief 8) does that job.
- "Low on" markers (fewer than 6 left, his own ask) stay, but the climb's rocks come first.
- While a long road is the next thing, the line names only the road; the rest is in the pause menu.

## Save keys
None at load. S.settings.goal is written only when he presses the Goal line row.

## Cost
Text only. No meshes, shaders, textures, render targets or menu pictures added (the item pictures are the same Preview.get ones), so pe.js was not run.

## Tests (joshsave12, all switches on)
walk.js: from his save to the end of the climb, every step, by a needed rock and at home: 43 readings, no line names a second upgrade, none over two lines or wider than its box, at 1280 x 720 and 1371 x 720. stale.js, calm messages cq.js, s70, s45, s38, s4, s37 clean; s33 same output as 106. Off: g12.js output same as 106. All of it on 106; cq.js once flagged 'words lost' because the game's own star line arrived behind the tested one (the known trap), its words were whole. firstsight m3.js: one expected difference (skyglass is not in the line while the Glassworks road is the next thing; pause menu and markers have it).

## Not checked
The Xbox. How it reads from his sofa. A real player's walk (the bot stands on chosen spots).

## Pictures
pending/onegoal-line.jpg (his console's picture size; below: three more steps). Singles in onegoal/pictures/.

## Second hand-over
"For what is next" counts what the missing bars will still take: 11 of 22 glacier ice, where it said 11 with a tick. The blank symbols in the first picture were late loading: previews.js fills them in by itself.
