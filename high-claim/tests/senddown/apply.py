# usage: python3 apply.py <game folder>   Row 124, less sent to the graphics chip every frame. Text edits, looks unchanged, safe to run twice.
import sys
d=sys.argv[1].rstrip('/')+'/'
def ed(f,pairs):
    s=open(d+f).read(); o=s
    for a,b in pairs:
        if b in s: continue
        assert s.count(a)==1,(f,a[:70],s.count(a)); s=s.replace(a,b)
    if s!=o: open(d+f,'w').write(s)
    print(f,'patched' if s!=o else 'already in')
ed('feats.js',[
 ("step(dt) { let any = false; for (let i = 0; i < N; i++) { const a = P[i]; if (a.life <= 0) continue; any = true;",
  "step(dt) { let any = false, lo = -1, hi = -1, top = 0; const IM = m.instanceMatrix, part = () => { if (lo >= 0) IM.addUpdateRange(lo * 16, (hi - lo + 1) * 16); }; /* only the pieces that moved are sent, not the whole pool */ for (let i = 0; i < N; i++) { const a = P[i]; if (a.life <= 0) continue; any = true; if (lo < 0 || i - hi > 24) { part(); lo = i; } hi = i; top = i + 1;"),
 ("m.setMatrixAt(i, dummy.matrix); } if (any || m.userData.was) m.instanceMatrix.needsUpdate = true; m.userData.was = any; } };",
  "m.setMatrixAt(i, dummy.matrix); } part(); if (any) IM.needsUpdate = true; m.count = top; } };"),
 ("if (col) m.setColorAt(next, col); m.instanceColor.needsUpdate = true;","if (col) { m.setColorAt(next, col); m.instanceColor.addUpdateRange(next * 3, 3); m.instanceColor.needsUpdate = true; }"),
])
ed('roads.js',[("streaks.count = n; streaks.instanceMatrix.needsUpdate = true;","if (n || streaks.count) { streaks.instanceMatrix.addUpdateRange(0, n * 16); if (n) streaks.instanceMatrix.needsUpdate = true; } streaks.count = n;")])
ed('snowlife.js',[
 ("trailTex.needsUpdate = true; let trodden = 0, thaw = 0;",
  "trailTex.needsUpdate = true; let trodden = 0, thaw = 0, whole = true; trailTex.onUpdate = () => { whole = false; }; /* a step sends the few cells it touched; the slow healing sends the whole map */ if (typeof canvas !== 'undefined') canvas.addEventListener('webglcontextrestored', () => { whole = true; trailTex.clearUpdateRanges(); });"),
 ("if (v > trail[o]) trail[o] = v; } trodden = LIFE + 20; trailTex.needsUpdate = true; }",
  "if (v > trail[o]) trail[o] = v; } if (!whole) for (let j = -n; j <= n; j++) { const row = ((cz + j) & (TN - 1)) * TN, a = (cx - n) & (TN - 1), w = 2 * n + 1, f = Math.min(w, TN - a); trailTex.addUpdateRange((row + a) * 4, f * 4); if (f < w) trailTex.addUpdateRange(row * 4, (w - f) * 4); } trodden = LIFE + 20; trailTex.needsUpdate = true; }"),
 ("if (trail[i]) trail[i]--; trailTex.needsUpdate = true; };","if (trail[i]) trail[i]--; whole = true; trailTex.clearUpdateRanges(); trailTex.needsUpdate = true; };"),
])
ed('steam.js',[("if (n) { aP.needsUpdate = aL.needsUpdate = true; } });","if (n) { for (const a of [aP, aL]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); } aP.needsUpdate = aL.needsUpdate = true; } });")])
