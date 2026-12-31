# calmcam, version 2 (row 142 and the joining of tonight's camera pieces)
`python3 -I apply.py <game folder>` (exact text, all or nothing, safe twice). Switch `calmcam: 1`. Patches the camera part of main.js, one line of lineride.js, and, if they are there, wallcam.js (107) and overbank.js (113). ORDER: apply lookbook and nofilm first, calmcam after them; run it again if either is copied in later.
If version 1 is already in main.js: start from the plain main.js and lineride.js, then apply this one.

## The four together, on build 120 (wallcam, overbank, nofilm, calmcam, all switches on)
| moment | before calmcam | now |
|---|---|---|
| something solid comes between him and the camera | 1.0 m in the first frame | about 5 cm, then gathers speed; about 0.1 s later in place |
| below a bank he opens his wings (wallcam and overbank both let go at once) | up to 5 m and 33 degrees in ONE frame | eases out in under a second |
| falling off a rim, camera still above the ground | up to 40 screen points in a frame | the same: single ticks of 1 to 3 degrees while he drops |
| a dive begins | | the same, frame for frame, as before |
| a dive ends | back at 78 degrees a second from the first frame | soft start, 38 at most |
| off a line | hops about 2 m in one frame | slides down in half a second |
| riding Skye | one small tick when he mounts (1 degree) | the same |
| bounce drums | up to 0.9 m | 0.8 m or less |
| camera inside a rock or crown | 19 frames of about 6000 | 26 frames, never more than 6 in a row |
| camera nearer than 1.4 m to him | 1 frame | none |
| a menu opened while the camera stands high | the picture dropped | it stays |
The first version had two faults of its own that this joining found, both gone: it was slow to come back out from close behind him, and it began a dive 70 ms late.

## Checked on that copy (also with packhome and lineends in)
s70 726 menus, s37, s4, s33 (same with calmcam off), s45, s38, no errors; pe.js 141 programs at title and end, nothing made in play.
Not checked: the Xbox, making scenes, and how it feels in the hand. The off-a-rim ticks are left alone: he is falling then.
