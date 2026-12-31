# nightcalm: night everywhere (row 99). LIVE, switch `nightcalm: 1`
`python3 apply.py <game folder>` (safe twice): copies nightcalm.js, tag right before main.js, the switch, and three small edits in game.js (singing stones, their chime, the arch on frost4), all behind the switch. Tried on next/ of 02:32 ET and on that plus evening, rockskin, lowerskies, canopy, seenshade, emberground and posts.

| tried | found | done |
|---|---|---|
| 32 places on all skies, clock .76 and .88 | no place has black areas; ground round him 60 to 230 of 255 | nothing |
| crest3, singing stones | seven stones a flat white glare | stone colour, three thin bright rings each |
| frost4, the ice arch | two flat white columns | ice shading again |
| his own lamp, everywhere | light 30 cm from his wing: wing white, face and coat dark | light a step in front of him |
| arrow boards and pennants of row 54/80 | too bright at night | glow down to a third; new posts.js md5 below |
| frost braziers, chime, bolt veins | small white cores | left, they are lamps |
| dusk and dawn, clock .72 to 1.02 in steps of .03 at main, crest1, frost1 | largest step 15 of 255, over about 54 s | nothing |
| four crossings between skies at night, six points each | brightness follows what is in view, night level constant | nothing |

Checks: s70, s37, s4, s45 clean, s33 identical on and off, pe.js 132/132 madeInPlay [], 38 line rides. s38: see the last line. These ran just before the last change (rings and chime dimmer, light steps back during "Made it"); after it: pe.js and s70 again.
Not checked: Xbox; stars and lamps through hills only by eye in these pictures, none seen; skies 6 to 8 only from their first island.
Picture: pending/night-before-after.png.
posts.js md5 ae00bb3b. After the last change: pe.js 132/132, madeInPlay [], s70 726 nodes no errors.

## Added 03:14 ET after the looks check
apply.py has a second step: each tall singing stone is darker at its foot and has six small stones packed round it, so it stands in the ground (about 3k triangles in the same merged mesh, no draw). Run apply.py again on a folder that already has the first version: it adds only this. The s38 comparison with everything off finished: identical.

## Added 03:20 ET: goggles and cap no longer glow from the front
Only nightcalm.js changed (md5 01460c2a): the light starts farther out and higher. The ground beside him is a little dimmer. Looked at home, frost1, crest1 (pending/night-goggles.jpg), Lightest.
