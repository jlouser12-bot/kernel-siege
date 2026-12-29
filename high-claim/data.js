// Everything the game knows about: materials, ore rocks, smelting recipes and the upgrade catalog.
// New content is added by adding entries here. Never rename or remove an id: saves refer to them.
const GAME_TITLE = 'High Claim'; // working title

const ITEMS = {
  stone:      { name: 'Stone',        price: 1,  color: '#a58a93', natural: true },
  copper_ore: { name: 'Copper ore',   price: 3,  color: '#e08a4c', natural: true },
  tin_ore:    { name: 'Tin ore',      price: 5,  color: '#b9d2de', natural: true },
  skyglass:   { name: 'Skyglass',     price: 32, color: '#5df2ff', natural: true, glow: 1 },
  copper:     { name: 'Copper ingot', price: 9,  color: '#f09a55', bar: true },
  tin:        { name: 'Tin ingot',    price: 14, color: '#d6e6ee', bar: true },
  bronze:     { name: 'Bronze bar',   price: 32, color: '#e0b04e', bar: true },
};

// tier = the pick needed to break it
const NODE_TYPES = {
  stone:    { name: 'Stone',      item: 'stone',      hp: 6,  drops: 5, tier: 0, regrow: 1200, base: ['#6b5068', '#b98f8a'], vein: null },
  copper:   { name: 'Copper ore', item: 'copper_ore', hp: 9,  drops: 5, tier: 0, regrow: 1500, base: ['#5d4560', '#a98078'], vein: '#ff9a4a' },
  tin:      { name: 'Tin ore',    item: 'tin_ore',    hp: 12, drops: 4, tier: 1, regrow: 1800, base: ['#4b5570', '#8f9ab0'], vein: '#d8f0ff' },
  skyglass: { name: 'Skyglass',   item: 'skyglass',   hp: 18, drops: 3, tier: 2, regrow: 2400, crystal: true },
};

// [type, island, x, z, size]: x and z are measured from the island's centre
const NODES = [
  // home island: stone and copper
  ['stone', 'main', 2, -3, 1.0], ['stone', 'main', -6, 5, 1.2], ['stone', 'main', 12, 3, 1.1], ['stone', 'main', -1, 11, .9], ['stone', 'main', 9, 15, .9],
  ['stone', 'main', -18, 5.5, 1.2], ['stone', 'main', 5, -16, 1.3], ['stone', 'main', -7.5, -3, 1.0], ['stone', 'main', 19, 14, 1.1], ['stone', 'main', -22, -6, 1.0], ['stone', 'main', -3, 20, 1.0],
  ['copper', 'main', -2.5, 4.5, 1.0], ['copper', 'main', 14.5, 6.5, 1.1], ['copper', 'main', -9, 12, 1.0], ['copper', 'main', -15, -9, 1.2], ['copper', 'main', 1, -19, 1.1],
  ['copper', 'main', 22, -2, 1.0], ['copper', 'main', -24, 2, 1.1], ['copper', 'main', 7, 23, 1.0], ['copper', 'main', -9, -18, 1.1], ['copper', 'main', 24, -9, 1.0],
  ['skyglass', 'main', 16, -12.5, 1.0],
  // east island, over the bridge: tin
  ['tin', 'east', 3, 2, 1.1], ['tin', 'east', -3, -4, 1.0], ['tin', 'east', 5, -3, 1.0], ['tin', 'east', -1, 5, 1.2], ['tin', 'east', -5, 1.5, 1.0], ['tin', 'east', 1, -6, 1.0],
  ['copper', 'east', 6.5, 3, 1.0], ['stone', 'east', -4, 5.5, 1.0], ['stone', 'east', 2, 6.5, .9],
  // the spire, up the stepping stones: skyglass
  ['skyglass', 'spire', -1.5, .4, 1.3], ['skyglass', 'spire', 2.6, -1.8, 1.0], ['skyglass', 'spire', -3.4, 2.4, .9], ['skyglass', 'spire', 1.5, 3.5, .9],
  ['tin', 'spire', 3.8, 1.2, 1.0], ['tin', 'spire', -3.5, -2.5, 1.0],
];

const RECIPES = [
  { id: 'copper', name: 'Copper ingot', in: { copper_ore: 2 }, out: 'copper', time: 8 },
  { id: 'tin',    name: 'Tin ingot',    in: { tin_ore: 2 },    out: 'tin',    time: 10 },
  { id: 'bronze', name: 'Bronze bar',   in: { copper: 1, tin: 1 }, out: 'bronze', time: 12 },
];

const TRACKS = [
  { id: 'workshop', name: 'Workshop' }, { id: 'tools', name: 'Tools' }, { id: 'foot', name: 'On foot' },
  { id: 'air', name: 'In the air' }, { id: 'network', name: 'Network' }, { id: 'pack', name: 'Pack' }, { id: 'gadgets', name: 'Gadgets' },
];

// Each track is a ladder, top to bottom. You always see what you own, the next step in full, and the one
// after that as a silhouette. `fx` is merged into your stats when owned. `locked` steps wait for a later sky layer.
const UPGRADES = [
  { id: 'w_smelter', track: 'workshop', name: 'Relight the smelter', desc: 'Patch the old furnace so it can melt ore into ingots.', coin: 8, mats: { stone: 6 }, fx: { smelter: 1 } },
  { id: 'w_bellows', track: 'workshop', name: 'Leather bellows', desc: 'The smelter works twice as fast.', coin: 45, mats: { copper: 4, stone: 8 }, needs: 'w_smelter', fx: { smeltSpeed: 2 } },
  { id: 'w_twin', track: 'workshop', name: 'Twin crucible', desc: 'The smelter melts two batches at once.', coin: 220, mats: { bronze: 6, skyglass: 2 }, needs: 'w_smelter', fx: { smeltSlots: 2 } },
  { id: 'w_crusher', track: 'workshop', name: 'Ore crusher', desc: 'A wind-driven machine for the next sky.', locked: true },

  { id: 't_pick1', track: 'tools', name: 'Copper pick', desc: 'Breaks rock twice as fast. Hard enough for tin.', coin: 20, mats: { copper: 3 }, fx: { pickTier: 1, pickPower: 2 } },
  { id: 't_pick2', track: 'tools', name: 'Bronze pick', desc: 'Faster again, and the first pick that can cut skyglass.', coin: 90, mats: { bronze: 4, copper: 2 }, fx: { pickTier: 2, pickPower: 3, swing: .5 } },
  { id: 't_pick3', track: 'tools', name: 'Skyglass-edged pick', desc: 'A singing edge that splits most rock in a blow or two.', coin: 280, mats: { skyglass: 4, bronze: 5 }, fx: { pickTier: 3, pickPower: 6, swing: .42 } },
  { id: 't_charge', track: 'tools', name: 'Small blast charge', desc: 'Something louder, for the next sky.', locked: true },

  { id: 'f_spring', track: 'foot', name: 'Spring-heel boots', desc: 'Jump a good deal higher.', coin: 25, mats: { copper: 2, stone: 6 }, fx: { jump: 1.22 } },
  { id: 'f_trail', track: 'foot', name: 'Trail soles', desc: 'Walk and run faster.', coin: 70, mats: { tin: 3, copper: 2 }, fx: { speed: 1.18 } },
  { id: 'f_gust', track: 'foot', name: 'Gust boots', desc: 'Kick off the air for a second jump.', coin: 190, mats: { bronze: 3, skyglass: 2 }, fx: { airJumps: 1 } },
  { id: 'f_climb', track: 'foot', name: 'Climbing spikes', desc: 'For cliffs in the next sky.', locked: true },

  { id: 'a_glider1', track: 'air', name: 'Patchwork glider', desc: 'Hold jump in the air to glide. A fall off the edge is no longer the end of the trip.', coin: 50, mats: { copper: 5 }, fx: { glide: 1, glideSink: 2.6, glideSpeed: 9.5 } },
  { id: 'a_glider2', track: 'air', name: 'Tin-rib glider', desc: 'Lighter ribs: glide faster and sink more slowly.', coin: 130, mats: { tin: 4, bronze: 2 }, fx: { glide: 2, glideSink: 1.7, glideSpeed: 11.5 } },
  { id: 'a_glider3', track: 'air', name: 'Skyglass kite wing', desc: 'Catches rising air: pull back to climb for a few seconds.', coin: 320, mats: { skyglass: 4, bronze: 4 }, fx: { glide: 3, glideSink: 1.1, glideSpeed: 13.5, glideLift: 1 } },
  { id: 'a_balloon', track: 'air', name: 'Lift balloon', desc: 'Up, not just across. Needs gas from the next sky.', locked: true },

  { id: 'n_bridge', track: 'network', name: 'East rope bridge', desc: 'Restring the bridge to the east island, where the tin is.', coin: 15, mats: { stone: 8, copper: 2 }, fx: { bridge: 1 } },
  { id: 'n_zip', track: 'network', name: 'Spire zipline', desc: 'A fast cable between the hilltop and the spire, both ways.', coin: 160, mats: { bronze: 4, tin: 3 }, fx: { zip: 1 } },
  { id: 'n_cart', track: 'network', name: 'Ore cart line', desc: 'Carts that haul for you. Needs rails from the next sky.', locked: true },

  { id: 'p_pack1', track: 'pack', name: 'Side pouches', desc: 'Carry 10 pieces instead of 6.', coin: 20, mats: { copper: 2 }, fx: { packCap: 10, packLevel: 1 } },
  { id: 'p_pack2', track: 'pack', name: 'Frame pack', desc: 'Carry 16 pieces.', coin: 110, mats: { tin: 4, bronze: 2 }, fx: { packCap: 16, packLevel: 2 } },
  { id: 'p_pack3', track: 'pack', name: 'Prospector\'s rig', desc: 'Carry 24 pieces, with a crate lashed on top.', coin: 280, mats: { skyglass: 3, bronze: 6 }, fx: { packCap: 24, packLevel: 3 } },
  { id: 'p_smelter', track: 'pack', name: 'Pack smelter', desc: 'Melts ore while you walk. Needs a part from the next sky.', locked: true },
];

// Pack gadgets clip onto the pack and only work while they sit in a gadget slot. Slots are bought with coin.
UPGRADES.push(
  { id: 'p_magnet', track: 'gadgets', gadget: true, name: 'Lodestone clip', desc: 'Loose ore hops into your pack from several steps away.', coin: 60, mats: { tin: 3, copper: 2 }, fx: { magnet: 4.5 } },
  { id: 'p_lantern', track: 'gadgets', gadget: true, name: 'Skyglass lantern', desc: 'A far brighter, wider light at night.', coin: 80, mats: { skyglass: 1, tin: 2 }, fx: { lantern: 2.6 } },
  { id: 'p_spur', track: 'gadgets', gadget: true, name: 'Splitting wedge', desc: 'One rock in three gives an extra piece.', coin: 140, mats: { bronze: 3, copper: 4 }, fx: { bonus: .34 } },
  { id: 'p_flare', track: 'gadgets', gadget: true, name: 'Merchant flare', desc: 'Call the merchant ship from anywhere: sell straight from your pack menu.', coin: 220, mats: { skyglass: 2, bronze: 2 }, fx: { remoteSell: 1 } },
  { id: 'p_drone', track: 'gadgets', gadget: true, name: 'Clockwork fetcher', desc: 'A little helper. Needs a spring from the next sky.', locked: true },
);
const SLOT_COSTS = [120, 400, 1200, 3000]; // coin for the 2nd, 3rd, 4th and 5th gadget slot

const BASE_STATS = { lantern: 1, bonus: 0, remoteSell: 0, pickTier: 0, pickPower: 1, swing: .62, packCap: 6, packLevel: 0, jump: 1, speed: 1, airJumps: 0, glide: 0, glideSink: 3, glideSpeed: 9, glideLift: 0, magnet: 1.9, smelter: 0, smeltSpeed: 1, smeltSlots: 1, bridge: 0, zip: 0 };

// the little guide line at the top of the screen: the first one whose `done` is false is shown
const GUIDE = [
  { text: 'Walk up to a rock and hold RT to break it', keys: 'Walk up to a rock and hold the left mouse button or E to break it', done: s => s.stats.mined > 0 },
  { text: 'Loose pieces hop into your pack. Fill it, then carry it to the stockpile crate by the workshop', done: s => s.stats.unloaded > 0 },
  { text: 'Sell copper ore at the trade post for coin (the flag by the path)', done: s => s.stats.sold > 0 || s.up.w_smelter },
  { text: 'Relight the smelter: bring 6 stone and 8 coin to the workbench', done: s => s.up.w_smelter },
  { text: 'Smelt copper ore into ingots at the smelter', done: s => s.stats.smelted > 0 },
  { text: 'Craft your first upgrade at the workbench', done: s => Object.keys(s.up).length > 1 },
  { text: 'Restring the east bridge at the workbench to reach the tin', done: s => s.up.n_bridge },
  { text: 'Tin and copper make bronze. A bronze pick can cut the skyglass on the hill and the spire', done: s => s.up.t_pick2 },
  { text: 'The spire floats beyond the hilltop stepping stones. What keeps it up?', done: s => s.stats.spire > 0 },
];

const LETTER = [
  'To whoever opens this,',
  'The claim is yours now. I know it does not look like much: a leaking roof, a cold smelter and a bridge I never got round to fixing.',
  'But the rock here is good, and the rock higher up is better. I went looking for what keeps these islands in the sky. I found the start of an answer, above the storms.',
  'Start small. Break stone. Mend the smelter. Then look up.',
  'Your aunt, Maren',
];
