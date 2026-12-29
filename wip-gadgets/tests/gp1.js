setLevel(0, .6); const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3); await new Promise(r => setTimeout(r, 3000)); S.seen.wings = 1; S.seen.letter = 1; S.seen.gardenPlant = 1; if (S.settings) S.settings.lowHint = 0;
for (const u of UPGRADES) if (!u.locked && !u.gadget) S.up[u.id] = 1; computeStats(); run(.5); const out = {};
const wait = async n => { for (let i = 0; i < n; i++) { renderFrame(); await new Promise(r => setTimeout(r, 1000)); run(.02); } };
const P = garden.all(), b = garden.beds[0], at = p => { hero.pos.set(p.st.x, 0, p.st.z); hero.pos.y = groundAt(p.st.x, p.st.z, 999); hero.grounded = true; hero.vel.set(0, 0, 0); hero.yaw = b.yaw + Math.PI; run(.3); };
S.pack = { stormsilver_ore: 9, copper_ore: 9 }; at(P[0]); P[0].st.use(); at(P[2]); P[2].st.use(); S.garden[0].t -= 400; S.garden[2].t -= 2000; at(P[1]); state.camYaw = b.yaw + .5; state.camPitch = .42; state.dist = 5.5; run(1); await wait(4);
P[1].st.use(); run(.25); await shot('gp_sow'); run(.3); await shot('gp_sown'); run(1.2); await shot('gp_bed'); out.prompts = P.slice(0, 3).map(p => p.st.prompt());
at(P[2]); run(.5); const pc = Object.values(S.pack).reduce((a, c) => a + c, 0); P[2].st.use(); run(.22); await shot('gp_swell'); run(.2); await shot('gp_burst'); run(.25); await shot('gp_burst2'); run(3); out.harvest = [Object.values(S.pack).reduce((a, c) => a + c, 0) - pc, P[2].st.prompt()];
out.errs = errs; return out;
