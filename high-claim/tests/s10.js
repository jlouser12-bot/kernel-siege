const g = TREES[0], n = g.attributes.normal, p = g.attributes.position; let same = 0, tot = 0;
for (let i = p.count - 3000; i < p.count; i += 3) { tot++; if (Math.abs(n.getX(i) - n.getX(i + 1)) < 1e-4 && Math.abs(n.getY(i) - n.getY(i + 1)) < 1e-4) same++; }
return { same, tot, count: p.count, flat: MAT.leaf.flatShading, idx: !!g.index };
