# Third update: ice.js only (minefeel.js unchanged). The piece he picks up, and so its small picture in every list, now has the shape of the crystal it came from (nine kinds; 30 to 162 triangles each). Replaced once at load, inside ICE.late(). Nine pictures are drawn afresh the first time they are needed, by the same one-at-a-time maker as before.
On 111: s70, s37, s4 clean, s33 the same on and off, pe.js madeInPlay [] 112 of 112. s38 and s45 were last run before this update.

# UPDATE (row 17), replaces the first ice hand-over: take these two files, same hooks as below, same switch `ice`
ice.js now also gives skyglass, sunstone, storm crystal, singing crystal, bell quartz, aurora glass and northlight a shape each, and minefeel.js a way of breaking and a sound each.
Bell quartz and northlight get their shapes made inside game.js and frost-data.js, so minefeel.js calls ICE.late() once at load, before anything is drawn. No patch to those files. minefeel.js is made from the live file (md5 fb990f3b, unchanged through build 111).
Tested on 110, then s70 and pe.js again on 111: s70, s37, s4, s45 run clean; s33, s38, eq0 the same with ice on and off; pe.js madeInPlay [] 112 of 112; mining all seven kinds adds no program; views beside each kind: same draws, from 2k fewer to 0.4k more triangles.
Costs, drops, places and ids are untouched. Wild skyglass scenery keeps its old shape. Not checked: Xbox, sounds by ear. Best together with snownight (row 18).

# ice: glacier ice and prism crystal worth mining (brief 9)
Built on 107, moved onto the build 108 mirror and tested there; s70, s37, pe.js and ice_prog.js repeated clean on the 109 mirror (minefeel.js and world.js unchanged in 109). LIVE item after the coordinator's looks check: switch goes in at 1.

## Files
- ice.js (new, md5 86ed04c193a13d6088335d2cd0726b90): swaps the shapes in GLACIERS and PRISMS in place.
- minefeel.js (replaces the live one, md5 6b667a74ebea51c80e292a379d6f6844, made from fb990f3b, still the live file in 108).

## Patches (index.html only; world.js, data.js and game.js are not touched)
1. HELD line: `ice: 1`.
2. `<script src="ice.js?v=NNN"></script>` after world.js and isles.js, right before hero.js (it must be before game.js). If brief 5 changes world.js: ice.js only needs GLACIERS and PRISMS to stay arrays of two shapes.

## News line (suggestion)
"Glacier ice and prism crystal look new, and split when you strike them."

## What it does
- Glacier: broad blades cut off at a slant, deep blue inside, pale layers that dip, bubbles, frosted shoulders. Prism: slim needles with sharp points, each side half pale, half deep.
- minefeel.js: new KIND table. A soft light runs through the ice from each blow; it shears at a slant, the slabs drop and slide; the last blow shows a blue heart that fades in about a second. Quiet clinks. Prism does the same, lighter.
- Blows, time, pieces, yield, places, names, saves: unchanged. Pick abilities untouched.
- Switch 0: old shapes and old breaking (KIND is empty).

## Cost (joshsave12, Lightest, 16 views on sky 5, lowest frame)
Draws the same. Triangles +0 to +2.6k. While breaking: glacier peak 6.0k extra (was 5.3k), prism 5.7k (was 5.1k).

## Tests on 108
- eq0 and eq1 identical off and on (joshsave11). s4, s33, s38 identical off and on. s70 and s37 clean. s45 ran without errors; its numbers differ between off and on (it plays with chance; two runs with the switch off were not compared this time).
- crash/tests/pe.js madeInPlay [], 112 programs at title and end. tests/ice_prog.js: breaking glacier and prism on sky 5 adds no program (112 before and after), off and on.
- All 14 glacier and prism rocks on sky 5 checked against the ground: it varies at most 9 cm under them and the shapes start deeper than that. Seven looked at in pictures.
- Glacier, prism, aurora and skyglass compared in grey: slanted top with layers, striped needle, tall thin column, plain pointed cluster.

## Pictures
pending/ice-before-after.png (rows: day before, day after, night before, night after), pending/ice-breaking.png (glacier day, glacier night, prism day, prism night)

## Not checked
The Xbox. Sound by ear. Mirrors and lamps standing right beside a cluster were only seen in passing.
