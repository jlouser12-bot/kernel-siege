# everybutton (row 117): each button against each moment
No switch, no save key, no new file. `python3 apply.py <game folder>` (safe twice). Text edits, base 116: main.js 97c0dec2, qol.js 284f789c, ui.js d81cde2a, griffin.js 8a751c5f (one word, in rin()).
## Faults found and mended
1. A on a line that closes a menu, or A to end a scene, also made him jump 3 m (pause, pack, calling the barge, leaving the mill). On Skye it made her take off. Now A counts again only after it is let go.
2. Opening the pack in the air, on the ice, thrown by a drum or on Skye left the game running with no hands on it: a glide from 50 m was on the ground after 3 s. Now the game waits, as in the pause menu. On the ground the pack leaves the machines running, as before.
3. RT and LT in the long glass also moved a hidden menu's line, with a click. Now only when a menu is showing.
4. Up or down in a menu with no lines lost the choice (NaN).
5. The controls list did not have Skye (D-pad left) or RT for the wingbeats. Both are listed once he has them.
## The table (what each does; blank = nothing, and nothing is doubled)
| | A | B | X | Y | LB | RB | LT | RT | D-pad up, down | left | right | right stick in |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| on foot | jump | catalog at the bench | use | pack | run | charge | run | break | camera | Skye | barge | pause |
| glide | wings | | use Skye if beside | pack | flame launch if owned | charge | dive | wingbeat | camera | lift or mount | "stand on ground" | pause |
| laying, moving a machine | jump | put back | set down | pack, puts back | run | charge | run | break | camera | | barge | pause, puts back |
| aiming a drum | set | cancel | request | pack, cancels | | charge | | | camera | | barge | pause, cancels |
| on Skye | take off, beat | | get down | pack | | | dive | beat | camera | get down | barge | pause |
| ice climb, chute | let go, hop | | | pack | | charge | | | camera | | barge | pause |
| cable, thrown | | | | pack | | charge | | | camera | | | pause |
| pause, pack, catalog | choose | back | second choice | closes the pack | page | page | up five | down five | move | page or move | same | closes |
| map, long glass, organ, mill, scenes | their own (listed on screen) | back | | | | | | | | | | back |
Not tried: the ray, the town, digging, the ending. Menu and View are never read.
## Tests
tests/a.js (before 3.1 m, after 0; a fresh A still jumps 2.8), pk.js, gp.js, m.js, m2.js with h.js. s70, s4 clean; pe.js none in play.
