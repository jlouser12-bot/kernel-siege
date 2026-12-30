# Bigger, fewer upgrades (held piece, line name `folds`)
From the frost crown on, 29 small steps he has not bought become 12 larger ones. Built on build 84. Held for Josh's yes.

## Hooks
1. feats.js: whole file, feats/feats.js, md5 98b69acfb515d81f8f076343e18dcf8f (live one was a7dff0191fb178fdae4fefc4f5bb5f32). Same script tag, same place.
2. `python3 feats/folds/apply_named.py <game folder>`: gives names to parts of the gate and the lens in game.js (2 small edits) and ruins-end.js (1). Names only, no behaviour. Without them everything works, but the gate and lens appear at once instead of going up in front of him.
3. index.html: add `folds: 0` to the HELD line. 1 switches it on.

## What it does
Buying one grants every old id in it, at the plain sum of the costs. Only steps he does not own are folded, and only once he owns the Frost line (n_cable7). Groups, texts and tunables: FEAT.folds at the top of feats.js.
| New row (keeps the first old id) | Holds | New behaviour, nothing gives extra ore |
|---|---|---|
| Buyers' board (w_orders1) | w_orders1, 2 | third slate is a bulk order: 40 to 80 of the bar he has most of (120 or more in stock); crates by the board, a balloon takes them |
| Deep cloud line (t_line1) | t_line1, 2 | none new |
| Star forge (w_forge) | w_forge, w_brine, w_garden2 (only if he has the garden) | steaming brine trough beside the smelter |
| Crown coat (f_sky) | f_sky, f_sun, f_pearl | the coat shows on him |
| Aurora veils (a_veil) | a_veil, p_loop | loop needs no gadget slot; from a glide the best rocks of the island ahead get climbing strings of lights |
| Builders' foundry frame (p_pack9) | p_pack9, w_last | pours sunbrass on his back from ore he carries |
| Ember hearth and Skywalker boots (f_last) | f_last, w_end | glowing steps, 10 m slipstream |
| Ember frame and sail (p_pack10) | p_pack10, a_ship3 | grate waits for the barge, never burns rare ore |
| Gate: raise the pillars (g_gate1) | g_gate1, mortar, foot | rises in front of him on his next visit |
| Gate: hang the ring (g_gate2) | g_gate2, lock, lintel | same; the lock turns in eight clicks |
| Lens: frame and great blank (g_lens1) | g_lens1, blank | same |
| Lens: grind it clear (g_lens2) | g_lens2, grind, polish | same; the blank is spun clear, then the beam grows |

## Save
New key S.folds {group: {c, p, v}}, written only after a purchase with the line on. All old ids are in S.up, so the live build reads such a save with nothing lost. One difference with the line off again: the loop goes back to being a gadget that needs a slot.

## Numbers (joshsave11, build 84, bot buys everything with reachable ore)
| Sky | Steps before | after | Pieces before | after |
|---|---|---|---|---|
| 5 | 35 | 27 | 453 | 453 |
| 6 | 15 | 9 | 334 | 320 |
| 7 | 11 | 8 | 224 | 238 |
| 8 | 7 | 7 | 204 | 204 |
Total need is identical, material by material, and so is coin. The 14 pieces that move from sky 6 to 7 are when the bot buys a bundle, not a lower price. Two shuffled buying orders on build 83 also finished with nothing stuck. End stats identical apart from the loop now working without a slot.
Home cost with everything bought against the same things bought today, Lightest: +5k to +41k triangles, +1 to +16 draw calls by view (measured before the last small cut of two shadow draws). Nothing at all until he buys.

## Checks
- Line off: output identical to live build 84 on his save (f1). On: same owned set, same stats.
- f3/f4 on build 83: buy three, reload with the line on, off, and in the live build: all owned. New game unchanged.
- s70, s45, s38, s4, s33, s37 clean with the line on (84), and off and on (83).
- f6: pour, grate, tallies, a build still owed. f7, f8: veils and steps.
- NOT checked: on the console; with yard2, outpost or observatory switched on together (look at the trough at 12.35, -2.9 and the crates by the board); sounds by ear.
- index.html overwrites window.HELD, so tests set window.HELD_TEST.

## Quality bar
1 Pictures at Lightest, 1280x720, day, night, close and mid-animation: yes. 2 Side by side by eye with base2-yard and outpost-landing: not done formally, coordinator please judge. 3 Shape: rounded, straps, rivets, ropes; grass cleared under the trough and crates. 4 Motion: eased, overshoot and settle; the balloon leaves by flying up. 5 Without colour: every state differs by shape or movement (no grey copy made). 6 Text: two short first-time notices in the usual corner. 7 Second pass: trough was hidden in grass (rebuilt taller, connected to the furnace), crates stood in the garden bed (now find a clear spot), balloon had no ropes (new one); also the veil marks were invisible and were replaced.
Known plain spot: the bench by the lens is still the old bare block (ember-end.js, not mine).

## For others
B2: bulk orders pay about what the board pays, above the harbor price, and use up 40 to 80 bars at a time. Ledger percentages count fewer entries with the line on. Road thread: ruins-end.js rule and tally are left as they are; feats.js answers for them while folded.
