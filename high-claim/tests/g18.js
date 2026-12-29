// animation review: every stage in motion
const errs = [], log = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 300) + ':' + e.lineno)); tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; S.clock = .3; S.seen.letter = 1; if (state.panel) UI.close();
for (const u of UPGRADES) if (/^(a_glider1|a_glider2)$/.test(u.id)) S.up[u.id] = 1; computeStats();
S.griffin = { egg: 1, nest: 1, hatch: 900, gate: 2, born: 1, name: 'Skye', nameI: 4, coat: 0, mark: 0, scarf: 1, grow: 60, fedAt: 1e9, digAt: 1e9, giftAt: 1e9, catchAt: 1e9, told: {} };
const G = griffin, at = (x, z) => { hero.pos.set(x, groundAt(x, z, 30), z); hero.vel.set(0, 0, 0); hero.grounded = true; look.copy(hero.pos); G.senseCd = 999; };
const hide = () => { for (const id of ['guide', 'goal', 'toast', 'hud', 'prompt']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; } };
const view = async (n, d, h, yaw, onHero) => { const q = onHero ? hero.pos : G.rig.root.position, a = (onHero ? hero.yaw : G.rig.root.rotation.y) + yaw; camera.position.set(q.x + Math.sin(a) * d, q.y + h, q.z + Math.cos(a) * d); camera.lookAt(q.x, q.y + (onHero ? 1.3 : h * .45), q.z); camera.updateMatrixWorld(); hide(); renderFrame(); await shot(n); };
const stage = (st) => { Object.assign(S.griffin, [{ stage: 0, grow: 60 }, { stage: 1, grow: 150, grow2: 150, perch: 1 }, { stage: 2, grow2: 300, grow3: 250 }][st]); G.relook(); };
try {
const side = async (n, d, h) => { const q = G.rig.root.position, a = G.rig.root.rotation.y + 1.75; camera.position.set(q.x + Math.sin(a) * d, q.y + h, q.z + Math.cos(a) * d); camera.lookAt(q.x - Math.sin(G.rig.root.rotation.y) * d * .15, q.y + h * .3, q.z - Math.cos(G.rig.root.rotation.y) * d * .15); camera.updateMatrixWorld(); hide(); hero.root.visible = false; renderFrame(); await shot(n); hero.root.visible = true; };
for (const st of [0, 1, 2]) { stage(st); at(8, 0); G.pos.set(9, hero.pos.y, 1); G.mode = 'follow'; run(3); const d = [1.5, 2.3, 3.2][st], h = [.9, 1.2, 1.6][st];
  await side(`g18_${st}_idle`, d, h);
  state.camYaw = 1.2; pad.axes[1] = -.45; run(1.0); await side(`g18_${st}_walk`, d, h); run(.14); await side(`g18_${st}_walk2`, d, h);
  pad.axes[1] = -1; B(4, 1); run(.7); await side(`g18_${st}_run`, d * 1.2, h); run(.1); await side(`g18_${st}_run2`, d * 1.2, h); log.push(`stage ${st} at a run: mode ${G.mode} speed ${(G.speed || 0).toFixed(1)}`);
  pad.axes[1] = 0; B(4, 0); run(1.2); await side(`g18_${st}_after`, d, h); run(8); }
} catch (e) { log.push('STOPPED: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
pad.axes[1] = 0;
return { errs, log };
