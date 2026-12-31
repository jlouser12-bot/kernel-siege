'use strict';
 



if (window.HELD && window.HELD.lineend) {
  const REST = .7, UP = 3; let rode = false, off = -9, up = -9, sat = false;
  tick.push(() => { if (state.zip) rode = true; else if (rode) { rode = false; off = state.t; } if (!!state.ride !== sat) { sat = !!state.ride; if (sat) up = state.t; } });
  const use = useStation; useStation = function () { if (!state.zip && (rode || state.t - off < REST)) { const s = nearestStation(); if (s && /^zip/.test(String(s.id))) return; } if (state.ride && (!sat || state.t - up < UP)) { const s = nearestStation(); if (!s || s.id !== 'gride') return; } return use.apply(this, arguments); };
}
