# airfeel.js: he feels the air (row 89, LIVE, switch airfeel: 1)
Rising air: wings cup, tips bend up and open, feet hang, the scarf blows up past his head; near the top he levels, gives one soft beat and settles. Wind stream: stretched out, wings drawn back, feathers trembling, slight rocking. Sinking air: wing roots low, tips bent up, short hard beats, scarf pressed down. Each takes half a second to come and go.
- Apply: `python3 apply.py <build folder>`. Copies airfeel.js, tag before main.js, switch at 1. Patches hero.js (one call before the last updateMatrixWorld, and hero.windUp in the scarf's air) and audio.js (three small terms with hero.airSwell: the wind swells softly). Checked on next/ of 02:32 ET (build 116) and on the live 115.
- md5 airfeel.js 20a0f019c8a23afdd552a1c1e2686432. No save keys, no draws, no shaders, no text.
- Pose only: tests/af3.js flies an updraft, over its edge, a dive, a pull-up, sinking air and a stream; his position after each is the same to the millimetre with the switch at 0 and 1, and no joint jumps more in one frame than before. In a dive every weight is 0.
- Gates 0 against 1: s70 s37 s33 s38 pe same (pe: no more programs, madeInPlay []); s45 and s4 only checked for noise.
- Not done: Skye's own wings while he rides (griffin.js has its owner). When riding, everything here is 0. Skye has no updrafts or streams anyway, only the sinking air of the north road.
- Not checked: Xbox; how the swell sounds (only that audio runs with it, nobody has listened).
