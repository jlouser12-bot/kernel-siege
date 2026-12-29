# Sinking air as soft wisps (roads.js, north road) — matches the wind streams' new look

Two replacements in roads.js (build 76), both inside roadN. Same instance count, same one draw call, same motion code.

1. Replace the whole line that begins `  const chev = (() => {` with:

```js
  const chev = (() => { /* a soft tapered wisp, the same family as the wind streams' rising ones, but upside down: a rounded head at the BOTTOM leading the way down, a long tail thinning and fading above it. Straight, no squiggle (Josh, 18:10 ET). */ const N = 14, H = 5.2, pos = [], col = [], idx = []; for (let i = 0; i <= N; i++) { const k = i / N, y = k * H, v = 1 - k, x = Math.sin(v * 3.3) * .1 * (1 - v), w = (Math.pow(v, .7) * (1 - smooth(.86, 1, v)) + .03) * .2, al = smooth(0, .55, v) * (1 - smooth(.9, 1, v) * .8); pos.push(x - w, y, 0, x, y, 0, x + w, y, 0); col.push(1, 1, 1, 0, 1, 1, 1, al, 1, 1, 1, 0); if (i < N) { const q = i * 3; idx.push(q, q + 1, q + 3, q + 1, q + 4, q + 3, q + 1, q + 2, q + 4, q + 2, q + 5, q + 4); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 4)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
```

2. In the next line, the streaks material: replace
`new T.MeshBasicMaterial({ color: '#3c4a7c', transparent: true, opacity: .5, depthWrite: false, fog: false, side: T.DoubleSide }), NS)`
with
`new T.MeshBasicMaterial({ color: '#3c4a7c', vertexColors: true, transparent: true, opacity: .8, depthWrite: false, fog: false, side: T.DoubleSide }), NS)`

Rising air (streams.js): white wisps, head leading along the stream. Sinking air: dark slate wisps, head at the bottom leading down, tail above. Direction reads from the shape in both.
