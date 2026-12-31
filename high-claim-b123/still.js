 







const STILL = window.STILL = (() => {
  if (!(window.HELD && HELD.still)) return null;
  const O = T.Object3D.prototype, own0 = O.updateMatrixWorld, uw0 = O.updateWorldMatrix, add0 = O.add, X = { frame: 0, pic: false }, sp = new T.Sphere(); let F = 0;
  O.add = function (o) { for (let i = 0; i < arguments.length; i++) { const q = arguments[i]; if (q && q.isObject3D) q.matrixWorldNeedsUpdate = true; } return add0.apply(this, arguments); };
   

  class Rec { constructor(o) { this.p = o.position; this.q = o.quaternion; this.s = o.scale; this.c = o.children; this.l = new Float64Array(12).fill(NaN); this.par = null; this.owe = false; this.mv = 0; this.seen = 0; this.ball = null; this.id = o.id; this.plain = o.updateMatrixWorld === own || o === scene; } }
   

  const note = o => { const r = o._still; if (r === undefined || o.matrixAutoUpdate !== true) { if (r !== undefined) r.l[0] = NaN; return; } const p = r.p, q = r.q, s = r.s, k = r.l; if (k[0] !== p.x || k[1] !== p.y || k[2] !== p.z || k[3] !== q._x || k[4] !== q._y || k[5] !== q._z || k[6] !== q._w || k[7] !== s.x || k[8] !== s.y || k[9] !== s.z) k[0] = NaN; };
  const own = O.updateMatrixWorld = function (force) { note(this); return own0.call(this, force); };
  O.updateWorldMatrix = function (parents, children) { note(this); return uw0.call(this, parents, children); };  
  const below = q => { const r = q._still || (q._still = new Rec(q)); r.seen = F; r.mv++; r.l[0] = NaN; };
  function up(o, force, deep, all) { let r = o._still; if (r === undefined) r = o._still = new Rec(o);
    if (deep === false) { if (o.visible === false) { if (all !== true && (r.id + F & 15) !== 0) { if (force) r.owe = true; return; } deep = true; } else r.seen = F; }
    if (r.owe === true) { r.owe = false; force = true; }
    if (r.plain === false) { o.updateMatrixWorld(force); r.mv++; if (o.children.length) o.traverse(below); return; }  
    const par = o.parent; if (r.par !== par) { r.par = par; force = true; }
    if (o.matrixAutoUpdate === true) { const p = r.p, q = r.q, s = r.s, k = r.l;
      if (k[0] !== p.x || k[1] !== p.y || k[2] !== p.z || k[3] !== q._x || k[4] !== q._y || k[5] !== q._z || k[6] !== q._w || k[7] !== s.x || k[8] !== s.y || k[9] !== s.z || force) {
        k[0] = p.x; k[1] = p.y; k[2] = p.z; k[3] = q._x; k[4] = q._y; k[5] = q._z; k[6] = q._w; k[7] = s.x; k[8] = s.y; k[9] = s.z; o.updateMatrix(); } }
    else {   const e = o.matrix.elements, k = r.l; if (k[0] !== e[0] || k[1] !== e[1] || k[2] !== e[2] || k[3] !== e[4] || k[4] !== e[5] || k[5] !== e[6] || k[6] !== e[8] || k[7] !== e[9] || k[8] !== e[10] || k[9] !== e[12] || k[10] !== e[13] || k[11] !== e[14]) {
      k[0] = e[0]; k[1] = e[1]; k[2] = e[2]; k[3] = e[4]; k[4] = e[5]; k[5] = e[6]; k[6] = e[8]; k[7] = e[9]; k[8] = e[10]; k[9] = e[12]; k[10] = e[13]; k[11] = e[14]; force = true; } }
    if (force || o.matrixWorldNeedsUpdate === true) { if (o.matrixWorldAutoUpdate === true) { if (par === null) o.matrixWorld.copy(o.matrix); else o.matrixWorld.multiplyMatrices(par.matrixWorld, o.matrix); } o.matrixWorldNeedsUpdate = false; force = true; r.mv++; }
    const c = r.c, n = c.length; if (n !== 0) for (let i = 0; i < n; i++) up(c[i], force, deep, all); }
   
   
  scene.updateMatrixWorld = function (force) { const all = !X.pic; X.pic = false; F++; X.frame = F; const c = scene.children, f = force === true; up1(f); for (let i = 0; i < c.length; i++) { const o = c[i]; up(o, f || top || (o.id + F & 127) === 0, false, all); } };
  let top = false; const up1 = f => { let r = scene._still || (scene._still = new Rec(scene)); r.seen = F; top = false; if (scene.matrixAutoUpdate) scene.updateMatrix(); if (scene.matrixWorldNeedsUpdate || f) { scene.matrixWorld.copy(scene.matrix); scene.matrixWorldNeedsUpdate = false; } const e = scene.matrixWorld.elements; for (let i = 0; i < 16; i++) if (was[i] !== e[i]) { was[i] = e[i]; top = true; } }, was = new Float64Array(16).fill(NaN);
   
  X.on = o => { const r = o._still; return r === undefined || r.seen === F; };
   
  X.ball = (o, bs) => { const r = o._still || (o._still = new Rec(o)), b = r.ball || (r.ball = new Float64Array(9).fill(NaN)), c = bs.center;
    if (b[4] !== r.mv || b[5] !== bs.radius || b[6] !== c.x || b[7] !== c.y || b[8] !== c.z || o.matrixWorldAutoUpdate !== true) { sp.copy(bs).applyMatrix4(o.matrixWorld); b[0] = sp.center.x; b[1] = sp.center.y; b[2] = sp.center.z; b[3] = sp.radius; b[4] = r.mv; b[5] = bs.radius; b[6] = c.x; b[7] = c.y; b[8] = c.z; } return b; };
  return X;
})();
