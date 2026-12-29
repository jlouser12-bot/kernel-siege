tap(0); run(.3); tap(0); run(3); document.getElementById('title').style.display = 'none'; const errs = []; addEventListener('error', e => errs.push(String(e.message).slice(0, 200)));
S.playtime = 1800 * .8; run(2); renderFrame(); await shot('night1'); return { night: +U.uNight.value.toFixed(2), errs };
