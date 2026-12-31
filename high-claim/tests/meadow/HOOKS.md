# meadow: home at three quarters of the cost (row 70, live, no switch; window.NO_MEADOW = 1 goes back)
Built and tested on next/ of 02:32 ET Dec 31 (build 116, canopy in): world.js 08895f555c0cd88980505d691a485c16, meadow.js 5c21931687b04becfe3e790fccad14ca.

## To merge
`python3 apply.py <game folder>`: copies meadow.js, puts its tag right after seethru.js, five small edits in world.js (scatter, scatterOne, patchStep). Safe twice. post.js is not touched. No save keys, ids, text, switches, shaders.

## What he will notice
Nothing in the picture. The hope is a steadier frame rate, most of all at home. Not measured on the Xbox.

## How
All patches of one kind (grass, flowers, plants, trees, rocks, crystals) are drawn as one list per kind, in squares of 5 m. Squares outside the view are left out; the full grass shape is worn by the same rule as before (16 m), but per square, where a whole 18 m patch used to switch at once. The patches themselves stay in the scene: mowing, moved machines, see-through trees and shadows work on them as before.

## Numbers (joshsave12, 1371x720, Lightest, view frames / shadow frames)
| Spot | before | after |
|---|---|---|
| yard, to the cabin | 238 draws 968k / 417, 1383k | 155, 670k / 333, 1085k |
| yard, east | 148, 759k / 326, 1173k | 107, 482k / 285, 896k |
| yard, south | 96, 560k / 274, 974k | 73, 380k / 251, 795k |
| yard, west | 163, 664k / 340, 1069k | 109, 462k / 286, 866k |
| from the edge | 275, 793k / 469, 1226k | 184, 682k / 378, 1114k |
| from the front | 278, 939k / 440, 1319k | 174, 772k / 336, 1152k |
| spire (late save, small screen) | 344, 795k | 245, 737k |
Night is the same within 1%. The goal of 200 draws is met at all six spots; the goal of 650k triangles at three, and 670k to 772k at the other three.

## Tests
s70 (726), s45, s38, s33, s4, s37 no errors, s38 output equal with and without; pe.js 131/131, none in play; graphics process killed in play: back in 1.4 s. Pictures laid over each other: home differs only in grass blades beyond 16 m (at most 1.4% of pixels by more than 24 of 255); 18 other islands from reef to shoal differ in 0.03% of pixels or fewer.
Second pass: 1. plants went missing where base.js mows, because it found the copies: the copies are now hidden from every search of the scene. 2. a patch being faded when first seen was left out: fixed. 3. lists that come out the same are not sent again, and a list with nothing in view is not drawn (02:58 ET version; no spot is heavier than before, flora and canopy on or off).

## Cost, plainly
While he turns, the lists are sent again: 50 to 80 kB a frame on average while walking or turning normally, 180 kB in a very fast spin, 0.5 to 1 MB in the worst single frame. (The home grass is in four lists by quarter to halve this, for 2 to 5 draws more than the table says.) Shape memory about +1 MB, 6.8 MB of lists in all if every sky is visited with flora on.

## Not checked
The Xbox. The four higher picture levels. Whether he could see far grass change shape at 16 to 19 m on the TV (it did not show in enlarged pictures).

## For other authors
Copies are in a group named meadow that scene.traverse does not enter. During the view the patches sit on layers.mask 64 and come back to 1 for the shadow. If you change a patch, set instanceMatrix.needsUpdate as usual.
