 




(() => {
  if (typeof kit === 'undefined' || typeof KITS === 'undefined') return;
  const lack = d => Object.keys(d.mats).some(m => have(m) < d.mats[m]), plan = d => { if (!ST.smelter || !lack(d)) return null; const q = quickPlan({ mats: d.mats }); return q.plan.length && !q.lack.length ? q : null; };
  const words = q => { const n = {}; for (const r of q.plan) { const k = ITEMS[r.out].name.toLowerCase().replace(/ (bar|ingot)$/, ''); n[k] = (n[k] || 0) + 1; } return Object.keys(n).map(k => `${n[k]} ${k}`).join(' and '); };
  let wait = null; const place1 = kit.place;
   
  const place0 = function (k) { const d = KITS.find(q => q.k === k); if (!d || !ST.kit || lack(d) || !hero.grounded || S.placed.length >= KIT_MAX) return place1.call(kit, k);
    const y0 = hero.yaw, t0 = toast, s0 = sfx; let ok = false; for (const a of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1]) { const said = []; hero.yaw = y0 + a; toast = (...q) => { said.push(q); }; sfx = (...q) => { said.push([null, q]); }; try { ok = place1.call(kit, k); } finally { hero.yaw = y0; toast = t0; sfx = s0; } if (ok) { for (const q of said) q[0] === null ? sfx(...q[1]) : toast(...q); return true; } }
    return place1.call(kit, k); };
  kit.place = function (k) { const d = KITS.find(q => q.k === k), q = d && ST.kit && S.placed.length < KIT_MAX && plan(d); if (!q) return place0(k); if (wait) return false;
    S.quick = (S.quick || []).concat(q.plan.map(r => r.id)); quickFeed(); Save.tick(true); sfx('drop'); wait = { d, t: 0, s: S }; toast(`The smelter at home pours ${words(q)} for the ${d.name.toLowerCase()}. Then it stands in front of you.`, 4500); return true; };
  tick.push((t, dt) => { if (!wait) return; if (wait.s !== S) { wait = null; return; } if (!playing() || state.panel) return; wait.t += dt;
    if (!lack(wait.d)) { if (!hero.grounded && wait.t < 20) return; const k = wait.d.k; wait = null; place0(k); } else if (wait.t > 6 && !S.smelt.length && !(S.quick || []).length || wait.t > 90) wait = null; });
  const b0 = UI.build; UI.build = function () { const p = b0.apply(this, arguments); if (!p || !S) return p;
    if (state.panel === 'kit') KITS.forEach(d => { const q = plan(d), r = q && p.rows.find(r => String(r.html).includes(d.name)); if (r) { r.html = r.html.replace('•', '★'); r.dim = false; r.ready = true; r.right = `melts ${q.plan.length} bar${q.plan.length > 1 ? 's' : ''} first`; } });
    if (state.panel !== 'pack') return p; for (const r of p.rows) if (r.html === 'Fire the merchant flare' && !r.img) r.img = 'p_flare';
    const sw = this.swapFor && UPGRADES.find(u => u.id === this.swapFor);
    if (!sw || this.tab !== 1) { if (sw) this.swapFor = null; for (const r of p.rows) { const u = r.right === 'off' && r.img && UPGRADES.find(u => u.id === r.img && u.gadget); if (u) { const a = r.act; r.act = () => { if (S.equip.includes(u.id) || S.equip.length < S.slots) return a(); this.swapFor = u.id; this.sel = 0; this.jump = true; sfx('ui'); this.render(); }; } } return p; }
    p.head = `Every slot is in use. <b>Which gadget comes off</b> to make room for ${esc(sw.name)}?`; p.rows = S.equip.map(id => UPGRADES.find(u => u.id === id)).filter(Boolean).map(g => ({ img: g.id, html: `<span class="tick">●</span>${esc(g.name)}`, sub: esc(g.desc), right: 'take this one off', act: () => { const i = S.equip.indexOf(g.id); if (i >= 0) S.equip.splice(i, 1, sw.id); computeStats(); Save.tick(true); sfx('drop'); toast(`${sw.name} is on your pack. ${g.name} is off.`, 4000); this.swapFor = null; this.sel = 0; this.jump = true; this.render(); } }));
    p.rows.push({ html: 'Keep things as they are', sub: `Leave ${esc(sw.name)} off.`, act: () => { this.swapFor = null; this.sel = 0; this.jump = true; this.render(); } }); p.foot = `${key('A', 'Enter')} choose · ${key('B', 'Esc')} close`; return p; };
})();
