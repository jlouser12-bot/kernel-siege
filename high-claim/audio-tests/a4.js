// the new sounds asked for by the real game on his real save, not by the test
const r = {}, wait = ms => new Promise(q => setTimeout(q, ms)), heard = k => Object.keys(Sound.heard).filter(x => x.startsWith(k)).length, forget = () => { for (const k in Sound.heard) delete Sound.heard[k]; };
const real = async s => { for (let i = 0; i < s * 20; i++) { advance(1 / 20); await wait(50); } }, lv = k => +Sound.machines.find(m => m.kind === k).g.gain.value.toFixed(3);
state.play || start(); run(1); if (state.panel) UI.close(); try { await actx.resume(); } catch (e) {} await real(1.5);
r.keys0 = Object.keys(S.settings).join(); r.endings = Sound.ROADS.filter(k => S.stats[k]).join();
// home: beside the drill, then far from it; then by the belts
put(main.x - 7, main.z - 10); await real(1.5); r.drillNear = lv('drill'); put(3, 8); await real(2); r.drillFar = lv('drill');
{ const b = Object.values(yard.built)[0]; if (b) { const p = b.curve.getPointAt(.5); S.stock.copper_ore = 60; const q = RECIPES.find(x => x.in.copper_ore) || RECIPES[0]; for (const k in q.in) S.stock[k] = 50; queueSmelt(q); queueSmelt(q); put(p.x + 1, p.z + 1); await real(2.5); r.belt = lv('belt'); r.furnace = lv('furnace'); forget(); for (const x of S.smelt) x.left = .2; await real(1.5); r.barHeard = heard('bar'); } }
// barge flying near him
S.barge = { mode: 'out', k: .02, f: [hero.pos.x - 6, hero.pos.y + 3, hero.pos.z], t: [hero.pos.x + 40, hero.pos.y + 4, hero.pos.z], items: {} }; await real(1.5); r.barge = lv('barge'); S.barge = { mode: 'home', k: 1, f: [0, 3, -9], t: [0, 3, -9], items: {} };
// a real glide off the edge
{ const w = () => { const g = Sound.windNow; return g && +g().toFixed(3); }; r.windGround = w(); put(0, 6); forget(); B(0, 1); await real(.1); B(0, 0); await real(.35); B(0, 1); await real(.1); B(0, 0); await real(.2); hero.pos.y += 80; await real(.05); B(0, 1); pad.axes[1] = -1; await real(2.5); r.glide = +hero.glide.toFixed(2); r.wingsHeard = heard('wings'); r.windGlide = w(); B(0, 0); pad.axes[1] = 0; hero.glide = 0; put(0, 6); await real(.5); }
// a fanfare for something made, and one for a road's end
forget(); sfx('fanfare'); r.made = [heard('fanfare'), heard('roadend')]; forget(); S.stats.jaw = 1; sfx('fanfare'); r.road = [heard('fanfare'), heard('roadend')]; await real(.5); forget(); sfx('fanfare'); r.after = [heard('fanfare'), heard('roadend')];
// the top sky, by the game's own trigger
{ const go = async (lvl, s) => { ST.anchor = lvl; forget(); hero.pos.set(quiet1.x + 6, quiet1.y + 1, quiet1.z + 3); hero.pos.y = groundAt(hero.pos.x, hero.pos.z, quiet1.y + 9); hero.vel.set(0, 0, 0); hero.grounded = true; await real(s); }; const h0 = HI.quiet; HI.quiet = () => true;
  await go(0, 4); r.tick0 = [heard('tick'), lv('engine')]; await go(2, 2.5); r.engine2 = [heard('tick'), lv('engine')];
  await go(3, 1.5); r.summit = [state.panel, S.seen.summit, Sound.ending]; await real(6); r.endingStep = Sound.ending; if (state.panel) UI.close(); await real(6); r.endingGoesOn = Sound.ending; HI.quiet = h0; }
// cost: the frame that writes a chord of the ending (the heaviest thing here), and an ordinary frame
{ const f = tick.find(q => String(q).includes('nextBar')); let t0 = performance.now(); Sound.writeEnding(actx, Sound.musicChain(actx, actx.createGain()), actx.currentTime + 1, 9); r.msChord = +(performance.now() - t0).toFixed(2); t0 = performance.now(); for (let i = 0; i < 20000; i++) f(i / 60, 1 / 60); r.msFrame = +((performance.now() - t0) / 20000).toFixed(4); }
r.keys1 = Object.keys(S.settings).join(); r.hasSound = JSON.stringify(S).includes('sndMid'); return r;
