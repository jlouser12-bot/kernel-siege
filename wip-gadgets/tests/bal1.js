const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); for (const u of UPGRADES) if (!u.locked && !u.gadget) S.up[u.id] = 1; computeStats(); run(1.5); const out = { top0: S.gadTop };
const names = ['copper_ore', 'storm_ore', 'prism', 'glacier', 'heart', 'geyserite', 'lodestone', 'steel'];
for (const top of [0, 2, 3, 4]) { S.gadTop = top; out['top' + top] = names.filter(k => gkit.old(k)).join(' '); }
S.gadTop = 3; S.pack = { prism: 6, storm_ore: 6, copper_ore: 6 }; out.finest3 = garden.finest(); S.gadTop = 4; out.finest4 = garden.finest(); S.pack = { glacier: 5 }; out.onlyTop = [garden.finest(), garden.all()[0].st.prompt()];
const I = ISLES.frost1; hero.pos.set(I.x, 0, I.z); hero.pos.y = groundAt(I.x, I.z, 999); hero.grounded = true; S.gadTop = 0; run(1.5); out.stoodFrost = [S.gadTop, gkit.bandOf(I.y), gkit.bandOf(ISLES.crest1.y), gkit.bandOf(ISLES.main.y)]; out.errs = errs; return out;
