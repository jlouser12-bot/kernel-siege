hud(0); S.clock = .3; setLevel(0, 1);
const k = rewards.caskets.l1;
hero.pos.set(k.x + 2.6, 0, k.z + 2.2); hero.pos.y = groundAt(hero.pos.x, hero.pos.z, 99); look.copy(hero.pos); cam(-.9, .3, 5.5); run(1.5); await shot('d_idle');
hero.pos.set(k.x + 1.5, 0, k.z + 1.6); cam(.7, .25, 7); run(.5);
tap(2); run(2.4); await shot('d_t2'); run(1.4); await shot('d_t4'); run(1.6); await shot('d_t5'); run(2); await new Promise(r => setTimeout(r, 1500)); await shot('d_t7');
o.m = rewards.mods.map(m => m.id); const mo = scene.children.filter(c => c.isInstancedMesh && c.count === 28)[0]; o.mv = mo && [mo.visible, mo.layers.mask]; const mm = new T.Matrix4(); if (mo) { mo.getMatrixAt(3, mm); o.e = Array.from(mm.elements).map(v => +v.toFixed(2)); } o.hp = Pos();
tap(0); run(2.5); S.clock = .9; run(6); cam(.7, .3, 7); run(2); await shot('d_night'); cam(2.2, .2, 4); run(2); await shot('d_night2');
o.errs = errs; return o;
