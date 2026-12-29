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
