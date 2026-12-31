# yardjoy (row 43): building the yard feels good from the first piece
Switch: `yardjoy: 1` in the HELD line (LIVE item). Off or missing: base.js and outpost.js behave as in build 112.
Files: base.js and outpost.js, whole files made from build 112's (both unchanged in the mirror since 111). yardlife.js is NOT changed. No index.html change except the switch.

What he sees
- A belt comes off a roll from the machine it starts at: legs spring up, rails follow, slats lie down. Then one bigger piece rides it alone; when it arrives the machine hops, its sign bobs, and bars climb on to a rack one after another. Bars on belts are now long, ore round.
- A rack comes folded flat, opens, shelves go up, the roof tips over. A pot furnace and an outpost drill drop, squat and press the grass down. Outpost lines run out along their posts. The machines he moves press the grass too.
- While choosing: small arrows run the way the goods will go (on the true route once both ends are known), the two machines bow to each other, ones he could still reach nod.
- Once: with no rack ever set and 4 bronze in store, a dashed outline of a rack stands beside the smelter and X sets it. Then the same for the belt from the smelter, when he has 2 steel and 1 gear. Gone for good after he builds one or walks away three times.
  ON HIS SAVE the drill and smelter belts already run (feed chute), so the brief's "drill to smelter" ghost would have nothing to show; the first useful piece is the rack. He has bronze 160 but NO steel, so the belt suggestion comes only after he makes 2 steel.
- The toast after the first rack says what the belt takes.

Save: S.base.no { rack, belt } (counts, additive). Costs, ids, rules unchanged. Everything is paid and saved at the press; the move is only drawn.
Cost: same 225 draws at rest at home, no new mesh, no new program (madeInPlay [] in pe.js 123/123, and [] in tests/yjp.js which really lays them with X). The suggestion is +3.4k triangles while he is within 26 m of it.

Checked on 112, joshsave12, switch on: s70 (726, no errors), s37 [], s4, s45 (no errors), s33 and s38 the same on and off (all exit 0), yj6 (3 racks, 3 pots, 9 belts laid without waiting, one taken up mid-way, frame at rest identical to a fresh build), yj7 (gone after three), yj8 (save and load in the middle).
Not checked: Xbox, sound by ear, morn-j2 (I could not find that save; yj6 builds a full yard instead), an outpost line all the way home (one post was).

With pour.js (row 38), tried together on next/ of 02:00: the bench steps to the other side of the mouth when the belt is laid, the belt does not cross it, the poured bar hops on to the belt and rides to the rack. base.js now leaves its own stand-in bars off that belt while he is within 26 m, so only real bars ride it (only when HELD.pour is 1). No change needed in pour.js.
