# softland: Skye touches down instead of dropping (row 368, 06:10 ET Dec 31). FOR THE NEXT EVENING, not in 130.
`python3 apply.py <game folder>`: griffin.js only, eight asserted edits, base next/ v=130. No switch, no save key, no shape, no draw.
Seen every time Skye lands by him, some times a minute: the last .33 m were skipped in ONE frame, all four legs turned .8 rad in that frame, and the open wing swung down through the grass for two frames (before-above-after-below.png, rows 1-2 before, 3-4 after).
Now the rest of the way down takes a fifth of a second, legs and wings turn over the same time. Taking off: legs fold over .2 s instead of at once. Where Skye stands, when he lands, what he does: unchanged.
Tested on 130: s70 735 no errors, pe.js 147/147 [], growing moment interrupted by riding and feeding 8 of 8 fine, riding on 13 islands (11 landed clean, 2 small ones where the bot drifts past; the first of the run refuses as before).
NOT CHECKED: Xbox; the other gates; landing on a slope by eye.
Tool: tests/jp.js (VARS=ONLY=foot|air|work|skye|ride) lists every joint that jumps in one frame.
