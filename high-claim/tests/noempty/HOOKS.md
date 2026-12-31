# noempty: lists with nothing in them are passed over when the picture is drawn (row 262)
From "Stop the picture drops", 05:24 ET. Built on build 126 with loosepool. Nothing to look at: same picture.

- New file noempty.js, script tag just before main.js. Add `noempty: 1` to window.HELD. No other file changes.
- What: 15 lists at home and 23 up high (pears, sparks, wisps that are not there now) had their paint set up every frame and drew nothing. Each goes through once, so nothing is made in play, then waits until it holds something. After a lost picture each goes through once again.
- Measured at five places: 0 pixels different, 0.07 to 0.4 ms less per frame on this machine out of 3 to 4 (about 2 to 10 per cent of the drawing work). Draw counts do not change, since these never counted.
- Checks on 126 + loosepool + noempty: s70 726, pe.js with pieces dropped and picked up (madeInPlay [], errors []), picture lost three times at home and once on the hoist: back whole.
- Way back: HELD.noempty 0, or window.NO_NOEMPTY = 1 while playing.
- Not checked: the Xbox.

# Row 262, the dearest views of his next three hours
67 places, 8 directions each, build 126. The three dearest are all his own yard (up to about 300 draws just after arriving, 216 once settled; 1.0 M triangles). Then frost2, frost4, frost1 (about 265 draws, 0.67 M). Crystal heights: 0.86 M triangles, 200 to 240 draws.
The shadow half falls from 121 to 67 draws within four seconds of standing (post.js joins it), so little is left there. Largest shapes: far things in one draw (164k triangles) and the home ground (132k), each one draw. A fifth off the yard's draws was NOT reached without a visible change.
