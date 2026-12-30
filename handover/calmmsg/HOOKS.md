# Calm messages (brief 6), switch HELD.calmmsg

Built on build 97 (mirror qol.js md5 88bfcebc91934aa776f7d7ab75007deb). Hand-over: whole file **qol.js** (md5 e5d41ceb28100fd3556703f5551d6dc5), or the same change as qol.js.patch. No other file changes: no patch to style.css, ui.js, main.js or index.html beyond the switch.

## To merge
1. Replace qol.js (script tag position unchanged, right after ember-quiet.js).
2. Add `calmmsg: 0` (or 1) to the HELD line in index.html. It is read once at load.
3. Off or missing: the old stack of boxes, same code as before (kept as stackToast). No element, style, timer or storage key of the new code exists.

## One fix that is NOT behind the switch (please read)
qol.js has a 110 ms timer (LT/RT row jump, hold X to sell) that read `state` and `UI`. main.js loads six scripts AFTER qol.js, so on a slow load the timer ran before `state` existed, threw "state is not defined (qol.js:240)", and index.html's error handler put the full-screen "The game could not start" card over a game that then started normally underneath. I hit it in my first headless run (picture of the card was all I got for 10 minutes of play). The timer now returns until both exist. One line, always on. Whether Josh ever met it on the Xbox is not known; a first load after an update is when it is likeliest.

## What the switch does (all in qol.js, inside the toast override)
- The fall line ("You fell...") goes to the front of the waiting line and is never held back as a repeat (FIRST regex; coordinator's ask, second hand-over, built on build 98's qol.js 1212456368e22f95940304f26cd69c5e).
- ONE box at the right edge (30vw at most, was 27vw; same look). A message nobody asked for waits its turn; nothing is dropped.
- An answer to a press (a menu is open, or a face button, bumper, stick click or D-pad is down, or a key in the last 0.35 s) takes the box at once. What it cut short goes back to the front of the line.
- Joined kinds: "You are short of / low on X ... The marked rock has it." become "Short of A, B and C: marked rocks have them."; unload counts are added up. A new kind = one row in KINDS.
- The same words do not come back for 150 s, unless they are an answer to a press or an unload count. Changed words (a number) count as new.
- "Saved ... · Picture: ..." from main.js shows small, and only when it differs from last time or 12 h have passed (browser key highclaim.qol.saveline; the pause menu always has the line). "Cloud save is retrying" counts as trouble and always shows.
- Longer than two lines: told two lines at a time, cut between sentences, then at : ; , and/but/or, with small marks (long filled bar = this part, hollow dots = the others; shape, not colour). All 543 message texts found in the game's files were run through it: none over two lines, no word lost; 298 are one part, 141 two, 69 three, 24 four, 11 five (the five-part ones are story finds in the later skies).
- Never wait, own box above the other: picture dropped / too slow / is now / richer picture / measuring the picture, 3D graphics, could not save/start/load, not saved, save failed, retrying. crash.js has no toast and is untouched.
- With a menu open the old spot was BEHIND the panel (firsthour's note says so too). The box now moves to the panel's top right corner, over the empty end of the title row, by stepping out of #ui into body while state.panel is set, and back afterwards. Lines nobody asked for wait until the menu closes.
- Other files keep working: #qtoasts still exists and has children only while something shows (firsthour.js and sights.js read that), text is still textContent, .gone is still set while fading.
- For tests: window.QOL_MSG { queue, waiting(), now, paginate(text), say }.

## Cost
DOM only. m.js at home, Lightest, lowest of 8, switch off and on, identical: n 928k/294, s 752k/239, e 807k/238, w 889k/277. No draw calls, triangles, shaders or textures. One MutationObserver on body's class; timers only while a message shows or waits.

## Tests (build 97 files, 1280 x 720, Lightest)
- tests/cm.js: 10 minutes of random play (virtual clock), most boxes on screen at once. joshsave11.json: before 4, after 1. morn-j2.json: before 4, after 1. About 80 messages each run; after: none over two lines, none left waiting at the end, no errors. Run: `sed -e s/@TAG@/x/ -e s/@MIN@/10/ -e s/@LOG@/0/ cm.js > _x.js; HT='{"calmmsg":1}' SAVE=joshsave11.json node t2.js _x.js 1280 720`.
- tests/cq.js: the rules one by one (order and nothing lost, joining, repeats, changed number, answer cuts in and the cut line returns, trouble at once, long ones keep every word, menus, save line). Off: checks the old stack is untouched. bad: [] both ways.
- tests/call.js (+ allmsgs.json): every message text through the splitter.
- tests/cpic.js: the pictures.
- Gate with the switch off and on on joshsave11.json: s70, s38, s33, s37 identical output; s45 and s4 no errors (their numbers differ from run to run with the switch off too).

## Pictures
pending/calmmsg-before-after.png (the two worst moments, old and new) and pending/calmmsg-details.png (long message in two parts, answer in a menu, picture trouble, save line, night). Singles in calmmsg/pictures/.

## Not checked
- Nothing on the Xbox. Text size and box width are the old ones, so they should read the same on his TV, but nobody has seen the part marks at couch distance.
- How late a waiting line can show was not measured. When four things happen at once the last shows roughly 10 to 15 s after the first; waiting lines are shown for reading time only to keep that short.
- The five-part story finds now take about 20 s to tell instead of one tall box for 10 s. If that feels slow, the cure is shorter words in those files (ruins*.js, ember*.js, frost.js), which are not mine.
- Only English sentence ends are understood by the splitter; a message with no sentence end and no comma is cut between words with "…".
