 
 
 
 
 
 
 
const SAVE_VERSION = 1;
const SAVE_KEY = 'highclaim.save', BACKUP_KEY = 'highclaim.backup';

function newSave() {
  return {
    v: SAVE_VERSION, id: Math.random().toString(36).slice(2, 10), created: Date.now(), savedAt: 0, playtime: 0,
    coin: 0, pack: {}, stock: {}, up: {}, slots: 1, equip: [], nodes: {}, nodePos: {}, smelt: [], bundle: null,
    pos: null, yaw: Math.PI, clock: .30, seen: {}, bp: {}, friends: {}, placed: [],
    stats: { mined: 0, unloaded: 0, sold: 0, smelted: 0, falls: 0, spire: 0, earned: 0 },
    settings: { sens: 1, invertY: false, quality: -1, sound: true },
  };
}
const MIGRATIONS = {
   
};
function upgradeSave(raw) {
  if (!raw || typeof raw !== 'object' || !raw.v) return null;
  if (raw.v > SAVE_VERSION) { raw.tooNew = true; return raw; }  
  while (raw.v < SAVE_VERSION) { MIGRATIONS[raw.v]?.(raw); raw.v++; }
  const d = newSave();  
  for (const k in d) {
    if (raw[k] === undefined) raw[k] = d[k];
    else if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) && raw[k] && typeof raw[k] === 'object') for (const j in d[k]) if (raw[k][j] === undefined) raw[k][j] = d[k][j];
  }
  return raw;
}

 







const OTHER_KEY = 'highclaim.other', SIDE_KEY = 'highclaim.side', num = v => typeof v === 'number' && isFinite(v) ? v : 0;
const minutesOf = s => num(s && s.playtime) - num(s && s.idle);  
const tokOf = s => s.id + ':' + num(s.savedAt) + ':' + Math.round(num(s.playtime)) + ':' + (s.by || '');  
 
const against = (a, b) => {
  const real = typeof UPGRADES === 'object' ? new Set(UPGRADES.map(u => u.id)) : null, ups = (x, y) => Object.keys(x.up).some(k => x.up[k] && !y.up[k] && (!real || real.has(k)));
  const more = (x, y) => ups(x, y) || ['mined', 'earned']  .some(k => num(x.stats[k]) > num(y.stats[k]) + .5), p = more(a, b), q = more(b, a); return p ? q ? null : 1 : q ? -1 : 0;
};
 
const weigh = (a, b) => { const w = against(a, b), d = minutesOf(a) - minutesOf(b); return w === 0 ? (d > 60 ? 1 : d < -60 ? -1 : 0) : w; };
const bag = v => !!v && typeof v === 'object' && !Array.isArray(v);
const sound1 = s => s && (s.tooNew || (['pack', 'stock', 'up', 'nodes', 'nodePos', 'seen', 'stats', 'settings'].every(k => bag(s[k])) && ['smelt', 'equip', 'placed'].every(k => Array.isArray(s[k])))) ? s : null;  
const readSave = raw => { try { return sound1(upgradeSave(typeof raw === 'string' ? JSON.parse(raw) : JSON.parse(JSON.stringify(raw ?? null)))); } catch { return null; } };
const inTime = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('no answer')), ms))]);
 
const progressOf = s => !s ? -1 : s.playtime + Object.keys(s.up || {}).length * 600 + (s.stats?.earned || 0);

const Save = {
  data: null, cloud: null, cloudState: 'off', dirty: false, lastLocal: 0, lastCloud: 0, writing: false, onCloudNewer: null,
  me: Math.random().toString(36).slice(2, 10), base: 0, baseAt: 0, played: false, other: null, askedAt: -1e9, checkedAt: -1e9, retryAt: 0, retries: 0, found: null, sure: false,
  loadLocal() {
    let s = null; this.prevOk = false;
    for (const k of [SAVE_KEY, BACKUP_KEY]) {
      let raw = null; try { raw = localStorage.getItem(k); } catch { } s = readSave(raw); if (k === SAVE_KEY) this.raw = raw; if (s) { this.prevOk = k === SAVE_KEY; break; }
      if (raw && k === SAVE_KEY) try { localStorage.setItem('highclaim.broken', raw); } catch { }
    }
    try { const w = readSave(localStorage.getItem(SIDE_KEY)); if (w && !w.tooNew && this.keep(w, true)) localStorage.removeItem(SIDE_KEY); } catch { }  
    this.data = s && !s.tooNew ? s : newSave(); this.fresh = !s; this.base = minutesOf(this.data); this.first = this.base; this.baseAt = num(this.data.savedAt); this.start = num(this.data.playtime); return this.data;
  },
   
  whole(s) {
    try {
      let was; const last = () => was === undefined ? was = readSave(this.raw) || null : was;
      const go = (o, path) => { for (const k in o) { const v = o[k]; if (v !== v) { let g = last(); for (const q of path) g = g && g[q]; g = g && g[k]; o[k] = typeof g === 'number' && isFinite(g) ? g : 0; console.warn('save: not a number', [...path, k].join('.'), 'back to', o[k]); } else if (v && typeof v === 'object' && path.length < 4) go(v, [...path, k]); } };
      go(s, []);
    } catch { }
  },
  writeLocal() {
    if (!this.playing()) return false;  
    const s = this.data; s.savedAt = Date.now(); this.lastLocal ||= .001; this.whole(s);
    try {
      const prev = localStorage.getItem(SAVE_KEY), next = JSON.stringify(s);
      if (prev && prev !== this.raw) {  
        const o = readSave(prev);
        if (o && (o.tooNew || (prev !== this.passedRaw && (o.id !== s.id || ![0, 1].includes(weigh(s, o)) || (weigh(s, o) === 0 && minutesOf(o) > minutesOf(s) + 5))))) { localStorage.setItem(SIDE_KEY, next); if (!o.tooNew && !this.other) { this.other = o; this.askedAt = -1e9; } this.lastLocal = performance.now(); return true; }  
        if (o && !(o.id === s.id && minutesOf(o) <= this.base + 5)) this.keep(o, true);
      }
      if (prev && this.prevOk && !this.backedUp) { try { localStorage.setItem(BACKUP_KEY, prev); this.backedUp = true; } catch { } }
      this.store(next); this.backedUp = true; this.lastLocal = performance.now(); return true;
    } catch { this.lastLocal = performance.now(); this.localBad = true; return false; }
  },
  store(next) {  
    try { localStorage.setItem(SAVE_KEY, next); } catch (e) { const b = localStorage.getItem(BACKUP_KEY); if (!b) throw e; localStorage.removeItem(BACKUP_KEY); try { localStorage.setItem(SAVE_KEY, next); } catch (e2) { try { localStorage.setItem(BACKUP_KEY, b); } catch { } throw e2; } }
    this.raw = next; this.prevOk = true; this.localBad = false;
  },
   
  playing() {
    if (this.played) return true; if (typeof state === 'object' && state && !state.play) return false;
    this.played = true; const d = this.data, w = num(d.playtime) - this.start; if (w > 0) d.idle = num(d.idle) + w;  
    if (performance.now() - this.checkedAt > 30000) this.lastCloud = -1e9;  
    return true;
  },
   
  keep(s, apart) {
    try {
      let l = []; try { l = JSON.parse(localStorage.getItem(OTHER_KEY)) || []; } catch { } if (!Array.isArray(l)) l = [];
      const one = { at: Date.now(), apart: apart ? 1 : 0, id: s.id, play: Math.round(minutesOf(s)), save: s };
      l = l.filter(o => o && o.save && o.save.up && o.save.stats); const has = (x, y) => { const w = x.id === y.id ? weigh(x.save, y.save) : null; return w !== null && w >= 0; };  
      if (l.some(o => has(o, one))) return true; l = l.filter(o => !has(one, o)); l.push(one); const n = o => Object.keys(o.save.up).length; l.sort((x, y) => (n(y) - n(x)) || (num(y.save.stats.mined) - num(x.save.stats.mined)) || (y.play - x.play));
      localStorage.setItem(OTHER_KEY, JSON.stringify(l.slice(0, 4))); return true;
    } catch { return false; }
  },
   
  take(r, put) {
    r = this.latest(r); const mine = this.data; if (minutesOf(mine) > 0 && !(mine.id === r.id && Math.abs(minutesOf(mine) - minutesOf(r)) < 1)) this.keep(JSON.parse(JSON.stringify(mine)), mine.id !== r.id || minutesOf(mine) > this.base + 5 || this.baseAt > num(r.savedAt) + 5000);
    (put || (s => { this.data = s; }))(r); this.data = r; this.start = num(r.playtime); this.base = this.first = minutesOf(r); this.baseAt = num(r.savedAt); r.from = tokOf(r); this.fresh = false; if (this.other) { this.other = null; this.cloudDirty = true; this.lastCloud = this.checkedAt = -1e9; }  
    try { r.savedAt = Date.now(); const prev = localStorage.getItem(SAVE_KEY); if (prev && this.prevOk) try { localStorage.setItem(BACKUP_KEY, prev); this.backedUp = true; } catch { } this.store(JSON.stringify(r)); localStorage.removeItem(SIDE_KEY); this.lastLocal = performance.now(); } catch { this.localBad = true; }
  },
   
  latest(r) {
    try { const raw = localStorage.getItem(SAVE_KEY); if (!raw || raw === this.raw) return r; const o = readSave(raw); if (!o || o.tooNew) return r; if (o.id === r.id && weigh(o, r) === 1) { r = o; } this.keep(JSON.parse(raw), true); } catch { }
    return r;
  },
   
  stay() { const r = this.other; if (r) { this.latest(r); this.save2(r); this.passed = { id: r.id, at: minutesOf(r), up: Object.keys(r.up).length }; try { this.passedRaw = localStorage.getItem(SAVE_KEY); localStorage.removeItem(SIDE_KEY); } catch { } } this.other = null; this.dirty = this.cloudDirty = true; this.lastCloud = this.checkedAt = -1e9; },
   
  judge(r) {
    const mine = this.data, a = minutesOf(mine), b = minutesOf(r), same = r.id === mine.id, idle = !this.playing();
    if (this.passed && this.passed.id === r.id && b < this.passed.at + 60 && Object.keys(r.up).length <= this.passed.up) { if (b > this.passed.at + 1) this.save2(r); return true; }  
    if (same && tokOf(r) === mine.from) return true;  
    if (this.fresh && a < 120 && !Object.keys(mine.up).length && (b > a || Object.keys(r.up).length)) { this.onCloudNewer?.(r); return false; }
    if (!same && b < 60 && !Object.keys(r.up).length) { this.save2(r); return true; }
    const w = same ? weigh(mine, r) : null;
    if (w === 1 || (w === 0 && (!idle || a >= b))) { if (w === 0 ? Math.abs(a - b) > 1 || num(r.savedAt) > this.baseAt + 5000 || JSON.stringify(r.up) !== JSON.stringify(mine.up) : num(r.savedAt) > this.baseAt + 5000 || a - b > 90) this.save2(r); return true; }
    if (idle && same && w !== null) { this.onCloudNewer?.(r); return false; }  
    this.other = r; this.askedAt = -1e9; return false;
  },
   
  save2(r) { if (!this.keep(r, true)) this.unkept = r; },
  async look() {  
    const snap = await inTime(this.cloud.main.get(), 20000), own = snap.exists && snap.data()?.save, by = own && typeof own.by === 'string' ? own.by : '';
    if (snap.metadata?.fromCache && by !== this.me + ':' + own?.savedAt) { if (!snap.exists) return 'wait'; const c = readSave(own); if (!this.sure && c && !c.tooNew && !this.playing() && minutesOf(c) > this.base + 5) this.judge(c); return 'wait'; }  
    this.sure = true; this.checkedAt = performance.now(); this.checkedDate = Date.now();
    if (!snap.exists) return 'go';
    if (by && by === this.me + ':' + own.savedAt) return 'go';  
    let r = readSave(own); if (r?.tooNew) { this.cloudState = 'newer-build'; return 'wait'; }
    if (!r) { for (const k of ['backup', 'start']) { const b = await inTime(this.cloud[k].get(), 20000); r = b.exists ? readSave(b.data()?.save) : null; if (r?.tooNew) r = null; if (r) break; } if (!r) return 'go'; } else this.found = own;
    return this.judge(r) ? 'go' : 'wait';
  },
  async initCloud() {
    try {
      if (!window.claude?.use) return;
      if (!this.retries) this.cloudState = 'connecting';
      if (!this.cloud) {
        const [db, user] = await inTime(Promise.all([claude.use('db'), claude.use('user')]), 90000), id = db && user && await inTime(user.id(), 20000); if (!id) throw new Error('no account yet');  
        this.cloud = { main: db.doc('data/users/' + id + '/main'), backup: db.doc('data/users/' + id + '/backup'), start: db.doc('data/users/' + id + '/start'), kept: db.doc('data/users/' + id + '/kept') };
      }
      const says = await this.look(); if (this.cloudState !== 'newer-build') this.cloudState = 'on'; this.retryAt = 0; if (says === 'go') this.dirty = true;
    } catch (e) { this.cloudState = 'off'; this.retryAt = performance.now() + Math.min(300000, 10000 * 2 ** this.retries++); console.warn('cloud save unavailable', e); }
  },
  async writeCloud(force) {
    if (!this.cloud || this.cloudState !== 'on' || this.other || !this.playing()) { this.cloudDirty = true; return; }
    const now = performance.now(), leaving = force && typeof document === 'object' && document.hidden && this.sure && now - this.checkedAt < 90000 && Math.abs(Date.now() - this.checkedDate) < 90000;  
    if (this.writing && !(leaving && this.writing === 'look')) { this.cloudDirty = true; return; }
    if (!force && now - this.lastCloud < 45000) return;
    const turn = this.turn = (this.turn | 0) + 1; this.lastCloud = now;
    try {
      if (!leaving) { this.writing = 'look'; const says = await this.look(); if (turn !== this.turn) return; if (says !== 'go') { this.cloudDirty = true; this.writing = false; if (!this.sure) this.cloudFail = Date.now(); return; } }
      this.writing = 'set';
      this.whole(this.data); const copy = JSON.parse(JSON.stringify(this.data)); copy.by = this.me + ':' + copy.savedAt; this.base = minutesOf(copy); this.baseAt = copy.savedAt; copy.from = tokOf(copy);
      if (this.unkept) { const u = this.unkept; await inTime(this.cloud.kept.set({ save: u, savedAt: num(u.savedAt), v: u.v }), 20000); this.unkept = null; }
      this.wrote = true; const sent = inTime(this.cloud.main.set({ save: copy, savedAt: copy.savedAt, v: copy.v }), 20000);
      const beside = (k, s) => inTime(this.cloud[k].set({ save: s, savedAt: num(s.savedAt), v: s.v }), 20000);  
      if (this.found) { const f = JSON.parse(JSON.stringify(this.found)); this.found = null; if (num(f.playtime) > 60) beside('start', f).catch(() => { this.found ||= f; }); }  
      await sent; this.data.id === copy.id && (this.data.from = tokOf(copy)); this.dirty = true;
      if (!this.backupAt || performance.now() - this.backupAt > 600000) { this.backupAt = performance.now(); beside('backup', copy).catch(() => { this.backupAt = 0; }); }
      this.cloudOk = Date.now();
    } catch (e) { console.warn('cloud save failed', e); this.cloudFail = Date.now(); this.cloudDirty = true; }
    if (turn === this.turn) this.writing = false;
  },
   
  tick(important) {
    if (!this.data) return;
    if (important) this.dirty = true;
    const now = performance.now();
    if (this.retryAt && now > this.retryAt) { this.retryAt = 0; this.initCloud(); }
    if (!this.playing()) return;
    if (this.other && now - this.askedAt > 180000 && this.canAsk?.()) { this.askedAt = now; this.onCloudNewer?.(this.other); }
    if (this.dirty && (important || now - this.lastLocal > 3000)) { this.writeLocal(); this.dirty = false; this.cloudDirty = true; }
    if (this.cloudDirty && (important === 'big' || now - this.lastCloud > 45000)) { this.cloudDirty = false; this.writeCloud(important === 'big'); }
  },
  status() {
    if (this.localBad) return this.cloudState === 'on' && !this.other && !(this.cloudFail > (this.cloudOk || 0)) ? 'Saved to your account. This device is not taking saves.' : 'NOT SAVED: this device is not taking saves.';
    if (this.other) return 'Saved on this device. Your account has another save: you will be asked which one to keep.';
    if (this.cloudState === 'on' && !this.cloudOk && !this.cloudFail) return 'Saved on this device. Checking your account…';  
    if (this.cloudState === 'on') return this.cloudFail > (this.cloudOk || 0) ? 'Saved on this device. Cloud save is retrying.' : 'Saved to your account';
    if (this.cloudState === 'connecting') return 'Saved on this device. Checking your account…';
    if (this.cloudState === 'newer-build') return 'Your cloud save is from a newer version. Reload the page.';
    return 'Saved on this device only';
  },
  exportCode() { return btoa(unescape(encodeURIComponent(JSON.stringify(this.data)))); },
  importCode(code) { try { const s = upgradeSave(JSON.parse(decodeURIComponent(escape(atob(code.trim()))))); if (s && !s.tooNew) { this.data = s; this.writeLocal(); return true; } } catch { } return false; },
};
