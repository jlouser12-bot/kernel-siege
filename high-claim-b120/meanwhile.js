/* ---------- meanwhile: the goal line when the ore it asks for has just been dug out (HELD.meanwhile) ----------
   It used to say "Get 10 glacier ice" while every rock of it was still growing back. Now it says when the first ones are back, puts an ore first that
   stands round him, and on the ruins it points out that some of the ice grows along the signposted roads. Reads only, saves nothing.
   qol.js asks MEAN(need, lack, open) for lines, longest first; an empty list leaves its own text. */
window.MEAN = !(window.HELD && HELD.meanwhile) ? null : (() => {
  const cap = s => s[0].toUpperCase() + s.slice(1), ds = n => Math.hypot(n.x - hero.pos.x, n.z - hero.pos.z);
  return (need, lack, open, pic, many) => { const it = (k, n) => `<span class="qit">${pic(k)} ${esc(many(k, n))}</span>`, info = k => { const L = nodes.filter(n => n.d.item === k && n.d.tier <= ST.pickTier && nodeOpen(n) && open(n)); let here = 0, near = 0, back = []; for (const n of L) { const d = ds(n), dy = Math.abs(n.y - hero.pos.y), q = n.d.drops || 1; if (n.alive) { if (d < 45 && dy < 14) here += q; if (d < 260 && dy < 45) near += q; } else if (d < 260 && dy < 45 && S.nodes[n.id] < 1e8) back.push([S.nodes[n.id] - S.playtime, q]); } back.sort((a, b) => a[0] - b[0]); return { here, near, back, all: L.length }; };
    const I = need.slice(0, 4).map(k => [k, info(k)]), ruins = typeof L6 !== 'undefined' && L6.open() && [ruin1, ruin2].some(q => Math.hypot(hero.pos.x - q.x, hero.pos.z - q.z) < q.R + 6 && Math.abs(hero.pos.y - q.y) < 25);
    const first = I.find(([k, i]) => i.here >= Math.min(lack[k], 12)), thin = I.find(([k, i]) => i.all && (ruins && k === 'glacier' ? i.here : i.near) < lack[k] && (i.back.length || ruins && k === 'glacier')); if (!thin) return [];
    if (first && first !== thin) return [`Dig ${it(first[0], lack[first[0]])} here first, then ${it(thin[0], lack[thin[0]])}`, `Dig ${it(first[0], lack[first[0]])} here first`];
    if (first) return []; const [k, i] = thin, n = lack[k], g = it(k, n), wait = i.back.length ? Math.max(1, Math.ceil(i.back[0][0] / 60)) : 0;
    if (ruins && k === 'glacier') return wait > 1 ? [`Get ${g}: some grows along the roads here, more below in ${wait} min`, `Get ${g}: some grows along the roads here`] : [`Get ${g}: some grows along the roads here`];
    if (i.near) return []; /* a few still stand: go and get those */
    return wait > 1 ? [`Get ${g}: the rocks are growing back, the first in ${wait} min`, `Get ${g}: the first is back in ${wait} min`] : []; };
})();
