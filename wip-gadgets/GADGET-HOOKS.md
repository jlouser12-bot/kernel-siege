# New gadgets (thread "Build new gadget upgrades"): hand over to the main build thread

Each gadget is one file of its own. Nothing here is released; the main build thread merges and releases. Built on build 63, then moved onto build 67 (with roads.js) and retested there.

## 1. Grapple line (grapple.js): READY TO MERGE. Josh chose "Yes, add it" on the card, 2026-12-29 15:07 ET, after seeing the pictures

Pictures: pending/grapple-aim.png, grapple-fire.png, grapple-haul.png, grapple-swing.png, grapple-over.png.

### Hooks (four small edits)
- index.html: `<script src="grapple.js?v=NN"></script>` right after launch.js (it must load after launch.js and before main.js).
- main.js step(), directly after the line `if (state.launch) return launchers.fly(dt, held);`:
  `if (state.grapple && grapple.fly(dt, held, mx, mz)) return; /* on the grapple line (grapple.js) */`
- data.js BASE_STATS: add `grapple: 0, grappleLen: 0, grappleLift: 0` (tests/s56 flags the stats otherwise).
- previews.js, in the `Object.assign(MODELS, { ...` line: add `f_grapple1: () => grapple.preview(), f_grapple2: () => grapple.preview(),`

No other shared file is touched. grapple.js does these things to shared state by itself, so you know where to look:
- replaces the global `blast` with a wrapper (RB / key Q): the line when a target mark is showing, otherwise the thunder charge exactly as before.
- wraps `hero.animate` (hanging pose, casting arm). The griffin's wrap wants to be outermost: grapple.js loads before griffin wraps at run time only if griffin wraps lazily; if griffin wraps at load, load order griffin.js, launch.js, grapple.js already puts mine outside it, same as launch.js does today. Nothing broke in tests with both in.
- pushes one sphere into `canopies` (the camera's own pull-in rule) and moves it to where rock sits between him and the camera while he hangs.
- inserts `f_grapple1`, `f_grapple2` into UPGRADES after `f_climb` (On foot tab). Ids never to be renamed.
- adds `i.rayGrid` to each island object the first time a ray comes near it (a grid of its triangles; about 0.02 to 0.09 ms a ray; the three.js raycaster took 2 ms a ray on the home island).
- save: S.seen.grapple, S.seen.grappleAim, S.seen.grapple2, S.stats.grapples. Nothing else; the line itself is never saved (a reload drops it).
- reads pad buttons 5 (RB, through blast), 7 (RT reel), 6 (LT pay out), 1 (B let go), 0 (A leap) and keys Q, R, Shift, X, Space.
- CLASH TO SETTLE WHEN feats.js GOES IN: f_dash (Gale step) is on B. While `state.grapple` is set, B means "let go of the line", so the dash should do nothing then (one check of `state.grapple` in feats.js). I moved my keyboard key from C to X because the dash uses C.
- North road: the line reaches 20 m, then 30 m, and my swing ignores sinking air, so a lane up to about 28 m wide can be crossed by firing at the far island's flank and reeling in. That is a third way across next to drums and bellows; the 60 m ray lane stays out of reach. Say if you would rather the line would not bite across a sink lane and I will add a gate you can call. RT still mines while he hangs if a rock is in reach.

### How it plays
- Look at rock: a white target mark (ring, dot, four ticks) shows where the claw will bite. It needs rock within the line's reach, and when he stands on the ground the spot must be at least 2.2 m above his feet (so RB next to ordinary rocks is still the thunder charge). The view line runs a little above the middle of the screen, and if it finds nothing it tries a few lines above and beside it, so a controller does not need to be exact.
- RB fires. Standing: the line is out, he can still walk; hold RT and he is hauled off his feet, or step off an edge and swing. In the air: he swings at once.
- On the line: RT reels in, LT lets line out, the stick swings, A leaps off (hold A and the wings open), B lets go. RB at a new mark swaps to it (that is how he climbs an overhang in two shots).
- Reeled in under an edge with RT held, he hauls himself over it (up to 6 m above the claw) and stands on top. That spot becomes his fall-back footing (safe, lastCamp).
- A fall can be caught: fire at the flank of the island he fell from and reel back up.

### Numbers (GRAPPLE at the top of grapple.js)
- f_grapple1 "Grapple line": 8 stormsilver, 6 steel, 2 storm crystal. Reach 20 m, hauls up to 10 m above where he last stood, reels 9 m/s.
- f_grapple2 "Stormsilver reel": 6 cloudsteel, 4 prism, 3 storm crystal. Reach 30 m, up to 15 m, reels 13.5 m/s.

### The mobility budget, measured
- The ceiling is `top = max(last ground he stood on + grappleLift, his height when the claw bit)`. On the line his feet never pass it; a ledge may be up to 0.8 m above it for the haul-over; letting go cuts his upward speed so he cannot coast over it, and takes the air jump. A second shot from the line keeps the same ceiling. No firing during a drum throw.
- tests/gr5.js (worst case: he hangs in the air beside the higher island, as high as his last footing allows, re-fires at the best mark, reels, leaps): reef3>belt1, belt2>crest4, belt2>crest1, crest5>frost3, crest2>frost1, frost4>ruin1, frost2>ruin1, ruin2>ember1, ember2>quiet1 all NOT reached, highest point exactly 15.0 m above his footing. Inside a sky it does reach: crest4>crest1 (10.7 m), crest1>crest3, crest1>crest2 (12.4 m), frost5>frost2 (11.3 m).
- FOR YOU TO KNOW (not caused by the grapple): since frost4 "Aurora ledge" was added, the smallest step up to the next sky is frost4 (top 204.2) to ruin1 (rim 220.9 to 221.3): about 16.7 to 17.1 m, not 21.7. A 16 m bellows on frost4 plus climbing spikes (catch up to 2.4 m) could skip the Ruin line cable (ruin1 is only visible once cable8 is built). The grapple stays under it at 15 + 0.8.
- tests/gr4.js: random buttons for 10 minutes of play on seven islands: no error, no NaN, never more than 7.6 m above his last footing.

### Checks run with grapple.js in (build 63, then again on build 67)
- tests/gr1 (two-shot climb onto the spire), gr2 (swing, reel, leap into a glide), gr3 (fall off the home island, catch, haul back up), gr4, gr5, gr6 (cost per frame: advance 0.40 ms with the grapple owned, 0.31 ms without, headless), gr7 (the pictures).
- pre.sh set on build 67: s70, s45, s38, s56, s4, s23 clean. s33 (n 284 of 285) and s37 ("prism,crests4,5,3.5,1") give the same output on build 67 without grapple.js, so they are not from the grapple. s59 not run (I have no copy of Josh's save here): please run it.
- Not checked: a real controller, the Xbox, touch buttons (none added), sound by ear.

## Grapple gate (asked for by the main thread, 15:29 ET)
grapple.js now has `grapple.block`, null by default. Set `grapple.block = (from, to) => true/false`; when it returns true the claw will not bite at `to` (both are world Vector3; `from` is his chest). Two changed lines in grapple.js: `valid()` and the return object (now `const api = {...}`). Test gr8.js: marks show, vanish while block returns true, come back. Take the whole file from this folder; nothing else in it changed since build 69.

## 2. Thumper (thumper.js): READY TO MERGE on the coordinator's call (15:31 ET; Josh's standing release rule, no movement, no progress cost). Yield cut to modest after the coordinator's note. Josh asked for surprises: describe it to him in a line, not the details.
What it is: Pack menu row "Thump the ground here". A brass piston stands up in front of him and pounds three times. The third blow rolls a ring of stones out over the island: the nearest broken rocks come straight back up (at most 4, tier two 8), geodes (1, tier two 2) (cracked bowls holding the best thing that island grows that his pick can cut) rise near the piston, and with the second tier standing rocks are shaken loose (the game's own `n.charged` bonus, +3 pieces) for 45 seconds. Then that island rests 50 minutes of play and the thumper itself winds for 10 minutes before it can be set down anywhere (Josh, 15:35 ET: "Go ahead and put the thumpers in the game. Make it have a long cooldown time though."). A thump on a resting island still rings but gives nothing and does not start the 10 minutes. It gives no movement at all, so no mobility budget.

Hooks (four, all one line):
- index.html: `<script src="thumper.js?v=NN"></script>` after grapple.js.
- ui.js, pack menu, after the ventRow line: `if (ST.thump) rows.push(thumper.packRow(() => this.close()));`
- data.js BASE_STATS: `thump: 0` (s56 flags it otherwise).
- previews.js MODELS: `t_thumper1: () => thumper.preview(), t_thumper2: () => thumper.preview(),`

Ids (never rename): t_thumper1 "Thumper" (8 steel, 4 stormsilver, 2 gear; reach 22 m, 4 rocks back, 1 geode), t_thumper2 "Deep thumper" (6 cloudsteel, 3 prism, 2 storm crystal; whole island, 8 rocks back, 2 geodes, loosens rocks 45 s). Tools tab after t_pearl. Stat `thump`. Save: `S.thump = { next: playtime, rest: { isleKey: playtime }, geo: [{ k, x, z, t, u }] }`, `S.seen.thump`, `S.stats.thumps`. All additive.
Geodes are real entries in `nodes` with ids `geode@isle:x,z` and a `geode` field, added and removed by thumper.js (it cleans S.nodes and S.nodePos after one breaks). They never hold bellquartz, glowsilk or lodestone (THUMP.skip), and those are not woken early either. Dig spots are not woken.
Numbers are in THUMP at the top of the file.

Checks: th1 (home island, tier 1: 4 rocks back, 1 geode, second thump on a resting island gives nothing), th2 (crest1, tier 2, pictures), th3 (geodes survive a reload, expire cleanly with node and collider counts back to the start, a thump on every island: no errors; ring costs 0.19 ms a frame headless). pre.sh on build 67 + grapple + thumper: s70, s45, s38, s4, s23 clean, s56 clean once `thump: 0` is in BASE_STATS, s33 and s37 as on plain 67.

## Grapple: RB toggles (Josh, 15:50 ET: "make it so that the grapples on with the RB button, and then it also releases with another press of that button")
grapple.js in this folder: RB fires; RB again on the line lets go (B still lets go too, A still leaps). The old "RB from the line swaps to a new mark" is gone: he lets go and fires again, which works in mid-air (test gr9.js). Changed lines: fire() (one early return), two hint texts, the header comment, and `state.kite` added to busy() for the coming kite posts (harmless without them). gr1.js's second shot relied on the swap and no longer applies; gr2, gr3, gr8, gr9 pass. The height cap is unchanged.

## Kite posts (kites.js) — REJECTED by Josh 2026-12-29 16:16 ET. Never merge. File kept as history only.

## Wind streams (streams.js) — APPROVED by Josh on a card 2026-12-29 16:33 ET ("Yes, add it"). Ready to merge.
Josh chose this on a card and added: "make it so that the wind streams are not more convenient than the flying of the griffin. So maybe they take a bit of a longer route than a direct one, and they're not faster than the griffin."
Built and tested on build 71. Hooks (4, no main.js hook):
1. index.html: `<script src="streams.js?v=NN"></script>` after thumper.js (needs mkVent, vents, stations, colliders, canopies, main, HOME)
2. ui.js pack rows: `if (ST.stream) rows.push(streams.packRow(() => this.close()));`
3. previews.js MODELS: `n_stream1: () => streams.preview(), n_stream2: () => streams.preview(),`
4. data.js BASE_STATS: `stream: 0`
Ids: n_stream1 "Wind beacons" (6 stormsilver, 6 skyglass, 2 gear; 2 beacons, stream 7 m wide each side), n_stream2 "Third beacon" (5 cloudsteel, 2 prism, 4 stormsilver; 3 beacons, 9 m). Network tab after n_drum2. Stat stream. Save: S.streams [{x,y,z,k}], S.seen.windBeacon/windRide, S.stats.windBeacons/windRides.
How it works: a wind vane stands at main local (6,-20) (first clear spot of STREAM.yard) with an ordinary mkVent updraft 9 m tall beside it (only while a beacon stands). From its top a path runs to 6 m above each beacon: bowed sideways by about a quarter of the distance with bends, climbing all the way, never above the beacon. While he glides within the radius of that path, one extra entry in `vents` (streams.hold) follows him with its top at the path height, so the game's own updraft rule holds him up. Nothing pushes him along; his ground speed inside is capped at STREAM.cap = 12 m/s (griffin cruise 16 to 19). Outside the radius he just glides.
Rules: beacons only where he stands on an island, 60 m or more from the vane, 30 m from each other, not in roadN.lane(p); the path may not pass through roadN lanes unless the beacon is on a crestn island; no route that touches rock (the plant is refused instead).
Checks (tests w1s, w3s): bot following the streaks reaches the Great Bell (405 m straight, 584 m by stream) in 57 s and lands 1 m from the beacon; crest1 in 29 s; a bot that ignores the stream and flies straight drops out and falls; 41 of 45 island spots get a clear route (reef3, belt2, ruin1, quiet1 refused), route length 1.14 to 2.4 times the straight line (median 1.36); no route rises above its beacon; no route in a north lane; third beacon limit and too-close-to-home refused; hidden without the upgrade; pre.sh on build 71: s70 525 panels no errors, s45, s38, s56 bad [], s4, s37 [], s23 clean, s33 unchanged (ray0..2).

## Cloud line (cloudline.js) — ready to merge (not a movement gadget; Josh gets a two-line description, details are surprises)
Built and tested on build 71 together with streams.js. Hooks (3, no ui.js or main.js change):
1. index.html: `<script src="cloudline.js?v=NN"></script>` after thumper.js (after streams.js if both go in, so the two yard pieces avoid each other)
2. previews.js MODELS: `t_line1: () => cloudline.preview(), t_line2: () => cloudline.preview(),`
3. data.js BASE_STATS: `cloudLine: 0`
Ids: t_line1 "Cloud line" (4 steel, 3 stormsilver, 1 gear), t_line2 "Deep sinker" (4 cloudsteel, 2 prism, 2 gear). Tools tab after t_thumper2. Stat cloudLine. Save: S.cloud {n, rest, got, paid}, S.seen.cloudCast, S.stats.cloudCatches.
What it does: at the rim of any island a station `cloudline` follows him and offers "Cast the cloud line" (hidden when another station is in reach). A lure hangs in the wind below; after 4 to 9 s (2.5 to 6 s at tier 2) it bites for 1.9 s (lure jerks, rod bows, clink); X reels in. Catch: 2 to 3 (3 to 4) pieces of something that island's own rocks give (never the road-end materials, never above his pick tier), dropped at his feet as normal chunks; or 22%: a crate of coins (8 to 16 at home, up to about 150 at the top, tier 2); or 20% (30%): a curio. 18 curios, three per height band (CLOUD.heights), shown on a rack in the yard (station `curiorack`, first clear spot of CLOUD.yard; with streams loaded it lands at main local (0,16)). A full band of three pays 60 x band coins once. Each island gives 4 catches, then rests 15 min of play. Walking away reels in. No movement of any kind.
Checks (tests c1, c2, c4): cast, bite, reel and rest on crest1; walking off reels in; 48 islands have a rim to cast from (quiet1 and the four wrecks do not); 60 catches per sky: about 2.4 pieces per catch and 10 to 20 crates; all 18 curios obtainable; pre.sh on build 71 with both files: s70 546 panels no errors, s45, s38, s56 bad [], s4, s37 [], s23 clean, s33 unchanged.

## Rock garden (garden.js) — ready to merge (base gadget, no movement; Josh gets a two-line description)
Built and tested on build 71 together with streams.js and cloudline.js. Hooks (3, no ui.js or main.js change):
1. index.html: `<script src="garden.js?v=NN"></script>` after cloudline.js (it reads POND, streamDist, canopies, nodes, NODE_TYPES, chunkGeo, main, HOME)
2. previews.js MODELS: `w_garden1: () => garden.preview(), w_garden2: () => garden.preview(),`
3. data.js BASE_STATS: `garden: 0`
Ids: w_garden1 "Rock garden" (30 stone, 6 iron, 4 skyglass; one bed, three plots), w_garden2 "Second bed" (8 steel, 4 stormsilver, 2 prism; three more plots, a third faster). Workshop tab after w_works. Stat garden. Save: S.garden [ {it, t} or null ] by plot number, S.seen.gardenPlant, S.stats.planted/harvested.
What it does: stations `gardenplot` in front of each plot. Empty: X plants the highest-priced raw ore in his PACK (2 pieces; only items that are `natural`, dropped by a non-dig rock, not stone, not the road-end three). It grows on S.playtime: 15 min (11 min 15 s at tier 2), five pieces appearing and swelling in steps. Ripe: a flag stands up and the knot trembles; X drops what a wild rock of that ore drops (3 to 6 pieces) as normal chunks. So about 4 extra pieces per plot per quarter hour.
Placement: the two beds take the nearest clear, level ground to the cabin (9 to 26 m from HOME, away from the pond, stream, trees, rocks, stations): with all three of my files loaded that is main local (4,8) and (16,0). NOTE: (4,8) lies on the dirt path by the cabin; if base building wants that ground, put preferred local spots at the front of GARDEN.yard.
Checks (test g1): plant takes the finest ore and 2 pieces; prompts show minutes left; early X keeps the plant; harvest gives the pieces and frees the plot; second bed hidden at tier 1; pre.sh with all three files: s70 546 panels no errors, s45, s38, s56 bad [], s4, s37 [], s23 clean, s33 unchanged.

## Order board (orders.js) — ready to merge (base gadget, no movement; Josh gets a two-line description)
Built and tested on build 71 together with streams.js, cloudline.js and garden.js. Hooks (3, no ui.js or main.js change):
1. index.html: `<script src="orders.js?v=NN"></script>` after garden.js
2. previews.js MODELS: `w_orders1: () => orders.preview(), w_orders2: () => orders.preview(),`
3. data.js BASE_STATS: `orders: 0`
Ids: w_orders1 "Order board" (6 iron, 8 copper, 20 stone), w_orders2 "Standing accounts" (8 steel, 4 stormsilver, 2 gear). Workshop tab after w_works. Stat orders. Save: S.orders {slate[3], known, stamps, n}, S.stats.orders.
What it does: a notice board with three slates (stations `orderslate`). Each slate asks for one or two things he has held before (anything with a price except stone-only orders and the road-end three), sized to a plain value of 30 coins at the first pick up to about 220 at pick tier 10, and pays 1.3 times the plain price (1.6 at tier 2). X takes the goods with take() (stockpile first, then pack) and pays. A filled slate is rewritten after 5 min of play (3 at tier 2); an unfilled one after 25 min. Every fourth order a parcel of 3 to 4 (5 to 7) pieces of one of the two dearest raw ores he has ever held drops in front of the board.
Placement: nearest clear level ground to the cabin; with all my files loaded that is main local (8,6), next to the first garden bed. Preferred spots can go in ORDERS.yard.
Checks (test o1): 26 orders filled in a row, 6 parcels, pay 144 to 480 coins at the top pick and tier 2; a short order takes nothing; stale rewrite; save and reload; pre.sh with all four files: s70 546 panels no errors, s45, s38, s56 bad [], s4, s37 [], s23 clean, s33 unchanged.

## POLISH + RETUNE PASS (17:49 ET) — built and tested on build 75; replaces cloudline.js, garden.js, orders.js, thumper.js; adds gkit.js and trinkets.js
Files in gadgets/: gkit.js (NEW), cloudline.js, garden.js, orders.js, thumper.js, trinkets.js. No id, stat or save key changed; saves made on build 75 load as they are.
Hooks:
1. index.html: `<script src="gkit.js?v=NN"></script>` BEFORE cloudline.js (cloudline, garden, orders and trinkets all use it). It adds three draw calls in all (cloud lumps, chips, and ribbons only while fishing) and sets scene.onBeforeRender (chains any earlier one) so a held thing and an arm pose can be set after hero.animate without wrapping it.
2. index.html: `<script src="trinkets.js?v=NN"></script>` after orders.js
3. previews.js MODELS: `p_bounty: () => trinkets.previewBell(),`
4. data.js BASE_STATS: `bounty: 0`
What changed to look at:
- Cloud line: he holds the rod (three lengths that bow, a crank that turns, a tip bell that jingles on a bite), winds up and casts, the lure flies out in an arc, wisps cross on the wind, the catch comes up swinging in a net and is held up; a curio is shown turning over his hand. Line and lure tails are ribbons (the old 1 px line was nearly invisible). 18 curio models that look like what they are; the rack is a small cabinet with a star over each finished sky; the teacup steams. Reel now takes 1.7 s and a short show follows (0.7 to 2.6 s); rewards are given at the end of the reel as before. crowded() can no longer recurse (re-entry guard), whatever other stations do.
- Rock garden: the two pieces are tossed in; knots breathe and now and then push a chip out when he is near; a dial on a stake behind each plot (in the bed mesh; one small hand per planted plot) goes once round as it grows; a pennant runs up the stake when ripe; X makes the knot swell and split for a third of a second, then burst.
- Order board: chalk is wiped and written line by line; a brass seal is thumped onto a filled slate; the parcel comes down on a parachute in front of the board and bursts open after about 3 s.
- Bounty bell (p_bounty only; the courier swallow is gone for good): a thin ring spreads from the ringing rock, the brass ring shrinks as the minute runs out, a flourish when found.
Balance retune (upgrades thread's estimate, coordinator's ask):
- thumper.js: Deep thumper wakes 6 rocks (was 8), loosening lasts 20 s (was 45). Also (17:51 ET) dust lumps at each blow and chips where a rock comes back or a geode heaves up, through gkit when it is loaded (the file still runs without it).
- orders.js: parcels 3 to 4 pieces at both tiers (tier 2 was 5 to 7) and at most one parcel per 10 min of play (S.orders.parcelT; the fourth stamp waits).
- Second tiers a sky later: t_thumper2, t_line2, w_garden2 and w_orders2 each now need glacier ice (frost crown) in place of prism or stormsilver. Owned upgrades are untouched.
Checks on build 75 with all files: cp1, gp1, op1 (pictures pending/polish-*.png), tr1, c1, c2, c4, g1, o1, th1 all pass with no errors; pre.sh: s70 567 panels no errors, s45, s38, s4, s37 clean, s33 unchanged; s56 and s23 report the same preview entries on the untouched live build 75 as with my files (those two tests look stale against the one-at-a-time menu pictures).

## Trinkets (trinkets.js): bounty bell — see the polish section above for hooks (courier swallow REMOVED: nothing may carry his pack home)
Built and tested on build 71 with the four files above. Hooks (3, no ui.js or main.js change):
1. index.html: `<script src="trinkets.js?v=NN"></script>` after orders.js (or after thumper.js if it goes in alone)
2. previews.js MODELS: `p_bounty: () => trinkets.previewBell(), p_courier: () => trinkets.previewBird(),`
3. data.js BASE_STATS: `bounty: 0, courier: 0`
Ids (track gadgets, gadget: true, after p_drone): p_bounty "Bounty bell" (4 bronze, 4 tin, 1 gear; fx bounty), p_courier "Courier swallow" (4 steel, 2 gear, 3 skyglass; fx courier). Save: S.trinkets {bellNext, birdN, birdRest}, S.seen.bountyBell/courier, S.stats.bounties/couriered.
Bounty bell (only while worn): every 4 min of play one standing rock within 46 m on his island gets the game's own n.charged (+3 pieces) for 60 s, trembles, has a small brass ring turning over it, and pings faster and higher the nearer he is. Nothing if it runs out.
Courier swallow (only while worn): while the pack is full and he is more than 25 m from HOME, every 2.2 s it moves 4 pieces of his most plentiful pack item into S.stock. After 60 pieces it rests 10 min of play.
Checks (test tr1): bell rings a storm rock 12 m off, bonus counted on the break, no second bell before 4 min, runs out after a minute, silent when taken off; swallow moves 4 per beat, tires at 60, takes nothing at home; pre.sh with all five files: s70 567 panels no errors, s45, s38, s56 bad [], s4, s37 [], s23 clean, s33 unchanged.

## Seam loupe (loupe.js): wearable mining gadget — ready to merge AFTER the polish pass (needs gkit.js); saved 18:10 ET, built and tested on build 76
Hooks (3):
1. index.html: `<script src="loupe.js?v=NN"></script>` after trinkets.js and BEFORE feats.js (it wraps hitNode; feats' own wrap must sit on top of it)
2. previews.js MODELS: `p_loupe: () => loupe.preview(),`
3. data.js BASE_STATS: `loupe: 0`
Id p_loupe "Seam loupe" (track gadgets, gadget: true, after p_drone; 4 skyglass, 3 bronze, 1 gear; fx loupe). Save: S.seen.loupeSeam/loupeSplit, S.stats.splits. Nothing else stored (a rock's seam lives on the node object until it breaks).
What it does, only while worn: about one rock in three (LOUPE.share .34) has a seam. At the nearest such rock within 11 m a brass needle over the rock points to one side, a wedge taps the rock there and an arc marks the ground. If his own pick lands the breaking blow while he stands within about 55 degrees of that side, the rock gives 1 more piece (LOUPE.bonus) with a crack of chips. Own pick only: it needs mining.target === n and hero.mine, and ignores shatter chains. Yield: about +1 piece on a third of rocks, roughly +6% when always used.
Cost: three small meshes shown at one rock at a time; a node scan every quarter second within 11 m.
Checks (lp1 on build 76 with all my files): good side counts a split every time, wrong side never, nothing shown or paid when taken off, no errors; s70 630 panels no errors, s45 and s4 clean.

## BATCH 18:20 ET for the build after 77 (built on 76, files unchanged in 77 except as below) — Josh's two wind asks, the balance rule, the seam loupe
Take from gadgets/: streams.js, gkit.js, cloudline.js, garden.js, orders.js, thumper.js, loupe.js (new, hooks in its own section above), and apply sinking-air-wisps.md to roads.js. No new hooks except loupe's three.
1. streams.js — Josh 18:10 ET: "make the stream of air a little bit prettier... I don't like the squiggles that are moving" and "reduce the amount of these wind things I can have to only one" (coordinator reads that as wind beacons; he may correct it).
   - Streaks are now 20 soft tapered wisps (was 46 curled ribbons, up to 138): camera-facing strips with a rounded head and a long fading tail, vertex alpha, no spin, slower. Still one instanced mesh, one draw call, fewer triangles.
   - One beacon, one stream (STREAM.beacons [0,1,1]). Raising it elsewhere moves it; the pack row says "Move the wind beacon here". A save with more than one keeps the newest and tells him the other is back in his pack. n_stream1 renamed "Wind beacon"; n_stream2 (id kept) is now "Steady stream": the wider radius it already had plus a sideways nudge toward the middle near the edge (STREAM.ease 1.6 m/s; never along the stream, speed cap unchanged).
   - Checks: w1s flight unchanged (Great Bell 57 s, crest1 29 s, vmax 20 in glide as before, lands 1 m from the beacon), w5 (second raise moves it, old two-beacon save trimmed), no errors. Pictures pending/wind-stream-before-after.png.
2. roads.js sinking air — same family, per the coordinator: gadgets/sinking-air-wisps.md has the two exact replacements (geometry line and material). Same count, same draw call. Picture pending/sinking-air-before-after.png. I did not touch your roads.js.
3. Balance rule (upgrades thread, after Josh 18:03 ET on grinding): gkit.old(item) is true only for ores whose lowest island is in a sky BELOW the highest sky he has stood in (S.gadTop, by island height bands; seeded from broken rocks), and never a road-end ore (gkit.ROAD: bellquartz, glowsilk, lodestone, geyserite, northlight, ivory, skycoral, cogstone, runeslate, anchorlead). Garden plants only such ore, order parcels send only such ore, thumper geodes hold the best such ore (from a lower sky if the island's own is too new). Skip lists in all four files extended. Check bal1; g1, o1, th1, th2, gp1, c1 clean.

## Surveyor's cairns (cairns.js): a discovery goal for the high skies — ready to merge (needs gkit.js); saved 18:26 ET, built and tested on build 76 with all my files
Hooks (3):
1. index.html: `<script src="cairns.js?v=NN"></script>` anywhere after gkit.js (I load it after loupe.js). It works out its sites on the first frame of play, so later sky files may load after it.
2. previews.js MODELS: `t_cairn: () => cairns.preview(),`
3. data.js BASE_STATS: `cairn: 0`
Id t_cairn "Surveyor's kit" (track tools, after t_line2; 4 steel, 3 skyglass, 1 gear; fx cairn). Save: S.cairns {isle key: 1}, S.cairnSky {band: 1}, S.stats.cairns.
What it does: every island of gkit band 3 and up (crystal heights upward) with R of 6 or more gets one survey stake at its highest clear, level point (49 on build 76: 21 crystal heights, 23 frost crown, 5 above; new islands are picked up by themselves). Station id 'cairn' at the stake: X stacks a cairn for 4 pieces of that island's commonest ore from his PACK (free where the island has no plain rocks). Pays 25 coins x (band - 1) per cairn and 160 x (band - 1) once for a finished sky (crystal heights in all about 1,370 coins). It spends ore and hands none out.
Cost: two InstancedMesh (stakes, cairns), two draw calls in all; only islands within 260 m and visible are drawn.
Checks (ca1): short of ore refuses and tells him what to carry; with ore it takes 4, pays 50, hides the stake, counts 20 left; finishing the sky pays the bonus once; nothing shown without the upgrade; no errors; s70 clean. Picture pending/cairns.png.

## Falling stars (stars.js): a night game for the high skies — ready to merge (needs gkit.js); saved 19:15 ET, built and tested on build 78 with all my files
1. index.html: `<script src="stars.js?v=NN"></script>` anywhere after gkit.js (I load it after cairns.js). It places its yard jar on the first frame of play, so later yard pieces may load after it.
2. previews.js MODELS: `t_starnet: () => stars.preview(),`
3. data.js BASE_STATS: `starnet: 0`
Id t_starnet "Star net" (track tools, after t_cairn, else after t_line2; 4 cloudsteel, 4 skyglass, 2 prism; fx starnet). Save: S.stars { n, wing, gifts }, S.seen.starFall, S.stats.stars.
What it does: during the dark part of the day (S.clock .80 to .985, about 5.5 of the 30 minutes), while he stands in gkit band 3 or higher, one star every 40 to 65 s drifts down over 17 s to an island within 110 m that is in a sky he has stood in (gkit.top), at most 9 m above him and 32 m below, preferring where the camera looks. It rests 80 s with a thin thread of light over it, then fades. Touch within 2.3 m: 20 x (band - 1) coins and one star for the jar; touched while still falling and he is in the air: double ("caught on the wing"). Jar station id 'starjar' in the yard (searches clear level ground near the cabin, first choice main local -6,10): up to 24 lights inside; gifts of 150 x (1..5) coins at 5, 15, 30, 50, 80 stars. Hands out no ore.
Cost: one star mesh with a halo child and one 14-point ribbon while a star exists; jar = one merged mesh, one glass cylinder, one InstancedMesh of up to 24 octahedra. Nothing drawn without the upgrade.
Checks (st1): nothing by day, nothing below band 3, falls and rests, touch pays 40 on the crystal heights, on the wing pays 80, the fifth star pays the 150 gift once, jar prompt reads right, off without the upgrade, no errors; ca1, lp1, c1, th1, g1, o1, w5 no errors; s70 672 panels no errors. Pictures pending/falling-star.png, pending/star-jar.png.

## Gem wheel (gems.js): a collection that spends ore — ready to merge (needs gkit.js); saved 19:28 ET, built and tested on live build 79 plus stars.js
1. index.html: `<script src="gems.js?v=NN"></script>` anywhere after gkit.js (I load it after stars.js). It places its two yard pieces and lists its ore kinds on the first frame of play, so later files may load after it.
2. previews.js MODELS: `w_gems: () => gems.preview(),`
3. data.js BASE_STATS: `gems: 0`
Id w_gems "Gem wheel" (track workshop, after w_orders2; 4 cloudsteel, 2 gear, 2 glacier; fx gems). Save: S.gems { item: 1..4 } (rough, fair, fine, flawless), S.seen.gemAgain, S.stats.gems.
What it does: station 'gemwheel' (a treadle wheel in the yard) takes 5 pieces of one natural ore (stockpile first, then pack; never stone, relics, wool, caps, gears, hearts or anything gkit.scarce / SCARCE) and runs three facets: an on-screen gauge (one small DOM element next to #toast) with a sliding tick and a striped mark; X on the mark is a good facet. 0 to 3 good facets = rough to flawless. The best gem of each kind sits in the case (station 'gemcase', one InstancedMesh, size by cut). Pay: first gem of a kind 2 x ore price within 30 to 150 coins; bettering a kind 20 coins a step; every fifth flawless gem 200 x n coins. Walking away mid-cut gives the ore back. 15 kinds on build 79; kinds from later sky files are picked up by themselves (up to 24).
Cost: wheel 2 meshes, case 1 mesh + 1 InstancedMesh; nothing drawn without the upgrade.
Checks (gm1): prompts, takes 5, three good facets = flawless and 150 coins for prism, a poor cut = fair and 30, a recut to flawless pays 40, walking away refunds, case counts, hidden without the upgrade, no errors; st1, ca1, g1, o1, c1 no errors; s70 clean. Pictures pending/gem-wheel.png, pending/gem-case.png.

## Flight ledger (flightlog.js): medals for his own glides and dives, and a landing mark — ready to merge (needs gkit.js); saved 19:55 ET, built and tested on live build 79 plus stars.js and gems.js
1. index.html: `<script src="flightlog.js?v=NN"></script>` anywhere after gkit.js and streams.js (I load it after gems.js). It places its yard pieces on the first frame of play.
2. previews.js MODELS: `a_log: () => flightlog.preview(),`
3. data.js BASE_STATS: `flightLog: 0`
Id a_log "Flight ledger" (track air, after a_storm; 3 cloudsteel, 3 skyglass, 1 gear; fx flightLog). Save: S.flight { glide, dive, mark, medals: { glide, dive, mark } }.
What it does: reads only (hero.grounded, hero.dive, state.ride/zip/skiff/launch/falling, streams.inside); changes nothing about flying. A flight runs from the last ground he stood on to the next landing. Written down on landing: straight-line distance (medals at 120, 220, 340, 480 m; the farthest island is 407 m from home on build 79) and the deepest unbroken dive (25, 50, 90, 140 m). A landing inside the yard mark (radius 2.6 m) after a flight of 120 m or more counts (medals at 1, 3, 6, 10). A flight that touched the griffin, a cable, the skiff, a drum or a wind stream, or ended in a fall, is not written. Each medal pays 60 x its number in coins (1,800 in all). Station 'flightlog' at the stand.
Cost: stand 1 mesh + 1 InstancedMesh (12 medals), mark 1 mesh. On build 79 the mark lands at main local 10,-24 (a search for level clear ground of radius 2.6).
Checks: fl1 (a 176 m flight onto the mark gives the first glide medal and the first mark medal, 120 coins; a short hop onto the mark does not count; a tainted flight is not written; hidden without the upgrade), fl2 (real wings and a real dive: a 57 m dive gives two dive medals), gm1, st1, ca1, g1 no errors, s70 clean. Picture pending/flight-ledger.png.

## Old maps (maps.js): a treasure hunt that turns up while mining — ready to merge (needs gkit.js); saved 20:45 ET, built and tested on live build 80
1. index.html: `<script src="maps.js?v=NN"></script>` anywhere after gkit.js (I load it after flightlog.js).
2. previews.js MODELS: `t_maps: () => maps.preview(),`
3. data.js BASE_STATS: `maps: 0`
Id t_maps "Map case" (track tools, after t_starnet, else t_cairn, else t_line2; 3 cloudsteel, 2 skyglass, 2 glacier; fx maps). Save: S.maps { n, rocks, cur: { k, x, y, z, band } | null }, S.seen.mapFirst, S.stats.chests.
What it does: reads mining.target and hero.mine to notice a rock broken while he is swinging at it (no wrap of hitNode). In gkit band 3 and up, with no map open, such a rock holds a scrap with chance 1 in 28 (first one after 6 rocks, at the latest after 44). The scrap picks a level clear spot on another island 50 to 420 m away, of band 3 up to the highest band he has stood in (gkit.top). A line appended to #hud ("Old map", a turning arrowhead, metres, above/below) points to it. Station 'mapdig' at a ring of five stones with a stake: X digs for 2.6 s, a chest rises and opens: 50 to 90 coins x (band - 1), every fifth chest three times that. Then the next scrap can turn up. No ore handed out.
Cost: one ring mesh and one chest (two meshes) only while a map is open and within 220 m; one small DOM line in #hud.
Checks (mp1): real mining on the crystal isle finds the first scrap on the sixth rock, pointer text right, dig pays 120, the fifth chest pays 390, 60 of 60 picks stay within his top band, hidden without the upgrade, no errors; fl2, gm1, st1, ca1, lp1, th1 no errors; s70 672 panels clean. Pictures pending/old-map-ring.png, pending/old-map-chest.png.

## Wind hoops (hoops.js): easy glide courses between high islands — ready to merge (needs gkit.js); saved 21:37 ET, built and tested on live build 80 plus maps.js
1. index.html: `<script src="hoops.js?v=NN"></script>` anywhere after gkit.js and streams.js (I load it after maps.js). Sites are worked out on the first frame of play.
2. previews.js MODELS: `a_hoops: () => hoops.preview(),`
3. data.js BASE_STATS: `hoops: 0`
Id a_hoops "Hoop caller" (track air, after a_log, else a_storm; 4 cloudsteel, 2 prism, 1 gear; fx hoops). Save: S.hoops { isle key: rings passed | 'clean' }, S.hoopSky { band: 1 }, S.seen.hoopFirst, S.stats.hoops.
What it does: every island of gkit band 3 and up with R of 6 or more that has a lower neighbour 45 to 150 m away at a slope of .16 to .5 gets a horn post on the edge facing it (25 on build 80: 11 crystal heights, 10 frost crown, 4 above; new islands are picked up). Station 'hoop': X hangs 4 to 8 rings (radius 4.6 m, counted at 5.3) on a gently swaying line down to the neighbour, clear of all ground. He glides through them; all rings and a landing on the far island is a clean run: 40 x (band - 1) coins once per post, 120 x (band - 1) once per finished sky. No timer; a missed ring costs nothing; rings go away on landing, after 75 s without take-off, or on a fall. A run that touched the griffin, a cable, the skiff, a drum or a wind stream does not count. It reads hero.grounded and those flags only and changes nothing about flying.
Cost: two InstancedMesh for posts (only those within 260 m and visible), one InstancedMesh of at most 8 rings while a course is called.
Checks (hp1): 25 sites; a simple test pilot with real wings flies crest1 to crests3 clean in 8 s for 80 coins; prompt changes after a clean run; rings time out if he does not take off; hidden without the upgrade; no errors. mp1, fl2, st1, ca1, w5 no errors; s70 clean. Pictures pending/wind-hoops.png, pending/wind-hoops-post.png.

## I.solo skip (saved 21:43 ET) — for the main thread, to take with the next gadget hand-over
At your ask, four fix copies in gadgets/ skip any island with `I.solo` wherever an island is picked as a goal: cairns.js (site filter, same as your edit), stars.js (landing island), maps.js (chest island), hoops.js (both the post island and the island the rings lead to). Each is the live build 80 / merged copy plus that one condition; no hook changes. md5 first 12: cairns 165c07cdcba5, stars 58ec2acae51c, maps d063eeac49cd, hoops 2d8dce40e687.
Not changed, on purpose: garden, orders, thumper and cloudline never pick an island. They pick ores, and all four refuse anything in SCARCE (so lightglass is covered once it is in that set); thumper and cloud line only ever work the island he is standing on.
Check (solo1): with two islands marked solo before play, no cairn site, no hoop post, no hoop target, 0 of 300 map picks and 0 of 40 stars on them; no errors.
