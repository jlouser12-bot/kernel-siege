const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 140)));
tap(0); run(.5); tap(0); run(3); document.getElementById('title').style.display = 'none'; state.camPitch = -.25; state.dist = 9; run(2); renderFrame(); const o = { tri: renderer.info.render.triangles, calls: renderer.info.render.calls }; await shot('birds'); o.errs = errs; return o;
