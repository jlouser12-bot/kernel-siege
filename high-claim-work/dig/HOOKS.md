# dig: soft ground he can really dig into (brief W1), switch HELD.dig

Status: held for Josh. Second pass, built and tested on build 88 files (full gate on 87; dig tests, s70 and s45 again on 88). What is buried is SECRET from him: show him only the pictures without SECRET in the name.

## Putting it in
`python3 apply.py <game folder>` does all of it and can be run twice:
1. copies dig.js (md5 586264bb688b225f2e254edac70676c8)
2. index.html: script line for dig.js just before rewards.js (after feats.js), and `dig: 0` in the HELD line
3. audio.js: two new cues, 'dig' and 'slump' (audio.patch)
Nothing else is touched. To release: set `dig: 1`. News line: `Soft ground on the storm belt: a roped-off patch you can really dig into.`

## Save
S.dig = { b1: { v, d, f, o } } and S.seen.softground, both additive, nothing in S.dig until the first swing. Any storm rock standing on the patch is moved a few metres with the game's own moveNode when the switch is on (S.nodePos, and it stays moved if switched off again). Switched off again after digging: the ground is whole, he stands on it, S.dig is left alone. The pit comes back with the switch.

## What he meets
First isle of the storm belt. Stakes, rope and pennants round raked earth; a side message the first time he walks up. Hold the mine trigger: scoops where he looks, banks slump so he can always walk out. No ore. Total find: 5 relics, 3 gears, once. About 2 minutes for a bot to clear it. One pine beside the patch and the plants on it are left out when on.
A drum, bellows, outpost drill or line post standing on the patch blocks digging, with a message to take it up first.

## Cost at Lightest (his save, builds 87 and 88)
Home: 0 triangles, 0 draw calls. Beside the pit: +39,000 triangles, +17 draw calls (207k/93 to 246k/110). Reshaping the ground costs about a quarter to 3 thousandths of a second in this sandbox while earth moves. NOT measured on the Xbox.

## Tests (tests/, run from there: HELD='{"dig":1}' SAVE=<save> ROOT=<game> node th.js X.js)
- dg_land: 100 jumps, glides and drops into the pit a run, two seeds (200 in all, seed one on build 84, rerun on 86 and 87): stuck 0, under the ground 0, lost 0.
- dg_play: digs it all out with the pad, camera never in the wall (three runs on 88), reload identical, 111 upgrades kept, pays once.
- dg_built (things standing on the patch), dg_mates (griffin and barge), dg_cost, dg_off (dug save with the switch off).
- Gate on 87 with the switch on and off: s70, s45, s38, s4, s33, s37: no errors, and s4, s33, s37, s38 are identical on and off.

## Quality bar
1. Lightest, 1280x720, his save: close, from where he stands, night, mid-swing. Yes. 2. Beside the yard and landing pictures: holds up, my judgement. 3. Shape: rounded, bolts, bands, rope, grass cleared. Yes. 4. Motion: scoop eases, banks slide, clods bounce and settle, hatch looked at as a strip. Yes. 5. Grey: rows, flecks, bands and pebbles tell the layers apart. Yes. 6. Screen text: side messages only. 7. Second pass: thrown-out lumps, gravel and loam patterns, pit camera, digging pace. After the coordinator's looks check: jars half in the bank with a heap of soil round them and the lid lying flat beside; undug ground has real furrows, crumbs and pebbles that go as he digs; grass leans in over a broken edge.
Not checked: Xbox frame rate, how the swing and sound feel in the hand.
