 




(() => {
  'use strict';
  if (!(window.HELD && HELD.twohands) || typeof hero === 'undefined' || !hero.pick || !hero.aR.low) return;
  const UPPER = .28, FORE = .25, FAR = .524, GRIP = .17, BUTT = -.07;  
   
  const REST = { x: -.1, y: .44, z: .37, up: 1.22, side: .5 }, HIGH = { x: -.09, y: .84, z: .33, up: 1.98, side: .34 }, BLOW = { x: -.12, y: .33, z: .43, up: -.12, side: .1 };
  const a = V3(), d = V3(), hR = V3(), hL = V3(), u = V3(), v = V3(), X = V3(), Y = V3(), Z = V3(), el = V3(), M = new T.Matrix4(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion(), DOWN = V3(0, -1, 0);
  let w = 0, was = false; const o = { on: 1, hand: hR, get w() { return w; } };
  function reach(A, p, side, k) {  
    a.copy(A.position); u.copy(p).sub(a); const L = clamp(u.length(), .12, FAR); u.normalize(); const c = (UPPER * UPPER + L * L - FORE * FORE) / (2 * UPPER * L), up = UPPER * c, out = UPPER * Math.sqrt(Math.max(0, 1 - c * c));
    v.set(side * .8, -.75, -.25); v.addScaledVector(u, -v.dot(u)).normalize(); el.copy(u).multiplyScalar(up).addScaledVector(v, out);  
    Z.copy(u).multiplyScalar(L).sub(el).normalize(); Y.copy(el).normalize(); const f = clamp(Z.dot(Y), -1, 1); Z.addScaledVector(Y, -f); if (Z.lengthSq() < 1e-6) Z.copy(v).negate(); Z.normalize(); Y.negate(); X.crossVectors(Y, Z); M.makeBasis(X, Y, Z); q1.setFromRotationMatrix(M);
    A.quaternion.slerp(q1, k); A.low.rotation.set(lerp(A.low.rotation.x, -Math.acos(f), k), lerp(A.low.rotation.y, 0, k), lerp(A.low.rotation.z, 0, k)); }
  hero.twoHands = (t, dt) => {
    const Mn = hero.mine, pk = hero.pick; if (was) { pk.rotation.y = pk.rotation.z = 0; pk.position.set(0, -FORE, 0); was = false; }
    const big = typeof bigblow !== 'undefined' && bigblow && bigblow.t >= 0 && !bigblow.air, not = big || state.frostMove || hero.pickLevel === 9 || state.panel === 'reward' || state.panel === 'ending';
    w = not ? Math.max(0, w - dt * 9) : Math.min(1, w + dt * 9); const k = w * smooth(.04, .8, Mn); if (k < .002 || Mn < .01) return; was = true;
    const s = hero.swing, wind = smooth(0, .45, s) * (1 - smooth(.45, .6, s)), hit = smooth(.45, .6, s) * (1 - smooth(.75, 1, s)), r = 1 - wind - hit, mix = n => REST[n] * r + HIGH[n] * wind + BLOW[n] * hit;
    hR.set(mix('x'), mix('y'), mix('z')); const up = mix('up'); d.set(-mix('side'), Math.sin(up), Math.cos(up)).normalize(); hL.copy(hR).addScaledVector(d, BUTT - GRIP); hL.x += .03;
    reach(hero.aR, hR, -1, k); reach(hero.aL, hL, 1, k);
     
    X.set(1, 0, 0); X.addScaledVector(d, -X.dot(d)).normalize(); Y.crossVectors(d, X); M.makeBasis(X, Y, d); q2.setFromRotationMatrix(M); q3.copy(hero.aR.quaternion).multiply(hero.aR.low.quaternion).invert(); q2.premultiply(q3); pk.quaternion.slerp(q2, k); pk.position.set(0, 0, -GRIP * k).applyQuaternion(pk.quaternion); pk.position.y -= FORE; };
  window.twoHands = o;
})();
