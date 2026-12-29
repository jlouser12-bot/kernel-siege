tap(0); run(.3); tap(0); run(3); for (let i = 0; i < 4; i++) renderFrame();
let heard = 0; canvas.addEventListener('webglcontextlost', () => heard++); const snap = () => Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage[k].length])), before = snap();
dispatchEvent(new PageTransitionEvent('pagehide', { persisted: false })); await new Promise(r => setTimeout(r, 600));
return { lost: renderer.getContext().isContextLost(), heard, changed: Object.keys(snap()).filter(k => snap()[k] !== before[k]), leaving: window.LEAVING };
