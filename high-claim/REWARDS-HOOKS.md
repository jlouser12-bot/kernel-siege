# Layer rewards (rewards.js): hooks for the main thread

SECRET FROM JOSH: do not tell him or show him what any reward is or does. Say only that every sky now ends in
something special, and that three are already waiting in his yard. Pictures in pictures-secret/ are for threads only.

Built on build 73 files plus the looks thread's hero.js, feats.js 22:07 and griffin.js 4d98220. One file, no edits to
any other file except one script tag.

## The one hook
index.html: `<script src="rewards.js?v=NN"></script>` right after the feats.js tag (it needs game.js, hero.js, ui.js
globals at first tick only, so anywhere after game.js and before main.js works).

It wraps (first tick): moveCamera, UI.input, UI.render, UI.close, UI.build, startGame, computeStats. It adds
state.panel values 'reward', 'sunclock', 'skytable'. main.js already skips play input while state.panel is set.
Save: one lazy key S.rw = { got, home, told, clock, clockAt, sg, starAt, starPos, stars, table }. No ids renamed,
nothing removed. On grant of layer 1 the p_lantern gadget is taken off (it stays owned; the reward does its job) and
a toast says the slot is free.

## What a player sees
When a sky's last piece is built, a sealed brass casket stands near it (toast). Opening it (X) plays a 6 s moment
and a title card. Skies already finished when this build first loads get their caskets in the home yard, so his
save collects layers 1 to 3 at home with no restart (tested on a copy of his save, test c7).

| Sky | Done when | Reward | Limits |
|---|---|---|---|
| 1 home isles | n_lift | Maren's firefly jar: worn; at night motes light him (lantern 2.6, same as the gadget) and settle on up to 5 rocks within 17 m | none needed |
| 2 canyon reefs | g_engine3 | The sun clock in the yard: turn the sky to morning or nightfall; small dial top right | 8 min rest |
| 3 storm belt | g_beacon2 | The stormglass: a small cloud rains on the place a rock he just broke will return, back in about 10 s | 3 drops, +1 per 170 s, sun shower refills |
| 4 crystal heights | n_cable7 | Starfall: at night one star falls near him; crack it for 2 star iron, 4 pieces of his best minable rock, 60+ coin | one per 9 min of play and only at night |
| 5 frost crown | rewards.when('l5') from frost.js | Fire wings (feats/looks/frost threads); casket where frost.js places it; calls frostRoad.grantEmber() and ramps hero.ignite | theirs |
| 6 sunken ruins | g_gate2 | Builders' regalia (griffin.regalia in griffin.js 4d98220); griffin shows it off after the card | theirs |
| 7 ember drift | g_lens2 | The sky table in the yard: eight small islands, an ember over each sky where rock has grown back; panel lists ready rocks and the wait per sky | information only |
| 8 quiet sky | S.seen.summit | The aurora: feats.earnWings('aurora') plus three soft curtains in the night sky | look only (wing power is the feats thread's) |

## Cost
Away from home: about 7 draw calls (jar, glass, drops). In the yard: clock 5, table 3. Each unopened casket 5.
Night adds 1 (motes) and 3 (aurora, after layer 8). All motes and rain are InstancedMesh; no new textures, no menu
pictures, no render targets. Unlit colours are under .9.

## Checked (headless, his save copy, 1371x720 Lightest)
c7: three caskets in the yard open in turn, save fields right, no errors. c3: clock menu, turn, rest. c5: rain cloud
regrows a rock, drop spent; star falls, lands, cracks, pays, position survives in the save. c6: table, panel, aurora,
l6 def registers from griffin.regalia. s70 and s45 clean.
NOT checked: on the Xbox; layer 5 and 6 openings end to end (frost.js and the ruins are not in my copy); layers 6
to 8 "done when" ids (g_gate2, g_lens2, S.seen.summit) are read from data.js, confirm they are the last pieces.
Known small things: the moment's camera can clip a plant in a crowded yard; draw call totals not measured against a
baseline (my baseline run failed), figures above are counted from the meshes.

## API for other threads
rewards.def(id, {name, line, grant(c), has, emblem}), rewards.place(id, x, y, z, yaw), rewards.when(id, fn),
rewards.mod(m), rewards.got(id), rewards.extra[id] = fn (runs after the grant), rewards.treeFree(x, z, pad).

## Update: ship commit 6 of this file's history named in the thread message (second and third pass)
- Foreshadowing: the casket of the sky he is working on now stands SEALED near that sky's last station from the
  start (5 to 10 m from it; prompt "Sealed", X rattles it and says it is waiting for this sky). When the last piece is
  built it wakes with a toast and can be opened. On his save it stands by the Frost mast now (test c9).
- The moment's camera picks the side with a clear view (trees, rocks, big props) and pushes in; casket rattles first.
- Starfall leaves a small crater ring; stormglass has splashes and a rainbow; firefly jar larger with a dusk chime.
