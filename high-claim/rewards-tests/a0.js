hud(0); S.clock = .3; setLevel(2, 1);
cam(0, .15, 3.2); run(1); await shot('hero_front');
cam(Math.PI, .15, 3.2); run(1); await shot('hero_back');
cam(Math.PI / 2, .15, 3.2); run(1); await shot('hero_side');
// top view of the home yard
const cp = camera.position.clone(); state.freeze = true;
camera.position.set(main.x + 4, main.y + 46, main.z - 2); camera.lookAt(main.x + 4, main.y, main.z - 2.01); renderFrame(); await shotRaw('home_top');
o.st = stations.filter(s => Math.hypot(s.x - main.x, s.z - main.z) < 30).map(s => [s.id, +s.x.toFixed(1), +s.z.toFixed(1)]);
o.pos = Pos(); o.errs = errs; return o;
