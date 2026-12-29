tap(0); run(.5); tap(0); run(2.5); const ids = ['jaw', 'cauldron', 'loom', 'hoist', 'embercradle', 'fpost_Falls', 'fpost_Light', 'fpost_Whale', 'ngarden', 'crest_n', 'calf', 'mir_n1', 'mir_n2', 'mir_n3', 'mir_n4', 'mir_n5', 'mir_n6'];
return stations.filter(s => ids.includes(s.id)).map(s => [s.id, +s.x.toFixed(1), +s.y.toFixed(1), +s.z.toFixed(1)]);
