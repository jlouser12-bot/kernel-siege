// the rules, on made-up saves, plus a check of the list itself (run at every release)
const bad = [], ok = (n, c) => { if (!c) bad.push(n); }, s = (o) => ({ playtime: 999, ...o }), v = (b, play, t) => ({ b, play, t0: t, t1: t + 1 });
const N = b => News.NEWS.find(n => n[0] === b)[1];
ok('new game', !News.lines({ playtime: 0, runlog: [v(80, 99, 1)] }, 83).length);
ok('nothing known', !News.lines(s({}), 83).length); ok('same build', !News.lines(s({ news: 82 }), 82).length); ok('rolled back', !News.lines(s({ news: 83 }), 82).length);
ok('one', JSON.stringify(News.lines(s({ news: 82 }), 83)) === JSON.stringify([N(83)]));
ok('future hidden', JSON.stringify(News.lines(s({ news: 81 }), 82)) === JSON.stringify([N(82)]));
ok('three, big kept', JSON.stringify(News.lines(s({ news: 77 }), 83)) === JSON.stringify([N(83), N(82), N(81)]));
ok('title-only visits do not count', News.lastPlayed(s({ runlog: [v(80, 300, 1), v(81, 0, 2), v(82, 4, 3)] })) === 80);
ok('saved mark wins', News.lastPlayed(s({ news: 82, runlog: [v(80, 300, 1)] })) === 82);
const keep = S; S = { ...keep, news: undefined, playtime: 0 }; run(.05); ok('swap to new: no card', !document.getElementById('news')); S = { ...keep, news: 79 }; run(.05); ok('swap to old: card', document.querySelectorAll('#news').length === 1); S = keep;
ok('this build has a row', News.NEWS.some(n => n[0] === BUILD)); ok('newest first, no repeats', News.NEWS.every((n, i, a) => !i || n[0] < a[i - 1][0])); for (const n of News.NEWS) ok('too long: ' + n[0], n[1].length <= 90);
return bad.length ? { FAILED: bad } : 'n2 all good';
