# Round 10: picture drops (built on live build 106)

**Nothing here is proven on the console.** Judge it by `save.trial2.b[<build>]` (secs, lost) and `save.runlog[].losses`.

## To release
Either copy `files/` over an untouched build 106 (8 files, quickback.js is new), or, on a newer base, copy `crash.js` and `quickback.js` and run `python3 apply.py <game folder>/` (every replacement must match exactly once or it stops). Bump BUILD and the ?v= numbers. `quickback.js` loads just before `main.js`.
Switches in `window.HELD`: `quietui` and `quickback`, both 1. At 0 the old behaviour returns (gates run both ways). The recorder has no switch. No sound, balance or save change; the save gains `trial2` (under 1 KB) and longer loss notes.

## Ranked causes
1. **Edge's own drawing of the page's boxes and menus**, which shares one graphics process with the game. For: 5 of 9 detailed losses began within about 0.3 s of a menu opening; the first trial varied only 3D passes and lost on all of them alike; the on-screen boxes were rebuilt about once a second even in calm play. Against: 4 losses came in calm play; not reproducible here. Inference.
2. **Edge plus the page meeting a console memory limit.** For: Microsoft lists 1 GB for foreground apps on Xbox. Against: whether that applies to Edge is unconfirmed; the game's graphics memory is modest (about 40 to 70 MB) and level.
3. **A driver fault on a routine operation**, such as the many small in-place buffer updates or blending the canvas on screen. Untested until now; trial arms 2 and 3.
4. Weak: any single picture pass (trial 1 lost on every setting), shader building in play (0 since build 103, still 3 losses on 104), a leak in our objects, a long GPU hang.

`since` = time with no animation frame before the loss event: always 378 to 535 ms. The whole graphics process most likely died or was reset. Killing it here gives the same 1.01 s return as his record, and the third kill gives the same refusal as his photo.
Old rate: about one loss per 625 s of play (10 in 6,252 s). About 2,400 s with none would be good evidence; much less is not.

## What changed
- `quietui`: boxes and menus change only the parts that differ, never set the same picture twice. Same content and look (tests/same.js, arm.js). One small difference: a menu keeps its scroll place after a purchase instead of jumping.
- `quickback`: on a loss a new canvas is made at once instead of waiting for the browser's fixed 1 s. Here: picture usable after about 10 ms and first new frame at 0.6 to 0.9 s, against 1.0 s and 1.7 s. A soft copy of the last picture covers the gap; no message for a quick one. About 0.4 s of freeze before the loss event cannot be removed.
- Two losses within about two minutes: the browser bars 3D for about 2 minutes. Build 104 restarted the page into that bar and lowered the picture setting. Now it waits in place with a message and carries on (tests/k4.js: back after 119 s, no reload).
- Three losses, each within about five minutes of the last, and the browser turns 3D off until it is closed (same words, BindToCurrentSequence failed, as his photo of Dec 29; Chromium's limit is 3 graphics process crashes, one forgiven per 5 minutes). Old: six page restarts over about four minutes. Now: after 3 s it saves and tells him to quit Edge and reopen it (tests/k7.js).
- `crash.js`: trial 2 moves one step after each loss, then stays on the best: 0 nothing more, 1 no fades and shadows in boxes (slightly visible: menus appear at once), 2 whole buffers instead of in-place updates, 3 opaque canvas. Old trial retired (`S.trial` untouched). Loss notes now hold arm, status message, graphics memory, upload rate, counts, box changes, how it came back.
- Pause menu shows "picture drops this visit: N" once there is one.
- three.js: one added method, `adoptContext`.

## Rule for others
Draw through `renderer`, and call `renderer.getContext()` each time: after a loss the canvas and context are new objects. `canvas` stays valid for events and for reading its size.

## Not checked
The real Xbox. Edge itself (Chromium was used). Frame rate on the console. Physical mouse/touch on the replaced canvas.
