// the card: right lines for the loaded save, gone and remembered after 20 s of play. Env picture name from the build.
run(.1); const o = { build: BUILD, last: S.news, want: News.lines(S), dirtyOnTitle: Save.dirty };
const read = () => [...document.querySelectorAll('#news div')].map(d => d.textContent);
o.card = read(); o.match = JSON.stringify(o.card) === JSON.stringify(o.want);
await new Promise(r => setTimeout(r, 1200)); // the loading screen fades for a second
const box = document.getElementById('title').getBoundingClientRect(); o.fits = box.top >= 0 && box.bottom <= innerHeight; o.top = Math.round(box.top);
const nm = 'news_' + BUILD + '_' + innerWidth + '_' + (S.playtime | 0); await shot(nm);
tap(0); run(10); o.after10 = S.news; run(12); o.after22 = S.news; o.linesAfter = News.lines(S);
await new Promise(r => setTimeout(r, 900)); o.hidden = getComputedStyle(document.getElementById('title')).opacity;
return o;
