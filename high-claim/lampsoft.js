/* lampsoft.js (HELD.lampsoft): his own lantern does not burn what is right next to it.
   A lamp's light grows without end as a thing comes near, so a tree trunk, a post or his goggles within a step or two turned to a white patch.
   His lantern alone now stops growing at about a step and a half; farther out, where the ground is, it is as before. One line of shared shader text,
   changed before anything is built from it: no new light, program or draw. The lantern is told apart by its fall-off number (1.71; every other lamp has 1.6, 1.7 or 1.8). */
(() => {
  'use strict';
  if (!(window.HELD && window.HELD.lampsoft)) return;
  const K = 'lights_pars_begin', A = 'float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );', src = T.ShaderChunk[K];
  if (!src.includes(A)) { console.warn('lampsoft: lamp line not found'); return; }
  T.ShaderChunk[K] = src.replace(A, `float lsP = max( pow( lightDistance, decayExponent ), 0.01 );
	if ( abs( decayExponent - 1.71 ) < .003 ) { float lsQ = lsP * lsP; lsP = sqrt( sqrt( lsQ * lsQ + 48. ) ) * .94; } // never less than about 2.5
	float distanceFalloff = 1.0 / lsP;`);
  addEventListener('load', () => { if (typeof hero !== 'undefined' && hero.light) hero.light.decay = 1.71; else console.warn('lampsoft: no lantern'); });
})();
