# usage: python3 apply.py <game folder>   Row 117, every button in every moment. Small text edits, safe to run twice.
import sys
d=sys.argv[1].rstrip('/')+'/'
def ed(f,pairs):
    s=open(d+f).read(); o=s
    for a,b in pairs:
        if b in s: continue
        assert s.count(a)==1,(f,a[:60],s.count(a)); s=s.replace(a,b)
    if s!=o: open(d+f,'w').write(s)
    print(f,'patched' if s!=o else 'already in')
ed('main.js',[("  else if (state.panel) {\n","  else if (state.panel) { if (b[0]) state.aStart = true; /* the A that picks a line in a menu, or ends a scene, does not also make him jump when it closes: A counts again once it is let go */\n"),
 ("const paused = state.panel === 'pause' ||","const paused = state.panel === 'pause' || (state.panel === 'pack' && (!hero.grounded || !!state.frostMove || !!state.launch || !!state.rayRide || !!state.ride)) /* the pack opened in the air, on the ice or on Skye: the game waits, so looking in it never drops him */ ||")])
ed('griffin.js',[("flap = flap || b(7) || b(0); dive = dive || b(6); break;","flap = flap || b(7) || (b(0) && !state.aStart); dive = dive || b(6); break;")])
ed('qol.js',[("if (state.panel && UI.rows.length && ((l && !lt) || (r2 && !rt)))","if (state.panel && UI.rows.length && !$('panel').hidden && ((l && !lt) || (r2 && !rt)))"),
 ("const extra = state.pad ? ['B at the workbench opens the catalog', ","const sk = (S.griffin && S.griffin.name) || 'your griffin', gs = S.griffin && S.griffin.born ? S.griffin.stage | 0 : 0, extra = state.pad ? [...(ST.flaps ? ['RT with the wings out beats them'] : []), ...(gs > 2 ? [`D-pad left climbs on ${sk}, then RT beats the wings, LT dives, X gets down`] : gs > 1 ? [`D-pad left in a glide: ${sk} carries you a little higher`] : []), 'B at the workbench opens the catalog', ")])
ed('ui.js',[("if (i.up) { this.sel = (this.sel + n - 1) % n; sfx('ui'); } if (i.down) { this.sel = (this.sel + 1) % n; sfx('ui'); }","if (i.up && n) { this.sel = (this.sel + n - 1) % n; sfx('ui'); } if (i.down && n) { this.sel = (this.sel + 1) % n; sfx('ui'); }")])
