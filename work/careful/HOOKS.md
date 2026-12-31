# careful (row 241): the careful player
`python3 apply.py <build folder>`: small edits in bestx.js, garden.js, ui.js, style.css. No switch, no save, no new file, safe twice. Tested on next/ (126) with yardtouch.

1. FAULT: the small line under the X prompt ("turn back for Upper frost cable") lay on the top edge of the goal box whenever both were there. It stands beside the prompt now, at the same height.
2. FAULT: a plot where a crystal is still growing showed an X button, though X does nothing there but repeat the words. The words stay, the button goes. A station can say so with `still()`.
3. In the catalog the coin text touched the first chip and sat lower. Small space, one line.

Checks: s70 726 menus no errors, s33 as next/, pe none made in play.

## What was played
About 17 minutes of game time in twelve pieces (not forty in one go), walking and by buttons: sky 5 white isles, the falls and Lightway roads up to the first gap, ice mined for the way, all four next steps made at the bench one after another (each time the bench opened on the next one and the goal line moved on: step 2 to 6), every stop at home, down the cables to skies 4 and 3, every page and D-pad key. About 150 pictures looked at.
Held: goal line, bench, posts and notes, feeding, spring, telescope, mirror, falls and dropped ore, no errors.
Not tried here: the Ruin line and beyond (row 273), the Xbox.

## Row 286, numbers add up (05:24 ET, joshsave13)
4. FAULT, fixed in game.js (same apply.py): "Short of northlight: The way to the ruins needs 14 more" while the goal line said 4. The message did not count the 10 that lie where he fell. Now it does, and it stays silent when those are enough.
Counted to the piece on every event (pack, stockpile, dropped bundle, coin, earned, sold): five rocks mined, two unloads, a bundle picked up, sale of sunstone (53 for 4,982) and tin (97 for 1,843), sell list opened and left, one bronze bar, four upgrades made with the bars they need. All equal; pickup lines and pack count agree. The rest of the change is the drill (iron, tin, copper, sunstone, one every 7 s) and Skye's pouch.
Written down, not changed: when Skye fills his own pouch he takes 12 sunstone (94 coin each at the post). It is ore the post calls spare, so no step is held up.
Not an hour in one go: about 5 minutes of play in four pieces. NOT checked: barge loads, orders, blueprints, the ore cart sum by piece (its two lines, 73 and 73, agree), the Xbox.

## Row 284, forty frames a second (05:28 ET)
The same script at 60 and at 40, joshsave13, side by side: seven rocks mined (28.1 s both), three lines up and four down (26.8 s both), glide home (7.6 s both), jump 2.42 and 2.38 m, two seconds of running 13.8 and 14.1 m, dive speed 33.34 and 33.35, height kept in the pull-out within .1 m, ice climbing 4.22 m both, camera turn the same, two upgrades with bars melted at the same second. Nothing found.
NOT checked: the bounce drum, the hoist, Skye ridden, a charged blow. About 5 minutes each way, not an hour.
For the owner of row 290: next/ of 05:25, 66 islands of skies 1 to 5, set down at the edge from 12 sides and walked inward: no floating, no slipping off; 17 spots where a post or rock stands right in front, all left with a side step or a jump. No ore rock stands more than .5 m off the ground.

## Row 302, use, reload, use again (next/ of 05:25, joshsave13)
All 130 posts, chests, mirrors, winches, lamps, vents and signs he can use today on skies 1 to 5: used, saved by the game's own save, page loaded again, every prompt compared, then used once more (crystal heights and both halves of the frost crown). Tool: tests/rl.sh.
Everything comes back as he left it. No errors, no coin or gift paid twice. What does start over, by design: a flame he is carrying from the lamp trees, and the ray he is standing on, which waits at its start again. A drum he has lifted and not set down stands at its old place again. A casket whose opening is cut off by a reload has already given its gift.
NOT checked: yard machines and garden (another thread has them), skies 6 to 8, the Xbox.
