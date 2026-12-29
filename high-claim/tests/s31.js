tap(0); run(.5); tap(0); run(2.5); const o = {}; S.coin = 100; S.pack = { stone: 2 }; UI.open('trade'); run(.3); await shot('trade');
const rows = [...document.querySelectorAll('.row')].map(r => r.textContent.trim().slice(0, 40)); o.rows = rows;
// move selection to "Buy 5 stone" and press A
const idx = rows.findIndex(r => r.startsWith('Buy 5 stone')); for (let i = 0; i < idx; i++) { tap(13); run(.15); } tap(0); run(.3); o.after = [S.coin, S.stock.stone, S.pack.stone]; return o;
