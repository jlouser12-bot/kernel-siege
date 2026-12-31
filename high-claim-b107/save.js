// The forever save. One save, versioned, kept in this browser and (when the page is opened through
// Claude and you are signed in) in the cloud under your account, so it follows you between devices.
//
// Rules that keep old saves working as the game grows:
//  - never rename or reuse an item, upgrade or node id
//  - new fields get a default in newSave() and are filled in on load
//  - anything that needs converting gets a step in MIGRATIONS, and SAVE_VERSION goes up by one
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
  // 1: s => { ...change s from version 1 to 2...; },
};
function upgradeSave(raw) {
  if (!raw || typeof raw !== 'object' || !raw.v) return null;
  if (raw.v > SAVE_VERSION) { raw.tooNew = true; return raw; } // made by a newer build: keep it untouched
  while (raw.v < SAVE_VERSION) { MIGRATIONS[raw.v]?.(raw); raw.v++; }
  const d = newSave(); // fill in anything added since this save was made, without dropping what it has
  for (const k in d) {
    if (raw[k] === undefined) raw[k] = d[k];
    else if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) && raw[k] && typeof raw[k] === 'object') for (const j in d[k]) if (raw[k][j] === undefined) raw[k][j] = d[k][j];
  }
  return raw;
}
// which of two saves has gone further
const progressOf = s => !s ? -1 : s.playtime + Object.keys(s.up || {}).length * 600 + (s.stats?.earned || 0);

const Save = {
  data: null, cloud: null, cloudState: 'off', dirty: false, lastLocal: 0, lastCloud: 0, writing: false, onCloudNewer: null,
  loadLocal() {
    let s = null;
    for (const k of [SAVE_KEY, BACKUP_KEY]) { try { s = upgradeSave(JSON.parse(localStorage.getItem(k))); } catch { s = null; } if (s) break; }
    this.data = s && !s.tooNew ? s : newSave(); this.fresh = !s; return this.data;
  },
  writeLocal() {
    const s = this.data; s.savedAt = Date.now();
    try { const prev = localStorage.getItem(SAVE_KEY); const next = JSON.stringify(s); if (prev && this.lastLocal === 0) localStorage.setItem(BACKUP_KEY, prev); localStorage.setItem(SAVE_KEY, next); this.lastLocal = performance.now(); return true; } catch { return false; }
  },
  async initCloud() {
    try {
      if (!window.claude?.use) return;
      this.cloudState = 'connecting';
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
      if (!db || !user) { this.cloudState = 'off'; return; }
      const id = await user.id(); if (!id) { this.cloudState = 'off'; return; }
      this.cloud = { main: db.doc('data/users/' + id + '/main'), backup: db.doc('data/users/' + id + '/backup') };
      const snap = await this.cloud.main.get();
      if (snap.metadata?.fromCache && !snap.exists) { this.cloudState = 'on'; return; } // not a real answer: never treat as empty
      const remote = snap.exists ? upgradeSave(JSON.parse(JSON.stringify(snap.data().save || null))) : null;
      this.cloudState = 'on';
      if (remote && !remote.tooNew && remote.id !== undefined) {
        const mine = this.data;
        if (remote.id !== mine.id ? progressOf(remote) > progressOf(mine) : remote.savedAt > mine.savedAt + 5000 && progressOf(remote) >= progressOf(mine)) this.onCloudNewer?.(remote);
        else if (remote.id === mine.id || progressOf(mine) > progressOf(remote)) this.dirty = true;
      } else if (remote?.tooNew) this.cloudState = 'newer-build';
      else this.dirty = true;
    } catch (e) { this.cloudState = 'off'; console.warn('cloud save unavailable', e); }
  },
  async writeCloud(force) {
    if (!this.cloud || this.writing || this.cloudState !== 'on') return;
    if (!force && performance.now() - this.lastCloud < 45000) return;
    this.writing = true; this.lastCloud = performance.now();
    try {
      const copy = JSON.parse(JSON.stringify(this.data));
      await this.cloud.main.set({ save: copy, savedAt: copy.savedAt, v: copy.v });
      if (!this.backupAt || performance.now() - this.backupAt > 600000) { this.backupAt = performance.now(); await this.cloud.backup.set({ save: copy, savedAt: copy.savedAt, v: copy.v }); }
      this.cloudOk = Date.now();
    } catch (e) { console.warn('cloud save failed', e); this.cloudFail = Date.now(); }
    this.writing = false;
  },
  // called every frame; cheap unless something changed
  tick(important) {
    if (!this.data) return;
    if (important) this.dirty = true;
    const now = performance.now();
    if (this.dirty && (important || now - this.lastLocal > 3000)) { this.writeLocal(); this.dirty = false; this.cloudDirty = true; }
    if (this.cloudDirty && (important === 'big' || now - this.lastCloud > 45000)) { this.cloudDirty = false; this.writeCloud(important === 'big'); }
  },
  status() {
    if (this.cloudState === 'on') return this.cloudFail > (this.cloudOk || 0) ? 'Saved on this device. Cloud save is retrying.' : 'Saved to your account';
    if (this.cloudState === 'connecting') return 'Saved on this device. Checking your account…';
    if (this.cloudState === 'newer-build') return 'Your cloud save is from a newer version. Reload the page.';
    return 'Saved on this device only';
  },
  exportCode() { return btoa(unescape(encodeURIComponent(JSON.stringify(this.data)))); },
  importCode(code) { try { const s = upgradeSave(JSON.parse(decodeURIComponent(escape(atob(code.trim()))))); if (s && !s.tooNew) { this.data = s; this.writeLocal(); return true; } } catch { } return false; },
};
