# Skye drawn in fewer pieces (HELD.skyelook)

Base: the mirror's griffin.js at build 98 (md5 c7381ac2...). New griffin.js md5 7064b48ee4aff18d76b2a12cedf9d978. Whole file, replaces griffin.js. No other file changes, no patches, no save keys. Rebuild from the mirror's file with: python3 build.py out.js (build.py reads griffin.orig.js beside it; every edit is an asserted single replacement, so it stops if griffin.js has moved on).

Switch: add skyelook to the HELD line. 0 or missing: built and drawn exactly as now (the only new code that runs is one constant read at load). 1: on.

What 1 does, look and joins only, no behaviour change:
- After shape() has sized her, fuse(b) bakes every always-shown piece into one skinned mesh for fur and skin and one for feathers, on the same Groups as bones (same names, same animation code). Each small wing and each flight wing is one mesh hung on its own wing bone, so the existing .visible switches still work. Gear that goes on and off (scarf, regalia, sun piece, mantle, goggles, pouch, bags, collar) stays as separate meshes.
- The tail is one tapered tube bending over its four joints (was four cylinders and balls). The hind shin is one tube blended into haunch and foot.
- Bone .mesh is null after fusing; nothing in the game reads it (checked by search). b.skins lists the new meshes. Skeletons are freed when their geometry is disposed (menu pictures do this).

Cost, Lightest, joshsave11, at home: Skye 31 meshes to 7 as she is now (fledgling), 33 to 7 grown with saddle. Lowest frame 292 draws to 268 (24 fewer); triangles +204. Shader programs +3 to +4 (skinned variants), made when she is first drawn.

Checked with the switch on: s70 clean (704 menus), s45 clean, g19 clean, g21, g22 and g23 give the same result as off (g22 reached the first ride), menu pictures of three coats and stages match the old ones, a real mount and flight with herolook on too.
Not checked: Xbox. Hatchling stage pictures (same code path, stage 0 has no flight wings). Regalia, mantle and sun gear on the fused body (left as separate meshes on the same bones).

Pictures: pending/skyelook-before-after-now.png and -grown.png. She looks the same by design; the gain is frame rate.

## Shaders made before play (second hand-over, 21:35 UTC Dec 30)
griffin.js md5 bff73df8e0600b8e857280d99bd751e9 (replaces 7064b48e), built from build 99's griffin.js (md5 7064b48e is the old hand-over; base is still c7381ac2 in griffin.orig.js). Change: with the switch on, warm() runs on the first eight frames (title screen): a zero-size speck of each skinned material, each behind a plain speck, is drawn, and on frame four one shadow frame is drawn early into a 4 pixel scrap. So both colour shaders and both skinned shadow shaders (one-sided and two-sided) exist before play, whether or not she has hatched.
Why the plain specks: three's shadow pass shares one depth material and only re-picks its shader when skinning switches on or off, not when the side changes, so a two-sided skinned mesh drawn straight after a one-sided skinned one silently reuses the one-sided shader and the two-sided one would be compiled later in play.
Counted (tests/pc2.js, save copy where Skye has not hatched, switch on): 0 new shaders at hatching, night, day, stage 2, stage 3, mounting, flying, landing. On joshsave11 with both switches on (tests/pc.js) every step makes the same or fewer than with both off.
Found in the game as it is, both switches off, build 99, joshsave11 (not from these files): shaders are made in mid-play at the first walk (1 basic), first glide (1 lambert), first dive (2 basic), Skye reaching stage 3 (1 lambert) and the first landing from a ride (1 depth).
