# toolwall.js: everything he earned hangs on the wall (row 26, LIVE, switch toolwall: 1)
Behind the workbench stands a real tool board: every pick he has made, his gear in a row below, a dark outline for the pick in his hand and one for the next, and his previous wings folded on a stand. A new piece hangs there the moment he makes it.
- Apply: `python3 apply.py <build folder>`. It copies toolwall.js, adds the tag right after game.js (must stay before base.js), the switch, and one patch in game.js (the bench's plain board with four sticks). Base used: next/ as of 01:53 ET (game.js dc1148eb).
- md5 toolwall.js d6f63d1444e7115bf6cbbf43417bc8ca. No save keys, no text, no message, no button.
- Follows picks.js (starpick) when it is there and works without it. Moves with a moved bench.
- Cost at home: +1 draw, +7.9k triangles on his save, by day and night. Late save about 9.8k. No new shader program after making a pick.
- Off: identical to before (random calls in game.js are kept).
- Tests on his save, off against on: s70 s33 s37 s38 pe same (madeInPlay empty); s45 and s4 differ only by the usual run to run noise. Own tests: tests/tw*.js (his save, new game, making the first pick, late save, bench moved). The gates ran before one last change: the tool mesh throws no shadow itself, a plain back in the yard mesh does. Pictures and cost were taken after it.
- Not checked: Xbox, richer picture levels.
- Pictures: pending/toolwall-home-before-after.jpg (Josh may see it). pictures/SECRET-late-save.jpg is not for him.
