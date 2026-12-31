'use strict';
 





const GRIFFIN = {
  names: ['Pip', 'Ember', 'Juniper', 'Biscuit', 'Skye', 'Bramble', 'Nimbus', 'Tansy', 'Rook', 'Fennel', 'Maple', 'Quill'],
  marks: ['Plain', 'Barred', 'Speckled', 'Masked'],  
  coats: [
    { name: 'Tawny', down: '#fbe6bd', belly: '#fff5df', fur: '#e2a050', dark: '#5a3a2a', beak: '#f2a93b', leg: '#eeb04a' },
    { name: 'Snow', down: '#f3f1ee', belly: '#fbfaf8', fur: '#e4dccf', dark: '#3f4456', beak: '#f0b24a', leg: '#e8b45a' },
    { name: 'Slate', down: '#e6ebf3', belly: '#f6f8fc', fur: '#8a92a8', dark: '#30364a', beak: '#f2a93b', leg: '#e2a640' },
    { name: 'Russet', down: '#f8dcc0', belly: '#fff0e0', fur: '#b5563a', dark: '#42201a', beak: '#f6b84a', leg: '#f0b04a' },
    { name: 'Dusk', down: '#dccbea', belly: '#efe4f6', fur: '#5d4a6e', dark: '#241b31', beak: '#f2c14e', leg: '#e8b85a' },
  ],
  wildAt: [5.5, -1.8],         
  homeAt: [8.1, -5.3],         
  hatch: 900,                  
  nestCost: { stone: 10 },
  gates: [  
    { item: 'copper', n: 4, title: 'Lay a warming plate under the egg', ask: 'The egg has gone quiet and cool. It wants something that holds the heat: a plate of copper under the nest.', done: 'You slide the copper plate under the nest, still warm from the smelter. The tapping inside starts again, quicker than before.' },
    { item: 'skyglass', n: 2, title: 'Hang a skyglass lamp over the egg', ask: 'The egg keeps turning itself toward the light. It wants a lamp: two pieces of skyglass will do.', done: 'You hang the skyglass where it catches the sun. The egg rocks toward it and something inside scratches hard at the shell.' },
  ],
  foods: { copper_ore: 'strong', iron_ore: 'strong', glacier: 'strong', ember: 'strong', tin_ore: 'swift', storm_ore: 'swift', heart: 'swift', skyglass: 'keen', sunstone: 'keen', prism: 'keen', brass_ore: 'keen' },
  does: { strong: 'builds him strong', swift: 'builds him swift', keen: 'builds him keen' },
  hungry: 360,                 
  fledge: 150,                 
  nose: 480,
  perchCost: { bronze: 6, iron: 4 },  
  harnessCost: { steel: 4, stormsilver: 3 },  
  saddleCost: { cloudsteel: 4, star_iron: 4 },  
  rideOn: true,                
  elder: 800,                  
  ride: { flaps: [8, 14], air: [50, 90], up: 4.4, cruise: [16, 19], ground: 10.5, regain: 30, over: 10, floor: -22 },
   
   
   
  grown: 500,                  
  catchRest: 600,              
  lift: { low: 5, high: 8, rest: 60, speed: 3.2, ceil: 16 },  
   
  young: 300,                  
   
   
  soonOn: !!(window.HELD && window.HELD.soonride), grownSoon: 200,
   
   
   
  paceOn: !!(window.HELD && window.HELD.skyepace), paceCaps: [150, 250, 115, 300],  
  paceSize: [[1.05, 1.35], [1.5, 2.3], [2.6, 3.5], [3.9, 4.9]],                      
   
   
  prac: { from: .5, stones: [.12, .45, .8], every: [100, 80, 45] },
  fetchOn: false,              
  fetch: { reach: 18, rest: 5, cost: .16, regain: .02 },  
};
 
 
if (GRIFFIN.paceOn) GRIFFIN.prac.stones = [.15, .45, .8];
 
GRIFFIN.steps = !GRIFFIN.paceOn ? [] : [
  { st: 1, at: .5, k: 'spring', name: 'springing up', quiet: 1 },
  { st: 1, at: .7, k: 'roll', name: 'barrel roll', say: '$N has shot up. He has a new trick as well: open your wings and watch him roll right over beside you.' },
  { st: 1, at: .94, k: 'feather', name: 'flight feathers', say: '$N has grown again, and his flight feathers have come in: long ones on the wings, and a fan at the end of his tail.' },
  { st: 1, at: 1, k: 'full1', name: 'ready for a harness', say: '$N is up to your chest now and tugs at your pack straps as if he could lift you. He is ready for a harness: look at the nest.' },
  { st: 2, at: .15, k: 'one', name: 'lifts one stone', say: '$N has put on another growth spurt. He is strong enough to lift one river stone on his back.' },
  { st: 2, at: .45, k: 'two', name: 'lifts two stones', say: '$N has grown again. He can lift two stones on his back now.' },
  { st: 2, at: .8, k: 'three', name: 'lifts three stones', say: '$N has grown again and looks you in the eye. He can lift three stones, very nearly the weight of you.' },
  { st: 2, at: 1, k: 'full2', name: 'ready for a saddle', say: '$N is as tall as you are, and big enough to carry you. He only wants a saddle: look at the nest.' },
  { st: 3, at: .167, k: 'lamp', name: 'riding lantern', say: '$N has grown. He would carry a lantern for you now: you can make one at the workbench, under Griffin.' },
  { st: 3, at: .333, k: 'plume', name: 'long tail plumes', say: '$N has grown again, and two long plumes have come in at his tail. They stream out behind him when he flies.' },
  { st: 3, at: .5, k: 'rear', name: 'rears up for you', say: '$N has grown again, and he is proud of it. Climb down after a ride and see what he does.' },
  { st: 3, at: .667, k: 'crest', name: 'full crest and mane', say: '$N has his full crest and mane now. He shakes his head more than he needs to.' },
  { st: 3, at: 1, k: 'full3', name: 'full strength', say: '$N has stopped growing. He fills the whole yard when he stretches, and he has more wind than he has ever had.' },
];
GRIFFIN.gear = [
  { stage: 0, id: 'c_pouch', name: 'Feed pouch', desc: 'A little bag on his collar that holds six meals. Fill it at the nest and he feeds himself when he gets hungry. Feeding him by hand still makes him gentler.', mats: { copper: 3, stone: 6 }, fx: { gPouch: 6 } },
  { stage: 0, id: 'c_whistle', name: 'Call whistle', desc: 'Blow it with left on the D-pad (or V) while you stand on the ground: he wakes, stops what he is doing and comes straight to you, even from the nest.', mats: { tin: 3, copper: 2 }, fx: { gWhistle: 1 } },
  { stage: 0, id: 'c_scent', name: 'Scent training', desc: 'An ore sample box for his nose. He points out rock from half as far again, and noses out buried things more often.', mats: { bronze: 4, skyglass: 2 }, fx: { gScent: 1 } },
  { stage: 0, id: 'c_larder', name: 'Nest larder', desc: 'A lidded crate of grit beside the nest. The feed pouch is packed tighter and holds twelve meals instead of six.', mats: { bronze: 5, stone: 12 }, needs: 'c_pouch', fx: { gPouch: 12 } },
  { stage: 1, id: 'c_bedding', name: 'Deep bedding', desc: 'Fleece and moulted feathers packed round the nest, and a folded blanket beside it. A griffin that sleeps well is a generous one: he brings you something every eight minutes instead of twelve.', mats: { iron: 4, stone: 10, skyglass: 2 }, fx: { gBedding: 1 } },
  { stage: 1, id: 'c_goggles', name: 'Flight goggles', desc: 'Skyglass lenses on a leather strap. With his eyes out of the wind he keeps track of what he has found: the marker over a rock he pointed out stays up four times as long.', mats: { skyglass: 4, iron: 3 }, fx: { gGoggles: 1 } },
  { stage: 2, id: 'c_bags', name: 'Saddlebags', desc: 'Two small bags on his harness. Your pack holds ten more pieces while he is travelling with you. He still does not fly anything home.', mats: { steel: 5, bronze: 6 }, fx: { gBags: 10 } },
  { stage: 2, id: 'c_straps', name: 'Catch straps', desc: 'Padded straps he can take a proper grip on. After catching you from a fall he is ready again in half the time.', mats: { stormsilver: 4, steel: 3 }, fx: { gStraps: 1 } },
  { stage: 3, id: 'c_tack', name: 'Cloud tack', desc: 'A lighter girth and bit. On the ground with you aboard, he gets his wind back a third sooner.', mats: { cloudsteel: 5, star_iron: 3 }, fx: { gTack: 1 } },
  ...(GRIFFIN.paceOn ? [{ stage: 3, step: 'lamp', id: 'c_lantern', name: 'Riding lantern', desc: 'A brass lantern hung at his chest. It lights itself at dusk and shines on the ground ahead of you both.', mats: { bronze: 6, sunstone: 2 }, fx: { gLamp: 1 } }] : []),
];
const griffin = (() => {
  const G = () => (S.griffin = S.griffin || {}), born = () => !!(S && S.griffin && S.griffin.born), nm = () => (S.griffin && S.griffin.name) || 'The hatchling';
  const hash = (x, y = 0, z = 0) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
  const ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const GM = patch(new T.MeshLambertMaterial({ vertexColors: true }), { rim: .9, glowAttr: 1, day: 1.1, nightGlow: 1.8 });
  const FM = patch(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), { rim: .4, leaf: .3, glowAttr: 1, day: 1.1, nightGlow: 1.8 });
   
  const SKYE = !!(window.HELD && window.HELD.skyelook), tubeZ = pts => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), 10);
  const ball = (d = 2) => new T.IcosahedronGeometry(1, d);
  const blob = (d, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => move(ball(d), x, y, z, rx, ry, rz, sx, sy, sz);
   
  const leaf = (len, w, colAt, bend = .1) => { const g = new T.BufferGeometry(), P = [], Cc = [], rows = [[0, .62], [.3, 1], [.68, 1], [.9, .72]], c = C();
    rows.forEach(([u, k]) => { for (const sx of [-1, 0, 1]) { P.push([sx * w * .5 * k, (sx ? 0 : w * .12) - len * bend * u * u, -len * u]); colAt(u, c); if (sx) c.multiplyScalar(.86); Cc.push(c.toArray()); } });
    P.push([0, -len * bend, -len]); colAt(1, c); Cc.push(c.toArray());
    const idx = []; for (let r = 0; r < 3; r++) { const o = r * 3; idx.push(o, o + 1, o + 4, o, o + 4, o + 3, o + 1, o + 2, o + 5, o + 1, o + 5, o + 4); } idx.push(9, 10, 12, 10, 11, 12);
    g.setAttribute('position', new T.Float32BufferAttribute(idx.flatMap(k => P[k]), 3)); g.setAttribute('color', new T.Float32BufferAttribute(idx.flatMap(k => Cc[k]), 3)); g.setAttribute('glow', new T.Float32BufferAttribute(idx.map(() => 0), 1)); g.computeVertexNormals(); return g; };
   
  const spots = (v, s, cut) => { const a = Math.sin(v.x * s + 1.3) * Math.sin(v.y * s * 1.1 + .4) * Math.sin(v.z * s * .9 + 2.1); return smooth(cut, cut + .05, a) + smooth(cut, cut + .05, -a); };
  const bars = (z, f, ph) => smooth(.1, .32, Math.sin(z * f + ph));
  const marked = (mark, part, v) => mark === 1 ? (part === 'body' ? smooth(.03, .07, v.y) * smooth(-.02, -.06, v.z) * bars(v.z, 58, .6) : part === 'tail' ? bars(v.z, 52, 0) : part === 'head' ? smooth(.12, .15, v.y) * smooth(.07, .02, v.z) * bars(v.z, 70, 2.2) : 0)
    : mark === 2 ? (part === 'tail' ? 0 : smooth(part === 'head' ? .11 : .04, part === 'head' ? .14 : .08, v.y) * (part === 'head' ? smooth(.1, .05, v.z) : 1) * spots(v, part === 'head' ? 38 : 34, .5) * .8)
    : mark === 3 ? (part === 'head' ? smooth(.065, .05, Math.abs(v.y - .078)) * smooth(.0, .04, v.z) * smooth(.02, .045, Math.abs(v.x)) : part === 'tail' ? 1 : part === 'body' ? smooth(-.15, -.19, v.z) * smooth(-.02, .04, v.y) : part === 'feet' ? 1 : 0) : 0;

   
   
  function build(coatI, mark, scarf, st = 0, pl = 0) {
    const P = GRIFFIN.coats[coatI] || GRIFFIN.coats[0], down = C(P.down), belly = C(P.belly), fur = C(P.fur), dk = C(P.dark), beak = C(P.beak), legc = C(P.leg), horn = C('#6b4326');
    const bone = (parent, x, y, z, parts, mat = GM) => { const g = new T.Group(); g.position.set(x, y, z); g.userData.home = [x, y, z]; if (parts && parts.length) { const m = new T.Mesh(merge(parts), mat); m.castShadow = true; g.add(m); g.mesh = m; } parent.add(g); return g; };
    const tint = (part, base, low) => (v, c) => { c.copy(base); if (low) c.lerp(low, smooth(.02, -.09, v.y) * .8); const k = marked(mark, part, v); if (k) c.lerp(dk, k * .9); return c; };
    const r = new T.Group(), g = { root: r, sk: [] }; g.all = bone(r, 0, 0, 0);
     
    const bodyCol = (v, c) => { c.copy(down).lerp(fur, smooth(.1, -.12, v.z)); c.lerp(belly, smooth(.0, -.1, v.y) * .75); const k = marked(mark, 'body', v); if (k) c.lerp(dk, k * .9); return c; };
    const ruff = []; for (let row = 0; row < 2; row++) for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 3.3 + row * .25, len = .075 - row * .015; ruff.push(move(leaf(len, .075, (u, c) => c.copy(belly).lerp(down, u)), Math.sin(a) * (.105 - row * .012), .075 + row * .035 + Math.cos(a) * .012, .215 + Math.cos(a) * .055 - row * .02, -1.15 + Math.cos(a) * .5, -a * .9, 0)); }
    g.body = bone(g.all, 0, .2, 0, [paint(blob(6, 0, .024, .135, .118, .128, .14), bodyCol), paint(blob(5, 0, .016, -.01, .098, .1, .2), bodyCol), paint(blob(6, 0, .01, -.165, .114, .116, .15), bodyCol), paint(blob(2, 0, -.032, -.015, .085, .068, .28), (v, c) => c.copy(belly).lerp(fur, smooth(.0, -.12, v.z) * .5))]);
    g.ruff = bone(g.body, 0, 0, 0, ruff, FM);
     
    g.neck = bone(g.body, 0, .11, .215);
    const headCol = tint('head', down), hookUp = (() => { const q = new T.ConeGeometry(.08, .112, 12, 6); q.rotateX(Math.PI / 2); const p = q.attributes.position; for (let i = 0; i < p.count; i++) { const u = clamp((p.getZ(i) + .056) / .112); p.setY(i, p.getY(i) * (1 - u * .1) - u * u * u * .062 + (p.getY(i) < 0 ? p.getY(i) * -.3 : 0)); } return move(q, 0, .032, .172); })();
    g.head = bone(g.neck, 0, .03, .02, [
      paint(blob(6, 0, .075, .03, .142, .132, .142), headCol),
      ...[-1, 1].map(s => paint(blob(1, s * .07, .134, .1, .05, .012, .04, .35, s * -.5, s * -.22), tint('head', down))),
      ...[-1, 1].map(s => paint(blob(2, s * .092, .03, .05, .06, .055, .07), down)),                                    
      paint(hookUp, (v, c) => c.copy(beak).lerp(horn, smooth(.2, .228, v.z))), paint(blob(1, 0, .06, .132, .058, .038, .044), C(P.beak).lerp(C('#fff2c0'), .35)),  
      ...[-1, 1].map(s => paint(blob(0, s * .024, .07, .168, .007, .005, .012), horn)),
    ]);
    g.crest = bone(g.head, 0, .19, .0, [0, 1, 2].map(i => move(leaf(.11 - i * .015, .055, (u, c) => c.copy(down).lerp(fur, u * .9)), 0, i * -.008, -i * .04, .32 - i * .14, 0, 0)), FM);
    g.jaw = bone(g.head, 0, .03, .125, [paint(move(new T.ConeGeometry(.044, .082, 8), 0, -.008, .036, 1.52, 0, 0, 1, 1, .5), C(P.beak).multiplyScalar(.82))]);
    g.eyes = [-1, 1].map(s => bone(g.head, s * .083, .08, .118, [paint(blob(3, 0, 0, 0, .046, .047, .03), C('#1b1624')), paint(blob(1, s * .034, .014, -.004, .03, .013, .02, 0, 0, s * .5), C('#1b1624')), paint(blob(2, 0, 0, .008, .037, .039, .026), C(P.beak).lerp(C('#ffd76a'), .5)), paint(blob(2, 0, 0, .017, .023, .027, .02), C('#15101c')), paint(blob(1, s * -.012, .015, .032, .011, .011, .006), C('#ffffff'), .8)]));
    g.eyes.forEach((e, i) => e.rotation.y = (i ? 1 : -1) * .5);
    g.ears = [-1, 1].map(s => { const e = bone(g.head, s * .095, .165, -.02, [move(leaf(.12, .075, (u, c) => c.copy(down).lerp(fur, smooth(.3, .8, u)).lerp(dk, smooth(.8, 1, u) * .7)), 0, 0, 0, 0, 0, 0), move(leaf(.07, .06, (u, c) => c.copy(belly).lerp(down, u)), s * .012, -.008, .012, .0, s * .25, 0)], FM); e.rotation.set(.8, s * .5, 0); return e; });
     
    const tipc = (i, n) => (u, c) => { const m = mark === 3 ? smooth(.62, .7, u) : mark === 1 ? smooth(.1, .3, Math.sin(u * 13 - 1)) * smooth(.3, .4, u) : mark === 2 ? smooth(.06, .03, Math.abs(u - .72)) : 0; c.copy(down).lerp(fur, smooth(.25, .9, u) * .85); if (m) c.lerp(dk, m * .7); };
    g.wings = [1, -1].map(s => { const w = bone(g.body, s * .104, .088, .12), parts = [paint(blob(2, s * .004, -.005, -.045, .026, .052, .085), tint('body', down))];
      for (let i = 0; i < 4; i++) { const u = i / 3; parts.push(move(leaf(lerp(.095, .12, u), .1, tipc(i, 4)), s * .016, .03 - u * .06, -.035, lerp(.3, -.3, u), s * .1, s * 1.57)); }
      for (let i = 0; i < 3; i++) { const u = i / 2; parts.push(move(leaf(.075, .075, (uu, c) => c.copy(belly).lerp(down, uu)), s * .028, .028 - u * .05, -.01, lerp(.25, -.25, u), s * .16, s * 1.57)); }
      w.add(new T.Mesh(merge(parts), FM)); w.children[0].castShadow = true;
      const hp = []; for (let i = 0; i < 4; i++) { const u = i / 3; hp.push(move(leaf(lerp(.095, .125, Math.sin(u * 2.4)), .085, tipc(i + 4, 5)), 0, .02 - u * .045, 0, lerp(.28, -.45, u), s * .08, s * 1.57)); }
      w.hand = bone(w, s * .016, -.004, -.1, hp, FM); return w; });
     
    if (st) g.fly = [1, -1].map(s => { const w = bone(g.body, s * .085, .1, .1), fan = (n, x0, x1, l0, l1, a0, a1, off, wd) => { const out = []; for (let i = 0; i < n; i++) { const u = i / (n - 1); out.push(move(leaf(lerp(l0, l1, Math.sin(u * 2.2 + .5)), wd, tipc(i + off, n)), s * lerp(x0, x1, u), -.004 * i, .01, 0, -s * lerp(a0, a1, u), s * .12)); } return out; };
      const cov = (n, x0, x1, l) => [...Array(n)].map((_, i) => move(leaf(l, .085, (u, c) => c.copy(belly).lerp(down, u)), s * lerp(x0, x1, i / (n - 1)), .012, .02, 0, -s * lerp(.05, .5, i / (n - 1)), s * .12));
      w.add(new T.Mesh(merge([paint(blob(2, s * .13, 0, .02, .15, .03, .045), tint('body', down)), ...fan(6, .03, .27, .17, .24, .0, .25, 0, .085), ...cov(6, .03, .27, .1)]), FM)); w.children[0].castShadow = true;
      w.hand = bone(w, s * .28, 0, .02, [paint(blob(1, s * .08, 0, 0, .1, .022, .035), tint('body', down)), ...fan(7, .0, .19, .25, .3, .3, 1.3, 6, .075), ...cov(5, .0, .17, .1)], FM); w.visible = false; return w; });
     
    const toe = (a, len) => [paint(move(new T.CapsuleGeometry(.0125, len, 3, 6), Math.sin(a) * len * .6, .012, Math.cos(a) * len * .6, Math.PI / 2 - .12, a, 0), legc), paint(move(new T.ConeGeometry(.0085, .02, 6), Math.sin(a) * (len * 1.2 + .016), .008, Math.cos(a) * (len * 1.2 + .016), Math.PI / 2 + .35, a, 0), C(P.beak).lerp(horn, .35))];
    g.front = [1, -1].map(s => { const l = bone(g.body, s * .064, -.045, .175, [paint(blob(1, 0, -.012, 0, .05, .062, .052), tint('body', down, belly)), paint(move(CYL(.017, .02, .06, 8), 0, -.08, .004), legc)]); l.foot = bone(l, 0, -.115, .004, [...toe(0, .034), ...toe(.62, .03), ...toe(-.62, .03), ...toe(Math.PI, .018), paint(blob(0, 0, .012, 0, .018, .014, .02), legc)]); return l; });
     
    const paw = marked(mark, 'feet', V3()) ? dk.clone().lerp(fur, .25) : belly;
    g.back = [1, -1].map(s => { const l = bone(g.body, s * .078, -.025, -.2, [paint(blob(2, 0, -.02, .005, .062, .085, .08), tint('body', fur))]); l.low = bone(l, 0, -.085, -.005, SKYE ? null : [paint(move(CYL(.027, .03, .07, 8), 0, -.03, 0), fur)]);
      l.foot = bone(l.low, 0, -.068, .0, [paint(blob(1, 0, .004, .02, .037, .024, .054), paw), ...[-1, 0, 1].map(k => paint(blob(0, k * .022, .002, .066, .013, .013, .015), paw))]); if (SKYE) g.sk.push({ at: l.low, g: paint(tubeZ([[.0318, -.072], [.0302, -.06], [.0285, -.04], [.028, -.02], [.029, 0], [.031, .015], [.033, .03], [.03, .045]]), fur), w: v => v.y > -.03 ? [l.low, l, smooth(-.012, .022, v.y)] : [l.low, l.foot, smooth(-.05, -.075, v.y) * .5] }); return l; });
     
    g.tail = []; let at = bone(g.body, 0, .04, -.3);
    for (let i = 0; i < 4; i++) { const j = bone(at, 0, 0, i ? -.06 : 0, SKYE ? null : [paint(move(CYL(.026 - i * .004, .022 - i * .004, .07, 8), 0, 0, -.03, Math.PI / 2), (v, c) => c.copy(fur).lerp(dk, marked(mark, 'tail', V3(0, 0, v.z - .06 * i)) * (mark === 1 ? .82 : 0))), paint(blob(0, 0, 0, -.062, .022 - i * .004, .022 - i * .004, .022 - i * .004), fur)]); g.tail.push(j); at = j; }
    if (SKYE) { const pts = []; for (let k = 0; k <= 17; k++) { const z = -.245 + k * .015; pts.push([k === 17 ? .012 : lerp(.0268, .0125, clamp(-z / .24)), z]); } const q = tubeZ(pts); q.rotateX(Math.PI / 2); g.sk.push({ at: g.tail[0], g: paint(q, (v, c) => c.copy(fur).lerp(dk, marked(mark, 'tail', V3(0, 0, v.z)) * (mark === 1 ? .82 : 0))), w: v => { const u = -v.z / .06, k = Math.round(u); return [g.tail[clamp(k - 1, 0, 3)], g.tail[clamp(k, 0, 3)], smooth(-.3, .3, u - k)]; } }); }
    g.tuft = bone(at, 0, 0, -.06, [paint(blob(1, 0, 0, -.035, .036, .036, .055), dk), ...[0, 1, 2].map(i => move(leaf(.07, .05, (u, c) => c.copy(dk).lerp(fur, u * .25)), 0, 0, -.05, Math.sin(i * 2.1) * .35, Math.cos(i * 2.1) * .35, i))], FM);
    if (pl) plumage(g, pl, { bone, down, belly, fur, dk, tipc });
    if (st > 1) g.harness = bone(g.body, 0, .024, .12, [paint(TOR(.13, .014, 5, 18), C('#7a4a2e')), paint(move(TOR(.022, .008, 5, 10), 0, .14, 0, Math.PI / 2), C('#e6a94c')), paint(move(new T.BoxGeometry(.035, .03, .012), 0, -.128, 0), C('#e6a94c'))]);
    if (st > 2) g.saddle = bone(g.body, 0, .024, -.035, [paint(move(TOR(.124, .012, 5, 18), 0, 0, .0), C('#5e3824')), paint(blob(1, 0, .118, 0, .082, .026, .105), C('#7a4a2e')), paint(blob(1, 0, .13, -.004, .06, .016, .08), C('#96603c')), paint(blob(0, 0, .15, .088, .022, .03, .02), C('#e6a94c')), paint(blob(0, 0, .143, -.092, .056, .03, .02), C('#5e3824')), ...[1, -1].map(s => paint(move(new T.BoxGeometry(.012, .1, .03), s * .112, .04, .0), C('#5e3824'))), ...[1, -1].map(s => paint(move(TOR(.02, .006, 4, 8), s * .12, -.02, 0, 0, Math.PI / 2), C('#e6a94c')))]);
     
     
     
    { const sb = C('#f2c14e'), sbD = C('#b9812c'), sbL = C('#ffe9a6');
      g.regal = bone(g.neck, 0, -.052, .0, [paint(move(TOR(.104, .017, 6, 20), 0, 0, .012, Math.PI / 2 + .25), sb), paint(move(TOR(.114, .006, 4, 20), 0, -.012, .014, Math.PI / 2 + .25), sbD),
        ...[-2, -1, 0, 1, 2].map(i => paint(move(new T.ConeGeometry(.03, i ? .075 - Math.abs(i) * .012 : .05, 4), Math.sin(i * .5) * .108, -.042 - (i ? 0 : -.006) + Math.abs(i) * .012, Math.cos(i * .5) * .108, Math.PI - .18, i * .5 + .785, 0, 1, 1, .32), i % 2 ? sbL : sb)),
        ...[-1, 1].map(s_ => paint(blob(0, s_ * .104, .006, .03, .015, .015, .015), sbL))]); g.regal.visible = false;
      g.sun = bone(g.regal, 0, -.058, .118, [paint(move(CYL(.034, .034, .012, 12), 0, 0, 0, Math.PI / 2), sbL, .5), paint(move(TOR(.036, .007, 5, 14), 0, 0, 0), sbD), ...[...Array(8)].map((_, i) => paint(move(new T.ConeGeometry(.011, i % 2 ? .03 : .046, 4), Math.sin(i * .785) * (i % 2 ? .053 : .06), Math.cos(i * .785) * (i % 2 ? .053 : .06), 0, 0, 0, -i * .785, 1, 1, .45), sb, .25)), paint(blob(0, 0, 0, .009, .013, .013, .006), sbD)]); g.sun.rotation.x = -.3;
      g.mantle = bone(g.body, 0, .118, .1, [...[0, 1, 2].flatMap(r => [...Array(5 - r)].map((_, i) => { const x = (i - (4 - r) / 2) * .046; return paint(move(new T.ConeGeometry(.03, .06, 4), x, .012 - Math.abs(x) * .32 - r * .004, -r * .05 - .01, Math.PI / 2 + .12, 0, 0, 1, .3, 1), (r + i) % 2 ? sbL : sb); })), paint(move(TOR(.012, .005, 4, 8), 0, .02, .03, Math.PI / 2), sbD)]); g.mantle.visible = false; }
     
    g.goggles = bone(g.head, 0, 0, 0, [paint(move(TOR(.139, .011, 5, 20), 0, .128, .022, Math.PI / 2 - .42), C('#5e3824')), ...[-1, 1].flatMap(s => [paint(move(TOR(.03, .009, 5, 12), s * .05, .186, .104, -.62, s * .3, 0), C('#e6a94c')), paint(move(new T.CylinderGeometry(.027, .027, .008, 10), s * .05, .186, .104, Math.PI / 2 - .62, 0, -s * .3), C('#9fe0ee'), .35)]), paint(blob(0, 0, .192, .108, .022, .008, .008), C('#5e3824'))]); g.goggles.visible = false;
    g.pouch = bone(g.neck, 0, -.03, .0, [paint(blob(1, .082, -.052, .05, .034, .04, .03), C('#96603c')), paint(blob(1, .086, -.03, .052, .036, .014, .032), C('#7a4a2e')), paint(blob(0, .112, -.034, .058, .008, .008, .008), C('#e6a94c')), paint(move(TOR(.012, .004, 4, 8), .08, -.012, .05, 0, Math.PI / 2), C('#e6a94c'))]); g.pouch.visible = false;
    g.bags = bone(g.body, 0, .024, -.15, [paint(move(TOR(.118, .011, 5, 18), 0, 0, 0), C('#5e3824')), ...[-1, 1].flatMap(s => [paint(blob(1, s * .128, .0, 0, .034, .058, .07), C('#96603c')), paint(blob(1, s * .136, .034, 0, .03, .022, .074), C('#7a4a2e')), paint(blob(0, s * .166, .012, 0, .008, .012, .012), C('#e6a94c'))])]); g.bags.visible = false;
    if (PACE && st > 2) { const br = C('#e6a94c'), bd = C('#8a5a1e'); g.lantern = bone(g.body, 0, -.012, .292, [paint(move(TOR(.014, .004, 5, 10), 0, .006, 0), br), paint(move(CYL(.004, .004, .03, 5), 0, -.018, 0), bd), paint(move(CYL(.012, .034, .018, 8), 0, -.038, 0), br), paint(move(CYL(.026, .026, .046, 8), 0, -.07, 0), C('#ffd98a'), 2.2), ...[0, 1, 2, 3].map(i => paint(move(CYL(.0032, .0032, .05, 5), Math.cos(i * 1.571 + .785) * .028, -.07, Math.sin(i * 1.571 + .785) * .028), bd)), paint(move(CYL(.032, .026, .014, 8), 0, -.1, 0), br), paint(blob(0, 0, -.112, 0, .008, .008, .008), br)]); g.lantern.visible = false; }
    g.scarf = bone(g.neck, 0, -.005, .0, [paint(move(TOR(.088, .03, 6, 16), 0, 0, .012, Math.PI / 2 + .25), grad('#e0453f', '#ff7a66', -.03, .04)), paint(move(new T.ConeGeometry(.04, .09, 4), .05, -.06, .09, Math.PI, .6, -.3, 1, 1, .35), C('#ff5f57'))]); g.scarf.visible = !!scarf;
     
    g.collar = bone(g.neck, 0, -.028, .004, [paint(move(TOR(.083, .011, 5, 16), 0, 0, .01, Math.PI / 2 + .25), C('#4a2f22')), paint(blob(1, 0, -.045, .088, .024, .026, .024), C('#e8b24a')), paint(blob(0, 0, -.072, .088, .008, .008, .008), C('#8a5a1e')), paint(move(TOR(.012, .004, 4, 8), 0, -.02, .088), C('#e8b24a'))]); g.collar.visible = false;
    r.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return g;
  }
   
  function plumage(g, pl, { bone, down, belly, fur, dk, tipc }) { const tipE = (u, c) => c.copy(fur).lerp(down, smooth(.1, .6, u)).lerp(dk, smooth(.8, .86, u) * .8);
    g.fan = bone(g.tail[3], 0, .004, -.04, [...[-2, -1, 0, 1, 2].map(i => move(leaf(.21 - Math.abs(i) * .022, .082, tipE, .06), i * .008, -Math.abs(i) * .005, -.01, 0, -i * .34, i * -.1)), ...[-1, 0, 1].map(i => move(leaf(.115, .06, (u, c) => c.copy(dk).lerp(fur, u * .5), .04), i * .006, .012, -.005, .06, -i * .3, 0))], FM);
    g.wings.forEach((w, i) => { const s = i ? -1 : 1; w.fl = bone(w.hand, 0, 0, 0, [0, 1, 2].map(k => move(leaf(.185 - k * .018, .07, tipc(k + 5, 5)), s * (.004 + k * .004), .012 - k * .024, -.01, lerp(.12, -.3, k / 2), s * .05, s * 1.57)), FM); });
    if (g.fly) g.fly.forEach((w, i) => { const s = i ? -1 : 1; w.fl = bone(w.hand, 0, 0, 0, [...Array(5)].map((_, k) => { const u = k / 4; return move(leaf(lerp(.36, .41, Math.sin(u * 2.4)), .07, tipc(k + 7, 7)), s * lerp(.06, .2, u), -.012 - .003 * k, .008, 0, -s * lerp(.45, 1.42, u), s * .1); }), FM); });
    if (pl === 2 || pl > 3) g.plumes = bone(g.tail[2], 0, .012, -.05, [-1, 1].flatMap(s => [move(leaf(.46, .042, (u, c) => c.copy(fur).lerp(down, u * .8), .16), s * .012, 0, 0, .1, -s * .16, s * .3), move(leaf(.13, .085, (u, c) => c.copy(down).lerp(dk, smooth(.3, .36, u) * smooth(.72, .66, u) * .85), .1), s * .078, -.018, -.4, .16 - .3, -s * .16, s * .3)]), FM);
    if (pl > 2) { g.crown = bone(g.crest, 0, -.01, -.015, [0, 1, 2, 3, 4].map(i => move(leaf(.2 - Math.abs(i - 1) * .018, .052, (u, c) => c.copy(down).lerp(fur, smooth(.2, .7, u)).lerp(dk, smooth(.82, .9, u) * .8)), (i % 2 ? 1 : -1) * (i ? .016 : 0), -i * .012, -i * .022, .5 - i * .22, (i % 2 ? -1 : 1) * (i ? .16 : 0), 0)), FM);
      const m = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8 - .5) * 3.5 + r * .12, len = .12 - r * .012; m.push(move(leaf(len, .066, (u, c) => c.copy(r % 2 ? fur : down).lerp(r % 2 ? down : belly, u * .7)), Math.sin(a) * (.098 - r * .004), .085 + r * .032, .2 + Math.cos(a) * .062 + r * .012, .55 + Math.cos(a) * .25, a + Math.PI, 0)); }
      g.mane = bone(g.body, 0, 0, 0, m, FM); } }
   
  function fuse(b) { b.root.updateMatrixWorld(true); const skip = new Set([b.scarf, b.regal, b.sun, b.mantle, b.goggles, b.pouch, b.bags, b.collar, b.lantern].filter(Boolean)), wr = [...b.wings, ...(b.fly || [])], groups = new Map(), v = V3();
    const put = (host, mat, geo, w) => { const key = wr.indexOf(host) + (mat === FM ? 'F' : 'G'); let G_ = groups.get(key); if (!G_) groups.set(key, G_ = { host, mat, list: [] }); G_.list.push([geo, w]); };
    const visit = (o, wing) => { if (skip.has(o)) return; if (wr.includes(o)) wing = o; for (const c of [...o.children]) { if (c.isMesh) { const g = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry; g.applyMatrix4(c.matrix); put(wing || b.all, wing ? FM : c.material, g, o); o.remove(c); if (o.mesh === c) o.mesh = null; } else visit(c, wing); } };
    visit(b.all, null); for (const q of b.sk) put(b.all, GM, q.g, q);
    for (const G_ of groups.values()) { const bones = [], bi = o => { let i = bones.indexOf(o); if (i < 0) { i = bones.length; bones.push(o); } return i; };
      const geos = G_.list.map(([g, w]) => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'glow'].includes(k)) g.deleteAttribute(k); const p = g.attributes.position, n = p.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); if (!g.attributes.glow) g.setAttribute('glow', new T.BufferAttribute(new Float32Array(n), 1)); if (!g.attributes.normal) g.computeVertexNormals();
        for (let i = 0; i < n; i++) { if (w.isObject3D) { si[i * 4] = si[i * 4 + 1] = bi(w); sw[i * 4] = 1; } else { const [A, B, k] = w.w(v.fromBufferAttribute(p, i)), kk = clamp(k); si[i * 4] = bi(A); si[i * 4 + 1] = bi(B); sw[i * 4] = 1 - kk; sw[i * 4 + 1] = kk; } }
        g.applyMatrix4((w.isObject3D ? w : w.at).matrixWorld); g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); return g; });
      const geo = T.mergeGeometries(geos); geo.userData.noWeld = 1; const m = new T.SkinnedMesh(geo, G_.mat), sk = new T.Skeleton(bones); m.castShadow = true; m.frustumCulled = false; G_.host.add(m); m.bind(sk, new T.Matrix4()); geo.addEventListener('dispose', () => sk.dispose()); (b.skins = b.skins || []).push(m); }
    return b; }

   
  const EGG = (() => { const shape = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 - .14 * y; p.setXYZ(i, p.getX(i) * .165 * k, y * .225, p.getZ(i) * .165 * k); } return g; };
    const col = (v, c) => { c.set('#c9b59a').lerp(C('#e6d8c0'), smooth(-.15, .2, v.y) * .7); const band = smooth(.04, .018, Math.abs(v.y + .05 + Math.sin(Math.atan2(v.z, v.x) * 5) * .014)); c.lerp(C('#fff6e2'), band * .9); c.lerp(C('#5a3826'), spots(v, 30, .2) * .85 * (1 - band)); const rim = smooth(.022, .006, Math.abs(v.y - .086)); c.lerp(C('#3a2418'), rim * .8); return c; };
    const top = paint(shape(new T.SphereGeometry(1, 28, 14, 0, 6.2832, 0, 1.18)), col), bot = paint(shape(new T.SphereGeometry(1, 28, 18, 0, 6.2832, 1.18, 1.97)), col);
     
    const crack = seed => { const parts = []; let a = seed * 2.1, y = .02 + hash(seed) * .06; for (let i = 0; i < 9; i++) { const a2 = a + .16 + hash(seed, i) * .12, y2 = clamp(y + (hash(i, seed) - .5) * .11, -.09, .15), at = (aa, yy) => { const k = 1 - .14 * (yy / .225), rr = .168 * k * Math.sqrt(Math.max(.05, 1 - (yy / .225) ** 2)); return V3(Math.cos(aa) * rr, yy, Math.sin(aa) * rr); }, A = at(a, y), B = at(a2, y2), mid = A.clone().add(B).multiplyScalar(.5), len = A.distanceTo(B);
        const q = new T.BoxGeometry(.008, len + .006, .004); q.applyQuaternion(new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), B.clone().sub(A).normalize())); q.translate(mid.x, mid.y, mid.z); parts.push(paint(q, C('#2e1e1a'))); a = a2; y = y2; } return merge(parts); };
    return { top, bot, cracks: [crack(1), crack(2.7), crack(4.4)] }; })();
  const mkEgg = () => { const g = new T.Group(), top = new T.Mesh(EGG.top, GM), bot = new T.Mesh(EGG.bot, GM), cr = EGG.cracks.map(q => { const m = new T.Mesh(q, GM); m.visible = false; g.add(m); return m; }); top.castShadow = bot.castShadow = true; g.add(top, bot); Object.assign(g, { top, bot, cr }); return g; };

   
  const tw = C('#8d583f'), tw2 = C('#b98a5e'), stc = C('#8f8797'), P_ = (m, x, y, z) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  const twigs = (r, n, y) => [...Array(n)].map((_, i) => paint(move(CYL(.03, .03, r * 1.5, 4), Math.cos(i * 2.4) * r * .85, y + (i % 3) * .04, Math.sin(i * 2.4) * r * .85, 1.45, i * 1.9, .25), i % 2 ? tw : tw2));
   
  const wx = spire.x + GRIFFIN.wildAt[0], wz = spire.z + GRIFFIN.wildAt[1], wy = spire.at(wx, wz);  
  P_(new T.Mesh(merge([paint(move(TOR(.7, .24, 6, 14), 0, .2, 0, Math.PI / 2), tw), paint(move(CYL(.68, .55, .14, 10), 0, .08, 0), C('#6d4440')), ...twigs(.72, 13, .28), ...[[.5, -.3, .3, -.5], [-.45, .35, -.4, .6], [.1, .6, .5, .2]].map(([x, z, rx, rz]) => move(leaf(.5, .12, (u, c) => c.set('#f6ecd9').lerp(C('#c9a878'), u * .6)), x, .5, z, rx - 1.2, 0, rz))]), MAT.prop), wx, wy, wz);
  const wildEgg = mkEgg(); wildEgg.position.set(wx, wy + .5, wz); wildEgg.rotation.z = .25; wildEgg.scale.setScalar(1.25); scene.add(wildEgg); colliders.push({ x: wx, z: wz, r: .75, y0: wy - 1, y1: wy + .5 });
   
  let hx = main.x + GRIFFIN.homeAt[0], hz = main.z + GRIFFIN.homeAt[1], hy = main.at(hx, hz);
  const home = P_(new T.Mesh(merge([...[...Array(9)].map((_, i) => paint(move(ICO(.17, 1), Math.cos(i * .698) * .8, .08, Math.sin(i * .698) * .8, i, i * 2, 0, 1, .7, 1.1), stc)), paint(move(TOR(.52, .2, 6, 14), 0, .3, 0, Math.PI / 2), tw), paint(move(CYL(.5, .42, .2, 10), 0, .18, 0), C('#6d4440')), ...twigs(.52, 10, .36), paint(blob(1, 0, .34, 0, .4, .07, .4), C('#f6ecd9')), paint(blob(1, .12, .37, -.1, .26, .05, .2, 0, .5, 0), C('#e0453f'))]), MAT.prop), hx, hy, hz); home.visible = false;
  const plate = P_(new T.Mesh(merge([paint(move(CYL(.66, .7, .07, 16), 0, .12, 0), C('#f09a55'), .25), paint(move(TOR(.67, .03, 5, 20), 0, .16, 0, Math.PI / 2), C('#b9632f'))]), MAT.prop), hx, hy, hz); plate.visible = false;
  const lamp = P_(new T.Mesh(merge([paint(move(CYL(.035, .045, 1.5, 6), -.82, .75, -.2), tw), paint(move(TOR(.2, .03, 6, 10, Math.PI), -.62, 1.5, -.2), tw), paint(move(CYL(.012, .012, .16, 4), -.42, 1.42, -.2), C('#5c3a34')), paint(move(CYL(.075, .05, .05, 8), -.42, 1.33, -.2), C('#e6a94c')), paint(move(new T.OctahedronGeometry(.1), -.42, 1.2, -.2, 0, 0, 0, .8, 1.25, .8), C('#5df2ff'), 1.6), paint(move(CYL(.05, .075, .04, 8), -.42, 1.08, -.2), C('#e6a94c'))]), MAT.prop), hx, hy, hz); lamp.visible = false;
  const egg = mkEgg(); egg.position.set(hx, hy + .58, hz); egg.scale.setScalar(1.2); egg.visible = false; scene.add(egg);
  const carried = mkEgg(); carried.scale.setScalar(.8); carried.position.set(0, .4, -.27); carried.rotation.z = .2; carried.visible = false; hero.pack.add(carried);
  const sling = new T.Mesh(merge([paint(move(TOR(.115, .03, 5, 14), 0, .34, -.27, Math.PI / 2), C('#ff5f57')), paint(move(TOR(.14, .022, 5, 14, Math.PI), 0, .38, -.27, 0, Math.PI / 2, 0, 1, 1.5, 1), C('#e0453f'))]), MAT.prop); sling.visible = false; hero.pack.add(sling);
  const hcol = { x: hx, z: hz, r: .8, y0: hy - 1, y1: hy - 5 }; colliders.push(hcol);
   
  const dart = new T.Mesh(merge([paint(move(new T.ConeGeometry(.16, .34, 4), 0, .17, 0, Math.PI), C('#fff4d6'), 1.4), move(leaf(.36, .16, (u, c) => c.set('#ffffff').lerp(C('#ffcf5a'), u)), 0, .3, 0, -Math.PI / 2, 0, 0), move(leaf(.36, .16, (u, c) => c.set('#ffffff').lerp(C('#ffcf5a'), u)), 0, .3, 0, -Math.PI / 2, Math.PI / 2, 0)]), FM); dart.visible = false; scene.add(dart);
  const mound = P_(new T.Mesh(merge([paint(blob(1, 0, .02, 0, .42, .16, .38), grad('#6b4a3a', '#a07a5a', 0, .16)), ...[0, 1, 2, 3, 4].map(i => paint(blob(0, Math.cos(i * 1.3) * .45, .03, Math.sin(i * 1.3) * .45, .07, .05, .07), C('#7a5a48'))), paint(blob(0, .08, .17, .02, .06, .05, .06), C('#ffcf5a'), 1.2)]), MAT.prop), 0, -999, 0); mound.visible = false;
   
  const sparks = [...Array(6)].map(() => { const m = new T.Mesh(merge([paint(move(new T.OctahedronGeometry(.03), 0, 0, 0, 0, 0, 0, .35, 1.6, .35), C('#fff4d6'), 2), paint(move(new T.OctahedronGeometry(.03), 0, 0, 0, 0, 0, 0, 1.6, .35, .35), C('#fff4d6'), 2)]), GM); m.visible = false; scene.add(m); return { m, t: 9, v: V3() }; });
  const sparkle = (p, n = 3) => { let k = 0; for (const s of sparks) if (s.t > 1 && k < n) { k++; s.t = -k * .12; s.m.position.set(p.x + (Math.random() - .5) * .25, p.y + .35, p.z + (Math.random() - .5) * .25); s.v.set((Math.random() - .5) * .3, .55 + Math.random() * .3, (Math.random() - .5) * .3); } };

   
  const carry = new T.Mesh(new T.BufferGeometry(), MAT.prop); carry.visible = false; carry.position.set(0, .02, .27); carry.scale.setScalar(.5);
  const carryShow = item => { carry.geometry = chunkGeo[item] || chunkGeo.stone; carry.visible = true; };
  const larder = P_(new T.Mesh(merge([paint(move(new T.BoxGeometry(.5, .32, .36), .78, .16, .8, 0, .5, 0), C('#8a5a3a')), paint(move(new T.BoxGeometry(.54, .05, .4), .78, .34, .8, .0, .5, -.0), C('#6d4440')), ...[-1, 1].map(k => paint(move(new T.BoxGeometry(.035, .34, .38), .78 + k * .2 * Math.cos(.5), .17, .8 - k * .2 * Math.sin(.5), 0, .5, 0), C('#e6a94c'))), paint(move(ICO(.07, 0), 1.12, .07, .62, 1, 2, 0), C('#f09a55')), paint(move(ICO(.055, 0), 1.2, .055, .78, 2, 1, 0), C('#cfd6e6')), paint(move(ICO(.05, 0), 1.06, .05, .5, 0, 1, 2), C('#f09a55'))]), MAT.prop), hx, hy, hz); larder.visible = false;
  const bedding = P_(new T.Mesh(merge([...[...Array(11)].map((_, i) => paint(move(ICO(.15, 1), Math.cos(i * .571) * .56, .47 + (i % 3) * .015, Math.sin(i * .571) * .56, i, i * 2, 0, 1.15, .62, 1), C(i % 2 ? '#fbf3e2' : '#efe2c8'))), ...[...Array(6)].map((_, i) => paint(move(new T.ConeGeometry(.045, .26, 4), Math.cos(i * 1.047 + .3) * .7, .5, Math.sin(i * 1.047 + .3) * .7, 1.2 * Math.sin(i * 1.047 + .3), 0, -1.2 * Math.cos(i * 1.047 + .3), 1, 1, .3), C(i % 2 ? '#e2a050' : '#fff5df'))), paint(move(new T.BoxGeometry(.5, .09, .34), -.78, .06, .82, 0, -.4, 0), C('#e0453f')), paint(move(new T.BoxGeometry(.5, .05, .1), -.78, .13, .82, 0, -.4, 0), C('#fbf3e2'))]), MAT.prop), hx, hy, hz); bedding.visible = false;
  let px = hx + .95, pz = hz - .5, perchTop = hy + 1.5;
  const perchPost = P_(new T.Mesh(merge([paint(move(CYL(.05, .07, 1.5, 8), 0, .75, 0), tw), paint(move(CYL(.035, .035, .7, 6), 0, 1.47, 0, 0, 0, Math.PI / 2), tw2), paint(move(CYL(.09, .11, .1, 8), 0, .05, 0), stc), ...[-1, 1].map(k => paint(move(TOR(.05, .014, 5, 10), k * .3, 1.47, 0, 0, Math.PI / 2, 0), C('#e6a94c'))), paint(move(new T.ConeGeometry(.05, .16, 4), .12, 1.2, 0, Math.PI, 0, -.4, 1, 1, .3), C('#ff5f57'))]), MAT.prop), px, hy, pz); perchPost.visible = false;

   
   
  let quietTill = 0;
  const voice = (kind, pitch = 1) => { const calls = { peep: 22, chirp: 22, trill: 9, ask: 12, yawn: 9 }, now = performance.now() / 1000; if (calls[kind]) { if (now < quietTill) return; quietTill = now + calls[kind]; } if (calls[kind] || kind === 'squawk') pitch *= .6; if (S && S.griffin && S.griffin.stage) pitch *= S.griffin.stage > 2 ? .56 : .74; if (!S?.settings.sound || typeof actx === 'undefined' || !actx || actx.state !== 'running') return; try { const t = actx.currentTime, out = actx.createGain(); out.gain.value = .27; out.connect(actx.destination);
    const tone = (f0, f1, d, at = 0, v = .1, type = 'sine') => { const o = actx.createOscillator(), g = actx.createGain(); o.type = type; o.frequency.setValueAtTime(f0 * pitch, t + at); o.frequency.exponentialRampToValueAtTime(f1 * pitch, t + at + d); g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(v, t + at + d * .25); g.gain.exponentialRampToValueAtTime(.0001, t + at + d); o.connect(g); g.connect(out); o.start(t + at); o.stop(t + at + d + .03); };
    if (kind === 'peep') tone(2300, 3100, .09);
    else if (kind === 'chirp') { tone(2100, 3300, .08); tone(2500, 3700, .09, .11); }
    else if (kind === 'trill') for (let i = 0; i < 6; i++) tone(i % 2 ? 2900 : 2400, i % 2 ? 3300 : 2700, .05, i * .055, .08);
    else if (kind === 'ask') { tone(2000, 2600, .1); tone(2600, 3500, .16, .12); }
    else if (kind === 'purr') for (let i = 0; i < 14; i++) tone(170, 150, .05, i * .06, .07, 'triangle');
    else if (kind === 'squawk') { tone(1900, 900, .22, 0, .09, 'sawtooth'); tone(2600, 1500, .12, .02, .06); }
    else if (kind === 'yawn') tone(1500, 700, .5, 0, .06);
    else if (kind === 'tap') { tone(900, 500, .03, 0, .12, 'square'); tone(900, 500, .03, .16, .1, 'square'); }
    else if (kind === 'crack') { tone(1400, 300, .06, 0, .16, 'square'); tone(700, 200, .09, .05, .12, 'sawtooth'); }
    else if (kind === 'gulp') { tone(500, 900, .07, 0, .1, 'triangle'); tone(700, 300, .1, .1, .1, 'triangle'); }
  } catch { } };
  const say = (text, ms = 5200) => toast(text.replace(/\$N/g, nm()), ms);
  const once = (k, text, ms) => { const g = G(); g.told = g.told || {}; if (g.told[k]) return false; g.told[k] = 1; Save.dirty = true; if (text) say(text, ms); return true; };

   
  const tally = (set, k, n = 1) => { const g = G(); g[set] = g[set] || {}; g[set][k] = (g[set][k] || 0) + n; };
  const top = (set, names) => { const g = (S.griffin || {})[set] || {}, t = names.reduce((a, b) => (g[b] || 0) > (g[a] || 0) ? b : a, names[0]); return (g[t] || 0) > 0 ? t : ''; };
  const stage = () => (S && S.griffin && S.griffin.stage) | 0, GK = ['grow', 'grow2', 'grow3', 'grow4'], GC = () => PACE ? GRIFFIN.paceCaps : [GRIFFIN.fledge, GRIFFIN.young, GRIFFIN.soonOn ? GRIFFIN.grownSoon : GRIFFIN.grown, GRIFFIN.elder], growth = () => clamp((G()[GK[stage()]] || 0) / GC()[stage()]), size0 = () => [lerp(1.05, 1.35, growth()), lerp(1.5, 1.85, growth()), lerp(2.0, 2.4, growth()), lerp(3.9, 4.5, growth())][stage()];
   
  const PACE = GRIFFIN.paceOn, had = k => !!((S.griffin || {}).told || {})['p_' + k], stepsOf = st => GRIFFIN.steps.filter(q => q.st === st);
  const sizeTo = () => { if (!S) return 1.05; const st = stage(); if (!PACE || !st) return size0(); const Q = stepsOf(st), [lo, hi] = GRIFFIN.paceSize[st]; return lerp(lo, hi, .3 * growth() + .7 * Q.filter(q => had(q.k)).length / Q.length); };
  const size = () => PACE && o.sz ? o.sz : sizeTo(), tall = () => size() * .56;  
  const plumeN = () => { const st = stage(); return !PACE || !st ? 0 : st === 1 ? (had('feather') ? 1 : 0) : st === 2 ? 1 : 1 + (had('plume') ? 1 : 0) + (had('crest') ? 2 : 0); };
  const grow = n => { const g = G(); if (!g.born) return; const was = growth(); const k = GK[g.stage | 0]; g[k] = Math.max(g[k] || 0, Math.min(GC()[g.stage | 0], (g[k] || 0) + n)); Save.dirty = true; if (was < 1 && growth() >= 1 && !(PACE && g.stage)) { sfx('fanfare'); say(g.stage > 2 ? '$N has stopped growing. He fills the whole yard when he stretches, and he has more wind than he has ever had.' : g.stage > 1 ? '$N stands as high as your chest and looks at your pack the way you look at a mountain. He is very nearly big enough to carry you.' + (GRIFFIN.rideOn ? ' He only wants a saddle: look at the nest.' : '') : g.stage ? '$N is nearly as tall as your belt now, and his wings no longer look borrowed. He has started tugging at your pack straps as if he could lift you: look at the nest.' : '$N has outgrown the hatching nest. He keeps climbing onto high things, stretching his wings and looking at the edge. He wants a perch to leap from: look at the nest.', 9000); } };
  const temper = () => top('temper', ['bold', 'curious', 'gentle']), liftH = () => lerp(GRIFFIN.lift.low, GRIFFIN.lift.high, growth());
  const hungry = () => (G().fedAt || 0) <= S.playtime;
   
  const pouchEat = () => { const g = G(); if (!ST.gPouch || !g.pouchN || !GRIFFIN.foods[g.pouchI] || S.playtime < (g.fedAt || 0) + 25 || o.act) return; g.pouchN--; g.fedAt = S.playtime + GRIFFIN.hungry; tally('build', GRIFFIN.foods[g.pouchI]); g.meals = (g.meals | 0) + 1; grow(4); o.act = 'eat'; o.actT = 2.2; Save.dirty = true; UI.bump();
    if (!g.pouchN) say('$N has eaten the last meal in his feed pouch. Fill it again at the nest.', 5000); };
  const feed = (item, byHand) => { const g = G(), tr = GRIFFIN.foods[item]; if (!tr || have(item) < 1) return false; if (byHand && (S.pack[item] || 0) > 0) { S.pack[item]--; if (!S.pack[item]) delete S.pack[item]; } else take(item, 1);
    g.fedAt = S.playtime + GRIFFIN.hungry; tally('build', tr); g.meals = (g.meals | 0) + 1; grow(4); if (byHand) tally('temper', 'gentle'); o.act = 'eat'; o.actT = 2.2; Save.tick(true); UI.bump(); return true; };

   
   
   
  const ridden = () => !!(G().told || {}).ride, stonesN = () => stage() === 2 ? GRIFFIN.prac.stones.filter(q => growth() >= q).length : stage() > 2 ? 3 : 0;
  const leftTxt = () => { const m = (GC()[stage()] - (G()[GK[stage()]] || 0)) / 1.7; return m < 8 ? 'in a few minutes' : m < 57 ? `in about ${Math.round(m / 5) * 5} minutes together` : m < 210 ? `in about ${['1', '1½', '2', '2½', '3', '3½'][clamp(Math.round(m / 30) - 2, 0, 5)]} hour${m < 75 ? '' : 's'} together` : 'after a good few hours together'; };
  const wayLine = () => { if (PACE && stage()) return paceLine(); if (!GRIFFIN.rideOn || (stage() > 2 && ridden())) return ''; const st = stage(), full = growth() >= 1, n = stonesN(), step = (ok, w) => `${ok ? '✓' : '○'} ${w}`, cost = q => Object.keys(q).map(k => `${q[k]} ${ITEMS[k].name.toLowerCase().replace(/ bar$/, '')}`).join(' and ');
    const next = st > 2 ? `Climb on: ${state.pad ? 'left on the D-pad' : 'V'} beside him.` : st > 1 ? (full ? 'He is kneeling for a saddle. Fit it below.' : `Big enough for a saddle ${leftTxt()}. Needs ${cost(GRIFFIN.saddleCost)}.`) : st ? (full ? 'The harness comes next. Fit it below.' : `Ready for a harness ${leftTxt()}. Needs ${cost(GRIFFIN.harnessCost)}.`) : '';
    return `<br><b>The way to your first ride</b> &nbsp;${step(st > 0, 'first flight')} · ${step(st > 1, 'harness')} · ${step(n > 2, 'lifting stones ' + '●'.repeat(n) + '○'.repeat(3 - n))} · ${step(st > 2, 'saddle')}${next ? '<br>' + next : ''}`; };

  const minsTxt = m => m < 3 ? 'any moment now' : m < 8 ? 'in a few minutes' : m < 57 ? `in about ${Math.round(m / 5) * 5} minutes` : m < 80 ? 'in about an hour' : `in about ${Math.floor(Math.round(m / 30) / 2) || ''}${Math.round(m / 30) % 2 ? '½' : ''} hours`;
  const paceLine = () => { const st = stage(), pts = G()[GK[st]] || 0, cap = GC()[st], full = pts >= cap, q = stepsOf(st).find(q => pts < cap * q.at), Q = stepsOf(st).filter(q => !q.quiet), lack = need => Object.keys(need).map(k => have(k) >= need[k] ? `${need[k]} ${ITEMS[k].name.toLowerCase()} ✓` : `${need[k]} ${ITEMS[k].name.toLowerCase()} (you have ${have(k)})`).join(' and ');
    const h = tall(), up = h < .8 ? 'up to your knee' : h < 1.08 ? 'up to your belt' : h < 1.4 ? 'up to your chest' : h < 1.75 ? 'up to your chin' : h < 2.1 ? 'as tall as you' : 'taller than you';
    const next = full ? (st < 3 ? `Fit the ${st > 1 ? 'saddle' : 'harness'} below.` : 'He has grown as big as griffins get.') : q ? `<b>${q.name[0].toUpperCase() + q.name.slice(1)}</b>, ${minsTxt((cap * q.at - pts) / 1.7)} together.` : '';
    const needs = st > 2 ? '' : `<br>For the ${st > 1 ? 'saddle' : 'harness'}: ${lack(st > 1 ? GRIFFIN.saddleCost : GRIFFIN.harnessCost)}.`, ride = st > 2 ? (ridden() ? '' : `<br>Climb on: ${state.pad ? 'left on the D-pad' : 'V'} beside him.`) : full && st > 1 ? '' : `<br>First ride: ${minsTxt(((st < 2 ? cap - pts + GC()[2] : cap - pts)) / 1.7)} together.`;
    return `<br>Stands <b>${h.toFixed(1)} m</b> tall, ${up}.<br><b>What comes next</b> &nbsp;${next}${needs}${ride}<br>${Q.map(q => `${pts >= cap * q.at ? '✓' : '○'} ${q.name}`).join(' · ')}`; };

   
  const fmtT = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const spell = g => Math.min(2, Math.floor((g.hatch || 0) / 300)), waiting = g => (g.hatch || 0) < GRIFFIN.hatch && (g.gate | 0) < spell(g) ? GRIFFIN.gates[g.gate | 0] : null;
  const chip = (item, n) => `<span class="chip ${have(item) >= n ? 'ok' : 'no'}"><img class="mi" data-pv="item:${item}" alt=""><b style="color:${ITEMS[item].color}">${n} ${esc(ITEMS[item].name.toLowerCase())}</b> <i>${have(item) >= n ? '✓' : `${have(item)} of ${n}`}</i></span>`;
  const cyc = (k, n, d) => { const g = G(); g[k] = (((g[k] | 0) + d) % n + n) % n; if (k === 'nameI') g.name = GRIFFIN.names[g.nameI]; relook(); Save.dirty = true; };
  const o = { pos: V3(hx, hy, hz), yaw: 0, mode: 'nest', act: '', actT: 0, t: 0, wind: 1, fv: V3() };
  o.panel = ui => { const g = G(), rows = []; let title = 'Hatching nest', head = '', foot = `${key('A', 'Enter')} choose · ${key('B', 'Esc')} close`;
    const pick = (label, k, list, sub) => rows.push({ html: label, sub, right: `◀ ${esc(list[g[k] | 0])} ▶`, left: () => cyc(k, list.length, -1), rightAct: () => cyc(k, list.length, 1), act: () => cyc(k, list.length, 1) });
    const looks = () => { if (g.regalia) rows.push({ html: "The builders' regalia", sub: 'Sunbrass from the ruins. The bell collar is tucked away while it wears this. The builder\'s eye works either way.', right: g.regalOff ? 'off' : 'wearing it', act: () => { g.regalOff = g.regalOff ? 0 : 1; Save.dirty = true; } }); pick('Name', 'nameI', GRIFFIN.names); pick('Markings', 'mark', GRIFFIN.marks, 'Plain, barred, speckled or masked: each is a different shape.'); pick('Coat', 'coat', GRIFFIN.coats.map(c => c.name)); rows.push({ html: 'Red scarf like yours', right: g.scarf ? 'wearing it' : 'off', act: () => { g.scarf = g.scarf ? 0 : 1; relook(); Save.dirty = true; } }); if (S.seen && S.seen.collar) rows.push({ html: 'Bell collar from the Choir vault', sub: 'A dark strap with a small brass bell. The clapper is long gone, so it is quiet.', right: g.collar ? 'wearing it' : 'off', act: () => { g.collar = g.collar ? 0 : 1; Save.dirty = true; } }); };
    const pic = `<img class="pv gpic" data-pv="grif:${g.born || o.naming ? 'c' : 'e'}:${g.coat | 0}:${g.mark | 0}:${g.scarf | 0}:${g.stage | 0}${PACE && plumeN() ? ':' + plumeN() : ''}" alt="">`;
    if (!g.nest) { const need = GRIFFIN.nestCost, ok = Object.keys(need).every(k => have(k) >= need[k]);
      head = 'The egg is warm against your back, and now and then something inside it shifts. It needs a proper nest: a ring of stones warmed at the smelter, a woven bowl, and something soft to sit in.';
      rows.push({ img: 'grif:e:0:2:0', html: `<span class="tick">${ok ? '★' : '•'}</span>Build the hatching nest`, sub: Object.keys(need).map(k => chip(k, need[k])).join(' '), ready: ok, act: () => { if (!ok) return toast('Still missing: ' + Object.keys(need).filter(k => have(k) < need[k]).map(k => `${need[k] - have(k)} ${ITEMS[k].name.toLowerCase()}`).join(', '));
        for (const k in need) take(k, need[k]); g.nest = 1; g.hatch = 0; g.gate = 0; Save.tick('big'); sfx('fanfare'); ui.sel = 0; toast('You settle the egg into the nest and tuck your spare scarf round it. It will take a good while. It grows while you work your claim, and a little faster while you are close by.', 9000); } });
    } else if (!g.born && !o.naming) { const f = (g.hatch || 0) / GRIFFIN.hatch, gt = waiting(g), done = f >= 1;
      title = 'The egg'; head = `${pic}<b>${done ? 'It is hatching!' : gt ? 'Waiting for something' : 'Warm and growing'}</b> <span class="bar"><i style="width:${Math.round(f * 100)}%"></i></span> ${Math.round(f * 100)}%<br>${done ? 'Stand close.' : gt ? esc(gt.ask) : `About ${Math.max(1, Math.ceil((Math.min(GRIFFIN.hatch, (spell(g) + 1) * 300) - g.hatch) / 60))} more minutes of work on your claim before it ${spell(g) < 2 ? 'needs you again' : 'hatches'}. It grows a little faster while you are near.`}<br>Warming plate ${(g.gate | 0) > 0 ? '✓' : '○'} · Skyglass lamp ${(g.gate | 0) > 1 ? '✓' : '○'}<br><i>${f < .2 ? 'It sits there like a stone. A slightly smug stone.' : f < .45 ? 'Put your ear to it and there is a slow, steady tapping.' : f < .7 ? 'It rocks a little when you talk to it.' : 'Thin cracks come and go across the shell. Something in there is impatient.'}</i>`;
      if (gt) rows.push({ img: 'item:' + gt.item, html: `<span class="tick">${have(gt.item) >= gt.n ? '★' : '•'}</span>${esc(gt.title)}`, sub: chip(gt.item, gt.n), ready: have(gt.item) >= gt.n, act: () => { if (have(gt.item) < gt.n) return toast(`It needs ${gt.n} ${ITEMS[gt.item].name.toLowerCase()}. You have ${have(gt.item)}.`); take(gt.item, gt.n); g.gate = (g.gate | 0) + 1; o.wobble = 2; voice('tap'); Save.tick('big'); sfx('drop'); toast(gt.done, 7000); } });
      rows.push({ html: 'Hold the egg a while', sub: 'It seems to like the company.', act: () => { o.wobble = 1.5; voice('tap', 1 + f); g.held = (g.held | 0) + 1; Save.dirty = true; toast(['Something inside taps back at your thumb.', 'It is heavier than it was. You are almost sure of it.', 'The egg leans into your hands. Eggs should not be able to do that.', 'You tell it about the islands higher up. It listens very hard.'][g.held % 4], 5200); } });
    } else if (!g.born) { title = 'He needs a name'; head = `${pic}A damp, furious little face, all beak and enormous eyes, looking at you as if you are late.<br><br>Choose what to call him and how he looks. His looks can be changed here at the nest whenever you like; how he grows up depends on what he eats and how you spend your days together.`; looks();
      rows.push({ html: '<span class="tick">★</span>Welcome him into the world', ready: true, act: () => { g.born = 1; g.name = GRIFFIN.names[g.nameI | 0]; g.grow = 0; g.fedAt = S.playtime + 120; g.bornAt = S.playtime; g.digAt = S.playtime + 240; g.giftAt = S.playtime + 600; o.naming = 0; relook(); o.pos.set(hx, hy + .5, hz); hopTo(V3(hx + .9, hy, hz + 1.1), 'greet'); o.greetT = 4; Save.tick('big'); sfx('fanfare'); ui.close();
        toast(`${g.name} tumbles out of the nest, shakes himself, and decides you are his whole flock. He will follow you now, and ride on your pack when you run or fly.`, 9000); } });
    } else { title = g.name; const bu = top('build', ['strong', 'swift', 'keen']), te = temper(), gr = growth(), hg = hungry(), age = Math.floor((S.playtime - (g.bornAt || 0)) / 60);
      head = `${pic}<b>${esc(g.name)}</b> the ${['hatchling', 'fledgling', 'young griffin', 'grown griffin'][g.stage | 0]} · ${GRIFFIN.marks[g.mark | 0].toLowerCase()} ${GRIFFIN.coats[g.coat | 0].name.toLowerCase()} · ${age < 60 ? age + ' min' : Math.floor(age / 60) + ' h ' + age % 60 + ' min'} old${bu || te ? `<br>Growing up <b>${[te, bu].filter(Boolean).join('</b> and <b>')}</b>` : ''}<br>Growing <span class="bar"><i style="width:${Math.round(gr * 100)}%"></i></span> ${gr >= 1 ? (g.stage > 2 ? 'at his full strength' : g.stage > 1 ? (GRIFFIN.rideOn ? 'big enough for a saddle' : 'nearly big enough to ride') : g.stage ? 'ready for a harness' : 'ready to fledge') : Math.round(gr * 100) + '%'}${g.stage > 1 ? `<br>Fall catch: <b>${(g.catchAt || 0) <= S.playtime ? 'ready' : 'resting ' + fmtT(g.catchAt - S.playtime)}</b> · Lift in a glide (${state.pad ? 'D-pad left' : 'V'}): <b>${(g.liftAt || 0) <= S.playtime ? 'ready' : 'resting ' + fmtT(g.liftAt - S.playtime)}</b>, ${liftH().toFixed(1)} m` : ''}${wayLine()}<br><i>${g.stage ? (o.wind < .3 ? 'He is getting his breath back, beak open, wings drooping.' : 'He follows every loose stone with his eyes, as if each one were a personal insult.') : gr >= 1 ? (g.perch ? 'He is ready. Take him somewhere high and open your wings: he will do the rest.' : 'He keeps climbing onto high things and looking at the edge.') : hg ? 'He is following your hands with great interest.' : 'Full, pleased with himself, and trying to preen a wing he can barely reach.'}</i><br>He grows from meals, from a scratch behind the ear tufts, from what he finds, and from time out with you. What he eats shapes his build; how you spend your days together shapes his temper.`;
      if (g.stage > 2) head = head.replace(/ · Lift in a glide.*? m(?=<br>)/, `<br>Riding (${state.pad ? 'D-pad left to climb on, RT beats his wings, LT dives, X to get down' : 'V to climb on, Space beats his wings, Shift dives, F to get down'}): <b>${rideN()} wingbeats</b> to a full wind, or about ${Math.round(rideT())} seconds in the air`);
      if (!g.stage && gr >= 1 && !g.perch) { const need = GRIFFIN.perchCost, ok = Object.keys(need).every(k => have(k) >= need[k]); rows.push({ html: `<span class="tick">${ok ? '★' : '•'}</span>Raise a fledging perch`, sub: 'A tall post by the nest for him to leap from. ' + Object.keys(need).map(k => chip(k, need[k])).join(' '), ready: ok, act: () => { if (!ok) return toast('Still missing: ' + Object.keys(need).filter(k => have(k) < need[k]).map(k => `${need[k] - have(k)} ${ITEMS[k].name.toLowerCase()}`).join(', ')); for (const k in need) take(k, need[k]); g.perch = 1; Save.tick('big'); sfx('fanfare'); say('You set the perch beside the nest. $N is up it before you have let go, wings out, looking at the sky. Take him somewhere high and open your own wings.', 10000); } }); }
      if (g.stage === 1 && gr >= 1) { const need = GRIFFIN.harnessCost, ok = Object.keys(need).every(k => have(k) >= need[k]); rows.push({ html: `<span class="tick">${ok ? '★' : '•'}</span>Fit a flight harness`, sub: 'Straps he can take hold of. With them he can catch you when you fall, and carry you a little higher in a glide. ' + Object.keys(need).map(k => chip(k, need[k])).join(' '), ready: ok, act: () => { if (!ok) return toast('Still missing: ' + Object.keys(need).filter(k => have(k) < need[k]).map(k => `${need[k] - have(k)} ${ITEMS[k].name.toLowerCase()}`).join(', ')); for (const k in need) take(k, need[k]); g.stage = 2; g.grow3 = PACE ? g.grow3 || 0 : 0; g.catchAt = 0; g.liftAt = 0; relook(); Save.tick('big'); sfx('fanfare'); voice('trill'); ui.close(); say(`You buckle the harness on. $N takes a strap in his beak and leans back, testing it. He is a young griffin now: if you fall he will come for you, once, and then need a long rest. And in a glide, press ${state.pad ? 'left on the D-pad' : 'V'} and he will carry you a little higher.`, 14000); } }); }
      if (g.stage === 2 && gr >= 1 && GRIFFIN.rideOn) { const need = GRIFFIN.saddleCost, ok = Object.keys(need).every(k => have(k) >= need[k]); rows.push({ html: `<span class="tick">${ok ? '★' : '•'}</span>Fit a saddle`, sub: 'He is big enough to carry you. He flies in bursts: every wingbeat costs him wind, and he has to land to get his wind back. ' + Object.keys(need).map(k => chip(k, need[k])).join(' '), ready: ok, act: () => { if (!ok) return toast('Still missing: ' + Object.keys(need).filter(k => have(k) < need[k]).map(k => `${need[k] - have(k)} ${ITEMS[k].name.toLowerCase()}`).join(', ')); for (const k in need) take(k, need[k]); g.stage = 3; g.grow4 = PACE ? g.grow4 || 0 : 0; if (PACE) g.beats = 0; g.top = Math.max(g.top ?? -1e9, hero.pos.y); o.rs = 1; relook(); if (FR && !ridden()) { g.first = 0; o.lastSt = 3; o.spurt = null; frQuiet(2); o.sadWant = { t: 0 }; Save.tick('big'); voice('trill'); ui.close(); return; } Save.tick('big'); sfx('fanfare'); voice('trill'); ui.close(); say(`You cinch the saddle down. $N looks round at it, then at you, then crouches. ${state.pad ? 'Press left on the D-pad' : 'Press V'} beside him to climb on.`, 12000); } }); }
      if (g.stage && GRIFFIN.fetchOn) rows.push({ html: 'Fetching loose pieces', sub: 'He brings back pieces that rolled out of reach, one at a time, and rests between trips. He never breaks rock for you.', right: g.noFetch ? 'off' : 'on', act: () => { g.noFetch = g.noFetch ? 0 : 1; Save.dirty = true; } });
      const foods = Object.keys(GRIFFIN.foods).filter(k => have(k) > 0).sort(byPlenty), KEEP = ' You still need this to build with.';
      if (ST.gPouch) { const cap = ST.gPouch, n = g.pouchN | 0, cur = n && ITEMS[g.pouchI] ? ITEMS[g.pouchI].name.toLowerCase() : ''; rows.push({ html: `Feed pouch: <b>${n} of ${cap}</b> meals${cur ? ' of ' + esc(cur) : ''}`, sub: 'He feeds himself from the pouch when he gets hungry. Pick what goes in it below.', dim: true, act: () => { } });
        for (const k of foods) { const room = (g.pouchI === k ? cap - n : cap), take_ = Math.min(room, have(k)); if (take_ < 1) continue; rows.push({ html: `Fill the pouch with ${esc(ITEMS[k].name.toLowerCase())}`, sub: `${GRIFFIN.does[GRIFFIN.foods[k]]}. ${g.pouchI !== k && n ? 'What is in it now goes back to the stockpile. ' : ''}Uses ${take_}.${needed(k, take_) ? KEEP : ''}`, right: `you have ${have(k)}`, act: () => { if (g.pouchI !== k && n) give(S.stock, g.pouchI, n); const had = g.pouchI === k ? n : 0, add = Math.min(cap - had, have(k)); take(k, add); g.pouchI = k; g.pouchN = had + add; Save.tick(true); sfx('drop'); } }); } }
      if (!foods.length) rows.push({ html: 'Nothing here he can eat', sub: 'Chicks eat ore like grit: copper or iron for strength, tin or stormsilver for speed, skyglass or sunstone for sharp eyes.', dim: true, act: () => { } });
      for (const k of foods) { const tr = GRIFFIN.foods[k]; rows.push({ img: 'item:' + k, html: `Feed him ${esc(ITEMS[k].name.toLowerCase())}`, sub: `${GRIFFIN.does[tr]} · you have ${have(k)}${needed(k) ? '.' + KEEP : ''}`, right: hg ? 'hungry' : `full for ${fmtT(g.fedAt - S.playtime)}`, ready: hg, dim: !hg, act: () => { if (!hungry()) return say('$N looks at it, looks at you, and burps.'); if (feed(k)) { voice('gulp'); say(['$N crunches it up with terrible table manners.', '$N swallows it whole, then looks around for the rest.', '$N carries it off a little way to eat it in private.'][g.meals % 3]); } } }); }
      rows.push({ html: g.stay ? 'Call him to come with you' : 'Ask him to wait at the nest', sub: g.stay ? 'He is waiting here. He is not pleased about it.' : 'He follows you everywhere unless you ask.', act: () => { g.stay = g.stay ? 0 : 1; if (g.stay) { g.leftAt = S.playtime; } else { o.greetT = 2.5; voice('trill'); } Save.dirty = true; } });
      looks(); }
    return { title, head, rows, foot }; };
   
  o.moveHome = (x, z, q = {}) => { hx = x; hz = z; hy = main.at(x, z); px = hx + .95; pz = hz - .5; perchTop = hy + 1.5; for (const m of [home, plate, lamp, larder, bedding]) m.position.set(hx, hy, hz); egg.position.set(hx, hy + .58, hz); perchPost.position.set(px, hy, pz); Object.assign(hcol, { x: hx, z: hz, y0: hy - 1 }); if (q.post) postAt = q.post; postKey = ''; roofOK = null; const s = stations.find(s => s.id === 'gnest'); if (s) Object.assign(s, { x: hx, z: hz, y: hy, r: 2 }, q.st || {}); o.home = { x: hx, y: hy, z: hz }; };
  o.facts = () => { const g = G(); if (!g.born || !PACE) return null; const st = stage(), pts = G()[GK[st]] || 0, cap = GC()[st], full = growth() >= 1, q = st ? stepsOf(st).find(q => pts < cap * q.at) : null, h = tall(), cap1 = t => t[0].toUpperCase() + t.slice(1);
    const next = st > 2 && full ? ['Full grown', ''] : full ? [['Ready for his first flight', 'Ready for his harness', 'Ready for his saddle'][st], st ? 'fit it below' : g.perch ? 'take him somewhere high and open your wings' : 'raise the perch below'] : !st ? ['First flight', leftTxt()] : q ? [cap1(q.name), minsTxt((cap * q.at - pts) / 1.7)] : ['Growing', leftTxt()];
    return { name: g.name, kind: ['hatchling', 'fledgling', 'young griffin', 'grown griffin'][st], stage: st, pct: Math.round(growth() * 100), tall: `${h.toFixed(1)} m tall`, next, gear: st === 1 ? 'harness' : st === 2 ? 'saddle' : '', need: st === 1 ? GRIFFIN.harnessCost : st === 2 ? GRIFFIN.saddleCost : null,
      ride: !st || !GRIFFIN.rideOn ? '' : st > 2 ? `${state.pad ? 'left on the D-pad' : 'V'} beside him to climb on` : full && st > 1 ? 'as soon as the saddle is on' : `${minsTxt((st < 2 ? cap - pts + GC()[2] : cap - pts) / 1.7)} together`, rode: ridden(), hungry: hungry(), fullFor: hungry() ? '' : fmtT(g.fedAt - S.playtime), pouch: ST.gPouch ? { n: g.pouchN | 0, cap: ST.gPouch, of: g.pouchN && ITEMS[g.pouchI] ? ITEMS[g.pouchI].name.toLowerCase() : '' } : null }; };
  o.preview = id => { const [, kind, coat, mark, scarf] = id.split(':'); if (kind === 'e') { const e = mkEgg(); return [e, .5, .2]; } const st = +(id.split(':')[5] || 0), b = shape(build(+coat, +mark, +scarf, st, +(id.split(':')[6] || 0)), st); b.wings.forEach(w => st ? w.scale.set(1.35, 1.3, 1.7) : w.scale.setScalar(1)); b.head.scale.setScalar(HK[st]); b.neck.rotation.set(-.12, .4, .1); b.wings.forEach((w, i) => { w.rotation.set(0, (i ? 1 : -1) * .5, (i ? -1 : 1) * .2); }); b.tail.forEach((j, i) => j.rotation.set(-.35, .3, 0)); return [b.root, .7, .2]; };

   
  stations.push({ id: 'gwild', name: 'High nest', x: wx, z: wz, y: wy, r: 2.2, hidden: () => !!(S.griffin && S.griffin.egg), prompt: () => 'Look in the nest', use: () => { const g = G(); g.egg = 1; g.coat = g.coat | 0; g.mark = g.mark === undefined ? 0 : g.mark; g.nameI = g.nameI | 0; Save.tick('big'); sfx('fanfare'); voice('tap'); UI.bump();
    toast('A single egg, as long as your forearm and warm as bread. Whatever laid it has not been back in a long time. You wrap it in your scarf and strap it to your pack. It should not get cold: take it home.', 11000); } });
  stations.push({ id: 'gnest', name: 'Hatching nest', x: hx, z: hz, y: hy, r: 2.0, hidden: () => !(S.griffin && S.griffin.egg), prompt: () => { const g = G(); return !g.nest ? 'Make a nest for the egg' : g.born ? `${g.name}'s nest` : (g.hatch || 0) >= GRIFFIN.hatch ? 'The egg is hatching!' : waiting(g) ? 'The egg wants something' : 'Tend the egg'; }, use: () => { if (!o.hatching) UI.open('griffin'); } });
  const othersNear = () => stations.some(s => s !== pet && s !== digSt && s.id !== 'cloudline' && !(s.hidden && s.hidden()) && Math.hypot(s.x - hero.pos.x, s.z - hero.pos.z) < s.r && Math.abs((s.y ?? hero.pos.y) - hero.pos.y) < 3);
   
   
  let wantT = -1e9, wantN = -1, WANT = {}; const wants = () => { const n = Object.keys(S.up).length; if (Math.abs(S.playtime - wantT) < 10 && n === wantN) return WANT; wantT = S.playtime; wantN = n; WANT = {}; const left = {}, add = (k, q, d) => { if (GRIFFIN.foods[k]) { WANT[k] = (WANT[k] || 0) + q; return; } const r = RECIPES.find(r => r.out === k); if (!r || d > 5) return; if (left[k] === undefined) left[k] = have(k); const u = Math.min(left[k], q); left[k] -= u; q -= u; if (q > 0) for (const i in r.in) add(i, r.in[i] * q, d + 1); };
    const way = (() => { try { return window.wayOn ? wayOn() : null; } catch (e) { return null; } })(), on = [way && way.u, way && way.next];
    for (const u of UPGRADES) if (!owned(u.id) && ((!u.locked && (!u.needs || owned(u.needs)) && (u.needsAll || []).every(owned)) || on.includes(u))) for (const k in u.mats || {}) add(k, u.mats[k], 0); return WANT; };
  const spare = k => have(k) - (wants()[k] || 0), needed = (k, n = 1) => !!wants()[k] && spare(k) < n, byPlenty = (a, b) => needed(a) - needed(b) || spare(b) - spare(a);
  const foodNow = () => { const home_ = Math.hypot(hero.pos.x - HOME.x, hero.pos.z - HOME.z) < 30, n = k => (S.pack[k] || 0) + (home_ ? have(k) - (S.pack[k] || 0) : 0); return Object.keys(GRIFFIN.foods).filter(k => n(k) > 0).sort((a, b) => needed(a) - needed(b) || (needed(a) ? have(b) / wants()[b] - have(a) / wants()[a] : n(b) - n(a)))[0] || null; };
  const handFood = () => hungry() ? foodNow() : null, asking = () => born() && hungry() && !(ST.gPouch && G().pouchN) && !G().stay && !!foodNow();
   
  const bubble = new T.Group(); bubble.add(new T.Mesh(merge([paint(move(ICO(.2, 2), 0, 0, 0, 0, 0, 0, 1, 1, .3), C('#ffffff'), .5), paint(move(new T.ConeGeometry(.06, .14, 4), -.02, -.21, 0, Math.PI), C('#ffffff'), .5)]), FM)); const bubbleItem = new T.Mesh(chunkGeo.stone, MAT.prop); bubbleItem.scale.setScalar(.62); bubbleItem.position.z = .08; bubble.add(bubbleItem); bubble.visible = false; scene.add(bubble);
  const pet = { id: 'gpet', name: 'Griffin', x: 0, z: 0, y: 0, get r() { return Math.max(asking() ? 3.4 : 1.9, PACE ? .45 * size() + .7 : 0); }, hidden: () => !born() || !rig || !rig.root.visible || !(['follow', 'nest', 'nap'].includes(o.mode) || (asking() && ['ride', 'fly'].includes(o.mode))) || o.act === 'pet' || o.act === 'eat' || Math.hypot(hero.vel.x, hero.vel.z) > 1.2 || othersNear(),
    prompt: () => { const f = handFood(); return o.mode === 'nap' ? `Wake ${nm()} gently` : f ? `Feed ${nm()} a piece of ${ITEMS[f].name.toLowerCase()} (${needed(f) ? 'you still need this to build with' : GRIFFIN.does[GRIFFIN.foods[f]]})` : `Scratch ${nm()} behind the ear tufts`; },
    use: () => { const g = G(), f = handFood(); if (o.mode === 'nap') { o.mode = 'follow'; o.napT = 0; }
      if (f && feed(f, true)) { voice('gulp'); once('fed', '$N snatches it out of your fingers and crunches it up. Chicks eat ore like grit, and what he eats shapes how he grows. You can choose his meals at the nest.', 8000); return; }
      o.act = 'pet'; o.actT = 2.6; voice('purr'); sparkle(o.pos, 3); if ((g.petAt || 0) <= S.playtime) { g.petAt = S.playtime + 90; grow(1.5); tally('temper', 'gentle'); }
      say(['$N leans into your hand so hard he falls over.', '$N shuts his eyes and makes a noise like a small kettle.', '$N nibbles your glove, very gently, then looks embarrassed.', '$N puffs up to twice his size and pretends he did not enjoy that.'][Math.floor(S.playtime) % 4], 4200); } };
  stations.push(pet);
  const digSt = { id: 'gdig', name: 'Something buried', x: 0, z: 0, y: 0, r: 1.9, hidden: () => !o.find || !o.find.ready, prompt: () => `Dig up what ${nm()} has found`, use: () => { const f = o.find; if (!f) return; const n = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) spawnChunk(f.loot[Math.floor(Math.random() * f.loot.length)], f.x, f.y + .3, f.z, hero.pos); if (Math.random() < .35) { const c = 4 + Math.floor(Math.random() * 9); S.coin += c; S.stats.earned += c; sfx('coin'); toast(`A few old coins among the stones: ${c} coin.`, 3500); } else sfx('break');
    o.find = null; mound.visible = false; dart.visible = false; G().digAt = S.playtime + GRIFFIN.nose * (ST.gScent ? .7 : 1); G().dug = (G().dug | 0) + 1; grow(2); tally('temper', 'curious'); o.act = 'proud'; o.actT = 2.4; voice('trill'); sparkle(o.pos, 4); Save.tick(true); UI.bump(); } };
  stations.push(digSt);

   
   
  const HK = [1, .86, .78, .69];
  function shape(b, st) { if (st) { b.tail[0].scale.setScalar(1.25); b.crest.scale.setScalar(1.35); b.front.forEach(l => l.scale.set(1, 1.3, 1)); b.back.forEach(l => l.scale.set(1.05, 1.22, 1.05)); b.ears.forEach(e => e.scale.setScalar(1.15)); b.neck.position.y += .012; b.neck.position.z += .012; } if (st > 1) { b.front.forEach(l => l.scale.set(1.05, 1.42, 1.05)); b.back.forEach(l => l.scale.set(1.1, 1.3, 1.1)); b.tail[0].scale.setScalar(1.35); } if (st > 2) { b.crest.scale.setScalar(1.5); b.tail[0].scale.setScalar(1.45); } b.st = st; return SKYE ? fuse(b) : b; }
  let rig = null, lookKey = '';
  function relook() { const g = G(), k = (g.coat | 0) + ':' + (g.mark | 0) + ':' + (g.scarf | 0) + ':' + (g.stage | 0) + ':' + plumeN(); if (k === lookKey && rig) return; lookKey = k; if (carry.parent) carry.parent.remove(carry); const was = rig; rig = shape(build(g.coat | 0, g.mark | 0, g.scarf | 0, g.stage | 0, plumeN()), g.stage | 0); if (was) { rig.root.position.copy(was.root.position); rig.root.quaternion.copy(was.root.quaternion); rig.root.scale.copy(was.root.scale); scene.remove(was.root); was.root.traverse(c => c.geometry && c.geometry.dispose()); } else rig.root.visible = false; scene.add(rig.root); }

   
  const tmp = V3(), tmp2 = V3(), perch = V3(), perchQ = new T.Quaternion(), qy = new T.Quaternion(), UP = V3(0, 1, 0), eul = new T.Euler();
  const onGround = (x, z, y) => { const gy = groundAt(x, z, y + 1.3); return gy > -1e3 && Math.abs(gy - y) < 1.5 ? gy : null; };
   
   
  function gaitStep(speed, dt) { const sc = rig ? rig.root.scale.x : 1, gal = smooth(3.4, 5.4, speed); o.gal = ease(o.gal || 0, gal, 6, dt); if (speed > .08) o.gait = (o.gait || 0) + 6.2832 * clamp(speed / (sc * lerp(.5, 1.3, o.gal)), 1.1, 3.6) * dt; else { const rest = Math.round((o.gait || 0) / Math.PI) * Math.PI; o.gait = ease(o.gait || 0, rest, 8, dt); } }
  function hopTo(to, then, T_ = .45, onPack = false) { o.mode = 'hop'; o.hop = { from: rig ? rig.root.position.clone() : o.pos.clone(), to: to ? to.clone() : null, onPack, t: 0, T: T_, then }; }
   
  function walk(tx, tz, stop, top, dt) { const dx = tx - o.pos.x, dz = tz - o.pos.z, d = Math.hypot(dx, dz), want = d > stop ? clamp((d - stop * .7) * 3.4, 0, top) : 0; o.speed = ease(o.speed || 0, want, 9, dt);
    if (o.speed > .04 && d > .01) { let nx = o.pos.x + dx / d * o.speed * dt, nz = o.pos.z + dz / d * o.speed * dt; for (const c of colliders) { const cx = nx - c.x, cz = nz - c.z, r = c.r + (PACE ? Math.max(.16, .075 * size()) : .16), q = Math.hypot(cx, cz); if (q < r && o.pos.y < c.y1 && o.pos.y > c.y0 - 1) { const f = r / Math.max(q, .001); nx = c.x + cx * f; nz = c.z + cz * f; } }
      const gy = onGround(nx, nz, o.pos.y); if (gy !== null) { o.pos.set(nx, gy, nz); o.blocked = 0; } else { o.speed = 0; o.blocked = (o.blocked || 0) + dt; } o.yawWant = Math.atan2(dx, dz); } gaitStep(o.speed, dt); return d; }
   
  function flyStep(tx, ty, tz, top_, dt, bv) { tmp.set(tx - o.pos.x, ty - o.pos.y, tz - o.pos.z); const d = tmp.length(), want = Math.min(top_, d * 3.2); tmp.multiplyScalar(d > .001 ? want / d : 0); if (bv) tmp.add(bv); o.fv.lerp(tmp, 1 - Math.exp(-6 * dt)); o.pos.addScaledVector(o.fv, dt);
    const gy = groundAt(o.pos.x, o.pos.z, o.pos.y + 1.5); if (gy > -1e3 && o.pos.y < gy + .2) { o.pos.y = gy + .2; if (o.fv.y < 0) o.fv.y = 0; }
    const h = Math.hypot(o.fv.x, o.fv.z); if (h > 1) o.yawWant = Math.atan2(o.fv.x, o.fv.z); o.fpW = clamp(-o.fv.y / Math.max(5, h + 3), -.7, .8); o.speed = 0; return d; }
   
   
  function tryFetch(g, p, dt) { if (!GRIFFIN.fetchOn || !g.stage || g.noFetch || o.wind < .2 || state.panel || state.falling || (o.fetchCd = (o.fetchCd || 0) - dt) > 0) return false; o.fetchCd = .5; if (packRoom() <= 0) return false; let best = null, bd = 1e9, bf = false;
    for (const c of chunks) { if (c.debris || c.age < 1.2) continue; const q = c.m.position, d = Math.hypot(q.x - p.x, q.z - p.z), falling = !c.rest && q.y < p.y - 2.5; if (falling ? d > 26 : (!c.rest || d < ST.magnet + 1 || d > GRIFFIN.fetch.reach * (ST.gGoggles ? 1.5 : 1) || Math.abs(q.y - p.y) > 12)) continue; const w = falling ? d * .3 : d; if (w < bd) { bd = w; best = c; bf = falling; } }
    if (!best) return false; if (bf) chunks.splice(chunks.indexOf(best), 1); o.fetch = { c: best, st: 0, fall: bf, t: 0 }; o.mode = 'fetch'; o.act = ''; o.flyTo = null; if (o.fv.lengthSq() < 1) o.fv.set(0, 3, 0); voice('chirp', 1.1); return true; }
  const dropFetch = () => { const f = o.fetch; if (f && f.st === 0 && f.fall) scene.remove(f.c.m); o.fetch = null; carry.visible = false; };
   
  function findSpot() { const p = hero.pos; for (let t = 0; t < 14; t++) { const a = Math.random() * 6.28, d = 5 + Math.random() * 6, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, y = onGround(x, z, p.y); if (y === null || [[.8, 0], [-.8, 0], [0, .8], [0, -.8]].some(([u, v]) => onGround(x + u, z + v, y) === null) || colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 1) || stations.some(s => Math.hypot(s.x - x, s.z - z) < s.r + 1.2)) continue;
      const isl = islands.reduce((b, i) => Math.hypot(i.x - x, i.z - z) - i.R < Math.hypot(b.x - x, b.z - z) - b.R ? i : b, islands[0]), local = [...new Set(nodes.filter(n => n.isl === isl && nodeOpen(n)).map(n => n.d.item))]; return { x, y, z, loot: local.length ? [...local, ...local, 'relic'] : ['stone', 'copper_ore', 'relic'], t: 0, ready: false }; } return null; }

  let liftKey = false, padWas = false; addEventListener('keydown', e => { if (e.code === 'KeyV') liftKey = true; });
  const liftPressed = () => { let now = false; try { for (const gp of navigator.getGamepads ? navigator.getGamepads() : []) if (gp && gp.buttons[14] && gp.buttons[14].pressed) now = true; } catch { } const hit = (now && !padWas) || liftKey; padWas = now; liftKey = false; return hit; };
   
   
   
  const pebble = i => { const g = ball(4), q = g.attributes.position, v = V3(), sx = [.2, .175, .15][i], sy = [.1, .092, .084][i], sz = [.165, .15, .128][i];  
    for (let k = 0; k < q.count; k++) { v.fromBufferAttribute(q, k); const w = 1 + .1 * Math.sin(v.x * 2.3 + i * 2.1) * Math.cos(v.z * 1.9 + i) + .05 * Math.sin(v.y * 3 + v.x * 2 + i), y = Math.sign(v.y) * Math.pow(Math.abs(v.y), .78); q.setXYZ(k, v.x * sx * w, y * sy * (1 + .08 * v.x * (i - 1)), v.z * sz * w); } g.computeVertexNormals();
    const a = C(['#c4ab90', '#d3bda2', '#dfccb2'][i]), b = C(['#f2e4cf', '#fbefdc', '#fff7e8'][i]), dk_ = C('#7a624e');
    return paint(g, (v, c) => { c.copy(a).lerp(b, smooth(-.06, .07, v.y)); const vein = smooth(.017, .007, Math.abs(v.x * .75 + v.z * .5 + v.y * .35 + Math.sin(v.z * 24 + i) * .008 - .03 + i * .03)); c.lerp(C('#fffaf0'), vein * .85); c.lerp(dk_, spots(v, 44, .6) * .6); return c; }, .12); };
  const stones = [0, 1, 2].map(i => { const m = new T.Mesh(merge([pebble(i)]), GM); m.castShadow = true; m.visible = false; scene.add(m); return { m, v: V3(), from: V3(), st: 0, r: 0 }; });
  const pracLevel = () => { const st = stage(), gr = growth(); return !GRIFFIN.rideOn || !st ? 0 : st === 1 ? (gr >= GRIFFIN.prac.from ? 1 : 0) : st === 2 ? (gr >= 1 ? 3 : stonesN() ? 2 : 1) : ridden() ? 0 : 3; };  
  function pracSpot(p, d0, r) { for (let k = 0; k < 18; k++) { const a = k > 9 ? Math.random() * 6.2832 : state.camYaw + Math.PI + (k % 2 ? 1 : -1) * ((d0 < 3 ? .8 : .4) + Math.random() * .5 + k * .05), d = d0 + Math.random() * .8, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d, y = onGround(x, z, p.y); if (y === null || Math.abs(y - p.y) > 1.4 || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => { const q = onGround(x + u * r, z + v * r, y); return q === null || Math.abs(q - y) > .8; }) || colliders.some(c => y < c.y1 && y > c.y0 - 2 && Math.hypot(c.x - x, c.z - z) < c.r + r) || stations.some(q => q !== pet && q !== digSt && q !== rideSt && Math.hypot(q.x - x, q.z - z) < Math.min(q.r, 2) + .5 && Math.abs((q.y ?? y) - y) < 3)) continue; return { x, z }; } return null; }
  function pracStart(p, kneel) { const q = pracSpot(p, kneel ? 2.6 : 3.6, kneel ? .9 : 1.3); if (!q) return false; o.prac = { ...q, kneel, n: kneel ? 0 : stage() === 2 ? stonesN() : 0, st: 0, t: 0, h: 0 }; o.roam = null; o.blocked = 0; return true; }
  function pracEnd() { const q = o.prac; if (!q) return; o.prac = null; if (o.act === 'prac') o.act = ''; for (const s of stones) if (s.st === 1 || s.st === 2) { s.st = 3; s.r = 0; s.v.set((Math.random() - .5) * 1.6, .8, (Math.random() - .5) * 1.6); } if (q.h > .1 && o.mode === 'fly') { o.pos.y += q.h; pset.hop = 0; } }
   
  function pracFrame(p, dt, t) { const q = o.prac, sc = size(), gr = growth(), out = { crouch: 0, pitch: 0, wing: 0, flap: 0, tailUp: .5, headPit: 0, headYaw: 0, hopY: 0, kneel: 0, beakOpen: 0, look: false }; q.t += dt; const T0 = q.t; q.h = 0;
    const face = Math.atan2(p.x - o.pos.x, p.z - o.pos.z); if (q.side === undefined) q.side = wrap(face + 1.35 - o.yaw) ** 2 < wrap(face - 1.35 - o.yaw) ** 2 ? 1 : -1; o.yawWant = face + 1.35 * q.side; o.speed = 0;
    if (q.kneel) { const T_ = 7, k = smooth(0, .7, T0) * (1 - smooth(T_ - .6, T_, T0)), c = T0 % 3.4; out.kneel = k; out.crouch = k * .6; out.wing = .3 * k; out.tailUp = .75; if (c < 1.5) { out.headYaw = -q.side * 2 * k; out.headPit = .3 * k; } else out.look = true; if (T0 > T_) pracEnd(); return out; }  
    const TT = .75, A = q.n * TT, B = A + .7, D = 1.5 + q.n * .45, E = B + D, H = q.n ? [.7, 1.15, 1.7][q.n - 1] : lerp(.7, 1.9, stage() > 1 ? 1 : clamp((gr - .5) * 2));
    if (T0 < A) { const i = Math.floor(T0 / TT), u = T0 / TT - i, s = stones[i]; out.headPit = u < .42 ? 1.5 * Math.sin(u / .42 * 1.57) : lerp(1.5, -.85, smooth(.42, .62, u)); const dip = u < .42 ? Math.sin(u / .42 * 1.57) : 1 - smooth(.42, .62, u); out.pitch = .42 * dip - .1 * (1 - dip) * smooth(.42, .7, u); out.crouch = .3 + .7 * dip; out.beakOpen = u < .45 ? .5 : 0; out.tailUp = .7;  
      if (!s.st) { s.st = 1; s.k = 0; R_.head.getWorldPosition(s.from); s.from.x += Math.sin(o.yaw) * .16 * sc; s.from.z += Math.cos(o.yaw) * .16 * sc; s.from.y = o.pos.y + .05 * sc; } s.k = smooth(.45, .98, u); }
    else if (T0 < B) { const u = (T0 - A) / .7; for (let i = 0; i < q.n; i++) { stones[i].st = 2; stones[i].k = 1; } out.crouch = smooth(0, .5, u) * 1.1; out.tailUp = .35 + Math.sin(t * 15) * .3; out.wing = smooth(.35, .9, u); out.headPit = -.1; }
    else if (T0 < E) { const u = (T0 - B) / D, up = smooth(0, .34, u) * (1 - smooth(.72, 1, u)), work = q.n ? .06 + q.n * .015 : .03; q.h = H * up + Math.sin(T0 * 9) * work * up; out.hopY = q.h / sc; out.wing = 1; out.flap = 1.15 + q.n * .1; out.pitch = -.2 * (1 - u * .6) - .16 * smooth(.7, .9, u); out.headPit = -.15; out.tailUp = .55; out.beakOpen = q.n > 1 && u > .35 ? .45 : 0; q.air = up > .05; q.roll = q.n ? Math.sin(T0 * 3.1) * .07 * q.n / 2 * up : 0; }
    else { if (!q.down) { q.down = 1; o.land = .25; q.air = false; q.roll = 0; }
      for (let i = 0; i < q.n; i++) { const s = stones[i], a = o.yaw + (i % 2 ? 1 : -1) * q.side * 1.45; if (s.st === 2 && T0 - E > .06 + (q.n - 1 - i) * .17) { s.st = 3; s.r = 0; s.v.set(Math.sin(a) * (1.15 + i * .2) + Math.sin(o.yaw) * .3, .55, Math.cos(a) * (1.15 + i * .2) + Math.cos(o.yaw) * .3); } }
      const u = T0 - E; out.crouch = .9 * (1 - smooth(.1, .6, u)); out.wing = .8 * (1 - smooth(.2, .7, u)); out.tailUp = .85; out.look = u > .35; out.beakOpen = q.n > 1 && u < 1.4 ? .35 : 0; if (u > 1.7) pracEnd(); }
    return out; }
  let R_ = null; const tmpQ = new T.Quaternion();
   
  function pracStones(R, dt) { if (!stones.some(s => s.st)) return; const sc = size(), S_ = clamp(sc / 2, .7, 1.2); if (stones.some(s => s.st === 1 || s.st === 2)) R.root.updateMatrixWorld(true);
    stones.forEach((s, i) => { const m = s.m; m.visible = s.st > 0; if (!s.st) return;
      if (s.st < 3) { tmp.set(0, .145 + (.05 + i * .132) * S_ / sc, -.045); R.body.localToWorld(tmp); if (s.k < 1) { m.position.lerpVectors(s.from, tmp, s.k); m.position.y += Math.sin(s.k * Math.PI) * .55 * sc * .5; m.rotation.set(s.k * 6.28, o.yaw + i, 0); } else { m.position.copy(tmp); R.body.getWorldQuaternion(m.quaternion); m.rotateY(i * 1.1); } m.scale.setScalar(S_); }
      else { s.r += dt; s.v.y -= 12 * dt; m.position.addScaledVector(s.v, dt); const rest = .075 * S_, gy = groundAt(m.position.x, m.position.z, m.position.y + .8); tmp.set(s.v.z, 0, -s.v.x); const sp = tmp.length();  
        if (sp > .05) m.quaternion.premultiply(qy.setFromAxisAngle(tmp.multiplyScalar(1 / sp), Math.min(9, sp * 6) * dt)); if (gy > -1e3 && m.position.y < gy + rest) { m.position.y = gy + rest; if (s.v.y < 0) s.v.y *= -.34; const f = Math.exp(-3.2 * dt); s.v.x *= f; s.v.z *= f; if (sp < .9) { tmp.set(0, 1, 0).applyQuaternion(m.quaternion); if (tmp.y < 0) tmp.negate(); qy.setFromUnitVectors(tmp, UP); m.quaternion.premultiply(tmpQ.identity().slerp(qy, 1 - Math.exp(-9 * dt))); } }
        const k = smooth(3.4, 5, s.r); if (k > 0 && gy > -1e3) m.position.y = gy + rest - k * .2 * S_; m.scale.setScalar(S_); }
      if (s.st === 3 && s.r > 5) { s.st = 0; m.visible = false; } }); }

   


  const LAMP = PACE ? new T.PointLight('#ffbe70', 0, 17, 1.6) : null; if (LAMP) { LAMP.position.set(0, -50, 0); scene.add(LAMP); }  
  const msgUp = () => { const q = document.getElementById('qtoasts'); return !!q && q.children.length > 0; };
  function rollStep(ok, dt, side) { if (o.rollT > 0) { o.rollT -= dt; return; } if (!ok) { o.rollCd = Math.max(o.rollCd ?? 3, 3); return; } if ((o.rollCd = (o.rollCd ?? 3) - dt) <= 0) { o.rollT = 1.25; o.rollS = side > 0 ? -1 : 1; o.rollCd = 28 + Math.random() * 24; voice('trill', 1.15); } }
  const rollAt = () => { const u = 1 - clamp(o.rollT / 1.25), e = u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u); return o.rollS * 6.2832 * e; };
  const roofV = V3(); let roofOK = null;
   
   
  function roofSpot() { if (roofOK !== null) return roofOK; const c = colliders.filter(c => c.y1 > hy + 4 && c.y1 < hy + 7 && c.r > 1.6 && Math.hypot(c.x - hx, c.z - hz) < 6); roofOK = c.length > 0;
    if (roofOK) roofV.set(c.reduce((a, q) => a + q.x, 0) / c.length - .2, Math.max(...c.map(q => q.y1)) - .65, c.reduce((a, q) => a + q.z, 0) / c.length - .3); return roofOK; }
  function stepNow(g, q) { (g.told = g.told || {})['p_' + q.k] = 1; say(q.say, 9000); Save.tick('big'); UI.bump(); if (q.k === 'lamp') gearSync(); }
  function paceFrame(g, p, play, dp, dt) { if (!g.born) { o.sz = 0; return; } const st = g.stage | 0, to = sizeTo(); if (!o.sz || !st || !play) { o.sz = to; o.spurt = null; return; }
    if (o.lastSt !== undefined && o.lastSt !== st && st > 1) { o.spurt = { from: o.sz, k: null, T: 2.8 }; o.stepCd = 60; } o.lastSt = st;
    const sp = o.spurt, sc_ = o.sz; if (sp) { o.senseCd = Math.max(o.senseCd || 0, 3); o.idle = Math.min(o.idle || 0, 2); g.digAt = Math.max(g.digAt || 0, S.playtime + 3); if (sp.k == null) { sp.w = (sp.w || 0) + dt; if (o.mode === 'mount') o.spurt = null; else if (state.panel || o.mode !== 'follow') { if (sp.step && (sp.w > 12 || o.mode !== 'follow')) { o.spurt = null; o.stepCd = 4; } } else { if (!sp.at) { sp.at = pracSpot(p, 2.1 + sc_ * .26, .7 + sc_ * .16) || o.pos.clone(); sp.w = 0; o.roam = null; } if (Math.hypot(sp.at.x - p.x, sp.at.z - p.z) > 9) { if (sp.step) { o.spurt = null; o.stepCd = 4; } else sp.at = null; } else if (Math.hypot(sp.at.x - o.pos.x, sp.at.z - o.pos.z) < .55 || sp.w > 5) { sp.k = 0; if (sp.step) stepNow(g, sp.step, p); } } } else if (sp.wait > 0) sp.wait -= dt; else { o.yawWant = Math.atan2(p.x - o.pos.x, p.z - o.pos.z) + (sp.rear ? 0 : (sp.side = sp.side || (Math.random() < .5 ? -.75 : .75))); const k0 = sp.k; sp.k += dt / sp.T; if (k0 < .42 && sp.k >= .42) { voice(sp.rear ? 'squawk' : 'trill', sp.rear ? .62 : .85); if (!sp.rear) sfx('fanfare'); sparkle(o.pos, 6); } if (sp.relook && sp.k > .3) { sp.relook = 0; relook(); } if (sp.k >= 1 || o.mode !== 'follow') { if (sp.relook) relook(); o.spurt = null; } }
      if (sp.from) o.sz = o.spurt ? lerp(sp.from, sizeTo(), sp.k == null ? 0 : smooth(.24, .5, sp.k) + Math.sin(clamp((sp.k - .4) / .3) * Math.PI) * .06) : sizeTo(); }
    else o.sz += clamp(to - o.sz, -dt * .1, dt * .1);
     
    if (!st || dp <= 0 || (o.stepCd = (o.stepCd ?? 12) - dp) > 0 || o.spurt) return; const gr = growth(), T_ = g.told = g.told || {}, calm = hero.grounded && !state.panel && !state.zip && !state.ride && !state.falling && o.mode === 'follow' && !o.prac && !(o.greetT > 0) && !o.find && !(hero.mine > .3) && Math.hypot(hero.vel.x, hero.vel.z) < 4 && o.pos.distanceTo(p) < 9 && (!msgUp() || o.stepCd < -20);
    if (!calm) return; const Q = GRIFFIN.steps.filter(q => q.st === st && gr >= q.at && !T_['p_' + q.k]), q = Q.find(q => !q.quiet);
    for (const w of Q) if (w.quiet) T_['p_' + w.k] = 1;
    if (q) { o.spurt = { from: o.sz, k: null, T: 2.8, relook: 1, step: q }; o.stepCd = 45; return; }
    if (st > 2) { const n = rideN(); if (!g.beats) g.beats = n; else if (n > g.beats) { g.beats = n; o.stepCd = 45; Save.dirty = true; o.spurt = { rear: 1, k: null, T: 2.2 }; say(`$N is stronger: ${n} wingbeats now before he has to land, and ${Math.round(rideT())} seconds in the air.`, 6500); return; } }
     
    const home_ = Math.hypot(p.x - HOME.x, p.z - HOME.z); if (home_ > 45) o.reminded = 0; if (st < 3 && gr >= 1 && home_ < 26 && !o.reminded) { o.reminded = 1; o.stepCd = 45; const need = st > 1 ? GRIFFIN.saddleCost : GRIFFIN.harnessCost, w = st > 1 ? 'saddle' : 'harness', miss = Object.keys(need).filter(k => have(k) < need[k]).map(k => { const r = RECIPES.find(r => r.out === k); return `${need[k] - have(k)} more ${ITEMS[k].name.toLowerCase()}${need[k] - have(k) > 1 ? 's' : ''}${r ? ' (smelt ' + Object.keys(r.in).map(i => ITEMS[i].name.toLowerCase()).join(' and ') + ')' : ''}`; });
      say(miss.length ? `$N is big enough for his ${w}. He still needs ${miss.join(' and ')}.` : `$N is big enough for his ${w}, and you have everything for it. Fit it at the nest.`, 8000); } }
   
  const PY = []; let postAt = [1.62, -1.0]; let post = null, postKey = ''; const pointer = PACE ? P_(new T.Mesh(merge([paint(move(new T.ConeGeometry(.095, .24, 4), .24, 0, 0, 0, 0, Math.PI / 2, 1, 1, .4), C('#e6a94c')), paint(move(new T.BoxGeometry(.2, .06, .05), .04, 0, .09), C('#7a4a2e')), paint(move(TOR(.102, .024, 5, 14), 0, 0, 0, Math.PI / 2), C('#7a4a2e')), move(leaf(.24, .085, (u, c) => c.set('#fff5df').lerp(C('#5d4a6e'), smooth(.55, .8, u))), -.06, .0, .05, 0, -1.9, .3)]), MAT.prop), hx, hy, hz) : null; if (pointer) pointer.visible = false;
  function postDraw(g) { const st = g.stage | 0, H = [[0, 1.05]]; for (let k = 1; k <= st; k++) { const Q = stepsOf(k), [lo, hi] = GRIFFIN.paceSize[k]; H.push([1, lo]); Q.forEach((q, i) => { if (k < st || had(q.k)) H.push([0, lerp(lo, hi, .3 * q.at + .7 * (i + 1) / Q.length)]); }); }
    const key = H.length + ':' + st; if (key === postKey) return; postKey = key; const [ax, az] = postAt, gy = main.at(hx + ax, hz + az), top_ = 2.95, wood = C('#e6cfa4'), dark = C('#4a2f22'), parts = [paint(move(CYL(.075, .09, top_, 12), 0, top_ / 2, 0), (v, c) => c.copy(wood).lerp(C('#b98a5e'), .3 + .3 * Math.sin(v.y * 9 + Math.atan2(v.z, v.x) * 3))), paint(move(CYL(.13, .17, .12, 10), 0, .05, 0), stc), paint(blob(2, 0, top_ + .04, 0, .1, .09, .1), C('#e6a94c')), paint(move(TOR(.082, .016, 5, 12), 0, top_ - .07, 0, Math.PI / 2), C('#e6a94c'))];
    for (const [big, s_] of H) { const y = s_ * .56; parts.push(paint(move(TOR(.086 - y * .004, big ? .02 : .013, 5, 16), 0, y, 0, Math.PI / 2), big ? C('#e6a94c') : dark)); if (!big) parts.push(paint(move(new T.BoxGeometry(.15, .034, .04), .0, y, .072), dark)); }
    { const y = GRIFFIN.paceSize[2][1] * .56, sd = C('#96603c'); parts.push(paint(move(CYL(.016, .016, .2, 6), -.12, y, 0, 0, 0, Math.PI / 2), dark), paint(blob(2, -.2, y + .035, 0, .07, .03, .1), sd), paint(blob(1, -.2, y + .075, .085, .03, .035, .022), C('#e6a94c')), paint(blob(1, -.2, y + .065, -.085, .05, .035, .02), C('#5e3824')), ...[-1, 1].map(k => paint(move(new T.BoxGeometry(.012, .13, .035), -.2 + k * .066, y - .035, 0), C('#5e3824')))); }
    if (post) { scene.remove(post); post.geometry.dispose(); } post = P_(new T.Mesh(merge(parts), MAT.prop), hx + ax, gy, hz + az); post.rotation.y = .5; pointer.position.set(hx + ax, gy, hz + az); pointer.userData.y = gy; pointer.rotation.y = .5; pointer.updateMatrix(); }
  function paceLate(R, g, t, dt, play) { const show = !!g.born && !!g.nest && (g.stage | 0) > 0; if (show) { postDraw(g); const y = pointer.userData.y + Math.min(2.8, tall()); pointer.position.y = y; } if (post) post.visible = show; pointer.visible = show;
    const own = !!ST.gLamp && (g.stage | 0) > 2 && !!R.lantern && !(o.roost && o.roost.hung), on = own ? smooth(.25, .6, U.uNight.value) : 0; if (R.lantern) { R.lantern.visible = own; if (own) R.lantern.rotation.set(Math.sin(t * 2.1) * .07 + clamp(o.speed / 20, 0, .3) - R.body.rotation.x, 0, Math.sin(t * 1.7) * .06); } if (own && on > .01) { const f = size() * .42 + 2.2; LAMP.position.set(o.pos.x + Math.sin(o.yaw) * f, o.pos.y + 2, o.pos.z + Math.cos(o.yaw) * f); } LAMP.intensity = on * 34; if (o.mode === 'mount' && hero.light) hero.light.intensity *= .3;   }

   
   
   
  const rideN = () => Math.round(lerp(GRIFFIN.ride.flaps[0], GRIFFIN.ride.flaps[1], growth()) * (top('build', ['strong', 'swift', 'keen']) === 'strong' ? 1.15 : 1)), rideT = () => lerp(GRIFFIN.ride.air[0], GRIFFIN.ride.air[1], growth());
  const seatUp = sc => .478 * sc - .64, dzf = v => Math.abs(v) < .16 ? 0 : Math.sign(v) * (Math.abs(v) - .16) / .84;
  o.rs = 1;  
  function rin() { const k = typeof keys !== 'undefined' ? keys : new Set(), tc = typeof touch !== 'undefined' ? touch : {}; let x = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0) + (tc.mx || 0), y = (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) - (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) + (tc.my || 0), flap = k.has('Space') || !!tc.jump, dive = k.has('ShiftLeft') || k.has('ShiftRight');
    try { for (const gp of navigator.getGamepads ? navigator.getGamepads() : []) if (gp && gp.buttons.length >= 8) { x += dzf(gp.axes[0] || 0); y += dzf(gp.axes[1] || 0); const b = i => gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > .5); flap = flap || b(7) || b(0); dive = dive || b(6); break; } } catch { }
    const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } return { x, y, m: Math.min(1, m), flap, dive }; }
  const NOIN = { x: 0, y: 0, m: 0, flap: false, dive: false };
   
  const inLane = q => { try { return typeof roadN !== 'undefined' && !!roadN.lane && !!roadN.lane(q); } catch { return false; } };
  const rideCeil = () => o.rideCeil ? o.rideCeil() : Math.max(G().top ?? -1e9, typeof safe !== 'undefined' ? safe.y : -1e9) + GRIFFIN.ride.over;
  const windEl = document.createElement('div'); windEl.id = 'gwind'; windEl.style.cssText = 'position:fixed;left:50%;bottom:27%;transform:translateX(-50%);padding:.35em .9em;border-radius:1em;background:rgba(20,24,38,.74);color:#fff;font-weight:600;font-size:15px;letter-spacing:.05em;pointer-events:none;z-index:5;display:none;white-space:nowrap'; document.body.appendChild(windEl); let windTxt = '';
  const rideSt = { id: 'gride', name: 'Riding', x: 0, z: 0, y: 0, r: 5, hidden: () => o.mode !== 'mount' || !o.ride || o.ride.in > 0, prompt: () => o.ride && o.ride.air ? 'Jump clear' : `Climb down from ${nm()}`, use: () => endRide() };
  stations.push(rideSt);
   
  const gearSync = () => { if (!born()) return; const st = G().stage | 0; if (!TRACKS.some(t => t.id === 'griffin')) TRACKS.splice(Math.max(0, TRACKS.findIndex(t => t.id === 'project')), 0, { id: 'griffin', name: 'Griffin' });
    let added = 0; for (const q of GRIFFIN.gear) if (q.stage <= st && !(q.step && !had(q.step)) && !UPGRADES.some(u => u.id === q.id)) { UPGRADES.push({ id: q.id, track: 'griffin', name: q.name, desc: q.desc, mats: q.mats, fx: q.fx, ...(q.needs ? { needs: q.needs } : {}) }); added++; }
    if (added) { computeStats(); const k = 'gear' + st; if (!(G().told || {})[k] && !GRIFFIN.gear.filter(q => q.stage <= st).every(q => owned(q.id))) once(k, st ? 'New gear for $N can now be made at the workbench, under Griffin.' : 'The workbench has a new page, Griffin: gear you can make for $N.', 6000); } };
  { const stats0 = computeStats; computeStats = function () { stats0(); if (ST.gBags && born() && !G().stay && (G().stage | 0) > 1) ST.packCap += ST.gBags; }; }
  let gearT = 0, stayWas = null; tick.push((t, dt) => { if (!S || (gearT -= dt) > 0) return; gearT = 1; gearSync(); const st = born() ? !!G().stay : null; if (st !== stayWas) { stayWas = st; if (ST.gBags) computeStats(); } });
   
   
  let shortC = null, shortT = -1;
  function shortOf() { if (!born() || !G().regalia) return null; if (S.playtime - shortT < 5 && shortT <= S.playtime) return shortC; shortT = S.playtime; shortC = null;
    try { const u = nextGoal(); if (!u) return null; const need = new Set(), walk_ = (k, n, d) => { if (d > 4 || have(k) >= n) return; need.add(k); const r = RECIPES.find(q => q.out === k); if (r) for (const i in r.in) walk_(i, r.in[i] * (n - have(k)), d + 1); }; for (const k in u.mats || {}) walk_(k, u.mats[k], 0); if (need.size) { need.for = u.name; shortC = need; } } catch { } return shortC; }
  o.regalia = { name: "The builders' regalia", line: 'Sunbrass the builders made for the griffins that flew with them: he wears it from now on, and he has the builder\'s eye for whatever your next piece of work still lacks.', showTime: 4.5,
    has: () => !!(S && S.griffin && S.griffin.regalia), grant() { const g = G(); if (g.regalia) return false; g.regalia = 1; g.regalOff = 0; shortT = -1; Save.tick('big'); return true; },
    show(k) { o.showK = k == null || k >= 1 ? (o.showK != null ? 1 : null) : Math.max(0, k); } };
  function whistle(g, p) { sfx('zip', 1.9, .3); g.stay = 0; o.roam = null; o.workT = 0; o.find = null; o.act = null; o.idle = 0; const d = o.pos.distanceTo(p), fl = g.stage | 0;
    if (d > 22) { const a = hero.yaw + Math.PI + .5, x = p.x + Math.sin(a) * 9, z = p.z + Math.cos(a) * 9, gy = groundAt(x, z, p.y + 3); o.pos.set(x, fl ? p.y + 4 : gy > -1000 ? gy : p.y, z); o.vel && o.vel.set(0, 0, 0); }
    o.mode = fl ? 'fly' : 'follow'; o.flyTo = null; o.greetT = 2; o.quietTill = 0; voice('trill'); Save.dirty = true; }
  function tryMount(g, p) { if (state.zip || state.skiff || state.launch || state.falling || state.panel || o.carry || !rig || o.mode === 'hop') return false; const air = !hero.grounded;
    if (!air && (g.stay || ['nest', 'nap', 'perch'].includes(o.mode))) { if (!(o.callMount > 0)) { whistle(g, p); o.callMount = 9; } return false; } if (o.mode === 'nest') return false;
    if (air && inLane(p)) { voice('ask'); say('$N will not come under you here. The air is pouring downward.', 3500); return false; }
    if (air ? hero.glide < .5 : o.pos.distanceTo(p) > 16) { if (!air && !(o.callMount > 0)) { whistle(g, p); o.callMount = 9; say('You call, and $N comes for you.', 3000); } return false; }
    if (o.fetch) dropFetch(); o.ride = { in: .5, T: .5, from: o.pos.clone(), at: p.clone(), air: air ? 1 : 0, h: hero.yaw, s: air ? Math.max(8, Math.hypot(hero.vel.x, hero.vel.z)) : 0, vy: air ? Math.max(hero.vel.y, -3) : 0, v: V3(), bank: 0, fc: .35, bt: 9, wb: 0, zoom: 0, dive: 0, dy: 0, pt: S.playtime, flapWas: true };
    o.mode = 'mount'; o.act = ''; o.flyTo = null; state.ride = true; if (frOn()) { frQuiet(1); frOurs.clear(); const up = g.first > 0; g.first = 1; (g.told = g.told || {}).ride = 1; o.rs = 1; Save.dirty = true; o.ride.f1 = 1; if (!air && !up) frMount(p, o.ride); if (!o.ride.q) { voice('trill', .85); if (!air) fsay(state.pad ? 'Press RT and $N takes off.' : 'Press Space and $N takes off.', 5000); } return true; } voice('trill', .85); once('ride', air ? '$N swings in under you and you drop into the saddle. RT beats his wings and costs him wind; LT dives. Watch his wind: when he is spent he can only come down.' : (state.pad ? 'You are up. Steer with the stick. A or RT takes off, and every wingbeat costs him wind. LT dives. X to climb down.' : 'You are up. Steer as you walk. Space takes off, and every wingbeat costs him wind. Shift dives. F to climb down.'), 12000); return true; }
  function endRide(why) { const r = o.ride; if (!r) return; for (const m of reins) m.visible = false; const p = hero.pos, sc = size(); state.ride = false; o.ride = null; windEl.style.display = 'none'; rvHide(false); hero.root.rotation.set(0, hero.yaw, 0);
    if (r.air) { hero.vel.set(Math.sin(r.h) * r.s * .8, why === 'buck' ? 0 : 4, Math.cos(r.h) * r.s * .8); hero.grounded = false; o.mode = 'fly'; o.flyTo = null; o.fv.copy(hero.vel); if (why === 'buck') say('$N cannot hold you both up any longer. Open your wings!', 5000); }
    else { if (PACE && had('rear') && !(o.rearCd > S.playtime) && !why) { o.rearCd = S.playtime + 45; o.spurt = { rear: 1, k: null, T: 2.4 }; } let ok = false; for (const da of [1.57, -1.57, 3.14, 0]) { const x = o.pos.x + Math.sin(r.h + da) * (.3 * sc + .7), z = o.pos.z + Math.cos(r.h + da) * (.3 * sc + .7), gy = onGround(x, z, o.pos.y); if (gy !== null) { p.set(x, gy, z); ok = true; break; } } if (!ok) p.copy(o.pos); hero.vel.set(0, 0, 0); hero.grounded = true; o.mode = 'follow'; o.speed = 0; }
    Save.dirty = true; UI.bump(); }
   
  function ridePre(dt) { o.ours = 1; try { ridePre0(dt); } finally { o.ours = 0; } }
  function ridePre0(dt) { const r = o.ride, p = hero.pos, RD = GRIFFIN.ride, sc = size(), g = G();
    if (!state.play || state.falling || state.zip || state.skiff || state.launch || !rig) { if (r.air && state.play && !state.falling) return endRide(); state.ride = false; o.ride = null; for (const m of reins) m.visible = false; windEl.style.display = 'none'; rvHide(false); hero.root.rotation.set(0, hero.yaw, 0); o.mode = 'follow'; return; }
    const adv = S.playtime !== r.pt; r.pt = S.playtime; if (!adv) dt = 0; const I0 = adv && !state.panel ? rin() : NOIN, I = r.show > 0 && !r.air ? { ...NOIN, flap: I0.flap } : I0, N = rideN(), cost = 1 / N, flapHit = I.flap && !r.flapWas; r.flapWas = I.flap;
    if (r.in > 0) { r.in -= dt; if (r.q) return frRise(r, p, sc, dt); const k = 1 - clamp(r.in / r.T), e = smooth(0, 1, k); tmp.copy(r.at); if (r.air) tmp.y -= seatUp(sc); o.pos.lerpVectors(r.from, tmp, e); o.pos.y += Math.sin(k * Math.PI) * .5; p.copy(r.at); if (!r.air) p.y += seatUp(sc) * smooth(.45, 1, k); hero.vel.set(0, 0, 0); hero.glide = 0; hero.wantGlide = false; hero.grounded = false; o.yaw = o.yawWant = r.h; r.bt = 9; return; }
    const cy = Math.cos(state.camYaw), sy = Math.sin(state.camYaw), wx = I.x * cy + I.y * sy, wz = -I.x * sy + I.y * cy; r.bt += dt; r.fc -= dt; r.landed = Math.max(0, (r.landed || 0) - dt); if (r.look > 0) { r.look -= dt; if (I.m > .15 || r.air) r.look = 0; } if (r.show > 0) { if (flapHit || r.air) { r.show = .001; } frShow(r, dt); } else if (r.say2 > 0 && (r.say2 -= dt) <= 0) fsay(state.pad ? 'X climbs down. On the ground he gets his wind back.' : 'F climbs down. On the ground he gets his wind back.', 7000), r.say2 = 0, frQuiet(0);
    if (r.home) frHome(r, dt);
    else if (!r.air) {  
      { const gs = RD.ground * lerp(.45, 1, smooth(.5, .8, I.m)), acc = Math.hypot(r.v.x, r.v.z) > 4.5 ? 2.6 : 6; r.v.x = ease(r.v.x, wx * gs, I.m > .15 ? acc : 7, dt); r.v.z = ease(r.v.z, wz * gs, I.m > .15 ? acc : 7, dt); r.still = Math.hypot(r.v.x, r.v.z) < .3 ? (r.still || 0) + dt : 0; } r.v.y = 0; const hs = Math.hypot(r.v.x, r.v.z); if (hs > .4) r.h += wrap(Math.atan2(r.v.x, r.v.z) - r.h) * (1 - Math.exp(-7 * dt));
      let nx = o.pos.x + r.v.x * dt, nz = o.pos.z + r.v.z * dt; for (const c of colliders) { const cx = nx - c.x, cz = nz - c.z, rr = c.r + .2 * sc, q = Math.hypot(cx, cz); if (q < rr && o.pos.y < c.y1 && o.pos.y > c.y0 - 1) { const f = rr / Math.max(q, .001); nx = c.x + cx * f; nz = c.z + cz * f; } }
      { const mvd = dt > 0 ? Math.hypot(nx - o.pos.x, nz - o.pos.z) / dt : hs; if (hs > 1 && mvd < hs * .25) { const k = Math.max(.3, mvd / hs); r.v.x *= k; r.v.z *= k; } }  
      const gy = groundAt(nx, nz, o.pos.y + 1.2); if (gy > -1e3 && o.pos.y - gy < 1.8) o.pos.set(nx, gy, nz); else if (hs > 2) { o.pos.set(nx, o.pos.y, nz); r.air = 1; r.s = Math.max(hs, 9); r.vy = 0; r.bt = 0; r.fc = .5; voice('chirp', .9); }   else { r.v.x = r.v.z = 0; }
      { const hs2 = Math.hypot(r.v.x, r.v.z); o.speed = hs2; gaitStep(hs2 * .62, dt); } r.bank = 0; r.s = hs; r.vy = 0; r.dive = 0; r.zoom = 0; if (adv) o.rs = Math.min(1, o.rs + dt / (RD.regain * (ST.gTack ? .667 : 1)));
      if (flapHit && r.fc <= 0 && !r.air) { if (o.rs >= cost) { r.air = 1; r.vy = 6.6; r.s = Math.max(hs, 7); o.rs -= cost; r.bt = 0; r.fc = .55; voice('chirp', .8); sfx('zip', .7, .5); } else { r.fc = 1.2; voice('ask'); say('$N is still getting his wind back.', 2500); } } }
    else {  
      const gr = growth(), C = lerp(RD.cruise[0], RD.cruise[1], gr) + (top('build', ['strong', 'swift', 'keen']) === 'swift' ? 1.5 : 0), spent = o.rs <= 0, T_ = rideT(), top_ = rideCeil();
      if (I.m > .15 && !(r.settle && Math.abs(wrap(Math.atan2(wx, wz) - r.h)) > 2)) { const d = wrap(Math.atan2(wx, wz) - r.h), rate = (r.dive ? 1.1 : 1.9) * dt; r.h += clamp(d, -rate, rate); r.bank = ease(r.bank, clamp(-d * 1.2, -.62, .62), 4, dt); } else r.bank = ease(r.bank, 0, 3, dt);
      const lane = inLane(o.pos); if (lane && !r.lane) { voice('squawk'); say('The air is pouring downward here. $N cannot beat against it: turn back or come down.', 5000); } r.lane = lane;
      const dv = I.dive ? 1 : 0; if (dv && !r.dive) { r.dy = o.pos.y; r.zoom = 0; voice('chirp', 1.2); } if (!dv && r.dive) r.zoom = clamp((r.dy - o.pos.y) * .3, 0, 8); r.dive = dv;  
      const set_ = rvSettle(r, I, wx, wz, dt); if (set_) { r.s = ease(r.s, set_.v, 2.6, dt); r.zoom = 0; } else r.s = ease(r.s, dv ? C * 1.55 : C * (I.m > .15 ? 1 : .62), dv ? 1.3 : .7, dt); const sink = set_ ? set_.sink : dv ? 13 : lane ? 9 : spent ? 6.5 : lerp(2.4, .8, clamp(r.s / C));
      if (lane) r.zoom = 0; if (r.zoom > 0 && !dv) { r.vy = ease(r.vy, 6, 4, dt); r.zoom -= Math.max(r.vy, 1) * dt; } else r.vy = ease(r.vy, -sink, r.vy > -sink ? 1.6 : 3.2, dt);
      if (I.flap && r.fc <= 0 && !dv) { if (lane) { r.fc = .8; } else if (o.rs < cost) { r.fc = 1.5; if (flapHit && !r.f1) { voice('ask'); say('$N has no wind left. He can only come down now: find somewhere to land.', 4000); } } else if (o.pos.y >= top_) { r.fc = 1.2; if ((flapHit && !r.f1) || !r.thin) { r.thin = 1; voice('ask'); say('$N will not climb any higher. The air up here is strange to him: he only goes a little above the highest ground you have stood on.', 6000); } }
        else { r.vy = Math.min(Math.max(r.vy, -1) + RD.up, RD.up + 1.2); o.rs = Math.max(0, o.rs - cost); r.fc = .6; r.bt = 0; r.zoom = 0; sfx('zip', .55, .35); if (o.rs <= 0 && !r.f1) say('That was the last of his wind. $N can only come down now.', 4500); else if (o.rs < cost * 2.5 && !r.warned) { r.warned = 1; voice('ask'); say('$N is tiring. Look for somewhere to land.', 4000); } } }
      if (adv) { const was = o.rs; o.rs = Math.max(0, o.rs - dt / T_); if (was > 0 && o.rs <= 0 && !r.f1) { voice('ask'); say('$N is spent. He can only come down now: find somewhere to land.', 5000); } } if (o.pos.y > top_ && r.vy > 0) r.vy = ease(r.vy, 0, 5, dt);
      let nx = o.pos.x + Math.sin(r.h) * r.s * dt, nz = o.pos.z + Math.cos(r.h) * r.s * dt, ny = o.pos.y + r.vy * dt;
      for (const c of colliders) { const cx = nx - c.x, cz = nz - c.z, rr = c.r + .25 * sc, q = Math.hypot(cx, cz); if (q < rr && ny < c.y1 + .2 && ny > c.y0 - 1.2) { const f = rr / Math.max(q, .001); nx = c.x + cx * f; nz = c.z + cz * f; } }
      if (groundAt(nx, nz, ny + .8) < -1e3) for (const i of islands) { const dx = nx - i.x, dz = nz - i.z, rd = Math.hypot(dx, dz); if (rd > i.R * 1.35 || ny > i.y + 1 || ny < i.y - i.R * .9) continue; const lim = i.outline(Math.atan2(dz, dx)) * (1.16 + .02 * (ny - i.y) / i.R) + .9; if (rd < lim) { const q = (lim - rd) / Math.max(rd, .01); nx += dx * q; nz += dz * q; r.s = Math.min(r.s, 6); } }  
      const gy = groundAt(nx, nz, ny + 1.4); if (gy > ny + .7 && groundAt(o.pos.x, o.pos.z, ny + 1.4) <= ny + .7) { nx = o.pos.x; nz = o.pos.z; r.s *= .4; }  
      else if (gy > -1e3 && ny <= gy + .04 && r.vy <= .6) { ny = gy; r.air = 0; r.v.set(Math.sin(r.h) * Math.min(r.s, RD.ground), 0, Math.cos(r.h) * Math.min(r.s, RD.ground)); r.landed = .3; o.land = .25; r.warned = 0; r.thin = 0; r.fc = .4; sfx('drop', .6); hero.squashV = -2.5; if (typeof safe !== 'undefined' && [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]].every(q => Math.abs(groundAt(nx + q[0], nz + q[1], ny + 2) - ny) < 1.6)) safe.set(nx, ny, nz); if (r.f1) frLanded(r); if (spent && !r.show) say('$N comes down hard and stands with his wings hanging. Give him a moment.', 4500); grow(.5); }
      r.flare = ease(r.flare || 0, r.air && r.vy < -1 && !dv && gy > -1e3 && ny - gy < (r.settle ? 6 : 3.2) ? 1 : 0, 7, dt);
      o.pos.set(nx, ny, nz); o.speed = 0; if (r.f1 && r.air) frAir(r, dt, gy); if (ny < RD.floor && !r.home) return endRide('buck');
      r.wb = r.bt < .56 ? Math.cos(r.bt / .56 * Math.PI * 2) : Math.sin(o.t * 2.2) * .5; o.fpW = clamp(-r.vy / (r.s + 4) * 1.25, -.45, .95);
      if (adv && (o.rideG = (o.rideG || 0) + dt) > 30) { o.rideG = 0; grow(1); tally('temper', 'bold', .5); } }
     
    const su = seatUp(sc); p.set(o.pos.x - Math.sin(r.h) * .035 * sc, o.pos.y + su, o.pos.z - Math.cos(r.h) * .035 * sc); hero.yaw = r.h; if (r.air) hero.vel.set(Math.sin(r.h) * r.s, 0, Math.cos(r.h) * r.s); else hero.vel.set(r.v.x, 0, r.v.z); hero.grounded = false; hero.glide = 0; hero.wantGlide = false; hero.dive = 0; o.yaw = o.yawWant = r.h; o.fv.copy(hero.vel); o.fv.y = r.vy;
    rideSt.x = p.x; rideSt.z = p.z; rideSt.y = p.y; rvHud(r, dt, cost); const n = Math.floor(o.rs / cost + .02), txt = `${nm()} · wind ${'▰'.repeat(n)}${'▱'.repeat(Math.max(0, N - n))}${o.rs <= 0 ? ' · spent, land' : !r.air && o.rs < 1 ? ' · resting' : ''}`; if (txt !== windTxt) { windTxt = txt; if (RV) { windEl.textContent = ''; const a = document.createElement('small'); a.textContent = nm(); windEl.append(a, txt.slice(txt.indexOf('· wind ') + 7)); } else windEl.textContent = txt; } windEl.style.display = state.panel ? 'none' : ''; }
   
  const reins = [0, 1].map(() => { const m = new T.Mesh(move(CYL(.012, .012, 1, 5), 0, .5, 0), new T.MeshBasicMaterial({ color: '#5e3824' })); m.visible = false; m.frustumCulled = false; scene.add(m); return m; }), UPY = V3(0, 1, 0), rA = V3(), rB = V3();
  function ridePost() { for (const m of reins) m.visible = false; const r = o.ride; if (!r || !rig || !rig.saddle || (r.in > .2 && !r.q)) return; const fr = r.q && r.in > 0, was = fr ? frSnap() : null, rp = fr ? hero.root.position.clone() : null, rq = fr ? hero.root.quaternion.clone() : null; const sc = size(); rig.root.updateMatrixWorld(true); rig.saddle.getWorldPosition(tmp); hero.root.quaternion.copy(rig.root.quaternion); tmp2.set(0, .14 * sc - .7, 0).applyQuaternion(rig.root.quaternion); hero.root.position.copy(tmp).add(tmp2); if (r.show > 0) { hero.root.quaternion.multiply(sadQ.setFromAxisAngle(sadA.set(1, 0, 0), rig.body.rotation.x * .75)); tmp2.set(0, .14 * sc - .7, 0).applyQuaternion(hero.root.quaternion); hero.root.position.copy(tmp).add(tmp2); }
    const lean = r.air ? .22 + r.dive * .4 + clamp(r.s / 30, 0, .2) : .1 + clamp(o.speed / 8, 0, .15), beat = r.air && r.bt < .56 ? Math.sin(r.bt / .56 * Math.PI) * .08 : 0;
    for (const [L, sd] of [[hero.lL, 1], [hero.lR, -1]]) { L.rotation.set(-1.05 - lean * .3, 0, sd * .62); L.low.rotation.x = 1.25; L.foot.rotation.x = .25; }
    for (const [A, sd] of [[hero.aL, 1], [hero.aR, -1]]) { A.rotation.set(-.85 - lean * .5 + (RV ? beat * 1.6 - (r.bank || 0) * sd * .16 : 0), 0, -sd * .12); if (A.low) A.low.rotation.x = -.55 - (RV ? beat * 1.8 : 0); }
    hero.torso.rotation.set(lean + beat - (r.flare || 0) * .25, 0, r.air ? -r.bank * .22 : 0); hero.hips.rotation.set(0, 0, 0); if (hero.pick) hero.pick.visible = false; if (fr) { frSeat(r, was, rp, rq); if (r.up < .86) return; } hero.root.updateMatrixWorld(true);
    [[hero.aL, 1], [hero.aR, -1]].forEach(([A, sd], i) => { const m = reins[i], hand = A.low || A; rA.set(0, A.low ? -.2 : -.42, .02); hand.localToWorld(rA); rB.set(sd * .05, .028, .135); rig.head.localToWorld(rB); tmp.subVectors(rB, rA); const L = tmp.length(); if (L < .05 || L > 12) return; m.position.copy(rA); m.quaternion.setFromUnitVectors(UPY, tmp.multiplyScalar(1 / L)); m.scale.set(sc * .5, L, sc * .5); m.visible = true; }); }
   




  const FR = !!(window.HELD && window.HELD.firstride), FRT = { rise: 1.4, breath: 66, left: .14, show: 2.5 };
  const frOn = () => { const g = S && S.griffin; return FR && !!g && !!g.born && (g.stage | 0) > 2 && (g.first == null ? !(g.told || {}).ride : g.first < 2); };
  if (FR) document.head.insertAdjacentHTML('beforeend', '<style>#prompt,#goal,#guide{transition:opacity .4s}body.firstride #prompt,body.firstride #goal,body.firstride #guide,body.saddling #hud{opacity:0!important}#hud{transition:opacity .4s}body.saddling #qtoasts>div:not(.urg),body.frmute #qtoasts>div:not(.urg){opacity:0!important}</style>');
   
  const frHeld = [], frOurs = new Set(), FRPASS = /picture|3D graphics|not saved|save failed|could not (?:save|start|load)|retrying|^You fell/i; let frHush = 0, frWrapped = 0, frOut = 0, frMute = false;
  const frKeep = (text, ms) => { if (!frHeld.some(h => h[0] === text)) frHeld.push([text, ms]); };
  const fsay = (text, ms = 7000) => { text = text.replace(/\$N/g, nm()); frOurs.add(text); toast(text, ms); };
  function frQuiet(on) { if (on && !frWrapped) { frWrapped = 1; const t0 = toast; toast = function (text, ms) { text = String(text); if (frHush && !o.ours && !frOurs.has(text) && !FRPASS.test(text)) return frKeep(text, ms); return t0(text, ms); };
      const mc = moveCamera; moveCamera = function (dt, t) { frCam(mc, dt, t); }; }
    if (frHush && !on) frOut = 9; frHush = on; document.body.classList.toggle('firstride', !!on); document.body.classList.toggle('saddling', on === 2); }
  tick.push((t, dt) => { if (!frWrapped) return; { const w = frHush && window.QOL_MSG ? QOL_MSG.now : '', mute = !!w && ![...frOurs].some(x => x.includes(w)); if (mute !== frMute) document.body.classList.toggle('frmute', frMute = mute); } if (frHush) { const q = window.QOL_MSG && QOL_MSG.queue; if (q) for (let i = q.length - 1; i >= 0; i--) if (!frOurs.has(q[i].text) && !FRPASS.test(q[i].text)) { const m = q.splice(i, 1)[0]; frKeep(m.text, m.ms); }
      if (!o.sad && !o.sadWant && !o.ride) frQuiet(0); }
    else if (frHeld.length && !state.panel && (frOut -= dt) <= 0) { frOut = 1.5; const m = frHeld.shift(); toast(m[0], m[1]); } });
  let frBtn = [], frCamD = 1;  
  function frPress(first) { let any = false, now = []; try { for (const gp of navigator.getGamepads ? navigator.getGamepads() : []) if (gp && gp.buttons.length >= 8) { now = gp.buttons.map(b => b.pressed || b.value > .5); if (!first) { any = now.some((v, i) => v && !frBtn[i]); if (gp.axes.some(a => Math.abs(a) > .45)) any = true; } break; } } catch { }
    if (!first) { if (typeof keys !== 'undefined') for (const k of keys) if (!frBtn.keys || !frBtn.keys.has(k)) any = true; if (typeof touch !== 'undefined' && (touch.jump || Math.hypot(touch.mx || 0, touch.my || 0) > .3)) any = true; }
    const ks = first && typeof keys !== 'undefined' ? new Set(keys) : new Set([...(frBtn.keys || [])].filter(k => typeof keys !== 'undefined' && keys.has(k))); frBtn = now; frBtn.keys = ks; return any; }

   
  const SADT = { come: 1.05, down: 1.5, lift: 1.6, on: 2.4, buckle: 3.2, up: 3.75, shake: 4.3, end: 4.9 };
  const sadA = V3(), sadB = V3(), sadQ = new T.Quaternion(), sadQ2 = new T.Quaternion(), sadC = V3(), sadL = V3();
  function sadPlan(p, cy0 = state.camYaw, offs = [0, 1.3, 2.6, 3.8]) { const sc = size(), D = .2 * sc + .34, L = .36 * sc, sTo = sizeTo(), R_ = 1.12 * sTo + .4; let best = null;
    const flat = (x, z, y, r) => { const q = onGround(x, z, y); return q !== null && Math.abs(q - y) < .4 && !colliders.some(c => y < c.y1 && y + 1.2 > c.y0 && Math.hypot(c.x - x, c.z - z) < c.r + r); };
    const see = (cx, cy, cz, tx, ty, tz) => { for (let i = 0; i <= 9; i++) { const k = i / 9, x = lerp(cx, tx, k), y = lerp(cy, ty, k), z = lerp(cz, tz, k); if (k < .8) for (const c of colliders) if (y > c.y0 && y < c.y1 && Math.hypot(x - c.x, z - c.z) < c.r + .3) return false; for (const c of canopies) if (Math.hypot(x - c.x, y - c.y, z - c.z) < c.r + .2) return false; if (k < .7 && groundAt(x, z, y + 1) > y - .3) return false; } return true; };
    for (const off of offs) { for (let m = 0; m < (off ? 8 : 1); m++) { const hx_ = p.x + Math.sin(m * .785) * off, hz_ = p.z + Math.cos(m * .785) * off; if (off && !flat(hx_, hz_, p.y, .35)) continue; const y = off ? onGround(hx_, hz_, p.y) : p.y;
        for (let i = 0; i < 12; i++) { const a = i * .5236, sx0 = hx_ + Math.sin(a) * D, sz0 = hz_ + Math.cos(a) * D; if (!flat(sx0, sz0, y, .55)) continue;  
          for (const s of [1, -1]) { const h = a + s * 1.5708, fx = Math.sin(h), fz = Math.cos(h), sx = sx0 + fx * .12 * sc, sz = sz0 + fz * .12 * sc; if (!flat(sx + fx * L, sz + fz * L, y, .35) || !flat(sx - fx * L, sz - fz * L, y, .35)) continue;
            for (const [bk, al, w] of [[.3, .95, 0], [.8, .6, .5], [.5, -.87, 1.2]]) { const ca = Math.atan2(-Math.sin(a) * bk + fx * al, -Math.cos(a) * bk + fz * al), cx = sx + Math.sin(ca) * R_, cz = sz + Math.cos(ca) * R_, cy = y + 3.7, sco = Math.abs(wrap(ca - cy0)) + off * .5 + w; if ((best && sco >= best.sco) || !see(cx, cy, cz, sx, y + 1.3, sz)) continue; best = { sco, hx: hx_, hz: hz_, hy: y, a, sx, sz, sy: onGround(sx, sz, y), h, s, cx, cy, cz }; } } } } if (best) return best; } return best; }
   
  const SADST = [[4, 14, .6], [6, 18, 3], [4, 14, 3.4], [6, 18, .4]];
  function sadStage(p) { if (Math.hypot(p.x - hx, p.z - hz) > 30 || Math.abs(p.y - hy) > 6) return null; for (const [x, z, y] of SADST) { const gy = groundAt(x, z, hy + 6); if (gy < -1e3) continue; const q = sadPlan(V3(x, gy, z), y, [0, 1.3]); if (q) return q; } return null; }
  function sadGo(p, g) { const st = sadStage(p), q = st || sadPlan(p); if (!q) return sadEnd(); if (st) { p.set(q.hx, q.hy, q.hz); hero.yaw = q.a; hero.vel.set(0, 0, 0); look.copy(p); state.fade = 0; state.camYaw = Math.atan2(q.cx - q.sx, q.cz - q.sz); state.camPitch = .25; if (typeof safe !== 'undefined') safe.copy(p); } const f = o.pos, fx = Math.sin(q.h), fz = Math.cos(q.h), near = ['follow', 'nap', 'point', 'watch', 'nest'].includes(o.mode) && !o.perched && Math.abs(f.y - q.sy) < .8 && Math.hypot(f.x - q.sx, f.z - q.sz) < 5 && Math.hypot(f.x - q.hx, f.z - q.hz) > .9;
    if (o.prac) pracEnd(); if (o.fetch) dropFetch(); o.spurt = null; o.act = ''; o.roam = null; o.find = null; o.callMount = 0; o.greetT = 0; o.perched = 0; mound.visible = false; const from = V3(f.x, f.y, f.z); let yaw0 = o.yaw;
    if (!near) { from.set(q.sx, q.sy, q.sz); for (const d of [4.5, 3.2, 2]) { const x = q.sx - fx * d, z = q.sz - fz * d, y = onGround(x, z, q.sy); if (y !== null && !colliders.some(c => y < c.y1 && y > c.y0 - 1 && Math.hypot(c.x - x, c.z - z) < c.r + .5)) { from.set(x, y, z); break; } } yaw0 = q.h; }  
    o.sad = { ...q, t: 0, from, yaw0, h0: hero.yaw, p0: p.clone(), sz0: o.sz || size(), stay: g.stay, mid: V3(q.sx - fx * 1.6, q.sy, q.sz - fz * 1.6), pt: S.playtime, cam: 0 }; o.sadWant = null; o.mode = 'first'; o.flyTo = null; g.stay = 0; frPress(1); voice('chirp', .9); }
  function sadEnd() { const s = o.sad, g = G(); o.sad = null; o.sadWant = null; if (rig && rig.saddle) { rig.saddle.position.set(...rig.saddle.userData.home); rig.saddle.quaternion.identity(); } o.sz = sizeTo(); if (s) { g.stay = s.stay; o.mode = 'follow'; o.pos.set(s.sx, s.sy, s.sz); o.yaw = o.yawWant = s.h; o.speed = 0; hero.pos.set(s.hx, s.hy, s.hz); hero.yaw = s.a; o.sadOut = { k: 1, T: s.t < SADT.end - .05 ? .3 : 1, s }; }
    o.pracCd = 25; o.idle = 0; o.greetT = 0; o.nextAct = 6; o.frRest = 6; o.stepCd = Math.max(o.stepCd || 0, 20); frOurs.clear(); frQuiet(0); const t = state.pad ? 'Press left on the D-pad beside $N to climb on.' : 'Press V beside $N to climb on.'; fsay(t, 9000); }
  function sadPre(dt) { const p = hero.pos, g = G(); if (o.sadWant) { const w = o.sadWant; if (!state.play || state.panel || dt <= 0) return; if (!hero.grounded || state.zip || state.skiff || state.falling || state.launch || o.carry || o.mode === 'hop') { if ((w.t += dt) > 4) sadEnd(); return; } return sadGo(p, g); }
    const s = o.sad; if (!s) return; if (!state.play || state.falling || !hero.grounded || state.zip || state.skiff || state.panel || frPress()) return sadEnd(); const t0 = s.t; s.t += dt; const t = s.t, hit = k => t0 < k && t >= k; if (t >= SADT.end) return sadEnd();
    const e = smooth(0, 1, t / SADT.come), u = 1 - e; o.pos.set(u * u * s.from.x + 2 * u * e * s.mid.x + e * e * s.sx, lerp(s.from.y, s.sy, e), u * u * s.from.z + 2 * u * e * s.mid.z + e * e * s.sz); { const gy = onGround(o.pos.x, o.pos.z, o.pos.y); if (gy !== null) o.pos.y = gy; } const v = t < SADT.come ? s.from.distanceTo(sadA.set(s.sx, s.sy, s.sz)) / SADT.come * 6 * (t / SADT.come) * (1 - t / SADT.come) / 1 : 0; o.speed = v * .8; gaitStep(o.speed, dt);
    { const dx = 2 * u * (s.mid.x - s.from.x) + 2 * e * (s.sx - s.mid.x), dz = 2 * u * (s.mid.z - s.from.z) + 2 * e * (s.sz - s.mid.z), go = e < .8 && Math.hypot(dx, dz) > .4 ? Math.atan2(dx, dz) : s.h; o.yawWant = go; if (t > SADT.come) o.yaw += wrap(s.h - o.yaw) * (1 - Math.exp(-14 * dt)); }
    const w = smooth(0, .5, t); p.set(lerp(s.p0.x, s.hx, w), lerp(s.p0.y, s.hy, w), lerp(s.p0.z, s.hz, w)); hero.vel.set(0, 0, 0); hero.yaw = s.h0 + wrap(s.a - s.h0) * w; o.sz = lerp(s.sz0, sizeTo(), smooth(SADT.buckle, SADT.up + .2, t));
    if (hit(SADT.lift)) sfx('step'); if (hit(SADT.on)) sfx('drop', .8, .8); if (hit(2.66) || hit(2.98)) sfx('clink', .55); if (hit(SADT.up)) voice('purr'); if (hit(SADT.shake + .1)) { voice('trill', .85); sfx('fanfare'); sparkle(sadA.set(o.pos.x, o.pos.y + .3 * size(), o.pos.z), 5); } }
   
  const sadPose = t => { const kn = smooth(SADT.come - .1, SADT.down, t) * (1 - smooth(SADT.buckle, SADT.up, t)), sh = smooth(SADT.up, SADT.up + .12, t) * (1 - smooth(SADT.shake - .1, SADT.shake + .1, t)), put = smooth(SADT.on - .06, SADT.on + .06, t) * (1 - smooth(SADT.on + .1, SADT.on + .4, t)), look_ = t > SADT.shake || (t > SADT.down && t < SADT.on - .2), bk = t > SADT.on + .2 && t < SADT.buckle;
    return { kneel: kn, crouch: .6 * kn + .5 * put, wing: Math.max(.3 * kn, sh * .5), shk: sh, puff: sh * .8, tailUp: t > SADT.up ? .9 : .6, look: look_, headYaw: bk ? 1.2 : 0, headPit: bk ? .25 : t > SADT.shake ? .75 : look_ ? .35 : 0, headTilt: t > SADT.shake + .15 ? .22 : 0, eyeShut: put * .8 + sh, beakOpen: t > SADT.shake + .1 && t < SADT.shake + .4 ? .5 : 0, earBack: put * .6 }; };
   
  function sadPost() { const s = o.sad; if (!s || !rig || !rig.saddle) return; const t = s.t, q = rig.saddle, side = wrap(s.h - s.a) > 0 ? 1 : -1, e = smooth(SADT.lift, SADT.on, t), hold = 1 - e; hero.root.updateMatrixWorld(true); rig.root.updateMatrixWorld(true);
    if (e < 1) { sadA.set(0, .82 + .03 * Math.sin(t * 7) * (t < SADT.come ? 1 : .3), .5); hero.root.localToWorld(sadA); q.parent.localToWorld(sadB.set(...q.userData.home)); sadA.lerp(sadB, e); sadA.y += Math.sin(e * Math.PI) * .42; q.parent.worldToLocal(sadA); q.position.copy(sadA); q.parent.getWorldQuaternion(sadQ).invert(); sadQ2.setFromAxisAngle(UP, s.h); sadQ.multiply(sadQ2); q.quaternion.copy(sadQ).slerp(sadQ2.identity(), e); }
    else { q.position.set(...q.userData.home); q.quaternion.identity(); const tug = t < SADT.buckle ? Math.max(0, Math.sin((t - SADT.on) / .32 * Math.PI)) : 0; q.position.y -= tug * .006; }
    rig.root.updateMatrixWorld(true); const reach = smooth(0, .25, t) * (1 - smooth(SADT.buckle, SADT.buckle + .35, t)), bk = smooth(SADT.on, SADT.on + .2, t) * (1 - smooth(SADT.buckle - .05, SADT.buckle + .2, t)), lift = Math.sin(clamp((t - SADT.lift) / (SADT.on - SADT.lift)) * Math.PI), pull = bk * Math.max(0, Math.sin((t - SADT.on) / .32 * Math.PI)); if (hero.pick) hero.pick.visible = false;
    if (reach > .01) { const X = lerp(-.78, -1.35, clamp(lift + e * .3)), ax = lerp(X, -.62 + pull * .3, bk), lx = lerp(-.75, -.95 - pull * .35, bk); for (const [A, sd] of [[hero.aL, 1], [hero.aR, -1]]) { A.rotation.set(lerp(A.rotation.x, ax, reach), lerp(A.rotation.y, 0, reach), lerp(A.rotation.z, -sd * (.05 + .12 * bk), reach)); if (A.low) A.low.rotation.x = lerp(A.low.rotation.x, lx, reach); } hero.torso.rotation.x += (.12 * lift + .42 * bk - pull * .1) * reach; }
    const pat = smooth(SADT.up, SADT.up + .3, t) * (1 - smooth(SADT.end - .25, SADT.end, t)); if (pat > .01) { const A = side > 0 ? hero.aL : hero.aR; A.rotation.x = lerp(A.rotation.x, -1.35 + Math.sin(t * 9) * .07, pat); A.rotation.z = lerp(A.rotation.z, side * .35, pat); if (A.low) A.low.rotation.x = lerp(A.low.rotation.x, -.35, pat); }  
    if (hero.light) hero.light.intensity *= .4;  
    hero.root.updateMatrixWorld(true); }

   
  function frMount(p, r) { const sc = size(), L = .33 * sc, D = .2 * sc + .4; let best = null; for (const s of [1, -1]) { const a = r.h + s * 1.5708, x = p.x + Math.sin(a) * D, z = p.z + Math.cos(a) * D; if (![0, L, -L].every(d => { const qx = x + Math.sin(r.h) * d, qz = z + Math.cos(r.h) * d, y = onGround(qx, qz, p.y); return y !== null && Math.abs(y - p.y) < .5 && !colliders.some(c => y < c.y1 && y + 1 > c.y0 && Math.hypot(c.x - qx, c.z - qz) < c.r + .3); })) continue; const w = Math.max(0, Math.cos(a - state.camYaw)) * 6 + Math.hypot(o.pos.x - x, o.pos.z - z) * .5; if (!best || w < best.w) best = { w, x, z, a, s }; }
    r.f1 = 1; if (!best) return; const c = camera.position, vx = Math.sin(state.camYaw), vz = Math.cos(state.camYaw), f = r.from, ahead = (c.x - f.x) * vx + (c.z - f.z) * vz;  
    if (ahead < 2.6 || f.distanceTo(p) > 9) { const sd = Math.sin(best.a) * vz - Math.cos(best.a) * vx >= 0 ? 1 : -1; f.set(p.x + vz * sd * 8 - vx * 2, p.y, p.z - vx * sd * 8 - vz * 2); const y = groundAt(f.x, f.z, p.y + 2); f.y = y > -1e3 && Math.abs(y - p.y) < 2 ? y : p.y + 1.5; o.yaw = Math.atan2(best.x - f.x, best.z - f.z); }  
    r.q = { x: best.x, z: best.z, y: onGround(best.x, best.z, p.y), a: best.a, s: best.s, mx: best.x - Math.sin(r.h) * 1.7 - vx * .9, mz: best.z - Math.cos(r.h) * 1.7 - vz * .9, y0: o.yaw }; r.T = r.in = FRT.rise + clamp((f.distanceTo(p) - 3) / 11) * .55; r.arr = 1 - .86 / r.T; }
  function frRise(r, p, sc, dt) { const q = r.q, k = 1 - clamp(r.in / r.T), a = clamp(k / r.arr), e = smooth(0, 1, a), u = 1 - e; r.k = k; o.pos.set(u * u * r.from.x + 2 * u * e * q.mx + e * e * q.x, lerp(r.from.y, q.y, e) + Math.sin(e * Math.PI) * .12, u * u * r.from.z + 2 * u * e * q.mz + e * e * q.z); const v = a < 1 ? 7 * 4 * a * (1 - a) * .8 : 0; o.speed = v; gaitStep(v, dt);
    const dx = 2 * u * (q.mx - r.from.x) + 2 * e * (q.x - q.mx), dz = 2 * u * (q.mz - r.from.z) + 2 * e * (q.z - q.mz); o.yawWant = a < .75 && Math.hypot(dx, dz) > .5 ? Math.atan2(dx, dz) : r.h; if (a > .6) o.yaw += wrap(r.h - o.yaw) * (1 - Math.exp(-13 * dt));
    r.up = clamp((k - r.arr * .94) / (1 - r.arr * .94)); const w = smooth(.1, .8, r.up); p.set(lerp(r.at.x, o.pos.x, w), lerp(r.at.y, o.pos.y + seatUp(sc), w), lerp(r.at.z, o.pos.z, w)); hero.vel.set(0, 0, 0); hero.glide = 0; hero.wantGlide = false; hero.grounded = !(r.up > 0); hero.yaw = r.h; r.bt = 9; if (r.up > .3 && !r.sn) { r.sn = 1; sfx('step'); } if (r.up > .8 && !r.sn2) { r.sn2 = 1; sfx('drop', 1.1, .5); }
    if (r.in <= 0) { r.look = 1.7; o.yaw = r.h; hero.grounded = false; voice('trill', .85); fsay(state.pad ? 'Press RT and $N takes off.' : 'Press Space and $N takes off.', 5000); } }
  const frSnap = () => [hero.aL, hero.aR, hero.lL, hero.lR].flatMap(q => [q, q.low, q.foot]).concat([hero.torso, hero.hips]).filter(Boolean).map(q => [q, q.quaternion.clone()]);
   
  function frSeat(r, was, rp, rq) { const u = r.up || 0, e = smooth(.1, .8, u), arc = Math.sin(clamp(u / .85) * Math.PI); hero.root.position.lerpVectors(rp, sadL.copy(hero.root.position), e); hero.root.position.y += arc * .3; sadQ.copy(hero.root.quaternion); hero.root.quaternion.copy(rq).slerp(sadQ, e);
    for (const [q, w] of was) { sadQ.copy(q.quaternion); q.quaternion.copy(w).slerp(sadQ, e); } const L = r.q.s > 0 ? hero.lL : hero.lR; L.rotation.z += r.q.s * 1.15 * Math.sin(clamp((u - .12) / .66) * Math.PI); L.rotation.x += .55 * Math.sin(clamp((u - .1) / .6) * Math.PI); hero.torso.rotation.x += .3 * arc; for (const A of [hero.aL, hero.aR]) A.rotation.x -= .5 * arc * (1 - e); hero.root.updateMatrixWorld(true); }

   
  const frReach = () => { const p = o.pos, C = 15; for (const i of islands) { const h = p.y - i.y; if (h < -1) continue; if (Math.hypot(i.x - p.x, i.z - p.z) - i.R * .8 < Math.max(0, h) / 6.5 * C) return true; } return false; };
  function frAir(r, dt, gy) { r.ft = (r.ft || 0) + dt; const fl = r.ft < FRT.breath ? 1 - (1 - FRT.left) * r.ft / FRT.breath : 0; if (o.rs < fl) o.rs = fl;  
    if (!r.saidLT && !r.home && r.ft > 5 && (r.ft > 16 || o.pos.y - Math.max(gy, -1e3) > 9)) { r.saidLT = 1; fsay(state.pad ? 'Hold LT to dive. Let go and $N swoops up again.' : 'Hold Shift to dive. Let go and $N swoops up again.', 8000); }
    if (r.home) return; const low = o.pos.y < GRIFFIN.ride.floor + 7, deep = low || (typeof safe !== 'undefined' && o.pos.y < safe.y - 60), out = o.rs <= 0; if (!deep && !out) return; if ((r.rq = (r.rq || 0) - dt) > 0 && !low) return; r.rq = .4;
    if (gy <= -1e3 && (low || !frReach())) return frHomeGo(r, out); if (out && !r.saidOut) { r.saidOut = 1; voice('ask'); say('$N is spent. He can only come down now: find somewhere to land.', 5000); } }
  function frHomeGo(r, out) { const to = (typeof safe !== 'undefined' ? safe : V3(HOME.x, HOME.y, HOME.z)).clone(), d = Math.hypot(to.x - o.pos.x, to.z - o.pos.z); r.home = { t: 0, to, cut: d > 80, from: null }; r.dive = 0; voice('trill', .8); fsay(out ? '$N is out of wind. He takes you back to where you started.' : 'There is only cloud down here. $N takes you back to where you started.', 7000); }
  function frHome(r, dt) { const m = r.home, C = 17; m.t += dt; r.dive = 0; r.zoom = 0; r.bt = (r.bt + dt) % .75; if (m.cut && !m.from) { state.fade = clamp(1 - m.t / .55); o.pos.x += Math.sin(r.h) * r.s * dt; o.pos.z += Math.cos(r.h) * r.s * dt; o.pos.y += 1.5 * dt; r.vy = 1.5; if (m.t < .6) return; const dx = o.pos.x - m.to.x, dz = o.pos.z - m.to.z, d = Math.hypot(dx, dz) || 1; o.pos.set(m.to.x + dx / d * 62, m.to.y + 9, m.to.z + dz / d * 62); look.copy(o.pos); state.camYaw = Math.atan2(dx, dz); r.h = o.yaw = Math.atan2(-dx, -dz); }
    if (!m.from) { m.from = o.pos.clone(); m.t = 0; const dx = m.from.x - m.to.x, dz = m.from.z - m.to.z, d = Math.hypot(dx, dz) || 1; let out = 12; for (const i of islands) if (Math.hypot(i.x - m.to.x, i.z - m.to.z) < i.R) out = Math.max(out, i.R * .9); m.mid = V3(m.to.x + dx / d * Math.min(out + 8, d * .7 + 4), Math.max(m.from.y, m.to.y) + 9, m.to.z + dz / d * Math.min(out + 8, d * .7 + 4)); m.T = 1.6 + (m.from.distanceTo(m.mid) + m.mid.distanceTo(m.to)) / C; }
    const q = clamp(m.t / m.T), e = q < .7 ? q * 1.12 : 1 - (1 - q) * (1 - q) * 2.4, u = 1 - e, x = u * u * m.from.x + 2 * u * e * m.mid.x + e * e * m.to.x, y = u * u * m.from.y + 2 * u * e * m.mid.y + e * e * m.to.y, z = u * u * m.from.z + 2 * u * e * m.mid.z + e * e * m.to.z; if (dt > 0) { r.vy = ease(r.vy, clamp((y - o.pos.y) / dt, -8, 8), 8, dt); const vx = x - o.pos.x, vz = z - o.pos.z, sp = Math.hypot(vx, vz) / dt; r.s = ease(r.s, Math.min(sp, 22), 6, dt); if (sp > 1) { const dh = wrap(Math.atan2(vx, vz) - r.h); r.h += dh * (1 - Math.exp(-5 * dt)); r.bank = ease(r.bank, clamp(-dh, -.5, .5), 4, dt); } }
    o.pos.set(x, y, z); o.speed = 0; r.flare = ease(r.flare || 0, q > .82 ? 1 : 0, 6, dt); r.wb = r.bt < .56 ? Math.cos(r.bt / .56 * Math.PI * 2) : 0; o.fpW = clamp(-r.vy / (r.s + 4), -.4, .5); if (q >= 1) { r.home = null; r.air = 0; r.v.set(0, 0, 0); r.landed = .3; o.land = .25; r.flare = 0; r.fc = .4; r.warned = 0; sfx('drop', .6); r.ft = 99; frLanded(r); } }
  function frLanded(r) { if ((r.ft || 0) < 3) { r.ft = 0; return; } const g = G(); g.first = 2; r.f1 = 0; r.show = FRT.show; r.far = 1; Save.tick('big'); }
  function frShow(r, dt) { const s0 = r.show; r.show -= dt; const t0 = FRT.show - s0, t = FRT.show - r.show, hit = k => t0 < k && t >= k; if (hit(.75)) voice('squawk', .6); if (hit(1.75)) { sfx('drop', .7); hero.squashV = -2; } if (r.show <= 0) { r.show = 0; r.say2 = 6.5; fsay('You and $N have flown together. He is yours to ride from now on.', 6000); } }
  const frRear = r => { const t = FRT.show - r.show; return smooth(.5, .85, t) * (1 - smooth(1.45, 1.85, t)); };
   
  function frCam(mc, dt, t) { const r = o.ride, w = RV ? 1 : r && r.f1 ? (r.air ? 1.8 : 1.3) : r && r.show ? 1.25 : 1, y0 = state.camYaw; if (r && r.show > 0) { const u = FRT.show - r.show; if (r.side === undefined) r.side = wrap(state.camYaw - r.h) > 0 ? -1 : 1; r.turn = r.side * .95 * smooth(0, .9, u) * (1 - smooth(1.75, 2.5, u)); state.camYaw += r.turn; } frCamD = ease(frCamD, w, w > frCamD ? 1.6 : 1.1, dt); if (Math.abs(frCamD - 1) < .004) frCamD = 1; const d = state.dist; if (frCamD !== 1) state.dist = d * frCamD; mc(dt, t); state.dist = d; state.camYaw = y0;
    const s = o.sad || (o.sadOut && o.sadOut.s); if (!s) return; let k = 1; if (!o.sad) { const q = o.sadOut; q.k -= dt / q.T; if (q.k <= 0) { o.sadOut = null; return; } k = smooth(0, 1, q.k); } s.cam += dt; const z = 1 - .14 * smooth(0, 1, s.cam / 5), sy = s.sy + 1.05; sadC.set(s.sx + (s.cx - s.sx) * z, lerp(sy, s.cy, z), s.sz + (s.cz - s.sz) * z); const lx = (s.sx * .7 + s.hx * .3) + Math.sin(s.h) * .5, lz = (s.sz * .7 + s.hz * .3) + Math.cos(s.h) * .5;
    sadL.set(0, 0, -1).applyQuaternion(camera.quaternion).multiplyScalar(6).add(camera.position); camera.position.lerp(sadC, k); sadL.lerp(sadA.set(lx, sy, lz), k); camera.lookAt(sadL); camera.updateMatrixWorld(); }

   




  const RV = !!(window.HELD && window.HELD.rideview), rv = { k: 0, D: 1, side: 0, up: 0, roll: 0, clear: 1, wrapped: 0, dive: 0 }, rvA = V3(), rvB = V3(), rvV = V3(), rvTip = [0, 1].map(i => ({ tip: { getWorldPosition(v) { const w = rig.fly[i]; return w.hand.localToWorld(v.set((i ? -1 : 1) * .4, 0, -.1)); } } }));
  const rvNear = []; let rvQuiet = null, rvQt = 0;
   
  const rvRock = (x, y, z) => { for (const c of rvNear) if (y > c.y0 && y < c.y1 && Math.hypot(x - c.x, z - c.z) < c.r + .3) return true; for (const i of islands) { const dx = x - i.x, dz = z - i.z, rd = Math.hypot(dx, dz); if (rd > i.R * 1.35 || y > i.y + 1.5 || y < i.y - i.R * .9) continue; if (rd < i.outline(Math.atan2(dz, dx)) * (1.16 + .02 * (y - i.y) / i.R) + .6 && groundAt(x, z, y + 60) > y - .4) return true; } return false; };
  function rvCam(mc, dt, t) { const r = o.ride, on = o.mode === 'mount' && r && state.play, sc = size(), air = on && r.air && !r.show; rv.k = ease(rv.k, on ? 1 : 0, on ? 1.7 : 3.2, dt); if (!on && rv.k < .004) { rv.k = 0; rv.D = 1; rv.clear = 1; return mc(dt, t); }
    const C = 18, sp = on ? clamp((r.s - 8) / (C * 1.4 - 8)) : 0, low = air && r.settle ? 1 : 0, dv = on ? r.dive || 0 : 0; if (on) { rv.D = ease(rv.D, air ? (low ? 1.22 : 1.34 + .22 * sp + (r.f1 ? .12 : 0)) : r.show ? 1.34 : 1.06, air ? 1.1 : 1.8, dt); rv.up = ease(rv.up, air ? (low ? .2 : .17) : .06, 1.6, dt); rv.side = ease(rv.side, air ? 5.8 : r.show ? 0 : 1.6, 1.3, dt); rv.bank = ease(rv.bank || 0, r.bank || 0, 2.2, dt); rv.dive = ease(rv.dive, dv, 2.6, dt); } else { rv.bank = ease(rv.bank || 0, 0, 3, dt); rv.dive = ease(rv.dive, 0, 3, dt); }
    const k = rv.k, d0 = state.dist, p0 = state.camPitch; state.dist = d0 * lerp(1, rv.D, k); state.camPitch = clamp(p0 + (rv.up + rv.dive * .1) * k, -1.05, 1.3); mc(dt, t); state.dist = d0; state.camPitch = p0; if (state.blend < 1) return;
     
    const s = (rv.side - rv.bank * 1.6) * k, rx = Math.cos(state.camYaw), rz = -Math.sin(state.camYaw), h = -rv.dive * 2.4 * k; rvA.set(0, 0, -1).applyQuaternion(camera.quaternion).multiplyScalar(9).add(camera.position); camera.position.x += rx * s; camera.position.z += rz * s; rvA.x += rx * s * .3 - Math.sin(state.camYaw) * 4 * rv.dive * k; rvA.z += rz * s * .3 - Math.cos(state.camYaw) * 4 * rv.dive * k; rvA.y += h;
     
    rvB.set(look.x, look.y + 1.35, look.z); rvV.subVectors(camera.position, rvB); const L = rvV.length(); rvNear.length = 0; for (const c of colliders) if (c.r > .9 && Math.hypot(c.x - rvB.x, c.z - rvB.z) < L + c.r + .5) rvNear.push(c); let f = 1; for (let d = 1.4; d <= L + .3; d += .45) { const q = Math.min(1, d / L), x = rvB.x + rvV.x * q, y = rvB.y + rvV.y * q, z = rvB.z + rvV.z * q; if (rvRock(x, y, z)) { f = Math.max(.24, (d - .6) / L); break; } }
    rv.clear = lerp(rv.clear, f, 1 - Math.exp(-(f < rv.clear ? 16 : 2.4) * dt)); if (rv.clear < .995) camera.position.copy(rvB).addScaledVector(rvV, rv.clear);
    camera.lookAt(rvA); rv.roll = ease(rv.roll, -rv.bank * .13 * k, 3, dt); if (Math.abs(rv.roll) > .0005) camera.rotateZ(rv.roll); camera.updateMatrixWorld(); }
  if (RV) { document.head.insertAdjacentHTML('beforeend', '<style>#gwind{left:auto!important;right:5vw;bottom:13vh!important;transform:none!important;font-size:clamp(17px,2.9vh,34px)!important;letter-spacing:.06em!important;padding:.3em .8em!important}#gwind small{font-size:.72em;font-weight:500;letter-spacing:0;margin-right:.6em}body.ridequiet #prompt{opacity:0!important}</style>');
    const w0 = hero.scarf; let late = 0; o.rvScarf = (t, dt) => { late = 1; w0(t, dt); late = 0; }; hero.scarf = (t, dt) => { if (!late && o.mode === 'mount' && o.ride && rig && rig.saddle && (o.ride.in <= .2 || o.ride.q)) return; w0(t, dt); }; }  
   
  tick.push(() => { if (!RV || rv.wrapped || typeof moveCamera !== 'function') return; rv.wrapped = 1; const mc = moveCamera; moveCamera = (dt, t) => rvCam(mc, dt, t);
    const s0 = trails.step; trails.step = () => { const r = o.ride; if (o.mode !== 'mount' || !r || r.in > 0 || !rig || !rig.fly || !rig.fly[0].visible) return s0.call(trails); const x = r.air ? clamp((r.s - 14.5) / 11) : 0, W = hero.wings, v = hero.vel, op = hero.open, gr = hero.grounded; hero.wings = rvTip; hero.open = 1; hero.grounded = false; hero.vel = rvV.set(0, 0, x > .02 ? 10.2 + 6.8 * x : 0); try { s0.call(trails); } finally { hero.wings = W; hero.vel = v; hero.open = op; hero.grounded = gr; } }; });
  const rvDust = (n, s, v) => { if (!RV || typeof gkit === 'undefined') return; const p = o.pos, sc = size(); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * .5, q = .22 * sc; gkit.puff(p.x + Math.sin(a) * q, p.y + .08, p.z + Math.cos(a) * q, s * (.7 + Math.random() * .5), .55 + Math.random() * .3, Math.sin(a) * v, .35 + Math.random() * .4, Math.cos(a) * v); } };
   
  function rvSettle(r, I, wx, wz, dt) { r.settle = 0; if (!RV || I.dive || I.flap || r.home || r.vy > 1.5) return null; const back = I.m > .15 && Math.abs(wrap(Math.atan2(wx, wz) - r.h)) > 2; if (I.m > .15 && !back) return null; const p = o.pos, g = groundAt(p.x, p.z, p.y + 1.2); if (g < -1e3) {  
      if (back) return null; for (let d = 4; d <= 26; d += 2) { const q = groundAt(p.x + Math.sin(r.h) * d, p.z + Math.cos(r.h) * d, p.y + .5); if (q > p.y - 12) { r.settle = 2; return { v: 11, sink: clamp((p.y - q - 1.6) * 11 / (d + 3), .3, 4), back }; } } return null; }
    const h = p.y - g; if (h > 8.5) return null;
    const a = groundAt(p.x + Math.sin(r.h) * 5, p.z + Math.cos(r.h) * 5, p.y + 1.2), edge = a < -1e3 || a < g - 5; r.settle = 1; return { v: edge ? 2.2 : h > 5 ? 7 : 5, sink: edge ? 4.6 : h > 5 ? 3.6 : h > 1.2 ? 2.7 : 1.7, back }; }
   
  function rvHud(r, dt, cost) { if (!RV) return; if ((r.air ? 1 : 0) !== r.wasAir) { if (r.wasAir !== undefined && !r.air) { rvDust(9, .85, 2.6); r.xT = 3; } else if (r.air) { rvDust(7, .7, 2.2); r.xT = 0; } else r.xT = 3; r.wasAir = r.air ? 1 : 0; } r.xT = Math.max(0, (r.xT || 0) - dt); const show = r.xT > 0 || (r.air && o.rs < cost * 1.6); if ((rvQt -= dt) <= 0) { rvQt = .2; let mine = true; try { mine = nearestStation() === rideSt; } catch { } rvHide(!show && mine); } }
  function rvHide(on) { if (rvQuiet !== on) document.body.classList.toggle('ridequiet', rvQuiet = on); }

   
  function startCatch() { const p = hero.pos, to = typeof safe !== 'undefined' ? safe.clone() : V3(HOME.x, HOME.y, HOME.z); to.y += .4; o.carry = { kind: 'catch', t: 0, from: p.clone(), to, T: 1.4 + Math.min(3, p.distanceTo(to) / 22) }; if (o.fetch) dropFetch(); o.mode = 'carry'; o.act = ''; hero.vel.set(0, 0, 0); voice('squawk', .8); sfx('zip'); }
  o.catchFall = () => { const g = S && S.griffin; if (!g || !g.born || (g.stage | 0) < 2 || g.stay || o.carry || !rig || (g.catchAt || 0) > S.playtime) return false; startCatch(); return true; };
   









  const FF = !!(window.HELD && window.HELD.skyeflies), FF0 = 15, FTAU = 6.2832;
  const ff = { P: null, out: 0, n: 0, seenN: -9, S: null, hunt: null, play: null, belly: [], glow: 0, hic: 0, tips: [[], []], tipT: 0, trail: 0, beak: V3(), body: V3(), tipNow: [V3(), V3()], zx: 0, zz: 0, za: 0, fp: null, ate: 0 };
  const ffZ = { crouch: 0, pitch: 0, headYaw: 0, headPit: 0, headTilt: 0, wing: 0, flap: 0, tailUp: .2, eyeShut: 0, beakOpen: 0, puff: 0, sit: 0, paw: 0, earBack: 0, hopY: 0, wig: 0, shk: 0, look: null }, ffO = {}, ffL = { x: 0, y: 0, z: 0 };
  let ffM = null; const ffm4 = new T.Matrix4(), ffq = new T.Quaternion(), ffs = V3(), ffv = V3(), ffc = V3(), ffax = V3(), ffcol = new T.Color(), ffq0 = new T.Quaternion();
  if (FF) {  
    ffM = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending,  
      vertexShader: 'varying float vF; varying vec3 vC; void main(){ mat4 im = mat4(1.); vC = vec3(1.);\n#ifdef USE_INSTANCING\n im = instanceMatrix;\n#endif\n#ifdef USE_INSTANCING_COLOR\n vC = instanceColor;\n#endif\n vec3 s2 = vec3(dot(im[0].xyz, im[0].xyz), dot(im[1].xyz, im[1].xyz), dot(im[2].xyz, im[2].xyz)) + 1e-9; vec4 mv = modelViewMatrix * im * vec4(position, 1.); vec3 n = normalize(mat3(modelViewMatrix) * mat3(im) * (normal / s2)); vF = max(0., dot(n, normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying float vF; varying vec3 vC; void main(){ float a = vF * vF * vF; gl_FragColor = vec4(vC * a, a); }' }), 9);
    for (let i = 0; i < 9; i++) { ffM.setColorAt(i, ffcol.setRGB(0, 0, 0)); ffM.setMatrixAt(i, ffm4.makeScale(0, 0, 0)); } ffM.frustumCulled = false; ffM.userData.keep = true; ffM.visible = false; ffM.renderOrder = 3; scene.add(ffM); }
  const ffAvail = () => FF && !!ff.P && ff.n - ff.seenN < 3 && ff.out > .8;
  const ffSet = (q, x, y, z, k) => { (q.to = q.tv || (q.tv = V3())).set(x, y, z); q.tk = k; };
   
  function ffBlocks(x, z, p) { if (typeof camera === 'undefined') return false; const cx = camera.position.x, cz = camera.position.z, dx = p.x - cx, dz = p.z - cz, L = dx * dx + dz * dz; if (L < .01) return false; const u = clamp(((x - cx) * dx + (z - cz) * dz) / L, 0, 1.25); return Math.hypot(x - cx - dx * u, z - cz - dz * u) < 1.7; }
   
  function ffWork(p, hs) { if (hs > 1 || !hero.grounded) return; const fa = ffAvail(), warm = !fa && S.smelt.length && Math.hypot(p.x - HOME.x, p.z - HOME.z) < 16;
    if (state.panel ? state.panel !== 'griffin' && o.idle < 90 : o.idle > (fa ? 2.5 : 6) && o.idle < 45 && !warm) o.workT = Math.max(o.workT, 3); }
  function ffHuntStart() { let q = null, bd = 1e9; for (let i = FF0; i < ff.P.length; i++) { const m = ff.P[i]; if (m.gone > 0) continue; const d = m.p.distanceTo(o.pos); if (d < bd) { bd = d; q = m; } } if (!q || bd > 30) return false;
    const sc = size(), d = .75 + .32 * sc; for (const da of [0, .7, -.7, 1.5, -1.5]) { const a = o.yaw + da, x = o.pos.x + Math.sin(a) * d, z = o.pos.z + Math.cos(a) * d, gy = onGround(x, z, o.pos.y); if (gy === null || ffBlocks(x, z, hero.pos)) continue;
      ff.hunt = { q, t: 0, x, z, y: gy, miss: Math.random() < .3, done: 0 }; o.act = 'ffhunt'; o.actT = 3.5; return true; } return false; }
   
  function ffPick(rm) { const st = stage();
    if (ffAvail()) { if (st < 2) { if (ff.belly.length < 4 && ffHuntStart()) return; } else if (Math.random() < .8) { ff.play = { kind: Math.random() < .5 ? 'nose' : 'spin', dir: Math.random() < .5 ? 1 : -1 }; o.act = 'ffplay'; o.actT = 5.2; return; } }
    const r = Math.random(); if (r < .2) { o.act = 'shake'; o.actT = 1.3; } else if (r < .42) { o.act = 'zoom'; o.actT = 2.7; ff.zx = rm.x; ff.zz = rm.z; ff.za = Math.atan2(o.pos.x - rm.x, o.pos.z - rm.z); ff.zd = Math.random() < .5 ? 1 : -1; voice('peep', 1.2); } }
  function ffEat(q) { q.gone = 38 + Math.random() * 16; ff.belly.push({ q, ph: Math.random() * 9 }); ff.ate++; voice('chirp', 1.3); sparkle(ff.beak, 2);
    once('ffeat', '$N has snapped a firefly out of the air and swallowed it whole. You can see it still flying about in there. He will hiccup it back out before long.', 8500); }
   
  function ffPose(A, k, t, dt, p) { if (A !== 'ffhunt' && A !== 'ffplay' && A !== 'shake' && A !== 'zoom') return null; const f = Object.assign(ffO, ffZ), st = stage();
    if (A === 'shake') { const u = 1.3 - k; f.shk = Math.sin(clamp(u / 1.3) * Math.PI); f.crouch = .2; f.eyeShut = f.shk > .4 ? 1 : 0; f.wing = .28 * f.shk; f.puff = .5; f.tailUp = .7; f.earBack = .5; }
    else if (A === 'zoom') { f.tailUp = 1; f.earBack = .7; f.beakOpen = .3; f.wing = .12; if (k < .45) { f.crouch = .7; f.pitch = .28; f.tailUp = .6 + Math.sin(t * 15) * .4; f.wig = 1; f.look = p; } }
    else if (A === 'ffhunt') { const h = ff.hunt; if (!h) return null; h.t += dt; const u = h.t, m = h.q.p; ffL.x = m.x; ffL.y = m.y - .4; ffL.z = m.z;
      if (u < 1.4) { o.yawWant = Math.atan2(h.x - o.pos.x, h.z - o.pos.z); o.speed = 0; f.crouch = .85; f.pitch = .24; f.tailUp = .55 + Math.sin(t * 14) * .45; f.wig = smooth(.45, 1.25, u); f.headPit = -.1; f.look = ffL; }
      else if (u < 1.95) { const v = (u - 1.4) / .55; f.hopY = Math.sin(v * Math.PI) * (.2 + .1 * st); f.pitch = lerp(-.4, .3, v); f.wing = st ? .9 : .75; f.flap = 1; f.paw = 1; f.beakOpen = v < .5 ? 1 : 0; f.tailUp = .9; f.look = ffL;
        if (v >= .5 && !h.done) { h.done = 1; if (!h.miss) ffEat(h.q); else voice('peep', 1.3); } }
      else { const w = u - 1.95; o.speed = 0;
        if (!h.miss) { f.sit = .7; f.tailUp = .9; if (w < .5) { f.headPit = -.5; f.beakOpen = Math.abs(Math.sin(t * 20)) * .3; } else if (w < 1.0) { f.puff = .45; f.eyeShut = .85; f.headTilt = .2; } else { f.headYaw = 1.75; f.headPit = .6; f.headTilt = .3; f.tailUp = 1; f.puff = .2; } }
        else if (w < .75) { f.look = ffL; f.headTilt = Math.sin(t * 5) * .3; f.tailUp = .4; f.crouch = .2; } else { f.shk = Math.sin(clamp((w - .75) / .7) * Math.PI); f.puff = .35; f.eyeShut = f.shk > .5 ? 1 : 0; f.tailUp = .6; } } }
    else { const q = ff.play; if (!q) return null; const u = 5.2 - k; q.u = u;
      if (q.kind === 'nose') { o.speed = 0;
        if (u < 1.7) { f.sit = .6; f.paw = Math.max(0, Math.sin(t * 5.5)); f.tailUp = .9; f.headTilt = Math.sin(t * 2.2) * .22; if (q.lead) { ffL.x = q.lead.p.x; ffL.y = q.lead.p.y - .4; ffL.z = q.lead.p.z; f.look = ffL; } }
        else if (u < 3.1) { const s = smooth(2.5, 3.1, u); f.sit = .7; f.tailUp = .3; f.crouch = .1; f.puff = smooth(2.1, 3.1, u) * .65; f.headPit = -.38 * s; f.beakOpen = s * .6; f.eyeShut = s * .7; }
        else if (u < 3.8) { f.shk = Math.sin((u - 3.1) / .7 * Math.PI); f.headPit = .55; f.wing = .55; f.flap = .6; f.beakOpen = .85; f.eyeShut = 1; f.sit = .4; f.earBack = 1; if (!q.snz) { q.snz = 1; voice('peep', .8); } }
        else { const s = smooth(3.8, 4.3, u) * (1 - smooth(4.9, 5.2, u)); f.wing = s; f.flap = .05 * s; f.pitch = -.16 * s; f.tailUp = 1; f.headPit = -.2 * s; f.puff = .2; } }
      else { if (u > .5 && u < 3.5) { o.yawWant = o.yaw + q.dir * 2.1; f.hopY = Math.abs(Math.sin(t * 9)) * .045; f.tailUp = 1; f.beakOpen = Math.sin(t * 7) > .6 ? .8 : 0; f.wing = .2; f.headYaw = q.dir * .9; f.headPit = -.15; }
        else if (u >= 3.5) { const fade = 1 - smooth(4.4, 5.2, u); o.speed = 0; f.sit = .85; f.headYaw = Math.sin(t * 5) * .5 * fade; f.headTilt = Math.sin(t * 3.1) * .4 * fade; f.eyeShut = Math.sin(t * 6) > .3 ? .7 * fade : 0; f.tailUp = .4; }
        else { f.crouch = .6; f.tailUp = .6 + Math.sin(t * 14) * .4; f.wig = .8; } } }
    return f; }
   
  function ffFlies(P, t, dt, out, want) { ff.P = P; ff.out = want ? out : 0; ff.seenN = ff.n; for (let i = FF0; i < P.length; i++) { P[i].to = null; P[i].sk = 1; }
    if (!want || out < .5 || !rig || !rig.root.visible || !born() || !state.play) return; const st = stage(), sc = size(), own = []; for (let i = FF0; i < P.length; i++) if (!(P[i].gone > 0)) own.push(P[i]); if (o.pos.distanceTo(hero.pos) > 28) return;
    if (ff.trail > .02) { const n = st < 2 ? 3 : 6; for (let w = 0; w < 2; w++) for (let j = 0; j < n; j++) { const q = own[w * n + j], arr = ff.tips[w]; if (!q || !arr.length) continue; const v = arr[Math.min(arr.length - 1, 1 + j * 2)]; ffSet(q, v.x + Math.sin(t * 6 + j * 2.1 + w) * .025 * j, v.y + Math.cos(t * 5 + j * 1.7) * .025 * j, v.z + Math.sin(t * 4 + j) * .025 * j, 4 + 76 * ff.trail); q.sk = 2 - j * .17; } return; }
    const h = ff.hunt; if (h && o.act === 'ffhunt' && !(h.q.gone > 0)) { const q = h.q, u = h.t; if (u < 1.95 || !h.miss) ffSet(q, h.x + Math.sin(t * 5) * .1, h.y + .2 + .2 * sc + Math.sin(t * 7) * .05, h.z + Math.cos(t * 4) * .1, 4.5); else ffSet(q, h.x + Math.sin(t * 2) * .5, h.y + 1.3 + sc * .5, h.z + Math.cos(t * 2) * .5, 7); q.sk = 1.5; return; }
    if (st < 2 || !['follow', 'nap', 'point', 'dig', 'nest'].includes(o.mode)) return;
    const F = own.length > 10 ? 10 : own.length, pl = o.act === 'ffplay' ? ff.play : null, u = pl ? pl.u || 0 : -1, cx = ff.body.x, cy = ff.body.y, cz = ff.body.z, asleep = o.mode === 'nap'; if (pl) pl.lead = own[0];
    for (let j = 0; j < F; j++) { const q = own[j]; let sp = asleep ? .3 : .9, r = sc * (.42 + .1 * Math.sin(t * .6 + j * 2)) * (asleep ? .8 : 1), y = cy + sc * (.05 + .2 * Math.sin(t * .7 + j * 1.9)) - (asleep ? sc * .05 : 0), k = 5, dir = 1;
      if (pl && pl.kind === 'spin') { dir = pl.dir; if (u < 3.5) { sp = 4.2; r = sc * .5; y = cy + sc * .12 + Math.sin(t * 3 + j) * .05; k = 9; } else { ffSet(q, ff.beak.x + Math.sin(t * 5 + j * FTAU / F) * sc * .16, ff.beak.y + sc * .13 + Math.sin(t * 3 + j) * .03, ff.beak.z + Math.cos(t * 5 + j * FTAU / F) * sc * .16, 8); continue; } }
      if (pl && pl.kind === 'nose') { if (j === 0 && u < 1.7) { ffSet(q, ff.beak.x + Math.sin(t * 3) * .32 * sc, ff.beak.y + .08 + Math.sin(t * 4.3) * .1, ff.beak.z + Math.cos(t * 3) * .32 * sc, 7); q.sk = 1.5; continue; } if (j === 0 && u < 3.1) { ffSet(q, ff.beak.x, ff.beak.y + .012 * sc, ff.beak.z, 14); q.sk = 1.6; continue; }
        if (u >= 3.1 && u < 3.8) { r *= 3.2; k = 9; y += sc * .2; } else if (u >= 3.8) { const w = j % 2, fr = (Math.floor(j / 2) + 1) / 5, tp = ff.tipNow[w]; ffSet(q, lerp(cx, tp.x, fr), lerp(cy, tp.y, fr) + .07 * sc + Math.sin(t * 3 + j) * .03, lerp(cz, tp.z, fr), 8); q.sk = 1.3; continue; } }
      const a = t * sp * dir + j * FTAU / F; ffSet(q, cx + Math.sin(a) * r, y, cz + Math.cos(a) * r, k); q.sk = 1.5; } }
   
  function ffAfter(t, dt) { ff.n++; if (S !== ff.S) { ff.S = S; ff.hunt = ff.play = null; ff.belly.length = 0; ff.glow = 0; ff.trail = 0; if (ff.P) for (const q of ff.P) { q.gone = 0; q.to = null; } }
    if (ff.hunt && o.act !== 'ffhunt') ff.hunt = null; if (ff.play && o.act !== 'ffplay') ff.play = null; ff.hic = Math.max(0, ff.hic - dt);
    const R = rig, vis = !!R && R.root.visible && born() && state.play;
    for (let i = ff.belly.length - 1; i >= 0; i--) { const b = ff.belly[i]; if (state.play) b.q.gone -= dt * (ffAvail() ? 1 : 4);   if (b.q.gone <= 0 || !vis) { b.q.gone = 0; ff.belly.splice(i, 1); if (vis) { b.q.p.copy(ff.beak); ff.hic = .5; voice('peep', 1.5); } } }
    if (!vis) { ffM.visible = false; ff.trail = 0; return; } const sc = R.root.scale.x;
    R.head.localToWorld(ff.beak.set(0, .06, .21)); R.body.localToWorld(ff.body.set(0, .02, -.02));
    const flying = !!R.fly && R.fly[0].visible && (o.mode === 'fly' || o.mode === 'carry' || o.mode === 'fetch' || (o.mode === 'mount' && !!o.ride && !!o.ride.air)); ff.trail = ease(ff.trail, flying && ffAvail() ? 1 : 0, flying ? 2.5 : 6, dt);
    if (R.fly) { R.fly.forEach((w, i) => w.hand.localToWorld(ff.tipNow[i].set((i ? -1 : 1) * .4, 0, -.1)));
      if (flying) { ff.tipT += dt; while (ff.tipT > 1 / 45) { ff.tipT -= 1 / 45; for (let i = 0; i < 2; i++) { const arr = ff.tips[i], v = arr.length >= 30 ? arr.pop() : V3(); v.copy(ff.tipNow[i]); arr.unshift(v); } } } else if (ff.tips[0].length && ff.trail < .02) ff.tips[0].length = ff.tips[1].length = 0; }
    ff.glow = ease(ff.glow, Math.min(1, ff.belly.length / 3 + (ff.belly.length ? .34 : 0)), 1.4, dt); ffM.visible = ff.glow > .02; if (!ffM.visible) return;
    const g = ff.glow, pulse = .82 + .18 * Math.sin(t * 2.3), r = .125 * sc; R.body.getWorldQuaternion(ffq); ffc.copy(typeof camera !== 'undefined' ? camera.position : ff.body).sub(ff.body); const cd = ffc.length() || 1; ffc.multiplyScalar(1 / cd); ffax.set(0, 0, 1).applyQuaternion(ffq); const along = Math.abs(ffax.dot(ffc));
    [[1.35, .34], [2.1, .2], [3.2, .12]].forEach(([a, b], i) => { ffs.set(r * a, r * a * .95, r * a * 1.8); ffm4.compose(ff.body, ffq, ffs); ffM.setMatrixAt(i, ffm4); const c = b * g * pulse; ffM.setColorAt(i, ffcol.setRGB(.9 * c, .78 * c, .36 * c)); });
    for (let j = 0; j < 6; j++) { const b = ff.belly[j]; if (!b) { ffM.setMatrixAt(3 + j, ffm4.makeScale(0, 0, 0)); continue; } const ph = b.ph, bl = .6 + .4 * Math.sin(t * (2.4 + j * .4) + ph), s = .034 * sc * (.7 + .6 * bl) * smooth(0, 1.2, 54 - b.q.gone + 4) * smooth(0, 1.5, b.q.gone);
      ffv.set(Math.sin(t * 1.9 + ph) * .055, .015 + Math.sin(t * 2.6 + ph * 2.1) * .045, -.03 + Math.cos(t * 1.4 + ph * 1.7) * .13); R.body.localToWorld(ffv); ffv.addScaledVector(ffc, sc * (.15 + .2 * along)); ffs.set(s, s, s); ffm4.compose(ffv, ffq0, ffs); ffM.setMatrixAt(3 + j, ffm4); ffM.setColorAt(3 + j, ffcol.setRGB(1.5, 1.25, .6)); }
    ffM.instanceMatrix.needsUpdate = true; ffM.instanceColor.needsUpdate = true; }
   
  let lastPT = 0, lastS = null, wasPlay = false, wasFalling = false, wasMining = null, hintT = 0, pset = {};
  const pose = (k, v, rate, dt) => (pset[k] = ease(pset[k] || 0, v, rate, dt));
   
  let warmN = 0, warmM = null;
  function warm() { if (++warmN === 1) { const e = new T.BufferGeometry(), b = new T.Group(); for (const [k, n] of [['position', 3], ['normal', 3], ['color', 3], ['glow', 1], ['skinWeight', 4]]) e.setAttribute(k, new T.BufferAttribute(new Float32Array(3 * n), n)); e.setAttribute('skinIndex', new T.BufferAttribute(new Uint16Array(12), 4)); e.boundingSphere = new T.Sphere(V3(), 1); e.userData.noWeld = 1; b.position.copy(hero.pos); scene.add(b); b.updateMatrixWorld(true);
      warmM = [GM, FM].map(mat => {   const pl = new T.Mesh(e, mat); pl.castShadow = true; pl.frustumCulled = false; pl.userData.keep = true; b.add(pl); const m = new T.SkinnedMesh(e, mat); m.castShadow = true; m.frustumCulled = false; m.userData.keep = true; b.add(m); m.bind(new T.Skeleton([b]), new T.Matrix4()); return m; }); warmM.root = b; }
    else if (warmN === 4) shadowWarm();   else if (warmN === 8 && warmM) { scene.remove(warmM.root); for (const m of warmM) m.skeleton.dispose(); warmM[0].geometry.dispose(); warmM = null; } }
  const shadowWarm = () => { if (window.__skinShadowWarm || typeof renderer === 'undefined' || typeof camera === 'undefined') return; window.__skinShadowWarm = 1; try { const rt = new T.WebGLRenderTarget(4, 4), prev = renderer.getRenderTarget(), au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(prev); renderer.shadowMap.autoUpdate = au; rt.dispose(); } catch (e) { console.error('shadow warm', e); } };
  function late(t, dt) {
    if (SKYE && warmN < 8) { try { warm(); } catch (e) { warmN = 8; console.error('skyelook warm', e); } }
    if (!S) return; if (S !== lastS) { lastS = S; lastPT = S.playtime; lookKey = ''; if (rig) { scene.remove(rig.root); rig = null; } o.mode = 'nest'; o.sz = 0; o.stepCd = 12; o.rollT = 0; o.spurt = null; o.find = null; o.naming = 0; o.hatching = 0; mound.visible = dart.visible = false; }
    const g = S.griffin || {}, p = hero.pos, play = state.play, dp = Math.max(0, Math.min(.2, S.playtime - lastPT)); lastPT = S.playtime;  
    for (const s of sparks) { if (s.t > 1) { s.m.visible = false; continue; } s.t += dt; s.m.visible = s.t > 0; if (s.t > 0) { s.m.position.addScaledVector(s.v, dt); s.m.rotation.y += dt * 4; s.m.scale.setScalar(Math.sin(Math.min(1, s.t) * Math.PI) * 1.2); } }
     
    hcol.y1 = g.nest ? hy + .45 : hy - 5; wildEgg.visible = !g.egg; carried.visible = sling.visible = !!g.egg && !g.nest; home.visible = !!g.nest; larder.visible = !!g.nest && ST.gPouch > 6; bedding.visible = !!g.nest && !!ST.gBedding; plate.visible = !!g.nest && (g.gate | 0) > 0; lamp.visible = !!g.nest && (g.gate | 0) > 1; perchPost.visible = !!g.perch;
    if (o.roost) { o.roost.pre(o, g, dt, dp, play); if (o.roost.up) { home.visible = larder.visible = bedding.visible = plate.visible = lamp.visible = perchPost.visible = false; hcol.r = 1.95; hcol.y1 = o.roost.at.y + (o.roost.at.step > 2 ? 2.2 : .95); } }
    const inEgg = !!g.nest && !g.born; egg.visible = inEgg || !!g.born; egg.top.visible = inEgg && !o.naming && !(o.hatching > 2.6);
    if (!g.egg && play) { const dw = Math.hypot(p.x - wx, p.z - wz); if (dw < 9 && Math.abs(p.y - wy) < 6) { if (!o.toldWild) { o.toldWild = 1; toast('There is a big untidy nest at the edge of the spire, and something pale in it.', 6000); } }
      else if (!o.hinted && (hintT += dp) > 45 && !state.panel && S.stats.spire) { o.hinted = 1; const gg = G(); if ((gg.hints | 0) < 3) { gg.hints = (gg.hints | 0) + 1; Save.dirty = true; toast('A thin, lonely cry carries down from the spire. Something is up there, in a nest near the edge.', 7000); voice('ask', .8); } } }
    if (carried.visible) { carried.rotation.z = .2 + Math.sin(t * 2.3) * .03; carried.rotation.x = hero.packLag * 1.5; }
    if (inEgg) { const f = (g.hatch || 0) / GRIFFIN.hatch, done = f >= 1, gt = waiting(g), near = Math.hypot(p.x - hx, p.z - hz), close = near < 8 && Math.abs(p.y - hy) < 4;
      if (play && !done && !gt && dp > 0) { g.hatch = Math.min(Math.min(GRIFFIN.hatch, (spell(g) + ((g.gate | 0) >= spell(g) ? 1 : 0)) * 300), (g.hatch || 0) + dp * (close ? 1.5 : 1));
        if (g.hatch >= GRIFFIN.hatch) { Save.tick('big'); sfx('fanfare'); toast('Something is happening at the nest. The egg is rocking hard enough to hear from here.', 9000); }
        else if (waiting(g)) { Save.tick(true); sfx('ding'); toast('The egg has stopped growing. It is waiting for something: go and look.', 7000); } }
      egg.cr.forEach((c, i) => c.visible = f > [.55, .75, .9][i] && !o.naming);
      o.wobble = Math.max(0, (o.wobble || 0) - dt); const amp = done ? .3 : o.wobble > 0 ? .22 : close && !gt ? .03 + f * .1 : 0, sp = done ? 11 : 6 + f * 5, burst = done ? 1 : Math.max(o.wobble > 0 ? 1 : 0, Math.pow(Math.max(0, Math.sin(t * (.7 + f))), 6));
      egg.rotation.z = Math.sin(t * sp) * amp * burst; egg.rotation.x = Math.cos(t * sp * .8) * amp * .6 * burst; egg.position.y = hy + .58 + (done ? Math.abs(Math.sin(t * 9)) * .04 : 0);
      if (close && f > .45 && !done && burst > .9 && !o.tapped) { o.tapped = 1; voice('tap', .8 + f); } if (burst < .2) o.tapped = 0;
       
      if (done && !o.naming) { if (!o.hatching && play && near < 4.5 && !state.panel && hero.grounded) { o.hatching = .001; relook(); }
        if (o.hatching) { const h0 = o.hatching; o.hatching += dt; const h = o.hatching, at = k => h0 < k && h >= k; if (at(.3) || at(1.1) || at(1.8)) voice('crack', 1 + h * .2); if (at(2.6)) { voice('crack', .7); sfx('break'); egg.rotation.set(0, 0, 0); o.shell = { p: V3(hx, hy + .74, hz), v: V3(.9, 2.6, .5), r: 0 }; }
          if (at(3.3)) voice('peep'); if (at(4.3)) voice('ask'); if (h > 5.4 && !state.panel) { o.naming = 1; o.hatching = 0; Save.tick('big'); UI.open('griffin'); } } }
      if (state.panel === 'griffin' && ((o.rf = (o.rf || 0) + dt) > .5)) { o.rf = 0; UI.render(); } }
    else { egg.rotation.set(0, 0, 0); egg.position.y = hy + .56; egg.cr.forEach(c => c.visible = !!g.born); }
    if (o.shell) { const s = o.shell; s.v.y -= 9 * dt; s.p.addScaledVector(s.v, dt); s.r += dt * 7; const gy = groundAt(s.p.x, s.p.z, s.p.y + 1); if (s.p.y < gy + .1 && s.v.y < 0) { s.p.y = gy + .1; s.v.set(0, 0, 0); s.done = 1; } }
    if (!rig && (g.born || o.hatching || o.naming)) relook();
    if (!rig) return; const R = rig, chick = !!g.born || o.hatching > 2.6 || !!o.naming; R.root.visible = chick; if (!chick) return;
    if (PACE) paceFrame(g, p, play, dp, dt);
    const fl = g.born ? g.stage | 0 : 0, sc = g.born ? size() : .95; R.root.scale.setScalar(sc); o.t += dt; if (state.panel === 'griffin' && g.born && ((o.rf = (o.rf || 0) + dt) > 1)) { o.rf = 0; UI.render(); }
    R_ = R;
     
    let nq = null, crouch = 0, pitch = 0, headYaw = 0, headPit = 0, headTilt = 0, wing = 0, flap = 0, tailUp = .2, eyeShut = 0, beakOpen = 0, puff = 0, sit = 0, curl = 0, paw = 0, earBack = 0, shiver = 0, hopY = 0, kneel = 0, lookAt = null, snap = false, wig = 0, shk = 0;
    const hs = Math.hypot(hero.vel.x, hero.vel.z), night = U.uNight.value > .6;

    if (!g.born) {  
      o.pos.set(hx, hy + .34, hz); o.yaw = Math.atan2(p.x - hx, p.z - hz); sit = 1; crouch = 1; puff = -.3; lookAt = p; headTilt = Math.sin(t * 1.3) * .25; beakOpen = Math.max(0, Math.sin(t * 5)) * .5; wing = .15 + Math.max(0, Math.sin(t * 3.1)) * .2; snap = true;
    } else {
      if (o.fetch && o.mode !== 'fetch') dropFetch(); if (g.carry && o.mode !== 'fetch' && play && hero.grounded) { spawnChunk(g.carry, p.x, p.y + 1, p.z, null); G().carry = null; carry.visible = false; } o.wind = Math.min(1, o.wind + GRIFFIN.fetch.regain * dp);
      if (!play) { o.mode = 'nest'; wasPlay = false; }
      else if (!wasPlay || (wasFalling && !state.falling)) { if (!g.stay && !(!wasPlay && o.roost && o.roost.wake(o, g))) { o.pos.copy(p); const a = hero.yaw + 2.2; o.pos.x += Math.sin(a) * 2.5; o.pos.z += Math.cos(a) * 2.5; const gy = onGround(o.pos.x, o.pos.z, p.y); if (gy === null) o.pos.copy(p); else o.pos.y = gy; R.root.position.copy(o.pos); o.mode = 'follow'; o.greetT = 3; voice('trill'); } }
      wasPlay = play; wasFalling = state.falling; if (state.falling && !o.squawked) { o.squawked = 1; voice('squawk'); } if (!state.falling) o.squawked = 0;
       
      if (play && !g.stay && dp > 0) { g.together = (g.together || 0) + dp; if (g.together > 60) { g.together -= 60; grow(1); if (hero.pos.y > 60) tally('temper', 'bold', .5); } if (hero.glide > .5) { o.glideT = (o.glideT || 0) + dp; if (o.glideT > 20) { o.glideT = 0; tally('temper', 'bold'); } } }
      o.idle = hs < .3 && hero.grounded && !(hero.mine > .3) ? (o.idle || 0) + dt : 0; o.airT = hero.grounded ? 0 : (o.airT || 0) + dt; o.runT = hs > 7.2 ? (o.runT || 0) + dt : 0; o.slowT = hero.grounded && hs < 3.2 ? (o.slowT || 0) + dt : 0;
      const far = Math.hypot(p.x - o.pos.x, p.z - o.pos.z), storm = lightning.phase === 1 && Math.hypot(lightning.x - p.x, lightning.z - p.z) < 16;
       
       
      o.onT = (o.onT || 0) + dt; o.offCd = (o.offCd || 0) - dt; const quick = !!state.zip || !!state.skiff || hero.glide > .5 || state.falling || o.airT > 1.5;
      const moving = quick || (o.offCd <= 0 && (o.runT > 1.2 || (o.mode === 'follow' && (far > 15 || o.blocked > .9)))) || ((o.mode === 'ride' || o.mode === 'fly') && (o.runT > 0 || !hero.grounded));
       
      const wantRide = play && !g.stay && !fl && (moving || cold.on || storm), wantFly = play && !g.stay && !!fl && moving;
      if (g.stay && !['nest', 'hop', 'first'].includes(o.mode)) { if (o.roost && o.roost.up) { if (o.mode !== 'ride') o.mode = 'nest'; } else if (o.mode === 'fly' || o.mode === 'fetch') { const gy = groundAt(o.pos.x, o.pos.z, o.pos.y + 1); if (gy > -1e3 && o.pos.y - gy < 6) o.pos.y = gy; else o.pos.set(hx + 1, hy, hz + 1); } if (o.mode === 'ride') hopTo(tmp.set(p.x + 1, p.y, p.z), 'nest'); else o.mode = 'nest'; }
      else if (!g.stay && o.mode === 'nest' && play && !(o.roost && o.roost.hold)) { if (o.perched) { o.perched = 0; o.mode = 'fly'; o.flyTo = null; o.fv.set(0, 2, 0); } else o.mode = 'follow'; }
       
      if (!fl && g.perch && (g.grow || 0) >= GRIFFIN.fledge && o.mode === 'ride' && hero.glide > .5) { if ((o.ffT = (o.ffT || 0) + dt) > 1.2) { const gg = G(); gg.stage = 1; gg.grow2 = 0; o.pos.copy(perch); relook(); o.mode = 'fly'; o.flyTo = null; o.fv.copy(hero.vel); o.fv.y += 3; Save.tick('big'); sfx('fanfare'); voice('trill'); sparkle(o.pos, 5); say('$N lets go of your pack. For one terrible moment he drops, and then his wings catch and he is flying beside you, shrieking with joy. He has fledged. He will fly with you now, wherever you go.', 12000); return; } } else o.ffT = 0;
      if (o.find && (o.find.t += dp) > 240) { o.find = null; mound.visible = dart.visible = false; G().digAt = S.playtime + 120; if (o.mode === 'dig') o.mode = 'follow'; }
       
      const wantsLift = liftPressed(); if (play && hero.grounded && p.y > (g.top ?? -1e9) + .5 && fl > 1) { G().top = p.y; Save.dirty = true; }
      if (wantsLift && ST.gWhistle && play && hero.grounded && o.mode !== 'mount' && !o.carry && !o.fetch && (g.stay || ['nap', 'nest', 'perch'].includes(o.mode) || o.roam || o.pos.distanceTo(p) > (fl > 2 ? 16 : 5))) whistle(g, p);
      if (o.mode === 'mount' && wantsLift && o.ride && o.ride.in <= 0) endRide();
      if (fl > 2 && wantsLift && play && g.stay && hero.grounded && !o.carry && o.mode !== 'mount') tryMount(g, p);
      if (fl > 1 && play && !g.stay && !o.carry && o.mode !== 'mount') { if (hero.grounded && (g.liftAt || 0) <= S.playtime) o.liftOK = 1;
        if (!state.falling && (g.catchAt || 0) <= S.playtime && hero.glide < .5 && hero.vel.y < -20 && (p.y < -22 || (typeof safe !== 'undefined' && p.y < safe.y - 32 && groundAt(p.x, p.z, p.y) < -1000))) startCatch();
        else if (fl > 2 && wantsLift) tryMount(g, p);
        if (o.callMount > 0) { o.callMount -= dt; if (!hero.grounded || state.panel) o.callMount = 0; else if (o.pos.distanceTo(p) < 9 && o.mode !== 'hop') { o.callMount = 0; tryMount(g, p); } }
        else if (wantsLift && hero.glide > .5 && inLane(p)) { voice('ask'); say('$N cannot lift you here. The air is pouring downward.', 3500); }
        else if (wantsLift && hero.glide > .5 && !state.zip && o.mode === 'fly' && !o.flyTo) { const room = typeof safe !== 'undefined' ? safe.y + GRIFFIN.lift.ceil - p.y : liftH(), h = Math.min(liftH(), room); if (o.liftOK && h < .5) { voice('ask'); say('$N will not take you any higher than this from where you last stood.', 3500); } else if (o.liftOK) { o.liftOK = 0; o.carry = { kind: 'lift', t: 0, h, done: 0 }; o.mode = 'carry'; voice('trill', .9); once('lift', '$N drops onto your harness, takes hold, and beats upward. He can do this once each flight, and needs a minute on the ground after.', 8000); } else { voice('ask'); if ((g.liftAt || 0) > S.playtime) say(`$N needs ${fmtT(g.liftAt - S.playtime)} more rest before he can lift you again.`, 3500); else say('$N can lift you once each flight. Land first.', 3500); } } }
      if (wantRide && ['follow', 'nap', 'point', 'watch', 'fly'].includes(o.mode) || (wantRide && o.mode === 'dig' && far > 14)) { if (far > 30) { o.mode = 'ride'; } else hopTo(null, 'ride', .42, true); voice('peep'); o.act = ''; o.onT = 0; }
      else if (wantFly && (['follow', 'nap', 'point', 'watch'].includes(o.mode) || (o.mode === 'dig' && far > 14))) { o.mode = 'fly'; o.flyTo = null; o.fv.set(0, 3.5, 0); o.act = ''; voice('peep'); o.onT = 0; }
      else if (o.mode === 'ride' && !wantRide && o.slowT > 2.5 && o.onT > 6 && !state.panel) { o.offCd = 5; for (const da of temper() === 'bold' ? [.9, -.9, 2.3, -2.3, 3.14] : [2.3, -2.3, 3.14, .9, -.9]) { const a = hero.yaw + da, to = tmp.set(p.x + Math.sin(a) * 1.1, 0, p.z + Math.cos(a) * 1.1), gy = onGround(to.x, to.z, p.y); if (gy !== null) { to.y = gy; hopTo(to, 'follow', .4); break; } } }

      if (o.mode === 'hop') { const h = o.hop; h.t += dt; const k = clamp(h.t / h.T), to = h.onPack ? perch : h.to; R.root.position.lerpVectors(h.from, to, smooth(0, 1, k)); R.root.position.y += Math.sin(k * Math.PI) * (.35 + h.from.distanceTo(to) * .12); o.pos.copy(R.root.position); o.yawWant = h.onPack ? hero.yaw : Math.atan2(to.x - h.from.x, to.z - h.from.z);
        wing = 1; flap = 1; tailUp = .8; pitch = -.3 + k * .5; snap = true; if (k >= 1) { o.mode = h.then; if (h.then !== 'ride') o.pos.copy(h.to); o.land = .25; if (h.then === 'greet') o.mode = 'follow'; } }
      else if (o.mode === 'ride') {  
        o.pos.copy(perch); const gl = hero.glide, dv = hero.dive || 0; crouch = .7 + gl * .3; sit = 1 - gl; wing = gl * (1 - dv * .8) + (state.zip ? .3 : 0); flap = gl > .5 ? .08 : 0; tailUp = .5 + gl * .4; earBack = clamp(hs / 14 + gl * .6 + (state.zip ? .8 : 0)); headPit = -.15 - gl * .5 + dv * .4; eyeShut = dv > .5 ? .6 : 0;
        headYaw = gl > .5 ? Math.sin(t * .9) * .25 : .75 + Math.sin(t * .5) * .35; if (state.zip) { beakOpen = .7; if (!o.zipped) { o.zipped = 1; voice('trill', 1.2); } } else o.zipped = 0;
        if (cold.on) { puff = .5; shiver = 1; crouch = 1; eyeShut = .5; headPit = .3; once('cold', '$N burrows down into your pack, out of the wind, with only his beak showing.', 6000); }
        if (storm) { crouch = 1; eyeShut = 1; shiver = 1; earBack = 1; headPit = .5; headYaw = 0; once('storm', '$N has seen what lightning does, and is hiding behind your head.', 6000); }
        if (night && hs < 1 && hero.grounded && !storm && !cold.on) { eyeShut = 1; headPit = .45; headYaw = .5; curl = .5; }  
        const vent = hero.glide > .5 && hero.vel.y > 3; if (vent && !o.vented) { o.vented = 1; voice('trill', 1.3); tally('temper', 'bold'); } if (!vent && hero.grounded) o.vented = 0; if (vent) { wing = 1; flap = .5; beakOpen = .5; }
         
        if (o.target && o.target.alive && Math.hypot(o.target.x - p.x, o.target.z - p.z) < 30) { lookAt = o.target; headPit = 0; paw = 1; } }
      else if (o.mode === 'first') { if (!o.sad) o.mode = 'follow'; else { const q = sadPose(o.sad.t); o.blocked = 0; crouch = q.crouch; wing = q.wing; kneel = q.kneel; puff = q.puff; tailUp = q.tailUp; headYaw = q.headYaw * (wrap(o.sad.a + Math.PI - o.sad.h) > 0 ? 1 : -1); headPit = q.headPit; headTilt = q.headTilt; eyeShut = q.eyeShut; beakOpen = q.beakOpen; earBack = q.earBack; shk = q.shk; if (q.look) lookAt = p; } }
      else if (o.mode === 'mount') { const r = o.ride; if (!r) o.mode = 'follow'; else { snap = r.in <= 0 && !(r.look > 0) && !r.show; o.blocked = 0;
          if (r.q && r.in > 0) { const u = r.up || 0; crouch = .35 * Math.sin(u * Math.PI) + .5 * smooth(.7, .85, u) * (1 - smooth(.9, 1, u)); tailUp = .7; wing = .25 * Math.sin(u * Math.PI); headYaw = u > .02 ? -r.q.s * 1.1 * u : 0; headPit = u > .02 ? -.1 : 0; }
          else if (r.show > 0 && !r.air) { const up = frRear(r), T0 = FRT.show - r.show; wing = Math.max(up, .9 * (1 - smooth(.1, .45, T0))); flap = up * .8; pitch = -.55 * up; paw = up; tailUp = .4 + .5 * up; headPit = -.35 * up; beakOpen = up > .5 ? .8 : 0; puff = up * .6; crouch = T0 < .3 ? .6 : .5 * smooth(1.6, 1.8, T0) * (1 - smooth(1.9, 2.2, T0)); }
          else if (r.look > 0 && !r.air) { const b = smooth(0, .3, 1.7 - r.look) * (1 - smooth(1.35, 1.7, 1.7 - r.look)), sd = r.q ? -r.q.s : 1; headYaw = 1.5 * sd * b; headPit = -.25 * b; headTilt = .25 * b; tailUp = .8; beakOpen = r.look < 1.2 && r.look > .9 ? .4 : 0; }
          else if (r.in > 0) { wing = 1; flap = 1; tailUp = .8; }
          else if (r.air) { const spent = o.rs <= 0; wing = r.dive ? .42 : 1; flap = r.bt < .56 ? 1.2 : spent ? .55 : .07; tailUp = .45; earBack = .5 + r.dive * .5; headPit = r.dive ? .45 : .12; beakOpen = spent ? .6 : r.dive ? .3 : 0; eyeShut = r.dive ? .35 : 0; headYaw = clamp(-r.bank * .8, -.5, .5); if (r.flare > .05) { const f = r.flare; flap = Math.max(flap, .95 * f); pitch = -.38 * f; tailUp = .45 + .4 * f; headPit = .12 - .3 * f; paw = f; } }
          else { const tired = o.rs < .35; tailUp = .55; wing = r.landed > 0 ? .8 : tired ? .2 : 0; crouch = r.landed > 0 ? .6 : 0; beakOpen = tired ? .4 + Math.sin(t * 8) * .25 : 0; headPit = tired ? .2 : 0; earBack = clamp(o.speed / 5); pitch = -clamp((o.speed - 5) / 12, 0, .12);
            if ((r.still || 0) > 4 && !tired) { const c = (r.still - 4) % 11; if (c < 2.6) { const b = Math.sin(c / 2.6 * Math.PI); headYaw = 1.25 * b; headTilt = .25 * b; if (c > 1 && c < 1.2) eyeShut = 1; } else if (c > 6 && c < 7.2) { wing = .35 * Math.sin((c - 6) / 1.2 * Math.PI); puff = .4; } } } } }
      else if (o.mode === 'carry') { const c = o.carry; c.t += dt; wing = 1; flap = 1.25; tailUp = .7; earBack = 1; headPit = .5; o.yawWant = hero.yaw; hero.wantGlide = c.kind === 'lift';
        if (c.kind === 'catch') { const k = clamp(c.t / c.T), e = smooth(0, 1, k); p.lerpVectors(c.from, c.to, e); p.y += Math.sin(k * Math.PI) * Math.min(6, 2 + c.from.distanceTo(c.to) * .08) - (1 - e) * Math.min(3, c.t * 6) * (k < .3 ? 1 : 0); hero.vel.set(0, 0, 0); hero.grounded = false; hero.glide = 0; look.lerp(p, 1 - Math.exp(-6 * dt));
          if (k >= 1) { p.copy(c.to); hero.grounded = true; const gg = G(); gg.catchAt = S.playtime + GRIFFIN.catchRest * (ST.gStraps ? .5 : 1); gg.caught = (gg.caught | 0) + 1; o.carry = null; o.mode = 'fly'; o.flyTo = null; o.fv.set(0, 1, 0); grow(3); tally('temper', 'bold'); Save.tick(true); sfx('ding'); say(`$N sets you down, lands beside you and pretends it was nothing. His wings are shaking. He will need ${Math.round(GRIFFIN.catchRest / 60)} minutes before he can do that again.`, 9000); } }
        else { const sp = GRIFFIN.lift.speed * smooth(0, .3, c.t) * (.25 + .75 * smooth(0, .8, c.h - c.done)), dy = Math.min(sp * dt, c.h - c.done); p.y += dy; c.done += dy; if (hero.vel.y < 0) hero.vel.y = 0;
          if (c.done >= c.h - .001 || hero.glide < .4 || hero.grounded || c.t > 6) { const gg = G(); gg.liftAt = S.playtime + GRIFFIN.lift.rest; gg.lifts = (gg.lifts | 0) + 1; o.carry = null; o.mode = 'fly'; o.flyTo = null; o.fv.copy(hero.vel); grow(1); Save.dirty = true; voice('chirp'); } }
        o.pos.set(p.x, p.y + 1.55 + sc * .1, p.z - 0); o.fv.set(0, 0, 0); o.fpW = 0; }
      else if (o.mode === 'fly') { wing = 1; tailUp = .5; earBack = .6;
        if (o.flyTo) { const d = flyStep(o.flyTo.x, o.flyTo.y + .08, o.flyTo.z, 10, dt); flap = .75; pitch = -.2; if (d < .3) { o.pos.copy(o.flyTo); o.flyTo = null; o.mode = 'follow'; o.land = .25; o.fv.set(0, 0, 0); } }
        else { const side = temper() === 'bold' ? 1.9 : -1.9, gl = hero.glide > .5, upd = gl && hero.vel.y > 1.2 && !state.zip; o.updK = ease(o.updK || 0, upd ? 1 : 0, upd ? 1.2 : 3, dt); if (upd) { o.updA = (o.updA ?? hero.yaw + side) + dt * 1.7 * (side > 0 ? 1 : -1); if ((o.updT = (o.updT || 0) + dt) > 2.5) once('updraft', '$N loves rising air: he wheels round you all the way up.', 5000); } else { o.updA = undefined; o.updT = 0; }
          const a = upd ? o.updA : hero.yaw + side, rad = (PACE ? Math.max(1.9, .6 * sc + .65) : 1.9) + o.updK * 1.0; if (PACE) rollStep(gl && hs > 5 && !upd && !state.zip && !(hero.dive > .3) && had('roll'), dt, side); flyStep(p.x + Math.sin(a) * rad, p.y + 1.5 + (PACE ? Math.max(0, sc - 2.3) * .3 : 0) + Math.sin(t * 1.3) * .15 + o.updK * Math.sin(t * .9) * .5, p.z + Math.cos(a) * rad, 14, dt, hero.vel);
          flap = gl && hs > 5 ? (Math.sin(t * .8) > .55 ? .6 : .1) : .7; if (o.updK > .5) { flap = .08; pitch = -.12; } if (o.rollT > 0) { flap = 0; wing = .72; earBack = 1; tailUp = .4; beakOpen = .5; } if (state.zip || (hero.dive || 0) > .5) beakOpen = .5; if (gl && dp > 0 && (o.flyG = (o.flyG || 0) + dp) > 30) { o.flyG = 0; grow(1); }
          if (!wantFly && o.slowT > 1.5 && o.onT > 4 && hero.grounded && !state.panel) { o.offCd = 5; for (const da of [2.3, -2.3, 3.14, .9, -.9]) { const b = hero.yaw + da, ld = PACE ? Math.max(1.2, .36 * sc + .35) : 1.2, x = p.x + Math.sin(b) * ld, z = p.z + Math.cos(b) * ld, gy = onGround(x, z, p.y); if (gy !== null) { o.flyTo = V3(x, gy, z); break; } } }
          else tryFetch(g, p, dt); } }
      else if (o.mode === 'fetch') { const f = o.fetch, c = f.c, q = c.m.position, bu = top('build', ['strong', 'swift', 'keen']), spd = 13 + (bu === 'swift' ? 4 : 0); wing = 1; flap = .8; tailUp = .5; earBack = .8; f.t += dt;
        if (f.st === 0) { if (f.fall) { c.v.y = Math.max(c.v.y - 22 * dt, -7); c.v.x *= .98; c.v.z *= .98; q.addScaledVector(c.v, dt); c.m.rotation.x += dt * 5; }
          if ((!f.fall && !chunks.includes(c)) || f.t > 9 || q.y < -40) { dropFetch(); o.mode = 'fly'; o.fetchCd = 2; }
          else { const d = flyStep(q.x, q.y + .22, q.z, f.fall ? spd + 12 : spd, dt, f.fall ? c.v : null); headPit = .4; if (d < .55) { if (!f.fall) chunks.splice(chunks.indexOf(c), 1); scene.remove(c.m); f.st = 1; f.t = 0; G().carry = c.item; carryShow(c.item); voice('chirp'); Save.dirty = true; } } }
        else { const d = flyStep(p.x, p.y + 1.25, p.z, spd + 6, dt, hero.vel); if (d < 1.1 || f.t > 12) { const gg = G(), it = gg.carry; if (it) { if (packRoom() > 0 && !state.falling) { give(S.pack, it); sfx('pick'); hero.squashV += .6; } else spawnChunk(it, p.x, p.y + 1, p.z, null); } gg.carry = null; carry.visible = false; gg.fetched = (gg.fetched | 0) + 1; grow(.4);
            o.wind = Math.max(0, o.wind - GRIFFIN.fetch.cost * (bu === 'strong' ? .7 : 1) * (f.fall ? 1.6 : 1)); o.fetchCd = GRIFFIN.fetch.rest * (bu === 'swift' ? .7 : 1); o.fetch = null; o.mode = 'fly'; o.flyTo = null; UI.bump(); Save.dirty = true;
            if (!once(f.fall ? 'catch' : 'fetch', f.fall ? '$N folds his wings, drops after the piece that went over the edge, and comes back up with it. He looks as surprised as you are.' : '$N has gone after a piece that rolled out of your reach, and drops it in your pack as if the idea had been his own.', 8000) && o.wind < .2) once('tired', '$N lands with his beak open and his wings drooping. He needs to get his breath back before he fetches anything else.', 7000); } } }
      else if (o.mode === 'nest' && o.roost && (nq = o.roost.step(o, g, dt, t, play))) { ({ crouch = 0, pitch = 0, headYaw = 0, headPit = 0, headTilt = 0, wing = 0, flap = 0, tailUp = .2, eyeShut = 0, beakOpen = 0, puff = 0, sit = 0, curl = 0, paw = 0, kneel = 0, look: lookAt = null, snap = false } = nq); }
      else if (o.mode === 'nest') { const d = o.perched ? 0 : walk(hx + .15, hz + .1, .12, 4, dt); if (d < 1.2 || (o.blocked > .4 && d < 3)) { if (PACE && fl > 1 && roofSpot()) { if (!o.perched && play && far < 40) { o.perched = 1; hopTo(roofV, 'nest', 1.1); } else { o.perched = 1; o.pos.copy(roofV); } } else if (fl && g.perch) { o.pos.set(px, perchTop, pz); o.perched = 1; } else o.pos.set(hx, hy + .4, hz); sit = 1; const back = far < 7; if (g.stay && back && !o.sulked && S.playtime - (g.leftAt || 0) > 240) { o.sulked = 1; o.sulkT = 4; once('sulk', '$N has seen you. $N is not looking at you.', 5000); } if (far > 14) o.sulked = 0;
          if ((o.sulkT = (o.sulkT || 0) - dt) > 0) { o.yawWant = Math.atan2(p.x - hx, p.z - hz) + Math.PI; headYaw = Math.sin(t * 1.5) > .9 ? 1.2 : 0; tailUp = -.2 + Math.abs(Math.sin(t * 6)) * .5; puff = .3; } else if (far > 12 || !play) { curl = 1; eyeShut = 1; } else { o.yawWant = Math.atan2(p.x - hx, p.z - hz); lookAt = p; headTilt = Math.sin(t * .8) * .2; } if (PACE && fl > 1 && roofOK) { sit = 0; crouch = 1; o.yawWant = Math.PI / 2; if (curl) curl = .85; } } }
      else if (o.mode === 'nap') { curl = 1; eyeShut = 1; sit = 1; o.speed = 0; if (o.idle < .5 || far > 5 || asking()) { o.mode = 'follow'; voice('yawn'); o.act = 'stretch'; o.actT = 1.2; } }
      else if (o.mode === 'dig') { const f = o.find; if (!f) o.mode = 'follow'; else { const d = walk(f.x + .45, f.z, .15, 6.5, dt); if (d < .4) { if (!f.ready) { f.ready = true; mound.position.set(f.x, f.y, f.z); mound.visible = true; mound.scale.setScalar(.01); digSt.x = f.x; digSt.z = f.z; digSt.y = f.y; voice('ask'); UI.bump(); once('dig', '$N is scratching at the ground and looking back at you. Something is buried there.', 6500); }
            o.yawWant = Math.atan2(f.x - o.pos.x, f.z - o.pos.z); const near = Math.hypot(p.x - f.x, p.z - f.z) < 3; if (near) { lookAt = p; sit = .6; tailUp = 1; wing = .3 + Math.sin(t * 9) * .15; } else { headPit = .7; crouch = .35 + Math.abs(Math.sin(t * 13)) * .2; paw = Math.sin(t * 13); tailUp = .9; if (Math.sin(t * 2) > .97) voice('peep'); if (Math.sin(t * .9) > .8) { lookAt = p; headPit = 0; paw = 0; } } }
          else { tailUp = .7; headPit = .25; } if (f.ready) mound.scale.setScalar(ease(mound.scale.x, 1, 3, dt)); } }
      else if (o.mode === 'point') { const n = o.target; if (!n || !n.alive || (o.pointT -= dt) <= 0 || far > 18) { o.mode = 'follow'; o.senseCd = 25; if (n && !n.alive) {   } o.keepDart = ST.gGoggles ? 56 : 14; }
        else { const dh = Math.hypot(p.x - n.x, p.z - n.z), reach = Math.min(Math.max(0, dh - n.r - .8), 4.5), d = walk(p.x + (n.x - p.x) / dh * reach, p.z + (n.z - p.z) / dh * reach, .25, 7, dt);  
          if (d < .5 || o.blocked > .3) { o.yawWant = Math.atan2(n.x - o.pos.x, n.z - o.pos.z); o.speed = 0; if (!o.arrived) { o.arrived = 1; voice('chirp'); once('point', '$N has gone stiff as a weathervane, one foot up, beak aimed at something. He has a nose for ore and for things in the ground.', 7500); }
             
            paw = 1; tailUp = .55; crouch = .15; pitch = .12; wing = .12; headPit = n.d.dig ? .35 : -.05; if (Math.sin(t * 1.7) > .75) { lookAt = p; paw = .6; } if (Math.sin(t * 2.3) > .985) voice('peep', 1.1);
            if (dh < n.r + 2.6) { o.mode = 'follow'; o.act = 'proud'; o.actT = 1.8; voice('trill'); o.senseCd = 30; o.keepDart = ST.gGoggles ? 80 : 20; o.watch = { n, t: 90 }; } } } }
      else if (o.mode === 'follow') { const tm = temper();
         
        const a_ = hero.yaw + (tm === 'bold' ? .7 : tm === 'curious' ? 2.3 + Math.sin(o.t * .23) * 1.2 : 2.4), rad = tm === 'bold' ? 1.9 : tm === 'gentle' ? .95 : tm === 'curious' ? 1.7 : 1.3;
        const big = PACE && fl ? .36 * sc + .3 : 0, a = big > 1.12 ? hero.yaw + 1.4 * (o.sideS || 1) : a_, rd = Math.max(big, o.idle > 1 ? Math.min(rad, 1) : rad); let tx = p.x + Math.sin(a) * rd, tz = p.z + Math.cos(a) * rd, stop = o.idle > 1 ? .5 : .35, topS = 6.6 + sc;
        const mn = hero.mine > .3 && mining.target ? mining.target : null, watching = !!mn && !!o.watch && o.watch.n === mn;  
         
        o.workT = Math.max(0, (o.workT || 0) - dt); if (hero.mine > .3) o.workT = 14; else if (hs > 3.5) o.workT = Math.min(o.workT, .4); if (!o.anchor) o.anchor = p.clone(); if (Math.hypot(p.x - o.anchor.x, p.z - o.anchor.z) > 5 || !hero.grounded) { o.anchor.copy(p); o.workT = Math.min(o.workT, 2.5); } if (FF) ffWork(p, hs);
        { const lv = pracLevel(), busy = !!o.act && o.act !== 'prac', ok = lv && play && hero.grounded && !(o.greetT > 0) && !watching && !hungry() && !state.panel && !busy && !o.find && hs < 3.5 && !state.zip;
          if (o.prac) { if (!ok || Math.hypot(o.prac.x - p.x, o.prac.z - p.z) > 9 || (!o.prac.st && (o.prac.w = (o.prac.w || 0) + dt) > 6)) pracEnd(); }
          else if (ok && !stones.some(s => s.st) && (o.idle > 2.5 || (hero.mine > .3 && o.workT > 0)) && (o.pracCd = (o.pracCd ?? 14) - dp) <= 0) { const kn = lv > 2 && (stage() > 2 || (o.pracI = (o.pracI | 0) + 1) % 3 !== 0); if (pracStart(p, kn)) { o.pracCd = stage() > 2 ? 14 : lv > 2 ? 30 : GRIFFIN.prac.every[stage() < 2 ? 0 : growth() < GRIFFIN.prac.stones[2] ? 1 : 2]; } else o.pracCd = 5; } }
        const roamOK = !o.prac && o.workT > 0 && hero.grounded && !(o.greetT > 0) && !watching && !hungry() && (FF || !state.panel) && o.act !== 'smelter' && o.act !== 'gift' && o.act !== 'pet' && o.act !== 'eat';
        if (!roamOK) o.roam = null; else { let rm = o.roam; if (rm && !rm.st) rm.t -= dt; if (!rm || rm.t <= 0 || o.blocked > .5 || Math.hypot(rm.x - p.x, rm.z - p.z) > 12.5) { if (rm && rm.st && o.act) rm.t = .2; else { rm = null; for (let k = 0; k < 8 && !rm; k++) { const a = Math.random() * 6.2832, d = 3.5 + Math.random() * 6.5, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d, y = onGround(x, z, p.y); if (y !== null && Math.abs(y - p.y) < 2.5 && onGround(x + .7, z, y) !== null && onGround(x - .7, z, y) !== null && onGround(x, z + .7, y) !== null && onGround(x, z - .7, y) !== null && !colliders.some(c => Math.hypot(c.x - x, c.z - z) < c.r + .7) && !(mn && Math.hypot(x - mn.x, z - mn.z) < mn.r + 1.3) && !(FF && ffBlocks(x, z, p))) rm = { x, z, t: 8, st: 0, fast: Math.random() < .4 }; } o.roam = rm; o.blocked = 0; } } }
        if (o.greetT > 0) { o.greetT -= dt; const ga = t * 5.5; const gr_ = Math.max(1.2, big + .1); tx = p.x + Math.sin(ga) * gr_; tz = p.z + Math.cos(ga) * gr_; stop = .05; topS = 8; wing = .8; flap = .6; tailUp = 1; beakOpen = .4; hopY = Math.abs(Math.sin(t * 12)) * .07; }
        else if (watching) { const ma = Math.atan2(p.x - mn.x, p.z - mn.z) + 1.1; const wr_ = mn.r + 1.1 + Math.max(0, big - .95); tx = mn.x + Math.sin(ma) * wr_; tz = mn.z + Math.cos(ma) * wr_; stop = .2; }
        else if (o.act === 'smelter') { const s = stations.find(q => q.id === 'smelter'); if (s) { tx = s.x - .9; tz = s.z + .7; stop = .15; } }
        if (o.roam) { tx = o.roam.x; tz = o.roam.z; stop = .3; topS = o.roam.fast ? 6.2 : 3; }
        if (FF && o.roam && o.roam.st) { if (o.act === 'zoom' && o.actT > .45) { const a = ff.za + ff.zd * (2.7 - o.actT + .35) * 3.3; tx = ff.zx + Math.sin(a) * 1.15; tz = ff.zz + Math.cos(a) * 1.15; stop = .05; topS = 6 + sc; } else if (o.act === 'ffhunt' && ff.hunt) { const h = ff.hunt; if (h.t > 1.4 && h.t < 1.95) { tx = h.x; tz = h.z; stop = .2 + .22 * sc; topS = 6; } else { tx = o.pos.x; tz = o.pos.z; } } else if (o.act === 'zoom' || o.act === 'ffplay' || o.act === 'shake') { tx = o.pos.x; tz = o.pos.z; } }
        const begs = asking() && !mn && !o.act && !(o.greetT > 0) && hs < 2.5; if (begs) { const bg_ = Math.max(1.25, big + .15); tx = p.x + Math.sin(hero.yaw + .35 + (big > 1.12 ? .4 : 0)) * bg_; tz = p.z + Math.cos(hero.yaw + .35 + (big > 1.12 ? .4 : 0)) * bg_; stop = .25; }
        let pr = null; if (PACE && o.spurt && o.spurt.at) { const q = o.spurt; if (q.k == null) { tx = q.at.x; tz = q.at.z; stop = .25; topS = 5.5 + sc * .6; } else { tx = o.pos.x; tz = o.pos.z; } wing = flap = hopY = 0; } if (o.prac) { tx = o.prac.x; tz = o.prac.z; stop = .25; topS = 4.5; if (o.prac.st) { tx = o.pos.x; tz = o.pos.z; } }
        if (o.frRest > 0) { o.frRest -= dt; if (hs < 1 && !(o.greetT > 0)) { tx = o.pos.x; tz = o.pos.z; } }  
        const d = walk(tx, tz, stop, topS, dt), still = o.speed < .25; if (big > 1.12) { if (d > .9 && still && !o.roam && !o.prac && !o.act && hs < 1) { if ((o.stuckT = (o.stuckT || 0) + dt) > .8) { o.stuckT = 0; o.sideS = -(o.sideS || 1); } } else o.stuckT = 0; }
        if (o.prac && !o.prac.st && (d < .5 || (o.blocked > .4 && d < 1.2))) { const q = o.prac; q.st = 1; q.t = 0; o.act = 'prac'; o.actT = 1e9;
          if (q.kneel) { if (stage() < 3) once('kneel', '$N has gone down on his knees beside you and keeps looking at his own back, then at you. He only wants a saddle: look at the nest.', 8000); }
          else if (!q.n) once('spring', stage() > 1 ? '$N leans into the new harness, springs up and holds himself in the air. He is stronger every day.' : '$N has started practising. He springs up, beats his wings as hard as he can, and hangs there a moment longer each day.', 8000);
          else once('stone' + q.n, ['', '$N has flicked a stone onto his own back and is trying to lift it. You have an idea what he is practising for.', 'Two stones on his back now, and $N still gets off the ground.', 'Three stones, held in the air. That is very nearly the weight of you.'][q.n], 8000); }
        if (o.prac && o.prac.st) { if (o.act === 'prac') pr = pracFrame(p, dt, t); else pracEnd(); }
        if (o.roam) { const rm = o.roam; if (rm.st) rm.t -= dt; else if (d < .6) { rm.st = 1; const list = tm === 'bold' ? ['pounce', 'flap', 'pounce', 'tail', 'sniff'] : tm === 'gentle' ? ['sniff', 'preen', 'scratch', 'pounce', 'tail'] : ['sniff', 'pounce', 'sniff', 'tail', 'scratch', 'flap']; o.act = list[Math.floor(Math.random() * list.length)]; o.actT = { preen: 2.4, scratch: 1.8, tail: 1.5, flap: 1.6, pounce: 1.1, sniff: 2.4 }[o.act]; if (FF) ffPick(rm); rm.t = o.actT + .4 + Math.random() * 1.6; if (o.act === 'flap' || o.act === 'pounce') voice('peep', 1.15); once('roam', '$N has wandered off to play while you work. He will not go far, and he comes straight back when you move on.', 7000); } }
        if (watching && still) { o.yawWant = Math.atan2(mn.x - o.pos.x, mn.z - o.pos.z); sit = .7; lookAt = mn; headTilt = .25; const sw = hero.swing; if (sw > .45 && sw < .62) { eyeShut = 1; crouch = .5; earBack = 1; hopY = .03; } wasMining = mn; }
        else if (wasMining) { if (!wasMining.alive) { o.act = 'proud'; o.actT = 1.4; voice('chirp', 1.15); if (o.watch && o.watch.n === wasMining) { grow(1.5); tally('temper', 'curious'); once('mined', '$N watches the rock come apart and looks unbearably pleased with himself.', 5000); o.watch = null; } } wasMining = null; }
        if (o.watch && (o.watch.t -= dt) < 0) o.watch = null;
         
        if (pr) { crouch = pr.crouch; pitch = pr.pitch; wing = pr.wing; flap = pr.flap; tailUp = pr.tailUp; headPit = pr.headPit; headYaw = pr.headYaw; hopY = pr.hopY; kneel = pr.kneel; beakOpen = pr.beakOpen; if (pr.look) lookAt = p; }
        else if (o.act) { o.actT -= dt; const k = o.actT, A = o.act; if (k <= 0) { if (A === 'smelter') { o.mode = 'nap'; } o.act = ''; }
          else if (A === 'pet') { o.yawWant = Math.atan2(p.x - o.pos.x, p.z - o.pos.z); o.speed = 0; eyeShut = 1; headPit = -.3; headTilt = .35 + Math.sin(t * 5) * .1; crouch = .3; puff = .35; tailUp = 1; wing = .2 + Math.sin(t * 14) * .08; sit = .5; }
          else if (A === 'eat') { o.yawWant = Math.atan2(p.x - o.pos.x, p.z - o.pos.z); o.speed = 0; headPit = k > 1.2 ? .5 + Math.sin(t * 22) * .25 : -.5; beakOpen = k > 1.2 ? Math.abs(Math.sin(t * 22)) : k > .9 ? 1 : 0; tailUp = .9; wing = k < .9 ? .4 : .1; if (k < .5 && !o.burp) { o.burp = 1; voice('peep', .7); } if (k > 1) o.burp = 0; }
          else if (A === 'proud') { hopY = Math.abs(Math.sin(t * 11)) * .09; wing = .9; flap = .7; tailUp = 1; lookAt = p; beakOpen = .4; }
          else if (A === 'gift') { lookAt = p; sit = .8; tailUp = .8 + Math.sin(t * 7) * .2; headTilt = .3; puff = .2; }
          else if (A === 'stretch') { pitch = .35; crouch = .3; wing = 1; tailUp = 1; beakOpen = .8; eyeShut = 1; }
          else if (A === 'preen') { headYaw = 1.9; headPit = .45; wing = .45; sit = .8; beakOpen = Math.abs(Math.sin(t * 9)) * .5; }
          else if (A === 'scratch') { sit = 1; headTilt = -.5; headYaw = -.4; eyeShut = .7; paw = -1; }
          else if (A === 'tail') { o.yawWant = o.yaw + 2.6; headYaw = -1.3; tailUp = .5; hopY = Math.abs(Math.sin(t * 9)) * .03; }
          else if (A === 'flap') { wing = 1; flap = 1.3; hopY = Math.max(0, Math.sin((1.6 - k) * 2.2)) * .22; pitch = -.25; tailUp = .9; beakOpen = .3; if (k < .25) { hopY = 0; crouch = .6; } }
          else if (A === 'pounce') { const u = 1.1 - k; if (u < .5) { crouch = .8; tailUp = .3 + Math.sin(t * 16) * .4; headPit = .2; } else { hopY = Math.sin((u - .5) / .6 * Math.PI) * .2; pitch = .4; wing = .6; paw = 1; } }
          else if (FF && (ff.fp = ffPose(A, k, t, dt, p))) { const f = ff.fp; crouch = f.crouch; pitch = f.pitch; headYaw = f.headYaw; headPit = f.headPit; headTilt = f.headTilt; wing = f.wing; flap = f.flap; tailUp = f.tailUp; eyeShut = f.eyeShut; beakOpen = f.beakOpen; puff = f.puff; sit = f.sit; paw = f.paw; earBack = f.earBack; hopY = f.hopY; wig = f.wig; shk = f.shk; if (f.look) lookAt = f.look; }
          else if (A === 'sniff') { headPit = .75; headYaw = Math.sin(t * 3) * .5; crouch = .25; tailUp = .6; }
          else if (A === 'smelter') { if (d < .4) { sit = 1; lookAt = stations.find(q => q.id === 'smelter'); puff = .2; } }
        } else if (still && !mn && !o.roam && o.greetT <= 0) { lookAt = typeof sights !== 'undefined' && sights && sights.eye || p;   headTilt = Math.sin(o.t * .7) * .18; sit = o.idle > 4 ? 1 : 0;
          if (o.idle > 2.5 && (o.nextAct = (o.nextAct || 3) - dt) <= 0) { const home_ = Math.hypot(p.x - HOME.x, p.z - HOME.z) < 16, r = hash(o.t, S.playtime), list = tm === 'bold' ? ['pounce', 'flap', 'flap', 'tail', 'preen', 'pounce'] : tm === 'curious' ? ['sniff', 'sniff', 'tail', 'pounce', 'scratch', 'preen'] : tm === 'gentle' ? ['preen', 'scratch', 'preen', 'sniff', 'flap', 'scratch'] : ['preen', 'scratch', 'flap', 'tail', 'pounce', 'sniff'];
            o.act = list[Math.floor(r * list.length)]; o.actT = { preen: 2.6, scratch: 1.8, tail: 1.5, flap: 1.6, pounce: 1.1, sniff: 2.2 }[o.act]; o.nextAct = 3 + hash(o.t, 7) * 5; if (o.act === 'flap') voice('peep', 1.2);
            if (home_ && S.smelt.length && o.idle > 8 && r > .5) { o.act = 'smelter'; o.actT = 14; once('smelter', '$N has found the warmest spot on the island: right beside the smelter.', 6000); } }
          if (o.idle > (tm === 'gentle' ? 22 : 30) && !o.act && !asking()) { o.mode = 'nap'; voice('yawn'); }
           
          if (play && o.idle > 2 && !o.act && (g.giftAt || 0) <= S.playtime && !state.panel) { G().giftAt = S.playtime + (ST.gBedding ? 480 : 720); const pool = ['stone', 'stone', 'copper_ore', 'tin_ore', 'copper_ore', 'relic'], it = pool[Math.floor(hash(S.playtime, 1, 2) * pool.length)]; spawnChunk(it, o.pos.x, o.pos.y + .4, o.pos.z, null); o.act = 'gift'; o.actT = 3; voice('chirp'); grow(1); Save.dirty = true; say(`$N drops something at your feet and stares at you until you notice: ${ITEMS[it].name.toLowerCase()}.`, 6000); } }
        if (hungry() && still && !o.act && !mn && o.idle > 1 && Math.sin(t * .8) > .92 && !o.begged) { o.begged = 1; voice('ask'); beakOpen = 1; once('hungry', '$N is opening and shutting his beak at you. He is hungry: stand by him with ore in your pack, or feed him at the nest.', 7500); } if (Math.sin(t * .8) < 0) o.begged = 0;
        if (begs && still) { o.yawWant = Math.atan2(p.x - o.pos.x, p.z - o.pos.z); lookAt = p; sit = .7; paw = .5 + Math.sin(t * 3) * .5; tailUp = .9; headTilt = Math.sin(t * 1.6) * .3; beakOpen = Math.max(0, Math.sin(t * 5)) * .8; }
        if (hungry() && still && !o.act) { beakOpen = Math.max(beakOpen, Math.max(0, Math.sin(t * 6)) * .6); headPit = -.25; }
        if (fl && still && o.wind < .3 && !o.act) { beakOpen = .4 + Math.sin(t * 9) * .3; wing = .25; headPit = .15; }
        if (fl && !o.act && !mn && o.greetT <= 0 && tryFetch(g, p, dt)) {   }
         
        o.senseCd = (o.senseCd || 6) - dt;
        if (play && !state.panel && !mn && o.greetT <= 0 && o.senseCd <= 0 && hero.grounded && !o.act) { o.senseCd = 1.5; const homeD = Math.hypot(p.x - HOME.x, p.z - HOME.z), keen = top('build', ['strong', 'swift', 'keen']) === 'keen' ? 6 : 0;
          if (!o.find && (g.digAt || 0) <= S.playtime && homeD > 16 && hs < 6) { const f = findSpot(); if (f) { o.find = f; o.mode = 'dig'; voice('ask'); } }
          else if (homeD > 12) { o.recent = (o.recent || []).filter(q => q.t > S.playtime); const short = shortOf(); let best = null, bw = 1e9; for (const n of nodes) { if (!n.alive || !nodeOpen(n) || n.type === 'stone' || Math.abs(n.y - p.y) > 5 || o.recent.some(q => q.id === n.id)) continue; const dh = Math.hypot(n.x - p.x, n.z - p.z); if (dh < 5 || dh > (ST.gScent ? 25.5 : 17) + keen + (short && short.has(n.d.item) ? 10 : 0)) continue; const w = dh * (n.d.dig ? .5 : n.d.crystal ? .75 : 1) * (short && short.has(n.d.item) ? .3 : 1); if (w < bw) { bw = w; best = n; } }
            if (best) { if (short && short.has(best.d.item) && (o.eyeTold = o.eyeTold || {})[best.d.item] !== short.for) { o.eyeTold[best.d.item] = short.for; say(`$N has his eye on ${ITEMS[best.d.item].name.toLowerCase()}: you are short of it for ${short.for}.`, 6000); } o.mode = 'point'; o.target = best; o.pointT = 11; o.arrived = 0; o.recent.push({ id: best.id, t: S.playtime + 300 }); } } } }
    }
     
    { const tg = o.mode === 'point' && o.arrived ? o.target : o.find && o.find.ready ? o.find : (o.keepDart = (o.keepDart || 0) - dt) > 0 && o.target && o.target.alive ? o.target : null; if (o.mode === 'ride' && o.target && !(o.keepDart > 0)) o.target = null;
      dart.visible = !!tg && play; if (tg) { const top_ = tg.size ? tg.y + 1.5 * tg.size + .5 : tg.y + .9; dart.position.set(tg.x, top_ + Math.sin(t * 3.2) * .12, tg.z); dart.rotation.y = t * 1.6; } }

    if (o.prac && o.mode !== 'follow') pracEnd();
     
    const flying = (o.mode === 'nest' && !!o.roost && o.roost.air) || o.mode === 'fly' || o.mode === 'fetch' || o.mode === 'carry' || (o.mode === 'mount' && !!o.ride && (o.ride.air || (o.ride.in > 0 && !o.ride.q))), loft = !!(o.prac && o.prac.air), air = flying || loft || o.mode === 'hop', k9 = snap ? 1 : 1 - Math.exp(-9 * dt), run = clamp((o.speed || 0) / 4.5), G_ = o.gait || 0; o.land = Math.max(0, (o.land || 0) - dt);
    if (o.mode === 'ride') { R.root.position.copy(perch); R.root.quaternion.copy(perchQ); }
    else { if (o.mode !== 'hop') { R.root.position.set(o.pos.x, o.pos.y, o.pos.z); } const dy_ = o.yawWant !== undefined ? wrap(o.yawWant - o.yaw) : 0; o.yaw += dy_ * (1 - Math.exp(-(o.mode === 'hop' ? 20 : flying ? 7 : 11) * dt)); o.fp = ease(o.fp || 0, flying ? o.fpW || 0 : 0, 6, dt); o.fr = ease(o.fr || 0, flying ? (o.mode === 'mount' && o.ride ? o.ride.bank : clamp(dy_ * -1.4, -.7, .7)) : 0, 5, dt); const rl_ = PACE && o.mode === 'fly' && o.rollT > 0 ? rollAt() : 0; if (Math.abs(o.fp) + Math.abs(o.fr) + Math.abs(rl_) > .002) R.root.quaternion.setFromEuler(eul.set(o.fp, o.yaw, o.fr + rl_, 'YXZ')); else R.root.quaternion.setFromAxisAngle(UP, o.yaw); }
    if (carry.visible && carry.parent !== R.head) R.head.add(carry);
    pet.x = o.pos.x; pet.z = o.pos.z; pet.y = o.pos.y;
    { const ask = play && asking() && !['mount', 'carry', 'hop', 'fetch', 'first'].includes(o.mode) && !o.sadWant && !state.panel && !state.falling && !(window.arrive && window.arrive.quiet), it = ask ? foodNow() : null; bubble.visible = !!it;
      if (it) { if (bubbleItem.geometry !== (chunkGeo[it] || chunkGeo.stone)) bubbleItem.geometry = chunkGeo[it] || chunkGeo.stone; R.head.getWorldPosition(tmp); const k = 1 + sc * .22; bubble.position.set(tmp.x, tmp.y + .2 * sc + .3 * k + Math.abs(Math.sin(t * 2.6)) * .07, tmp.z); bubble.scale.setScalar(k); if (typeof camera !== 'undefined') bubble.quaternion.copy(camera.quaternion); bubbleItem.rotation.y = t * 1.4;
        if (o.toldMeal !== (g.fedAt || 0) && hero.grounded && (o.askT = (o.askT || 0) + dt) > 2) { o.toldMeal = g.fedAt || 0; o.askT = 0; voice('ask'); say(`$N is hungry. ${state.pad ? 'Press X' : 'Press F'} beside him to feed him ${ITEMS[it].name.toLowerCase()}.`, 6000); } } else o.askT = 0; }
    if (U.uPal) { if (o.mode === 'ride' || !play) U.uPal.value.set(0, -999, 0); else U.uPal.value.copy(R.root.position); }
    if (fl && o.mode !== 'mount' && typeof cold !== 'undefined' && cold.on) { puff = Math.max(puff, .65); earBack = Math.max(earBack, .5); }
    if (o.showK != null) { const k = o.showK, up = smooth(.08, .3, k) * (1 - smooth(.8, 1, k)); crouch = k < .1 ? .5 : 0; sit = 0; curl = 0; paw = 0; pitch = -.5 * up; wing = up; flap = up * (k > .3 && k < .62 ? 1 : 0); tailUp = .2 + .7 * up; headPit = -.45 * up; headYaw = 0; headTilt = 0; puff = up * .6; beakOpen = k > .34 && k < .5 ? .8 : 0; eyeShut = 0; earBack = 0; lookAt = null;
      if ((o.showSp = (o.showSp || 0) - dt) <= 0 && up > .6) { o.showSp = .22; R.sun.getWorldPosition(tmp); sparkle(tmp, 2); } if (k >= 1) o.showK = null; }
    if (PACE && o.spurt && o.spurt.k != null && o.mode === 'follow') { const k = o.spurt.k, up = smooth(.22, .42, k) * (1 - smooth(.78, 1, k)), dn = smooth(0, .12, k) * (1 - smooth(.2, .34, k)); crouch = dn * 1.1; sit = 0; curl = 0; paw = up * (o.spurt.rear ? 1 : 0); hopY = 0; o.roam = null; wing = up; flap = up * (k > .46 && k < .74 ? .75 : 0); pitch = -(o.spurt.rear ? .62 : .4) * up; tailUp = .2 + .7 * up; headPit = .3 * dn - .4 * up; headYaw = 0; headTilt = 0; puff = up * .7 + dn * .3; beakOpen = k > .45 && k < .68 ? .85 : 0; eyeShut = dn; earBack = 0; lookAt = null; o.act = ''; }
    if (FF && ff.hic > 0) { const h = Math.sin((.5 - ff.hic) / .5 * Math.PI); hopY = Math.max(hopY, h * .07); beakOpen = Math.max(beakOpen, h * .8); puff = Math.max(puff, h * .3); }
    const Pc = pose('crouch', crouch, 9, dt), Ps = pose('sit', sit, 7, dt), Pcu = pose('curl', curl, 4, dt), Pw = pose('wing', wing, 10, dt), Pf = pose('flap', flap, 10, dt), Pt = pose('tail', tailUp, 6, dt), Pe = pose('eye', eyeShut, 14, dt), Pb = pose('beak', beakOpen, 16, dt), Pp = pose('puff', puff, 5, dt), Ppaw = pose('paw', paw, 12, dt), Pear = pose('ear', earBack, 8, dt), Ppi = pose('pitch', pitch, 9, dt), Ph = pose('hop', hopY, 22, dt), Pk = pose('kneel', kneel, 7, dt);
    const mv = clamp((o.speed || 0) / .7), gal = (o.gal || 0) * mv, amp = mv * lerp(.5, 1, gal), bound = Math.cos(G_ - .5) * gal * 1.6, hop = (Math.abs(Math.sin(G_)) * .22 * (1 - gal) + Math.max(0, Math.sin(G_ - 1.2)) * 1.35 * gal) * mv, breath = Math.sin(t * (Pcu > .5 ? 1.5 : 3.1)), shv = shiver ? Math.sin(t * 47) * .006 : 0;
    R.all.position.set(shv, (hop * .06 + Ph - (o.land > 0 ? Math.sin(o.land / .25 * Math.PI) * .03 : 0)) , 0);
    if (RV && o.mode === 'mount' && o.ride && o.ride.air && o.ride.bt < .56) R.all.position.y += Math.sin(o.ride.bt / .56 * 6.2832) * .021 * (1 - o.ride.bt);  
    R.body.position.y = .2 + fl * .035 + (fl > 1 ? .01 : 0) - Pc * .05 - Ps * .035 - Pcu * .07 - Pk * .085; R.body.rotation.set(-run * .1 + bound * .1 + Ppi - Ps * .32 + Pcu * .1 + Pk * .04, 0, Pcu * .35 + (loft ? o.prac.roll || 0 : 0));
    const pf = 1 + Pp * .22 + breath * .018; R.body.scale.set(pf, pf * (1 - Pc * .06), 1 + Pp * .1); R.ruff.scale.setScalar(1 + Pp * .5 + breath * .03);
    if (FF) { const w = pose('wig', wig, 12, dt), s2 = pose('shk', shk, 16, dt); if (w + s2 > .005) { R.body.rotation.y += Math.sin(t * 19) * .14 * w; R.body.rotation.z += Math.sin(t * 31) * .2 * s2; R.all.position.x += Math.sin(t * 31 + 1.5) * .012 * s2; } }
     
    if (lookAt) { tmp.set(lookAt.x - o.pos.x, 0, lookAt.z - o.pos.z); const base = o.mode === 'ride' ? hero.yaw : o.yaw, a = wrap(Math.atan2(tmp.x, tmp.z) - base); headYaw = clamp(a, -1.5, 1.5); const dy = (lookAt.y ?? 0) + (lookAt === p ? 1.4 : .4) - (o.pos.y + .4); headPit += clamp(-Math.atan2(dy, Math.max(.6, tmp.length())) * .7, -.7, .5); }
    o.dart = (o.dart || 0) - dt; if (o.dart < 0 && !lookAt && !Pcu) { o.dart = .6 + hash(t, 2) * 2.2; o.dy = (hash(t, 5) - .5) * .7; o.dp = (hash(t, 9) - .5) * .25; }  
    const hy_ = headYaw + (lookAt || Pcu > .3 ? 0 : (o.dy || 0)) + Pcu * 2.1, hp_ = headPit + (lookAt ? 0 : (o.dp || 0)) + Ps * .3 + Pcu * .5 - run * .1 - bound * .07;
    R.neck.rotation.y += (hy_ * .55 - R.neck.rotation.y) * (snap ? 1 : 1 - Math.exp(-16 * dt)); R.neck.rotation.x += (hp_ * .5 - Ppi - R.neck.rotation.x) * k9; R.head.rotation.y = R.neck.rotation.y * .8; R.head.rotation.x = R.neck.rotation.x * .9; R.head.rotation.z += (headTilt + (FF && pset.shk > .01 ? Math.sin(t * 31 + 1.1) * .45 * pset.shk : 0) - R.head.rotation.z) * k9;
    R.neck.position.y = .1 - Pc * .03 - Pcu * .05; R.jaw.rotation.x = Pb * .55; R.head.scale.setScalar(HK[fl] * (1 + Pp * .06));
    o.blink = (o.blink ?? 2) - dt; if (o.blink < -.11) o.blink = 1.2 + hash(t, 3, 1) * 3.4; const lid = Math.max(Pe, o.blink < 0 ? 1 : 0); R.eyes.forEach(e => e.scale.y = 1 - lid * .9);
    R.ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.set(.8 + Pear * .9 + Pcu * .5 - Pb * .2 + Math.sin(t * 1.3 + i) * .04 + (hash(Math.floor(t * 1.5), i) > .93 ? -.35 : 0), s * (.5 + Pear * .2), 0); }); R.crest.rotation.x = -Pear * .5 + Pp * .5 + (o.act === 'proud' || o.greetT > 0 ? .5 : 0);
     
    R.wings.forEach((w, i) => { const s = i ? -1 : 1, beat = Math.sin(t * (fl ? 13 : 30) + i * .2) * Pf; w.rotation.set(Pw * .15, -s * Pw * 1.25, s * (.1 + Pw * .35 + beat * .7) + s * breath * .012); w.hand.rotation.y = -s * (Pw * .5 - .25 * (1 - Pw)); if (fl) { w.scale.set(1.35, 1.3, 1.7); w.visible = Pw < .5; } else w.scale.setScalar(.92 + Pw * .25); });
    if (R.fly) R.fly.forEach((w, i) => { const s = i ? -1 : 1, open = smooth(.45, 1, Pw), slow = o.mode === 'mount' && o.ride && o.ride.air ? o.ride.wb : Math.sin(t * (flying || loft ? 9 : 13)), beat = slow * Pf; w.visible = Pw >= .5; w.scale.setScalar((.35 + open * .65) * (fl > 2 ? 1.3 : fl > 1 ? 1.18 : 1)); w.rotation.set(-.08 + (flying || loft ? 0 : -.5), s * (1 - open) * 1.1, s * (.12 + beat * .75)); w.hand.rotation.set(0, s * (1 - open) * .9, s * (-.1 - beat * .45 + Math.cos(t * (flying || loft ? 9 : 13)) * Pf * .3)); });
     
    R.front.forEach((l, i) => { const ph = G_ + 6.2832 * (i ? lerp(-.25, .09, gal) : lerp(.25, 0, gal)), sw = Math.sin(ph) * .95 * amp, lift = i === 0 ? Math.max(0, Ppaw) : 0, scr = 0; l.rotation.x = sw - Ps * .1 - Pcu * 1.1 - lift * .9 + (air ? -.7 : 0) - Ppi; l.foot.rotation.x = -l.rotation.x * .8 + lift * .9 - R.body.rotation.x; l.position.y = -.05 + Math.max(0, Math.cos(ph)) * .034 * amp + lift * .035 + Pc * .03 + Pcu * .05; if (Pk > .01) { l.rotation.x = lerp(l.rotation.x, -1.38, Pk); l.foot.rotation.x = lerp(l.foot.rotation.x, 1.25, Pk); l.position.y += Pk * -.012; } if (o.mode === 'dig' && Ppaw) l.rotation.x += Math.sin(t * 26 + i * 3) * .5 * Math.abs(Ppaw); });
    R.back.forEach((l, i) => { const ph = G_ + 6.2832 * (i ? lerp(.5, .59, gal) : lerp(0, .5, gal)), sw = Math.sin(ph) * 1.0 * amp, scr = Ppaw < 0 && i === 0 ? -Ppaw : 0; l.rotation.x = sw - Ps * 1.25 - Pc * .5 - Pcu * 1.2 + (air ? .8 : 0) - scr * 1.6 + (scr ? Math.sin(t * 30) * .25 : 0); l.rotation.z = (i ? 1 : -1) * (Ps * .25 + scr * .5); l.low.rotation.x = Ps * 1.9 + Pc * .8 + Pcu * 1.6 + Math.max(0, Math.cos(ph)) * .9 * amp + scr * 1.2; l.foot.rotation.x = -l.rotation.x - l.low.rotation.x - R.body.rotation.x + scr * .6; if (Pk > .01) { l.rotation.x = lerp(l.rotation.x, -1.15, Pk); l.low.rotation.x = lerp(l.low.rotation.x, 1.95, Pk); l.foot.rotation.x = -l.rotation.x - l.low.rotation.x - R.body.rotation.x; l.position.y = -.025 + Pk * .03; } else l.position.y = -.025; });
     
    { const wag = smooth(.62, .95, Pt) * (1 - Pcu) * (1 - gal); o.tailPh = (o.tailPh || 0) + dt * (1.5 + wag * 6.5 + mv * 1.5); o.tailA = ease(o.tailA ?? .07, .07 + wag * .15, 4, dt);  
      R.tail.forEach((j, i) => { j.rotation.y = Math.sin(o.tailPh - i * .7) * o.tailA * (.7 + i * .25) * (1 - Pcu) * (1 - gal * .6) + Pcu * .75; j.rotation.x = (i ? .3 : -.45) * (Pt - .15) * 1.25 - (i ? 0 : Ps * .5) + (o.mode === 'point' && o.arrived ? (i ? -.05 : .35) : 0) + (i ? 0 : -bound * .12) + gal * (i ? -.12 : .2) + (1 - Pcu) * (1 - Ps * .6) * ((i ? .27 : -.5) + Math.sin(o.tailPh * 1.3 - i * .9) * (.04 + .07 * mv) * (1 - gal)); }); }
    if (RV && o.mode === 'mount' && o.ride && o.ride.air) { const r = o.ride, n = R.tail.length, u = clamp(r.s / 26); R.tail.forEach((j, i) => { j.rotation.y += r.bank * .5 * (i + 1) / n + Math.sin(t * (2.2 + u * 2.4) - i * .9) * .07 * u; j.rotation.x += (r.bt < .56 ? Math.sin(r.bt / .56 * 6.2832 - i * .7) * .13 : 0) + (r.settle ? .16 : 0); }); }  
    pracStones(R, dt);
    if (play && hungry()) pouchEat(); { const rg = !!g.regalia && !g.regalOff; R.regal.visible = R.mantle.visible = rg; R.scarf.visible = !!g.scarf; R.collar.visible = !!g.collar && !rg; if (rg) { const k = o.showK, b = k == null ? 0 : Math.sin(Math.min(1, k) * Math.PI); R.sun.rotation.z = k == null ? Math.sin(t * .6) * .12 : k * 6.2832 * 2; R.sun.scale.setScalar(1 + b * .9 + (k == null ? 0 : Math.sin(k * 40) * .04 * b)); } } R.goggles.visible = !!ST.gGoggles; R.pouch.visible = !!ST.gPouch; R.bags.visible = !!ST.gBags && (g.stage | 0) > 1; if (PACE) paceLate(R, g, t, dt, play);
  }
   
  const shellTop = new T.Mesh(EGG.top, GM); shellTop.castShadow = true; shellTop.scale.setScalar(1.2); shellTop.visible = false; scene.add(shellTop);
  const shellFrame = () => { const g = S && S.griffin || {}; if (o.roost && o.roost.up) shellTop.visible = false; else if (o.shell) { shellTop.visible = true; shellTop.position.copy(o.shell.p); shellTop.rotation.set(o.shell.done ? 2.7 : o.shell.r, 0, o.shell.done ? .3 : o.shell.r * .6); } else if (g.born) { shellTop.visible = true; shellTop.position.set(hx + .75, hy + .12, hz + .55); shellTop.rotation.set(2.7, 0, .3); } else shellTop.visible = false; };

   
  const heroAnimate = hero.animate;
  hero.animate = (t, dt) => { if (o.sad || o.sadWant) { const pt = S.playtime, adv = o.sadPt !== pt; o.sadPt = pt; sadPre(adv || (o.sad && state.panel) ? dt : 0); } if (o.mode === 'mount' && o.ride && S) ridePre(dt); else if (state.ride) state.ride = false; heroAnimate(t, dt); const py = (hero.packTech | 0) >= 6 ? .8 : .74; perch.set(.2, .46, .02); hero.pack.localToWorld(perch); hero.pack.getWorldQuaternion(perchQ); late(t, dt); shellFrame(); if (rig) rig.root.updateMatrixWorld(true); if (FF) ffAfter(t, dt); if (o.mode === 'mount' && o.ride) { ridePost(); if (RV && (o.ride.in <= .2 || o.ride.q)) { if (hero.light) hero.light.intensity *= .2;   o.rvScarf(t, dt); } } if (o.sad) sadPost(); };
  Object.defineProperty(o, 'rig', { get: () => rig }); o.build = build; o.hopTo = hopTo; o.walk = walk; o.flyStep = flyStep; o.gaitStep = gaitStep; o.asking = asking; o.say = say; o.endRide = endRide; o.rideInfo = () => ({ flaps: rideN(), air: rideT(), ceil: rideCeil() }); o.pace = PACE ? { steps: GRIFFIN.steps, sizeTo, tall, plumeN, had, minsTxt, paceLine } : null; o.pracStart = pracStart; o.pracLevel = pracLevel; o.stones = stones; o.voice = voice; o.relook = relook; o.flies = FF ? ffFlies : null; o.ff = ff; o.home = { x: hx, y: hy, z: hz }; o.wild = { x: wx, y: wy, z: wz };
  return o;
})();
