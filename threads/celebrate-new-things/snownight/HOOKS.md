# snownight.js: lamplight on snow glows instead of burning to white (row 18, LIVE, switch snownight)
Built and tested on build 110.
1. index.html: `snownight: 1` in the HELD line, and `<script src="snownight.js?v=N"></script>` straight after core.js (it must run before anything is drawn; it edits one shared piece of shader text, as core.js does).
2. No other file changes. hero.js and mill.js were not needed: every lamp (his lantern, braziers, Skye's riding lantern, poles) is dealt with in one place.

What it does: what a pale surface sends back from the lamps rises slower and slower past a point, and warms a little. Coloured ground (grass, earth, sandy path, wood) is untouched, so home looks as today.
Measured on joshsave12, midnight, bright lantern, lower half of the picture: pure white share 0.50 to 0.00 percent (frost1), 0.24 to 0.00 (frostn6), 0.33 to 0.00 (frostl4), brazier 0.46 to 0.31 (the flame itself), every spot under 0.5.
Tests: s70 and s37 clean, s33 and s38 the same with it on and off (s38 needs over 2 minutes: give it 5), s45 and s4 run, pe.js madeInPlay [] with 112 of 112 programs. No new program, no draws, no triangles, a few sums per lit pixel.
Not checked: on the Xbox; with moods.js changes still in work.
