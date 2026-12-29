# Bounce drums (launch.js), version 2: built on the spot, aimed by hand. Hand over to the main build thread

Against build 60 as in /mnt/project-files/high-claim/. Never released. Everything is in launch.js. This replaces the fixed-pair version (no n_drum links between islands any more). Pictures of version 2: drum_aim.png, drum_thrown.png (drum_close, drum_flip, kite_bounce are the old version).

## Hooks (three lines, plus one optional)
- index.html: `<script src="launch.js?v=NN"></script>` right after game.js.
- main.js step(), directly before the line `const cy = Math.cos(state.camYaw), sy = ...wantDive`:
  `if (state.launch) return launchers.fly(dt, held); // thrown by a bounce drum (launch.js)`
- ui.js pack panel, next to the builder's kit row (before the `const g = nextGoal()` line):
  `if (ST.drumPower) rows.push(launchers.packRow(() => this.close()));`
- data.js BASE_STATS: add `drumPower: 0` (tests/s56 audit flags the stat otherwise). Optional previews for n_drum1 / n_drum2: `launchers.model(false).g`.

## How it plays
- Workbench, Network tab: n_drum1 "Drum-maker's kit" (fx drumPower 30) and n_drum2 "Coiled drum springs" (drumPower 34, needs n_drum1). They teach the craft only; inserted after n_cable4. Change costs, `needs` and position in DRUM at the top of launch.js.
- Pack menu row "Build a bounce drum here": a see-through drum stands a step ahead and to the right. Direction follows the camera yaw, tilt (30 to 70 degrees) follows camera pitch. Dotted line = the throw, ring with a tall marker = landing, cross = it hits rock or lands nowhere. A builds (2 steel + 1 stormsilver via take(), so stockpile then pack, like the kit), B cancels. Jump is held off while aiming (launch.js sets jumpHeld / jumpBuf).
- A standing drum is a station (id 'drum'): X lifts it; then A sets it down (free, anywhere, new aim), B takes it apart (materials back to the pack). Opening a menu or falling while holding a lifted drum puts it back where it was.
- Stepping on a drum throws him along the previewed line (same trace function). Landing on another drum bounces on. Jump mid-air with wings leaves the throw (airJumps 0, glide rules apply). Hold jump at the throw for a somersault.
- A miss is a normal fall.
- Saved as S.drums = [{x, y, z, yaw, tilt}] (created when missing; at most DRUM.max = 10). Also S.seen.drum, S.seen.drumAim, S.stats.drums.

## Reach (the mobility budget), measured by tests/l4.js on build 60
- drumPower 30: every crest island from every neighbouring crest island (crest1 to 2, 3, 4, 5 and back), belt1 to belt2 and back. NOT belt2 to crest1, crest2 to frost1, reef3 to belt1 (0 of 693 aims each, also at 34). So each sky still needs its real way up.
- DRUM.maxRise = 16: a drum cannot be set if its landing is more than 16 m above it. Apex above the drum at 70 degrees: about 20 m at power 30, 25.5 m at 34; a glide begun there cannot climb.
- Power 34 overshoots near targets more often than it helps on this level; it is for wider gaps later. Tune both numbers in DRUM.upgrades.

## Checks
- tests/l1.js (menu row, refusal without materials, no jump on A, build, throw to crest3, lift, take apart with refund), l2.js (pictures), l4.js (reach table). s45, s70, s23, s33, s40 pass on build 60 with launch.js in; s56 passes once BASE_STATS has drumPower.
- Keyboard: Space builds, Q cancels. No touch buttons yet.
- Not done: guide line for the drum kit, a catalog picture, sounds beyond a simple boing, kite drums (the floating kind) as a second thing to build.

## Update 2026-12-29 14:10 ET: fix for drums (launch.js) and wind bellows (launch-with-bellows.js)

### Fix in launch.js (please take into the live game)
Leaving a throw by opening the wings had two holes in the mobility budget:
1. The wings could open at the top of the throw (up to 26 m above the drum at power 34). Now they open only at or below 16 m above the drum (DRUM.maxRise); a held jump opens them as soon as he is low enough.
2. Leaving the throw gave a free ground jump (stale `coyote` in main.js), about 3.5 m more. Now cleared.
Both are in `fly()`, the two lines around "wings open only below the height". Measured with tests/v4.js on build 61: power 34, tilt 70: apex 26.1 m, wings open at 16.4 m, highest point after that 16.1 m. Before the fix a drum on belt2 could reach the crystal heights.

### Wind bellows (launch-with-bellows.js = launch.js plus the bellows; NOT approved by Josh yet, pictures sent)
Josh asked for "gadgets that create an uplift". A wind bellows is a second thing he sets down from the pack menu.
- Ids, never rename: a_vent1 "Wind bellows" (stat ventLift 10), a_vent2 "Stormsilver bellows" (ventLift 16), in the Air tab after a_balloon, a_vent1 needs a_glider1. Save key S.vents = [{x,y,z}]. S.seen.ventAim, S.stats.bellows.
- Each costs 2 steel + 2 stormsilver, refunded when taken apart. 4 standing at once. Column radius 3 m.
- It pushes an entry into the game's own `vents` array (marked built: true), so main.js lifts him exactly as a natural updraft does, and the map draws it.
- Extra hooks beyond the drum ones: ui.js pack panel `if (ST.ventLift) rows.push(launchers.ventRow(() => this.close()));` and data.js BASE_STATS `ventLift: 0`. Previews for a_vent1, a_vent2 needed.
- Budget (tests/v2.js): the lowest step from a sky up to the next, from where stormsilver exists, is 21.7 m (frost2 to ruin1), then 22.8 (ruin2 to ember1), 23.4 (belt2 to crest4). A 16 m column reaches every island within a sky (largest step 15.2 m, crest4 to crest3) and no next sky. Riding it tops out at exactly the column height (tests/v1.js: 10.0 m and no gain from jumping at the top).
- Checked on build 61 with the bellows in: v1 (place, refuse with empty pack, build, ride, lift, take apart with refund, upgrade raises standing bellows), v3 (ride and glide crest1 to Starfall), l1, s45, s70, s56, s23, s33 clean. Not checked: build 62, real controller, Xbox.
- Chaining check (tests/v5.js, build 61, power 34, column 16 m, heights above the island's highest ground): riding one column and gliding into a second 8 m away: 15.5 m. Drum thrown at a column with jump pressed at the top of the throw: 15.8 m. Mashing jump: 14.4 m. So chaining gives no more than one column. A bellows or drum on a higher ledge only adds to ground he can already stand on.
