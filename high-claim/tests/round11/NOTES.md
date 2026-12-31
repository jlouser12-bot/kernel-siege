# Round 11: calmpaint.js (for the build after 109; not proven on the console)

**Release:** copy `calmpaint.js`, add `<script src="calmpaint.js?v=N"></script>` just before quickback.js, add `calmpaint: 1` to HELD. No other file changes. With the switch at 0 or missing the file does nothing.

**Found:** all boxes over the 3D picture shared one sheet as large as the screen. Whenever one of them faded, Edge's engine drew that whole sheet again on every frame of the fade. Opening any menu fades five boxes for 0.6 to 0.8 s, so that is about 40 full-screen redraws in the very moment most of his drops begin. Prompts and notes in play did a smaller version of the same, which would also fit the drops in calm play. That this is what crashes the Xbox is still a guess.

| Redraw jobs, build 109, 1920 x 1080 | before | after |
|---|---|---|
| Pack opened, first 0.7 s | 392 | 32 |
| Pause menu | 401 | 42 |
| Smelter | 439 | 42 |
| Catalog | 460 | 75 |
| A note comes and goes | 24 | 3 |
| 8 s of walking | 76 | 27 |

Same look: menus differ by 27 pixels or fewer (moving numbers aside). Between menus the screen-sized see-through sheet is gone, so there is also less to blend on every frame.
Gates on 109 with it on: pe.js madeInPlay [], s70, s45, real graphics process kill. Not checked: the real Xbox.

## Rule for every new box over the picture
Anything that fades or slides needs its own small sheet: `will-change: opacity` (or `transform`) on the box itself, never on a screen-sized wrapper. Hide it with `display: none` or `visibility: hidden` when it is not in use. No blur, no filter animation, no text changed every frame. Check with `tests/op.js` and `tests/pl.js` (`GR=1 ROOT=<build> node h.js op.js`).

**Second version (01:35 ET):** also covers the new `#arrive` line, which fades and slides. Measured on next/ of 01:23 ET, play now costs 1 to 6 small redraw jobs a second (walking, charging, diving: tests/mn.js).
