// Input, movement, camera and the frame loop.
const onXbox = /xbox/i.test(navigator.userAgent) || (() => { try { return localStorage.getItem('highclaim.xbox') === '1'; } catch (e) { return false; } })(); // Edge on the console does not say Xbox in its name, so the graphics chip's name is remembered from the first visit (set below)
setTimeout(() => { try { const gl = renderer.getContext(), dbg = gl.getExtension('WEBGL_debug_renderer_info'), n = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : ''; if (/SraKmd|arden|scarlett|xbox/i.test(n)) localStorage.setItem('highclaim.xbox', '1'); } catch (e) {} }, 4000);
try { history.replaceState({ s: 0 }, ''); history.pushState({ s: 1 }, ''); addEventListener('popstate', () => { if (state.play) history.pushState({ s: 1 }, ''); }); } catch { } // B is also Back in the console browser
/* in a dive the camera rides a little higher, so he sees his own back and swept wings and the ground he is diving at, not the soles of his boots */
const camPit = () => Math.min(1.3, state.camPitch + (hero.dive || 0) * .5);
const state = { play: false, look: 3, from: 3, mix: 1, auto: true, stats: false, camYaw: 0, camPitch: .2, dist: 6.2, blend: 0, fade: 1, t: 0, pad: null, idle: 0, panel: null, zip: null, falling: false };
const keys = new Set(), touch = { mx: 0, my: 0, lx: 0, ly: 0, jump: false, mine: false };

/* time of day: the clock in game.js picks the two looks and the blend between them */
const L3 = (a, b, k, out) => out.set(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));
function applyLook() {
  const a = LOOKS[state.from], b = LOOKS[state.look], k = smooth(0, 1, state.mix), u = (n, un) => L3(a[n], b[n], k, U[un].value);
  u('sun', 'uSunCol'); u('top', 'uTop'); u('mid', 'uMid'); u('hor', 'uHor'); u('glow', 'uGlow'); u('cloudLit', 'uCloudLit'); u('cloudDark', 'uCloudDark'); u('amb', 'uAmb');
  U.uNight.value = lerp(a.night, b.night, k); P.uExp.value = lerp(a.exp, b.exp, k);
  const el = lerp(a.el, b.el, k) * Math.PI / 180, az = lerp(a.az, b.az, k) * Math.PI / 180; U.uSun.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  L3(a.ground, b.ground, k, sv); hemi.groundColor.setRGB(sv.x, sv.y, sv.z); hemi.color.setRGB(...U.uAmb.value.toArray()); hemi.intensity = 1.95; sunLight.color.setRGB(...U.uSunCol.value.toArray()); sunLight.intensity = 1.5;
}
// Crash guard: consoles have tight graphics memory. We start gently there, remember the highest picture level that
// has run safely on this device, and step down by itself if the 3D view is ever lost or a start-up does not survive.
const AUTO_MAX = onXbox ? 4 : -1; // consoles may step themselves up as far as 'Rich clouds'; the levels above use features that lost the 3D view on an Xbox
const GFX_KEY = 'highclaim.gfx5';
const gfx = (() => { let g = null; try { g = JSON.parse(localStorage.getItem(GFX_KEY)); } catch { } g = g && typeof g.cap === 'number' ? g : { cap: lean ? 0 : onXbox ? 2 : 6, scale: 1 }; if (g.booting) { g.no = [...new Set([...(g.no || []), g.cap])]; if (g.cap > 0) g.cap--; else g.scale = Math.max(.55, (g.scale || 1) * .8); g.lowered = true; g.just = true; } else if (!g.v59) { g.no = (g.no || []).filter(l => l > 2); if ((g.scale || 1) < 1 && g.cap === 0) g.scale = 1; } g.v59 = 1; g.booting = true; return g; })(); /* levels 1 and 2 only draw larger, so one bad start long ago no longer locks them out for good */
const saveGfx = () => { try { const { just, ...g } = gfx; localStorage.setItem(GFX_KEY, JSON.stringify(g)); } catch { } };
saveGfx(); setTimeout(() => { gfx.booting = false; saveGfx(); }, 12000);
function applyQuality() { let q = S.settings.quality; fps.reset(); if (q > gfx.cap && (gfx.just || (gfx.lowered && q > 2))) q = S.settings.quality = -1; if (q < 0) { state.auto = true; setLevel(gfx.cap, gfx.scale || 1); } else { state.auto = false; setLevel(q, 1); } }
function toggleStats() { state.stats = !state.stats; $('stats').hidden = !state.stats; }

function start() {
  if (state.play) return; state.play = true; document.body.classList.add('play'); state.camYaw = hero.yaw + Math.PI;
  if (!S.seen.letter) UI.open('letter');
  setTimeout(() => toast(`${Save.status()} · Picture: ${LEVELS[level].name}`, 5000), 1500);
}

/* ---------- keyboard, mouse, touch ---------- */
const menuKey = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Enter: 'a', Space: 'a', KeyF: 'x', KeyX: 'x', Escape: 'b', Backspace: 'b', KeyQ: 'lb', KeyR: 'rb', Tab: 'b' };
addEventListener('keydown', e => {
  if (e.keyCode >= 195 && e.keyCode <= 218) { sfx('wake'); if (e.keyCode === 195 && !state.play) start(); return; } // controller buttons arriving as keys: the gamepad code handles them, and the browser keeps its own shortcuts (such as holding Menu)
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
  sfx('wake'); if (e.repeat && !state.panel) return;
  if (!state.play) { if (e.code === 'Space' || e.code === 'Enter') start(); return; }
  if (state.panel) { const m = menuKey[e.code]; if (m) UI.input({ [m]: 1 }); return; }
  keys.add(e.code);
  if (e.code === 'KeyF') useStation(); else if (e.code === 'KeyQ') blast(); else if (e.code === 'KeyG') skiff.call(); else if (e.code === 'Tab' || e.code === 'KeyI') UI.open('pack'); else if (e.code === 'KeyC') UI.open('catalog'); else if (e.code === 'Escape') UI.open('pause');
});
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
const ptr = new Map(); addEventListener('contextmenu', e => e.preventDefault());
addEventListener('pointerdown', e => {
  sfx('wake'); if (e.target.closest('button')) return; if (!state.play) { start(); return; } if (state.panel) return;
  ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, left: e.pointerType === 'touch' && e.clientX < innerWidth * .45 });
});
addEventListener('pointermove', e => { const p = ptr.get(e.pointerId); if (!p) return; if (p.left) { touch.mx = clamp((e.clientX - p.sx) / 55, -1, 1); touch.my = clamp((e.clientY - p.sy) / 55, -1, 1); } else { touch.lx += e.clientX - p.x; touch.ly += e.clientY - p.y; } p.x = e.clientX; p.y = e.clientY; });
const ptrUp = e => { const p = ptr.get(e.pointerId); if (p?.left) touch.mx = touch.my = 0; ptr.delete(e.pointerId); }; addEventListener('pointerup', ptrUp); addEventListener('pointercancel', ptrUp);
addEventListener('wheel', e => { if (!state.panel) state.dist = clamp(state.dist + e.deltaY * .006, 3, 14); }, { passive: true });
const hold = (id, on, off) => { const b = $(id); b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); sfx('wake'); on(); }; if (off) b.onpointerup = b.onpointercancel = b.onpointerleave = off; };
hold('bJump', () => touch.jump = true, () => touch.jump = false); hold('bMine', () => touch.mine = true, () => touch.mine = false);
hold('bUse', () => state.panel ? UI.input({ b: 1 }) : useStation()); hold('bMenu', () => state.panel ? UI.close() : UI.open('pause')); hold('bPack', () => state.panel ? UI.close() : UI.open('pack'));
function useStation() { if (state.panel || state.zip || !state.play) return; if (state.skiff) return skiff.leave(); if (launchers.aim) return launchers.send(); if (typeof yard !== 'undefined' && yard.lay) return yard.pick(); const s = nearestStation(); if (s) s.use(); }

/* ---------- controller ---------- */
let prev = [], runToggle = false, navT = 0, navDir = ''; const camV = { x: 0, y: 0 };
const dz = v => { const a = Math.abs(v); return a < .16 ? 0 : Math.sign(v) * Math.pow((a - .16) / .84, 1.5); };
const padSafe = typeof PadSafe !== 'undefined' ? PadSafe : null;
function readPad(dt) {
  let g = null; try { for (const p of navigator.getGamepads()) if (p?.connected && p.buttons.length >= 10 && (!g || p.mapping === 'standard')) { g = p; if (p.mapping === 'standard') break; } } catch { }
  if (!g && padSafe) { const o = padSafe.lost(dt); if (o) return o; } /* padsafe.js: a short gap changes nothing, a long one opens the pause menu */
  if (!g) { if (state.pad) { state.pad = null; document.body.classList.remove('pad'); UI.bump(); } return null; }
  if (!state.pad) { document.body.classList.add('pad'); UI.bump(); } state.pad = g.id;
  const b = g.buttons.map(x => x.pressed || x.value > .5), hit = i => b[i] && !prev[i]; if (padSafe) { padSafe.frozen(g); if (padSafe.back()) prev = b; }
  const o = { x: dz(g.axes[0] || 0), y: dz(g.axes[1] || 0), lx: dz(g.axes[2] || 0), ly: dz(g.axes[3] || 0), jump: b[0], mine: b[7], run: b[4] || b[6], dive: b[6], lb: b[4] };
  if (b.some((v, i) => v && !prev[i])) sfx('wake');
  if (padSafe && state.aStart && !state.panel && padSafe.wings()) state.aStart = false;
  if (state.aStart) { if (b[0]) o.jump = false; else state.aStart = false; } /* the press that starts the game does not also make him jump: A counts again once it is let go */
  if (!state.play) { if (hit(0)) { start(); state.aStart = typeof TitleView !== 'undefined' && !!TitleView; o.jump = false; prev = b; return o; } }
  else if (state.panel) { if (b[0]) state.aStart = true; /* the A that picks a line in a menu, or ends a scene, does not also make him jump when it closes: A counts again once it is let go */
    // stick or D-pad moves the selection, with a gentle repeat when held
    const ax = g.axes[0] || 0, ay = g.axes[1] || 0, dir = b[12] || ay < -.6 ? 'up' : b[13] || ay > .6 ? 'down' : b[14] || ax < -.6 ? 'left' : b[15] || ax > .6 ? 'right' : '';
    const i = { a: hit(0), b: hit(1) || hit(11) || (hit(3) && state.panel === 'pack'), x: hit(2), lb: hit(4), rb: hit(5) };
    if (dir !== navDir) { navDir = dir; navT = .38; if (dir) i[dir] = 1; } else if (dir && (navT -= dt) <= 0) { navT = .13; i[dir] = 1; }
    if (Object.values(i).some(Boolean)) UI.input(i);
    o.x = o.y = o.lx = o.ly = 0; o.jump = o.mine = false;
  } else {
    if (hit(2)) useStation(); if (hit(5) && !state.ride) blast(); if (hit(15)) skiff.call(); if (hit(3)) UI.open('pack'); if (hit(11)) UI.open('pause'); if (hit(10)) runToggle = !runToggle; // Menu and View are left alone: Edge on Xbox uses them to switch controls and full screen
    if (hit(12)) state.dist = clamp(state.dist - 1.6, 3, 14); if (hit(13)) state.dist = clamp(state.dist + 1.6, 3, 14);
    if (hit(1) && nearestStation()?.id === 'bench') UI.open('catalog');
  }
  if (Math.hypot(o.x, o.y) < .3) runToggle = false; o.run = o.run || runToggle; prev = b; if (padSafe) padSafe.keep(o); return o;
}

/* ---------- movement ---------- */
let jumpBuf = 0, coyote = 0, jumpHeld = false, airJumps = 0, liftLeft = 0, glideS = 0, wasGliding = false, glideTop = 0, wasStoop = false, diveY = 0, diveT = 0, pullUp = 0, landRun = 0, airGlide = 0; const safe = V3(5, 3, 18);
const flareOn = typeof flare !== 'undefined' && !!flare;
function step(dt, pad, mining) {
  const free = state.play && !state.panel && !state.falling;
  let mx = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) + touch.mx + (pad?.x || 0), mz = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) + touch.my + (pad?.y || 0);
  const held = free && (keys.has('Space') || touch.jump || !!pad?.jump), run = keys.has('ShiftLeft') || keys.has('ShiftRight') || pad?.run || Math.hypot(touch.mx, touch.my) > 1.1;
  if (!free || (typeof campKeep !== 'undefined' && campKeep && campKeep.hold(mx, mz, dt))) mx = mz = 0; const m = Math.hypot(mx, mz); if (m > 1) { mx /= m; mz /= m; } state.idle = m > .05 ? 0 : state.idle + dt;
  // camera: free orbit like Astroneer. The stick eases in and out, and the camera never turns on its own.
  const sens = S.settings.sens, k2 = 1 - Math.exp(-16 * dt), fp = free || state.zip;
  camV.x += ((fp ? pad?.lx || 0 : 0) * 2.5 * sens - camV.x) * k2; camV.y += ((fp ? pad?.ly || 0 : 0) * 1.55 * sens * (S.settings.invertY ? -1 : 1) - camV.y) * k2;
  state.camYaw -= camV.x * dt + (fp ? touch.lx * .0042 * sens : 0); state.camPitch = clamp(state.camPitch + camV.y * dt + (fp ? touch.ly * .0034 * sens * (S.settings.invertY ? -1 : 1) : 0), -1.05, 1.3); touch.lx = touch.ly = 0;
  const v = hero.vel, p = hero.pos;
  if (state.zip) { // riding the cable
    const z = state.zip, zc = z.c || zip, len = zc.A.distanceTo(zc.B); z.t += z.dir * dt * Math.max(15, len / 6) / len * (typeof Journey !== 'undefined' && Journey ? Journey.pace(z, zc, len, dt, mz) : 1); if (ST.trolley && frostRoad.zip(z, zc, len, dt, held)) return; const done = z.t <= 0 || z.t >= 1; z.t = clamp(z.t); zipPoint(z.t, p, zc); p.y -= 2.25;
    hero.yaw = Math.atan2((zc.B.x - zc.A.x) * z.dir, (zc.B.z - zc.A.z) * z.dir); v.set(Math.sin(hero.yaw) * 9, 0, Math.cos(hero.yaw) * 9); hero.grounded = false; hero.glide = 0;
    if (done) { const e = z.dir > 0 ? zc.B : zc.A; const sd = typeof Journey !== 'undefined' && Journey ? Journey.step(e) : 1.2; p.set(e.x + Math.sin(hero.yaw) * sd, 0, e.z + Math.cos(hero.yaw) * sd); p.y = groundAt(p.x, p.z, e.y + 1); v.set(0, 0, 0); hero.grounded = true; state.zip = null; safe.copy(p); lastCamp = p.clone(); if (z.dir > 0) S.stats.spire = 1; }
    return;
  }
  if (state.rayRide) return roadN.ride(dt); if (state.launch) return launchers.fly(dt, held); if (state.frostMove) return frostRoad.move(dt, held, mx, mz); /* climbing ice or sliding a chute (frost.js) */ if (state.grapple && grapple.fly(dt, held, mx, mz)) return; /* on the grapple line (grapple.js) */ /* thrown by a bounce drum (launch.js) */
  const cy = Math.cos(state.camYaw), sy = Math.sin(state.camYaw), wantDive = free && (pad?.dive || keys.has('KeyE')); let wx = mx * cy + mz * sy, wz = -mx * sy + mz * cy;
  if (state.skiff) { // sailing the skiff: no falling, A rises, LB sinks
    const k = 1 - Math.exp(-(m > .05 ? 2.2 : 3.6) * dt), up = (held ? 1 : 0) - (free && run ? 1 : 0); const sk = ST.skiff >= 3 ? 2 : ST.skiff >= 2 ? 1.5 : 1; v.x += (wx * 17 * sk - v.x) * k; v.z += (wz * 17 * sk - v.z) * k; v.y += (up * (sk > 1 ? 13 : 7) - v.y) * (1 - Math.exp(-3 * dt));
    if (m > .05) { let d = Math.atan2(v.x, v.z) - hero.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); const tr = d * (1 - Math.exp(-4 * dt)); hero.yaw += tr; hero.lean = lerp(hero.lean, clamp(-tr / Math.max(dt, .001) * .06, -.4, .4), .1); } else hero.lean *= .92;
    p.x += v.x * dt; p.z += v.z * dt; p.y = clamp(p.y + v.y * dt, -8, 340); const g = groundAt(p.x, p.z, p.y + 1.5); if (g > -1000 && p.y < g + .6) { p.y = g + .6; v.y = Math.max(v.y, 0); }
    for (const c of colliders) { const dx = p.x - c.x, dzz = p.z - c.z, r = c.r + .7, d = Math.hypot(dx, dzz); if (d < r && p.y < c.y1 + .3 && p.y > c.y0 - 1) { const f = r / Math.max(d, .001); p.x = c.x + dx * f; p.z = c.z + dzz * f; } }
    hero.grounded = false; hero.glide = 0; hero.wantGlide = false; return;
  }
  // GLIDING. Handles as it always did: steer with the stick, let go and you slow and hang in place. On top of that, holding the
  // trigger tucks the wings and stoops like a falcon, and the speed from a stoop carries on into a longer, flatter glide afterwards.
  const gliding = hero.glide > .5, eg = 1 - Math.exp(-6 * dt), stoop = gliding && !!wantDive;
  if (stoop && !wasStoop) { diveY = p.y; diveT = 0; } if (stoop) diveT += dt; if (!stoop && wasStoop && gliding) pullUp = diveT > .45 ? clamp((diveY - p.y) * .25, 0, 6) : 0; wasStoop = stoop; if (!gliding) pullUp = 0; /* leaving a dive wins back a quarter of the height it cost, 6 m at most: always a net loss, so it cannot be chained into flight */
  /* the dive goes where he looks while LT is held: level camera is a long shallow dive, looking down steepens it to nearly straight down. Same overall speed either way. */
  const dA = clamp(.52 + (state.camPitch - .2) * 1.15, .16, 1.36), dR = clamp(diveT / (2.6 - dA * .8), 0, 1), dK = .28 + .72 * dR * dR * (3 - 2 * dR), dH = Math.cos(dA) / .868, dV = Math.sin(dA) / .497; /* dK: a dive starts gently and builds to full speed over about two seconds, sooner when it is steep */
  hero.dive += ((stoop ? 1 : 0) - hero.dive) * eg; hero.flare += ((gliding && !stoop && glideS > ST.glideSpeed * 1.15 ? 1 : 0) - hero.flare) * eg;
  if (gliding) { if (!wasGliding) glideS = ST.glideSpeed; const tS = ST.glideSpeed * (stoop ? 1 + (2.1 * dH - 1) * (dH < .48 ? 1 : dK) : 1); glideS += (tS - glideS) * (1 - Math.exp(-(tS > glideS ? 1.25 : stoop ? 2 : .3) * dt)); } wasGliding = gliding;
  const FL = flareOn ? flare.step(dt, m, wx, wz, v, gliding, stoop || pullUp > 0 || (hero.vent || 0) > .2 || (typeof flaps !== 'undefined' && flaps.rising()) || (typeof roadN !== 'undefined' && !!roadN.lane(p))) : null; /* flare.js (HELD.flare): the stick pulled back low over ground */ if (FL) { wx = FL.x; wz = FL.z; glideS = Math.min(glideS, Math.max(ST.glideSpeed, glideS - 14 * dt)); }
  const gh = gliding ? p.y - groundAt(p.x, p.z, p.y + .5) : 99; hero.landing = lerp(hero.landing || 0, gliding && !stoop && (FL || gh < 3.4) && v.y < 0 ? 1 : 0, 1 - Math.exp(-7 * dt)); hero.pulling = lerp(hero.pulling || 0, pullUp > 0 ? 1 : 0, 1 - Math.exp(-8 * dt));
  if (!hero.grounded) airGlide = hero.glide; else if (airGlide > .4) { const hs = Math.hypot(v.x, v.z); airGlide = 0; if (hs > 7) { landRun = clamp(hs / 40, .2, .45); const c = Math.min(1, 11 / hs); v.x *= c; v.z *= c; } } else airGlide = 0; landRun = Math.max(0, landRun - dt); if (m > .3 && wx * v.x + wz * v.z < 0) landRun = 0;
  { const el = document.getElementById('ballo'), nb = typeof feats !== 'undefined' ? feats.balloons || 0 : 0, tx = nb ? `🎈 ${nb} balloon${nb > 1 ? 's' : ''} in tow: ${nb * 6}% slower. Unload to go faster.` : ''; if (el && el.textContent !== tx) { el.textContent = tx; el.hidden = !tx; } }
  const drag = typeof feats !== 'undefined' ? 1 - .06 * (feats.balloons || 0) : 1; /* each float-line balloon in tow costs 6% of his pace, on foot and in the air (Josh: carrying them is allowed, but he should want to unload) */
  const sp = (FL ? FL.v : gliding ? glideS * (1 - .3 * hero.landing) : (run ? 8 : 5) * ST.speed) * (mining ? .12 : 1) * drag * (flareOn ? flare.settle(dt, m, hero.grounded) : 1), acc = FL ? FL.k : hero.grounded ? (landRun > 0 ? 4.5 : 12) : gliding ? 2.2 : 4.5, k = 1 - Math.exp(-acc * dt);
  if (stoop && m < .05) { wx = Math.sin(hero.yaw); wz = Math.cos(hero.yaw); } // a stoop keeps going the way you face
  v.x += (wx * sp - v.x) * k; v.z += (wz * sp - v.z) * k;
  if ((m > .05 || (gliding && Math.hypot(v.x, v.z) > 1.2)) && !mining) { const want = FL ? FL.h : Math.atan2(v.x, v.z); let d = want - hero.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); const tr = d * (1 - Math.exp(-11 * dt)); hero.yaw += tr; if (gliding) glideS = Math.max(Math.min(glideS, ST.glideSpeed * .88), glideS - Math.abs(tr) * 1.4); hero.lean = gliding ? lerp(hero.lean, clamp(-tr / Math.max(dt, .001) * .12, -.3, .3), 1 - Math.exp(-5 * dt)) : lerp(hero.lean, clamp(-tr / Math.max(dt, .001) * .045, -.35, .35), .15); } else hero.lean *= .9;
  const jh = held && !jumpHeld; jumpHeld = held; jumpBuf = jh ? .13 : jumpBuf - dt; coyote = hero.grounded ? .11 : coyote - dt;
  if (hero.grounded) { airJumps = Math.min(ST.airJumps, 1); /* one jump in the air at most; boots beyond the first make that jump stronger */ liftLeft = 1 + (ST.glideLift || 1); }
  if (jumpBuf > 0 && coyote > 0) { v.y = 9.2 * Math.sqrt(ST.jump); hero.grounded = false; jumpBuf = coyote = 0; hero.squashV = 4.2; }
  else if (jh && !hero.grounded) { if (airJumps > 0) { airJumps--; v.y = 8.6 * (1 + .06 * Math.max(0, ST.airJumps - 1)); hero.squashV = 3.4; hero.wantGlide = false; sfx('pick', .6); } else if (ST.glide) hero.wantGlide = true; }
  if (!held || hero.grounded) hero.wantGlide = false;
  const vent = hero.wantGlide && ST.glide ? vents.find(vn => (!vn.gate || vn.gate()) && p.y > vn.y0 - 3 && p.y < vn.y1 && Math.hypot(p.x - vn.x, p.z - vn.z) < vn.r) : null;
  hero.vent = lerp(hero.vent || 0, vent ? 1 : 0, 1 - Math.exp(-4 * dt)); const gl = hero.wantGlide && (v.y < 3 || vent || pullUp > 0 || (typeof flaps !== 'undefined' && flaps.rising())); hero.glide = lerp(hero.glide, gl ? 1 : 0, 1 - Math.exp(-dt * 9)); v.y -= (v.y > 0 && held ? 19 : 27) * dt; const lane = !vent && !hero.grounded && typeof roadN !== 'undefined' && roadN.lane(p); if (lane) { v.y -= 24 * dt; liftLeft = 0; pullUp = 0; const dr = Math.exp(-1.5 * dt); v.x *= dr; v.z *= dr; glideS = Math.min(glideS, ST.glideSpeed * .5); } /* sinking air on the north road: wings do not hold, jumps are pushed down */
  if (typeof flaps !== 'undefined') flaps.step(dt, pad, gl, stoop, vent, lane, free); /* wingbeats on RT with the wings out, and the fire wings' launch (flaps.js, HELD.flaps) */
  if (gl) { const over = Math.max(0, glideS - ST.glideSpeed), vyT = lane ? -Math.max(13, ST.glideSink * 10) : stoop ? -Math.min(31, (ST.glideSink + 17) * dV) * dK : -Math.max(FL ? FL.sink : 0, ST.glideSink * Math.max(.55, 1 - over / ST.glideSpeed)); // spare speed flattens the glide; it never climbs
    if (v.y <= vyT + .05) { v.y += 27 * dt; v.y += (vyT - v.y) * (1 - Math.exp(-(stoop ? 3.4 : 7) * dt)); } // a short moment while the wings catch the air
    if (!S.seen.wings && hero.glide > .9) { S.seen.wings = 1; Save.dirty = true; toast(state.pad ? 'Wings out. Steer with the stick, let go to hang in place. Hold LT to tuck in and dive; the speed carries you further afterwards.' : 'Wings out. Steer as before, let go to hang in place. Hold E to tuck in and dive; the speed carries you further afterwards.', 9000); } if (pullUp > 0 && !stoop && !vent) { if (v.y > vyT + .05) v.y += 27 * dt; v.y += (5.5 - v.y) * (1 - Math.exp(-4 * dt)); pullUp -= Math.max(v.y, 1.2) * dt; } if (vent) { v.y = lerp(v.y, clamp((vent.y1 + .8 - p.y) * 4, 3, 15), 1 - Math.exp(-4 * dt)); if (!vent.seen) { vent.seen = 1; toast('An updraft. Keep your wings open and it carries you up.', 5000); } } if (ST.glideLift && mz > .5 && liftLeft > 0 && !stoop && !vent && !(FL && FL.sink)) { liftLeft -= dt; v.y = Math.max(v.y, -.05); } // pulling back holds you level for a while; it does not climb
    if (vent) glideTop = Math.max(glideTop, p.y + v.y * dt + .5); else if (p.y >= glideTop && v.y > 0) { v.y = 0; pullUp = 0; } } else glideTop = p.y; // the hard rule: only an updraft ever carries a glide above the height it began at v.y = Math.max(v.y, -32);
  if (ST.climb && !hero.grounded && !gl && v.y < 2 && v.y > -22) { // climbing spikes: catch a ledge just above and ahead
    const wl = Math.hypot(wx, wz), now = performance.now() / 1000, fx = wl > .05 ? wx / wl : Math.sin(hero.yaw), fz = wl > .05 ? wz / wl : Math.cos(hero.yaw), g2 = groundAt(p.x + fx * .9, p.z + fz * .9, p.y + 2.5);
    if (g2 > p.y + .35 && g2 < p.y + 2.4) { v.y = 7.6; v.x = fx * 3; v.z = fz * 3; hero.squashV = 3; if (!state.climbed || now - state.climbed > .6) sfx('pick', .5); state.climbed = now; } }
  const ox = p.x, oz = p.z; p.x += v.x * dt; p.z += v.z * dt;
  for (const c of colliders) { const dx = p.x - c.x, dzz = p.z - c.z, r = c.r + .3, d = Math.hypot(dx, dzz); if (d < r && p.y < c.y1 && p.y > c.y0 - 1) { const f = r / Math.max(d, .001); p.x = c.x + dx * f; p.z = c.z + dzz * f; } }
  if (hero.grounded) { const g = groundAt(p.x, p.z, p.y + 1.2); const run2 = Math.hypot(p.x - ox, p.z - oz); if (g > p.y + .02 && (g - p.y) / Math.max(run2, .004) > 2.1) { p.x = ox; p.z = oz; v.x *= .5; v.z *= .5; } } else { const g = groundAt(p.x, p.z, p.y + 3); if (g > p.y + .55 && groundAt(ox, oz, p.y + 3) <= p.y + .55) { p.x = ox; p.z = oz; v.x = v.z = 0; } }
  if (!hero.grounded && !(state.climbed && performance.now() / 1000 - state.climbed < .5) && groundAt(p.x, p.z, p.y + .6) < -1e3) for (const i of islands) { const dx = p.x - i.x, dzz = p.z - i.z, r = Math.hypot(dx, dzz), o = i.R * 1.35; if (r > o || p.y > i.y + 1 || p.y < i.y - i.R * .9) continue; const lim = i.outline(Math.atan2(dzz, dx)) * (1.16 + .02 * (p.y - i.y) / i.R) + .5; if (r < lim) { const q = Math.min(lim - r, 9 * dt) / Math.max(r, .01); p.x += dx * q; p.z += dzz * q; } } // slide out from under an overhang
  p.y += v.y * dt; const g = groundAt(p.x, p.z, p.y + (hero.grounded ? .75 : Math.max(.6, .05 - v.y * dt))); /* all the way back to where he was a frame ago: falling fast he went through whole islands, fell past it */
  if (v.y <= 0 && (p.y <= g || hero.grounded && p.y - g < .45)) {
    if (!hero.grounded && v.y < -4) { hero.squashV = clamp(v.y * .33, -7, -1.5); sfx('drop', .7); } p.y = g; v.y = 0; hero.grounded = true;
    if (Math.hypot(v.x, v.z) > 1 && [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]].every(o => Math.abs(groundAt(p.x + o[0], p.z + o[1], p.y + 2) - p.y) < 1.6)) safe.copy(p);
  } else hero.grounded = false;
  // a fall: wake at the workshop; carried ore is left where you last stood
  if ((p.y < -30 || (p.y < safe.y - 55 && hero.glide < .5 && v.y < -25 && groundAt(p.x, p.z, p.y) < -1000)) && !state.falling) { if (!(window.roadS && roadS.reel())) { state.falling = true; state.lost = ST.keepOnFall ? 0 : dropBundle(safe); } }
  if (state.falling) { state.fade -= dt * 2.4; if (state.fade <= 0) { state.falling = false; state.fade = 0; const wk = typeof campKeep !== 'undefined' && campKeep ? campKeep.wake() : null; /* camp.js, HELD.campkeep */ p.copy(wk ? wk.p : lastCamp && Math.hypot(lastCamp.x - safe.x, lastCamp.z - safe.z) < (lastCamp.ring ? 110 : 45) ? lastCamp : HOME); p.y += .3; v.set(0, 0, 0); hero.glide = 0; hero.yaw = wk ? wk.yaw : 2.2; state.camYaw = hero.yaw + Math.PI; look.copy(p); toast(wk ? wk.text : state.lost ? 'You fell. Your carried ore is waiting where you last stood, under the tall light.' : 'You fell, and woke up back at the workshop.', 5000); UI.bump(); } }
  else state.fade = Math.min(1, state.fade + dt * 1.6);
}

/* ---------- camera ---------- */
const look = V3(5, 3, 18), want = V3(), aim = V3(), cA = V3(), sv2 = V3();
let camD = 6.2;
function clearDist(D, cp, dt) { // pull the camera in when a tree, wall or hill is in the way
  const dx = Math.sin(state.camYaw) * cp, dzz = Math.cos(state.camYaw) * cp, dy = Math.sin(camPit()); let ok = D;
  scan: for (let d = 1; d <= D; d += .35) { const x = look.x + dx * d, y = look.y + 1.55 + dy * d, z = look.z + dzz * d; for (const c of colliders) if (c.r > .9 && y > c.y0 && y < c.y1 && Math.hypot(x - c.x, z - c.z) < c.r + .3) { ok = d - .4; break scan; } for (const c of canopies) if (Math.hypot(x - c.x, y - c.y, z - c.z) < c.r && !(typeof SeeThru !== 'undefined' && SeeThru && SeeThru.leaf(c))) { ok = d - .4; break scan; } }
  ok = Math.max(ok, 1.6); camD = lerp(camD, ok, 1 - Math.exp(-(ok < camD ? 14 : 3) * dt)); return camD;
}
function moveCamera(dt, t) {
  const p = hero.pos; look.x = lerp(look.x, p.x, 1 - Math.exp(-14 * dt)); look.z = lerp(look.z, p.z, 1 - Math.exp(-14 * dt)); look.y = lerp(look.y, p.y + hero.glide * clamp(hero.vel.y * .13, -2.6, 1), 1 - Math.exp(-(hero.grounded ? 9 : 6 + Math.min(Math.abs(hero.vel.y), 22) * .5) * dt)); if (look.distanceTo(p) > 12) look.copy(p);
  const cp = Math.cos(camPit()), D = clearDist(state.dist * (1 + hero.glide * .35) * (1 + (hero.dive || 0) * .18) * (1 + (hero.soar || 0) * .45), cp, dt); /* hero.soar: the fire launch (flaps.js) pulls the camera back so the fire under him is in view */ want.set(look.x + Math.sin(state.camYaw) * cp * D, look.y + 1.55 + Math.sin(camPit()) * D, look.z + Math.cos(state.camYaw) * cp * D);
  const upK = hero.grounded ? clamp((-.12 - camPit()) / .2, 0, 1) : 0, vdx = look.x - want.x, vdy = look.y + 1.35 - want.y, vdz = look.z - want.z; if (upK > 0) { const pp = -.12, c2 = Math.cos(pp); want.set(look.x + Math.sin(state.camYaw) * c2 * D, look.y + 1.55 + Math.sin(pp) * D, look.z + Math.cos(state.camYaw) * c2 * D); } /* looking up from the ground: the camera stays behind him just above the grass and only the view tilts, so the ground never blocks it */
  aim.set(look.x, look.y + 1.35, look.z);
  { const bs = hero.bankShift || 0; if (bs) { const o = -bs * 1.15, rx = Math.cos(state.camYaw) * o, rz = -Math.sin(state.camYaw) * o, f = -Math.cos(hero.yaw - state.camYaw); want.x += rx * f; want.z += rz * f; aim.x += rx * f; aim.z += rz * f; } /* banking (hero.js, HELD.bank): the camera slides a little toward the inside of the turn, so he sits a little to the outside of the screen */ }
  { const dv = hero.dive || 0; if (dv > 0) { const fx = -Math.sin(state.camYaw), fz = -Math.cos(state.camYaw); aim.x += fx * 5 * dv; aim.z += fz * 5 * dv; aim.y -= 2.2 * dv; } /* diving: look past him to where he is heading, so the ground he dives at is in view (camera only; the dive is untouched) */ }
  if (typeof LineRide !== 'undefined' && LineRide) LineRide.cam(want, aim, look, dt); /* lineride.js, HELD.lineview: on a cable the camera stands beside the line, so the cable never covers him */
  const g = groundAt(want.x, want.z, look.y + 5); if (want.y < g + 1.05) { const lift = g + 1.05 - want.y; want.y += lift; aim.y += lift; } if (upK > 0) aim.set(want.x + vdx, want.y + vdy, want.z + vdz); /* the ground stops the camera, not the view: he keeps tilting up */
  if (typeof TitleView !== 'undefined' && TitleView && TitleView.cam(dt, t, want, aim)) return; /* the title: a view of him where he left off, and the swing in behind him (titleview.js, HELD.titleview) */
  state.blend = clamp(state.blend + (state.play ? dt / 2.2 : -dt / 2.2)); const k = smooth(0, 1, state.blend);
  if (k < 1) { // slow opening flight around the island
    const a = t * .05 + .62, r = 42 + Math.sin(t * .11) * 7; cA.set(Math.sin(a) * r + 2, 11 + Math.sin(t * .13 + 1) * 5.5, Math.cos(a) * r - 4); if (state.shot) cA.copy(state.shot.p); sv2.set(2, 2.2, -4); if (state.shot) sv2.copy(state.shot.a); camera.position.lerpVectors(cA, want, k); sv2.lerp(aim, k); camera.lookAt(sv2);
  } else { camera.position.copy(want); camera.lookAt(aim); }
}

/* ---------- frame rate watch: lowers the resolution if the console cannot hold a smooth rate ---------- */
const fps = { a: [], bad: 0, avg: 16.7, warm: 0, reset() { this.a.length = 0; this.bad = 0; this.warm = 0; }, push(ms) {
  this.warm += ms; if (this.warm < 1500 || ms > 400) return; this.a.push(ms); if (this.a.length < 60) return; const s = [...this.a].sort((x, y) => x - y); this.avg = this.a.reduce((x, y) => x + y) / 60; this.worst = s[57]; this.a.length = 0;
  $('stats').textContent = `${Math.round(1000 / this.avg)} fps · slowest ${Math.round(1000 / this.worst)} · ${LEVELS[level].name} ${canvas.width} × ${canvas.height} · ${(renderer.info.render.triangles / 1e6).toFixed(1)}M triangles · ${state.pad ? 'controller on' : 'no controller seen'}`;
  if (!state.auto) return;
  // On trial: a richer level the game stepped up to by itself. It stays only if the console holds about 30 frames a second or better.
  if (this.trial) { if (++this.trialT < 3) return; if (this.avg > 30.5) { const bad = level; gfx.no = [...new Set([...(gfx.no || []), bad])]; gfx.cap = bad - 1; gfx.booting = false; saveGfx(); setLevel(bad - 1, 1); this.trial = 0; this.good = 0; this.warm = 0; toast('The richer picture was too slow here, so the game went back.', 4000); } else if (this.trialT >= 12) { this.trial = 0; this.good = 0; gfx.booting = false; saveGfx(); toast(`Picture is now: ${LEVELS[level].name}`, 4000); } return; }
  if (this.stuck) return;
  // a smaller picture only helps when the picture size is what is slow: if the last step down did not speed things up, undo it and stop trying
  if (this.tried) { const t = this.tried; this.tried = null; if (this.avg > t.avg * .9) { this.stuck = true; setLevel(t.level, t.scale); this.warm = 0; return; } }
  this.bad = this.avg > 33 ? this.bad + 1 : 0; this.good = this.avg < 26 ? (this.good || 0) + 1 : 0;
  if (this.bad >= 3) { this.bad = 0; this.tried = { avg: this.avg, level, scale: resScale }; if (resScale > .8) setLevel(level, resScale * .85); else if (level > 0) { gfx.cap = level - 1; saveGfx(); setLevel(level - 1, 1); } else if (resScale > .55) setLevel(0, resScale * .85); else this.tried = null; this.warm = 0; }
  // stepping up: after half a minute of smooth play, try the next richer level once. A level that failed before is never tried again on this device.
  else if (this.good >= 30 && state.play && !state.panel && resScale >= 1 && level < AUTO_MAX && !(gfx.no || []).includes(level + 1)) { gfx.cap = level + 1; gfx.booting = true; saveGfx(); this.trial = level + 1; this.trialT = 0; this.warm = 0; toast('Trying a richer picture…', 3000); setLevel(level + 1, 1); } } };


let last = 0, frames = 0;
let menuF = 0;
function frame(now) { requestAnimationFrame(frame); if (state.freeze || state.gone) return; const ms = now - last; last = now; advance(clamp(ms / 1000, .001, .05)); /* while a menu is open the world behind it is paused and mostly covered, so it is redrawn only every fourth frame, and not at all for the first few frames while the browser lays the menu out: the picture has dropped half a second after a menu opened */ menuF = state.panel && state.panel !== 'still' && state.panel !== 'reward' && state.panel !== 'ending' ? menuF + 1 : 0; if (!menuF || (menuF > 8 && menuF % 4 === 0)) renderFrame(); fps.push(ms); if (++frames === 2) document.body.classList.add('ready'); }
function advance(dt) {
  state.t += dt; const t = state.t, pad = readPad(dt); U.uTime.value = t; P.uFade.value = state.fade;
  const paused = state.panel === 'pause' || (state.panel === 'pack' && (!hero.grounded || !!state.frostMove || !!state.launch || !!state.rayRide || !!state.ride)) /* the pack opened in the air, on the ice or on Skye: the game waits, so looking in it never drops him */ || ((state.panel === 'more' || state.panel === 'controls') && window.HELD && window.HELD.sofamenu) || state.panel === 'letter' || state.panel === 'cloud' || state.panel === 'whole' || state.panel === 'note' || state.panel === 'maren' || state.panel === 'summit';
  const wantMine = state.play && !state.panel && (pad?.mine || keys.has('KeyE') || touch.mine) && !(typeof flaps !== 'undefined' && flaps.hold()); /* with the wings out RT beats them (flaps.js), so the pick rests */
  const mining = paused ? false : updateGame(dt, wantMine && !state.ride);
  applyLook();
  for (const f of tick) f(t, dt);
  if (!paused) { let left = dt; if (dt > .025) { step(dt / 2, pad, mining); left = dt / 2; } step(left, pad, mining); }
  hero.animate(t, dt); U.uHero.value.copy(hero.pos); moveCamera(dt, t); trails.step(); UI.hud(); if (!state.play && !settled && Save.cloudState !== 'connecting') settle(t);
  const c = state.play || (typeof TitleView !== 'undefined' && TitleView && TitleView.here()) ? hero.pos : V3(3, 0, -4), s = 68 / sc.mapSize.x * 4; sunLight.target.position.set(Math.round(lerp(2, c.x, .75) / s) * s, Math.round(c.y / s) * s * .5, Math.round(lerp(-4, c.z, .75) / s) * s); sunLight.position.copy(sunLight.target.position).addScaledVector(U.uSun.value, 120);
}

/* Nothing pops in when he presses A: a good many pieces (belts, dials, the barge, outposts, posts and jars) take their place on the first
   frame of play. One pass on the title, a thousandth of a second long, lets them do it there. It waits until the account has answered, because
   where some of them stand is in the save. Nothing is written and nothing is said in that pass: a message waits for the first moment of play. */
let settled = false; const heldBack = []; let heldAt = 0;
{ const toast0 = toast; toast = function (...a) { if (settling) { heldBack.push(a); return; } return toast0.apply(this, a); }; const sfx0 = sfx; sfx = function (...a) { if (settling) return; return sfx0.apply(this, a); };
  tick.push(t => { if (heldBack.length && state.play && !state.panel && t > heldAt) { heldAt = t + 6; toast(...heldBack.shift()); } }); }
function settle(t) { settled = true; const dirty = Save.dirty, st = Save.tick; settling = 1; Save.tick = () => { }; /* twice: what one piece puts down, another makes room for */
  try { for (let i = 0; i < 2; i++) for (const f of [...tick]) try { f(t, .001); } catch (e) { console.warn('settle', e); } } finally { settling = 0; Save.tick = st; Save.dirty = dirty; } }

/* ---------- start ---------- */
if (onXbox) document.body.classList.add('xbox');
startGame(Save.loadLocal());
const titleText = () => { const n = Object.keys(S.up).length; $('titleSub').textContent = Save.fresh && !S.playtime ? 'Press A, Space or tap to begin' : `Welcome back. Your claim is saved: ${(window.BIG || String)(S.coin)} coin, ${n} upgrade${n === 1 ? '' : 's'}, ${Math.max(1, Math.round(S.playtime / 60))} min played. Press A, Space or tap to carry on`; };
titleText();
addEventListener('resize', () => setLevel(level)); applyQuality(); applyLook(); state.camYaw = 0;
Save.onCloudNewer = remote => { UI.remote = remote; if (Save.fresh || !state.play) { startGame(remote); Save.writeLocal(); Save.fresh = false; titleText(); } else UI.open('cloud'); };
Save.initCloud();
addEventListener('visibilitychange', () => { if (document.hidden && S) { Save.writeLocal(); Save.writeCloud(true); } });
addEventListener('pagehide', () => { if (S) Save.writeLocal(); });
/* A lost picture no longer restarts the game. The console usually hands the 3D picture back within a second or two, so the game
   waits for it and carries on where he stood. Only if it has not come back after six seconds does the page reload, as before. */
let lostTimer = 0;
canvas.addEventListener('webglcontextlost', e => {
  e.preventDefault(); if (S) Save.writeLocal(); state.gone = true;
  if (!(typeof QuickBack !== 'undefined' && QuickBack.covering())) $('fail').hidden = false; $('fail').textContent = 'The picture dropped for a moment. Bringing it back… Your progress is saved.';
  clearTimeout(lostTimer); const giveUp = () => {
    if (typeof QuickBack !== 'undefined' && QuickBack.holding()) { lostTimer = setTimeout(giveUp, 1000); return; } /* barred for a while: a restart would not help, so wait in place */
    gfx.no = [...new Set([...(gfx.no || []), level])]; if (level > 0) gfx.cap = level - 1; else gfx.scale = Math.max(.55, resScale * .8); gfx.booting = false; gfx.lowered = true; saveGfx();
    $('fail').textContent = 'The picture did not come back, so the game is restarting. Your progress is saved.'; setTimeout(() => location.reload(), 1200);
  }; lostTimer = setTimeout(giveUp, 6000);
});
canvas.addEventListener('webglcontextrestored', () => {
  clearTimeout(lostTimer); state.gone = false; $('fail').hidden = true; renderer.shadowMap.needsUpdate = true; fps.reset(); last = performance.now();
  try { RunLog.recovered(); } catch (e) { } if (!(typeof QuickBack !== 'undefined' && QuickBack.quiet())) toast('The picture dropped for a moment and is back.', 3500);
});
requestAnimationFrame(t => { last = t; frame(t); });
