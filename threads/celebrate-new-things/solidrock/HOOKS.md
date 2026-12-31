# solidrock (row 189, the hunt out to the far island; SECRET place, tell him nothing about it)
Built and tested on build 123 plus calmcam v3. Two patches, both exact text, all or nothing, safe twice:
  python3 -I solidrock/apply.py <game>     switch solidrock: 1 (world.js, main.js, index.html)
  python3 -I solidrock/farline.py <game>   no switch, only the far line's own ride time (main.js, lineride.js, frost.js, far.js)
calmcam v3: calmcam/apply.py no longer touches overbank.js when it is build 123's own (it already eases out). v2 REFUSED on build 123, take the new file.

| Tried | Found | Fixed |
|---|---|---|
| Gliding into the side of any island | he sank into the rock, right to the middle | solidrock: he slides along the cliff and down it. The open air under a rim stays open |
| The far line, 720 m | over in 3.2 s | farline: 22 s, 12 s with the trolley. Other lines unchanged |
| Flying there with each pair of wings, from every high place | right wings make it, lesser ones do not; from sky 5 he passes 94 m under it, falls and wakes at a brazier with half his load | held |
| Letting go of A for half a second on the way | still lands | held |
| Walking, all rocks, the rest ring, falling off, storm pick, the barge, Skye | texts true, no dead ends | held |
| Building in the wrong order | refused, nothing taken; then exactly 14 pieces used | held |
| Reload out there | same place, same pack, rocks still mined | held |

WHAT HE MAY NOTICE: he can no longer glide into a cliff. Gliding in open air, landing and updrafts are the same (13 updrafts next to rock flown on and off: same height, same time).
TESTS on build 123 with both on: s70 (726), s37, s45, s4, s38 no errors; s33 the same on and off; pe 143/143, madeInPlay [].
NOT CHECKED: the Xbox, sound by ear.
FOR bestx's owner (not mine, same on the live build): standing at the home end of the kiln line, .9 m to the side, X blows a bubble for the bell jar instead of riding the line.
