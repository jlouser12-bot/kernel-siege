/* node words.js <build folder> [--dry]   Row 73. Rewrites words in the text the player reads, nowhere else. Run it LAST, after every piece is joined; safe to run again.
   It parses each .js, touches only string and template text that reads as a sentence or a name, and never comments, code, ids, css or shaders. Same words change in every file at once. */
const fs = require('fs'), path = require('path'), acorn = require(path.join(__dirname, 'acorn.js')), dir = process.argv[2], dry = process.argv.includes('--dry');
/* whole phrases: one name for one thing, plain words, no claim nobody has checked on the Xbox */
const PHRASE = [
  ['You fell. You came round ', 'You fell. You woke up '], ['You came round beside the brazier', 'You woke up beside the brazier'], ['Fall, and you come round nearby on that sky.', 'Fall, and you wake up nearby on that sky.'],
  ['Menus you can read from the sofa.', 'Menus you can read from the couch.'], ['The game opens in half the time.', 'The game opens sooner.'],
  ['$N has a roost now, with a beam to land on.', '$N has a nest fit for a grown griffin now, with a beam to land on.'],
  ['First hub isle', 'Landfall'], ['Second hub isle', 'Crossways'], ['The second hub isle.', 'Crossways.'], ['the second hub isle of the Shoals', 'Crossways in the Shoals'], ['the first hub isle of the Shoals', 'Landfall in the Shoals'],
  ['A rain butt', 'A rain barrel'], ['There is a rain butt', 'There is a rain barrel'], ['A butt of rainwater', 'A barrel of rainwater'],
];
/* American spelling: he is American, and half of tonight's lines already were */
const WORD = { colour: 'color', colours: 'colors', coloured: 'colored', grey: 'gray', practising: 'practicing', mould: 'mold', moulted: 'molted', harbour: 'harbor', travelling: 'traveling', metre: 'meter', metres: 'meters', favourite: 'favorite', centre: 'center', apologise: 'apologize', kerb: 'curb', jeweller: 'jeweler', burnt: 'burned', spilt: 'spilled' };
const RX = new RegExp('\\b(' + Object.keys(WORD).join('|') + ')\\b', 'gi'), cap = (a, b) => a[0] === a[0].toUpperCase() ? b[0].toUpperCase() + b.slice(1) : b;
const reads = s => { const t = s.replace(/<[^>]*>/g, ' ').trim(); return /[A-Za-z]{2,}/.test(t) && !/[{};]|=>|rgba|\bpx\b|\bvec\d|uniform |gl_/.test(t) && (/[A-Za-z',.]+ [A-Za-z'"]+/.test(t) || /^[A-Z][a-z]+$/.test(t)); };
let n = 0;
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js') && f !== 'three.js')) {
  const p = path.join(dir, f), src = fs.readFileSync(p, 'utf8'), ed = []; let ast; try { ast = acorn.parse(src, { ecmaVersion: 2023, allowReturnOutsideFunction: true }); } catch (e) { console.log('SKIPPED ' + f + ': ' + e.message); continue; }
  const piece = (a, b, whole) => { const raw = src.slice(a, b); if (!reads(whole)) return; let s = raw; for (const [x, y] of PHRASE) s = s.split(x).join(y); s = s.split(/(<[^>]*>)/).map((q, i) => i % 2 ? q : q.replace(RX, m => cap(m, WORD[m.toLowerCase()]))).join(''); if (s !== raw) ed.push([a, b, s, raw]); };
  (function w(o) { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(w); if (o.type === 'Literal' && typeof o.value === 'string') piece(o.start + 1, o.end - 1, o.value); else if (o.type === 'TemplateLiteral') { const all = o.quasis.map(q => q.value.cooked).join('X'); for (const q of o.quasis) piece(q.start, q.end, all); } for (const k in o) w(o[k]); })(ast);
  if (!ed.length) continue; ed.sort((a, b) => b[0] - a[0]); let out = src; for (const [a, b, s] of ed) out = out.slice(0, a) + s + out.slice(b); acorn.parse(out, { ecmaVersion: 2023, allowReturnOutsideFunction: true }); n += ed.length;
  for (const [, , s, r] of ed.reverse()) { let i = 0; while (s[i] === r[i]) i++; console.log(f + ': …' + r.slice(Math.max(0, i - 24), i + 34).replace(/\s+/g, ' ') + '…  >  …' + s.slice(Math.max(0, i - 24), i + 34).replace(/\s+/g, ' ') + '…'); } if (!dry) fs.writeFileSync(p, out); }
console.log(n + (dry ? ' places would change' : ' places changed'));
