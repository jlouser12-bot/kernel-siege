'use strict';
 
(() => {
  const geos = nodeGeo.skyglass;
  for (const [isle, x, z, g] of [['reef1', .6, 8, 0], ['reef3', 8.6, -5.6, 1]]) L6.node('skyglass', isle, x, z, 1, geos[g % geos.length]);
})();
