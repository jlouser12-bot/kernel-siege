# posts: line posts, lines and their signs (row 54, brief-54-posts). LIVE, switch `posts: 1`
Built on next/ of 02:17 ET. One new file, one tiny patch, one changed file that nobody else owns.

1. index.html: `<script src="posts.js"></script>` directly AFTER lineride.js; add `posts: 1` to HELD.
2. lineride.js, one insertion (all lines still work without it, but the poles on the way would vanish, so it is needed):
   find `c.poleS = c.poleS || bs;` and add right behind it
   `(c.poles ||= []).push([px, q.y + .3, pz, (pg > -1e3 ? Math.min(7, q.y - pg) : 3) + .55, q.x, q.y, q.z]);`
3. shoals-end.js: whole file here (next/'s copy plus the signboard on the east isle of home; behind HELD.posts). Its arrow used to hang in the air beside the board.

What he sees: squared timber on a foot of stones, iron bands, an arm with a pulley, a lantern with a roof, a stay rope, a board with the picture of where the line goes (shape, not colour), one thing per sky. The pulley turns while he rides; the line swings a little behind him and settles in about 3 s.
How: all lines, far posts and poles on the way are one still mesh (about 10k triangles); up to four near posts are a second mesh. The old meshes stay in cables[].group with visible = false because previews.js and made.js clone them. zipPoint, prompts, speeds, ends and saves untouched. The sky 5 to 6 line keeps its own rope mesh (frost.js lays it out in the hoist scene).
A new cable needs nothing: it is picked up at load. A new island can get its own picture in PLACE; otherwise its sky's picture is used.
Off: posts.js returns null, no line of it runs.

Checks on joshsave12, this base: s70 (726, no errors), s37, s4, s45 clean with it on; s33 and s38 identical on and off; pe.js 131/131, madeInPlay []; yjp made []; own po11.js: all 19 built lines ridden both ways (38 rides), all arrive, line settles back to 0.
Cost, off then on: first line post 338/336 draws, 989k/996k triangles; reef 244/236, 683k/679k; storm belt 237/230, 550k/548k; crystal heights 247/234, 599k/592k; frost 362/351, 641k/643k; home 414/406, 1361k/1361k.
Not checked: the Xbox. Not done: a new hum (audio.js has an owner tonight); the ride keeps the sound it has.

Update 02:29 ET: posts, ropes and boards now fade as one piece through seethru.js (they carried userData.warm = 1, which kept them out). pe.js again 131/131, madeInPlay [].

## Row 80, the trip back up (02:45 ET, same file posts.js, same switch, nothing else to merge)
Trip up from the yard, real stick and X, joshsave12: home line, amber stack, old works, engine lift, thunderhead, beacon, crown, frost line = 8 rides, 8 presses. 35 s without a pause before, 35 s after (the bot adds .5 s a stop when it measures). Longest walk 3.9 s. By the zipline and reef cable: 37 s, 9 presses.
| stop | next post, camera as he steps off | after |
|---|---|---|
| reef 1 | off screen, 68 degrees left | arrow and rope ahead |
| reef 2 | off screen, 37 right | arrow and rope ahead |
| reef 3 | on screen | rope as well |
| belt 1 | off screen, 31 left, tree in the way | arrow and rope ahead |
| belt 2 | on screen, tree in the way | arrow and rope ahead |
| crystal isle | on screen, straight ahead | rope as well |
| crown | off screen, 34 left | arrow and rope ahead |
At every stop X offered "Ride the ... line" for the line he had just come up, without a word that it goes down. Now: "Ride up on the ..." and "Ride back down on the ...".
Way down from the frost isle by wing, day and night: about 10 s to the yard, home in sight from the first second, small clouds and side islands pass by. Nothing changed there.
The ropes are part of the still mesh (no draw call), appear when both lines are built, and are laid at load in about 45 ms here (stakes keep off rocks, trees and other posts).
Checks: s70, s37, s4, s45, s33, s38, pe.js (131/131, madeInPlay []), po11.js (38 rides) all clean. First line post is now +10.9k triangles against off (2 draws fewer), the other places between -13k and +6k.
Not done: rides by hand on the Xbox; the brief's five trips each way were one each by day and by night, up and down.
