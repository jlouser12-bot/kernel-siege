'use strict';
// frost-data.js: items, rocks and upgrades of the frost crown roads (layer 5). Loaded right after data.js, before save.js and game.js.
// Ids here are new. Never rename one. The three end materials grow only at the far end of their road, once it is finished.
const FROST_GATE = true; // the Ruin line needs the three parts of the builders' hoist (never for a save that already owns the Ruin line)
Object.assign(ITEMS, {
  geyserite:  { name: 'Geyserite', price: 560, color: '#f3e6d0', natural: true },
  northlight: { name: 'Northlight', price: 600, color: '#7fe8c0', natural: true, glow: 1 },
  ivory:      { name: 'Spiral ivory', price: 580, color: '#efe6cf', natural: true },
});
Object.assign(NODE_TYPES, {
  geyserite:  { name: 'Geyserite', item: 'geyserite', hp: 230, drops: 4, tier: 7, regrow: 1500, road5: ['n', 'boil'] },
  northlight: { name: 'Northlight', item: 'northlight', hp: 210, drops: 4, tier: 7, regrow: 1500, crystal: true, road5: ['l', 'loom'] },
  ivory:      { name: 'Spiral ivory', item: 'ivory', hp: 230, drops: 4, tier: 7, regrow: 1500, road5: ['w', 'jaw'] },
});
NODES.push(
  ['geyserite', 'frostn7', 7.2, -2.5, 1.1], ['geyserite', 'frostn7', -6, -4.5, 1.0], ['geyserite', 'frostn7', -2.5, 7.2, 1.1], ['geyserite', 'frostn7', 3, -7.2, 1.0], ['geyserite', 'frostn7', -8.5, -.5, 1.0],
  ['northlight', 'frostl7', 3.5, 5.5, 1.1], ['northlight', 'frostl7', -3.5, 5.5, 1.0], ['northlight', 'frostl7', 5.5, 1, 1.1], ['northlight', 'frostl7', -5.5, 1.5, 1.0], ['northlight', 'frostl7', 0, 6.8, 1.0],
  ['ivory', 'frostw7', 2.2, 1.9, 1.1], ['ivory', 'frostw7', 2.8, -.8, 1.0], ['ivory', 'frostw7', -.7, 3.1, 1.0], ['ivory', 'frostw7', .7, -3.1, 1.1], ['ivory', 'frostw7', -2.2, -4.1, 1.0],
  ['glacier', 'frostl3', 3, -2.6, 1.1], ['glacier', 'frostl6', 4.4, -1.8, 1.0], ['glacier', 'frostl7', 7, -4.5, 1.1], // ice along the Lightway, so the way up does not stop to wait for it. Keep these last: a rock's shape goes by its place in the list
);
const frostNodeOpen = n => { const r = typeof S !== 'undefined' && S && S.road5, k = n.d.road5; return !!(ST.cable6 && r && r[k[0]] && r[k[0]][k[1]]); };
// what the rocks look like (called from game.js once its helpers exist): told apart by shape, never by colour
const FROST_NODEGEO = () => ({
  // geyserite: a pale mound of knobs stacked on knobs
  geyserite: [0, 1].map(s => paint(merge([[0, .35, 0, .62], [.55, .28, .2, .42], [-.5, .25, -.25, .4], [.1, .85, .05, .4], [-.15, 1.2, 0, .27], [.45, .7, -.3, .25], [-.4, .62, .35, .24]].map((p, i) => move(new T.SphereGeometry(p[3], 9, 7), p[0] * (s ? -1 : 1), p[1], p[2]))), (v, c) => c.set('#cdb9a0').lerp(C('#fff6e6'), clamp(v.y / 1.3)))),
  // northlight: a fan of thin blades
  northlight: [0, 1].map(s => paint(merge([-2, -1, 0, 1, 2].map(i => move(new T.BoxGeometry(.16, 1.9 - Math.abs(i) * .28, .05), 0, .85 - Math.abs(i) * .12, 0, 0, s * .6, -i * .36).translate(i * .2, 0, 0)).concat([move(new T.CylinderGeometry(.34, .42, .16, 8), 0, .06, 0)])), (v, c) => c.set('#3fcf9a').lerp(C('#e6f0ff'), clamp(v.y / 1.6)), .6)),
  // spiral ivory: a twisted horn
  ivory: [0, 1].map(s => paint(merge([move(new T.ConeGeometry(.34, 2.1, 9), 0, 1.0, 0)].concat([0, 1, 2, 3, 4].map(i => move(new T.TorusGeometry(.33 - i * .058, .045, 5, 10), 0, .22 + i * .36, 0, 1.5708 + .28, 0, 0))).concat([move(new T.ConeGeometry(.2, 1.1, 8), .5 * (s ? 1 : -1), .5, .2, 0, 0, s ? -.4 : .4)])), (v, c) => c.set('#cfc2a6').lerp(C('#fffaf0'), clamp(v.y / 2)))),
});
// what a carried piece looks like (merged into the piece shapes in game.js)
const FROST_FORMS = () => ({
  geyserite: () => merge([move(new T.SphereGeometry(.12, 8, 6), 0, -.08, 0), move(new T.SphereGeometry(.09, 8, 6), 0, .06, 0), move(new T.SphereGeometry(.06, 8, 6), 0, .16, 0)]), // three knobs stacked, a little snowman
  northlight: () => merge([-1, 0, 1].map(i => move(new T.BoxGeometry(.05, .32 - Math.abs(i) * .06, .03), i * .07, 0, 0, 0, 0, -i * .4))), // a fan of three blades
  ivory: () => merge([move(new T.ConeGeometry(.09, .4, 8), 0, 0, 0), move(new T.TorusGeometry(.075, .02, 4, 8), 0, -.1, 0, 1.85), move(new T.TorusGeometry(.05, .02, 4, 8), 0, .02, 0, 1.85)]), // a horn with two turns round it
});
{ const ins = (after, ...list) => { const i = UPGRADES.findIndex(u => u.id === after); UPGRADES.splice(i < 0 ? UPGRADES.length : i + 1, 0, ...list); };
  ins('n_aurora',
    { id: 'n_kettle', track: 'network', name: 'Kettle line', desc: 'A long cable from the white isle to the Cauldron at the top of the Frozen falls. The second trip for geyserite takes a minute, not a climb.', mats: { geyserite: 4, starmetal: 4, cloudsteel: 6 }, needs: 'n_cable7', fx: { kettleLine: 1 } },
    { id: 'n_loom', track: 'network', name: 'Loom line', desc: 'A long cable from the white isle to the Loom at the end of the Lightway. The second trip for northlight takes a minute.', mats: { northlight: 4, starmetal: 4, cloudsteel: 6 }, needs: 'n_cable7', fx: { loomLine: 1 } },
    { id: 'n_jaw', track: 'network', name: 'Jaw line', desc: 'A very long cable from the white isle out to the Jaw at the end of the Whale road. The second trip for spiral ivory takes a minute.', mats: { ivory: 4, starmetal: 4, cloudsteel: 6 }, needs: 'n_cable7', fx: { jawLine: 1 } },
    { id: 'n_trolley', track: 'network', name: 'Ivory trolley', desc: 'A wheel of spiral ivory that never binds. You ride every cable nearly twice as fast, and you can let go part way along (jump) and open your wings from there.', mats: { ivory: 8, starmetal: 4 }, needs: 'n_cable7', fx: { trolley: 1 } },
    { id: 'n_lightpost', track: 'network', name: 'Mirror posts', desc: 'Two small posts of northlight that throw a bridge of light between them. Set one where you stand, cross over, set the other (pack menu): a bridge you can walk, up to 34 m long. Three bridges can stand at once. Each takes 2 northlight and 2 cloudsteel, and you get them back when you take a post up.', mats: { northlight: 8, cloudsteel: 6 }, needs: 'n_cable7', fx: { lightPosts: 3 } });
  ins('f_pearl',
    { id: 'f_claws', track: 'foot', name: 'Ice claws', desc: 'Geyserite spikes for your gloves, warm to the touch. Fly at any face of ice and you catch it in mid-air, and your grip on ice lasts twice as long.', mats: { geyserite: 8, starmetal: 3 }, needs: 'f_sky', fx: { iceClaws: 1 } });
  ins('g_mast_rope',
    { id: 'g_hoist_boiler', track: 'project', name: 'Builders\' hoist: the boiler', desc: 'The line to the ruins is too long and too steep to haul by hand. The builders left the footing of a hoist on the upper white isle, in three parts. This one makes its steam. Geyserite grows at the Cauldron, at the top of the Frozen falls, north of the Hot spring.', mats: { geyserite: 20, starmetal: 6 }, needs: 'n_cable8', fx: { hoistBoiler: 1 } },
    { id: 'g_hoist_lamp', track: 'project', name: 'Builders\' hoist: the guide lamp', desc: 'A lamp of northlight on the hoist arm, so the line can be laid true in the dark between the skies. Northlight grows at the Loom, at the end of the Lightway, south-east of the Aurora ledge.', mats: { northlight: 20, glacier: 8 }, needs: 'n_cable8', fx: { hoistLamp: 1 } },
    { id: 'g_hoist_drum', track: 'project', name: 'Builders\' hoist: the winding drum', desc: 'A drum of spiral ivory, the only thing smooth and hard enough to wind a line that long. Spiral ivory grows in the Jaw, at the end of the Whale road, east of the Whale fall.', mats: { ivory: 20, cloudsteel: 8 }, needs: 'n_cable8', fx: { hoistDrum: 1 } });
  Object.assign(BASE_STATS, { kettleLine: 0, loomLine: 0, jawLine: 0, trolley: 0, lightPosts: 0, iceClaws: 0, hoistBoiler: 0, hoistLamp: 0, hoistDrum: 0, emberWings: 0 });
  // the gate: the Ruin line asks for whichever hoist part is still missing
  const ruin = UPGRADES.find(u => u.id === 'n_cable9');
  if (ruin && FROST_GATE) { const plain = ruin.needs, was = ruin.desc; Object.defineProperty(ruin, 'needs', { get() { const up = typeof S !== 'undefined' && S && S.up; if (!up || up.n_cable9 || !up[plain]) return plain; return ['g_hoist_boiler', 'g_hoist_lamp', 'g_hoist_drum'].find(id => !up[id]) || plain; }, enumerable: true });
    Object.defineProperty(ruin, 'desc', { get() { const up = typeof S !== 'undefined' && S && S.up; return up && !up.n_cable9 ? was + ' The climb is too long to haul by hand: it needs the builders\' hoist, all three parts (Great works).' : was; }, enumerable: true }); }
}
