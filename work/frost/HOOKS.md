# Frost crown long roads (layer 5): handover to the main build

Built and tested on build 70 (copied from /mnt/project-files/high-claim/ at 21:20 UTC, 2026-12-29). Not released. Nothing here touches skies Josh has climbed.

## Files
- `frost-data.js` (new, load after data.js): items, rock types, 15 rocks, upgrades, the Ruin line gate.
- `frost.js` (new, load after roads.js): everything else. Tunables in `FROSTCFG` at the top.
- `apply_hooks.py`: `python3 apply_hooks.py <game dir>` makes every edit to the shared files by text anchor, prints `all hooks applied` or the anchors it could not find. Safe to run twice. Copy frost.js and frost-data.js into the game dir first.
- `tests/f0..f7.js`: run with `ROOT=<game dir> node tests/t.js tests/fN.js`.

## What the patcher edits (all inserts, nothing renamed)
- world.js: 22 islands + `FROSTROAD` + `walks` (extra ground, read in groundAt) before `const AURORAS`; a dress line; visibility with the other frost isles (`fr`).
- game.js: ISLES keys; `Object.assign(nodeGeo, FROST_NODEGEO())`; `nodeOpen` checks `frostNodeOpen` for rocks with `road5`; `...FROST_FORMS()` piece shapes; three cables before cable9: `kettleLine`, `loomLine`, `jawLine` (all from frost1).
- main.js: `if (state.frostMove) return frostRoad.move(...)` after the launch line; trolley line in the zip block.
- ui.js: map known/names, pack-menu rows for mirror posts.
- index.html: two script tags.

## What it is
Three roads from the three first stops, seven islands and one side island each, each a new way to travel.
- NORTH, Frozen falls (from the Hot spring): climb ice with the pick; a Grip bar runs down; six frozen steam cocks sit mid-wall, opening one makes a warm shelf that refills grip; a blowhole wall that throws him off on a rhythm. End: the Cauldron, material geyserite.
- SOUTH-EAST, the Lightway (from the Aurora ledge): turn ice mirrors notch by notch to pass a beam on; each lit leg is a bridge of light he walks. One leg holds only at night, one mirror needs salt, one a cast lens, the last bridge blinks on a wheel. End: the Loom, material northlight.
- EAST, the Whale road (from the Whale fall): five ice chutes, 354 m. Speed carries from chute to chute while he keeps clean; a broken chute to hop; ice blocks to steer round. The frozen Jaw only breaks if he arrives with 4 clean chutes. End material spiral ivory.
- Great work on frost2: builders' hoist in three parts (boiler, lamp, drum), one per material. `n_cable9` (Ruin line) needs all three, through a getter on its `needs`. Never applies to a save that owns n_cable9. Switch: `FROST_GATE` in frost-data.js.
- Falls: rest rings along each road (lastCamp.ring), nothing costs progress. Cables home from each end.

## New ids (never rename)
Items geyserite, northlight, ivory. Upgrades n_kettle, n_loom, n_jaw, n_trolley (ride cables faster, let go mid-line), n_lightpost (two posts he sets down throw a light bridge up to 34 m, 4 m rise, 3 at once), f_claws (catch ice faces in flight, double grip), g_hoist_boiler, g_hoist_lamp, g_hoist_drum. Stats kettleLine, loomLine, jawLine, trolley, lightPosts, iceClaws, hoistBoiler/Lamp/Drum. Save: S.road5 {l, n, w}, S.lbridges, S.lpost, S.seen.frost*, S.seen.iceClimb, S.seen.iceSlide, S.stats.loom/boil/jaw/lbridge.

## Checks (all on build 70 + hooks)
- f0 heights: new ground 178.5 to 199 m; ruin1 lowest ground 220.3; nearest new island to ruin1 is 55 m out at 199 m, so 16 m of lift does not reach. Crystal heights ceiling (154 + 16) is below the lowest new ground.
- f1 Lightway bot: all mirrors, all bridges walked, Loom opens. f2 Frozen falls bot: six walls, six cocks, Cauldron. f3 Whale road: no-input ride falls at the gap, late start fails the Jaw, full ride opens it in 23.5 s. f4: gate, end rocks hidden until earned, trolley, mirror posts with refund, claws.
- Game's own: s70 (567 panels, no errors), s56 audit clean, s23 old save, s38 all cables both ways, s45 soak, s4 pass. s33 lists stations cock_k1/k2/k4, icepack, lpost as "no ground": they sit on walls by design.

## Things to know
- Picture cost: about 140k more triangles and 25 to 40 more draw calls per frame whenever the frost sky is shown (also seen from crystal heights), about 13%. Islands use lower mesh detail than the old ones already; far wall and chute detail is skipped past `FROSTCFG.detailFar` (180 m). If Lightest drops on the Xbox, the next lever is hiding road islands past the second one until he stands on frost1.
- previews.js has no pictures for the nine new upgrades (panels show the fallback; s70 passes).
- Map viewBox not widened: frostw7 is at x 244, the Whale road runs off the east edge of the map.
- The hero stands upright while sliding (no crouch pose yet).
- Grapple, dash and cloud run are not blocked on these roads; none gains height, and the roads do not depend on gaps being uncrossable (bridges, walls and the Jaw gate on state, not distance). Wings can skip Lightway islands, but mirrors still have to be turned at each one for the Loom to light.
- Cold: road islands do not add cold beyond what the frost sky already has.

## Added 16:55 ET: the ember wings reward (Josh, 16:52 ET)
Josh asked for a power-up at the end of this layer that gives him fiery wings in the Ember colours with a secret upgrade. He must not be told what it does.
- The place: the Ember cradle on frost2 at local (-7, 1.5), beside the hoist. A pair of wings stands frozen in a block of old ice from the start (X: "Look at the wings in the ice"). When all three hoist parts are built the ice lifts off; X takes the wings. So it comes after all three roads, at the same moment the Ruin line opens.
- Contract for the power-up and the look: `ST.emberWings` is 1 once he owns them (BASE_STATS has it at 0; frost.js wraps computeStats). Save flag `S.road5.ember`. `frostRoad.onEmber` is an array of callbacks run at the moment he takes them. Station id `embercradle`, `S.seen.emberThaw`.
- The mesh on the cradle is a placeholder fan of flame feathers; the looks work may replace it (it is the `wings` mesh in the ember cradle block of frost.js).
- The toast when he takes them says only that he will have to find out in the air what they do.
- Test f8: look, thaw, take, flag and callback.

## Added 17:10 ET: rewards.js takes over the opening when it is loaded
- On the first frame frost.js looks for `rewards` (rewards thread's file). If found it calls `rewards.place('l5', x, y, z, yaw)` with the top of the cradle (stone base 1.5 m radius, frost2 local (-7, 1.5), yaw facing the island centre) and `rewards.when('l5', () => frost sky open and all three hoist parts built)`. My own "Take the ember wings" prompt and the placeholder wings then step aside once the hoist is whole, and the casket does the opening.
- The reward's grant must call `frostRoad.grantEmber()` (sets S.road5.ember, ST.emberWings, saves, runs onEmber). Safe to call twice.
- Without rewards.js the cradle works alone as before. Tests f8 (alone) and f8b (with a stand-in rewards object).
- Also accepted: if the casket's grant sets S.plumes.ember (feats.earnWings('ember')) frost.js notices on the next frame and runs grantEmber itself, so either route leaves one owner flag.
- If hero.foldedWings exists (looks thread's hero.js), the cradle shows hero.foldedWings('fire') in place of the placeholder fan. Checked against looks/hero.js as of 17:10 ET: no errors.

## Added 18:15 ET: menu pictures for the nine upgrades (built on live build 76)
- frost.js now exports `frostRoad.models` (same shape as feats.models: id => [object, around, up]) for n_kettle, n_loom, n_jaw, n_trolley, n_lightpost, f_claws and the three hoist parts.
- One hook, in previews.js draw(): `python3 apply_hooks2.py <game dir>` puts `frostRoad.models[id]` ahead of feats.models. Locked rows still show the parcel.
- The map needs nothing: qol.js already fits it, and the Whale road's east end shows.
- Test g1 (draws all nine, no warnings); s70 clean on build 76 + this.

## Added 18:35 ET: looks pass from the looks thread's review of build 76
- frost.js: the Jaw skull has two bone tones, soft seams across the dome and growth rings round the back (denser dome mesh, about 3k more triangles on frostw7 only).
- apply_hooks2.py now also edits world.js (three small inserts): `FROST_SHADE` list of the big road props passed into the existing groundShade call so the grass darkens under the skull, Cauldron, Loom, hoist, cradle, posts and mirrors; grass tufts doubled on the three road end islands only (R 12).
- Run `python3 apply_hooks2.py <game dir>` after copying frost.js. Checked on build 76: g1, g3 (pictures), f3, f4, s70 clean.

## Added 18:45 ET: balance (asked by the upgrades thread after Josh's 18:03 ET note on grinding)
- frost-data.js: each hoist part now costs 20 of its road-end ore (was 12). With 5 rocks at 4 pieces a visit gives 20, against 32 for hoist part, return line and one upgrade, so each road wants one trip back by its cable. Nothing he owns changes.
