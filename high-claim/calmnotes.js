 









window.calmnotes = (() => {
  if (!(window.HELD && window.HELD.calmnotes && window.HELD.calmmsg)) return null;
  const QUIET = 10000, AGAIN = 900, GAP = 180, WAIT = 25000, HUNGER = 600, KEY = 'highclaim.calmnotes';
   
  const ROWS = [
    { kind: 'danger', re: /^You fell|^The cold got into you|^The safety line snaps|^Sinking air\.|^The cloud is holding you up/ },
    { kind: 'danger', brief: 1, re: /^You are getting cold|^You have drifted out of the stream|air is pouring downward here|has no wind left|the last of his wind|is tiring\. Look|is spent\. He can|cannot hold you both up/ },
    { kind: 'remind', key: m => 'ore:' + m[1] + (m[2] ? ':' + m[2] : ''), ore: 1, goal: 1, re: /^You are (?:short of|low on) (.+?): (?:(.+?) still needs )?/ },  
    { kind: 'remind', key: m => 'ore:' + m[1], ore: 1, re: / has his eye on (.+?): you are short of it/ },
    { kind: 'remind', key: () => 'hungry', re: / is hungry\. Press / },
    { kind: 'remind', key: m => 'hard:' + m[1], prompt: /needs the/, re: /^(.+) is too hard for your / },
    { kind: 'act', event: 1, re: /^Pack is full/ },
    { kind: 'act', re: /^(?:Made|Blueprint bought): |^Your pack is full|^\d+ pieces? unloaded|^Unloaded \d|^You got your dropped ore|^Picked up |^Loaded \d|^Wings out|^An updraft\.|^Thrown!|^Up comes |^A drift crate|^You fished up|^It got away|^The parcel held|^The chest holds|^A captain's chest|^Another scrap of map|^Cairn raised|^Paid \d|^Clean sweep|^All \d+ rings|^Another clean run|^Star iron and|^The island (?:answers|rings)|^Shatter note|comes down hard|^The line pulls free/ },
  ];
   
  const OVER = [
    [/^Made: (.+?)\. /, m => t => t.startsWith(`Everything for ${m[1]} is poured`) || t.startsWith(`Smelting for ${m[1]}: `)],
    [/^Everything for (.+) is poured/, m => t => t.startsWith(`Smelting for ${m[1]}: `)],
    [/^You got your dropped ore back/, () => t => /^The straps held/.test(t)],  
    [/^The star is down/, () => t => t.startsWith('A falling star!')], [/^Star iron and/, () => t => /^The star is down|^A falling star!/.test(t)],
    [/^(?:Loaded \d|The barge casts off)/, () => t => /^You call the barge|^The barge is here/.test(t)],  
    [/^The barge is (?:here|home)/, () => t => /^You call the barge|^The barge (?:is on its way|turns for|casts off)/.test(t)],
  ];
  const now = () => performance.now(), drops = [], drop = (text, why) => { drops.push([Math.round(S ? S.playtime : 0), why, text]); if (drops.length > 200) drops.shift(); };
  const row = text => { for (const r of ROWS) { const m = r.re.exec(text); if (m) return { r, kind: r.kind, brief: !!r.brief, event: !!r.event || r.kind === 'danger', key: r.key ? r.key(m) : '', name: m[1] || '' }; } return { r: null, kind: 'news', brief: false, event: false, key: '', name: '' }; };

   
  let mem = null; const told = () => { if (!mem || mem.save !== S.created) { try { mem = JSON.parse(localStorage.getItem(KEY)); } catch (e) { mem = null; } if (!mem || mem.save !== S.created || !mem.at) mem = { save: S.created, at: {} }; } for (const k in mem.at) if (mem.at[k] > S.playtime + 1) delete mem.at[k]; return mem.at; };

   
  let who = null, visit = 0, at = '', poll = 0, playing = false, from = -1e9, packTold = -1e9; const saidOn = {};
  const isle = () => { const p = hero.pos; for (const id in ISLES) { const i = ISLES[id]; if (Math.abs(p.x - i.x) > i.R * 1.3 || Math.abs(p.z - i.z) > i.R * 1.3) continue; const h = i.at(p.x, p.z); if (h > -1000 && Math.abs(h - p.y) < .9) return id; } return ''; };
  tick.push((t, dt) => { if (!S || !state.play) { playing = false; return; } if (who !== S) { who = S; mem = null; for (const k in saidOn) delete saidOn[k]; }
    if (!playing) { playing = true; from = now(); } if (packTold > -1e8 && packRoom() > 0) packTold = -1e9;
    if ((poll -= dt) > 0) return; poll = .5; if (!hero.grounded) return; const id = isle(); if (id && id !== at) { at = id; visit++; if (owed.has(id)) { const n = owed.get(id); owed.delete(id); toast(n, 6500); } } });
   
  const owed = new Map(), placeOf = text => { for (const L of [typeof L6 !== 'undefined' && L6.NAMES, typeof SH !== 'undefined' && SH.NAMES]) for (const k in L || {}) if (L[k] === text) return k; return ''; }, left = id => !!at && at !== id && isle() !== id;

  const shownText = id => { const e = document.getElementById(id); return e && !e.hidden && e.getClientRects().length ? e.textContent.toLowerCase() : ''; };
  return { ROWS, HUNGER, WAIT, drops, drop, row, get visit() { return visit; }, placeOf, left, owe(id, text) { owed.set(id, text); },
    RANK: { danger: 0, act: 1, news: 2, remind: 3 },
     
    quiet: () => !(typeof state !== 'undefined' && state.play) || !playing || now() - from < QUIET,
     
    hold(n) { const l = told(), a = l[n.key]; if (a != null && n.r.goal && n.key !== 'ore:' + n.name) return 'said for this goal'; if (a != null && S.playtime - a < AGAIN || n.r.ore && Object.keys(l).some(k => k.startsWith('ore:' + n.name + ':') && S.playtime - l[k] < AGAIN)) return 'said within 15 min'; if (saidOn[n.key] === visit) return 'said on this visit';
      if (n.r.ore && (S.playtime > 3600 || Object.keys(l).some(k => k.startsWith('ore:'))) && shownText('goal').includes(n.name.toLowerCase())) return 'the goal line says it';  
      if (n.r.ore && Object.keys(l).some(k => k.startsWith('ore:') && S.playtime - l[k] < GAP)) return 'another ore was named just now';  
      if (n.r.prompt && n.r.prompt.test(shownText('prompt')) && document.getElementById('prompt').classList.contains('on')) return 'the prompt says it'; return ''; },
    said(keys) { const l = told(); for (const k of keys) { l[k] = Math.floor(S.playtime); saidOn[k] = visit; } try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { } },
     
    packFull() { if (S.playtime - packTold < 300 && S.playtime >= packTold) return false; packTold = S.playtime; return true; },
    outdates(text) { for (const [re, f] of OVER) { const m = re.exec(text); if (m) return f(m); } return null; },
     
    fade(e) { clearTimeout(e.fadeT); e.fadeT = setTimeout(() => { if (!e.classList.contains('on')) e.innerHTML = ''; }, 900); } };
})();
