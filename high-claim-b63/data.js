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
  // second layer: the canyon reefs
  iron_ore:   { name: 'Iron ore',     price: 8,  color: '#c8624a', natural: true },
  sunstone:   { name: 'Sunstone',     price: 70, color: '#ffb52e', natural: true, glow: 1 },
  iron:       { name: 'Iron ingot',   price: 22, color: '#9aa3b5', bar: true },
  // third layer: the storm belt
  storm_ore:  { name: 'Stormsilver ore', price: 20, color: '#8fb6d9', natural: true },
  stormsilver:{ name: 'Stormsilver bar', price: 55, color: '#cfe6ff', bar: true },
  ember:      { name: 'Ember stone', price: 520, color: '#ff7a2a', natural: true, glow: 1 },
  embersteel: { name: 'Embersteel bar', price: 1500, color: '#ff9a4a', bar: true, glow: 1 },
  brass_ore:  { name: 'Old brass', price: 420, color: '#c9a24a', natural: true },
  sunbrass:   { name: 'Sunbrass bar', price: 1100, color: '#ffcf5a', bar: true, glow: 1 },
  glacier:    { name: 'Glacier ice', price: 320, color: '#bfe4ff', natural: true, glow: 1 },
  frostwool:  { name: 'Frostwool', price: 60, color: '#f4f7fb', natural: true },
  starmetal:  { name: 'Starmetal bar', price: 700, color: '#d6f0ff', bar: true },
  prism:      { name: 'Prism crystal', price: 240, color: '#ff9ad8', natural: true, glow: 1 },
  // the three side reaches of the crystal heights, each with something of its own
  chime:      { name: 'Singing crystal', price: 260, color: '#5fd6c4', natural: true, glow: 1 },
  star_iron:  { name: 'Star iron', price: 210, color: '#7d86a8', natural: true },
  lampcap:    { name: 'Lantern cap', price: 90, color: '#ffe08a', natural: true, glow: 1 },
  salt:       { name: 'Spring salt', price: 110, color: '#f4f1e6', natural: true },
  aurora:     { name: 'Aurora glass', price: 380, color: '#3fcf9a', natural: true, glow: 1 },
  pearl:      { name: 'Ice pearl', price: 340, color: '#f0e4f4', natural: true },
  cloudsteel: { name: 'Cloudsteel bar', price: 420, color: '#f2e6ff', bar: true },
  heart:      { name: 'Storm crystal', price: 150, color: '#b48cff', natural: true, glow: 1 },
  gear:       { name: 'Old gear',     price: 120, color: '#c98a3a', natural: true },
  relic:      { name: 'Old relic',    price: 45, color: '#e8c24a', natural: true, glow: 1 },
  steel:      { name: 'Steel bar',    price: 60, color: '#6f86a8', bar: true },
};

// tier = the pick needed to break it
const NODE_TYPES = {
  stone:    { name: 'Stone',      item: 'stone',      hp: 6,  drops: 5, tier: 0, regrow: 1200, base: ['#6b5068', '#b98f8a'], vein: null },
  copper:   { name: 'Copper ore', item: 'copper_ore', hp: 9,  drops: 6, tier: 0, regrow: 1200, base: ['#5d4560', '#a98078'], vein: '#ff9a4a' },
  tin:      { name: 'Tin ore',    item: 'tin_ore',    hp: 12, drops: 6, tier: 1, regrow: 1300, base: ['#4b5570', '#8f9ab0'], vein: '#d8f0ff' },
  skyglass: { name: 'Skyglass',   item: 'skyglass',   hp: 18, drops: 3, tier: 2, regrow: 1800, crystal: true },
  storm:    { name: 'Stormsilver ore', item: 'storm_ore', hp: 40, drops: 6, tier: 5, regrow: 1200, base: ['#3c4660', '#7f93b5'], vein: '#bfeaff' },
  ember:    { name: 'Ember stone', item: 'ember', hp: 380, drops: 5, tier: 9, regrow: 1500, base: ['#2e2026', '#5a3a3a'], vein: '#ff7a2a' },
  brass:    { name: 'Old brass', item: 'brass_ore', hp: 260, drops: 7, tier: 8, regrow: 1200, base: ['#8a8468', '#b9b08a'], vein: '#e8b93a' },
  glacier:  { name: 'Glacier ice', item: 'glacier', hp: 180, drops: 5, tier: 7, regrow: 1500, crystal: true },
  moss:     { name: 'Frostwool tuft', item: 'frostwool', hp: 6, drops: 4, tier: 0, regrow: 600, dig: true },
  prism:    { name: 'Prism crystal', item: 'prism',   hp: 110, drops: 4, tier: 6, regrow: 1500, crystal: true },
  chime:    { name: 'Singing crystal', item: 'chime', hp: 110, drops: 4, tier: 6, regrow: 1500, crystal: true },
  star:     { name: 'Star iron', item: 'star_iron', hp: 90, drops: 5, tier: 6, regrow: 1300, base: ['#2a2c3a', '#4b5068'], vein: '#ffd27a' },
  lamp:     { name: 'Lantern caps', item: 'lampcap', hp: 6, drops: 4, tier: 0, regrow: 700, dig: true },
  salt:     { name: 'Spring salt', item: 'salt', hp: 8, drops: 4, tier: 0, regrow: 700, dig: true },
  aurora:   { name: 'Aurora glass', item: 'aurora', hp: 170, drops: 4, tier: 7, regrow: 1500, crystal: true },
  pearl:    { name: 'Ice pearl', item: 'pearl', hp: 160, drops: 5, tier: 7, regrow: 1400, base: ['#aeb9d0', '#f4f8ff'], vein: '#ffc9e6' },
  heart:    { name: 'Storm crystal', item: 'heart',   hp: 60, drops: 4, tier: 6, regrow: 1500, crystal: true },
  soft:     { name: 'Soft ground', item: 'stone', hp: 8, drops: 4, tier: 0, regrow: 900, dig: true, loot: [['stone', 4], ['copper_ore', 4], ['tin_ore', 2], ['relic', 1]] },
  pit:      { name: 'Old diggings', item: 'iron_ore', hp: 18, drops: 5, tier: 3, regrow: 900, dig: true, loot: [['iron_ore', 5], ['copper_ore', 2], ['tin_ore', 2], ['relic', 2], ['sunstone', .7], ['gear', .5]] },
  wreck:    { name: 'Old wreck', item: 'relic', hp: 30, drops: 5, tier: 3, regrow: 1500, dig: true, loot: [['relic', 4], ['gear', 2], ['sunstone', 2], ['stormsilver', 2], ['heart', 1], ['steel', 2]] },
  vault:    { name: 'Buried vault', item: 'gear',     hp: 40, drops: 2, tier: 4, regrow: 1500, dig: true },
  dig:      { name: 'Buried cache', item: 'relic',    hp: 10, drops: 2, tier: 0, regrow: 1100, dig: true },
  iron:     { name: 'Iron ore',   item: 'iron_ore',   hp: 22, drops: 8, tier: 3, regrow: 1000, base: ['#4f3836', '#9a6a58'], vein: '#f0603a' },
  sunstone: { name: 'Sunstone',   item: 'sunstone',   hp: 32, drops: 5, tier: 4, regrow: 1800, crystal: true },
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
  ['tin', 'east', 3, -3, 1.0], ['tin', 'main', -19, -6, 1.0], ['tin', 'reef3', -3, -8, 1.0], ['tin', 'reef2', -2, -6, 1.0],
  ['vault', 'reef2', -7, 0, 1], ['vault', 'reef3', 4, -4, 1], ['vault', 'reef3', -8.5, -5.5, 1],
  // the storm belt, up the engine lift
  ['storm', 'belt1', 2, 3, 1.2], ['storm', 'belt1', -4, -3, 1.1], ['storm', 'belt1', 6, -4, 1.0], ['storm', 'belt1', -3, 7, 1.1], ['storm', 'belt1', -8, 2, 1.0], ['storm', 'belt1', 1, -8, 1.2], ['storm', 'belt1', 9, 2, 1.0], ['storm', 'belt1', -7, -7, 1.0],
  ['sunstone', 'belt1', 4, 8, 1.0], ['iron', 'belt1', -9, -2, 1.1], ['iron', 'belt1', 5, 1, 1.0], ['tin', 'belt1', 0, 0, 1.0], ['dig', 'belt1', -2, -5, 1], ['vault', 'belt1', 7, 6, 1],
  ['heart', 'belt2', 0, 1, 1.3], ['heart', 'belt2', 4, -3, 1.0], ['heart', 'belt2', -4, -2, 1.0], ['heart', 'belt2', -2, 5, .9], ['storm', 'belt2', 3, 4, 1.1], ['storm', 'belt2', -5, 3, 1.0], ['storm', 'belt2', 6, 0, 1.0], ['storm', 'belt2', 0, -6, 1.1], ['sunstone', 'belt2', -6, -3, 1.0], ['dig', 'belt2', 2, -2, 1],
  // the crystal heights, above the storms
  ['prism', 'crest1', 2, 2, 1.2], ['prism', 'crest1', -5, -3, 1.0], ['prism', 'crest1', 6, -4, 1.1], ['prism', 'crest1', -3, 7, 1.0], ['prism', 'crest1', -8, 1, 1.0], ['storm', 'crest1', -3, 3, 1.1], ['storm', 'crest1', 7, 4, 1.0], ['storm', 'crest1', -6, -7, 1.0], ['heart', 'crest1', 4, 8, 1.0], ['heart', 'crest1', -9, 5, .9], ['sunstone', 'crest1', 9, 0, 1.0], ['iron', 'crest1', 0, -4, 1.1], ['vault', 'crest1', -2, -1, 1], ['pit', 'crest1', 8.3, -3.8, 1],
  ['prism', 'crest2', 0, 1, 1.3], ['prism', 'crest2', 4, -3, 1.0], ['prism', 'crest2', -4, -2, 1.0], ['prism', 'crest2', -2, 5, 1.0], ['heart', 'crest2', 3, 4, 1.0], ['heart', 'crest2', -5, 3, .9], ['storm', 'crest2', 6, 0, 1.0], ['storm', 'crest2', 1, -4.5, 1.0],
  // the frost crown
  ['moss', 'frost1', 6, 0, 1], ['moss', 'frost1', 1, 2.5, 1], ['moss', 'frost1', -2, -4, 1], ['moss', 'frost1', -5, 2.5, 1], ['moss', 'frost1', 3, -5, 1], ['glacier', 'frost1', -.5, 6, 1.2], ['glacier', 'frost1', -3.5, -1, 1.0], ['glacier', 'frost1', 2, -8, 1.1], ['glacier', 'frost1', 9, -3.5, 1.0], ['prism', 'frost1', -3, -7.5, 1.0], ['heart', 'frost1', .5, 4.5, 1.0], ['storm', 'frost1', -4.5, -4, 1.0],
  ['glacier', 'frost2', 1, .5, 1.3], ['glacier', 'frost2', 3, -2, 1.0], ['glacier', 'frost2', -3.5, 0, 1.0], ['glacier', 'frost2', 0, 5.5, 1.0], ['moss', 'frost2', 4, 3, 1], ['moss', 'frost2', -4, 4, 1], ['prism', 'frost2', 5, .5, 1.0],
  // the sunken ruins
  ['brass', 'ruin1', -5, -3, 1.1], ['brass', 'ruin1', 1.5, -6.5, 1.0], ['brass', 'ruin1', 5, 3, 1.0], ['brass', 'ruin1', -2, 5, 1.2], ['brass', 'ruin1', -6.2, 1, 1.0], ['vault', 'ruin1', 1, -2, 1], ['pit', 'ruin1', 2, 5, 1], ['glacier', 'ruin1', 5, -2, 1.0], ['sunstone', 'ruin1', -3, -7, 1.0],
  ['brass', 'ruin2', 3, 2, 1.2], ['brass', 'ruin2', -4, 1, 1.0], ['brass', 'ruin2', 1.5, -3, 1.0], ['vault', 'ruin2', -2, 4, 1], ['prism', 'ruin2', 4, -1, 1.0], ['heart', 'ruin2', -4.5, -1.5, 1.0],
  // the ember drift
  ['ember', 'ember1', -4, -3, 1.2], ['ember', 'ember1', 4, -4, 1.0], ['ember', 'ember1', 7, 1.5, 1.0], ['ember', 'ember1', -3, 5, 1.1], ['ember', 'ember1', 0, 0, 1.0], ['brass', 'ember1', -6, 1, 1.0], ['sunstone', 'ember1', 2, -7, 1.0], ['sunstone', 'ember1', 7, -1, 1.0], ['vault', 'ember1', -1, -6, 1],
  ['ember', 'ember2', 4.6, 1.2, 1.2], ['ember', 'ember2', -4, 0, 1.0], ['ember', 'ember2', 0, -4, 1.0], ['brass', 'ember2', 3.5, -1.8, 1.0], ['heart', 'ember2', -1.8, 5, 1.0],
  // the quiet sky
  ['prism', 'quiet1', 6, 3, 1.1], ['heart', 'quiet1', -7, -2, 1.0], ['glacier', 'quiet1', 7, -4, 1.1], ['ember', 'quiet1', 4, -8, 1.1], ['brass', 'quiet1', -2.5, -8, 1.1], ['ember', 'quiet1', -9, .5, 1.0], ['vault', 'quiet1', 8, 0, 1], ['sunstone', 'quiet1', 4.5, 5.5, 1.0], ['storm', 'quiet1', .5, -10, 1.0],
  // far islands only the skiff can reach
  ['wreck', 'wreck1', 6, -5, 1.2], ['wreck', 'wreck1', -5, 4, 1], ['wreck', 'wreck2', 2, 3, 1.2], ['wreck', 'wreck2', -4, -3, 1], ['wreck', 'wreck3', 7, -3, 1.2], ['wreck', 'wreck3', -5, -4, 1], ['wreck', 'wreck4', 3, 3, 1.2], ['wreck', 'wreck4', -4, 4, 1], ['wreck', 'wreck4', 2, -6, 1],
  // dig zones: patches of loose ground where anything might turn up
  ['soft', 'main', -15, 13, 1], ['soft', 'main', -17.5, 11, 1], ['soft', 'main', -13, 15.5, 1], ['soft', 'east', 5, 4, 1], ['soft', 'east', 3.5, 6, 1],
  ['pit', 'reef1', -5, -8.5, 1], ['pit', 'reef1', -6.5, -4.5, 1], ['pit', 'reef1', -9.5, -4.5, 1], ['pit', 'reef3', 8, 2, 1], ['pit', 'reef3', 9.5, 0, 1], ['pit', 'belt1', 3, -9, 1], ['pit', 'belt1', 5.5, -8, 1],
  // buried caches: old relics to sell. They turn up somewhere new each time
  ['dig', 'main', -14, 9, 1], ['dig', 'main', 12, 15, 1], ['dig', 'east', -3, 4, 1], ['dig', 'spire', 0, 3.4, 1], ['dig', 'reef1', -3, -9, 1], ['dig', 'reef2', 2.5, -0.5, 1], ['dig', 'reef3', -6, 5, 1], ['dig', 'reef3', 6, -7, 1],
  // the canyon reefs, up the reef cable: iron, then sunstone
  ['iron', 'reef1', 2, 3, 1.1], ['iron', 'reef1', -4, -2, 1.2], ['iron', 'reef1', 5, -4, 1.0], ['iron', 'reef1', -2, 7, 1.1], ['iron', 'reef1', -7, 3, 1.0], ['iron', 'reef1', 1, -8, 1.2], ['iron', 'reef1', 8, 1, 1.0],
  ['tin', 'reef1', -6, -6, 1.0], ['copper', 'reef1', 4, 8, 1.1], ['copper', 'reef1', -9, -1, 1.0], ['stone', 'reef1', 0, 0, 1.2], ['stone', 'reef1', 6, 5, 1.0], ['tin', 'reef1', 3, -6, 1.0], ['tin', 'reef2', 1, 6, 1.0],
  ['sunstone', 'reef2', -1, 1, 1.2], ['sunstone', 'reef2', 3, -3, 1.0], ['sunstone', 'reef2', -4, -2, .9], ['iron', 'reef2', 2, 4, 1.1], ['iron', 'reef2', -3, 5, 1.0], ['iron', 'reef2', 5, 1, 1.0], ['skyglass', 'reef2', -5, 2, 1.0], ['skyglass', 'reef2', 0, -5, .9],
  ['sunstone', 'reef3', 3, 2, 1.2], ['sunstone', 'reef3', -5, -3, 1.0], ['sunstone', 'reef3', 1, -7, 1.0], ['iron', 'reef3', -3, 6, 1.1], ['iron', 'reef3', 7, -2, 1.0], ['iron', 'reef3', -8, 1, 1.1], ['skyglass', 'reef3', 5, 6, 1.0], ['stone', 'reef3', -2, -5, 1.1], ['tin', 'reef3', 2, 8, 1.0],
  // crystal heights, the three reaches (appended: never insert above)
  ['chime', 'crest3', 0, 4.5, 1.2], ['chime', 'crest3', 4.5, -1, 1.0], ['chime', 'crest3', -4, -3.5, 1.1], ['chime', 'crest3', -5.5, 2.5, 1.0], ['chime', 'crest3', 2, -5.5, 1.0], ['prism', 'crest3', -1.5, 6.5, .9], ['vault', 'crest3', -6.5, -1, 1],
  ['lamp', 'crest4', 2, 3, 1], ['lamp', 'crest4', -3, 4.5, 1], ['lamp', 'crest4', 5, -2, 1], ['lamp', 'crest4', -5.5, -2, 1], ['lamp', 'crest4', 0, -5.5, 1], ['lamp', 'crest4', -1.5, .5, 1], ['dig', 'crest4', 4.5, 4.5, 1], ['dig', 'crest4', -4.5, -5, 1], ['storm', 'crest4', 6.5, 1, 1.0],
  ['star', 'crest5', 3.5, 2.5, 1.1], ['star', 'crest5', -3.5, 3.5, 1.0], ['star', 'crest5', 5, -3, 1.0], ['star', 'crest5', -5.5, -1.5, 1.1], ['star', 'crest5', -1, -5.5, 1.0], ['heart', 'crest5', 1.5, 6, .9], ['vault', 'crest5', -3, -4.5, 1],
  ['salt', 'frost3', 2, 3.2, 1], ['salt', 'frost3', -3, 4, 1], ['salt', 'frost3', 4.5, -2.5, 1], ['salt', 'frost3', -5, -2, 1], ['salt', 'frost3', .5, -5.5, 1], ['salt', 'frost3', 5.8, 2, 1], ['moss', 'frost3', -5.5, 2.5, 1], ['dig', 'frost3', -2.8, -5, 1],
  ['aurora', 'frost4', 3, 2.5, 1.1], ['aurora', 'frost4', -3, 3.5, 1.0], ['aurora', 'frost4', 4.8, -1.5, 1.0], ['aurora', 'frost4', -5, -1.5, 1.1], ['aurora', 'frost4', -1.5, -5.5, 1.0], ['glacier', 'frost4', 1.5, 5.8, 1.0], ['vault', 'frost4', -5.5, 2.5, 1],
  ['pearl', 'frost5', 3.5, 3.5, 1.1], ['pearl', 'frost5', -4, 3.8, 1.0], ['pearl', 'frost5', 5.8, -2.8, 1.0], ['pearl', 'frost5', -5.5, -3, 1.1], ['pearl', 'frost5', -1, -6.3, 1.0], ['heart', 'frost5', 1.5, 6.8, .9], ['vault', 'frost5', -7, 1.5, 1],
];

const RECIPES = [
  { id: 'copper', name: 'Copper ingot', in: { copper_ore: 2 }, out: 'copper', time: 8 },
  { id: 'tin',    name: 'Tin ingot',    in: { tin_ore: 1 },    out: 'tin',    time: 7 },
  { id: 'bronze', name: 'Bronze bar',   in: { copper: 1, tin: 1 }, out: 'bronze', time: 12 },
  { id: 'iron', name: 'Iron ingot', in: { iron_ore: 1 }, out: 'iron', time: 9 },
  { id: 'stormsilver', name: 'Stormsilver bar', in: { storm_ore: 1 }, out: 'stormsilver', time: 12, needs: 'furnace', needsName: 'the blast furnace' },
  { id: 'cloudsteel', name: 'Cloudsteel bar', in: { stormsilver: 2, prism: 1 }, out: 'cloudsteel', time: 26, needs: 'furnace', needsName: 'the blast furnace' },
  { id: 'embersteel', name: 'Embersteel bar', in: { ember: 2, sunbrass: 1 }, out: 'embersteel', time: 40, needs: 'furnace', needsName: 'the blast furnace' },
  { id: 'sunbrass', name: 'Sunbrass bar', in: { brass_ore: 2, sunstone: 1 }, out: 'sunbrass', time: 36, needs: 'furnace', needsName: 'the blast furnace' },
  { id: 'starmetal', name: 'Starmetal bar', in: { cloudsteel: 1, glacier: 2 }, out: 'starmetal', time: 32, needs: 'furnace', needsName: 'the blast furnace' },
  { id: 'steel', name: 'Steel bar', in: { iron: 2, tin: 1 }, out: 'steel', time: 20, needs: 'furnace', needsName: 'the blast furnace' },
];

// things the builder's kit can set down anywhere. Materials come back when a piece is picked up again.
const KITS = [
  { k: 'crate', name: 'Supply crate', desc: 'Linked to the stockpile: unload your pack here instead of walking home.', mats: { bronze: 4, steel: 2 } },
  { k: 'fire', name: 'Camp brazier', desc: 'Light, and warmth in the cold, just like the old braziers.', mats: { steel: 3, sunstone: 1 } },
  { k: 'lamp', name: 'Lamp post', desc: 'A light for the dark.', mats: { bronze: 2, skyglass: 1 } },
], KIT_MAX = 10;
const TRACKS = [
  { id: 'workshop', name: 'Workshop' }, { id: 'tools', name: 'Tools' }, { id: 'foot', name: 'On foot' },
  { id: 'air', name: 'In the air' }, { id: 'network', name: 'Network' }, { id: 'pack', name: 'Pack' }, { id: 'gadgets', name: 'Gadgets' }, { id: 'project', name: 'Great works' },
];

// Each track is a ladder, top to bottom. You always see what you own, the next step in full, and the one
// after that as a silhouette. `fx` is merged into your stats when owned. `locked` steps wait for a later sky layer.
const UPGRADES = [
  { id: 'w_smelter', track: 'workshop', name: 'Relight the smelter', desc: 'Patch the old furnace so it can melt ore into ingots.', mats: { stone: 6 }, fx: { smelter: 1 } },
  { id: 'w_bellows', track: 'workshop', name: 'Leather bellows', desc: 'The smelter works twice as fast.', mats: { copper: 4, stone: 8 }, needs: 'w_smelter', fx: { smeltSpeed: 2 } },
  { id: 'w_twin', track: 'workshop', name: 'Twin crucible', desc: 'The smelter melts two batches at once.', mats: { bronze: 6, skyglass: 2 }, needs: 'w_smelter', fx: { smeltSlots: 2 } },
  { id: 'w_hopper', track: 'workshop', name: 'Feed chute', desc: 'The smelter feeds itself: ore left in the stockpile is melted into ingots without you asking.', mats: { bronze: 4, tin: 4 }, fx: { hopper: 1 } },
  { id: 'w_crusher', track: 'workshop', name: 'Ore crusher', desc: 'Breaks rock more cleanly: every rock gives one more piece.', mats: { iron: 6, bronze: 4 }, fx: { extraDrop: 1 } },
  { id: 'w_blast', bp: 150, track: 'workshop', name: 'Blast furnace', desc: 'Hot enough to make steel from iron and tin, and it melts everything faster.', mats: { iron: 8, skyglass: 3 }, fx: { furnace: 1, smeltSpeed: 3.5 } },
  { id: 'w_triple', track: 'workshop', name: 'Triple crucible', desc: 'Three batches melt at once.', mats: { steel: 6, sunstone: 2 }, fx: { smeltSlots: 3 } },
  { id: 'w_kit', track: 'workshop', name: 'Builder\'s kit', desc: 'Set down supply crates, camp braziers and lamp posts wherever you like, on any island, and pick them up again. Open your pack (Y) to place one.', mats: { steel: 5, bronze: 4 }, fx: { kit: 1 } },
  { id: 'w_quad', track: 'workshop', name: 'Storm crucible', desc: 'Four batches at once, and hotter than ever.', mats: { stormsilver: 10, heart: 2 }, fx: { smeltSlots: 4, smeltSpeed: 5 } },
  { id: 'w_drill1', bp: 200, track: 'workshop', name: 'Deep drill', desc: 'A wind-driven drill behind the workshop. It brings up stone, copper and tin ore by itself while you are out.', mats: { iron: 12, bronze: 8, gear: 2 }, fx: { drill: 1 } },
  { id: 'w_drill2', track: 'workshop', name: 'Drill: steel bit', desc: 'The drill goes deeper and faster, and starts to find iron.', mats: { steel: 10, sunstone: 3 }, fx: { drill: 2 } },
  { id: 'w_drill3', track: 'workshop', name: 'Drill: storm bit', desc: 'Faster again, and now and then it finds sunstone or stormsilver.', mats: { stormsilver: 10, heart: 2 }, fx: { drill: 3 } },
  { id: 'w_sorter', bp: 200, track: 'workshop', name: 'Sorter', desc: 'A machine by the stockpile that sends old relics, and stone beyond 80, to the merchant by itself. Coin while you work. Switch it off at the trade post if you would rather keep them.', mats: { steel: 10, gear: 3, bronze: 10 }, needs: 'w_hopper', fx: { sorter: 1 } },
  { id: 'w_works', track: 'workshop', name: 'Prism crucible', desc: 'Six batches at once, at twice the heat of the storm crucible.', mats: { cloudsteel: 8, prism: 4 }, needs: 'w_quad', fx: { smeltSlots: 6, smeltSpeed: 10 } },
  { id: 'w_bell', track: 'workshop', name: 'Singing bell', desc: 'Cast from singing crystal and hung over the yard. Its note keeps the rock growing: everything you mine grows back a fifth sooner.', mats: { chime: 10, cloudsteel: 3 }, needs: 'w_blast', fx: { regrowMul: .8 } },
  { id: 'w_brine', track: 'workshop', name: 'Brine quench', desc: 'A trough of hot spring brine beside the furnace. Whatever it is in that water, rock you have mined grows back a seventh sooner again.', mats: { salt: 10, cloudsteel: 3 }, needs: 'w_works', fx: { brine: .85 } },
  { id: 'w_forge', track: 'workshop', name: 'Star forge', desc: 'Eight batches at once, and nothing takes long.', mats: { starmetal: 8, glacier: 4 }, needs: 'w_works', fx: { smeltSlots: 8, smeltSpeed: 16 } },
  { id: 'w_last', track: 'workshop', name: 'Builders\' crucible', desc: 'Cast to the old pattern. Ten batches at once.', mats: { sunbrass: 10, gear: 4 }, needs: 'w_forge', fx: { smeltSlots: 10, smeltSpeed: 24 } },
  { id: 'w_end', track: 'workshop', name: 'Ember hearth', desc: 'A hearth that never cools. Twelve batches at once.', mats: { embersteel: 10 }, needs: 'w_last', fx: { smeltSlots: 12, smeltSpeed: 36 } },
  { id: 'w_end2', track: 'workshop', name: 'Something bigger', desc: 'For a later update.', locked: true },

  { id: 't_pick1', track: 'tools', name: 'Copper pick', desc: 'Breaks rock twice as fast. Hard enough for tin.', mats: { copper: 3 }, fx: { pickTier: 1, pickPower: 2 } },
  { id: 't_pick2', track: 'tools', name: 'Bronze pick', desc: 'Faster again, and the first pick that can cut skyglass.', mats: { bronze: 4, copper: 2 }, fx: { pickTier: 2, pickPower: 3, swing: .5 } },
  { id: 't_pick3', track: 'tools', name: 'Skyglass-edged pick', desc: 'A singing edge that splits most rock in a blow or two.', mats: { skyglass: 4, bronze: 5 }, fx: { pickTier: 3, pickPower: 6, swing: .42 } },
  { id: 't_pick4', track: 'tools', name: 'Steel pick', desc: 'Hard enough for sunstone, and quick through everything else.', mats: { steel: 5, skyglass: 3 }, fx: { pickTier: 4, pickPower: 9, swing: .38 } },
  { id: 't_pick5', track: 'tools', name: 'Sunstone pick', desc: 'A warm glowing edge. Most rock falls apart at a touch.', mats: { sunstone: 4, steel: 6 }, fx: { pickTier: 5, pickPower: 16, swing: .32 } },
  { id: 't_pick6', track: 'tools', name: 'Storm pick', desc: 'Stormsilver holds a charge. It cuts storm crystal, and everything else in a blink.', mats: { stormsilver: 8, sunstone: 4 }, fx: { pickTier: 6, pickPower: 26, swing: .28 } },
  { id: 't_charge', bp: 300, track: 'tools', name: 'Thunder charge', desc: 'Press RB to let the pick go with a crack that breaks into every rock within six paces at once. It takes 25 seconds to charge again.', mats: { stormsilver: 10, heart: 2, steel: 6 }, needs: 't_pick5', fx: { charge: 1 } },
  { id: 't_wedge', track: 'tools', name: 'Star-iron wedge', desc: 'A wedge of iron that fell from the sky, set into the thunder charge. It is ready again in 15 seconds instead of 25.', mats: { star_iron: 6, heart: 2 }, needs: 't_charge', fx: { chargeFast: 1 } },
  { id: 't_pearl', track: 'tools', name: 'Pearl-set pick', desc: 'An ice pearl set behind the point takes the shock out of every blow. Whichever pick you carry, now or later, bites a quarter deeper.', mats: { pearl: 6, cloudsteel: 3 }, needs: 't_pick7', fx: { powerMul: 1.25 } },
  { id: 't_pick7', track: 'tools', name: 'Prism pick', desc: 'A cloudsteel head with a prism edge. Nothing in these skies stands up to it for more than a moment.', mats: { cloudsteel: 6, prism: 4 }, needs: 't_pick6', fx: { pickTier: 7, pickPower: 44, swing: .25 } },
  { id: 't_pick8', track: 'tools', name: 'Starmetal pick', desc: 'Cold-forged and very nearly weightless. Rock simply comes apart.', mats: { starmetal: 6, glacier: 4 }, needs: 't_pick7', fx: { pickTier: 8, pickPower: 70, swing: .22 } },
  { id: 't_pick9', track: 'tools', name: 'Sunbrass pick', desc: 'The builders\' own metal. It rings like a bell and goes through anything.', mats: { sunbrass: 8, starmetal: 4 }, needs: 't_pick8', fx: { pickTier: 9, pickPower: 110, swing: .2 } },
  { id: 't_pick10', track: 'tools', name: 'Ember pick', desc: 'The head glows faintly and is never quite cool. Nothing stands up to it.', mats: { embersteel: 8, sunbrass: 4 }, needs: 't_pick9', fx: { pickTier: 10, pickPower: 170, swing: .18 } },
  { id: 't_pick11', track: 'tools', name: 'Something sharper', desc: 'For a later update.', locked: true },

  { id: 'f_spring', track: 'foot', name: 'Spring-heel boots', desc: 'Jump a good deal higher.', mats: { copper: 2, stone: 6 }, fx: { jump: 1.22 } },
  { id: 'f_trail', track: 'foot', name: 'Trail soles', desc: 'Walk and run faster.', mats: { tin: 3, copper: 2 }, fx: { speed: 1.18 } },
  { id: 'f_gust', track: 'foot', name: 'Gust boots', desc: 'Kick off the air for a second jump.', mats: { bronze: 3, skyglass: 2 }, fx: { airJumps: 1 } },
  { id: 'f_stride', track: 'foot', name: 'Iron stride frame', desc: 'Leg braces that carry the load: walk and run faster still.', mats: { iron: 5, bronze: 3 }, fx: { speed: 1.34 } },
  { id: 'f_storm', track: 'foot', name: 'Cloudstep boots', desc: 'A stronger second jump in the air, and a higher jump from the ground.', mats: { steel: 4, sunstone: 2 }, fx: { airJumps: 2, jump: 1.36 } },
  { id: 'f_gale', track: 'foot', name: 'Gale boots', desc: 'Faster again, with a stronger air jump.', mats: { stormsilver: 6, heart: 2 }, fx: { speed: 1.5, airJumps: 3, jump: 1.42 } },
  { id: 'f_climb', track: 'foot', name: 'Climbing spikes', desc: 'Just miss a jump and you catch the edge and haul yourself up. Works on any ledge up to about your own height above you.', mats: { steel: 8, bronze: 6 }, fx: { climb: 1 } },
  { id: 'f_wind', track: 'foot', name: 'Windrunner boots', desc: 'The fastest boots there are, with a stronger air jump still.', mats: { cloudsteel: 5, heart: 3 }, needs: 'f_gale', fx: { speed: 1.75, airJumps: 4, jump: 1.5 } },
  { id: 'f_sky', track: 'foot', name: 'Frostwool coat', desc: 'Lined with frostwool from the first white island. The cold takes three times as long to get into you.', mats: { frostwool: 8, cloudsteel: 2 }, fx: { warm: 3 } },
  { id: 'f_tea', track: 'foot', name: 'Lantern cap tea', desc: 'A flask of something hot brewed from lantern caps. The cold takes half as long again to get into you, whatever you wear.', mats: { lampcap: 8, tin: 2 }, needs: 'f_gale', fx: { warmMul: 1.5 } },
  { id: 'f_pearl', track: 'foot', name: 'Pearl cleats', desc: 'Ice pearl studs that bite on any ground. A little more spring in every jump, whatever boots they are fixed to.', mats: { pearl: 5, frostwool: 4 }, needs: 'f_sky', fx: { jumpMul: 1.07 } },
  { id: 'f_sun', track: 'foot', name: 'Sunstone lining', desc: 'Warm stones sewn into the coat. You are never cold again, anywhere.', mats: { sunstone: 12, frostwool: 12, starmetal: 3 }, needs: 'f_sky', fx: { warm: 999 } },
  { id: 'f_last', track: 'foot', name: 'Skywalker boots', desc: 'Ember-soled. Faster again, the strongest air jump of all, and a higher leap.', mats: { embersteel: 6, frostwool: 8 }, needs: 'f_wind', fx: { speed: 1.95, airJumps: 6, jump: 1.62 } },
  { id: 'f_end', track: 'foot', name: 'Something lighter', desc: 'For a later update.', locked: true },

  { id: 'a_glider1', track: 'air', name: 'Patchwork wings', desc: 'Hold jump in the air and a pair of feathered wings unfolds from your pack. A fall off the edge is no longer the end of the trip.', mats: { copper: 5 }, fx: { glide: 1, glideSink: 2.6, glideSpeed: 9.5 } },
  { id: 'a_glider2', track: 'air', name: 'Tin-rib wings', desc: 'White feathers on lighter ribs: glide faster and sink more slowly.', mats: { tin: 4, bronze: 2 }, fx: { glide: 2, glideSink: 1.7, glideSpeed: 11.5 } },
  { id: 'a_glider3', track: 'air', name: 'Skyglass wings', desc: 'Glass-tipped feathers that hold the air: pull back to stop sinking and fly level for a few seconds.', mats: { skyglass: 4, bronze: 4 }, fx: { glide: 3, glideSink: 1.1, glideSpeed: 13.5, glideLift: 1 } },
  { id: 'a_glider4', bp: 200, track: 'air', name: 'Reef wings', desc: 'Iron spars and a wider span: faster, flatter glides between far islands.', mats: { iron: 6, skyglass: 4 }, fx: { glide: 3, glideSink: .85, glideSpeed: 16, glideLift: 1 } },
  { id: 'a_balloon', track: 'air', name: 'Sunstone wings', desc: 'Gold-tipped feathers warmed by a sunstone burner: pull back to fly level for much longer.', mats: { steel: 5, sunstone: 3 }, fx: { glide: 3, glideSink: .7, glideSpeed: 17, glideLift: 3 } },
  { id: 'a_storm', track: 'air', name: 'Storm wings', desc: 'The widest pair, on a stormsilver frame that barely sinks at all, and flies level for as long as a crossing needs.', mats: { stormsilver: 8, heart: 3 }, fx: { glide: 3, glideSink: .5, glideSpeed: 20, glideLift: 5 } },
  { id: 'a_spars', track: 'air', name: 'Star-iron spars', desc: 'Wing spars forged from star iron: light, and they do not flex. You lose height a sixth more slowly in a glide.', mats: { star_iron: 8, stormsilver: 4 }, needs: 'a_glider4', fx: { sinkMul: .85 } },
  { id: 'a_veil', track: 'air', name: 'Aurora veils', desc: 'Thin panes of aurora glass laid between the feathers. They catch air you cannot feel: you lose height an eighth more slowly in a glide.', mats: { aurora: 8, cloudsteel: 3 }, needs: 'a_glider4', fx: { sinkMul2: .88 } },
  { id: 'a_ship', bp: 400, track: 'air', name: 'Cargo barge', desc: 'A slow freight boat that waits at your base. Call it with D-pad right from anywhere, load your pack into it with X as often as you like, then send it home with D-pad right. It holds 120 pieces. It is not quick, and it will not carry you.', mats: { stormsilver: 6, heart: 2, steel: 8 }, fx: { skiff: 1 } },
  { id: 'a_ship2', track: 'air', name: 'Prism sail', desc: 'A sail that drinks the light. The barge holds 200 pieces and flies a third faster.', mats: { cloudsteel: 8, prism: 6 }, needs: 'a_ship', fx: { skiff: 2 } },
  { id: 'a_ship3', track: 'air', name: 'Ember sail', desc: 'A sail that makes its own wind. The barge holds 300 pieces and flies nearly twice as fast as it first did.', mats: { embersteel: 8, cloudsteel: 6 }, needs: 'a_ship2', fx: { skiff: 3 } },
  { id: 'a_ship4', track: 'air', name: 'Something grander', desc: 'For a later update.', locked: true },

  { id: 'n_bridge', track: 'network', name: 'East rope bridge', desc: 'Restring the bridge to the east island, where the tin is.', mats: { stone: 8, copper: 2 }, fx: { bridge: 1 } },
  { id: 'n_zip', track: 'network', name: 'Spire zipline', desc: 'A fast cable between the hilltop and the spire, both ways.', mats: { bronze: 4, tin: 3 }, fx: { zip: 1 } },
  { id: 'n_lift', track: 'network', name: 'Reef cable', desc: 'A long cable from the spire up to the canyon reefs, where the iron is.', mats: { skyglass: 3, bronze: 6 }, fx: { lift: 1 } },
  { id: 'n_home', track: 'network', name: 'Home line', desc: 'A fast cable from the first reef straight down to the home island, and back up.', mats: { iron: 6, bronze: 4 }, fx: { homeline: 1 } },
  { id: 'n_cable2', track: 'network', name: 'Amber stack cable', desc: 'On from the first reef to the stack where sunstone grows.', mats: { iron: 8, tin: 4 }, fx: { cable2: 1 } },
  { id: 'n_cable3', track: 'network', name: 'Old works cable', desc: 'On to the far reef. Something large and broken sits there.', mats: { steel: 5, sunstone: 2 }, fx: { cable3: 1 } },
  { id: 'n_cart', bp: 150, track: 'network', name: 'Ore cart line', desc: 'A cart on the home line. Load your pack into it on the first reef and it rolls down to the stockpile by itself.', mats: { iron: 10, steel: 4 }, needs: 'n_home', fx: { cart: 1 } },
  { id: 'n_cable4', track: 'network', name: 'Thunderhead cable', desc: 'On from the first storm island to the thunderhead, where storm crystal grows.', mats: { stormsilver: 6, steel: 6 }, fx: { cable4: 1 } },
  { id: 'n_cable5', track: 'network', name: 'Beacon line', desc: 'The lit beacon shows two islands above the storms. Run a line from the thunderhead up to the first of them.', mats: { stormsilver: 14, steel: 12 }, needs: 'g_beacon2', fx: { cable5: 1 } },
  { id: 'n_cable6', track: 'network', name: 'Crown cable', desc: 'On from the first crystal island to the crown, the highest ground anyone has stood on.', mats: { cloudsteel: 4, stormsilver: 8 }, needs: 'n_cable5', fx: { cable6: 1 } },
  { id: 'n_chime', track: 'network', name: 'Chime line', desc: 'West of the crystal isle a ring of tall stones hums in the wind. A short line out to it. Singing crystal grows nowhere else.', mats: { stormsilver: 6, steel: 6 }, needs: 'n_cable5', fx: { chime: 1 } },
  { id: 'n_aurora', track: 'network', name: 'Aurora line', desc: 'Above the white isle the sky lights hang over a high ledge of ice. A line up to it. Aurora glass grows nowhere else.', mats: { glacier: 6, cloudsteel: 4 }, needs: 'n_cable7', fx: { aurora: 1 } },
  { id: 'n_cable7', track: 'network', name: 'Frost line', desc: 'From the crown, white islands show higher still. Run a line up to the first. It is cold up there: stay near the braziers until you have a coat.', mats: { cloudsteel: 6, prism: 4 }, needs: 'n_cable6', fx: { cable7: 1 } },
  { id: 'n_cable8', track: 'network', name: 'Upper frost cable', desc: 'On to the upper white island.', mats: { starmetal: 4, cloudsteel: 4 }, needs: 'n_cable7', fx: { cable8: 1 } },
  { id: 'n_cable9', track: 'network', name: 'Ruin line', desc: 'From the upper white isle you can see worked stone, higher again. Run a line to it.', mats: { starmetal: 6, glacier: 4 }, needs: 'n_cable8', fx: { cable9: 1 } },
  { id: 'n_cable10', track: 'network', name: 'Colonnade cable', desc: 'Across to the second ruin, where the gate stands.', mats: { sunbrass: 6, starmetal: 2 }, needs: 'n_cable9', fx: { cable10: 1 } },
  { id: 'n_cable11', track: 'network', name: 'Ember line', desc: 'Through the gate you can see where the red glow comes from. Run a line to it.', mats: { sunbrass: 8, cloudsteel: 4 }, needs: 'g_gate2', fx: { cable11: 1 } },
  { id: 'n_cable12', track: 'network', name: 'Cinder cable', desc: 'Across to the second ember isle.', mats: { embersteel: 6, sunbrass: 2 }, needs: 'n_cable11', fx: { cable12: 1 } },
  { id: 'n_cable13', track: 'network', name: 'The long cable', desc: 'Straight up from the lens to the island at the top of the sky. The longest line anyone has strung.', mats: { embersteel: 10, starmetal: 6, cloudsteel: 6 }, needs: 'g_lens2', fx: { cable13: 1 } },
  { id: 'n_ferry', track: 'network', name: 'Sky ferry', desc: 'A way up into the storm belt, in a later update.', locked: true },

  { id: 'p_pack1', track: 'pack', name: 'Side pouches', desc: 'Carry 10 pieces instead of 6.', mats: { copper: 2 }, fx: { packCap: 10, packLevel: 1 } },
  { id: 'p_pack2', track: 'pack', name: 'Frame pack', desc: 'Carry 16 pieces.', mats: { tin: 4, bronze: 2 }, fx: { packCap: 16, packLevel: 2 } },
  { id: 'p_pack3', track: 'pack', name: 'Prospector\'s rig', desc: 'Carry 24 pieces, with a crate lashed on top.', mats: { skyglass: 3, bronze: 6 }, fx: { packCap: 24, packLevel: 3 } },
  { id: 'p_pack4', track: 'pack', name: 'Hauler\'s frame', desc: 'Carry 34 pieces.', mats: { iron: 6, bronze: 4 }, fx: { packCap: 34, packLevel: 3 } },
  { id: 'p_pack5', track: 'pack', name: 'Reef runner', desc: 'Carry 46 pieces.', mats: { steel: 7, sunstone: 3 }, fx: { packCap: 46, packLevel: 3 } },
  { id: 'p_pack6', track: 'pack', name: 'Stormrunner pack', desc: 'Carry 60 pieces.', mats: { stormsilver: 8, steel: 6 }, fx: { packCap: 60, packLevel: 3 } },
  { id: 'p_smelter', bp: 200, track: 'pack', name: 'Pack smelter', desc: 'A little furnace on your pack. It melts the ore you carry into ingots while you walk, which also frees up room.', mats: { steel: 6, sunstone: 2 }, fx: { packSmelt: 1 } },
  { id: 'p_pack7', track: 'pack', name: 'Cloud hauler', desc: 'Carry 90 pieces.', mats: { cloudsteel: 6, stormsilver: 10 }, needs: 'p_pack6', fx: { packCap: 90, packLevel: 3 } },
  { id: 'p_pockets', track: 'pack', name: 'Cap-silk pockets', desc: 'Lantern caps spin a silk that stretches. Sewn in as side pockets, they carry 15 more pieces on top of whatever pack you wear.', mats: { lampcap: 10, stormsilver: 4 }, needs: 'p_pack6', fx: { packBonus: 15 } },
  { id: 'p_cure', track: 'pack', name: 'Salt-cured straps', desc: 'Leather cured in spring salt never stretches or cracks. Strap on 20 more pieces, on top of whatever pack you wear.', mats: { salt: 8, frostwool: 4 }, needs: 'p_pack7', fx: { packBonus2: 20 } },
  { id: 'p_pack8', track: 'pack', name: 'Sky sledge pack', desc: 'Carry 130 pieces.', mats: { starmetal: 5, frostwool: 8 }, needs: 'p_pack7', fx: { packCap: 130, packLevel: 3 } },
  { id: 'p_pack9', track: 'pack', name: 'Builders\' frame', desc: 'Carry 170 pieces.', mats: { sunbrass: 6, frostwool: 10 }, needs: 'p_pack8', fx: { packCap: 170, packLevel: 3 } },
  { id: 'p_pack10', track: 'pack', name: 'Ember-forged frame', desc: 'Carry 220 pieces.', mats: { embersteel: 6, sunbrass: 4 }, needs: 'p_pack9', fx: { packCap: 220, packLevel: 3 } },
  { id: 'p_pack11', track: 'pack', name: 'Something roomier', desc: 'For a later update.', locked: true },
];

// Pack gadgets clip onto the pack and only work while they sit in a gadget slot. Slots are bought with coin.
UPGRADES.push(
  { id: 'p_magnet', track: 'gadgets', gadget: true, name: 'Lodestone clip', desc: 'Loose ore hops into your pack from several steps away.', mats: { tin: 3, copper: 2 }, fx: { magnet: 4.5 } },
  { id: 'p_lantern', track: 'gadgets', gadget: true, name: 'Skyglass lantern', desc: 'A far brighter, wider light at night.', mats: { skyglass: 1, tin: 2 }, fx: { lantern: 2.6 } },
  { id: 'p_needle', track: 'gadgets', gadget: true, name: 'Prospector\'s needle', desc: 'It swings toward ore. With it on your pack, the map shows every standing rock, coloured by what is in it.', mats: { copper: 3, tin: 2 }, fx: { needle: 1 } },
  { id: 'p_spur', track: 'gadgets', gadget: true, name: 'Splitting wedge', desc: 'One rock in three gives an extra piece.', mats: { bronze: 3, copper: 4 }, fx: { bonus: .34 } },
  { id: 'p_flare', track: 'gadgets', gadget: true, name: 'Merchant flare', desc: 'Call the merchant ship from anywhere: sell straight from your pack menu.', mats: { skyglass: 2, bronze: 2 }, fx: { remoteSell: 1 } },
  { id: 'p_tether', track: 'gadgets', gadget: true, name: 'Fall tether', desc: 'When you fall, your pack comes back with you. Nothing is dropped.', mats: { iron: 4, skyglass: 2 }, fx: { keepOnFall: 1 } },
  { id: 'p_seed', track: 'gadgets', gadget: true, name: 'Regrowth charm', desc: 'Rocks you break return in about half the time.', mats: { sunstone: 2, iron: 4 }, fx: { regrow: .55 } },
  { id: 'p_lucky', track: 'gadgets', gadget: true, name: 'Prospector\'s charm', desc: 'Every rock gives two more pieces instead of one.', mats: { heart: 2, stormsilver: 4 }, fx: { extraDrop: 2 } },
  { id: 'p_drone', bp: 250, track: 'gadgets', gadget: true, name: 'Clockwork fetcher', desc: 'A little flying helper. It chips away at the nearest rock you could break yourself, while you work on another.', mats: { steel: 4, gear: 2, sunstone: 1 }, fx: { drone: 1 } },
  { id: 'p_prism', track: 'gadgets', gadget: true, name: 'Prism lens', desc: 'Crystals of every kind give two more pieces.', mats: { prism: 4, cloudsteel: 2 }, fx: { crystalDrop: 2 } },
  { id: 't_fork', track: 'gadgets', gadget: true, name: 'Tuning fork', desc: 'Struck first, it finds the note that cracks a crystal. Crystals of every kind break in half the time.', mats: { chime: 6, stormsilver: 4 }, fx: { crystalPower: 2 } },
  { id: 'p_loop', track: 'gadgets', gadget: true, name: 'Aurora loop', desc: 'A ring of aurora glass that hums at loose ore. Pieces hop into your pack from nearly twice as far.', mats: { aurora: 5, tin: 4 }, fx: { magnetMul: 1.8 } },
  { id: 'p_crew', track: 'gadgets', gadget: true, name: 'Clockwork crew', desc: 'More helpers, in a later update.', locked: true },
);
// Great works: huge builds that eat a fortune. The first is the broken lift engine on the far reef.
UPGRADES.push(
  { id: 'g_engine1', track: 'project', name: 'Lift engine: the frame', desc: 'Raise a new frame around the broken engine on the far reef.', mats: { iron: 20, bronze: 10, stone: 30 }, fx: { engine: 1 } },
  { id: 'g_engine2', track: 'project', name: 'Lift engine: the great wheel', desc: 'Cast and hang the drive wheel.', mats: { steel: 16, skyglass: 10, iron: 12, gear: 4 }, needs: 'g_engine1', fx: { engine: 2 } },
  { id: 'g_engine3', track: 'project', name: 'Lift engine: the sunstone heart', desc: 'Light the heart. Whatever this engine lifted, it lifted it a long way up.', coin: 1500, mats: { sunstone: 12, steel: 20, gear: 4 }, needs: 'g_engine2', fx: { engine: 3, skylift: 1 } },
  { id: 'g_beacon1', track: 'project', name: 'Storm beacon: the tower', desc: 'Raise a tower on the thunderhead, tall enough to be seen from every island.', mats: { stormsilver: 20, steel: 10, gear: 4 }, needs: 'g_engine3', fx: { beacon: 1 } },
  { id: 'g_beacon2', track: 'project', name: 'Storm beacon: the light', desc: 'Set a storm crystal lamp at the top. Someone out there may be looking for it.', coin: 3000, mats: { heart: 10, stormsilver: 20 }, needs: 'g_beacon1', fx: { beacon: 2 } },
  { id: 'g_harbor', track: 'project', name: 'Sky harbor', desc: 'A proper dock at the trade post. Bigger ships call: everything you sell fetches a third more, and what you buy costs a third less.', coin: 2000, mats: { steel: 20, stone: 60, stormsilver: 10 }, needs: 'g_engine3', fx: { harbor: 1 } },
  { id: 'g_gate1', track: 'project', name: 'Builders\' gate: the pillars', desc: 'A broken gate stands on the second ruin, facing empty sky. Raise its pillars again.', mats: { sunbrass: 12, starmetal: 8, stone: 60 }, needs: 'n_cable10', fx: { gate: 1 } },
  { id: 'g_gate2', track: 'project', name: 'Builders\' gate: the keystone', desc: 'Set the keystone and see what the gate was built to show.', mats: { sunbrass: 10, prism: 8, heart: 6 }, coin: 4000, needs: 'g_gate1', fx: { gate: 2 } },
  { id: 'g_lens1', track: 'project', name: 'Sky lens: the frame', desc: 'The builders left a mount for a great lens on the second ember isle, aimed straight up. Rebuild its frame.', mats: { embersteel: 12, sunbrass: 10, skyglass: 30 }, needs: 'n_cable12', fx: { lensFrame: 1 } },
  { id: 'g_lens2', track: 'project', name: 'Sky lens: the glass', desc: 'Grind the glass and set it. Then look up.', mats: { prism: 12, glacier: 10, heart: 8 }, coin: 6000, needs: 'g_lens1', fx: { lens: 1 } },
  { id: 'g_anchor1', track: 'project', name: 'The anchor engine: mainspring', desc: 'The engine in the quiet sky holds every island to the storm, and it is running down. Give it a new mainspring.', mats: { embersteel: 16, sunbrass: 12, starmetal: 10 }, needs: 'g_lens2', fx: { anchor: 1 } },
  { id: 'g_anchor2', track: 'project', name: 'The anchor engine: governor', desc: 'So it holds its speed without a hand on it.', mats: { gear: 8, prism: 10, cloudsteel: 12 }, needs: 'g_anchor1', fx: { anchor: 2 } },
  { id: 'g_anchor3', track: 'project', name: 'The anchor engine: heart', desc: 'A little of every sky you climbed through, and it will run for a hundred years.', mats: { ember: 20, heart: 10, glacier: 10, sunstone: 20 }, coin: 10000, needs: 'g_anchor2', fx: { anchor: 3 } },
  { id: 'g_city', track: 'project', name: 'The high town', desc: 'For a later update.', locked: true },
);
const SLOT_COSTS = [120, 400, 900, 1600, 2400, 3200, 4000]; // coin for the 2nd to 8th gadget slot. With ten gadgets, eight slots leave only small choices

const BASE_STATS = { ventLift: 0, drumPower: 0, aurora: 0, brine: 1, packBonus2: 0, sinkMul2: 1, powerMul: 1, jumpMul: 1, magnetMul: 1, chime: 0, regrowMul: 1, chargeFast: 0, warmMul: 1, sinkMul: 1, packBonus: 0, crystalPower: 1, ride: 0, lantern: 1, bonus: 0, remoteSell: 0, pickTier: 0, pickPower: 1, swing: .62, packCap: 6, packLevel: 0, jump: 1, speed: 1, airJumps: 0, glide: 0, glideSink: 3, glideSpeed: 9, glideLift: 0, magnet: 1.9, hopper: 0, extraDrop: 0, furnace: 0, regrow: 1, keepOnFall: 0, lift: 0, homeline: 0, cable2: 0, cable3: 0, engine: 0, skylift: 0, cable4: 0, beacon: 0, harbor: 0, sorter: 0, climb: 0, charge: 0, needle: 0, cable5: 0, cable6: 0, crystalDrop: 0, cable7: 0, cable8: 0, warm: 1, kit: 0, cable9: 0, cable10: 0, gate: 0, lens: 0, lensFrame: 0, cable11: 0, cable12: 0, cable13: 0, anchor: 0, skiff: 0, packSmelt: 0, drill: 0, drone: 0, cart: 0, smelter: 0, smeltSpeed: 1, smeltSlots: 1, bridge: 0, zip: 0 };

// the little guide line at the top of the screen: the first one whose `done` is false is shown
const GUIDE = [
  { text: 'Walk up to a rock and hold RT to break it', keys: 'Walk up to a rock and hold the left mouse button or E to break it', done: s => s.stats.mined > 0 },
  { text: 'Loose pieces hop into your pack. Fill it, then carry it to the stockpile crate by the workshop', done: s => s.stats.unloaded > 0 },
    { text: 'Relight the smelter: put 6 stone in the stockpile, then use the workbench', done: s => s.up.w_smelter },
  { text: 'Smelt copper ore into ingots at the smelter', done: s => s.stats.smelted > 0 },
  { text: 'Craft your first upgrade at the workbench', done: s => Object.keys(s.up).length > 1 },
  { text: 'Sell ore you do not need at the trade post (the flag by the path). Coin buys extra gadget slots', done: s => s.stats.sold > 0 },
  { text: 'Restring the east bridge at the workbench to reach the tin', done: s => s.up.n_bridge },
  { text: 'Tin and copper make bronze. A bronze pick can cut the skyglass on the hill and the spire', done: s => s.up.t_pick2 },
  { text: 'The spire floats beyond the hilltop stepping stones. What keeps it up?', done: s => s.stats.spire > 0 },
  { text: 'Higher islands glow rust-red beyond the spire. String the reef cable from the spire (workbench, Network)', done: s => s.up.n_lift },
  { text: 'Ride the reef cable from the spire. Iron needs the skyglass-edged pick', done: s => s.stats.reef > 0 || s.up.w_crusher },
  { text: 'Build the blast furnace to turn iron and tin into steel', done: s => s.up.w_blast },
  { text: 'A steel pick cuts sunstone. Run a cable on to the amber stack to find it', done: s => s.up.n_cable2 && s.up.t_pick4 },
  { text: 'Something large and broken sits on the far reef. Run the old works cable to it', done: s => s.up.n_cable3 },
  { text: 'Rebuild the old lift engine: see Great works at the workbench. Its gears lie in buried vaults on the far reefs (steel pick)', done: s => s.up.g_engine3 },
  { text: 'The engine runs. Ride the engine lift from the far reef up into the storm belt', done: s => s.stats.belt > 0 || s.up.t_pick6 },
  { text: 'Stormsilver needs the sunstone pick. Smelt it and forge a storm pick', done: s => s.up.t_pick6 },
  { text: 'String the thunderhead cable to reach the storm crystals', done: s => s.up.n_cable4 },
  { text: 'Raise the storm beacon on the thunderhead: see Great works', done: s => s.up.g_beacon2 },
  { text: 'The beacon is lit, and there is land above the storms. Run the beacon line up from the thunderhead (Network)', done: s => s.up.n_cable5 },
  { text: 'Prism crystal and stormsilver make cloudsteel in the smelter. Forge a prism pick', done: s => s.up.t_pick7 },
  { text: 'String the crown cable to the highest island', done: s => s.up.n_cable6 },
  { text: 'Maren left a last page on the crown. Find it', done: s => s.seen && s.seen.note4 },
  { text: 'White islands show above the crown. Run the frost line up (Network)', done: s => s.up.n_cable7 },
  { text: 'It is cold here. Warm up at a brazier when the warmth bar runs low, and pick frostwool tufts to make a coat (On foot)', done: s => s.up.f_sky },
  { text: 'Glacier ice needs the prism pick. With cloudsteel it makes starmetal', done: s => s.up.t_pick8 || s.up.n_cable8 },
  { text: 'String the upper frost cable. Someone was up here before Maren', done: s => s.seen && s.seen.note5 },
  { text: 'Worked stone shows above the white isles. Run the ruin line up (Network)', done: s => s.up.n_cable9 },
  { text: 'Old brass needs the starmetal pick. With sunstone it makes sunbrass', done: s => s.up.n_cable10 },
  { text: 'Rebuild the builders\' gate on the second ruin (Great works)', done: s => s.up.g_gate2 },
  { text: 'The gate shows a red glow, far up. Run the ember line to it (Network)', done: s => s.up.n_cable11 },
  { text: 'Ember stone needs the sunbrass pick. With sunbrass it makes embersteel. The hot vents here lift your wings', done: s => s.up.n_cable12 },
  { text: 'Rebuild the sky lens on the second ember isle (Great works), then look up', done: s => s.up.g_lens2 },
  { text: 'The lens shows an island at the very top of the sky. String the long cable (Network) to reach it', done: s => s.stats && s.stats.quietSeen },
  { text: 'Someone is camped by the engine in the quiet sky. Go and talk to her', done: s => s.seen && s.seen.maren },
  { text: 'Wind the anchor engine: mainspring, governor, heart (Great works)', done: s => s.up.g_anchor3 },
  { text: 'The heart is ready. Go back up to the quiet sky and see the engine run', done: s => s.seen && s.seen.summit },
  { text: 'The engine is wound and the claim is yours. Maren would like a visit now and then. The builders went somewhere: more sky is coming', done: () => false },
];

// Pages Maren left along her way up. One on each of five islands.
const NOTES = [
  { isle: 'east', x: -1.5, z: -1, text: ['If you are reading this, the bridge is mended. Good. I never had the patience.', 'The stone on this side is poor, but the tin is honest. Stand here at dusk and look at the spire: the crystals on it catch the last light. That was the first thing that made me look up.'] },
  { isle: 'spire', x: -4.5, z: .5, text: ['Skyglass only grows where the wind is clean. I think the islands drink the same wind.', 'From the top you can see the red reefs. I strung a line most of the way there before the rope ran out. The posts are still good.'] },
  { isle: 'reef3', x: 1, z: -4, text: ['Somebody was here long before me. This engine is older than the claim and older than any map I own.', 'Whoever built it wanted to go up, and wanted to take a great deal with them. I found three of its gears. The rest are buried, and my back is not what it was.'] },
  { isle: 'belt2', x: -1, z: -3, text: ['The storm never moves. I watched it for a month. It sits on these islands like a hen on her eggs.', 'The crystals hum when the lightning comes down. I do not think this storm is weather at all. I think it is what the islands are tied to.'] },
  { isle: 'crest2', x: -3, z: 1, text: ['Above the storm it is quiet. The crystal here sings one note, and it is the same note as the stone under the workshop at home. I have put my ear to both.', 'So that is half the answer. The islands hold each other up, every one of them, like hands.', 'The other half is higher still, where it is cold, and I am too old for cold. You got further than I thought anyone would. Go and look.', 'Maren'] },
  { isle: 'frost2', x: 2.8, z: -5, title: 'A plate of old metal, set in the stones', text: ['The letters are cut deep, in a hand that is not Maren\'s.', 'WE TIED THE ISLANDS TO THE STORM SO THAT THEY WOULD NOT DRIFT APART.', 'WE WENT ON UP. FOLLOW, IF THE ENGINE STILL TURNS.'] },
  { isle: 'ruin1', x: -2.5, z: 1, title: 'Letters cut into a fallen column', text: ['THIS WAS THE LOWEST OF OUR HOUSES.', 'WHEN THE GROUND BELOW WAS LOST WE CUT THE LAND FREE AND RAISED IT, PIECE BY PIECE, AND BOUND EACH PIECE TO THE STORM.', 'THE ENGINE THAT HOLDS THE BINDING IS ABOVE. IT MUST NOT STOP.'] },
  { isle: 'ruin2', x: .5, z: -1, text: ['I am too old for that cold, and I came through it anyway.', 'They did not find these islands. They made them. Every one, yours and mine included, was lifted out of something that is not there any more.', 'The gate is broken. I cannot lift the stones alone. If you are reading this you have better tools than I had: raise it. I have gone round the long way.'] },
  { isle: 'ember1', x: 2, z: 2.5, text: ['Warm at last. The rock here is still hot from whatever they did to lift all this.', 'I have counted the cables on the old drawings. Every island is tied to the storm, and the storm is tied to one thing: an engine, right at the top, where the air is so still they called it the quiet sky.', 'It is slowing down. That is why the far islands drift a little further every year. That is what I came to find out, and now I wish I had not.'] },
  { isle: 'ember2', x: .5, z: 3.5, title: 'A plate on the lens mount', text: ['LOOK UP THROUGH THE GLASS AND YOU WILL SEE THE ENGINE HOUSE.', 'WE LEFT IT RUNNING. WE COULD NOT STAY TO TEND IT.', 'WHOEVER COMES AFTER: IT WILL NEED WINDING.'] },
];
const LETTER = [
  'To whoever opens this,',
  'The claim is yours now. I know it does not look like much: a leaking roof, a cold smelter and a bridge I never got round to fixing.',
  'But the rock here is good, and the rock higher up is better. I went looking for what keeps these islands in the sky. I found the start of an answer, above the storms.',
  'Start small. Break stone. Mend the smelter. Then look up.',
  'Your aunt, Maren',
];
