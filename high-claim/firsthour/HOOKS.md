# First hour lines (brief N3), built on 85, checked again on 86. 2026-12-30
New file firsthour/firsthour.js, md5 23bccd4234531d0c85b87321f6f37c13. No meshes, no new feature: 0 triangles, 0 draw calls. No picture-level cost.

## Wiring
1. index.html: script tag right before main.js (after news.js), and `firsthour: 1` in the HELD line. 0 or missing: the file does nothing and writes nothing.
2. outpost.js: apply outpost.patch (one condition). It keeps the drill's own "You have moved on from this sky" line quiet while firsthour is on, so he is not told twice. With the switch off that line works as today.
No other shared file changes.

## What he sees: one short line at the right edge, once each, never two inside five minutes
| Line | Where | Only if |
|---|---|---|
| Pot furnace | home yard, standing still | he has the parts and two belts, or only lacks steel he can melt right there (the line then says how much) |
| Observatory | just after he closes a look at Great works; or at the bench after 20 min | he has the bars, and the coin or spare stock worth it |
| Outpost drill | any island of a sky he has finished, with ore standing | he has the drill and roughly its line home; after the yard line |
| Lightway, mirrors left | any frost crown island short of the last stretch | he can do the next mirror now |
Anything he has already done is skipped. Skye's own first practice lines count as one of these: the practice waits its turn, and ours wait for it (griffin.js untouched; it only sets griffin.pracCd).
Lines wait for a quiet right edge and for him to stand still: no menu, ride, mining, belt or line in hand.

## Save
Additive: S.firsthour { said: { id: playtime }, last }. Build 85 without this file loads such a save with everything intact. Survives a reload.

## Checked on joshsave11 (t-with-held.js is t.js plus a HELD='{"firsthour":0}' setting; in the .tpl files replace @PLAN@ with the plan name)
- fh.js.tpl, plans likely, away, menus, home (49 to 57 simulated minutes each): no repeats, gaps of 299 s or more, none started over another message. Other messages can still arrive during ours; they stack underneath.
- fh_obey: did what each line said, straight after it. Pot stood and ran on two belts, coin raised and the round house built, drill set on the reef, mirror five cast and lit. All possible.
- fh_early: everything already done, no lines. fh_off: switch off, no lines, nothing written, old drill line back. fh_skye: practice line comes 301 s after ours; 39 s into the visit with the switch off.
- Gate s70 (748 menus), s45, s38, s4, s33, s37: no errors; all but s45 print the same as build 85, s45 (random input) differs only in how much was mined and sold.
- On build 86 (patch applies clean): likely, away, fh_obey, s70 and s45 run again, clean with the same spacing. The other gate tests, the menus and home plans and the pictures are from build 85.
- The bot was moved between islands, not flown there. Not checked: on the Xbox.

## Quality bar
1 Pictures at setLevel(0, 1), 1280x720: pending/firsthour-home, -night (dusk), -works, -outpost, -lightway. 2, 3, 4: nothing built; the existing message box and its fade. 5 Words only. 6 Right edge, clear of him and the prompt.
7 Second pass: the observatory line was hidden behind the open menu, so it now waits until he closes it; Skye's practice took the first minute and pushed the yard line past his leaving home, so the yard goes first; the old drill line would have doubled ours.

## Found on the way, not changed (owner: yard, base.js)
A pot furnace left on bronze, which is what it starts on, took his copper and tin down to its floor of 20 in about 13 minutes. The observatory's first part needs 60 copper and 100 tin, so he would come up short soon after building a pot. Suggest it also leaves alone whatever the open upgrades ask for.
