# rockfeel: three rocks that answer the pick each in their own way (row 105), handed over 03:14 ET

LIVE item, switch `rockfeel: 1` (needs `minefeel: 1`; made for `ice: 1`). Built on next/ of 02:32 ET, minefeel.js 4e0ec1a5.
rockfeel.js md5 45ab1b25. No save keys, no texts, no new material, draw or shader program.

## Put in
`python3 -I apply.py <game folder>` (safe to run twice). Copies rockfeel.js, patches minefeel.js (17 small places, each only acts when rockfeel.js is there), puts the script tag right before minefeel.js and the switch in index.html. Works before or after flowmine's apply.

## What he notices
| Rock | Each blow | A piece falls | The last blow | Sound |
|---|---|---|---|---|
| Prism | the needles shiver like a struck fork, long thin slivers fly | the tip snaps off first | needles turn over in the air and stand stuck in the ground, quivering | quick rising ticks, a ping for each needle that lands |
| Northlight | the blades lean away from him and swing back like reeds | drifts | blades sail down side to side and land without a thud | low soft notes, hardly any crack |
| Stormsilver | hardly moves, the struck side is driven in | one lump slumps | a few big lumps that drop dead | low clang, heavy thud |
With his prism pick stormsilver breaks in one blow, so there he sees only the last column.
Cloudsteel itself is a bar and is never mined: I took stormsilver, the ore it is made from.
Also fixed: a fallen blade lying toward the sun flashed white.

## Same as before
Ten of each in a row (five northlight, that is all there are open): 20, 20, 10 blows and 40, 20, 80 pieces, the same off and on. Frame work 2.7 / 1.9 / 2.0 ms on, 2.5 / 1.9 / 2.0 off (median, this machine). Nothing left standing after.

## Tests (all waiting pieces switched on)
s70 726 menus no errors, s37, s4, s45, s33 and s38 exit 0; s33 and s38 give the same output off and on. pe: 132 of 132, nothing made in play. After the very last tweak (needles point down, stronger bend) I reran pe, s37, s70 and the ten in a row, not the rest.

## Not checked
The Xbox. The sounds by ear: chosen from the numbers, nobody has listened. Together with flowmine (row 65). His beam on these rocks was not looked at in a picture.
Picture: pending/rockfeel-before-after.png (safe to show).
