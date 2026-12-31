// quickback.js (switch HELD.quickback): when the console drops the 3D picture, get it back in a blink instead of a second and a half.
//
// The browser itself waits a full second before it hands a lost picture back to the same canvas (his record: 1,010 to 1,022 ms, nine times out of ten).
// A NEW canvas does not have to wait. So on a loss a fresh canvas is made at once, the renderer moves over to it, and it takes the old one's place.
// Meanwhile the last picture, kept small and soft and redrawn once a second, covers the gap, so the screen never goes blank.
// If a fresh canvas is refused, the old way still runs beside it: the browser's own hand-back, and after six seconds the reload in main.js.
//
// The first canvas (post.js: `canvas`) stays the place where everyone listens: losses and returns on later canvases are passed on to it.
const QuickBack = (() => {
  const ON = !!(window.HELD && window.HELD.quickback) && typeof renderer.adoptContext === 'function', hub = canvas; if (!ON) return { covering: () => false, quiet: () => false, holding: () => false, on: false };
  let live = hub, liveGl = renderer.getContext(), waiting = false, lostAt = 0, tries = 0, timer = 0, slowTimer = 0, drawn = false, lastMs = 0, why = '', held = 0; const adoptedAt = [], HOLD = 150000;
  const ATTR = { depth: true, stencil: false, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false };

  /* ---- the cover: the last picture, small and soft ---- */
  const W = 384, H = 216, cov = document.createElement('canvas'); cov.width = W; cov.height = H; cov.id = 'cover'; cov.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;display:none;pointer-events:none';
  const c2 = cov.getContext('2d', { willReadFrequently: true }), img = c2.createImageData(W, H), px = new Uint8Array(W * H * 4); hub.after(cov); /* kept in ordinary memory, so it outlives the graphics chip's */
  let snapRT = null, pbo = null, fence = null, pboGl = null, snapAt = 0, have = false;
  function snap(now) { const gl = renderer.getContext();
    if (fence) { if (pboGl !== gl) { fence = pbo = null; return; } const st = gl.getSyncParameter(fence, gl.SYNC_STATUS); if (st !== gl.SIGNALED) return; gl.deleteSync(fence); fence = null; gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, px); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      const d = img.data, row = W * 4; for (let y = 0; y < H; y++) d.set(px.subarray((H - 1 - y) * row, (H - y) * row), y * row); have = true; return; }
    if (now - snapAt < 1000 || P.uFade.value < .5) return; snapAt = now;
    if (!snapRT) snapRT = new T.WebGLRenderTarget(W, H, { depthBuffer: false, type: T.UnsignedByteType, generateMipmaps: false, minFilter: T.LinearFilter });
    if (pboGl !== gl) { pboGl = gl; pbo = gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo); gl.bufferData(gl.PIXEL_PACK_BUFFER, W * H * 4, gl.STREAM_READ); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); }
    blit(finMat, snapRT); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); renderer.setRenderTarget(null); }
  const cover = () => { if (!have) return; c2.putImageData(img, 0, 0); cov.style.display = 'block'; }, uncover = () => { cov.style.display = 'none'; };
  const draw0 = renderFrame; renderFrame = function () { draw0(); if (drawn) { drawn = false; const ms = Math.round(performance.now() - lostAt); note({ drawnMs: ms }); requestAnimationFrame(() => requestAnimationFrame(uncover)); } else if (!state.gone && !window.NO_SNAP) snap(performance.now()); };
  const note = o => { try { RunLog.lossNote(o); } catch (e) { } };

  /* ---- a fresh canvas ---- */
  function attempt() { clearTimeout(timer); if (!waiting || window.LEAVING) return; tries++; const c = document.createElement('canvas'); let g = null; why = '';
    c.addEventListener('webglcontextcreationerror', e => { why = e.statusMessage || 'refused'; });
    try { g = c.getContext('webgl2', { ...ATTR, alpha: window.ARM_OPAQUE ? false : true }); } catch (e) { why = String(e.message || e); }
    if (g && !g.isContextLost()) return adopt(c, g); const gone = performance.now() - lostAt;
    /* Two losses close together and the browser bars the page from 3D for a while (about two minutes in Chromium). Restarting the page does not lift that,
       it only costs him his place, so the game holds still, says so, and asks again every second until the bar is gone. */
    if (/block/i.test(why)) { if (!held) held = performance.now(); if (gone < HOLD) { const f = document.getElementById('fail'); if (gone > 1600) { f.hidden = false; f.textContent = `The picture dropped twice in a row, so the browser is making us wait before it can come back. It should be about ${Math.max(5, Math.ceil((125000 - gone) / 5000) * 5)} seconds. You keep your place and there is nothing you need to do.`; } timer = setTimeout(attempt, 1000); return; } }
    /* Three losses, each within about five minutes of the last, and the browser turns 3D off for good until it is closed (his photo of 29 December). No restart of
       the page helps, so after three seconds say what does. Keep asking now and then in case it does come back. */
    if (gone > 3000 && /BindToCurrentSequence|disabled/i.test(why)) { if (!held) { held = performance.now(); try { Save.writeLocal(); Save.writeCloud(true); } catch (e) { } } const f = document.getElementById('fail'); f.hidden = false;
      f.textContent = 'The picture dropped three times close together, so the browser has turned 3D off until it is closed. Your progress is saved. Press the Xbox button, highlight Edge, press Menu, choose Quit, then open the game again.'; timer = setTimeout(attempt, 5000); return; }
    if (gone < 5500) timer = setTimeout(attempt, tries < 12 ? 60 : 250); held = 0; }
  function adopt(c, g) { waiting = false; clearTimeout(slowTimer); const old = live, oldGl = liveGl; live = c; liveGl = g; adoptedAt.push(performance.now()); if (adoptedAt.length > 4) adoptedAt.shift();
    c.id = 'view'; old.id = ''; old.replaceWith(c); try { if (old !== hub) { old.width = old.height = 1; } } catch (e) { }
    c.addEventListener('webglcontextlost', e => { if (live !== c || window.LEAVING) return; e.preventDefault(); hub.dispatchEvent(new WebGLContextEvent('webglcontextlost', { cancelable: true, statusMessage: e.statusMessage })); });
    c.addEventListener('webglcontextrestored', () => { if (live !== c) return release(g); if (waiting) handBack('browser'); });
    for (const k of ['width', 'height']) Object.defineProperty(hub, k, { configurable: true, get: () => live[k], set: v => { live[k] = v; } }); /* readings of the picture size keep working */
    renderer.adoptContext(c, g); handBack('fresh'); }
  const release = g => { try { const x = g.getExtension('WEBGL_lose_context'); if (x && !g.isContextLost()) x.loseContext(); } catch (e) { } };
  function handBack(how) { waiting = false; clearTimeout(timer); clearTimeout(slowTimer); lastMs = performance.now() - lostAt; held = 0; drawn = true; note({ how, tries, refused: why || undefined }); if (live !== hub) hub.dispatchEvent(new WebGLContextEvent('webglcontextrestored')); }

  const hubGl = liveGl;
  hub.addEventListener('webglcontextrestored', e => { if (!e.isTrusted) return; if (live !== hub) { e.stopImmediatePropagation(); release(hubGl); return; } /* the retired first canvas came back by itself: let it go again */ if (waiting) handBack('browser'); }, true);
  hub.addEventListener('webglcontextlost', e => { if (window.LEAVING) return; if (e.isTrusted && live !== hub) { e.stopImmediatePropagation(); return; }
    lostAt = performance.now(); waiting = true; tries = 0; held = 0; fence = null; drawn = false; cover(); clearTimeout(slowTimer); slowTimer = setTimeout(() => { if (waiting) document.getElementById('fail').hidden = false; }, 1600);
    const quick = adoptedAt.length < 4 || lostAt - adoptedAt[0] > 60000; /* four in a minute: stop pushing, let the browser take its time */ if (quick && !window.NO_FRESH) timer = setTimeout(attempt, 0); }, true);
  return { on: true, covering: () => have && waiting, quiet: () => lastMs < 1500, holding: () => waiting && held > 0, get live() { return live; }, get lastMs() { return lastMs; }, get have() { return have; }, cover, uncover };
})();
