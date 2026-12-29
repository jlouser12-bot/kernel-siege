const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 160)));
const log = []; const f = () => { renderFrame(); log.push(renderer.info.render.calls + '/' + renderer.info.memory.geometries + '/' + ADMIT.pend.length); };
for (let i = 0; i < 12; i++) f(); tap(0); run(.3); tap(0); run(3); const a = log.length; for (let i = 0; i < 40; i++) f();
state.camYaw += 2; run(.1); for (let i = 0; i < 6; i++) f();
return { errs, first: log.slice(0, 12).join(' '), afterStart: log.slice(a, a + 40).join(' '), turn: log.slice(-6).join(' ') };
