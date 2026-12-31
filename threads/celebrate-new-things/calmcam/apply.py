# calmcam (row 142): python3 -I apply.py <game folder>   exact text, all or nothing, safe to run twice
import sys,os
d=sys.argv[1]; F={}
def r(f,a,b):
    p=os.path.join(d,f); s=F.get(f) or open(p).read()
    if b in s: F[f]=s; return
    assert s.count(a)==1,(f,s.count(a),a[:60]); F[f]=s.replace(a,b)
r('main.js',"let camD = 6.2;\n","""let camD = 6.2; const CC = window.HELD && HELD.calmcam ? { v: 0, lift: 0, dv: 0, k: 0, zip: false, p: V3(), a: V3(), at: V3() } : null; /* a calm camera: it gathers speed before it moves in or out, and slides up a bank instead of hopping. CC.v: how fast it moves in or out, CC.lift: how far the ground holds it up, CC.dv: the dive as the camera follows it */
""")
r('main.js',"  ok = Math.max(ok, 1.6); camD = lerp(","  ok = Math.max(ok, 1.6); if (CC) { const w = Math.max(-26, (ok - camD) * (ok < camD ? 14 : 3)), a = (w * CC.v < 0 ? 700 : ok < camD ? 210 : 60) * dt; CC.v = Math.abs(w) < Math.abs(CC.v) && w * CC.v >= 0 ? w : CC.v + clamp(w - CC.v, -a, a); camD += CC.v * dt; if (camD < 1.6) { camD = 1.6; CC.v = 0; } return camD; } camD = lerp(")
r('main.js',"if (want.y < g + 1.05) { const lift","if (CC) { const need = Math.max(0, g + 1.05 - want.y); CC.lift = Math.max(lerp(CC.lift, need, 1 - Math.exp(-(need > CC.lift ? 9 : 6) * dt)), need - .6, 0); if (CC.lift > 0 && need <= 0 && CC.lift < .002) CC.lift = 0; want.y += CC.lift; aim.y += CC.lift; } else if (want.y < g + 1.05) { const lift")
r('main.js',"state.camPitch + (hero.dive || 0) * .5)","state.camPitch + (CC ? CC.dv : hero.dive || 0) * .5)")
r('main.js',"function moveCamera(dt, t) {\n","function moveCamera(dt, t) {\n  if (CC) { CC.dv = Math.max(hero.dive || 0, lerp(CC.dv, hero.dive || 0, 1 - Math.exp(-14 * dt))); if (CC.dv < .002 && !hero.dive) CC.dv = 0; if (CC.zip && !state.zip && look.distanceTo(hero.pos) < 9) look.copy(hero.pos); } // into a dive the view goes as it always did; out of it, it starts softly\n")
r('main.js',"{ const dv = hero.dive || 0; if (dv > 0) { const fx","{ const dv = CC ? CC.dv : hero.dive || 0; if (dv > 0) { const fx")
r('main.js',"""  } else { camera.position.copy(want); camera.lookAt(aim); }\n}""","""  } else { if (CC) { if (CC.zip && !state.zip && camera.position.distanceTo(want) < 7) { CC.p.subVectors(camera.position, want); CC.a.subVectors(CC.at, aim); CC.k = 1; } CC.zip = !!state.zip; if (CC.k > 0) { const o = smooth(0, 1, CC.k); want.addScaledVector(CC.p, o); aim.addScaledVector(CC.a, o); CC.k = Math.max(0, CC.k - dt / .5); } CC.at.copy(aim); } /* off a line: he stands on the ground at once, the picture follows him down */ camera.position.copy(want); camera.lookAt(aim); }\n}""")
if os.path.exists(os.path.join(d,'lineride.js')): r('lineride.js',"{ const b = ru - R.dir * 6 / R.len; if (R.t > 0 && b > 0 && b < 1) {","{ const calm = window.HELD && HELD.calmcam, b0 = ru - R.dir * 6 / R.len, b = calm ? clamp(b0, .0001, .9999) : b0; if (R.t > 0 && (calm ? Math.abs(ru - b) * R.len > 1.5 : b > 0 && b < 1)) { /* calm: from the first meters on, or the view ticks when he is 6 m out */")
if os.path.exists(os.path.join(d,'overbank.js')) and 'glide back down' not in open(os.path.join(d,'overbank.js')).read(): # build 123's own overbank.js already eases out, it is left alone
  if 1: # (row 113) it let go in one frame when he opened his wings, stepped on a line or opened a menu: up to 5 m
    r('overbank.js',"if (!active() || camPit() < -.12) { o.up = o.v = o.to = 0; return; }","if (state.panel && o.up > 0) { camera.position.y += o.up; aim.y = lerp(aim.y, look.y + 1.35, Math.min(1, o.up / .8)); camera.lookAt(aim); return; } /* a menu: the picture stays as it was */ if (!active() || camPit() < -.12) { if (state.blend < 1 || !(o.up > .01)) { o.up = o.v = o.to = 0; return; } o.to = 0; o.hold = 0; o.v = lerp(o.v, -3.4 * o.up, 1 - Math.exp(-9 * dt)); o.up = Math.max(0, o.up + o.v * dt); camera.position.y += o.up; aim.y = lerp(aim.y, look.y + 1.35, Math.min(1, o.up / .8)); camera.lookAt(aim); return; } /* it lets go gently */")
if os.path.exists(os.path.join(d,'wallcam.js')): # (row 107) the same: it let go in one frame, up to 24 degrees
    r('wallcam.js',"try { step(dt); } catch","try { if (!state.panel) step(dt); /* a menu: the picture stays as it was */ } catch")
    r('wallcam.js',"if (!o.op && !o.oy || !active()) { if (!active()) { o.op *= .8; o.oy *= .8; o.v = o.vs = 0; } return mc(dt, t); }","if (!o.op && !o.oy || !o.on || state.blend < 1) { if (state.blend < 1) o.op = o.oy = o.v = o.vs = 0; return mc(dt, t); } /* wings, a line, a ride: step() eases it out */")
    r('wallcam.js',"k = up ? 6.5 : o.off > 0 ? 6 : 2;","off = !active(), k = up ? 6.5 : off ? 5 : o.off > 0 ? 6 : 2;")
    r('wallcam.js',"up ? 1.5 : o.off > 0 ? 1.6 : .45);","up ? 1.5 : off ? 1.1 : o.off > 0 ? 1.6 : .45);")
    r('wallcam.js',"ty ? 5 : 2, ty ? 1.3 : .5);","ty || off ? 5 : 2, ty || off ? 1.3 : .5);")
p=os.path.join(d,'index.html'); s=open(p).read()
if 'calmcam' not in s: assert s.count('Object.assign({ ')==1; F['index.html']=s.replace('Object.assign({ ','Object.assign({ calmcam: 1, ')
for f,s in F.items(): open(os.path.join(d,f),'w').write(s)
print('calmcam applied')
