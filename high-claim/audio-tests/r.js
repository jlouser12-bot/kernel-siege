const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.setContent('<html><body></body></html>'); await p.addScriptTag({ path: process.env.AUDIO || require('path').join(__dirname, '../audio.js') });
  const secs = +(process.argv[2] || 60);
  for (let k = 0; k < 8; k++) for (const night of (process.argv[3] ? [false, true] : [false])) {
    const res = await p.evaluate(async ([k, secs, night]) => {
      const sr = 44100, off = new OfflineAudioContext(1, sr * secs, sr), g = off.createGain(); g.gain.value = 1; g.connect(off.destination);
      const ch = Sound.musicChain(off, g), sk = Sound.SKIES[k]; if (night) ch.tone.frequency.value = 850; let t = .3, step = 0, ln = 3; while (t < secs) { ln = Sound.writeBar(off, ch, t, sk, step++, night, ln); t += sk.bar; }
      const buf = await off.startRendering(), a = buf.getChannelData(0); let pk = 0, sq = 0; for (let i = 0; i < a.length; i++) { const v = Math.abs(a[i]); if (v > pk) pk = v; sq += v * v; }
      const i16 = new Int16Array(a.length); for (let i = 0; i < a.length; i++) i16[i] = Math.max(-1, Math.min(1, a[i])) * 32767;
      let bin = ''; const u8 = new Uint8Array(i16.buffer); for (let i = 0; i < u8.length; i += 8192) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 8192));
      return { pk, rms: Math.sqrt(sq / a.length), b64: btoa(bin), name: sk.name };
    }, [k, secs, night]);
    console.log(k, res.name, night ? 'night' : 'day', 'peak dB', (20 * Math.log10(res.pk)).toFixed(1), 'rms dB', (20 * Math.log10(res.rms)).toFixed(1));
    fs.writeFileSync(`sky${k}${night ? 'n' : ''}.raw`, Buffer.from(res.b64, 'base64'));
  }
  await b.close();
})();
