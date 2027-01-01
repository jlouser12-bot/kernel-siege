 
 
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let toastTimer;
function toast(text, ms = 2400) { const e = $('toast'); e.textContent = text; e.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => e.classList.remove('on'), ms); }
 
 
const INK = {}, inkOf = k => INK[k] ||= (() => { const c = [1, 3, 5].map(i => parseInt(ITEMS[k].color.slice(i, i + 2), 16) / 255), lum = q => q.map(v => v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0); let q = c; for (let m = 0; lum(q) < .56 && m < 1; m += .04) q = c.map(v => v + (1 - v) * m); return '#' + q.map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join(''); })();
const coinChip = n => S.coin >= n ? `<span class="ok">${n} coin ✓</span>` : `<span class="no">${Math.floor(S.coin)} of ${n} coin</span>`;
const matChip = (k, n) => { const it = ITEMS[k], h = have(k), ok = h >= n; return `<span class="chip ${ok ? 'ok' : 'no'}"><img class="mi" data-pv="item:${k}" alt=""><b style="color:${inkOf(k)}">${n} ${esc(it.name.toLowerCase())}</b> <i>${ok ? '✓' : `${h} of ${n}`}</i></span>`; };
const costLine = u => {
  const parts = []; if (u.bp) parts.push(S.bp[u.id] ? '<span class="ok">blueprint ✓</span>' : `<span class="no">blueprint: ${u.bp} coin at the trade post</span>`); if (u.coin) parts.push(coinChip(u.coin));
  for (const k in u.mats || {}) parts.push(matChip(k, u.mats[k]));
  return parts.join(' ');
};
const key = (pad, kb) => `<b class="key">${state.pad ? pad : kb}</b>`;

 


const QUIET = !!(window.HELD && window.HELD.quietui);
const morph = (() => {
  const tpl = document.createElement('template'), same = (a, b) => a.nodeType === b.nodeType && a.nodeName === b.nodeName && (a.nodeName !== 'IMG' || (a.dataset.pv === b.dataset.pv && a.dataset.lock === b.dataset.lock));
  const sync = (a, b) => { let x = a.firstChild, y = b.firstChild;
    while (y) { const yn = y.nextSibling;
      if (!x) a.appendChild(document.importNode(y, true));
      else if (!same(x, y)) { const n = document.importNode(y, true); a.replaceChild(n, x); x = n.nextSibling; }
      else { if (x.nodeType === 1) { for (const at of [...x.attributes]) if (!y.hasAttribute(at.name) && !(at.name === 'src' && x.nodeName === 'IMG')) x.removeAttribute(at.name); for (const at of y.attributes) if (x.getAttribute(at.name) !== at.value) x.setAttribute(at.name, at.value); sync(x, y); } else if (x.nodeValue !== y.nodeValue) x.nodeValue = y.nodeValue; x = x.nextSibling; }
      y = yn; }
    while (x) { const n = x.nextSibling; x.remove(); x = n; } };
  return (el, html) => { if (!QUIET) { el.innerHTML = html; return; } tpl.innerHTML = html; sync(el, tpl.content); tpl.innerHTML = ''; };
})();
 
const setPic = (im, s) => { if (!s) im.remove(); else if (!QUIET || im.pvs !== s) { im.src = s; im.pvs = s; } };

const UI = {
  sel: 0, tab: 0, rows: [], last: '',
  bump() { this.hudKey = ''; },
  open(kind) { state.panel = kind; this.swapFor = null; this.sel = 0; this.jump = true; if (kind === 'catalog') this.tab = this.tab || 0; document.body.classList.add('menu'); sfx('ui'); this.render(); },
  close() { if (state.panel === 'letter') { S.seen.letter = 1; Save.dirty = true; } if (state.panel === 'note' && !S.seen['note' + (this.note | 0)]) { S.seen['note' + (this.note | 0)] = 1; Save.tick(true); const n = notesFound(); setTimeout(() => toast(n < NOTES.length ? `Notes found: ${n} of ${NOTES.length}. Maren left one wherever she stopped to think.` : `Notes found: all ${n}.`, 5000), 300); } if (state.panel === 'whole') { S.seen.whole = 1; Save.tick(true); } state.panel = null; document.body.classList.remove('menu'); $('panel').hidden = true; sfx('ui'); this.bump(); },
  refresh() { if (state.panel) this.render(); },

  build() {
    const k = state.panel, rows = []; let title = '', head = '', foot = '', tabs = null, cols = 0;
    if (k === 'trade') {
      if (this.sureSel !== this.sel) { this.sure = null; } this.sureSel = this.sel; title = 'Trade post'; head = 'The merchant ship collects what you leave here and pays in coin.' + (ST.harbor ? ' <b>The harbor is open: better prices both ways.</b>' : '');
      for (const id in ITEMS) { const n = have(id); if (!n) continue; const it = ITEMS[id]; rows.push({ html: `<span class="dot" style="background:${it.color}"></span>${esc(it.name)} <i>× ${n}</i>`, right: this.sure === id ? `<b class="no">Are you sure? Sell all ${n} for ${n * sellPrice(id)} coin: press again to confirm</b>` : `${sellPrice(id)} coin each · all for ${n * sellPrice(id)}`, act: () => { if (this.sure !== id) { this.sure = id; this.render(); return; } this.sure = null; const c = sell(id, n); toast(`Sold for ${c} coin`); }, alt: () => { this.sure = null; sell(id, 1); } }); }
      if (!rows.length) rows.push({ html: 'Nothing to sell yet. Break some rock and bring it back.', disabled: true });
      for (const b of blueprintsOnOffer()) rows.push({ img: b.id, html: `<b>Blueprint:</b> ${esc(b.name)}`, sub: esc(b.desc), right: `<span class="${S.coin >= b.bp ? 'ok' : 'no'}">${b.bp} coin</span>`, act: () => { buyBlueprint(b); this.render(); } });
      if (ST.sorter) rows.push({ html: `Sorter <i>${S.settings.sorter !== false ? 'on: sells relics and spare stone, never what an open upgrade needs' + (sorter.busy ? ' (working)' : ' (nothing to send)') : 'off'}</i>`, act: () => { S.settings.sorter = S.settings.sorter === false; Save.tick(true); this.render(); } });
      rows.push({ html: '<b>The merchant also sells</b> (delivered to your stockpile)', disabled: true });
      for (const t of ['stone', 'copper', 'tin', 'skyglass', 'iron', 'sunstone', 'storm']) { const d = NODE_TYPES[t]; if (d.tier > ST.pickTier || (d.tier >= 3 && !S.stats.reef) || (d.tier >= 5 && !S.stats.belt)) continue; const it = ITEMS[d.item], cost = buyPrice(d.item) * 5;
        rows.push({ html: `<span class="dot" style="background:${it.color}"></span>Buy 5 ${esc(it.name.toLowerCase())}`, right: coinChip(cost), act: () => { if (S.coin < cost) return toast(`You need ${cost - S.coin} more coin.`); S.coin -= cost; give(S.stock, d.item, 5); Save.tick(true); sfx('drop'); toast(`Bought 5 ${it.name.toLowerCase()}. They are in the stockpile.`); UI.bump(); } }); }
      foot = `${key('A', 'Enter')} sell all · ${key('X', 'F')} sell one · ${key('B', 'Esc')} close`;
    } else if (k === 'smelter') {
      title = 'Smelter'; const q = S.smelt.length;
      { const slots = ST.smeltSlots, act = S.smelt.slice(0, slots), wait = {}, shown = Math.min(slots, 6); S.smelt.slice(slots).forEach(x => { wait[x.r] = (wait[x.r] || 0) + 1; });
        const rec = id => RECIPES.find(x => x.id === id), fmt = s => s >= 90 ? `${Math.floor(s / 60)} min ${Math.round(s % 60)} s` : `${Math.ceil(s)} s`;
        let tiles = ''; for (let n = 0; n < Math.min(shown, act.length); n++) { const b = act[n], r = rec(b.r); if (!r) continue;
          tiles += `<div class="cru on"><img class="mi big" data-pv="item:${r.out}" alt=""><b style="color:${inkOf(r.out)}">${esc(r.name)}</b><i>${fmt(b.left / ST.smeltSpeed)}</i><span class="bar"><i style="width:${Math.round(clamp(1 - b.left / r.time) * 100)}%"></i></span></div>`; }
        { const free = slots - act.length; if (free > 0) tiles += `<div class="cru"><span class="mi big empty"></span><b>${act.length ? free + ' free' : 'Idle'}</b><i>${slots > 1 ? `${slots} crucibles` : 'pick something to melt'}</i></div>`; }
        const more = act.length - shown, waitHtml = Object.entries(wait).map(([id, n]) => { const r = rec(id); return r ? `<span class="chip"><img class="mi" data-pv="item:${r.out}" alt=""><b style="color:${inkOf(r.out)}">${n} × ${esc(r.name.toLowerCase())}</b></span>` : ''; }).join('');
        const secs = q ? S.smelt.reduce((a, b) => a + b.left, 0) / ST.smeltSpeed / Math.min(slots, q) : 0, bars = Object.keys(ITEMS).filter(id => ITEMS[id].bar && (S.stock[id] || 0) > 0).map(id => `<span class="chip ok"><img class="mi" data-pv="item:${id}" alt=""><b style="color:${inkOf(id)}">${S.stock[id]} ${esc(ITEMS[id].name.toLowerCase())}</b></span>`).join('');
        head = `<div class="crus">${tiles}</div>${more > 0 ? `<div class="sline">and ${more} more melting</div>` : ''}` + (q > act.length ? `<div class="sline"><b>Waiting:</b> ${waitHtml}</div>` : '') + (q ? `<div class="sline when">All done in about ${fmt(secs)}. Bars go to the stockpile.</div>` : ''); }
      cols = 4;
      for (const r of RECIPES) { if (r.needs && !ST[r.needs] && !S.stats.reef) continue; const locked = r.needs && !ST[r.needs], ok = canSmelt(r), out = ITEMS[r.out];
        const can = locked ? 0 : Math.min(...Object.entries(r.in).map(([i, n]) => Math.floor(have(i) / n))), ins = Object.entries(r.in).map(([i, n]) => matChip(i, n)).join('');
        const line = locked ? `<span class="no">Needs the ${esc(r.needsName)}</span>` : can ? `<span class="ok">Can make <b>${can}</b></span>` : '<span class="no">Not enough yet</span>';
        rows.push({ dim: !ok, html: `<div class="rc"><img class="mi big" data-pv="item:${r.out}" alt=""><div class="rn"><b style="color:${inkOf(r.out)}">${esc(r.name)}</b><small>${line}</small></div><span class="hv" title="">${have(r.out)}<small>have</small></span></div><div class="ri">${ins}</div>`,
          act: () => { if (!queueSmelt(r)) toast(locked ? `That needs the ${r.needsName}.` : 'Not enough ore for that yet.'); }, alt: () => { let n = 0; while (n < 200 && queueSmelt(r, n > 0)) n++; toast(n ? `${n} × ${r.name.toLowerCase()} set melting.` : locked ? `That needs the ${r.needsName}.` : 'Not enough ore for that yet.'); } }); }
      { const r = RECIPES.filter(x => !(x.needs && !ST[x.needs] && !S.stats.reef))[this.sel], can = r && !(r.needs && !ST[r.needs]) ? Math.min(...Object.entries(r.in).map(([i, n]) => Math.floor(have(i) / n))) : 0;
        foot = `${key('A', 'Enter')} melt 1${can > 1 ? ` · ${key('X', 'F')} melt all ${can}` : ` · ${key('X', 'F')} melt all you can`} · ${key('B', 'Esc')} close`; }
    } else if (k === 'catalog') {
      title = 'Workbench catalog'; tabs = TRACKS.map(t => t.name); const tr = TRACKS[this.tab];
      head = 'Everything here is built from materials alone, counted from your pack and the stockpile together.';
      if (tr.id !== 'gadgets') this.swapFor = null; const sw = this.swapFor && UPGRADES.find(q => q.id === this.swapFor);
      if (sw) { head = `Every slot is in use. <b>Which gadget comes off</b> to make room for ${esc(sw.name)}?`; for (const id of S.equip) { const g = UPGRADES.find(q => q.id === id); if (g) rows.push({ img: g.id, html: `<span class="tick">●</span>${esc(g.name)}`, sub: esc(g.desc), right: 'take this one off', act: () => { const i = S.equip.indexOf(id); if (i >= 0) S.equip.splice(i, 1, sw.id); computeStats(); Save.tick(true); sfx('drop'); toast(`${sw.name} is on your pack. ${g.name} is off.`, 4000); this.swapFor = null; this.jump = true; } }); } rows.push({ html: '<span class="tick">←</span>Keep things as they are', sub: `Leave ${esc(sw.name)} off.`, act: () => { this.swapFor = null; } }); }
      else for (const v of trackView(tr.id)) { const u = v.u;
        if (v.state === 'owned') { const on = u.gadget && S.equip.includes(u.id); rows.push({ done: 1, img: u.id, html: `<span class="tick">${u.gadget ? (on ? '●' : '○') : '✓'}</span>${esc(u.name)}`, right: u.gadget ? (on ? `● on your pack · ${key('X', 'X')} take off` : `○ not on your pack · ${key('X', 'X')} put on`) : 'made, in use', sub: esc(u.desc), dim: !on, alt: u.gadget ? () => { if (on) { toggleGadget(u.id); } else if (S.equip.length < S.slots) { toggleGadget(u.id); } else { this.swapFor = u.id; this.sel = 0; sfx('ui'); } this.render(); } : undefined, act: () => { } }); }
        else if (v.state === 'gated') { const lack = u.needsAll.filter(id => !owned(id)).map(id => UPGRADES.find(q => q.id === id).name.replace('Frost mast: ', '')); rows.push({ img: u.id, html: `<span class="tick">✕</span>${esc(u.name)}`, right: 'needs the finished Frost mast', sub: `${esc(u.desc)} <b>Still to build under Great works: ${esc(lack.join(', '))}.</b>`, dim: true, act: () => toast(`The Frost line needs the finished Frost mast. Still to build under Great works: ${lack.join(', ')}.`, 6000) }); }
        else if (v.state === 'silhouette') rows.push({ img: u.id, sil: 1, html: '<span class="tick">?</span>Something more', sub: 'You will see what this is once you have the step before it.', dim: true, shadow: true, act: () => toast('Make the step before it first.') });
        else if (v.state === 'locked') rows.push({ img: u.id, lock: 1, html: `<span class="tick">↑</span>${esc(u.name)}`, sub: esc(u.desc), right: 'needs a higher sky', dim: true, act: () => toast('This needs something you have not found yet. It is higher up.') });
        else { const miss = missingFor(u), qp = miss.length && ST.smelter ? quickPlan(u) : null, qb = qp && qp.plan.length && !qp.lack.length && !(u.needs && !owned(u.needs)) && !(u.bp && !S.bp[u.id]) && S.coin >= (u.coin || 0); rows.push({ next: !rows.some(r => r.next), img: u.id, html: `<span class="tick">${miss.length ? '•' : '★'}</span>${esc(u.name)}`, sub: esc(u.desc) + '<br>' + costLine(u) + (u.needs && !owned(u.needs) ? ` · <span class="no">needs ${esc(UPGRADES.find(q => q.id === u.needs).name)}</span>` : '') + (window.QOL_USES && QOL_USES(u) ? `<br><i class="uses">${esc(QOL_USES(u))}</i>` : ''), right: miss.length ? (qb ? (qp.busy ? 'smelting for it now' : `${key('X', 'X')} quick build`) : '') : 'ready to make', ready: !miss.length, alt: qb ? () => { quickBuild(u); this.render(); } : miss.length ? () => { sfx('deny'); toast(u.needs && !owned(u.needs) ? `That needs ${UPGRADES.find(q => q.id === u.needs).name} first.` : u.bp && !S.bp[u.id] ? 'That needs its blueprint first.' : !ST.smelter ? 'Quick build needs a smelter.' : qp && qp.lack.length ? 'Not enough ore yet. Still to dig: ' + qp.lack.join(', ') + '.' : 'Still missing: ' + miss.join(', ') + '.'); } : undefined, act: () => { if (!craft(u)) toast(qb && qp.busy ? 'Not yet: the bars for it are being poured right now.' : 'Still missing: ' + missingFor(u).map(t => t.replace(/^(\d+ .*(?:bar|ingot|crystal|pearl|gear))$/, (q, b) => /^1 /.test(b) ? b : b + 's')).join(', ') + (qb ? '. Press X and the smelter makes them.' : '')); } }); }
      }
      if (!sw) { const op = rows.filter(r => r.next !== undefined && !r.done), rd = op.find(r => r.ready); if (rd) op.forEach(r => r.next = r === rd); if (op.length > 1) head += ` <b>${op.length} choices</b> are open here: make them in any order.`; }
      if (tr.id === 'gadgets' && !sw) { const cost = SLOT_COSTS[S.slots - 1]; head += ` Gadgets only work while they sit in a slot on your pack: <b>${S.equip.length} of ${S.slots}</b> slots in use. Press X on a gadget you own to put it on or take it off.`;
        if (cost !== undefined) rows.push({ html: `<span class="tick">${S.coin >= cost ? '★' : '+'}</span>Another gadget slot`, sub: `<span class="${S.coin >= cost ? 'ok' : 'no'}">${cost} coin</span> · you have ${S.coin} · coin comes from selling what you do not need`, ready: S.coin >= cost, act: () => buySlot() }); }
      foot = `${key('LB / RB', '← →')} change page · ${key('A', 'Enter')} make it · ${key('X', 'X')} quick build: smelt the bars it lacks · move up to read about what you already own · ${key('B', 'Esc')} close`;
    } else if (k === 'pack') {
      title = 'Pack and stockpile'; const list = bag => Object.keys(bag).length ? Object.entries(bag).filter(([i]) => ITEMS[i]).map(([i, n]) => `${esc(ITEMS[i].name)} × ${n}`).join(' · ') : 'empty';
      head = `<b>${S.coin} coin</b>`;
      rows.push({ html: `Your pick: ${PICK_NAMES[ST.pickTier]}`, sub: ['Breaks stone and copper ore.', 'Breaks stone, copper and tin.', 'Also cuts skyglass.', 'Also breaks iron, up on the reefs.', 'Also cuts sunstone.', 'Also breaks stormsilver ore, up in the storm belt.', 'Cuts storm crystal and everything below it.', 'Cuts prism crystal in a few strokes, and everything below it.', 'Cuts glacier ice, and everything below it.', 'Cuts the builders\' old brass, and everything below it.', 'Cuts ember stone, and everything else there is.'][ST.pickTier] + ' Tools and boots work as soon as they are made. Only gadgets need a slot.', act: () => { } });
      rows.push({ html: `In your pack <i>(${packCount()} of ${ST.packCap})</i>`, sub: list(S.pack), act: () => { } });
      rows.push({ html: 'In the stockpile', sub: list(S.stock), act: () => { } });
      for (const u of UPGRADES) if (u.gadget && owned(u.id)) { const on = S.equip.includes(u.id); rows.push({ img: u.id, html: `<span class="tick">${on ? '●' : '○'}</span>${esc(u.name)}`, sub: esc(u.desc), right: on ? 'on your pack' : 'off', dim: !on, act: () => toggleGadget(u.id) }); }
      if (ST.remoteSell) rows.push({ html: 'Fire the merchant flare', sub: 'Sell from here.', act: () => this.open('trade') });
      if (ST.kit) rows.push({ img: 'w_kit', html: 'Set something down here', sub: `Supply crates, camp braziers and lamp posts. ${S.placed.length} of ${KIT_MAX} out.`, act: () => this.open('kit') });
      if (ST.stream && typeof streams !== 'undefined') rows.push(streams.packRow(() => this.close())); if (typeof yard !== 'undefined') rows.push(...yard.packRows(() => this.close()));
      if (ST.drumPower) rows.push(launchers.packRow(() => this.close())); if (ST.lightPosts) rows.push(...frostRoad.packRows(() => this.close()));
      if (ST.ventLift) rows.push(launchers.ventRow(() => this.close())); if (ST.thump) rows.push(thumper.packRow(() => this.close()));
      const g = nextGoal(); if (g) rows.push({ img: g.id, html: `Within reach: ${esc(g.name)}`, sub: esc(g.desc) + '<br>' + costLine(g), act: () => { } });
      if (S.bundle) rows.push({ html: 'Dropped ore', sub: 'What you were carrying when you fell is waiting under the tall light, where you last stood.', act: () => { } });
      if (ST.skiff) rows.push({ html: 'Call the cargo barge', sub: 'It flies out to you slowly. Load it with X, then call again to send it home.', act: () => { this.close(); skiff.call(); } }); rows.push({ html: 'Map of the claim', act: () => this.open('map') }); foot = `${key('A', 'Enter')} put a gadget on or take it off · ${key('B', 'Esc')} close`;
    } else if (k === 'pause') {
      title = 'Paused'; const st = S.settings, q = st.quality;
      rows.push({ html: 'Back to the claim', act: () => this.close() });
      rows.push({ html: 'Look speed', right: `◀ ${st.sens.toFixed(1)} ▶`, left: () => { st.sens = Math.max(.4, +(st.sens - .1).toFixed(1)); }, rightAct: () => { st.sens = Math.min(2.5, +(st.sens + .1).toFixed(1)); }, act: () => { } });
      rows.push({ html: 'Up and down look', right: st.invertY ? 'inverted' : 'normal', act: () => { st.invertY = !st.invertY; } });
      rows.push({ html: 'Picture', right: `◀ ${q < 0 ? 'Automatic' : LEVELS[q].name} ▶`, left: () => { st.quality = Math.max(-1, q - 1); applyQuality(); }, rightAct: () => { st.quality = Math.min(onXbox ? 4 : LEVELS.length - 1, q + 1); applyQuality(); }, act: () => { } });
      rows.push({ html: 'Full screen', right: document.fullscreenElement ? 'on' : 'off', act: () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => toast('The browser did not allow that from the controller. Use the browser\'s own full screen instead.')); } catch { } } });
      { const blocked = st.sound && !(actx && actx.state === 'running'); rows.push({ html: 'Sound', right: st.sound ? (blocked ? 'on, but waiting for the browser' : 'on') : 'off', sub: blocked ? 'The browser keeps sound off until the page is pressed once with its pointer. Hold Menu (three lines), choose browser controls, press A on the game, then hold Menu again and choose game controls.' : '', act: () => { st.sound = !st.sound; if (st.sound) sfx('ui'); } }); }
      rows.push({ html: 'Controls', sub: state.pad ? 'Left stick walk · right stick look · A jump (again in the air to glide) · RT break rock · LT dive while gliding · X use · Y pack · LB or LT run · RB thunder charge · D-pad up and down camera distance · D-pad right call the cargo barge, or send it home · press the right stick to pause' : 'WASD walk · drag to look · Space jump · E break rock · F use · Tab pack · Shift run · Q thunder charge · G call the cargo barge · Esc pause', act: () => { } });
      rows.push({ html: 'Music', right: st.music === false ? 'off' : 'on', act: () => { st.music = st.music === false; } });
      rows.push({ html: 'Low stock markers', right: st.lowHint === false ? 'off' : 'on', sub: 'A bobbing marker over rocks and crystals you are short of, when you come near them.', act: () => { st.lowHint = st.lowHint === false; } }); rows.push({ html: 'To-do line', right: st.todo === false ? 'off' : 'on', sub: 'A small hint at the top right. It fades after a few seconds and comes back when the next step changes.', act: () => { st.todo = st.todo === false; UI.guideAt = performance.now(); } });
      rows.push({ html: 'Unload at the stockpile by itself', right: st.autoUnload === false ? 'off' : 'on', sub: 'Walking up to the stockpile unloads ore and finds. Ingots and parts stay in your pack; X unloads everything.', act: () => { st.autoUnload = st.autoUnload === false; } }); rows.push({ html: 'Base readout', right: st.hub === false ? 'off' : 'on', sub: 'Shows what is in the stockpile under your pack, at the top left.', act: () => { st.hub = st.hub === false; } });
      rows.push({ html: 'Frame rate counter', right: state.stats ? 'on' : 'off', act: () => toggleStats() });
      rows.push({ html: 'Map of the claim', act: () => this.open('map') });
      rows.push({ html: 'Claim ledger', act: () => this.open('ledger') });
      rows.push({ html: 'Read the letter again', act: () => this.open('letter') });
      head = `<span style="opacity:.7">Build ${window.BUILD || '?'}</span> · Picture now: <b>${LEVELS[level].name}</b>, ${canvas.width} × ${canvas.height}, about ${Math.round(1000 / fps.avg)} frames a second${gfx.lowered ? ' (lowered after the picture was too heavy)' : ''}${typeof RunLog !== 'undefined' && RunLog.cur.lost ? ` · picture drops this visit: ${RunLog.cur.lost}` : ''}<br>` + esc(Save.status()) + ` · played ${Math.floor(S.playtime / 3600)}h ${Math.floor(S.playtime / 60) % 60}m` + (navigator.getGamepads && [...navigator.getGamepads()].some(Boolean) ? '<br><i>On Xbox: hold Menu (three lines) to switch between game controls and browser controls. Hold View (two squares) for the browser\'s full screen.</i>' : '');
      { const g = guideStep(); if (g) head = `<b style="color:#ffcf7a">To do</b> ${esc((!state.pad && g.keys || g.text) + greatNeed())}<br><br>` + head; }
      foot = `${key('A', 'Enter')} choose · ${key('◀ ▶', '← →')} change · ${key('B', 'Esc')} back`;
    } else if (k === 'kit') {
      title = 'Builder\'s kit'; head = `It goes down a step in front of you. Walk up to a piece and press X to pick it up again: the materials come back. <b>${S.placed.length} of ${KIT_MAX}</b> pieces out.`;
      for (const d of KITS) { const ok = Object.entries(d.mats).every(([m, n]) => have(m) >= n); rows.push({ html: `<span class="tick">${ok ? '★' : '•'}</span>${esc(d.name)} <i>(${kit.count(d.k)} out)</i>`, sub: esc(d.desc) + '<br>' + costLine(d), ready: ok, dim: !ok, act: () => { if (kit.place(d.k)) this.close(); else this.refresh?.(); } }); }
      rows.push({ html: 'Step back', act: () => this.close() }); foot = `${key('A', 'Enter')} set it down · ${key('B', 'Esc')} close`;
    } else if (k === 'drill') {
      title = 'Deep drill'; const held = drillHeld(), every = DRILL.every[ST.drill], full = held >= DRILL.cap, pct = full ? 100 : Math.round((S.drill?.t || 0) / every * 100);
      head = `<b>${full ? 'Full. Empty it to start it again.' : 'Drilling'}</b> <span class="bar"><i style="width:${pct}%"></i></span> ${full ? '' : Math.ceil(every - (S.drill?.t || 0)) + ' s to the next piece'}<br>One piece every ${every} s. Finds: ${DRILL.loot[ST.drill].map(([i]) => ITEMS[i].name.toLowerCase()).join(', ')}.<br>${ST.hopper ? 'Linked to the stockpile by the feed chute: it empties itself.' : `Holding ${held} of ${DRILL.cap}. Build the feed chute and it will empty itself into the stockpile.`}`;
      const list = Object.entries(S.drill?.n || {}); rows.push({ html: held ? `Empty the drill into the stockpile <i>(${list.map(([i, n]) => `${n} ${esc(ITEMS[i].name.toLowerCase())}`).join(', ')})</i>` : 'Nothing to collect yet', dim: !held, act: () => { const n = drillCollect(); if (n) { sfx('drop'); toast(`Moved ${n} piece${n > 1 ? 's' : ''} to the stockpile`); UI.bump(); } } });
      rows.push({ html: 'Step back', act: () => this.close() }); foot = `${key('A', 'Enter')} choose · ${key('B', 'Esc')} close`;
    } else if (k === 'ledger') {
      title = 'Claim ledger'; const real = UPGRADES.filter(x => !x.locked), made = real.filter(x => S.up[x.id]).length, pct = Math.round(made / real.length * 100), st = S.stats;
      head = `<b>${pct}% of the claim rebuilt</b> <span class="bar"><i style="width:${pct}%"></i></span> ${made} of ${real.length} things made<br>` + TRACKS.map(t => { const l = real.filter(x => x.track === t.id); return `${esc(t.name)}: ${l.filter(x => S.up[x.id]).length} of ${l.length}`; }).join(' · ') +
        `<br><br>Rocks broken: ${st.mined} · ingots melted: ${st.smelted} · pieces sold: ${st.sold} · coin earned: ${st.earned}<br>Skies reached: ${1 + (st.reef ? 1 : 0) + (st.belt ? 1 : 0) + (st.crest ? 1 : 0) + (st.frost ? 1 : 0) + (st.ruin ? 1 : 0) + (st.ember ? 1 : 0) + (st.quietSeen ? 1 : 0)} of 8 · Notes found: ${notesFound()} of ${NOTES.length} · played ${Math.floor(S.playtime / 3600)}h ${Math.floor(S.playtime / 60) % 60}m` + (st.barge ? `<br>The cargo barge has carried ${st.barge} pieces home for you.` : '');
      rows.push({ html: 'Close the ledger', act: () => this.close() }); foot = `${key('A', 'Enter')} close`;
    } else if (k === 'map') {
      title = 'Map of the claim'; const known = { main: 1, east: 1, spire: 1, reef1: S.up.n_lift || S.stats.reef, reef2: S.up.n_cable2, reef3: S.up.n_cable3, belt1: ST.skylift, belt2: S.up.n_cable4, crest1: S.up.n_cable5, crest2: S.up.n_cable6, crest3: S.up.n_chime || S.seen.c3, crest4: S.seen.c4, crest5: S.seen.c5, crests2: S.seen.crests2, crests3: S.seen.crests3, crests4: S.seen.crests4, crests5a: S.seen.crests5a, crests5b: S.seen.crests5b, crests6: S.seen.crests6, crests7: S.seen.crests7, crestsm: S.seen.crestsm, crestsr: S.seen.crests4, crestw2: S.seen.crestw2, crestw3a: S.seen.crestw3a, crestw3b: S.seen.crestw3a, crestw4: S.seen.crestw4, crestw5: S.seen.crestw5, crestw6: S.seen.crestw6, crestwl: S.seen.crestwl, crestw7: S.seen.crestw7, crestn2: S.seen.crestn2, crestn3a: S.seen.crestn3a, crestn3b: S.seen.crestn3b, crestn3: S.seen.crestn3, crestn4: S.seen.crestn4, crestn5: S.seen.crestn5, crestn6: S.seen.crestn6, crestn7: S.seen.crestn7, frost1: S.up.n_cable7, frost3: S.seen.c6, frost4: S.up.n_aurora || S.seen.c7, frost5: S.seen.c8, frost2: S.up.n_cable8, ruin1: S.up.n_cable9, ruin2: S.up.n_cable10, ember1: S.up.n_cable11, ember2: S.up.n_cable12, quiet1: S.up.n_cable13 || S.stats.quietSeen }; Object.assign(known, frostRoad.mapKnown());
      const NAMES = { quiet1: 'The quiet sky', ember1: 'Ember isle', ember2: 'The lens', ruin1: 'The colonnade', ruin2: 'The gate', frost1: 'White isle', frost3: 'Hot spring', frost4: 'Aurora ledge', frost5: 'Whale fall', frost2: 'Upper white isle', crest1: 'Crystal isle', crest2: 'The crown', crest3: 'Chime reach', crest4: 'Lantern shelf', crest5: 'Starfall', crests2: 'Dripstone', crests3: 'The Underhang', crests4: 'Moth garden', crests5a: 'Weeping wall', crests5b: 'The Long dark', crestsr: '', crests6: 'Root cradle', crests7: 'The Mother cap', crestsm: 'Moth roost', crestw2: 'The Hush', crestw3a: 'Twin forks', crestw3b: '', crestw4: 'Wind harp', crestw4t: '', crestw5: 'The Choir', crestw6: 'Echo gap', crestwl: 'The Listener', crestw7: 'The Great Bell', crestn2: 'Cinder step', crestn3a: 'The Pillars', crestn3b: 'The Pillars', crestn3: 'The Pillars', crestn4: 'Glass crater', crestn5: 'Ray crossing', crestn6: 'Bellows rock', crestn7: 'The Anvil', main: 'Home', east: 'East island', spire: 'The spire', reef1: 'First reef', reef2: 'Amber stack', reef3: 'Old works', belt1: 'Storm island', belt2: 'Thunderhead' }, COL = { quiet1: '#f1ead2', ember1: '#c8563a', ember2: '#e07a4a', ruin1: '#d9cfae', ruin2: '#e6d9a8', frost1: '#e6f2fc', frost3: '#bfe8e0', frost4: '#ffffff', frost5: '#dfe6f5', frost2: '#ffffff', crest1: '#d8a6ee', crest2: '#f0c4f4', crest3: '#8fd8cf', crest4: '#ffcf7a', crest5: '#8f93b8', crests2: '#b8a0d8', crests3: '#b8a0d8', crests4: '#b8a0d8', crests5a: '#b8a0d8', crests5b: '#b8a0d8', crestsr: '#b8a0d8', crests6: '#b8a0d8', crests7: '#b8a0d8', crestsm: '#b8a0d8', crestw2: '#7f9fb0', crestw3a: '#8fd8cf', crestw3b: '#8fd8cf', crestw4: '#8fd8cf', crestw5: '#8fd8cf', crestw6: '#9fb8d8', crestwl: '#8fd8cf', crestw7: '#dff3f0', crestn2: '#7f88b0', crestn3a: '#7f88b0', crestn3b: '#7f88b0', crestn3: '#7f88b0', crestn4: '#8fb6c8', crestn5: '#7f88b0', crestn6: '#7f88b0', crestn7: '#3a3d52', main: '#58c29a', east: '#8fca6a', spire: '#7fe6f0', reef1: '#e0a04e', reef2: '#ffb52e', reef3: '#d8a060', belt1: '#9fb4ff', belt2: '#b48cff' };
      Object.assign(NAMES, frostRoad.MAPNAMES); for (const k in frostRoad.MAPNAMES) COL[k] = '#eaf4ff';
      const X = x => (x + 185) * 2.05, Z = z => (z + 130) * 2.05; const deep = S.seen.crests2 || S.seen.crests3 || S.seen.crests4 || S.seen.crests7, wide = S.seen.crestw2 || S.seen.crestw4 || S.seen.crestw5 || S.seen.crestw7 || S.seen.crestw6; const north = S.seen.crestn2 || S.seen.crestn3 || S.seen.crestn4 || S.seen.crestn5 || S.seen.crestn7; let svg = `<svg viewBox="${wide || deep || north ? `${wide ? -470 : -180} ${north ? -400 : -60} ${wide ? 990 : 700} ${(deep ? 720 : 500) + (north ? 340 : 0)}` : '0 0 520 345'}" style="width:100%;max-height:44vh;background:rgba(20,16,34,.55);border-radius:.6em">`;
      for (const c of cables) { const on = !!ST[c.stat]; if (!on) continue; svg += `<line x1="${X(c.A.x)}" y1="${Z(c.A.z)}" x2="${X(c.B.x)}" y2="${Z(c.B.z)}" stroke="#e0b483" stroke-width="2.5"/>`; }
      if (ST.bridge) svg += `<line x1="${X(main.x + 30)}" y1="${Z(main.z - 3)}" x2="${X(east.x - 9)}" y2="${Z(east.z)}" stroke="#8d583f" stroke-width="4" stroke-dasharray="3 2"/>`;
      if (ST.glide) for (const v of vents) if (v.gate ? v.gate() : v.y1 < 60 || ST.skylift) svg += `<circle cx="${X(v.x)}" cy="${Z(v.z)}" r="6" fill="none" stroke="#eaf6ff" stroke-width="1.5" stroke-dasharray="2 2"/>`;
      for (const id in ISLES) { const i = ISLES[id], kn = known[id]; if (!kn && (id === 'belt1' || id === 'belt2')) continue; if (id.startsWith('crest') && !(ST.beacon >= 2)) continue; if (id.startsWith('frost') && !ST.cable6) continue; if (HI[hiKey(id)] && !hiOpen(id)) continue; if (id.startsWith('wreck')) { if (ST.ride) { const wx = Math.max(24, Math.min(496, X(i.x))), wz = Math.max(14, Math.min(318, Z(i.z))); svg += `<circle cx="${wx}" cy="${wz}" r="9" fill="none" stroke="#e0b04e" stroke-dasharray="3 3"/><text x="${wx}" y="${wz + 22}" text-anchor="middle" fill="#e0b04e" font-size="11">wreck</text>`; } continue; } svg += `<circle cx="${X(i.x)}" cy="${Z(i.z)}" r="${i.R * 2.05}" fill="${kn ? COL[id] : '#4a4460'}" opacity="${kn ? .9 : .5}"/><text x="${X(i.x)}" y="${Z(i.z) + i.R * 2.05 + 13}" text-anchor="middle" fill="#f2ead8" font-size="12">${kn ? NAMES[id] : '?'}</text>`; }
      if (ST.needle) for (const n of nodes) { if (!n.alive || !nodeOpen(n) || n.isle.startsWith('wreck') || !known[n.isle]) continue; svg += `<circle cx="${X(n.x).toFixed(1)}" cy="${Z(n.z).toFixed(1)}" r="2.6" fill="${ITEMS[n.d.item].color}" stroke="#1b1426" stroke-width=".7"/>`; }
      svg += `<circle cx="${X(hero.pos.x)}" cy="${Z(hero.pos.z)}" r="4.5" fill="#ff5a4a" stroke="#fff" stroke-width="1.5"/></svg>`;
      head = svg + (ST.needle ? '<br>Red dot: you. Lines: cables. Dotted rings: updrafts. Small dots: standing rocks, coloured by their ore.' : '<br>Red dot: you. Lines: cables you have built. Dotted rings: updrafts for the glider. Higher islands are further up as well as further away.');
      rows.push({ html: 'Close the map', act: () => this.close() }); foot = `${key('A', 'Enter')} close`;
    } else if (k === 'letter') {
      title = 'A letter, left on the workbench'; head = LETTER.map(esc).join('<br><br>'); rows.push({ html: 'Fold the letter away', act: () => this.close() }); foot = `${key('A', 'Enter')} continue`;
    } else if (k === 'griffin') { const gp = griffin.panel(this); title = gp.title; head = gp.head; foot = gp.foot; rows.push(...gp.rows);
    } else if (k === 'note') {
      title = NOTES[this.note | 0].title || `Maren's notes, page ${(this.note | 0) + 1} of ${NOTES.length - 1}`; head = NOTES[this.note | 0].text.map(esc).join('<br><br>'); rows.push({ html: 'Put the page back under the stone', act: () => this.close() }); foot = `${key('A', 'Enter')} continue`;
    } else if (k === 'maren') {
      title = 'Maren'; head = MAREN[ST.anchor | 0].map(esc).join('<br><br>'); rows.push({ html: ST.anchor >= 3 ? 'Sit a while, then go' : 'I will be back', act: () => this.close() }); foot = `${key('A', 'Enter')} continue`;
    } else if (k === 'summit') {
      title = 'The engine is wound'; S.seen.summit = 1; Save.dirty = true; const st = S.stats; head = `The heart catches, and the rings pick up speed until they hum. Far below, every cable on every island pulls taut at once.<br><br>Maren does not say anything for a while. Then: "There. That is what I climbed for."<br><br>${st.mined} rocks broken · ${st.smelted} ingots melted · ${st.earned} coin earned · ${Math.floor(S.playtime / 3600)}h ${Math.floor(S.playtime / 60) % 60}m from the first stone to the top of the sky.<br><br>With the engine at full strength, everything on every island now grows back twice as fast. The claim is yours to keep building, and the builders went somewhere higher still: more is coming, and all of this carries over.`;
      rows.push({ html: 'Back to the claim', act: () => this.close() }); foot = `${key('A', 'Enter')} continue`;
    } else if (k === 'whole') {
      title = 'The claim is whole again'; const st = S.stats; head = `Every machine runs, every cable sings, and the beacon is lit. Whoever left that letter on the workbench would not know the place.<br><br>${UPGRADES.filter(x => !x.locked).length} things built · ${st.mined} rocks broken · ${st.smelted} ingots melted · ${st.earned} coin earned · ${Math.floor(S.playtime / 3600)}h ${Math.floor(S.playtime / 60) % 60}m on the claim.<br><br>More is coming; your claim and everything on it will carry over.`;
      rows.push({ html: 'Back to the claim', act: () => this.close() }); foot = `${key('A', 'Enter')} continue`;
    } else if (k === 'cloud') {
        const r = this.remote, tell = s => `${Object.keys(s.up).length} upgrades, ${num(s.stats.mined)} rocks broken and ${Math.max(0, Math.floor(minutesOf(s) / 60))} minutes played`, w = r.id === S.id ? weigh(r, S) : null, n_ = s => Object.keys(s.up).length * 1e6 + num(s.stats.mined), more = w ? w > 0 : n_(r) >= n_(S); title = 'Which save do you want to keep playing?'; head = `The save in your account has ${tell(r)}. The one on this device has ${tell(S)}. The one you leave stays stored.`;
      const acc = { html: 'Continue from the account save', sub: (more ? 'Recommended: it is further along. ' : '') + 'This device will follow it from now on.', act: () => { Save.take(r, startGame); this.close(); toast('Loaded the save from your account'); } }, dev = { html: 'Keep the save on this device', sub: (more ? '' : 'Recommended: it is further along. ') + 'Your account will follow it from now on.', act: () => { Save.stay(); this.close(); } };
      rows.push(...(more ? [acc, dev] : [dev, acc]));
      foot = `${key('A', 'Enter')} choose`;
    }
    return { title, head, rows, foot, tabs, cols };
  },
  render() {
    const p = this.build(); this.rows = p.rows; this.cols = p.cols || 1; const mid = this.fresh, jumped = this.jump || mid; this.fresh = false; if (this.jump) { this.jump = false; const nx = p.rows.findIndex(r => r.next); if (nx >= 0) this.sel = nx; } this.sel = clamp(this.sel, 0, Math.max(0, p.rows.length - 1)); if (this.dry) return;  
    const html = `<h2>${esc(p.title)}</h2>${p.tabs ? `<div class="tabs">${p.tabs.map((t, i) => `<span data-tab="${i}" class="${i === this.tab ? 'on' : ''}">${esc(t)}</span>`).join('')}</div>` : ''}<p class="head">${p.head}</p><div class="rows${p.cols ? ' grid' : ''}"${p.cols ? ` style="grid-template-columns:repeat(${p.cols},1fr)"` : ''}>${p.rows.map((r, i) => `<div data-row="${i}" class="row${i === this.sel ? ' sel' : ''}${r.dim ? ' dim' : ''}${r.ready ? ' ready' : ''}${r.shadow ? ' shadow' : ''}${r.done ? ' done' : ''}">${r.img ? `<img class="pv${r.sil ? ' sil' : ''}" data-pv="${r.img}"${r.lock ? ' data-lock="1"' : ''} alt="">` : ''}<div class="l">${r.html}${r.sub ? `<small>${r.sub}</small>` : ''}</div>${r.right ? `<div class="r">${r.right}</div>` : ''}</div>`).join('')}</div><p class="foot">${p.foot}</p>`;
    const el = $('panel'); el.hidden = false; el.className = 'k-' + state.panel; if (html !== this.last) { if (jumped && QUIET) el.textContent = ''; morph(el, html); this.last = html; el.querySelectorAll('img.pv, img.mi').forEach(im => setPic(im, Preview.get(im.dataset.pv, !!im.dataset.lock))); if (mid) {   el.querySelector(`[data-row="${this.sel + 1}"]`)?.scrollIntoView({ block: 'nearest' }); el.querySelector('.sel')?.scrollIntoView({ block: 'nearest' }); } else el.querySelector('.sel')?.scrollIntoView({ block: jumped ? 'center' : 'nearest' }); }
  },
   
  input(i) {
    if (!state.panel) return; const r = this.rows[this.sel], n = this.rows.length;
    const c = this.cols || 1;
    if (c > 1) { let s = this.sel; if (i.up && s - c >= 0) s -= c; if (i.down) s = s + c < n ? s + c : (Math.floor(s / c) < Math.floor((n - 1) / c) ? n - 1 : s); if (i.left && s % c > 0) s--; if (i.right && s % c < c - 1 && s + 1 < n) s++; if (s !== this.sel) { this.sel = s; sfx('ui'); } i = { ...i, left: 0, right: 0 }; }
    else { if (i.up && n) { this.sel = (this.sel + n - 1) % n; sfx('ui'); } if (i.down && n) { this.sel = (this.sel + 1) % n; sfx('ui'); } }
    const tabbed = state.panel === 'catalog', dt = (i.rb ? 1 : 0) - (i.lb ? 1 : 0) + (tabbed && !r?.left ? (i.right ? 1 : 0) - (i.left ? 1 : 0) : 0);
    if (tabbed && dt) { this.tab = (this.tab + dt + TRACKS.length) % TRACKS.length; this.sel = 0; this.jump = true; sfx('ui'); }
    if (i.left && r?.left) { r.left(); Save.dirty = true; } if (i.right && r?.rightAct) { r.rightAct(); Save.dirty = true; }
    if (i.a && r && !r.disabled) r.act(); if (i.x && r?.alt) r.alt();
    if (i.b && (state.panel !== 'letter' || S.seen.letter) && state.panel !== 'cloud') { this.close(); return; }
    if (state.panel) this.render();
  },
  hudKey: '', guideText: null, guideAt: 0,
  hud() {
    if (!S) return; $('guide').classList.toggle('rest', performance.now() - this.guideAt > 25000); const st = nearestStation(), n = mining.target, g = guideStep(); if (BESTX) BESTX.hud();
    const prompt = state.panel || state.zip || !state.play ? '' : st && !(BESTX && BESTX.rock) ? `${st.rest && st.rest() ? '' : key('X', 'F') + ' '}${esc((window.BIG || String)(st.prompt()))}` : n ? (ST.pickTier >= n.d.tier ? `${key('RT', 'E')} hold to ${n.d.loot ? 'dig in the' : n.d.dig ? 'dig up the' : 'break'} ${esc(n.d.name.toLowerCase())}` : `${esc(n.d.name)}: needs the ${PICK_NAMES[n.d.tier]} pick (you have the ${PICK_NAMES[ST.pickTier]} pick)`) : '';
    const goal = nextGoal(), k = [S.coin, JSON.stringify(S.pack), JSON.stringify(S.stock), S.settings.todo, S.settings.hub, ST.packCap, prompt, g?.text, goal?.id, state.pad, S.smelt.length, goal && missingFor(goal).length].join('|');
    if (k === this.hudKey) return; this.hudKey = k;
    $('coin').textContent = (window.BIG || String)(window.bigSale ? bigSale.shown() : S.coin); const pc = packCount(), hub = S.settings.hub !== false, cell = (i, c) => `<span><img class="mi" data-pv="item:${i}" alt="">${c}</span>`, ord = o => Object.keys(ITEMS).filter(i => o[i] > 0).map(i => cell(i, o[i])).join('');
    const put = (id, html) => { const e = $(id); if (QUIET && e.quiet === html) return; e.quiet = html; morph(e, html); e.querySelectorAll('img.mi').forEach(im => setPic(im, Preview.get(im.dataset.pv))); };
    put('pack', `<div class="hh">Pack <b class="${pc >= ST.packCap ? 'full' : ''}">${pc} / ${ST.packCap}</b></div>` + (pc ? `<div class="hg">${ord(S.pack)}</div>` : ''));
    const base = ord(S.stock); $('base').hidden = !hub || !base; if (!(QUIET && UI.calmBase)) put('base', `<div class="hh">At base</div><div class="hg">${base}</div>`);  
    if (!QUIET || this.promptWas !== prompt) { this.promptWas = prompt; if (prompt || !window.calmnotes) $('prompt').innerHTML = prompt; else calmnotes.fade($('prompt')); } $('prompt').classList.toggle('on', !!prompt);
    { const gt = '';   if (gt !== this.guideText) { this.guideText = gt; this.guideAt = performance.now(); } $('guide').textContent = gt; $('guide').hidden = !gt; }
    put('goal', goal ? `Suggested: <b>${esc(goal.name)}</b> <span>${costLine(goal)}</span>${missingFor(goal).length ? '' : ' <em>ready at the workbench</em>'}` : '');
    $('melt').hidden = !S.smelt.length; $('melt').textContent = S.smelt.length ? `Smelter: ${S.smelt.length} melting` : '';
  },
};
 
$('panel').addEventListener('pointerdown', e => {
  e.stopPropagation(); const t = e.target.closest('[data-tab]'), r = e.target.closest('[data-row]');
  if (t) { UI.tab = +t.dataset.tab; UI.sel = 0; UI.jump = true; UI.render(); } else if (r) { const i = +r.dataset.row; if (UI.sel === i) UI.input({ a: 1 }); else { UI.sel = i; UI.render(); } }
  else if (e.target.closest('.foot')) UI.input({ b: 1 });
});
