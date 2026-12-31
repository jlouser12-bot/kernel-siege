// news.js: the "new since you last played" card on the title screen.
//
// AT EVERY RELEASE add one row at the top of NEWS: [build, 'one plain line'] and nothing else.
//   - The player reads these. One short sentence, no jargon, at most 90 characters.
//   - No spoilers: say that there is something new and where to look, never what a surprise does or holds.
//   - Nothing he would notice (fixes only)? Use an empty line, [84, '']: the build is skipped.
//   - The third value, 0 to 9, is how pleased he would be to hear it. The card shows the three heaviest, heaviest first, however old they are.
//     9 to 7: a big new thing to build or a change he asked for. 6 to 4: a clear change. 3 to 1: tidying. Left out: 0.
//   - A big thing that grew over several builds gets one line, on the build that finished it (the observatory on 87, flying and Skye on 86).
// Rows above the running build are ignored, so a line may be written before its build goes out.
//
// The build he last PLAYED (20 seconds or more) is S.news in the save, so the card stays through reloads and updates that arrive
// while he is away, and goes once he has played. A save from before this file has no S.news; then the visit records
// that crash.js keeps (S.runlog and the browser's own copy) say which build it was.
// That answer is put in S.news at once, because crash.js replaces S.runlog with this browser's own copy after a few seconds. It is
// not marked for saving here: a fresh save time on the title screen could make an older copy on this device beat the account's.
// The card is drawn once, with no movement: the console is most likely to drop the 3D picture just after a load.
const News = (() => {
  const NEWS = [
    [121, 'Skye packs his own food. The game pauses if your controller falls asleep', 8],
    [120, 'Every cable post shows where its line goes. Home lights up lamp by lamp at dusk', 8],
    [119, 'Bounce drums throw with more spring. The view no longer goes into walls or trees', 7],
    [118, 'Nights are easier on the eyes, and trees open up when they hide your ice.', 9],
    [117, 'Skye flies along with you. The merchant ship comes for what you sell. New sounds', 9],
    [116, 'The game opens faster. The smelter pours. A louder thunder charge', 9],
    [115, 'Skye grows faster. A new view on this screen. Hot springs no longer hide you', 9],
    [114, 'Small clouds to fly between. Menus you can read from the sofa. Skye has moved house', 9],
    [113, 'A new map page. Picks remade, missing workbench pictures back, better cable rides', 9],
    [112, 'Crystals have new shapes and split when struck. Trees no longer hide you from view', 8],
    [111, 'Fall, and you come round nearby on that sky. A tall lantern marks the ore you dropped', 6],
    [110, 'A surprise waits on the frost crown. And what you make now gets a proud moment', 8],
    [109, 'Something has surfaced in the cloud sea, east of home. Look for the new signboard', 9],
    [108, 'If the picture drops, it comes back faster and you keep your place', 6],
    [107, 'Skye grows up faster now. Watch for it, and look at his nest for what comes next', 9],
    [106, 'You and Skye have a new look, and so do the skies above the storm', 8],
    [105, 'New in the Air tab: wingbeats. And Skye has found the fireflies after dark', 8],
    [104, 'Steadier frames at home: shadows now take far fewer drawing steps', 4],
    [103, ''],
    [102, ''],
    [101, ''],
    [100, ''],
    [99, 'Messages now come one at a time at the right edge, joined where they say the same thing', 5],
    [98, ''],
    [97, 'Rocks break apart their own way, a dig patch on the storm belt, a calmer At base box', 9],
    [96, 'More glacier ice along the Lightway', 3],
    [95, ''],
    [94, 'The Sorter keeps the stone your next upgrades need, instead of selling it.', 2],
    [93, ''],
    [92, 'You may notice something in the sky now and then.', 4],
    [91, ''],
    [90, 'The Suggested line now says what the way up still needs, and where to find it.', 3],
    [89, 'Home looks better: paving round the machines, worn paths, and lanterns for the night.', 4],
    [88, 'Small upgrades from the frost crown on are joined into fewer, bigger ones.', 3],
    [87, 'An observatory to save up for, under Great works. Something else waits after it.', 8],
    [86, 'You lean into turns when gliding, and Skye is practising for your first ride.', 7],
    [85, 'New for your yard: pot furnaces and belts that bend. Further out: drills of your own.', 9],
    [84, 'The pause menu now tells you what the way up is waiting for, and the sounds are clearer.', 2],
    [83, 'New sound and music (volume is in the pause menu). Workbench pictures come in more gently.', 6],
    [82, 'Belts and bar racks for your yard, and a light far off to the south-east.', 5],
    [81, 'Two new things to build: a map case, and wind hoops to fly through.'],
    [80, 'Three new things to build, for clear nights, your gems and your flights.'],
    [79, 'Short of materials away from home? Press X and the barge brings them.'],
    [78, 'Your pack opens on a Place and use page, and the wind looks softer.'],
  ];
  const MOST = 3, PLAYED = 20, B = window.BUILD || 0;
  /* the build this save was last played on, or 0 when nothing says */
  const lastPlayed = s => {
    if (s.news) return s.news;
    const log = typeof RunLog === 'undefined' ? null : RunLog, now = log ? log.cur.t0 : Infinity;
    const all = [...(Array.isArray(s.runlog) ? s.runlog : []), ...(log ? log.list : [])].filter(e => e && e.play >= PLAYED && e.t0 < now);
    return all.reduce((a, e) => e.t1 > a.t1 ? e : a, { t1: 0, b: 0 }).b;
  };
  const lines = (s, build = B) => {
    if (!s || !(s.playtime > 60)) return []; /* a new game has no "last time" */
    const from = lastPlayed(s); if (!from) return [];
    return NEWS.filter(n => n[0] > from && n[0] <= build && n[1]).sort((a, b) => (b[2] || 0) - (a[2] || 0) || b[0] - a[0]).slice(0, MOST).map(n => n[1]);
  };
  const css = document.createElement('style'); css.textContent = `
#news { margin-top: 1em; padding: .7em 1.1em .8em; width: fit-content; max-width: 100%; background: #2a1f3dcc; border-radius: 1em; border-left: .28em solid #ffcf7a }
#news b { display: block; color: #ffcf7a; font-size: 1.05em; margin-bottom: .2em }
#news div { position: relative; padding-left: 1.35em; margin-top: .3em; font-weight: 500; line-height: 1.35 }
#news div::before { content: ''; position: absolute; left: .15em; top: .42em; width: .5em; height: .5em; background: #ffcf7a; transform: rotate(45deg); border-radius: .08em }`;
  document.head.appendChild(css);
  const draw = () => {
    document.getElementById('news')?.remove(); const l = lines(S), sub = document.getElementById('titleSub'); if (!l.length || !sub) return;
    const box = document.createElement('div'); box.id = 'news'; const h = document.createElement('b'); h.textContent = 'New since you last played'; box.append(h);
    for (const t of l) { const d = document.createElement('div'); d.textContent = t; box.append(d); }
    sub.after(box); /* right under the welcome line, so crash.js's restart line follows it whenever that arrives */
  };
  let shown = null, played = 0;
  tick.push((t, dt) => { try {
    if (!S) return;
    if (!state.play) { if (shown !== S) { shown = S; if (!S.news) { const b = lastPlayed(S); if (b) S.news = b; } draw(); } return; } /* drawn again when the account save replaces this device's copy */
    if (S.news !== B && B && (played += dt) >= PLAYED) { S.news = B; Save.dirty = true; }
  } catch { } });
  return { NEWS, lastPlayed, lines };
})();
