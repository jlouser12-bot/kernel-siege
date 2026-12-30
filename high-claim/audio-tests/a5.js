// the quiet moments, started by the game's own L6.moment (needs ruins.js of update 3 or later)
const r = {}, wait = ms => new Promise(q => setTimeout(q, ms)), forget = () => { for (const k in Sound.heard) delete Sound.heard[k]; }, H = () => Object.keys(Sound.heard).filter(k => /roadend|still|fanfare/.test(k)).join();
const real = async s => { for (let i = 0; i < s * 20; i++) { advance(1 / 20); await wait(50); } };
state.play || start(); run(1); if (state.panel) UI.close(); try { await actx.resume(); } catch (e) {} await real(1.2);
let bells = 0; const b0 = rewards.bell; rewards.bell = (...a) => { bells++; return b0(...a); }; const ev = []; addEventListener('hc-moment', e => ev.push(e.detail.id + ':' + e.detail.phase + ':' + e.defaultPrevented));
const mo = (id, secs = 2) => L6.moment({ id, x: hero.pos.x + 6, y: hero.pos.y, z: hero.pos.z, secs, again: true });
put(0, 6); forget(); S.stats.orrery = 1; sfx('fanfare'); mo('ruin_n'); await real(.3); r.withRoad = [H(), state.panel]; let t0 = Sound.state().nextBar - actx.currentTime; r.musicInDuring = +t0.toFixed(1); await real(4); r.panelAfter = state.panel; r.musicInAfter = +(Sound.state().nextBar - actx.currentTime).toFixed(1);
forget(); await real(.3); mo('ember_w'); await real(.4); r.alone = H(); await real(4);
forget(); mo('summit'); await real(.4); r.summit = [H(), Sound.ending]; state.panel = 'summit'; forget(); sfx('fanfare'); r.twice = H(); state.panel = 'still'; await real(5); r.endingAfterMoment = Sound.ending; r.bells = bells; r.ev = ev; return r;
