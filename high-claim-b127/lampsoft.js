 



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
