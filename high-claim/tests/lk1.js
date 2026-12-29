tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none';
setLevel(0, 1); state.auto = false; put(2, 6); run(1); renderFrame();
probe.start(); let n = 0; while (probe.q && n++ < 40) renderFrame();
const lights = []; scene.traverse(o => { if (o.isPointLight) lights.push([o.userData.lampPool ? 'pool' : 'src', +o.intensity.toFixed(1), o.visible]); });
S.clock = .9; run(2); renderFrame(); await shot('lamp_night');
return { probe: S.probe, lights, pool: LAMPS.pool.map(l => [l.k, +l.intensity.toFixed(1), l.position.toArray().map(Math.round)]), progs: renderer.info.programs.length };
