 



(() => {
  'use strict';
  if (!(window.HELD && window.HELD.snownight)) return;
  const KNEE = .42, SOFT = .23, k = 'lights_fragment_begin', src = T.ShaderChunk[k], mark = 'IncidentLight directLight;', end = '#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )';
  if (!src.includes(mark) || !src.includes(end)) { console.warn('snownight: lamp lines not found'); return; }
  const f = n => n.toFixed(4);
  T.ShaderChunk[k] = src.replace(end, `#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	{ vec3 sD = reflectedLight.directDiffuse, sS = reflectedLight.directSpecular; float sP = max(max(sD.r, sD.g), sD.b), sQ = max(max(sS.r, sS.g), sS.b);
	float sM = smoothstep(.16, .42, min(min(diffuseColor.r, diffuseColor.g), diffuseColor.b)); // how pale: white and grey, not a sandy path or grass
	if (sP > ${f(KNEE)}) { float sF = (${f(KNEE)} + ${f(SOFT)} * log(1. + (sP - ${f(KNEE)}) / ${f(SOFT)})) / sP; reflectedLight.directDiffuse *= mix(vec3(1.), sF * mix(vec3(1.12, .93, .74), vec3(1.), sF), sM); } // and it warms a little where it is held back, as lamplight does
	if (sQ > ${f(KNEE)}) reflectedLight.directSpecular *= mix(1., (${f(KNEE)} + ${f(SOFT)} * log(1. + (sQ - ${f(KNEE)}) / ${f(SOFT)})) / sQ, sM); }
#endif
` + end);
  window.SNOWNIGHT = { KNEE, SOFT };
})();
