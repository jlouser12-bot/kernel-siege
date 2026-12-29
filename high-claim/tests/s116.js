const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200))); tap(0); run(.3); tap(0); run(3);
const o = { up: Object.keys(S.up).length, pos: [hero.pos.x, hero.pos.y, hero.pos.z].map(v => +v.toFixed(1)), coin: S.coin, pack: S.pack, stock: S.stock, look: hero.wingLook, glide: ST.glide, cap: ST.packCap, play: S.playtime | 0 }; run(20); o.errs = errs; return o;
