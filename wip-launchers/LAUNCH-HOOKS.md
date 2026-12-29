# Bounce launchers (launch.js) : hand over to the main build thread

Rebased on build 59 as in /mnt/project-files/high-claim/. Never released. Everything is in launch.js.

## Hooks (two lines)
- index.html: `<script src="launch.js?v=NN"></script>` right after game.js (before previews.js, ui.js, main.js).
- main.js step(), directly before the line `const cy = Math.cos(state.camYaw), sy = ...wantDive`:
  `if (state.launch) return launchers.fly(dt, held); // thrown by a bounce drum (launch.js)`
- Optional, previews.js MODELS: `n_drum1: () => [show(launchers.group('drum1')), .6, .2]` and the same for n_drum2 (otherwise they show the parcel).

## The list to edit: LAUNCHERS at the top of launch.js
- n_drum1 / stat drum1: bounce drum, crest1 to crest5. n_drum2 / stat drum2: kite drums (3 bounces), crest4 to crest1. Both need n_cable5, cost stormsilver, steel or cloudsteel, prism. Inserted after n_cable6 in the Network tab.
- End points are ['isle', localX, localZ] or [x, y, z] world numbers. My local spots for crest4 and crest5 are guesses; put the real ones in from TARGETS.md. An entry whose island is not in ISLES is skipped, so the file loads safely today (with build 59 as is, no launcher appears).
- `cable: 'cableN'` instead of A/B turns an existing cable into a launcher (not used now).
- launchers.add(def) builds one at run time from any two points, for base building later.

## Behaviour
- Step on an end drum to be thrown (no button), both ways. Fixed arc that always arrives: reach equals the link, apex is 5 m (drum) or 3.4 m (kites) plus 12% of the gap above the higher end.
- Jump pressed mid-arc with wings owned leaves the arc into the normal glide (airJumps set to 0, glideTop rule applies, leftover upward speed capped at 2). Holding jump at the throw adds a somersault (looks only).
- On arrival he is tipped off onto clear grass about 2 m past the drum; safe and lastCamp are set there.
- Globals used: cables, stations, UPGRADES, GUIDE, ISLES, ST, S, state, hero, tick, scene, safe, lastCamp, airJumps, groundAt, colliders, sfx, actx, toast, Save. New: state.launch, S.seen.drum, hero.flipX. hero.animate is wrapped. No guide line is added for the new upgrades.

## Checks
- tests/l1.js (adds two test launchers on crest1/crest2 and belt2/crest1 when the list is empty; trips both ways, bail out) and l2.js (pictures). s45, s70, s23, s56 pass on build 59 with launch.js in.
- About 12k triangles for two launchers.
