# names the parts of the gate and the lens so feats.js can raise them. Safe to run twice.  usage: python3 apply_named.py <game folder>
import sys,os
R=[('game.js',"previewSrc.gate = pillars;","pillars.name = 'gate-pillars'; key.name = 'gate-ring'; previewSrc.gate = pillars;"),
('game.js',"previewSrc.lens = frame;","frame.name = 'lens-frame'; glass.name = 'lens-glass'; previewSrc.lens = frame;"),
('ruins-end.js',"    tick.push(() => { if (!S) return; const on = !!HI.ruin() && ST.gate >= 1; PARTS","    vis.forEach((m, i) => { m.name = 'gate-' + PARTS[i].stat; });\n    tick.push(() => { if (!S) return; const on = !!HI.ruin() && ST.gate >= 1; PARTS")]
for f,a,b in R:
    p=os.path.join(sys.argv[1],f); s=open(p).read()
    if b in s: print(f,'already in'); continue
    assert s.count(a)==1,(f,s.count(a)); open(p,'w').write(s.replace(a,b)); print(f,'ok')
