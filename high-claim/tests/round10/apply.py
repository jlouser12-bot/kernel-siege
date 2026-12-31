import re,sys
R=sys.argv[1]+'/'
def sub(f,pairs):
    s=open(R+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:80]); s=s.replace(a,b)
    open(R+f,'w').write(s)
sub('three.js',[('let L=n;function he(b,N)','let L=n;this.adoptContext=(c,g)=>{e=c;L=g;this.domElement=c};function he(b,N)')])
# ---- page boxes: only touch what changed
sub('ui.js',[
 ("${gfx.lowered ? ' (lowered after the picture was too heavy)' : ''}<br>`","${gfx.lowered ? ' (lowered after the picture was too heavy)' : ''}${typeof RunLog !== 'undefined' && RunLog.cur.lost ? ` · picture drops this visit: ${RunLog.cur.lost}` : ''}<br>`"),
 ("const UI = {\n", """/* QUIET BOXES (HELD.quietui). The page's boxes used to be thrown away and built again whenever any number in them changed: about once a second
   on foot and five times a second with the smelter open, each time with every little picture in them new to the browser, which then painted and
   sent all of it to the graphics chip again. morph() makes the box say the same thing while touching only what is different. */
const QUIET = !!(window.HELD && window.HELD.quietui);
const morph = (() => {
  const tpl = document.createElement('template'), same = (a, b) => a.nodeType === b.nodeType && a.nodeName === b.nodeName && (a.nodeName !== 'IMG' || (a.dataset.pv === b.dataset.pv && a.dataset.lock === b.dataset.lock));
  const sync = (a, b) => { let x = a.firstChild, y = b.firstChild;
    while (y) { const yn = y.nextSibling;
      if (!x) a.appendChild(document.importNode(y, true));
      else if (!same(x, y)) { const n = document.importNode(y, true); a.replaceChild(n, x); x = n.nextSibling; }
      else { if (x.nodeType === 1) { for (const at of [...x.attributes]) if (!y.hasAttribute(at.name) && !(at.name === 'src' && x.nodeName === 'IMG')) x.removeAttribute(at.name); for (const at of y.attributes) if (x.getAttribute(at.name) !== at.value) x.setAttribute(at.name, at.value); sync(x, y); } else if (x.nodeValue !== y.nodeValue) x.nodeValue = y.nodeValue; x = x.nextSibling; }
      y = yn; }
    while (x) { const n = x.nextSibling; x.remove(); x = n; } };
  return (el, html) => { if (!QUIET) { el.innerHTML = html; return; } tpl.innerHTML = html; sync(el, tpl.content); tpl.innerHTML = ''; };
})();
/* give the little pictures their image, but never the same one twice: setting it again makes the browser load it again */
const setPic = (im, s) => { if (!s) im.remove(); else if (!QUIET || im.pvs !== s) { im.src = s; im.pvs = s; } };

const UI = {
"""),
 ("if (html !== this.last) { el.innerHTML = html; this.last = html; el.querySelectorAll('img.pv, img.mi').forEach(im => { const s = Preview.get(im.dataset.pv, !!im.dataset.lock); if (s) im.src = s; else im.remove(); });",
  "if (html !== this.last) { if (jumped && QUIET) el.textContent = ''; morph(el, html); this.last = html; el.querySelectorAll('img.pv, img.mi').forEach(im => setPic(im, Preview.get(im.dataset.pv, !!im.dataset.lock)));"),
 ("""    $('pack').innerHTML = `<div class="hh">Pack""", """    const put = (id, html) => { const e = $(id); if (QUIET && e.quiet === html) return; e.quiet = html; morph(e, html); e.querySelectorAll('img.mi').forEach(im => setPic(im, Preview.get(im.dataset.pv))); };
    put('pack', `<div class="hh">Pack"""),
 ("""(pc ? `<div class="hg">${ord(S.pack)}</div>` : '');\n""", """(pc ? `<div class="hg">${ord(S.pack)}</div>` : ''));\n"""),
 ("""$('base').innerHTML = `<div class="hh">At base</div><div class="hg">${base}</div>`;\n    document.querySelectorAll('#pack img.mi, #base img.mi').forEach(im => { const s = Preview.get(im.dataset.pv); if (s) im.src = s; else im.remove(); });""",
  """if (!(QUIET && UI.calmBase)) put('base', `<div class="hh">At base</div><div class="hg">${base}</div>`); /* the calm box in qol.js fills it instead */"""),
 ("$('prompt').innerHTML = prompt; $('prompt')", "if (!QUIET || this.promptWas !== prompt) { this.promptWas = prompt; $('prompt').innerHTML = prompt; } $('prompt')"),
 ("$('goal').innerHTML = goal ?", "put('goal', goal ?"),
 (""" <em>ready at the workbench</em>'}` : ''; $('goal').querySelectorAll('img.mi').forEach(im => { const s = Preview.get(im.dataset.pv); if (s) im.src = s; else im.remove(); });""", """ <em>ready at the workbench</em>'}` : '');"""),
])
sub('qol.js',[
 ("pics = e => e.querySelectorAll('img.mi').forEach(im => { const s = Preview.get(im.dataset.pv); if (s) im.src = s; else im.remove(); });","pics = e => e.querySelectorAll('img.mi').forEach(im => setPic(im, Preview.get(im.dataset.pv)));"),
 ("const e = $('goal'), g = last; if (!g || !g.say) return;","const e = $('goal'), g = last; if (!g || !g.say) { if (goalBox && e.firstChild === goalBox) { e.quiet = null; UI.bump(); goalBox = null; } return; }"),
 ("goalText = t; goalBox = document.createElement('div'); goalBox.innerHTML = t; pics(goalBox); e.replaceChildren(goalBox);","goalText = t; if (!QUIET || !goalBox || e.firstChild !== goalBox) { goalBox = document.createElement('div'); goalBox.innerHTML = t; pics(goalBox); e.replaceChildren(goalBox); } else { morph(goalBox, t); pics(goalBox); }"),
 ("calmText = t; calmBox = document.createElement('div'); calmBox.innerHTML = t; pics(calmBox); e.replaceChildren(calmBox); };","calmText = t; if (!QUIET || !calmBox || e.firstChild !== calmBox) { calmBox = document.createElement('div'); calmBox.innerHTML = t; pics(calmBox); e.replaceChildren(calmBox); } else { morph(calmBox, t); pics(calmBox); } };\n  if (CALM) UI.calmBase = true;"),
])
sub('previews.js',[("{ if (url) im.src = url; else im.remove(); }","setPic(im, url);")])
# ---- main: no full-screen message for a drop that is back at once
sub('main.js',[
 ("  $('fail').hidden = false; $('fail').textContent = 'The picture dropped for a moment. Bringing it back… Your progress is saved.';","  if (!(typeof QuickBack !== 'undefined' && QuickBack.covering())) $('fail').hidden = false; $('fail').textContent = 'The picture dropped for a moment. Bringing it back… Your progress is saved.';"),
 ("clearTimeout(lostTimer); lostTimer = setTimeout(() => {\n","clearTimeout(lostTimer); const giveUp = () => {\n    if (typeof QuickBack !== 'undefined' && QuickBack.holding()) { lostTimer = setTimeout(giveUp, 1000); return; } /* barred for a while: a restart would not help, so wait in place */\n"),
 ("setTimeout(() => location.reload(), 1200);\n  }, 6000);","setTimeout(() => location.reload(), 1200);\n  }; lostTimer = setTimeout(giveUp, 6000);"),
 ("toast('The picture dropped for a moment and is back.', 3500);","if (!(typeof QuickBack !== 'undefined' && QuickBack.quiet())) toast('The picture dropped for a moment and is back.', 3500);"),
])
s=open(R+'index.html').read()
s=re.sub(r'(window\.HELD = Object\.assign\(\{ )',r'\1quietui: 1, quickback: 1, ',s,count=1)
v=re.search(r'main\.js\?v=(\d+)',s).group(1)
s=s.replace('<script src="main.js?v=%s"></script>'%v,'<script src="quickback.js?v=%s"></script><script src="main.js?v=%s"></script>'%(v,v)); open(R+'index.html','w').write(s)
