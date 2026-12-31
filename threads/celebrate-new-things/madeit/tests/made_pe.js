// made.js: nothing is made for the graphics chip in play, and what a moment costs
const { P: _p } = { P: 0 }; const errs = []; addEventListener('error', e => errs.push(e.message));
const gl = renderer.getContext(); let bufs0, bufs = 0, tex = 0, links = 0, bytes = 0; const w = (n, f) => { const g0 = gl[n].bind(gl); gl[n] = (...a) => { f(a); return g0(...a); }; }; w('createBuffer', () => bufs++); w('createTexture', () => tex++); w('linkProgram', () => links++); w('bufferSubData', a => { const z = a[4] !== undefined ? a[4] * 4 : a[2] ? a[2].byteLength : 0; bytes += z; });
gl.drawElements = gl.drawArrays = gl.drawElementsInstanced = gl.drawArraysInstanced = () => { };
setLevel(0, 1); for (let f = 0; f < 600 && !(Warm.ready && f > 20); f++) { advance(1 / 60); renderFrame(); }
const fr = s => { const a = []; for (let i = 0; i < s * 60; i++) { advance(1 / 60); renderFrame(); a.push([renderer.info.render.calls, renderer.info.render.triangles]); } return a; };
tap(0); fr(.5); tap(0); fr(2); const b = stations.find(s => s.id === 'bench'); put(b.x - .2, b.z + 1.2); hero.yaw = Math.PI; state.camYaw = 0; fr(3);
const low = a => [Math.min(...a.map(q => q[0])), Math.min(...a.map(q => q[1])), Math.max(...a.map(q => q[0])), Math.max(...a.map(q => q[1]))], out = { errs, rest: low(fr(1)), sets: {} };
if (madeit) for (const ids of [['t_pick8'], ['a_flap1'], ['p_pack8'], ['n_lightpost'], ['w_forge', 't_maps', 'a_log']]) { const B0 = [bufs, tex, links]; bytes = 0; for (const i of ids) S.up[i] = 1; computeStats(); fr(.2); bufs0 = [bufs, tex, links]; B0.splice(0, 3, ...bufs0); for (const i of ids) madeit.list.push(UPGRADES.find(u => u.id === i)); fr(.3); const c = low(fr(1)); out.sets[ids.join('+')] = { cost: c, on: madeit.on, made: [bufs - B0[0], tex - B0[1], links - B0[2]], kbPerFrame: Math.round(bytes / 78 / 1024) }; fr(1.5); }
out.after = low(fr(1)); return out;
