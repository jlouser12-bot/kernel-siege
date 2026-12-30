# Grass with no island body (skies 6 and 7), base build 98

Cause: ruins.js puts far islands on a layer the camera skips, and checked that only every 0.3 s. Grass patches are checked every tick. After a camera jump of 300 m or more (a test that sets the camera, a load, a respawn far off) the grass showed up to 0.3 s before the body and props. Nothing was missing: with a few ticks the body is there. The isles thread's view set the camera by hand with 3 ticks, so it caught the gap.

Fix (ruins.js only, two small edits, see ruins.patch; whole file here): the check also runs at once when the camera has moved more than 30 m since the last check. No ids, save keys, hooks or new meshes. Sky 7 uses the same code (L6.mine), so it is covered.

Checked on build 98 files:
- morn-j2: after a jump to the Orrery island the body is on the drawn layer from the first tick (before: the 16th). Pictures SECRET-before.jpg, SECRET-after.jpg (not for Josh).
- morn-j2: all 61 islands of skies 6 to 8: body drawn when stood on (fl5.js). joshsave11: sky closed, all hidden, as before.
- joshsave11: s70, s45 no errors, s38 all rides land; 8 road bots finish with the known harmless differences.
Not checked: Xbox. Same kind of timer exists in frost.js (sky 5, by hero distance); not seen failing, left alone.
