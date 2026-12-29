const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 140)));
tap(0); run(.5); tap(0); run(2.5); const o = { n: 0 };
const sweep = tag => { for (const k of ['trade', 'catalog', 'smelter', 'pack', 'pause', 'map', 'ledger', 'drill', 'letter', 'whole', 'note']) { try { if (k === 'catalog') { for (let i = 0; i < TRACKS.length; i++) { UI.tab = i; UI.open(k); run(.05); o.n++; if (!document.querySelector('#panel h2')) errs.push(tag + ' no title ' + k + i); UI.close(); } } else { UI.open(k); run(.05); o.n++; if (!document.querySelector('#panel h2')) errs.push(tag + ' no title ' + k); UI.input({ down: 1 }); UI.input({ up: 1 }); UI.close(); } } catch (e) { errs.push(tag + ' ' + k + ': ' + String(e.message).slice(0, 120)); } } UI.hud(); };
sweep('fresh'); S.stock = { stone: 90, copper_ore: 12, relic: 2, iron_ore: 9, storm_ore: 6, prism: 3, stormsilver: 6 }; S.coin = 5000; sweep('stocked');
const ids = UPGRADES.filter(u => !u.locked).map(u => u.id); for (let i = 0; i < ids.length; i++) { S.up[ids[i]] = 1; if (i % 6 === 5 || i === ids.length - 1) { computeStats(); run(.1); sweep('upto ' + ids[i]); } }
S.seen.whole = 1; run(1); o.errs = errs; return o;
