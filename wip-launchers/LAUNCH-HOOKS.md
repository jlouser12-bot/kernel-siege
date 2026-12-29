# Bounce launchers (launch.js) : hand over to the main build thread

Built against build 57 as in /mnt/project-files/high-claim/. Never released. Everything is in launch.js.

## Hooks (two lines)
- index.html: `<script src="launch.js?v=NN"></script>` right after game.js (before previews.js, ui.js, main.js).
- main.js step(), directly before the line `const cy = Math.cos(state.camYaw), sy = ...wantDive`:
  `if (state.launch) return launchers.fly(dt, held); // thrown by a bounce drum (launch.js)`

## What it does
- LAUNCHERS at the top of launch.js lists which cables become launchers. Now: cable2 (reef1 to reef2) is a bounce drum, cable3 (reef2 to reef3) is a row of kite drums. Change the list to move them; kind 'drum' or 'buoys' (hops: n).
- A launcher takes over the cable's own group, so ST[stat] visibility, catalog pictures (cableOf) and the map keep working. Ids n_cable2 / n_cable3 and stats cable2 / cable3 are unchanged, so saves are untouched. Name, description and the guide line are rewritten at load from the list.
- The cable's two 'ride' stations are hidden. Pads trigger by stepping on them (no button). Both ways.
- Flight is a fixed arc that always arrives (like a cable ride), so no extra reach. Jump pressed mid-arc with wings owned leaves the arc into the normal glide (airJumps set to 0, glideTop rule applies; residual upward speed capped at 2). Holding jump at the moment of the throw adds a somersault (looks only).
- On arrival: safe and lastCamp are set to grass 3 m past the drum, like a cable arrival.
- Uses globals: cables, stations, UPGRADES, GUIDE, ST, S, state, hero, tick, safe, lastCamp, airJumps, groundAt, colliders, sfx, actx, toast, Save. New: state.launch, S.seen.drum, hero.flipX. hero.animate is wrapped.

## Known loose ends
- tests/s22 rides cable2 and cable3 as cables and will need updating; tests/l1.js covers the launchers (trips both ways, bail out, guide text), l2.js takes the pictures. s45, s70, s23, s4, s56 pass with launch.js in.
- The reef1 drum sits beside an iron rock at the old cable post spot; flowers can poke through a drum skin. Nudge the spot if wanted.
- About 12k triangles for both launchers together.
- The barge, cart and base building 'lines he lays himself' are untouched. If laid lines arrive, a drum could be one of the things he lays.
