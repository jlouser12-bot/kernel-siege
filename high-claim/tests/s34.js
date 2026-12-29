tap(0); run(.5); tap(0); run(3.5); await shot('hud'); return [...document.querySelectorAll('#goal img')].map(i => (i.src || '').length);
