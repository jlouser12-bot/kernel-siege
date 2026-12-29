# feats.js: upgrades that do something new (first batch). Hand over to the main build thread

Built and checked against build 65 as in /mnt/project-files/high-claim/ on 2026-12-29 about 15:00 ET. Never released. Everything is in feats.js. Josh has not seen the pictures yet; they are in this folder.

## Hooks (two lines)
- index.html: `<script src="feats.js?v=NN"></script>` directly after launch.js (it must load before previews.js and main.js; it wraps `step` and `updateGame` lazily on the first frame).
- previews.js, in draw(): after `id.startsWith('grif:') ? griffin.preview(id) :` add
  ` typeof feats !== 'undefined' && feats.models[id] ? feats.models[id]() :`
- Nothing in data.js: the file adds its own BASE_STATS (meteor, dash, cloudRun, floatLine) and splices its upgrades in.
- Optional: one line in the pause menu control list, "B Gale step (keyboard C)".

## What it adds
Pick signatures, tied to ST.pickTier (so picks he owns get them at once, later picks keep earlier ones). The catalog text of t_pick5, t_pick6, t_pick7 gets a sentence appended at load.
- Tier 5+ (sunstone pick) VEIN BURST: on the breaking blow the pieces fountain up, then fly to the pack on spark trails from up to 45 m; pieces beyond pack room drop as normal.
- Tier 6+ (storm pick) ARCS: the breaking blow arcs to the 2 nearest breakable rocks within 9 m and hits each once at 1x pick power. Arc-broken rocks do not arc again (no runaway chain).
- Tier 7+ (prism pick) THE LANCE: trigger held, grounded, no rock in reach: a beam cuts the rock he is looking at within 14 m, 0.6x power every 0.34 s (about 40% of hand speed). Stays locked while held.
New upgrades (ids, never rename):
- a_meteor "Meteor landing" (Air, after a_balloon, needs a_glider1; 6 steel + 3 sunstone; stat meteor). Landing out of a dive (hero.dive > .5 within the last .3 s and falling faster than 12 m/s) hits every breakable rock within 4 to 8 m (by dive speed) at 2x power falling to 1x at the rim. Skips rocks when the pack is full, like the thunder charge.
- f_dash "Gale step" (Foot, after f_storm, needs f_gust; 4 steel + 3 skyglass; stat dash). B on the pad, C on the keyboard, no touch button yet. 30 m/s for 0.2 s the way he is moving, 2.5 s cooldown, one per airtime. Not while a panel is open, on a cable, in the barge, thrown by a drum, aiming a drum (launchers.aim), or standing at the workbench (B opens the catalog there). HUD line #gale under the charge line.
- f_cloud "Cloud treads" (Foot, after f_wind, needs f_dash; 4 cloudsteel + 3 storm crystal; stat cloudRun 1.1 = seconds). Running (not walking) off an edge with at least 2.5 m of air below keeps him level for 1.1 s; ends early on real ground, a jump, or slowing down. Once per time off the ground. hero.grounded is true while it lasts so the run cycle plays and a jump works; updateGame is wrapped so the save never records the mid-air spot and mining is off.
- p_float "Float line" (Pack, after p_pack6, needs p_pack4; 6 stormsilver + 3 sunstone; stat floatLine 30). Adds 30 to ST.packCap (computeStats is wrapped). One balloon shows per 5 pieces of overflow, 6 at most; purely a picture of what is already in S.pack, so nothing new can be lost.
Save: S.seen.featBurst, featArc, featLance, featMeteor, featDash, featCloud, featFloat (first-time toasts); S.stats.meteors, dashes, cloudRuns. No other save changes.

## Mobility budget (tests/feat_f4.js, with Windrunner boots, run speed 14 m/s, off a flat edge, distance until 2 m below the edge)
- plain run-off 6.0 m; with gale step 12.3 m; with cloud treads 20.8 m; both 27.0 m. Height gained above the edge: 0.00 in every case.
- Jumping off the end of the cloud run rises 2.0 m at most, the same jump he has from any edge; it resets nothing (air jump and air dash are still once per airtime).
- So both add level reach only. Level reach was never the gate (storm wings already glide about 40 m per metre lost); height is, and neither touches it. Dash on flat ground from standing: 7.1 m.

## Balance notes (mine, tune in FEAT at the top of the file)
- Storm rock (40 hp) with the storm pick (26): an arc cracks a neighbour to 35%, it does not break it. A meteor landing among six storm rocks broke all six through the ring plus arcs and filled 30 pieces from one dive (needs 40+ m of height first). If that is too generous, lower meteorHit or meteorMax.
- Effects are small solid sparks, cloud lumps and thin ribbons. Only the arc core and lance core are brighter than white (they bloom a little, for under half a second / while firing). No screen flash or shake.
- Nothing relies on colour: arcs, beam, ring, streaks, balloons are all shapes.

## Checks (all on build 65 with feats.js in)
- tests/feat_f1 (burst + arcs), f2 (lance, time vs by hand), f3 (meteor from a real glide and dive; a plain glide landing does not trigger it), f4 (dash, cooldown, reach table, save spot stays on ground), f5 (float line capacity and balloon counts). Run: ROOT=<game folder> node t.js feat_f1.js.
- The game's own: s70 (504 panels, no errors), s45 soak (no NaN, no falls, no errors; it pressed B 20 times), s56 audit clean (stats and previews found), s23, s33, s38 same as without the file.
- Not checked: Josh's real save (s59), a real controller, the Xbox, the griffin riding or perched while dashing, touch.
