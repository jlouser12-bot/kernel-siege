tap(0); run(.5); tap(0); run(1); const ids = new Set(nodes.map(n => n.id)); return NODES.filter(([t, i, x, z]) => !ids.has(`${t}@${i}:${x},${z}`)).map(n => n.join());
